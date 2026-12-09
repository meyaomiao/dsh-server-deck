/**
 * SSH 本地端口转发（Local Port Forwarding）管理器：
 *   - 持久化定义于 <DSH_HOME || ~/.dsh>/server-deck-tunnels.json（临时文件 + rename 原子写）
 *   - 严格限制本地绑定地址为回环地址 127.0.0.1 或 ::1，禁止暴露公网/局域网接口
 *   - 复用 HostPool 长连接，收到本地 TCP 连接后调用 conn.forwardOut(...) 双向 pipe，双向错误/关闭清理
 *   - 支持主机删除时自动停止并清理转发规则，插件卸载时 stopAll() 释放所有端口与连接
 */

import { randomBytes } from 'node:crypto';
import { mkdir, readFile, rename, writeFile } from 'node:fs/promises';
import { createServer, type AddressInfo, type Server, type Socket } from 'node:net';
import { homedir } from 'node:os';
import { join } from 'node:path';
import type { ClientChannel } from 'ssh2';
import type { TunnelDefinition, TunnelInput, TunnelState, TunnelStatus } from './feature-types.ts';
import type { HostPool } from './pool.ts';
import { httpError } from './sftp.ts';
import type { HostStore } from './store.ts';

const FORWARD_TIMEOUT_MS = 15_000;
const ALLOWED_LOCAL_HOSTS = new Set(['127.0.0.1', '::1']);

interface TunnelsBlob {
  version: 1;
  tunnels: TunnelDefinition[];
}

interface TunnelRuntime {
  state: TunnelState;
  generation: number;
  server?: Server;
  boundPort?: number;
  sockets: Set<Socket>;
  channels: Set<ClientChannel>;
  activeConnections: number;
  error?: string;
  starting?: Promise<TunnelStatus>;
}

export function defaultDshDir(): string {
  const env = process.env.DSH_HOME?.trim();
  return env !== undefined && env.length > 0 ? env : join(homedir(), '.dsh');
}

function messageOf(error: unknown): string {
  return error instanceof Error ? error.message : String(error);
}

async function atomicWriteJson(filePath: string, dirPath: string, data: unknown): Promise<void> {
  await mkdir(dirPath, { recursive: true });
  const tmp = `${filePath}.${process.pid}.${randomBytes(4).toString('hex')}.tmp`;
  await writeFile(tmp, `${JSON.stringify(data, null, 2)}\n`, 'utf8');
  await rename(tmp, filePath);
}

/** 校验并规范化端口转发输入。严格限制 localHost 为回环地址。 */
export function normalizeTunnelInput(
  raw: unknown,
  resolveHost: (id: string) => { id: string; name: string } | undefined,
): Omit<TunnelDefinition, 'id' | 'createdAt'> {
  if (raw === null || typeof raw !== 'object' || Array.isArray(raw)) {
    throw httpError(400, '端口转发请求无效');
  }
  const input = raw as Partial<TunnelInput>;
  if (typeof input.hostId !== 'string' || input.hostId.trim().length === 0) {
    throw httpError(400, 'hostId 为必填');
  }
  const hostId = input.hostId.trim();
  const host = resolveHost(hostId);
  if (host === undefined) {
    throw httpError(404, '目标主机不存在');
  }

  let localHost: '127.0.0.1' | '::1' = '127.0.0.1';
  if (input.localHost !== undefined && input.localHost !== null && input.localHost !== '') {
    if (typeof input.localHost !== 'string') throw httpError(400, 'localHost 必须为字符串');
    const trimmed = input.localHost.trim();
    if (!ALLOWED_LOCAL_HOSTS.has(trimmed)) {
      throw httpError(400, 'localHost 仅允许回环地址 127.0.0.1 或 ::1');
    }
    localHost = trimmed as '127.0.0.1' | '::1';
  }

  const localPort = Number(input.localPort);
  if (!Number.isInteger(localPort) || (localPort !== 0 && (localPort < 1024 || localPort > 65535))) {
    throw httpError(400, 'localPort 必须为 0 或 1024-65535 之间的整数');
  }

  if (typeof input.remoteHost !== 'string') {
    throw httpError(400, 'remoteHost 为必填');
  }
  const remoteHost = input.remoteHost.trim();
  if (remoteHost.length === 0 || remoteHost.length > 255 || /[\s\0\r\n]/.test(remoteHost)) {
    throw httpError(400, 'remoteHost 无效');
  }

  const remotePort = Number(input.remotePort);
  if (!Number.isInteger(remotePort) || remotePort < 1 || remotePort > 65535) {
    throw httpError(400, 'remotePort 必须为 1-65535 之间的整数');
  }

  let name = '';
  if (input.name !== undefined && input.name !== null) {
    if (typeof input.name !== 'string') throw httpError(400, 'name 必须为字符串');
    name = input.name.trim().slice(0, 120);
  }
  if (name.length === 0) {
    name = `${host.name} :${String(localPort || 'auto')} -> ${remoteHost}:${String(remotePort)}`;
  }

  return { hostId, name, localHost, localPort, remoteHost, remotePort };
}

