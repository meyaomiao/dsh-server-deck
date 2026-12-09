import { test, type TestContext } from 'node:test';
import assert from 'node:assert/strict';
import * as api from '../src/client/api.ts';
const { ptyUrl } = api;

function mockPage(
  t: TestContext,
  pageUrl: string,
  transport?: { streamBaseUrl?: string },
  baseURI = pageUrl,
): void {
  for (const [key, value] of Object.entries({
    location: new URL(pageUrl),
    document: { baseURI },
    __DSH_TRANSPORT__: transport,
  })) {
    const original = Object.getOwnPropertyDescriptor(globalThis, key);
    Object.defineProperty(globalThis, key, { configurable: true, writable: true, value });
    t.after(() => {
      if (original) Object.defineProperty(globalThis, key, original);
      else Reflect.deleteProperty(globalThis, key);
    });
  }
}

for (const [pageUrl, expected] of [
  ['http://127.0.0.1:53613/?session=one#top', 'ws://127.0.0.1:53613/server-deck/ws/pty?host=srv_local&cols=80&rows=24'],
  ['https://dsh.example.test/?session=one#top', 'wss://dsh.example.test/server-deck/ws/pty?host=srv_local&cols=80&rows=24'],
]) {
  test(`ptyUrl: browser stays on the ${new URL(pageUrl).protocol} origin`, (t) => {
    mockPage(t, pageUrl);
    assert.equal(ptyUrl('srv_local', 80, 24), expected);
  });
}

for (const [streamBaseUrl, expected] of [
  ['http://127.0.0.1:19387/', 'ws://127.0.0.1:19387/server-deck/ws/pty?host=srv_desktop&cols=120&rows=40'],
  ['https://host.example.test/', 'wss://host.example.test/server-deck/ws/pty?host=srv_desktop&cols=120&rows=40'],
]) {
  test(`ptyUrl: desktop uses ${streamBaseUrl} instead of dsh-app://app`, (t) => {
    mockPage(t, 'dsh-app://app/', { streamBaseUrl });
    assert.equal(ptyUrl('srv_desktop', 120, 40), expected);
  });
}

test('ptyUrl: transport also overrides an HTTP page origin', (t) => {
  mockPage(t, 'http://ui.example.test/', { streamBaseUrl: 'https://host.example.test:8443/' });
  assert.equal(
    ptyUrl('srv_remote', 100, 30),
    'wss://host.example.test:8443/server-deck/ws/pty?host=srv_remote&cols=100&rows=30',
  );
});

test('ptyUrl: missing streamBaseUrl falls back to document.baseURI', (t) => {
  mockPage(t, 'dsh-app://app/', {}, 'https://fallback.example.test/');
  assert.equal(
    ptyUrl('srv_fallback', 80, 24),
    'wss://fallback.example.test/server-deck/ws/pty?host=srv_fallback&cols=80&rows=24',
  );
});

test('ptyUrl: route resolves relative to the transport base path', (t) => {
  mockPage(t, 'dsh-app://app/', { streamBaseUrl: 'https://host.example.test/dsh/' });
  assert.equal(
    ptyUrl('srv_proxy', 80, 24),
    'wss://host.example.test/dsh/server-deck/ws/pty?host=srv_proxy&cols=80&rows=24',
  );
});

test('ptyUrl: host IDs remain encoded as one query value', (t) => {
  mockPage(t, 'http://127.0.0.1:53613/');
  const hostId = 'srv 中文 +&?/#=token=other';
  const url = new URL(ptyUrl(hostId, 132, 43));
  assert.equal(url.pathname, '/server-deck/ws/pty');
  assert.equal(url.hash, '');
  assert.deepEqual([...url.searchParams], [
    ['host', hostId],
    ['cols', '132'],
    ['rows', '43'],
  ]);
});

function mockFetch(t: TestContext): { calls: { url: string; method: string; body?: unknown }[] } {
  const calls: { url: string; method: string; body?: unknown }[] = [];
  const original = globalThis.fetch;
  globalThis.fetch = (async (input: string | URL | Request, init?: RequestInit) => {
    const url = typeof input === 'string' ? input : input instanceof URL ? input.href : input.url;
    const method = init?.method ?? 'GET';
    const body = typeof init?.body === 'string' ? JSON.parse(init.body) : undefined;
    calls.push({ url, method, body });
    return new Response(JSON.stringify({ ok: true }), {
      status: 200,
      headers: { 'content-type': 'application/json' },
    });
  }) as typeof fetch;
  t.after(() => { globalThis.fetch = original; });
  return { calls };
}

