import { test, type TestContext } from 'node:test';
import assert from 'node:assert/strict';
import { EventEmitter } from 'node:events';
import { createServer } from 'node:http';
import type { AddressInfo } from 'node:net';
import { posix } from 'node:path';
import { Readable } from 'node:stream';
import type { FileEntryWithStats, SFTPWrapper, Stats } from 'ssh2';
import type { HostEntry } from '../src/types.ts';
import type { HostPool } from '../src/server/pool.ts';
import type { HostStore } from '../src/server/store.ts';
import type { MetricStore } from '../src/server/metric-store.ts';
import type { MetricRecorder } from '../src/server/recorder.ts';
import { createApiRouter } from '../src/server/router.ts';
import {
  SFTP_MAX_READ_BYTES,
  buildContentDisposition,
  formatPermissions,
  handleSftpDownload,
  normalizeRemotePath,
  openSftp,
  registerSftpTools,
  sanitizeUploadFilename,
} from '../src/server/sftp.ts';

interface FakeFsNode {
  kind: 'file' | 'dir' | 'symlink';
  content?: Buffer;
  mode: number;
  mtime: number;
}

class MockSftp extends EventEmitter {
  ended = false;
  constructor(
    private readonly fsMap: Map<string, FakeFsNode>,
    private readonly homeDir = '/home/ubuntu',
  ) {
    super();
  }

  private makeStats(node: FakeFsNode): Stats {
    return {
      mode: node.mode,
      uid: 1000,
      gid: 1000,
      size: node.kind === 'file' ? (node.content?.length ?? 0) : 4096,
      atime: node.mtime,
      mtime: node.mtime,
      isDirectory: () => node.kind === 'dir',
      isFile: () => node.kind === 'file',
      isSymbolicLink: () => node.kind === 'symlink',
      isBlockDevice: () => false,
      isCharacterDevice: () => false,
      isFIFO: () => false,
      isSocket: () => false,
    };
  }

  realpath(target: string, cb: (err?: Error, absPath?: string) => void): void {
    queueMicrotask(() => {
      if (target === '.') cb(undefined, this.homeDir);
      else cb(undefined, posix.normalize(target));
    });
  }

  readdir(dir: string, cb: (err?: Error, list?: FileEntryWithStats[]) => void): void {
    queueMicrotask(() => {
      const norm = dir === '/' ? '/' : dir.replace(/\/+$/, '');
      const dirNode = this.fsMap.get(norm);
      if (dirNode === undefined || dirNode.kind !== 'dir') {
        cb(Object.assign(new Error('No such file'), { code: 2 }));
        return;
      }
      const list: FileEntryWithStats[] = [
        { filename: '.', longname: 'drwxr-xr-x .', attrs: this.makeStats(dirNode) },
        { filename: '..', longname: 'drwxr-xr-x ..', attrs: this.makeStats(dirNode) },
      ];
      for (const [p, node] of this.fsMap.entries()) {
        if (p === norm) continue;
        if (posix.dirname(p) === norm) {
          const name = posix.basename(p);
          list.push({
            filename: name,
            longname: `${formatPermissions(node.mode, node.kind)} ${name}`,
            attrs: this.makeStats(node),
          });
        }
      }
      cb(undefined, list);
    });
  }

  stat(p: string, cb: (err?: Error, stats?: Stats) => void): void {
    queueMicrotask(() => {
      const node = this.fsMap.get(p);
      if (node === undefined) {
        cb(Object.assign(new Error('No such file'), { code: 2 }));
        return;
      }
      cb(undefined, this.makeStats(node));
    });
  }

  lstat(p: string, cb: (err?: Error, stats?: Stats) => void): void {
    this.stat(p, cb);
  }

  createReadStream(p: string, opts?: { start?: number; end?: number }): Readable {
    const node = this.fsMap.get(p);
    if (node === undefined || node.kind !== 'file') {
      return new Readable({
        read() {
          this.destroy(Object.assign(new Error('No such file'), { code: 2 }));
        },
      });
    }
    const buf = node.content ?? Buffer.alloc(0);
    const start = opts?.start ?? 0;
    const end = opts?.end !== undefined ? Math.min(buf.length, opts.end + 1) : buf.length;
    const slice = buf.subarray(start, end);
    if (slice.length === 0) return Readable.from([]);
    // 分片发送，验证流式拼接与下载管线。
    const mid = Math.max(1, Math.floor(slice.length / 2));
    const chunks = slice.length > 1 ? [slice.subarray(0, mid), slice.subarray(mid)] : [slice];
    return Readable.from(chunks);
  }

