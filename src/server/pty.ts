/**
 * PTY WebSocket 桥:/server-deck/ws/pty?host=<id>&cols=<n>&rows=<n>
 *
 * dsh-host-webserver 的升级路由把协商交给路由所有者——这里用 ws 的
 * noServer 模式完成握手,然后把 xterm 的帧双向桥接到 ssh2 shell 流。
 * 帧协议(无碰撞控制帧 + 严格向后兼容):
 *   - 二进制控制帧: `0x01` + JSON (`{"type":"resize","cols":...,"rows":...}` 或 `{"cols":...,"rows":...}`)
 *   - 空字节前缀控制帧: `\x00resize:{"cols":...,"rows":...}` 或 `\x00resize:<cols>,<rows>`
 *   - 旧版 JSON 文本帧: 严格仅含 `type: "resize"`, `cols`, `rows` 键且无多余字符,避免误吞终端粘贴的 JSON
 * 访问面与 REST 一致:仅回环,并通过宿主 Connection 鉴权。
 */

import { STATUS_CODES, type IncomingMessage } from 'node:http';
import { WebSocketServer, type RawData, type WebSocket } from 'ws';
import type { Duplex } from 'node:stream';
import type { HostPool } from './pool.ts';
import { requestRejection, type RequestConnection, type RequestPeer } from './auth.ts';

export interface PtyRoute {
  path: string;
  auth: 'required';
  handler: (req: IncomingMessage, socket: Duplex, head: Buffer, peer?: RequestPeer) => void;
  dispose: () => void;
}

const NULL_RESIZE_PREFIX = '\x00resize:';
const ALLOWED_RESIZE_KEYS = new Set(['type', 'cols', 'rows']);

function clampCols(n: number): number {
  return Math.max(2, Math.min(500, Math.round(n)));
}

function clampRows(n: number): number {
  return Math.max(2, Math.min(300, Math.round(n)));
}

function rawDataToBuffer(data: RawData): Buffer {
  if (Buffer.isBuffer(data)) return data;
  if (Array.isArray(data)) return Buffer.concat(data);
  if (data instanceof ArrayBuffer) return Buffer.from(data);
  return Buffer.from(String(data), 'utf8');
}

function extractStrictResize(
  raw: unknown,
  requireType: boolean,
): { cols: number; rows: number } | undefined {
  if (raw === null || typeof raw !== 'object' || Array.isArray(raw)) return undefined;
  const obj = raw as Record<string, unknown>;
  const keys = Object.keys(obj);
  if (keys.length === 0 || keys.some((k) => !ALLOWED_RESIZE_KEYS.has(k))) return undefined;
  if (requireType && obj.type !== 'resize') return undefined;
  if (obj.type !== undefined && obj.type !== 'resize') return undefined;
  if (typeof obj.cols !== 'number' || !Number.isFinite(obj.cols) || obj.cols <= 0) return undefined;
  if (typeof obj.rows !== 'number' || !Number.isFinite(obj.rows) || obj.rows <= 0) return undefined;
  return { cols: clampCols(obj.cols), rows: clampRows(obj.rows) };
}

/**
 * 解析 PTY resize 控制帧;非控制帧(含粘贴的普通 JSON 或多余文本)返回 undefined,原样透传给 shell stdin。
 */
