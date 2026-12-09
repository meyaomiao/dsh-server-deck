import { test, type TestContext } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtemp, rm } from 'node:fs/promises';
import { createServer as createHttpServer } from 'node:http';
import { connect as tcpConnect, createServer as createTcpServer, type AddressInfo, type Socket } from 'node:net';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import type { ClientChannel } from 'ssh2';
import type { HostEntry } from '../src/types.ts';
import type { HostPool } from '../src/server/pool.ts';
import { HostStore } from '../src/server/store.ts';
import type { MetricStore } from '../src/server/metric-store.ts';
import type { MetricRecorder } from '../src/server/recorder.ts';
import { createApiRouter } from '../src/server/router.ts';
import { TunnelManager, normalizeTunnelInput } from '../src/server/tunnels.ts';

async function startEchoServer(t: TestContext): Promise<{ port: number; closeAll: () => void }> {
  const sockets = new Set<Socket>();
  const server = createTcpServer((sock) => {
    sockets.add(sock);
    sock.on('close', () => sockets.delete(sock));
    sock.on('data', (chunk) => {
      const buf = Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk);
      sock.write(Buffer.concat([Buffer.from('echo:'), buf]));
    });
  });
  await new Promise<void>((resolve) => server.listen(0, '127.0.0.1', resolve));
  const port = (server.address() as AddressInfo).port;
  const closeAll = (): void => {
    for (const s of sockets) s.destroy();
  };
  t.after(async () => {
    closeAll();
    await new Promise<void>((resolve) => server.close(() => resolve()));
  });
  return { port, closeAll };
}

function sendTcpEcho(host: string, port: number, payload: string): Promise<string> {
  return new Promise((resolve, reject) => {
    const client = tcpConnect({ host, port });
    let data = '';
    client.once('error', reject);
    client.on('data', (chunk) => {
      data += chunk.toString('utf8');
      if (data.length >= payload.length + 5) {
        client.end();
        resolve(data);
      }
    });
    client.once('connect', () => {
      client.write(payload);
    });
  });
}

test('normalizeTunnelInput strictly restricts localHost to loopback and validates ports', () => {
  const lookup = (id: string) => (id === 'srv_1' ? { id: 'srv_1', name: 'web' } : undefined);

  const okDefault = normalizeTunnelInput({ hostId: 'srv_1', localPort: 0, remoteHost: '127.0.0.1', remotePort: 5432 }, lookup);
  assert.equal(okDefault.localHost, '127.0.0.1');
  assert.equal(okDefault.localPort, 0);

  const okV6 = normalizeTunnelInput({ hostId: 'srv_1', localHost: '::1', localPort: 15432, remoteHost: 'db.internal', remotePort: 5432 }, lookup);
  assert.equal(okV6.localHost, '::1');
  assert.equal(okV6.localPort, 15432);

  for (const badHost of ['0.0.0.0', '::', '192.168.1.5', 'localhost', 'example.com']) {
    assert.throws(
      () => normalizeTunnelInput({ hostId: 'srv_1', localHost: badHost, localPort: 15432, remoteHost: '127.0.0.1', remotePort: 5432 }, lookup),
      /回环地址/,
    );
  }
  for (const badPort of [-1, 22, 80, 443, 1023, 65536, 12.5]) {
    assert.throws(
      () => normalizeTunnelInput({ hostId: 'srv_1', localPort: badPort, remoteHost: '127.0.0.1', remotePort: 5432 }, lookup),
      /localPort/,
    );
  }
  assert.throws(
    () => normalizeTunnelInput({ hostId: 'srv_1', localPort: 0, remoteHost: 'bad host', remotePort: 5432 }, lookup),
    /remoteHost/,
  );
  assert.throws(
    () => normalizeTunnelInput({ hostId: 'srv_1', localPort: 0, remoteHost: '127.0.0.1', remotePort: 0 }, lookup),
    /remotePort/,
  );
  assert.throws(
    () => normalizeTunnelInput({ hostId: 'srv_missing', localPort: 0, remoteHost: '127.0.0.1', remotePort: 5432 }, lookup),
    /不存在/,
  );
});