  writeFile(p: string, data: Buffer | string, cb: (err?: Error | null) => void): void {
    queueMicrotask(() => {
      const parent = posix.dirname(p);
      if (!this.fsMap.has(parent)) {
        cb(Object.assign(new Error('No such file'), { code: 2 }));
        return;
      }
      const buf = Buffer.isBuffer(data) ? Buffer.from(data) : Buffer.from(data, 'utf8');
      this.fsMap.set(p, { kind: 'file', content: buf, mode: 0o100644, mtime: 1_700_000_000 });
      cb(null);
    });
  }

  mkdir(p: string, cb: (err?: Error | null) => void): void {
    queueMicrotask(() => {
      if (this.fsMap.has(p)) {
        cb(Object.assign(new Error('Failure'), { code: 4 }));
        return;
      }
      this.fsMap.set(p, { kind: 'dir', mode: 0o040755, mtime: 1_700_000_000 });
      cb(null);
    });
  }

  rename(from: string, to: string, cb: (err?: Error | null) => void): void {
    queueMicrotask(() => {
      const node = this.fsMap.get(from);
      if (node === undefined) {
        cb(Object.assign(new Error('No such file'), { code: 2 }));
        return;
      }
      this.fsMap.delete(from);
      this.fsMap.set(to, node);
      cb(null);
    });
  }

  unlink(p: string, cb: (err?: Error | null) => void): void {
    queueMicrotask(() => {
      const node = this.fsMap.get(p);
      if (node === undefined) {
        cb(Object.assign(new Error('No such file'), { code: 2 }));
        return;
      }
      this.fsMap.delete(p);
      cb(null);
    });
  }

  rmdir(p: string, cb: (err?: Error | null) => void): void {
    queueMicrotask(() => {
      const node = this.fsMap.get(p);
      if (node === undefined || node.kind !== 'dir') {
        cb(Object.assign(new Error('No such file'), { code: 2 }));
        return;
      }
      const hasChild = [...this.fsMap.keys()].some((k) => k !== p && posix.dirname(k) === p);
      if (hasChild) {
        cb(Object.assign(new Error('Failure'), { code: 4 }));
        return;
      }
      this.fsMap.delete(p);
      cb(null);
    });
  }

  end(): void {
    this.ended = true;
  }
}

async function startTestServer(t: TestContext, fsMap: Map<string, FakeFsNode>) {
  const hosts: HostEntry[] = [
    { id: 'srv_1', name: 'prod-web', host: '10.0.0.1', port: 22, username: 'ubuntu', auth: 'key', createdAt: '' },
  ];
  const sftpInstances: MockSftp[] = [];
  const store = {
    list: () => hosts,
    get: (id: string) => hosts.find((h) => h.id === id),
    dependents: (id: string) => [id],
  } as unknown as HostStore;
  const pool = {
    connect: async (id: string) => {
      if (id !== 'srv_1') throw new Error('主机不存在');
      return {
        sftp(cb: (err?: Error, sftp?: SFTPWrapper) => void) {
          const mock = new MockSftp(fsMap);
          sftpInstances.push(mock);
          queueMicrotask(() => cb(undefined, mock as unknown as SFTPWrapper));
        },
      };
    },
    close() {},
  } as unknown as HostPool;

  let allowAuth = true;
  const handler = createApiRouter(
    store,
    pool,
    { removeHost: async () => {} } as unknown as MetricStore,
    { latestStatuses: () => [], forget() {} } as unknown as MetricRecorder,
    undefined,
    { requestRejection: () => (allowAuth ? undefined : 401) },
  );

  const server = createServer((req, res) => {
    void handler(req, res);
  });
  await new Promise<void>((resolve) => server.listen(0, '127.0.0.1', resolve));
  const port = (server.address() as AddressInfo).port;
  t.after(async () => {
    await new Promise<void>((resolve) => server.close(() => resolve()));
  });

  return {
    baseUrl: `http://127.0.0.1:${String(port)}/server-deck/api`,
    store,
    pool,
    sftpInstances,
    setAuth(allowed: boolean) { allowAuth = allowed; },
  };
}

