import { test, type TestContext } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtemp, rm } from 'node:fs/promises';
import { createServer } from 'node:http';
import type { AddressInfo } from 'node:net';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import type { HostEntry } from '../src/types.ts';
import type { HostPool } from '../src/server/pool.ts';
import type { HostStore } from '../src/server/store.ts';
import type { MetricStore } from '../src/server/metric-store.ts';
import type { MetricRecorder } from '../src/server/recorder.ts';
import { createApiRouter } from '../src/server/router.ts';
import { BUILTIN_SNIPPETS, SnippetStore, executeBatchCommand } from '../src/server/snippets.ts';

test('SnippetStore pre-seeds 6 built-ins, protects them from mutation, and persists user snippets atomically', async (t: TestContext) => {
  const dir = await mkdtemp(join(tmpdir(), 'sd-snippets-'));
  t.after(() => rm(dir, { recursive: true, force: true }));

  const store = new SnippetStore(dir);
  const initial = await store.list();
  assert.equal(initial.length, 6);
  assert.equal(BUILTIN_SNIPPETS.length, 6);
  assert.equal(initial.every((s) => s.builtin === true), true);

  // Built-in snippets cannot be modified or deleted
  await assert.rejects(() => store.update(BUILTIN_SNIPPETS[0]!.id, { name: 'hacked' }), /不可修改/);
  await assert.rejects(() => store.remove(BUILTIN_SNIPPETS[0]!.id), /不可删除/);

  // Create user snippet
  const created = await store.create({
    name: 'Check Nginx Config',
    command: 'nginx -t',
    description: 'Validate nginx syntax',
    tags: ['nginx', 'readonly'],
    autoRun: false,
  });
  assert.equal(created.builtin, false);
  assert.equal(created.name, 'Check Nginx Config');
  assert.deepEqual(created.tags, ['nginx', 'readonly']);

  // Reload in a new instance
  const reloaded = new SnippetStore(dir);
  const all = await reloaded.list();
  assert.equal(all.length, 7);
  assert.equal(all.at(-1)?.id, created.id);

  // Update & delete
  const updated = await reloaded.update(created.id, { name: 'Nginx Test', autoRun: true });
  assert.equal(updated.name, 'Nginx Test');
  assert.equal(updated.autoRun, true);
  assert.equal(updated.command, 'nginx -t');

  assert.equal(await reloaded.remove(created.id), true);
  assert.equal(await reloaded.remove(created.id), false);
  assert.equal((await new SnippetStore(dir).list()).length, 6);
});

test('executeBatchCommand enforces concurrency 4, wraps Windows commands, clamps timeout, truncates capture, and preserves order', async () => {
  const hosts: HostEntry[] = Array.from({ length: 7 }, (_, i) => ({
    id: `srv_${String(i)}`,
    name: `host-${String(i)}`,
    host: `10.0.0.${String(i + 1)}`,
    port: 22,
    username: 'ops',
    auth: 'agent',
    createdAt: '',
  }));
  const hostStore = {
    list: () => hosts,
    get: (id: string) => hosts.find((h) => h.id === id),
  } as unknown as HostStore;

  const recorder = {
    latestStatuses: () => [
      { id: 'srv_0', state: 'online' as const, osName: 'Ubuntu 24.04' },
      { id: 'srv_1', state: 'online' as const, osName: 'Microsoft Windows 11' },
    ],
  };

  let inFlight = 0;
  let maxInFlight = 0;
  const seenCommands = new Map<string, { cmd: string; timeoutMs: number }>();

  const pool = {
    exec: async (id: string, cmd: string, timeoutMs: number) => {
      inFlight += 1;
      maxInFlight = Math.max(maxInFlight, inFlight);
      seenCommands.set(id, { cmd, timeoutMs });
      try {
        // Stagger durations so faster hosts complete out of order
        const delay = id === 'srv_0' ? 40 : 15;
        await new Promise((r) => setTimeout(r, delay));
        if (id === 'srv_2') return { code: 2, stdout: '', stderr: 'permission denied' };
        if (id === 'srv_3') return { code: null, stdout: 'partial', stderr: 'timeout' };
        if (id === 'srv_4') throw new Error('SSH 连接失败: ECONNREFUSED');
        if (id === 'srv_5') return { code: 0, stdout: 'x'.repeat(40_000), stderr: '' };
        return { code: 0, stdout: `ok:${id}`, stderr: '' };
      } finally {
        inFlight -= 1;
      }
    },
  } as unknown as HostPool;

  const results = await executeBatchCommand(hostStore, pool, recorder, {
    hostIds: ['srv_0', 'srv_1', 'srv_2', 'srv_3', 'srv_4', 'srv_5', 'srv_6', 'srv_missing', 'srv_0'],
    command: 'hostname && uptime',
    timeoutMs: 250, // should clamp to 1000
  });

  // Deduplicated srv_0, preserved order for 8 unique targets
  assert.deepEqual(
    results.map((r) => r.hostId),
    ['srv_0', 'srv_1', 'srv_2', 'srv_3', 'srv_4', 'srv_5', 'srv_6', 'srv_missing'],
  );
  assert.equal(maxInFlight <= 4, true);
  assert.equal(maxInFlight >= 2, true);

  // Timeout clamped to 1000ms; Windows host wrapped with EncodedCommand, Linux unwrapped
  assert.equal(seenCommands.get('srv_0')?.timeoutMs, 1000);
  assert.equal(seenCommands.get('srv_0')?.cmd, 'hostname && uptime');
  assert.equal(seenCommands.get('srv_1')?.cmd.includes('-EncodedCommand'), true);

  assert.equal(results[0]!.ok, true);
  assert.equal(results[0]!.stdout, 'ok:srv_0');
  assert.equal(results[2]!.ok, false);
  assert.equal(results[2]!.code, 2);
  assert.equal(results[3]!.ok, false);
  assert.equal(results[3]!.timedOut, true);
  assert.equal(results[3]!.code, undefined);
  assert.equal(results[4]!.ok, false);
  assert.match(results[4]!.error ?? '', /ECONNREFUSED/);
  assert.equal(results[5]!.truncated, true);
  assert.equal(results[5]!.stdout.includes('[truncated'), true);
  assert.equal(results[7]!.ok, false);
  assert.equal(results[7]!.error, '主机不存在');
});