test('TunnelManager end-to-end loopback TCP forwarding, persistence, EADDRINUSE, host deletion, and dispose', async (t) => {
  const dir = await mkdtemp(join(tmpdir(), 'sd-tunnels-'));
  t.after(() => rm(dir, { recursive: true, force: true }));

  const echo = await startEchoServer(t);
  const store = new HostStore(dir);
  await store.load();
  const hostEntry: HostEntry = await store.create({
    name: 'db-gateway',
    host: '10.0.0.2',
    port: 22,
    username: 'ops',
    auth: 'agent',
  });

  const forwardedCalls: Array<{ srcIP: string; dstIP: string; dstPort: number }> = [];
  const pool = {
    connect: async (id: string) => {
      if (store.get(id) === undefined) throw new Error('主机不存在');
      return {
        forwardOut(
          srcIP: string,
          _srcPort: number,
          dstIP: string,
          dstPort: number,
          cb: (err?: Error, channel?: ClientChannel) => void,
        ) {
          forwardedCalls.push({ srcIP, dstIP, dstPort });
          const remoteSock = tcpConnect({ host: '127.0.0.1', port: echo.port });
          remoteSock.once('connect', () => {
            const ch = remoteSock as unknown as ClientChannel;
            ch.close = () => {
              remoteSock.end();
              remoteSock.destroy();
              return ch;
            };
            cb(undefined, ch);
          });
          remoteSock.once('error', (err) => cb(err));
        },
      };
    },
    close() {},
  } as unknown as HostPool;

  const tunnels = new TunnelManager(store, pool, dir);
  t.after(() => tunnels.stopAll());

  const apiHandler = createApiRouter(
    store,
    pool,
    { removeHost: async () => {} } as unknown as MetricStore,
    { latestStatuses: () => [], forget() {} } as unknown as MetricRecorder,
    undefined,
    { requestRejection: () => undefined },
    undefined,
    { tunnels },
  );
  const httpServer = createHttpServer((req, res) => { void apiHandler(req, res); });
  await new Promise<void>((resolve) => httpServer.listen(0, '127.0.0.1', resolve));
  const apiPort = (httpServer.address() as AddressInfo).port;
  const baseUrl = `http://127.0.0.1:${String(apiPort)}/server-deck/api`;
  t.after(async () => {
    await new Promise<void>((resolve) => httpServer.close(() => resolve()));
  });

  // 1) Create tunnel via REST
  const createRes = await fetch(`${baseUrl}/tunnels`, {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({
      hostId: hostEntry.id,
      name: 'PG Tunnel',
      localHost: '127.0.0.1',
      localPort: 0,
      remoteHost: '127.0.0.1',
      remotePort: echo.port,
    }),
  });
  assert.equal(createRes.status, 201);
  const created = (await createRes.json() as { ok: boolean; tunnel: { id: string; state: string } }).tunnel;
  assert.equal(created.state, 'stopped');

  // Verify persistence across a fresh manager instance
  const reloaded = new TunnelManager(store, pool, dir);
  const reloadedList = await reloaded.list();
  assert.equal(reloadedList.length, 1);
  assert.equal(reloadedList[0]!.id, created.id);
  assert.equal(reloadedList[0]!.name, 'PG Tunnel');

  // 2) Start tunnel and verify real TCP bidirectional traffic through loopback -> forwardOut -> echo server
  const startRes = await fetch(`${baseUrl}/tunnels/${created.id}/start`, { method: 'POST' });
  assert.equal(startRes.status, 200);
  const started = (await startRes.json() as { ok: boolean; tunnel: { state: string; boundPort: number } }).tunnel;
  assert.equal(started.state, 'running');
  assert.equal(started.boundPort > 0, true);

  const [r1, r2] = await Promise.all([
    sendTcpEcho('127.0.0.1', started.boundPort, 'ping-one'),
    sendTcpEcho('127.0.0.1', started.boundPort, 'ping-two'),
  ]);
  assert.equal(r1, 'echo:ping-one');
  assert.equal(r2, 'echo:ping-two');
  assert.equal(forwardedCalls.length, 2);
  assert.equal(forwardedCalls[0]!.srcIP, '127.0.0.1');
  assert.equal(forwardedCalls[0]!.dstPort, echo.port);

  // Wait briefly for socket close callbacks to decrement activeConnections back to 0
  await new Promise((r) => setTimeout(r, 40));
  const listAfter = (await (await fetch(`${baseUrl}/tunnels`)).json() as { tunnels: Array<{ activeConnections: number }> }).tunnels;
  assert.equal(listAfter[0]!.activeConnections, 0);

  // 3) Starting a second tunnel on the same boundPort returns 409 EADDRINUSE and marks error state
  const conflictCreate = await (await fetch(`${baseUrl}/tunnels`, {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({
      hostId: hostEntry.id,
      localPort: started.boundPort,
      remoteHost: '127.0.0.1',
      remotePort: echo.port,
    }),
  })).json() as { tunnel: { id: string } };
  const conflictStart = await fetch(`${baseUrl}/tunnels/${conflictCreate.tunnel.id}/start`, { method: 'POST' });
  assert.equal(conflictStart.status, 409);

  // 4) Stop tunnel releases port and refuses new TCP connections
  const stopRes = await fetch(`${baseUrl}/tunnels/${created.id}/stop`, { method: 'POST' });
  assert.equal(stopRes.status, 200);
  const stopped = (await stopRes.json() as { tunnel: { state: string; boundPort?: number } }).tunnel;
  assert.equal(stopped.state, 'stopped');
  assert.equal(stopped.boundPort, undefined);
  await assert.rejects(() => sendTcpEcho('127.0.0.1', started.boundPort, 'after-stop'));

  // 5) Delete second tunnel cleanly
  assert.equal((await fetch(`${baseUrl}/tunnels/${conflictCreate.tunnel.id}`, { method: 'DELETE' })).status, 200);

  // 6) Restart first tunnel, then DELETE the host -> tunnel stops AND definition is cleaned up
  const restart = (await (await fetch(`${baseUrl}/tunnels/${created.id}/start`, { method: 'POST' })).json() as { tunnel: { boundPort: number } }).tunnel;
  assert.equal(await sendTcpEcho('127.0.0.1', restart.boundPort, 'alive'), 'echo:alive');

  const delHost = await fetch(`${baseUrl}/hosts/${hostEntry.id}`, { method: 'DELETE' });
  assert.equal(delHost.status, 200);
  await assert.rejects(() => sendTcpEcho('127.0.0.1', restart.boundPort, 'after-host-delete'));

  const remaining = (await (await fetch(`${baseUrl}/tunnels`)).json() as { tunnels: unknown[] }).tunnels;
  assert.equal(remaining.length, 0);
});

test('TunnelManager.stopAll closes running servers while preserving persisted definitions', async (t) => {
  const dir = await mkdtemp(join(tmpdir(), 'sd-tunnels-dispose-'));
  t.after(() => rm(dir, { recursive: true, force: true }));

  const store = new HostStore(dir);
  await store.load();
  const hostEntry = await store.create({ name: 'app', host: '10.0.0.3', port: 22, username: 'root', auth: 'agent' });
  const pool = {
    connect: async () => ({ forwardOut: () => {} }),
    close() {},
  } as unknown as HostPool;

  const manager = new TunnelManager(store, pool, dir);
  const tun = await manager.create({ hostId: hostEntry.id, localPort: 0, remoteHost: '127.0.0.1', remotePort: 8080 });
  const running = await manager.start(tun.id);
  assert.equal(running.state, 'running');
  assert.equal((running.boundPort ?? 0) > 0, true);

  await manager.stopAll();
  const afterDispose = await manager.get(tun.id);
  assert.equal(afterDispose?.state, 'stopped');

  const fresh = new TunnelManager(store, pool, dir);
  const persisted = await fresh.list();
  assert.equal(persisted.length, 1);
  assert.equal(persisted[0]!.id, tun.id);
});