function seedFs(): Map<string, FakeFsNode> {
  return new Map<string, FakeFsNode>([
    ['/', { kind: 'dir', mode: 0o040755, mtime: 1_700_000_000 }],
    ['/home', { kind: 'dir', mode: 0o040755, mtime: 1_700_000_000 }],
    ['/home/ubuntu', { kind: 'dir', mode: 0o040755, mtime: 1_700_000_000 }],
    ['/home/ubuntu/zebra.txt', { kind: 'file', content: Buffer.from('hello world\n'), mode: 0o100644, mtime: 1_700_000_100 }],
    ['/home/ubuntu/alpha-dir', { kind: 'dir', mode: 0o040750, mtime: 1_700_000_200 }],
    ['/home/ubuntu/alpha-dir/nested.txt', { kind: 'file', content: Buffer.from('nested'), mode: 0o100644, mtime: 1_700_000_250 }],
    ['/home/ubuntu/empty-dir', { kind: 'dir', mode: 0o040755, mtime: 1_700_000_260 }],
    ['/home/ubuntu/link-to-dir', { kind: 'symlink', mode: 0o120777, mtime: 1_700_000_300 }],
    ['/home/ubuntu/binary.bin', { kind: 'file', content: Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x00, 0x01]), mode: 0o100644, mtime: 1_700_000_400 }],
    ['/home/ubuntu/huge.log', { kind: 'file', content: Buffer.from('A'.repeat(SFTP_MAX_READ_BYTES + 4096)), mode: 0o100644, mtime: 1_700_000_500 }],
  ]);
}

test('normalizeRemotePath & sanitizeUploadFilename & Content-Disposition enforce strict safety', () => {
  assert.equal(normalizeRemotePath('', '/home/ubuntu'), '/home/ubuntu');
  assert.equal(normalizeRemotePath('~', '/home/ubuntu'), '/home/ubuntu');
  assert.equal(normalizeRemotePath('~/logs/../app/', '/home/ubuntu'), '/home/ubuntu/app');
  assert.equal(normalizeRemotePath('sub/file.txt', '/home/ubuntu'), '/home/ubuntu/sub/file.txt');
  assert.equal(normalizeRemotePath('/var/log//nginx/', '/home/ubuntu'), '/var/log/nginx');
  assert.equal(normalizeRemotePath('/', '/home/ubuntu'), '/');
  assert.throws(() => normalizeRemotePath('/etc/passwd\0.txt', '/home/ubuntu'), /空字节/);

  assert.equal(sanitizeUploadFilename('report.csv'), 'report.csv');
  assert.throws(() => sanitizeUploadFilename('../evil'), /分隔符/);
  assert.throws(() => sanitizeUploadFilename('a/b'), /分隔符/);
  assert.throws(() => sanitizeUploadFilename('a\\b'), /分隔符/);
  assert.throws(() => sanitizeUploadFilename('..'), /无效/);
  assert.throws(() => sanitizeUploadFilename('bad\0name'), /控制字符/);
  assert.throws(() => sanitizeUploadFilename('bad\r\nname'), /控制字符/);

  const cd = buildContentDisposition('/tmp/报告 "2026"\r\n.txt');
  assert.equal(cd.includes('\r') || cd.includes('\n'), false);
  assert.match(cd, /^attachment; filename="[^"]+"; filename\*=UTF-8''/);
  assert.equal(formatPermissions(0o040755, 'dir'), 'drwxr-xr-x');
  assert.equal(formatPermissions(0o100640, 'file'), '-rw-r-----');
});

