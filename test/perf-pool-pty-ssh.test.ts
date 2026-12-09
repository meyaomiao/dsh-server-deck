import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createServer } from 'node:http';
import { once } from 'node:events';
import { PassThrough } from 'node:stream';
import { mkdir, mkdtemp, symlink, utimes, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import WebSocket from 'ws';
import type { ClientChannel } from 'ssh2';
import { buildConnectConfig, clearPrivateKeyCache, type HostPool } from '../src/server/pool.ts';
import { createPtyRoute, parseResizeFrame } from '../src/server/pty.ts';
import { expandSshConfigIncludes, readSshConfigFile } from '../src/server/sshconfig.ts';
import { createSshImporter } from '../src/server/importer.ts';
import type { HostEntry } from '../src/types.ts';
import { fixture, host } from './pool-fixture.ts';

test('HostPool: 多目标共享跳板连接、单目标关闭不伤及跳板、关闭跳板级联释放全部依赖', async (t) => {
  const f = fixture(t, [
    host('gateway'),
    host('jump', 'gateway'),
    host('targetA', 'jump'),
    host('targetB', 'jump'),
  ]);

  const [connA, connB] = await Promise.all([f.pool.connect('targetA'), f.pool.connect('targetB')]);
  assert.notEqual(connA, connB);
  // gateway(1) + jump(1) + targetA(1) + targetB(1) = 4 (共享跳板, 非 6)
  assert.equal(f.clients.length, 4);

  // 关闭 targetA: 仅 targetA 断开, gateway/jump/targetB 保持存活
  f.pool.close('targetA');
  const clientA = f.clients.find((c) => c.conn === connA)!;
  const clientB = f.clients.find((c) => c.conn === connB)!;
  const jumpClient = f.clients.find((c) => c.cfg.host === 'jump.invalid')!;
  const gwClient = f.clients.find((c) => c.cfg.host === 'gateway.invalid')!;
  assert.equal(clientA.ended, true);
  assert.equal(clientB.ended, false);
  assert.equal(jumpClient.ended, false);
  assert.equal(gwClient.ended, false);

  // 再关闭 targetB: 隐式跳板已无依赖, 自动级联释放 jump 和 gateway
  f.pool.close('targetB');
  assert.equal(clientB.ended, true);
  assert.equal(jumpClient.ended, true);
  assert.equal(gwClient.ended, true);
});

test('HostPool: 关闭跳板机立即级联断开所有复用目标; 直接 connect 的跳板在目标关闭后保留', async (t) => {
  const f = fixture(t, [
    host('jump'),
    host('targetA', 'jump'),
    host('targetB', 'jump'),
  ]);

  const jumpConn = await f.pool.connect('jump');
  const connA = await f.pool.connect('targetA');
  const connB = await f.pool.connect('targetB');
  assert.equal(f.clients.length, 3);

  // 关闭 targetA 后, targetB 和 jump 均保持存活
  f.pool.close('targetA');
  assert.equal(f.clients.find((c) => c.conn === connA)!.ended, true);
  assert.equal(f.clients.find((c) => c.conn === connB)!.ended, false);
  assert.equal(f.clients.find((c) => c.conn === jumpConn)!.ended, false);

  // 关闭 targetB 后, jump 因被直接 connect('jump') 仍保持存活
  f.pool.close('targetB');
  assert.equal(f.clients.find((c) => c.conn === connB)!.ended, true);
  assert.equal(f.clients.find((c) => c.conn === jumpConn)!.ended, false);

  // 重新连 targetA 复用同一个 jumpConn, 然后关闭 jump -> 全部断开
  const connA2 = await f.pool.connect('targetA');
  assert.equal(f.clients.length, 4);
  f.pool.close('jump');
  assert.equal(f.clients.find((c) => c.conn === jumpConn)!.ended, true);
  assert.equal(f.clients.find((c) => c.conn === connA2)!.ended, true);
});

test('buildConnectConfig: 按 (path, mtimeMs, size) 缓存私钥文件内容并在文件变化时刷新', async () => {
  clearPrivateKeyCache();
  const dir = await mkdtemp(join(tmpdir(), 'sd-key-cache-'));
  const keyPath = join(dir, 'id_test');
  await writeFile(keyPath, 'KEY_CONTENT_V1', 'utf8');
  const entry: HostEntry = {
    id: 'k1', name: 'k1', host: '10.0.0.1', port: 22, username: 'u', auth: 'key', keyPath, createdAt: '',
  };

  const c1 = await buildConnectConfig(entry, {});
  assert.equal(c1.privateKey, 'KEY_CONTENT_V1');

  // 二次读取命中缓存
  const c2 = await buildConnectConfig(entry, {});
  assert.equal(c2.privateKey, 'KEY_CONTENT_V1');

  // 更新私钥文件内容并推进 mtime,缓存自动刷新
  await writeFile(keyPath, 'KEY_CONTENT_V2_UPDATED', 'utf8');
  const future = new Date(Date.now() + 5000);
  await utimes(keyPath, future, future);
  const c3 = await buildConnectConfig(entry, {});
  assert.equal(c3.privateKey, 'KEY_CONTENT_V2_UPDATED');
});

test('PTY parseResizeFrame: 支持无碰撞控制帧与严格向后兼容, 不误吞粘贴的 JSON 或按键', () => {
  // 1) 二进制控制帧 0x01 + JSON
  const binFrame = Buffer.concat([Buffer.from([0x01]), Buffer.from(JSON.stringify({ type: 'resize', cols: 120, rows: 40 }))]);
  assert.deepEqual(parseResizeFrame(binFrame, true), { cols: 120, rows: 40 });
  const binShort = Buffer.concat([Buffer.from([0x01]), Buffer.from(JSON.stringify({ cols: 90, rows: 30 }))]);
  assert.deepEqual(parseResizeFrame(binShort, true), { cols: 90, rows: 30 });
  // 单字节 Ctrl+A (0x01) 绝不被当作控制帧
  assert.equal(parseResizeFrame(Buffer.from([0x01]), true), undefined);

  // 2) 空字节前缀控制帧 \x00resize:
  assert.deepEqual(parseResizeFrame(Buffer.from('\x00resize:{"cols":132,"rows":43}'), false), { cols: 132, rows: 43 });
  assert.deepEqual(parseResizeFrame(Buffer.from('\x00resize:100,35'), false), { cols: 100, rows: 35 });

  // 3) 旧版严格 JSON 文本帧
  assert.deepEqual(parseResizeFrame(Buffer.from('{"type":"resize","cols":80,"rows":24}'), false), { cols: 80, rows: 24 });
  // 范围裁剪
  assert.deepEqual(parseResizeFrame(Buffer.from('{"type":"resize","cols":999,"rows":1}'), false), { cols: 500, rows: 2 });

  // 4) 绝不误吞用户粘贴的带额外字段/换行/畸形的终端文本
  assert.equal(parseResizeFrame(Buffer.from('{"type":"resize","cols":80,"rows":24,"extra":true}'), false), undefined);
  assert.equal(parseResizeFrame(Buffer.from('{"type":"resize","cols":80,"rows":24}\n'), false), undefined);
  assert.equal(parseResizeFrame(Buffer.from('echo {"type":"resize","cols":80,"rows":24}'), false), undefined);
  assert.equal(parseResizeFrame(Buffer.from('{"type":"resize",broken'), false), undefined);
  assert.equal(parseResizeFrame(Buffer.from('{"cols":80,"rows":24}'), false), undefined);
});

test('PTY WebSocket 端到端桥接: 控制帧调窗与粘贴 JSON 透传', async (t) => {
  const resizes: Array<[number, number]> = [];
  const written: string[] = [];
  const fakeStream = new PassThrough() as unknown as ClientChannel & {
    setWindow: (rows: number, cols: number, h: number, w: number) => void;
    close: () => void;
  };
  fakeStream.setWindow = (r: number, c: number) => { resizes.push([c, r]); };
  fakeStream.close = () => { fakeStream.destroy(); };
  fakeStream.on('data', (chunk: Buffer) => { written.push(chunk.toString('utf8')); });

  const pool = {
    async shell() { return fakeStream; },
  } as unknown as HostPool;
  const route = createPtyRoute(pool, (id) => id === 'h1', { requestRejection: () => undefined });
  const srv = createServer();
  srv.on('upgrade', (req, sock, head) => route.handler(req, sock, head));
  srv.listen(0, '127.0.0.1');
  await once(srv, 'listening');
  t.after(async () => {
    route.dispose();
    await new Promise<void>((r) => srv.close(() => r()));
  });
  const addr = srv.address();
  assert.ok(typeof addr === 'object' && addr !== null);

  const ws = new WebSocket(`ws://127.0.0.1:${addr.port}/server-deck/ws/pty?host=h1&cols=80&rows=24`);
  await once(ws, 'open');
  ws.send(Buffer.concat([Buffer.from([0x01]), Buffer.from('{"type":"resize","cols":140,"rows":42}')]), { binary: true });
  ws.send('\x00resize:110,36');
  ws.send('{"type":"resize","cols":95,"rows":28}');
  // 粘贴包含额外键的 JSON 必须透传给 shell stdin
  const pasted = '{"type":"resize","cols":80,"rows":24,"note":"pasted"}';
  ws.send(pasted);
  await new Promise((r) => setTimeout(r, 40));
  ws.close();
  await once(ws, 'close');

  assert.deepEqual(resizes, [[140, 42], [110, 36], [95, 28]]);
  assert.equal(written.join(''), pasted);
});

test('SSH Include 递归展开: glob 排序、循环检测、深度上限 3 与 Importer 联动', async () => {
  const sshDir = await mkdtemp(join(tmpdir(), 'sd-ssh-inc-'));
  await mkdir(join(sshDir, 'config.d'), { recursive: true });
  await mkdir(join(sshDir, 'deep'), { recursive: true });

  // 正常 glob 展开 (按字母排序)
  await writeFile(join(sshDir, 'config.d', '01-jump.conf'), 'Host bastion\n  HostName 10.1.0.1\n  User ops\n', 'utf8');
  await writeFile(join(sshDir, 'config.d', '02-app.conf'), 'Host app\n  HostName 10.1.0.2\n  User ops\n  ProxyJump bastion\n', 'utf8');

  // 循环引用: cycle-a -> cycle-b -> cycle-a
  await writeFile(join(sshDir, 'cycle-a.conf'), 'Include cycle-b.conf\nHost cyc-a\n  HostName 10.2.0.1\n  User ops\n', 'utf8');
  await writeFile(join(sshDir, 'cycle-b.conf'), 'Include cycle-a.conf\nHost cyc-b\n  HostName 10.2.0.2\n  User ops\n', 'utf8');

  // 深度上限 3: root(0) -> d1(1) -> d2(2) -> d3(3) -> d4(被跳过!)
  await writeFile(join(sshDir, 'deep', 'd1.conf'), 'Include deep/d2.conf\nHost depth1\n  HostName 10.3.0.1\n  User ops\n', 'utf8');
  await writeFile(join(sshDir, 'deep', 'd2.conf'), 'Include deep/d3.conf\nHost depth2\n  HostName 10.3.0.2\n  User ops\n', 'utf8');
  await writeFile(join(sshDir, 'deep', 'd3.conf'), 'Include deep/d4.conf\nHost depth3\n  HostName 10.3.0.3\n  User ops\n', 'utf8');
  await writeFile(join(sshDir, 'deep', 'd4.conf'), 'Host depth4\n  HostName 10.3.0.4\n  User ops\n', 'utf8');

  // 符号链接循环也应通过 realpath 识别
  await symlink(join(sshDir, 'cycle-a.conf'), join(sshDir, 'cycle-link.conf'));

  const rootConfig = [
    'Include config.d/*.conf',
    'Include missing/*.conf',
    'Include cycle-a.conf',
    'Include deep/d1.conf',
    'Host direct',
    '  HostName 10.0.0.1',
    '  User ops',
  ].join('\n');
  const rootPath = join(sshDir, 'config');
  await writeFile(rootPath, rootConfig, 'utf8');

  const expanded = await readSshConfigFile(rootPath);
  assert.ok(expanded.text.includes('Host bastion'));
  assert.ok(expanded.text.includes('Host app'));
  assert.ok(expanded.text.includes('Host cyc-a'));
  assert.ok(expanded.text.includes('Host cyc-b'));
  assert.ok(expanded.text.includes('Host depth1'));
  assert.ok(expanded.text.includes('Host depth2'));
  assert.ok(expanded.text.includes('Host depth3'));
  assert.equal(expanded.text.includes('Host depth4'), false);
  assert.ok(expanded.warnings.some((w) => w.includes('循环引用')));
  assert.ok(expanded.warnings.some((w) => w.includes('嵌套深度超过上限 (3)')));

  // 通过 Importer 预览可解析展开后的跨文件 ProxyJump 依赖
  const importer = createSshImporter(
    {
      list: () => [],
      create: async () => { throw new Error('unused'); },
      update: async () => { throw new Error('unused'); },
    },
    () => readSshConfigFile(rootPath),
  );
  const preview = await importer.preview();
  const appRow = preview.candidates.find((c) => c.name === 'app');
  const bastionRow = preview.candidates.find((c) => c.name === 'bastion');
  assert.ok(appRow && bastionRow);
  assert.equal(appRow.action, 'create');
  assert.deepEqual(appRow.dependencies, [bastionRow.id]);
  assert.ok(preview.warnings.some((w) => w.includes('循环引用')));

  // 直接调用 expandSshConfigIncludes
  const directExp = await expandSshConfigIncludes('Include config.d/01-*.conf', { baseDir: sshDir });
  assert.ok(directExp.text.includes('Host bastion'));
});
