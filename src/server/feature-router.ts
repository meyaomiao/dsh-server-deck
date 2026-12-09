/**
 * Batch 3 扩展 REST 子路由（由 router.ts 统一执行 requestRejection 鉴权与回环限制后分发）：
 *   - SFTP:     /hosts/:id/sftp/{list,read,write,upload,download,mkdir,rename} & DELETE /hosts/:id/sftp
 *   - Inspect:  GET /hosts/:id/inspect
 *   - Tunnels:  GET/POST /tunnels, POST /tunnels/:tid/{start,stop}, DELETE /tunnels/:tid
 *   - Snippets: GET/POST /snippets, PATCH/DELETE /snippets/:sid, POST /snippets/batch-exec
 */

import type { IncomingMessage, ServerResponse } from 'node:http';
import { inspectHost } from './inspect.ts';
import type { HostPool } from './pool.ts';
import type { MetricRecorder } from './recorder.ts';
import {
  handleSftpDownload,
  handleSftpUpload,
  httpError,
  readRawBody,
  sftpDelete,
  sftpList,
  sftpMkdir,
  sftpRead,
  sftpRename,
  sftpWrite,
} from './sftp.ts';
import { executeBatchCommand, type SnippetStore } from './snippets.ts';
import type { HostStore } from './store.ts';
import type { TunnelManager } from './tunnels.ts';

const DEFAULT_JSON_LIMIT = 256 * 1024;
const SFTP_WRITE_JSON_LIMIT = 3 * 1024 * 1024;

export interface FeatureServices {
  tunnels?: TunnelManager;
  snippets?: SnippetStore;
}

export interface FeatureRouterDeps extends FeatureServices {
  store: HostStore;
  ssh: HostPool;
  recorder?: Pick<MetricRecorder, 'latestStatuses'>;
}

function sendJson(res: ServerResponse, status: number, body: unknown): void {
  res.writeHead(status, { 'content-type': 'application/json; charset=utf-8' });
  res.end(JSON.stringify(body));
}

async function readJsonBody<T>(req: IncomingMessage, maxBytes = DEFAULT_JSON_LIMIT): Promise<T> {
  const buf = await readRawBody(req, maxBytes);
  const text = buf.toString('utf8');
  if (text.trim().length === 0) return {} as T;
  try {
    return JSON.parse(text) as T;
  } catch {
    throw httpError(400, 'JSON 解析失败');
  }
}

function decodeParam(raw: string): string {
  try {
    return decodeURIComponent(raw);
  } catch {
    throw httpError(400, 'URL 参数编码无效');
  }
}

/**
 * 创建扩展模块子路由处理器。
 * 返回 true 表示已处理该路由；返回 false 表示未匹配，交由主路由返回 404。
 */