test('Snippets & batch-exec REST endpoints work through createApiRouter with auth enforcement', async (t: TestContext) => {
  const dir = await mkdtemp(join(tmpdir(), 'sd-snippets-rest-'));
  t.after(() => rm(dir, { recursive: true, force: true }));

  const hosts: HostEntry[] = [
    { id: 'srv_a', name: 'alpha', host: '10.0.0.10', port: 22, username: 'ops', auth: 'agent', createdAt: '' },
  ];
  const hostStore = {
    list: () => hosts,
    get: (id: string) => hosts.find((h) => h.id === id),
    dependents: (id: string) => [id],
  } as unknown as HostStore;
  const pool = {
    exec: async (_id: string, cmd: string) => ({ code: 0, stdout: `ran:${cmd}`, stderr: '' }),
  } as unknown as HostPool;
  const snippets = new SnippetStore(dir);

  let authed = false;
  const router = createApiRouter(
    hostStore,
    pool,
    { removeHost: async () => {} } as unknown as MetricStore,
    { latestStatuses: () => [], forget() {} } as unknown as MetricRecorder,
    undefined,
    { requestRejection: () => (authed ? undefined : 401) },
    undefined,
    { snippets },
  );

  const server = createServer((req, res) => { void router(req, res); });
  await new Promise<void>((resolve) => server.listen(0, '127.0.0.1', resolve));
  const port = (server.address() as AddressInfo).port;
  const baseUrl = `http://127.0.0.1:${String(port)}/server-deck/api`;
  t.after(async () => { await new Promise<void>((resolve) => server.close(() => resolve())); });

  // Unauthenticated rejected
  assert.equal((await fetch(`${baseUrl}/snippets`)).status, 401);
  assert.equal((await fetch(`${baseUrl}/snippets/batch-exec`, { method: 'POST', body: '{}' })).status, 401);

  authed = true;
  // GET /snippets
  const listRes = await (await fetch(`${baseUrl}/snippets`)).json() as { ok: boolean; snippets: Array<{ id: string }> };
  assert.equal(listRes.ok, true);
  assert.equal(listRes.snippets.length, 6);

  // POST /snippets
  const createRes = await fetch(`${baseUrl}/snippets`, {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ name: 'Uptime', command: 'uptime', tags: ['status'] }),
  });
  assert.equal(createRes.status, 201);
  const created = (await createRes.json() as { ok: boolean; snippet: { id: string } }).snippet;

  // PATCH /snippets/:sid
  const patchRes = await fetch(`${baseUrl}/snippets/${created.id}`, {
    method: 'PATCH',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ name: 'Uptime v2' }),
  });
  assert.equal(patchRes.status, 200);
  assert.equal(((await patchRes.json()) as { snippet: { name: string } }).snippet.name, 'Uptime v2');

  // PATCH builtin -> 403
  assert.equal(
    (await fetch(`${baseUrl}/snippets/${BUILTIN_SNIPPETS[0]!.id}`, {
      method: 'PATCH',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ name: 'nope' }),
    })).status,
    403,
  );

  // POST /snippets/batch-exec
  const batchRes = await fetch(`${baseUrl}/snippets/batch-exec`, {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ hostIds: ['srv_a'], command: 'uptime' }),
  });
  assert.equal(batchRes.status, 200);
  const batchBody = await batchRes.json() as { ok: boolean; results: Array<{ hostId: string; ok: boolean; stdout: string }> };
  assert.equal(batchBody.ok, true);
  assert.equal(batchBody.results[0]!.stdout, 'ran:uptime');

  // DELETE /snippets/:sid
  assert.equal((await fetch(`${baseUrl}/snippets/${created.id}`, { method: 'DELETE' })).status, 200);
  assert.equal((await fetch(`${baseUrl}/snippets/${created.id}`, { method: 'DELETE' })).status, 404);
});