function isPersistedDefinition(v: unknown): v is TunnelDefinition {
  if (v === null || typeof v !== 'object') return false;
  const o = v as Record<string, unknown>;
  return (
    typeof o.id === 'string' && o.id.length > 0
    && typeof o.hostId === 'string' && o.hostId.length > 0
    && typeof o.name === 'string'
    && (o.localHost === '127.0.0.1' || o.localHost === '::1')
    && typeof o.localPort === 'number' && Number.isInteger(o.localPort)
    && (o.localPort === 0 || (o.localPort >= 1024 && o.localPort <= 65535))
    && typeof o.remoteHost === 'string' && o.remoteHost.length > 0
    && typeof o.remotePort === 'number' && Number.isInteger(o.remotePort)
    && o.remotePort >= 1 && o.remotePort <= 65535
    && typeof o.createdAt === 'string'
  );
}

export class TunnelManager {
  private readonly dirPath: string;
  private readonly filePath: string;
  private definitions: TunnelDefinition[] = [];
  private runtimes = new Map<string, TunnelRuntime>();
  private loadPromise: Promise<void> | undefined;
  private loaded = false;
  private disposed = false;

  constructor(
    private readonly store: HostStore,
    private readonly pool: HostPool,
    dshDir?: string,
  ) {
    this.dirPath = dshDir ?? defaultDshDir();
    this.filePath = join(this.dirPath, 'server-deck-tunnels.json');
  }

  async load(): Promise<void> {
    if (this.loadPromise !== undefined) return this.loadPromise;
    this.loadPromise = (async () => {
      try {
        const raw = await readFile(this.filePath, 'utf8');
        const parsed = JSON.parse(raw) as Partial<TunnelsBlob>;
        if (Array.isArray(parsed.tunnels)) {
          this.definitions = parsed.tunnels.filter(isPersistedDefinition);
        }
      } catch {
        // 文件不存在或损坏时以空列表运行，不在读路径主动 mkdir。
      } finally {
        this.loaded = true;
      }
    })();
    return this.loadPromise;
  }

  async ensureLoaded(): Promise<void> {
    if (!this.loaded) await this.load();
  }

  private async persist(): Promise<void> {
    const blob: TunnelsBlob = { version: 1, tunnels: this.definitions };
    await atomicWriteJson(this.filePath, this.dirPath, blob);
  }

  private runtimeOf(id: string): TunnelRuntime {
    let rt = this.runtimes.get(id);
    if (rt === undefined) {
      rt = {
        state: 'stopped',
        generation: 0,
        sockets: new Set(),
        channels: new Set(),
        activeConnections: 0,
      };
      this.runtimes.set(id, rt);
    }
    return rt;
  }

  private toStatus(def: TunnelDefinition): TunnelStatus {
    const rt = this.runtimes.get(def.id);
    return {
      id: def.id,
      hostId: def.hostId,
      name: def.name,
      localHost: def.localHost,
      localPort: def.localPort,
      boundPort: rt?.boundPort,
      remoteHost: def.remoteHost,
      remotePort: def.remotePort,
      state: rt?.state ?? 'stopped',
      activeConnections: rt?.activeConnections ?? 0,
      error: rt?.error,
      createdAt: def.createdAt,
    };
  }

  async list(): Promise<TunnelStatus[]> {
    await this.ensureLoaded();
    return this.definitions.map((d) => this.toStatus(d));
  }

  async get(id: string): Promise<TunnelStatus | undefined> {
    await this.ensureLoaded();
    const def = this.definitions.find((d) => d.id === id);
    return def === undefined ? undefined : this.toStatus(def);
  }

  async create(input: unknown): Promise<TunnelStatus> {
    await this.ensureLoaded();
    const fields = normalizeTunnelInput(input, (id) => this.store.get(id));
    const def: TunnelDefinition = {
      id: `tun_${Date.now().toString(36)}_${randomBytes(3).toString('hex')}`,
      ...fields,
      createdAt: new Date().toISOString(),
    };
    this.definitions.push(def);
    await this.persist();
    return this.toStatus(def);
  }