test('SFTP REST endpoints inherit auth gate and support list/read/write/upload/download/mkdir/rename/delete', async (t) => {
  const fsMap = seedFs();
  const srv = await startTestServer(t, fsMap);

  // 1) 未鉴权请求必须被拒绝（401），不能打开 SFTP。
  srv.setAuth(false);
  const denied = await fetch(`${srv.baseUrl}/hosts/srv_1/sftp/list`);
  assert.equal(denied.status, 401);
  assert.equal(srv.sftpInstances.length, 0);
  srv.setAuth(true);

  // 2) 不存在主机返回 404。
  const missingHost = await fetch(`${srv.baseUrl}/hosts/srv_missing/sftp/list`);
  assert.equal(missingHost.status, 404);

  // 3) list: 默认 ~ 解析到 /home/ubuntu，目录优先再按文件名排序，排除 . 和 ..。
  const listRes = await fetch(`${srv.baseUrl}/hosts/srv_1/sftp/list`);
  assert.equal(listRes.status, 200);
  const listBody = await listRes.json() as { ok: boolean; path: string; entries: Array<{ name: string; kind: string; mtime: number; permissions: string }> };
  assert.equal(listBody.ok, true);
  assert.equal(listBody.path, '/home/ubuntu');
  assert.deepEqual(
    listBody.entries.map((e) => `${e.kind}:${e.name}`),
    ['dir:alpha-dir', 'dir:empty-dir', 'file:binary.bin', 'file:huge.log', 'symlink:link-to-dir', 'file:zebra.txt'],
  );
  assert.equal(listBody.entries[0]!.permissions, 'drwxr-x---');
  assert.equal(listBody.entries[0]!.mtime, 1_700_000_200_000);
  assert.equal(srv.sftpInstances.at(-1)?.ended, true);

  // 4) read: 正常文本、512KB 截断、NUL 二进制检测、拒绝目录。
  const textRead = await (await fetch(`${srv.baseUrl}/hosts/srv_1/sftp/read?path=~/zebra.txt`)).json() as { ok: boolean; content: string; truncated: boolean; binary: boolean; size: number };
  assert.equal(textRead.ok, true);
  assert.equal(textRead.content, 'hello world\n');
  assert.equal(textRead.truncated, false);
  assert.equal(textRead.binary, false);
  assert.equal(textRead.size, 12);

  const hugeRead = await (await fetch(`${srv.baseUrl}/hosts/srv_1/sftp/read?path=/home/ubuntu/huge.log`)).json() as { content: string; truncated: boolean; binary: boolean; size: number };
  assert.equal(hugeRead.truncated, true);
  assert.equal(hugeRead.binary, false);
  assert.equal(hugeRead.content.length, SFTP_MAX_READ_BYTES);
  assert.equal(hugeRead.size, SFTP_MAX_READ_BYTES + 4096);

  const binRead = await (await fetch(`${srv.baseUrl}/hosts/srv_1/sftp/read?path=/home/ubuntu/binary.bin`)).json() as { content: string; binary: boolean };
  assert.equal(binRead.binary, true);
  assert.equal(binRead.content, '');

  const dirRead = await fetch(`${srv.baseUrl}/hosts/srv_1/sftp/read?path=/home/ubuntu/alpha-dir`);
  assert.equal(dirRead.status, 400);

  // 5) write: 支持 >256KB 的文本写入，并强制 2MB 上限（413）。
  const mediumText = 'X'.repeat(350 * 1024);
  const writeRes = await fetch(`${srv.baseUrl}/hosts/srv_1/sftp/write`, {
    method: 'PUT',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ path: '~/medium.txt', content: mediumText }),
  });
  assert.equal(writeRes.status, 200);
  const writeBody = await writeRes.json() as { ok: boolean; path: string; size: number };
  assert.equal(writeBody.path, '/home/ubuntu/medium.txt');
  assert.equal(writeBody.size, mediumText.length);

  const tooBigWrite = await fetch(`${srv.baseUrl}/hosts/srv_1/sftp/write`, {
    method: 'PUT',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ path: '~/too-big.txt', content: 'Z'.repeat(2 * 1024 * 1024 + 10) }),
  });
  assert.equal(tooBigWrite.status, 413);

  // 6) upload: JSON base64（>256KB 负载）与 raw application/octet-stream，拒绝路径穿越。
  const payload = Buffer.alloc(400 * 1024, 0x42);
  const uploadJson = await fetch(`${srv.baseUrl}/hosts/srv_1/sftp/upload`, {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ path: '~', filename: 'big.bin', base64: payload.toString('base64') }),
  });
  assert.equal(uploadJson.status, 200);
  const uploadJsonBody = await uploadJson.json() as { ok: boolean; path: string; size: number };
  assert.equal(uploadJsonBody.path, '/home/ubuntu/big.bin');
  assert.equal(uploadJsonBody.size, payload.length);
  assert.equal(fsMap.get('/home/ubuntu/big.bin')?.content?.equals(payload), true);

  const rawBytes = Buffer.from([1, 2, 3, 4, 0, 255]);
  const uploadRaw = await fetch(`${srv.baseUrl}/hosts/srv_1/sftp/upload?path=%2Fhome%2Fubuntu&filename=raw.dat`, {
    method: 'POST',
    headers: { 'content-type': 'application/octet-stream' },
    body: rawBytes,
  });
  assert.equal(uploadRaw.status, 200);
  assert.equal(fsMap.get('/home/ubuntu/raw.dat')?.content?.equals(rawBytes), true);

  const traversalUpload = await fetch(`${srv.baseUrl}/hosts/srv_1/sftp/upload`, {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ path: '/home/ubuntu', filename: '../escape.sh', base64: Buffer.from('x').toString('base64') }),
  });
  assert.equal(traversalUpload.status, 400);

  // 7) download: 流式二进制输出 + Content-Disposition + 关闭 SFTP。
  const dlRes = await fetch(`${srv.baseUrl}/hosts/srv_1/sftp/download?path=/home/ubuntu/raw.dat`);
  assert.equal(dlRes.status, 200);
  assert.equal(dlRes.headers.get('content-type'), 'application/octet-stream');
  assert.match(dlRes.headers.get('content-disposition') ?? '', /attachment; filename="raw\.dat"/);
  const dlBuf = Buffer.from(await dlRes.arrayBuffer());
  assert.equal(dlBuf.equals(rawBytes), true);
  assert.equal(srv.sftpInstances.at(-1)?.ended, true);

  // 8) mkdir & rename。
  const mkRes = await fetch(`${srv.baseUrl}/hosts/srv_1/sftp/mkdir`, {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ path: '~/new-folder' }),
  });
  assert.equal(mkRes.status, 200);
  assert.equal(fsMap.get('/home/ubuntu/new-folder')?.kind, 'dir');

  const rnRes = await fetch(`${srv.baseUrl}/hosts/srv_1/sftp/rename`, {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ from: '~/zebra.txt', to: '~/renamed.txt' }),
  });
  assert.equal(rnRes.status, 200);
  assert.equal(fsMap.has('/home/ubuntu/zebra.txt'), false);
  assert.equal(fsMap.has('/home/ubuntu/renamed.txt'), true);

  // 9) delete: 拒绝根目录、拒绝非空目录（409）、删除空目录、删除文件与软链（lstat unlink）。
  assert.equal((await fetch(`${srv.baseUrl}/hosts/srv_1/sftp?path=/`, { method: 'DELETE' })).status, 400);
  assert.equal((await fetch(`${srv.baseUrl}/hosts/srv_1/sftp?path=/home/ubuntu/alpha-dir`, { method: 'DELETE' })).status, 409);
  assert.equal((await fetch(`${srv.baseUrl}/hosts/srv_1/sftp?path=/home/ubuntu/empty-dir`, { method: 'DELETE' })).status, 200);
  assert.equal(fsMap.has('/home/ubuntu/empty-dir'), false);
  assert.equal((await fetch(`${srv.baseUrl}/hosts/srv_1/sftp?path=/home/ubuntu/link-to-dir`, { method: 'DELETE' })).status, 200);
  assert.equal(fsMap.has('/home/ubuntu/link-to-dir'), false);
  assert.equal((await fetch(`${srv.baseUrl}/hosts/srv_1/sftp?path=/home/ubuntu/renamed.txt`, { method: 'DELETE' })).status, 200);
  assert.equal(fsMap.has('/home/ubuntu/renamed.txt'), false);
});