export function parseResizeFrame(
  data: RawData,
  isBinary = false,
): { cols: number; rows: number } | undefined {
  const buf = rawDataToBuffer(data);
  if (buf.length === 0) return undefined;

  // 1) 二进制控制帧: 0x01 + JSON
  if (isBinary && buf.length > 2 && buf[0] === 0x01 && buf[1] === 0x7b) {
    try {
      return extractStrictResize(JSON.parse(buf.subarray(1).toString('utf8')), false);
    } catch {
      return undefined;
    }
  }

  const text = buf.toString('utf8');

  // 2) 空字节前缀控制帧: \x00resize:...
  if (text.startsWith(NULL_RESIZE_PREFIX)) {
    const rest = text.slice(NULL_RESIZE_PREFIX.length);
    const compact = /^(\d+),(\d+)$/.exec(rest);
    if (compact !== null) {
      const c = Number(compact[1]);
      const r = Number(compact[2]);
      if (c > 0 && r > 0) return { cols: clampCols(c), rows: clampRows(r) };
      return undefined;
    }
    try {
      return extractStrictResize(JSON.parse(rest), false);
    } catch {
      return undefined;
    }
  }

  // 3) 向后兼容旧版 {"type":"resize","cols":...,"rows":...} 文本帧(严格键集、无前后多余字符)
  if (!isBinary && text.startsWith('{') && text.endsWith('}')) {
    try {
      return extractStrictResize(JSON.parse(text), true);
    } catch {
      return undefined;
    }
  }

  return undefined;
}

export function createPtyRoute(pool: HostPool, resolveHostId: (id: string) => boolean, connection?: RequestConnection): PtyRoute {
  const wss = new WebSocketServer({ noServer: true });
  let disposed = false;

  return {
    path: '/server-deck/ws/pty',
    auth: 'required',
    handler(req, socket, head, peer) {
      const rejection = disposed ? { status: 503 } : requestRejection(req, connection, peer);
      if (rejection !== undefined) {
        socket.end(`HTTP/1.1 ${rejection.status} ${STATUS_CODES[rejection.status]}\r\nConnection: close\r\nContent-Length: 0\r\n\r\n`);
        return;
      }
      const url = new URL(req.url ?? '/', 'http://loopback');
      const hostId = url.searchParams.get('host') ?? '';
      const cols = clampCols(Number(url.searchParams.get('cols')) || 80);
      const rows = clampRows(Number(url.searchParams.get('rows')) || 24);
      if (hostId.length === 0 || !resolveHostId(hostId)) {
        socket.destroy();
        return;
      }
      wss.handleUpgrade(req, socket, head, (ws) => { void bridge(ws, pool, hostId, cols, rows); });
    },
    dispose() {
      if (disposed) return;
      disposed = true;
      for (const ws of wss.clients) ws.terminate();
      wss.close();
    },
  };
}

async function bridge(
  ws: WebSocket,
  pool: HostPool,
  hostId: string,
  cols: number,
  rows: number,
): Promise<void> {
  let stream: Awaited<ReturnType<HostPool['shell']>> | null = null;
  let closed = false;
  const closeBoth = (): void => {
    closed = true;
    const current = stream;
    stream = null;
    if (current !== null) {
      try { current.end(); current.close(); } catch { /* 已断 */ }
    }
    if (ws.readyState === ws.OPEN) ws.close(1000, 'closed');
  };
  // A disconnect can happen while SSH is still creating the shell.
  ws.on('close', closeBoth);
  ws.on('error', closeBoth);

  try {
    stream = await pool.shell(hostId, cols, rows);
  } catch (error) {
    if (ws.readyState === ws.OPEN) {
      ws.send(`\x1b[31m[server-deck] ${error instanceof Error ? error.message : String(error)}\x1b[0m\r\n`);
      ws.close(1011, 'shell failed');
    }
    return;
  }
  if (closed || ws.readyState !== ws.OPEN) {
    closeBoth();
    return;
  }

  stream.on('data', (chunk: Buffer) => {
    if (ws.readyState === ws.OPEN) ws.send(chunk);
  });
  stream.on('close', () => {
    stream = null;
    if (ws.readyState === ws.OPEN) ws.close(1000, 'stream closed');
  });
  stream.stderr?.on?.('data', () => { /* shell 模式无独立 stderr,防未捕获 */ });

  ws.on('message', (data, isBinary) => {
    if (stream === null) return;
    const resize = parseResizeFrame(data, isBinary);
    if (resize !== undefined) {
      stream.setWindow(resize.rows, resize.cols, 0, 0);
      return;
    }
    stream.write(rawDataToBuffer(data));
  });
}
