import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mkdir, mkdtemp, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { Readable } from 'node:stream';
import type { IncomingMessage, ServerResponse } from 'node:http';
import { apply } from '../src/index.ts';
import type { Context } from '@deepseek-ai/cordis';
import { AlertTracker } from '../src/server/alerts.ts';
import { registerExecTools } from '../src/server/exec-tools.ts';
import { MetricStore } from '../src/server/metric-store.ts';
import { HostPool } from '../src/server/pool.ts';
import { MetricRecorder } from '../src/server/recorder.ts';
import type { SarBackfill } from '../src/server/backfill.ts';
import { createApiRouter, scanSshKeys } from '../src/server/router.ts';
import { HostStore } from '../src/server/store.ts';
import type { HostEntry, HostStatus } from '../src/types.ts';

async function invoke(
  router: ReturnType<typeof createApiRouter>,
  method: string,
  path: string,
  body?: unknown,
  remoteAddress = '127.0.0.1',
): Promise<{ status: number; body: any }> {
  const payload = body === undefined ? [] : [Buffer.from(JSON.stringify(body))];
  const req = Readable.from(payload) as IncomingMessage;
  Object.assign(req, { url: `/server-deck/api${path}`, method, socket: { remoteAddress } });
  let status = 0;
  let response = '';
  await router(req, {
    writeHead(code: number) { status = code; },
    end(text: string) { response = text; },
  } as ServerResponse);
  return { status, body: response ? JSON.parse(response) : null };
}

test('GET /metrics: 默认 range=1h, 后台非阻塞 backfill, 并行查询多主机与 net 趋势', async () => {
  const dir = await mkdtemp(join(tmpdir(), 'sd-api-metrics-'));
  const store = new HostStore(dir);
  await store.load();
  const h1 = await store.create({ name: 'alpha', host: '10.0.0.1', username: 'u', auth: 'agent' });
  const h2 = await store.create({ name: 'beta', host: '10.0.0.2', username: 'u', auth: 'agent' });

  const metrics = new MetricStore(join(dir, 'metrics'));
  await metrics.load();
  const now = Date.now();
  await metrics.append(h1.id, { t: now - 10_000, cpu: 25, mem: 45, disk: 55, netRxBps: 4096, netTxBps: 2048, online: true });
  await metrics.append(h2.id, { t: now - 10_000, cpu: 65, mem: 75, disk: 85, netRxBps: 8192, netTxBps: 1024, online: true });

  // backfill 故意永不 resolve, 验证 GET /metrics 绝不阻塞
  const backfillCalls: string[] = [];
  const hangingBackfill = {
    ensure(hostId: string) {
      backfillCalls.push(hostId);
      return new Promise<void>(() => { /* 模拟 12s sar 超时挂起 */ });
    },
  } as unknown as SarBackfill;

  const router = createApiRouter(
    store,
    {} as HostPool,
    metrics,
    {} as MetricRecorder,
    hangingBackfill,
    { requestRejection: () => undefined },
  );

  const started = Date.now();
  const res = await invoke(router, 'GET', '/metrics');
  const elapsed = Date.now() - started;
  assert.equal(res.status, 200);
  assert.equal(res.body.ok, true);
  assert.equal(res.body.range, '1h');
  assert.ok(elapsed < 500, `GET /metrics should be non-blocking, took ${elapsed}ms`);
  assert.deepEqual(backfillCalls.sort(), [h1.id, h2.id].sort());
  assert.equal(res.body.series.length, 2);
  const s1 = res.body.series.find((s: { hostId: string }) => s.hostId === h1.id);
  assert.equal(s1.cpu.latest, 25);
  assert.equal(s1.netRx.latest, 4096);
  assert.equal(s1.netTx.latest, 2048);

  // 非法 range 返回 400 且提示正确范围
  const bad = await invoke(router, 'GET', '/metrics?range=3h');
  assert.equal(bad.status, 400);
  assert.match(bad.body.error, /1h \| 24h \| 7d \| 30d \| custom/);
});