test('core vNext API wrappers target exact shared contract routes', async (t) => {
  const { calls } = mockFetch(t);
  await api.testUnsavedHost({ host: '10.0.0.1', username: 'root', port: 22, auth: 'agent', id: 'h1' });
  await api.listSshKeys();
  await api.getAlerts();
  await api.patchAlertConfig({ cpuThreshold: 85 });

  assert.deepEqual(
    calls.map((c) => [c.method, c.url]),
    [
      ['POST', '/server-deck/api/hosts/test-unsaved'],
      ['GET', '/server-deck/api/ssh-keys'],
      ['GET', '/server-deck/api/alerts'],
      ['PATCH', '/server-deck/api/alerts/config'],
    ],
  );
  assert.deepEqual(calls[0].body, { host: '10.0.0.1', username: 'root', port: 22, auth: 'agent', id: 'h1' });
  assert.deepEqual(calls[3].body, { cpuThreshold: 85 });
});

test('Batch 3 SFTP, Inspect, Tunnels, and Snippets API wrappers target exact shared contract routes', async (t) => {
  const { calls } = mockFetch(t);
  await api.sftpList('h/1', '/var/log');
  await api.sftpRead('h/1', '/etc/hosts');
  await api.sftpWrite('h/1', '/tmp/a.txt', 'hi');
  await api.sftpUpload('h/1', '/tmp', 'a.bin', 'YWJj');
  await api.sftpMkdir('h/1', '/tmp/new');
  await api.sftpRename('h/1', '/tmp/a', '/tmp/b');
  await api.sftpDelete('h/1', '/tmp/b');
  assert.equal(api.sftpDownloadUrl('h/1', '/tmp/a b.txt'), '/server-deck/api/hosts/h%2F1/sftp/download?path=%2Ftmp%2Fa%20b.txt');

  await api.inspectHost('h1');
  await api.listTunnels();
  await api.createTunnel({ hostId: 'h1', localPort: 15432, remoteHost: '127.0.0.1', remotePort: 5432 });
  await api.startTunnel('t1');
  await api.stopTunnel('t1');
  await api.deleteTunnel('t1');

  await api.listSnippets();
  await api.createSnippet({ name: 'df', command: 'df -h', autoRun: true });
  await api.updateSnippet('s1', { name: 'disk' });
  await api.deleteSnippet('s1');
  await api.batchExecSnippets({ hostIds: ['h1', 'h2'], command: 'uptime', timeoutMs: 10_000 });

  assert.deepEqual(
    calls.map((c) => [c.method, c.url]),
    [
      ['GET', '/server-deck/api/hosts/h%2F1/sftp/list?path=%2Fvar%2Flog'],
      ['GET', '/server-deck/api/hosts/h%2F1/sftp/read?path=%2Fetc%2Fhosts'],
      ['PUT', '/server-deck/api/hosts/h%2F1/sftp/write'],
      ['POST', '/server-deck/api/hosts/h%2F1/sftp/upload'],
      ['POST', '/server-deck/api/hosts/h%2F1/sftp/mkdir'],
      ['POST', '/server-deck/api/hosts/h%2F1/sftp/rename'],
      ['DELETE', '/server-deck/api/hosts/h%2F1/sftp?path=%2Ftmp%2Fb'],
      ['GET', '/server-deck/api/hosts/h1/inspect'],
      ['GET', '/server-deck/api/tunnels'],
      ['POST', '/server-deck/api/tunnels'],
      ['POST', '/server-deck/api/tunnels/t1/start'],
      ['POST', '/server-deck/api/tunnels/t1/stop'],
      ['DELETE', '/server-deck/api/tunnels/t1'],
      ['GET', '/server-deck/api/snippets'],
      ['POST', '/server-deck/api/snippets'],
      ['PATCH', '/server-deck/api/snippets/s1'],
      ['DELETE', '/server-deck/api/snippets/s1'],
      ['POST', '/server-deck/api/snippets/batch-exec'],
    ],
  );
  assert.deepEqual(calls[17].body, { hostIds: ['h1', 'h2'], command: 'uptime', timeoutMs: 10_000 });
});