  async start(id: string): Promise<TunnelStatus> {
    await this.ensureLoaded();
    if (this.disposed) throw httpError(503, '插件正在卸载，无法启动端口转发');
    const def = this.definitions.find((d) => d.id === id);
    if (def === undefined) throw httpError(404, '端口转发规则不存在');
    const rt = this.runtimeOf(id);
    if (rt.state === 'running' && rt.server !== undefined) {
      return this.toStatus(def);
    }
    if (rt.starting !== undefined) {
      return rt.starting;
    }

    const startTask = this.startInternal(def, rt).finally(() => {
      if (rt.starting === startTask) rt.starting = undefined;
    });
    rt.starting = startTask;
    return startTask;
  }

  private async startInternal(def: TunnelDefinition, rt: TunnelRuntime): Promise<TunnelStatus> {
    const gen = ++rt.generation;
    const host = this.store.get(def.hostId);
    if (host === undefined) {
      rt.state = 'error';
      rt.error = '关联主机不存在';
      throw httpError(404, '关联主机不存在');
    }

    // 先验证 SSH 连接可用，避免先绑端口后立刻发现主机离线。
    try {
      await this.pool.connect(def.hostId);
    } catch (error) {
      if (rt.generation === gen) {
        rt.state = 'error';
        rt.error = messageOf(error);
      }
      throw httpError(502, `SSH 连接失败: ${messageOf(error)}`);
    }

    if (this.disposed || rt.generation !== gen || !this.definitions.some((d) => d.id === def.id)) {
      throw httpError(409, '端口转发已被移除或停止');
    }

    // 双重保险：运行时再次断言只绑回环地址。
    if (!ALLOWED_LOCAL_HOSTS.has(def.localHost)) {
      rt.state = 'error';
      rt.error = '禁止绑定非回环地址';
      throw httpError(400, rt.error);
    }

    const server = createServer((socket) => {
      this.handleLocalSocket(def, rt, socket);
    });

    try {
      await new Promise<void>((resolve, reject) => {
        const onError = (err: Error): void => {
          server.off('listening', onListening);
          reject(err);
        };
        const onListening = (): void => {
          server.off('error', onError);
          resolve();
        };
        server.once('error', onError);
        server.once('listening', onListening);
        server.listen({ host: def.localHost, port: def.localPort, exclusive: true });
      });
    } catch (error) {
      try { server.close(); } catch { /* ignore */ }
      const errCode = (error as { code?: string }).code;
      const msg = errCode === 'EADDRINUSE'
        ? `本地端口 ${def.localHost}:${String(def.localPort)} 已被占用`
        : `监听本地端口失败: ${messageOf(error)}`;
      if (rt.generation === gen) {
        rt.state = 'error';
        rt.error = msg;
        rt.boundPort = undefined;
      }
      throw httpError(errCode === 'EADDRINUSE' ? 409 : 500, msg);
    }

    if (this.disposed || rt.generation !== gen || !this.definitions.some((d) => d.id === def.id)) {
      try { server.close(); } catch { /* ignore */ }
      throw httpError(409, '端口转发已被移除或停止');
    }

    const addr = server.address() as AddressInfo | null;
    rt.server = server;
    rt.boundPort = addr?.port ?? def.localPort;
    rt.state = 'running';
    rt.error = undefined;

    server.on('error', (err) => {
      if (rt.server !== server) return;
      rt.state = 'error';
      rt.error = messageOf(err);
      this.teardownRuntime(rt, 'error', rt.error);
    });
    server.on('close', () => {
      if (rt.server === server) {
        rt.server = undefined;
        rt.boundPort = undefined;
        if (rt.state === 'running') rt.state = 'stopped';
      }
    });

    return this.toStatus(def);
  }