test('POST /hosts/test-unsaved: 不落盘测试、编辑态继承跳板与已保存密码、拒绝非法输入', async () => {
  const dir = await mkdtemp(join(tmpdir(), 'sd-api-unsaved-'));
  const store = new HostStore(dir);
  await store.load();
  const jump = await store.create({ name: 'bastion', host: '10.0.0.1', username: 'ops', auth: 'agent' });
  const existing = await store.create({
    name: 'db', host: '10.0.0.2', port: 22, username: 'dbu', auth: 'password', password: 'saved-secret-value', jumpHostId: jump.id,
  });

  const calls: Array<{ host: HostEntry; secret?: { password?: string; passphrase?: string } }> = [];
  const pool = {
    async test(host: HostEntry, secret?: { password?: string; passphrase?: string }) {
      calls.push({ host, secret });
      return { ok: true as const, latencyMs: 17 };
    },
  } as unknown as HostPool;

  const router = createApiRouter(
    store,
    pool,
    {} as MetricStore,
    {} as MetricRecorder,
    undefined,
    { requestRejection: () => undefined },
  );

  // 1) 全新未保存主机
  const r1 = await invoke(router, 'POST', '/hosts/test-unsaved', {
    name: 'new-box', host: '10.0.0.9', port: 2222, username: 'root', auth: 'password', password: 'temp-password', jumpHostId: jump.id,
  });
  assert.equal(r1.status, 200);
  assert.deepEqual(r1.body, { ok: true, latencyMs: 17 });
  assert.equal(store.list().length, 2, 'test-unsaved must not persist');
  assert.equal(calls[0].host.host, '10.0.0.9');
  assert.equal(calls[0].host.jumpHostId, jump.id);
  assert.equal(calls[0].secret?.password, 'temp-password');
  assert.ok(!JSON.stringify(r1.body).includes('temp-password'));

  // 2) 编辑已有主机且未传 password: 继承已保存密码与 jumpHostId
  const r2 = await invoke(router, 'POST', '/hosts/test-unsaved', {
    id: existing.id, host: '10.0.0.20', port: 2200,
  });
  assert.equal(r2.status, 200);
  assert.equal(calls[1].host.host, '10.0.0.20');
  assert.equal(calls[1].host.port, 2200);
  assert.equal(calls[1].host.jumpHostId, jump.id);
  assert.equal(calls[1].secret?.password, 'saved-secret-value');
  assert.ok(!JSON.stringify(r2.body).includes('saved-secret-value'));

  // 3) 缺少必填字段或非法跳板返回 400
  const r3 = await invoke(router, 'POST', '/hosts/test-unsaved', { host: '10.0.0.3' });
  assert.equal(r3.status, 400);
  assert.equal(r3.body.ok, false);
  const r4 = await invoke(router, 'POST', '/hosts/test-unsaved', {
    host: '10.0.0.3', username: 'u', auth: 'agent', jumpHostId: 'non-existent',
  });
  assert.equal(r4.status, 400);
  assert.equal(r4.body.ok, false);
});