export function createFeatureRouter(
  deps: FeatureRouterDeps,
): (
  req: IncomingMessage,
  res: ServerResponse,
  url: URL,
  path: string,
  method: string,
) => Promise<boolean> {
  const { store, ssh, recorder, tunnels, snippets } = deps;

  return async (req, res, url, path, method): Promise<boolean> => {
    // 1) SFTP File Manager: /hosts/:id/sftp[/:action]
    const sftpMatch = /^\/hosts\/([^/]+)\/sftp(?:\/(list|read|write|upload|download|mkdir|rename))?$/.exec(path);
    if (sftpMatch !== null) {
      const id = decodeParam(sftpMatch[1]!);
      const action = sftpMatch[2];
      const matched =
        (action === 'list' && method === 'GET')
        || (action === 'read' && method === 'GET')
        || (action === 'write' && method === 'PUT')
        || (action === 'upload' && method === 'POST')
        || (action === 'download' && method === 'GET')
        || (action === 'mkdir' && method === 'POST')
        || (action === 'rename' && method === 'POST')
        || (action === undefined && method === 'DELETE');
      if (!matched) return false;

      if (store.get(id) === undefined) {
        sendJson(res, 404, { error: '主机不存在' });
        return true;
      }

      if (action === 'list' && method === 'GET') {
        sendJson(res, 200, await sftpList(ssh, id, url.searchParams.get('path')));
        return true;
      }
      if (action === 'read' && method === 'GET') {
        sendJson(res, 200, await sftpRead(ssh, id, url.searchParams.get('path')));
        return true;
      }
      if (action === 'write' && method === 'PUT') {
        const body = await readJsonBody<{ path?: unknown; content?: unknown }>(req, SFTP_WRITE_JSON_LIMIT);
        sendJson(res, 200, await sftpWrite(ssh, id, body.path, body.content));
        return true;
      }
      if (action === 'upload' && method === 'POST') {
        sendJson(res, 200, await handleSftpUpload(req, url, ssh, id));
        return true;
      }
      if (action === 'download' && method === 'GET') {
        await handleSftpDownload(res, ssh, id, url.searchParams.get('path'));
        return true;
      }
      if (action === 'mkdir' && method === 'POST') {
        const body = await readJsonBody<{ path?: unknown }>(req);
        sendJson(res, 200, await sftpMkdir(ssh, id, body.path));
        return true;
      }
      if (action === 'rename' && method === 'POST') {
        const body = await readJsonBody<{ from?: unknown; to?: unknown }>(req);
        sendJson(res, 200, await sftpRename(ssh, id, body.from, body.to));
        return true;
      }
      if (action === undefined && method === 'DELETE') {
        sendJson(res, 200, await sftpDelete(ssh, id, url.searchParams.get('path')));
        return true;
      }
    }

    // 2) On-Demand Host Diagnostic Inspector: GET /hosts/:id/inspect
    const inspectMatch = /^\/hosts\/([^/]+)\/inspect$/.exec(path);
    if (inspectMatch !== null && method === 'GET') {
      const id = decodeParam(inspectMatch[1]!);
      const host = store.get(id);
      if (host === undefined) {
        sendJson(res, 404, { error: '主机不存在' });
        return true;
      }
      const knownOs = recorder?.latestStatuses().find((s) => s.id === id)?.osName;
      const report = await inspectHost(ssh, host, knownOs);
      sendJson(res, 200, { ok: true, report });
      return true;
    }

    // 3) SSH Local Port Forwarding Tunnels: /tunnels[/:tid[/(start|stop)]]
    if (tunnels !== undefined) {
      if (path === '/tunnels' && method === 'GET') {
        sendJson(res, 200, { ok: true, tunnels: await tunnels.list() });
        return true;
      }
      if (path === '/tunnels' && method === 'POST') {
        const body = await readJsonBody(req);
        const tunnel = await tunnels.create(body);
        sendJson(res, 201, { ok: true, tunnel });
        return true;
      }
      const tunnelMatch = /^\/tunnels\/([^/]+)(?:\/(start|stop))?$/.exec(path);
      if (tunnelMatch !== null) {
        const tid = decodeParam(tunnelMatch[1]!);
        const action = tunnelMatch[2];
        if (action === 'start' && method === 'POST') {
          sendJson(res, 200, { ok: true, tunnel: await tunnels.start(tid) });
          return true;
        }
        if (action === 'stop' && method === 'POST') {
          sendJson(res, 200, { ok: true, tunnel: await tunnels.stop(tid) });
          return true;
        }
        if (action === undefined && method === 'DELETE') {
          const removed = await tunnels.remove(tid);
          sendJson(res, removed ? 200 : 404, removed ? { ok: true } : { error: '端口转发规则不存在' });
          return true;
        }
      }
    }

    // 4) Snippets & Multi-Host Batch Execution: /snippets/batch-exec & /snippets[/:sid]
    if (path === '/snippets/batch-exec' && method === 'POST') {
      const body = await readJsonBody(req);
      const results = await executeBatchCommand(store, ssh, recorder, body);
      sendJson(res, 200, { ok: true, results });
      return true;
    }

    if (snippets !== undefined) {
      if (path === '/snippets' && method === 'GET') {
        sendJson(res, 200, { ok: true, snippets: await snippets.list() });
        return true;
      }
      if (path === '/snippets' && method === 'POST') {
        const body = await readJsonBody(req);
        const snippet = await snippets.create(body);
        sendJson(res, 201, { ok: true, snippet });
        return true;
      }
      const snippetMatch = /^\/snippets\/([^/]+)$/.exec(path);
      if (snippetMatch !== null) {
        const sid = decodeParam(snippetMatch[1]!);
        if (method === 'PATCH') {
          const body = await readJsonBody(req);
          const snippet = await snippets.update(sid, body);
          sendJson(res, 200, { ok: true, snippet });
          return true;
        }
        if (method === 'DELETE') {
          const removed = await snippets.remove(sid);
          sendJson(res, removed ? 200 : 404, removed ? { ok: true } : { error: '片段不存在' });
          return true;
        }
      }
    }

    return false;
  };
}