  private handleLocalSocket(def: TunnelDefinition, rt: TunnelRuntime, socket: Socket): void {
    // 暂停本地读流，直到 SSH forwardOut 通道建立完成，防止首包丢失。
    socket.pause();
    rt.sockets.add(socket);
    rt.activeConnections = rt.sockets.size;

    let closed = false;
    let channel: ClientChannel | undefined;
    let timer: ReturnType<typeof setTimeout> | undefined;

    const cleanup = (): void => {
      if (closed) return;
      closed = true;
      if (timer !== undefined) {
        clearTimeout(timer);
        timer = undefined;
      }
      rt.sockets.delete(socket);
      rt.activeConnections = rt.sockets.size;
      if (channel !== undefined) {
        rt.channels.delete(channel);
        try { channel.close(); } catch { /* ignore */ }
        try { channel.destroy(); } catch { /* ignore */ }
      }
      if (!socket.destroyed) socket.destroy();
    };

    socket.once('close', cleanup);
    socket.on('error', cleanup);

    void (async () => {
      try {
        const conn = await this.pool.connect(def.hostId);
        if (closed || rt.state !== 'running') {
          cleanup();
          return;
        }
        const srcPort = socket.localPort ?? 0;
        const stream = await new Promise<ClientChannel>((resolve, reject) => {
          let settled = false;
          timer = setTimeout(() => {
            if (!settled) {
              settled = true;
              reject(new Error('端口转发建立超时'));
            }
          }, FORWARD_TIMEOUT_MS);
          try {
            conn.forwardOut(def.localHost, srcPort, def.remoteHost, def.remotePort, (err, ch) => {
              if (timer !== undefined) {
                clearTimeout(timer);
                timer = undefined;
              }
              if (settled) {
                try { ch?.close(); } catch { /* ignore */ }
                return;
              }
              settled = true;
              if ((err !== undefined && err !== null) || ch === undefined) {
                reject(err ?? new Error('远端拒绝转发'));
                return;
              }
              resolve(ch);
            });
          } catch (err) {
            if (timer !== undefined) {
              clearTimeout(timer);
              timer = undefined;
            }
            if (!settled) {
              settled = true;
              reject(err);
            }
          }
        });

        if (closed || rt.state !== 'running' || socket.destroyed) {
          try { stream.close(); } catch { /* ignore */ }
          cleanup();
          return;
        }

        channel = stream;
        rt.channels.add(stream);
        stream.once('close', cleanup);
        stream.on('error', cleanup);

        socket.pipe(stream);
        stream.pipe(socket);
        socket.resume();
      } catch {
        cleanup();
      }
    })();
  }

  private teardownRuntime(rt: TunnelRuntime, nextState: TunnelState, error?: string): Promise<void> {
    rt.generation += 1;
    const server = rt.server;
    rt.server = undefined;
    rt.boundPort = undefined;
    rt.state = nextState;
    rt.error = error;

    for (const ch of [...rt.channels]) {
      rt.channels.delete(ch);
      try { ch.close(); } catch { /* ignore */ }
      try { ch.destroy(); } catch { /* ignore */ }
    }
    for (const sock of [...rt.sockets]) {
      rt.sockets.delete(sock);
      try { sock.destroy(); } catch { /* ignore */ }
    }
    rt.activeConnections = 0;

    if (server === undefined) return Promise.resolve();
    return new Promise<void>((resolve) => {
      try {
        server.close(() => resolve());
      } catch {
        resolve();
      }
    });
  }

  async stop(id: string): Promise<TunnelStatus> {
    await this.ensureLoaded();
    const def = this.definitions.find((d) => d.id === id);
    if (def === undefined) throw httpError(404, '端口转发规则不存在');
    const rt = this.runtimeOf(id);
    await this.teardownRuntime(rt, 'stopped', undefined);
    return this.toStatus(def);
  }

  async remove(id: string): Promise<boolean> {
    await this.ensureLoaded();
    const idx = this.definitions.findIndex((d) => d.id === id);
    if (idx < 0) return false;
    const rt = this.runtimes.get(id);
    this.definitions.splice(idx, 1);
    this.runtimes.delete(id);
    if (rt !== undefined) {
      await this.teardownRuntime(rt, 'stopped', undefined);
    }
    await this.persist();
    return true;
  }

  /** 停止某台主机关联的全部运行中转发（如主机连接信息变更）。 */
  async stopForHost(hostId: string): Promise<void> {
    const matches = this.definitions.filter((d) => d.hostId === hostId);
    await Promise.all(
      matches.map((d) => {
        const rt = this.runtimes.get(d.id);
        return rt !== undefined ? this.teardownRuntime(rt, 'stopped', undefined) : Promise.resolve();
      }),
    );
  }

  /** 主机被删除时，停止并移除该主机的全部转发规则。 */
  async removeForHost(hostId: string): Promise<void> {
    await this.ensureLoaded();
    const matching = this.definitions.filter((d) => d.hostId === hostId);
    if (matching.length === 0) return;
    this.definitions = this.definitions.filter((d) => d.hostId !== hostId);
    await Promise.all(
      matching.map((d) => {
        const rt = this.runtimes.get(d.id);
        this.runtimes.delete(d.id);
        return rt !== undefined ? this.teardownRuntime(rt, 'stopped', undefined) : Promise.resolve();
      }),
    );
    await this.persist();
  }

  /** 插件卸载时停止全部监听端口和活跃转发会话（保留持久化定义）。 */
  stopAll(): Promise<void> {
    this.disposed = true;
    const tasks: Promise<void>[] = [];
    for (const rt of this.runtimes.values()) {
      tasks.push(this.teardownRuntime(rt, 'stopped', undefined));
    }
    return Promise.all(tasks).then(() => undefined);
  }
}
