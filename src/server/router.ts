/**
 * /server-deck/api REST 路由:
 *   GET    /hosts                 台账列表(无秘密)
 *   POST   /hosts                 新增(可含 password/passphrase,落 0600 secrets)
 *   POST   /hosts/test-unsaved    未落盘主机连通测试(支持编辑态沿用已有跳板/密码)
 *   PATCH  /hosts/<id>            更新
 *   DELETE /hosts/<id>            删除
 *   POST   /hosts/<id>/test       独立短连接测试
 *   GET    /ssh-keys              扫描 ~/.ssh 下候选私钥文件路径(不读内容)
 *   GET    /alerts                近期告警与阈值配置
 *   PATCH  /alerts/config         更新告警阈值配置
 *   GET    /status                最新快照(读 recorder, ?force=1 立即探测一轮)
 *   GET    /metrics               趋势序列 hostId&range&bucket&from&to(默认 1h,非阻塞 sar 回填,并行查询)
 *   GET    /metrics/settings      采集设置
 *   PATCH  /metrics/settings      改采集周期 / 总开关 / 每机暂停
 *   POST   /import-ssh-config     只读检测预览 / 确认选择后导入
 *   + feature-router: SFTP / Inspect / Tunnels / Snippets & Batch Exec
 * 访问面:仅回环,并通过宿主 Connection / Peer 的来源与身份校验。
 */

import { readdir, stat } from 'node:fs/promises';
import type { IncomingMessage, ServerResponse } from 'node:http';
import { homedir } from 'node:os';
import { join } from 'node:path';
import type { AlertConfig, HostEntry, HostInput, ImportConfirmation, MetricsSettings } from '../types.ts';
import {
  allowedBuckets,
  assertHostId,
  buildSeries,
  isMetricBucket,
  isMetricRangeKind,
  normalizeSettings,
  resolveBucket,
  resolveRange,
} from '../metrics.ts';
import { AlertTracker } from './alerts.ts';
import type { HostPool } from './pool.ts';
import { assertJumpTarget, normalizeInput, type HostStore } from './store.ts';
import type { MetricStore } from './metric-store.ts';
import type { MetricRecorder } from './recorder.ts';
import type { SarBackfill } from './backfill.ts';
import type { ExpandedSshConfig } from './sshconfig.ts';
import { createSshImporter } from './importer.ts';
import { requestRejection, type RequestConnection, type RequestPeer } from './auth.ts';
import { createFeatureRouter, type FeatureServices } from './feature-router.ts';
export { isLoopback } from './auth.ts';

const NON_KEY_NAMES = new Set([
  'config',
  'known_hosts',
  'authorized_keys',
  'authorized_keys2',
  'environment',
  'rc',
]);

const NON_KEY_EXT_RE = /\.(pub|ppk|bak|old|tmp|log|txt|md|json|conf|cfg)$/i;

/** 扫描 ~/.ssh 下候选私钥文件路径(只检查目录项与 stat,绝不读取文件内容)。 */
export async function scanSshKeys(sshDir?: string): Promise<string[]> {
  const defaultDir = join(homedir(), '.ssh');
  const dir = sshDir ?? defaultDir;
  const useTilde = sshDir === undefined;
  let names: string[];
  try {
    names = await readdir(dir);
  } catch {
    return [];
  }
  names.sort((a, b) => a.localeCompare(b));
  const out: string[] = [];
  for (const name of names) {
    if (name.startsWith('.')) continue;
    const lower = name.toLowerCase();
    if (NON_KEY_NAMES.has(lower)) continue;
    if (lower.startsWith('known_hosts.') || lower.startsWith('config.')) continue;
    if (NON_KEY_EXT_RE.test(lower)) continue;
    try {
      const st = await stat(join(dir, name));
      if (!st.isFile()) continue;
    } catch {
      continue;
    }
    out.push(useTilde ? `~/.ssh/${name}` : join(dir, name));
  }
  return out;
}

function sendJson(res: ServerResponse, status: number, body: unknown): void {
  res.writeHead(status, { 'content-type': 'application/json; charset=utf-8' });
  res.end(JSON.stringify(body));
}