test('registerSftpTools registers read-only server_deck_sftp_list and server_deck_sftp_read with LLM truncation', async (t) => {
  const fsMap = seedFs();
  for (let i = 0; i < 210; i++) {
    fsMap.set(`/home/ubuntu/f_${String(i).padStart(3, '0')}.txt`, {
      kind: 'file',
      content: Buffer.from('ok'),
      mode: 0o100644,
      mtime: 1_700_000_000,
    });
  }
  const srv = await startTestServer(t, fsMap);
  const tools = new Map<string, { name: string; execute: (args: Record<string, unknown>) => Promise<Record<string, unknown>> }>();
  const prompts: string[] = [];

  registerSftpTools(
    {
      tools: {
        register(tool: unknown) {
          const item = tool as { name: string; execute: (args: Record<string, unknown>) => Promise<Record<string, unknown>> };
          tools.set(item.name, item);
        },
      },
      systemPrompt: {
        section(spec) { prompts.push(spec.name); },
      },
    },
    srv.store,
    srv.pool,
  );

  assert.equal(tools.has('server_deck_sftp_list'), true);
  assert.equal(tools.has('server_deck_sftp_read'), true);
  assert.equal(prompts.includes('tool:server_deck_sftp'), true);

  const listOut = await tools.get('server_deck_sftp_list')!.execute({ host: 'prod-web' });
  assert.equal(listOut.truncated, true);
  assert.equal((listOut.entries as unknown[]).length, 200);
  assert.equal((listOut.totalEntries as number) > 200, true);

  const readHuge = await tools.get('server_deck_sftp_read')!.execute({ host: 'srv_1', path: '/home/ubuntu/huge.log' });
  assert.equal(readHuge.truncated, true);
  assert.equal(readHuge.binary, false);
  assert.equal((readHuge.content as string).includes('[truncated'), true);

  const readBin = await tools.get('server_deck_sftp_read')!.execute({ host: 'srv_1', path: '/home/ubuntu/binary.bin' });
  assert.equal(readBin.binary, true);
  assert.equal(readBin.content, '');
});