test('GET /ssh-keys, GET /alerts, PATCH /alerts/config 及鉴权门禁', async () => {
  const dir = await mkdtemp(join(tmpdir(), 'sd-api-misc-'));
  const sshDir = join(dir, 'ssh');
  await mkdir(join(sshDir, 'subdir'), { recursive: true });
  await writeFile(join(sshDir, 'id_ed25519'), 'PRIVATE KEY BODY', 'utf8');
  await writeFile(join(sshDir, 'id_ed25519.pub'), 'ssh-ed25519 AAAA', 'utf8');
  await writeFile(join(sshDir, 'id_rsa'), 'RSA KEY', 'utf8');
  await writeFile(join(sshDir, 'config'), 'Host foo\n', 'utf8');
  await writeFile(join(sshDir, 'known_hosts'), '10.0.0.1 ssh-ed25519 ...\n', 'utf8');
  await writeFile(join(sshDir, 'known_hosts.old'), '...', 'utf8');
  await writeFile(join(sshDir, 'authorized_keys'), '...', 'utf8');
  await writeFile(join(sshDir, '.DS_Store'), '...', 'utf8');

  const scanned = await scanSshKeys(sshDir);
  assert.deepEqual(scanned, [join(sshDir, 'id_ed25519'), join(sshDir, 'id_rsa')]);

  const store = new HostStore(dir);
  await store.load();
  const alerts = new AlertTracker(dir);
  await alerts.load();
  alerts.evaluate('h1', 'web', { id: 'h1', state: 'online', memPercent: 95 }, 5000);

  const router = createApiRouter(
    store,
    {} as HostPool,
    {} as MetricStore,
    {} as MetricRecorder,
    undefined,
    { requestRejection: () => undefined },
    undefined,
    alerts,
    { sshDir },
  );

  const keysRes = await invoke(router, 'GET', '/ssh-keys');
  assert.equal(keysRes.status, 200);
  assert.deepEqual(keysRes.body, { ok: true, keys: [join(sshDir, 'id_ed25519'), join(sshDir, 'id_rsa')] });

  const alertsRes = await invoke(router, 'GET', '/alerts');
  assert.equal(alertsRes.status, 200);
  assert.equal(alertsRes.body.ok, true);
  assert.equal(alertsRes.body.alerts.length, 1);
  assert.equal(alertsRes.body.alerts[0].kind, 'high_mem');
  assert.equal(alertsRes.body.config.memThreshold, 90);

  const patchRes = await invoke(router, 'PATCH', '/alerts/config', { cpuThreshold: 75, diskThreshold: 80 });
  assert.equal(patchRes.status, 200);
  assert.equal(patchRes.body.config.cpuThreshold, 75);
  assert.equal(patchRes.body.config.diskThreshold, 80);

  // 非回环访问新端点全部被 403 拒绝
  for (const [m, p] of [['GET', '/ssh-keys'], ['GET', '/alerts'], ['PATCH', '/alerts/config'], ['POST', '/hosts/test-unsaved']] as const) {
    const rejected = await invoke(router, m, p, {}, '192.168.1.99');
    assert.equal(rejected.status, 403);
  }
});