function readBody(req: IncomingMessage): Promise<string> {
  return new Promise((resolve, reject) => {
    let data = '';
    req.on('data', (chunk: Buffer) => {
      data += chunk.toString('utf8');
      if (data.length > 256 * 1024) {
        reject(new Error('请求体过大'));
        req.destroy();
      }
    });
    req.on('end', () => resolve(data));
    req.on('error', reject);
  });
}

async function readJsonBody<T>(req: IncomingMessage): Promise<T> {
  const text = await readBody(req);
  if (text.trim().length === 0) return {} as T;
  try {
    return JSON.parse(text) as T;
  } catch {
    throw Object.assign(new Error('JSON 解析失败'), { status: 400 });
  }
}

function parseMs(raw: string | null): number | undefined {
  if (raw === null || raw.length === 0) return undefined;
  const n = Number(raw);
  return Number.isFinite(n) ? n : undefined;
}

export interface ApiRouterOptions extends FeatureServices {
  alerts?: AlertTracker;
  sshDir?: string;
}

/** 创建 API 路由处理器(prefix:/server-deck/api)。 */
export function createApiRouter(
  store: HostStore,
  ssh: HostPool,
  metrics: MetricStore,
  recorder: MetricRecorder,
  backfill?: SarBackfill,
  connection?: RequestConnection,
  readImportConfig?: () => Promise<string | ExpandedSshConfig>,
  alertsOrOptions?: AlertTracker | ApiRouterOptions,
  legacyOptions?: ApiRouterOptions,
): (req: IncomingMessage, res: ServerResponse, peer?: RequestPeer) => Promise<void> {
  const opts: ApiRouterOptions = alertsOrOptions instanceof AlertTracker
    ? { ...legacyOptions, alerts: alertsOrOptions }
    : { ...alertsOrOptions, ...legacyOptions };
  const importer = createSshImporter(store, readImportConfig, (id) => ssh.close(id));
  const alertTracker = opts.alerts ?? new AlertTracker();
  const handleFeature = createFeatureRouter({
    store,
    ssh,
    recorder,
    tunnels: opts.tunnels,
    snippets: opts.snippets,
  });
  return async (req, res, peer) => {
    const rejection = requestRejection(req, connection, peer);
    if (rejection !== undefined) {
      sendJson(res, rejection.status, { error: rejection.error });
      return;
    }
    const url = new URL(req.url ?? '/', 'http://loopback');
    const raw = url.pathname;
    const stripped = raw.startsWith('/server-deck/api') ? raw.slice('/server-deck/api'.length) : raw;
    const path = stripped.replace(/\/+$/, '') || '/';
    const method = req.method ?? 'GET';

    try {
      if (path === '/hosts' && method === 'GET') {
        sendJson(res, 200, { ok: true, hosts: store.list() });
        return;
      }
      if (path === '/hosts' && method === 'POST') {
        const body = await readJsonBody<HostInput>(req);
        const entry = await store.create(body);
        sendJson(res, 201, { ok: true, host: entry });
        return;
      }
      if (path === '/hosts/test-unsaved' && method === 'POST') {
        const body = await readJsonBody<HostInput & { id?: unknown }>(req);
        if (body === null || typeof body !== 'object' || Array.isArray(body)) {
          sendJson(res, 400, { ok: false, error: '请求体无效' });
          return;
        }
        let fields: ReturnType<typeof normalizeInput>['fields'];
        let secret: ReturnType<typeof normalizeInput>['secret'];
        try {
          ({ fields, secret } = normalizeInput(body));
        } catch (error) {
          sendJson(res, 400, { ok: false, error: error instanceof Error ? error.message : String(error) });
          return;
        }
        const existingId = typeof body.id === 'string' && body.id.trim().length > 0 ? body.id.trim() : undefined;
        const existing = existingId !== undefined ? store.get(existingId) : undefined;
        const host = fields.host ?? existing?.host;
        const username = fields.username ?? existing?.username;
        const auth = fields.auth ?? existing?.auth;
        if (!host || !username || !auth) {
          sendJson(res, 400, { ok: false, error: 'host / username / auth 为必填' });
          return;
        }
        const port = fields.port ?? existing?.port ?? 22;
        const keyPath = body.keyPath !== undefined ? fields.keyPath : existing?.keyPath;
        const jumpHostId = body.jumpHostId !== undefined ? fields.jumpHostId : existing?.jumpHostId;
        const tempId = existing?.id ?? '__unsaved_test__';
        try {
          assertJumpTarget(tempId, jumpHostId, store.list());
        } catch (error) {
          sendJson(res, 400, { ok: false, error: error instanceof Error ? error.message : String(error) });
          return;
        }
        const effectiveSecret: { password?: string; passphrase?: string } = existing !== undefined
          ? { ...store.getSecret(existing.id) }
          : {};
        if (body.password === null) delete effectiveSecret.password;
        else if (secret.password !== undefined) effectiveSecret.password = secret.password;
        if (body.passphrase === null) delete effectiveSecret.passphrase;
        else if (secret.passphrase !== undefined) effectiveSecret.passphrase = secret.passphrase;

        const transient: HostEntry = {
          id: tempId,
          name: fields.name ?? existing?.name ?? `${username}@${host}`,
          host,
          port,
          username,
          auth,
          keyPath,
          jumpHostId,
          createdAt: existing?.createdAt ?? '',
        };
        const result = await ssh.test(transient, effectiveSecret);
        sendJson(res, 200, result);
        return;
      }
      if (path === '/ssh-keys' && method === 'GET') {
        const keys = await scanSshKeys(opts.sshDir);
        sendJson(res, 200, { ok: true, keys });
        return;
      }
      if (path === '/alerts' && method === 'GET') {
        const hostParam = url.searchParams.get('hostId');
        const hostId = hostParam !== null && hostParam.length > 0 ? assertHostId(hostParam) : undefined;
        sendJson(res, 200, {
          ok: true,
          alerts: alertTracker.getAlerts(hostId),
          config: alertTracker.getConfig(),
        });
        return;
      }
      if (path === '/alerts/config' && method === 'PATCH') {
        const body = await readJsonBody<Partial<AlertConfig>>(req);
        if (body === null || typeof body !== 'object' || Array.isArray(body)) {
          sendJson(res, 400, { error: '告警配置格式无效' });
          return;
        }
        const config = await alertTracker.updateConfig(body);
        sendJson(res, 200, { ok: true, config });
        return;
      }
      if (path === '/status' && method === 'GET') {
        const force = url.searchParams.get('force') === '1' || url.searchParams.get('force') === 'true';
        const statuses = force ? await recorder.tick(true) : recorder.latestStatuses();
        sendJson(res, 200, { ok: true, statuses });
        return;
      }
      if (path === '/metrics/settings' && method === 'GET') {
        sendJson(res, 200, { ok: true, settings: metrics.getSettings() });
        return;
      }
      if (path === '/metrics/settings' && method === 'PATCH') {
        const body = await readJsonBody<Partial<MetricsSettings>>(req);
        const merged = normalizeSettings({ ...metrics.getSettings(), ...body });
        const settings = await metrics.saveSettings(merged);
        recorder.arm();
        sendJson(res, 200, { ok: true, settings });
        return;
      }
      if (path === '/metrics' && method === 'GET') {
        const rangeRaw = url.searchParams.get('range') ?? '1h';
        if (!isMetricRangeKind(rangeRaw)) {
          sendJson(res, 400, { error: 'range 必须是 1h | 24h | 7d | 30d | custom' });
          return;
        }
        const bucketRaw = url.searchParams.get('bucket') ?? 'auto';
        if (bucketRaw !== 'auto' && !isMetricBucket(bucketRaw)) {
          sendJson(res, 400, { error: 'bucket 无效' });
          return;
        }
        const now = Date.now();
        const customFrom = parseMs(url.searchParams.get('from'));
        const customTo = parseMs(url.searchParams.get('to'));
        const { from, to } = resolveRange(
          rangeRaw,
          now,
          rangeRaw === 'custom' && customFrom !== undefined && customTo !== undefined
            ? { from: customFrom, to: customTo }
            : undefined,
        );
        const { requested, bucketUsed } = resolveBucket(to - from, bucketRaw === 'auto' ? 'auto' : bucketRaw);
        const hostParam = url.searchParams.get('hostId');
        const ids = hostParam !== null && hostParam.length > 0
          ? [assertHostId(hostParam)]
          : store.list().map((h) => h.id);
        // 窗口早于本地最早样本时后台异步触发 sar 回填,绝不阻塞 HTTP 响应
        if (backfill !== undefined) {
          for (const id of ids) {
            void backfill.ensure(id, from, to).catch(() => { /* 忽略 */ });
          }
        }
        const series = await Promise.all(
          ids.map(async (id) => {
            const samples = await metrics.query(id, from, to);
            return buildSeries(id, samples, from, to, bucketUsed);
          }),
        );
        sendJson(res, 200, {
          ok: true,
          from,
          to,
          range: rangeRaw,
          bucket: requested,
          bucketUsed,
          allowedBuckets: allowedBuckets(to - from),
          series,
        });
        return;
      }
      if (path === '/import-ssh-config' && method === 'POST') {
        const body = await readJsonBody<Partial<ImportConfirmation> & { action?: unknown; dryRun?: unknown }>(req);
        if (body === null || typeof body !== 'object' || Array.isArray(body)) {
          sendJson(res, 400, { error: '导入请求无效' });
        } else if (body.action === undefined || body.action === 'preview') {
          sendJson(res, 200, { ok: true, ...(await importer.preview()) });
        } else if (body.action === 'confirm') {
          sendJson(res, 200, { ok: true, ...(await importer.confirm(body as ImportConfirmation)) });
        } else {
          sendJson(res, 400, { error: '导入 action 必须是 preview 或 confirm' });
        }
        return;
      }

      const m = /^\/hosts\/([^/]+)(\/test)?$/.exec(path);
      if (m !== null) {
        const id = decodeURIComponent(m[1]);
        if (method === 'PATCH') {
          const body = await readJsonBody<HostInput>(req);
          const before = store.get(id);
          const affected = store.dependents(id);
          const entry = await store.update(id, body);
          const connectionChanged = (['host', 'port', 'username', 'auth', 'keyPath', 'jumpHostId'] as const)
            .some((field) => before?.[field] !== entry[field])
            || [body.password, body.passphrase].some((value) => value === null || (typeof value === 'string' && value.length > 0));
          if (connectionChanged) {
            for (const hostId of affected) {
              ssh.close(hostId);
              if (opts.tunnels !== undefined) await opts.tunnels.stopForHost(hostId);
            }
          }
          sendJson(res, 200, { ok: true, host: entry });
          return;
        }
        if (method === 'DELETE') {
          // remove 会清除直接 jumpHostId,先捕获整个旧依赖图。
          const affected = store.dependents(id);
          for (const hostId of affected) {
            ssh.close(hostId);
            if (hostId !== id && opts.tunnels !== undefined) {
              await opts.tunnels.stopForHost(hostId);
            }
          }
          if (opts.tunnels !== undefined) await opts.tunnels.removeForHost(id);
          recorder.forget(id);
          alertTracker.forget(id);
          const removed = await store.remove(id);
          if (removed) await metrics.removeHost(id);
          sendJson(res, removed ? 200 : 404, removed ? { ok: true } : { error: '主机不存在' });
          return;
        }
        if (method === 'POST' && m[2] === '/test') {
          const host = store.get(id);
          if (host === undefined) { sendJson(res, 404, { error: '主机不存在' }); return; }
          const result = await ssh.test(host);
          sendJson(res, 200, result);
          return;
        }
      }

      if (await handleFeature(req, res, url, path, method)) return;

      sendJson(res, 404, { error: `未知路由 ${method} ${path}` });
    } catch (error) {
      if (res.headersSent) return;
      const status = (error as { status?: number }).status ?? 500;
      sendJson(res, status, { error: error instanceof Error ? error.message : String(error) });
    }
  };
}