test('apply(ctx) registers SFTP AI tools and stops tunnels on plugin dispose', async (t) => {
  const { apply } = await import('../src/index.ts');
  const { HostStore: RealHostStore } = await import('../src/server/store.ts');
  const { MetricStore: RealMetricStore } = await import('../src/server/metric-store.ts');
  const { MetricRecorder: RealMetricRecorder } = await import('../src/server/recorder.ts');
  const { HostPool: RealHostPool } = await import('../src/server/pool.ts');
  const { TunnelManager } = await import('../src/server/tunnels.ts');
  const { SnippetStore } = await import('../src/server/snippets.ts');

  t.mock.method(RealHostStore.prototype, 'load', async () => {});
  t.mock.method(RealMetricStore.prototype, 'load', async () => {});
  t.mock.method(RealMetricRecorder.prototype, 'start', () => {});
  t.mock.method(RealMetricRecorder.prototype, 'stop', () => {});
  t.mock.method(RealHostPool.prototype, 'closeAll', () => {});
  t.mock.method(TunnelManager.prototype, 'load', async () => {});
  t.mock.method(SnippetStore.prototype, 'load', async () => {});
  const stopAll = t.mock.method(TunnelManager.prototype, 'stopAll', async () => {});

  const registeredTools: string[] = [];
  const cleanups: Array<() => void> = [];
  const ctx = {
    get(key: string) { return key === 'connection' ? { requestRejection: () => undefined } : undefined; },
    webServer: {
      register: () => () => {},
      registerUpgrade: () => () => {},
    },
    tools: {
      register(tool: unknown) { registeredTools.push((tool as { name: string }).name); },
    },
    systemPrompt: { section: () => {} },
    effect(fn: () => () => void) { cleanups.push(fn()); },
  };

  apply(ctx as unknown as Parameters<typeof apply>[0]);
  assert.equal(registeredTools.includes('server_deck_sftp_list'), true);
  assert.equal(registeredTools.includes('server_deck_sftp_read'), true);
  assert.equal(registeredTools.includes('server_deck_hosts'), true);
  assert.equal(registeredTools.includes('server_deck_exec'), true);

  for (const fn of [...cleanups].reverse()) fn();
  assert.equal(stopAll.mock.callCount(), 1);
});

test('openSftp attaches error guard and handleSftpDownload closes sftp on sync createReadStream throw', async () => {
  const fsMap = seedFs();
  const sftp = new MockSftp(fsMap);
  sftp.createReadStream = () => {
    throw new Error('sync stream init failure');
  };
  const pool = {
    connect: async () => ({
      sftp(cb: (err?: Error, wrapper?: SFTPWrapper) => void) {
        queueMicrotask(() => cb(undefined, sftp as unknown as SFTPWrapper));
      },
    }),
  } as unknown as HostPool;

  // 1) Emitting 'error' on opened SFTPWrapper must not throw uncaught exception.
  const opened = await openSftp(pool, 'srv_1');
  assert.doesNotThrow(() => opened.emit('error', new Error('fatal SFTP protocol error')));
  opened.end();

  // 2) Synchronous throw inside createReadStream still closes sftp cleanly.
  const sftp2 = new MockSftp(fsMap);
  sftp2.createReadStream = () => {
    throw new Error('sync stream init failure');
  };
  const pool2 = {
    connect: async () => ({
      sftp(cb: (err?: Error, wrapper?: SFTPWrapper) => void) {
        queueMicrotask(() => cb(undefined, sftp2 as unknown as SFTPWrapper));
      },
    }),
  } as unknown as HostPool;

  const fakeRes = new EventEmitter() as unknown as import('node:http').ServerResponse;
  await assert.rejects(() => handleSftpDownload(fakeRes, pool2, 'srv_1', '/home/ubuntu/zebra.txt'), /sync stream init failure/);
  assert.equal(sftp2.ended, true);
});