test('AI 工具: server_deck_hosts 丰富指标/备注/跳板名, server_deck_metrics 只读摘要与告警', async () => {
  const dir = await mkdtemp(join(tmpdir(), 'sd-ai-tools-'));
  const store = new HostStore(dir);
  await store.load();
  const jump = await store.create({ name: 'prod-jump', host: '10.0.0.1', username: 'ops', auth: 'agent' });
  const app = await store.create({
    name: 'prod-app',
    host: '10.0.0.2',
    username: 'app',
    auth: 'password',
    password: 'super-secret-password',
    jumpHostId: jump.id,
    notes: 'Main API node',
    tags: ['prod'],
  });

  const metrics = new MetricStore(join(dir, 'metrics'));
  await metrics.load();
  const now = Date.now();
  await metrics.append(app.id, { t: now - 30_000, cpu: 20, mem: 40, disk: 60, netRxBps: 1000, netTxBps: 500, online: true });
  await metrics.append(app.id, { t: now - 10_000, cpu: 80, mem: 50, disk: 62, netRxBps: 3000, netTxBps: 1500, online: true });

  const alerts = new AlertTracker(dir);
  await alerts.load();
  alerts.evaluate(app.id, app.name, { id: app.id, state: 'online', diskPercent: 90 }, now - 5_000);

  const statuses: HostStatus[] = [
    { id: jump.id, state: 'online', osName: 'Ubuntu', cpuPercent: 5, memPercent: 20, diskPercent: 30 },
    { id: app.id, state: 'online', osName: 'Debian', cpuPercent: 80, memPercent: 50, diskPercent: 62 },
  ];
  const recorder = {
    latestStatuses: () => statuses,
    latestOf: (id: string) => statuses.find((s) => s.id === id) ?? { id, state: 'unknown' },
  } as unknown as MetricRecorder;

  const registered = new Map<string, any>();
  const ctx = {
    tools: {
      register(tool: any) { registered.set(tool.name, tool); },
    },
    systemPrompt: { section() {} },
  };
  registerExecTools(ctx, store, {} as HostPool, recorder, metrics, alerts);

  const hostsTool = registered.get('server_deck_hosts');
  assert.ok(hostsTool);
  assert.equal(hostsTool.isConcurrencySafe({}), true);
  const hostsExec = await hostsTool.execute({});
  const hostsOut = hostsExec?.structuredContent ?? hostsExec;
  assert.ok(!JSON.stringify(hostsExec).includes('super-secret-password'));
  const appItem = hostsOut.hosts.find((h: { id: string }) => h.id === app.id);
  assert.equal(appItem.cpuPercent, 80);
  assert.equal(appItem.memPercent, 50);
  assert.equal(appItem.diskPercent, 62);
  assert.equal(appItem.notes, 'Main API node');
  assert.equal(appItem.jumpHostName, 'prod-jump');

  const metricsTool = registered.get('server_deck_metrics');
  assert.ok(metricsTool);
  assert.equal(metricsTool.isConcurrencySafe({ host: 'prod-app', range: '1h' }), true);
  const mExec = await metricsTool.execute({ host: 'prod-app', range: '1h' });
  const mOut = mExec?.structuredContent ?? mExec;
  assert.equal(mOut.hostId, app.id);
  assert.equal(mOut.range, '1h');
  assert.equal(mOut.cpu.avg, 50);
  assert.equal(mOut.cpu.max, 80);
  assert.equal(mOut.cpu.min, 20);
  assert.equal(mOut.cpu.latest, 80);
  assert.equal(mOut.netRx.avg, 2000);
  assert.equal(mOut.netTx.avg, 1000);
  assert.equal(mOut.recentAlerts.length, 1);
  assert.equal(mOut.recentAlerts[0].kind, 'high_disk');
  const renderedText = Array.isArray(mExec?.content)
    ? mExec.content.map((c: { text?: string }) => c.text ?? '').join('\n')
    : metricsTool.output.render({ host: 'prod-app', range: '1h' }, mOut)[0].text;
  assert.ok(renderedText.includes('prod-app'));
  assert.ok(renderedText.includes('high_disk'));
});

test('插件 dispose 调用 metrics.flushAll() 并清理采集与连接', async (t) => {
  t.mock.method(HostStore.prototype, 'load', async () => {});
  t.mock.method(MetricStore.prototype, 'load', async () => {});
  t.mock.method(AlertTracker.prototype, 'load', async () => {});
  t.mock.method(MetricRecorder.prototype, 'start', () => {});
  const stop = t.mock.method(MetricRecorder.prototype, 'stop', () => {});
  const closeAll = t.mock.method(HostPool.prototype, 'closeAll', () => {});
  const flushAll = t.mock.method(MetricStore.prototype, 'flushAll', async () => {});
  const cleanups: Array<() => void> = [];
  const ctx = {
    get: () => ({ requestRejection: () => undefined }),
    webServer: { register: () => () => {}, registerUpgrade: () => () => {} },
    tools: { register: () => {} },
    systemPrompt: { section: () => {} },
    effect: (fn: () => () => void) => { cleanups.push(fn()); },
  };
  apply(ctx as unknown as Context);
  for (const cleanup of [...cleanups].reverse()) cleanup();
  assert.equal(stop.mock.callCount(), 1);
  assert.equal(closeAll.mock.callCount(), 1);
  assert.equal(flushAll.mock.callCount(), 1);
});
