import { test, type TestContext } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtemp } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { AlertTracker, DEFAULT_ALERT_CONFIG } from '../src/server/alerts.ts';
import { FAST_PROBE_SCRIPT, PROBE_SCRIPT } from '../src/server/probe.ts';
import { MetricRecorder } from '../src/server/recorder.ts';
import type { HostPool } from '../src/server/pool.ts';
import type { HostStore } from '../src/server/store.ts';
import type { MetricStore } from '../src/server/metric-store.ts';
import type { HostEntry, HostStatus, MetricSample, MetricsSettings, NetMonthState } from '../src/types.ts';

function deferred<T>() {
  let resolve!: (value: T) => void;
  let reject!: (error: Error) => void;
  const promise = new Promise<T>((yes, no) => { resolve = yes; reject = no; });
  return { promise, resolve, reject };
}

test('MetricRecorder: 零 sleep 差分探测、>60s 回退 PROBE_SCRIPT 与绝对字节字段', async (t) => {
  let fakeNow = Date.parse('2026-10-01T10:00:00Z');
  t.mock.method(Date, 'now', () => fakeNow);

  const hosts: HostEntry[] = [{
    id: 'srv_linux', name: 'prod-1', host: '10.0.0.1', port: 22, username: 'ops', auth: 'agent', createdAt: '',
  }];
  const scriptsRun: string[] = [];
  const samples: MetricSample[] = [];
  let netState: NetMonthState | undefined;

  let callIdx = 0;
  const ssh = {
    async connect() {},
    async execSh(_id: string, script: string) {
      scriptsRun.push(script);
      callIdx += 1;
      if (callIdx === 1) {
        return {
          code: 0,
          stderr: '',
          stdout: [
            '@@OS@@', 'Linux', 'PRETTY_NAME="Ubuntu 24.04"',
            '@@UP@@', '7200.0 14400.0',
            '@@CORES@@', '8',
            '@@NET1@@', '  eth0: 10000 1 0 0 0 0 0 0 20000 1 0 0 0 0 0 0',
            '@@CPU@@', 'procstat 100 0 50 850 0 200 0 100 1700 0',
            '@@NET2@@', '  eth0: 11000 2 0 0 0 0 0 0 22000 2 0 0 0 0 0 0',
            '@@MEM@@', 'MemTotal: 16384000 kB', 'MemAvailable: 8192000 kB',
            '@@DISK@@', '/dev/sda1 100000000 40000000 60000000 40% /',
          ].join('\n'),
        };
      }
      if (callIdx === 2) {
        // 10s 后使用 FAST_PROBE_SCRIPT: Δtotal=1000, Δidle=600 => CPU 40%; Δrx=10000 / 10s = 1000 B/s
        return {
          code: 0,
          stderr: '',
          stdout: [
            '@@UP@@', '7210.0 14420.0',
            '@@NET1@@', '  eth0: 21000 3 0 0 0 0 0 0 32000 3 0 0 0 0 0 0',
            '@@CPU@@', 'procstat1 450 0 250 2300 0',
            '@@MEM@@', 'MemTotal: 16384000 kB', 'MemAvailable: 4096000 kB',
            '@@DISK@@', '/dev/sda1 100000000 50000000 50000000 50% /',
          ].join('\n'),
        };
      }
      // >60s 后回退 PROBE_SCRIPT
      return {
        code: 0,
        stderr: '',
        stdout: [
          '@@OS@@', 'Linux', 'PRETTY_NAME="Ubuntu 24.04"',
          '@@CPU@@', 'procstat 1000 0 500 8500 0 1100 0 550 9350 0',
          '@@MEM@@', 'MemTotal: 16384000 kB', 'MemAvailable: 8192000 kB',
          '@@DISK@@', '/dev/sda1 100000000 50000000 50000000 50% /',
        ].join('\n'),
      };
    },
    async exec() { throw new Error('unexpected windows fallback'); },
  };
  const metrics = {
    getSettings: (): MetricsSettings => ({ collectIntervalSec: 10, recording: true, pausedHostIds: [] }),
    getNetMonth: () => netState,
    async applyNetSample(_id: string, now: number, rx?: number, tx?: number) {
      netState = { ym: '2026-10', rxBytes: rx ?? 0, txBytes: tx ?? 0, lastRx: rx, lastTx: tx, lastT: now };
      return netState;
    },
    async append(_id: string, sample: MetricSample) { samples.push(sample); },
  };

  const recorder = new MetricRecorder(
    { list: () => hosts } as unknown as HostStore,
    ssh as unknown as HostPool,
    metrics as unknown as MetricStore,
  );
  t.after(() => recorder.stop());

  const [s1] = await recorder.tick(false);
  assert.equal(scriptsRun[0], PROBE_SCRIPT);
  assert.equal(s1.probeMode, 'posix');
  assert.equal(s1.osName, 'Ubuntu 24.04');
  assert.equal(s1.cores, 8);
  assert.equal(s1.memTotalBytes, 16384000 * 1024);
  assert.equal(s1.diskTotalBytes, 100000000 * 1024);
  assert.equal(samples[0].netRxBps, 1000);
  assert.equal(samples[0].netTxBps, 2000);

  // 10s 后走 FAST_PROBE_SCRIPT(零 sleep 差分)
  fakeNow += 10_000;
  const [s2] = await recorder.tick(false);
  assert.equal(scriptsRun[1], FAST_PROBE_SCRIPT);
  assert.equal(s2.osName, 'Ubuntu 24.04');
  assert.equal(s2.cores, 8);
  assert.equal(s2.cpuPercent, 40);
  assert.equal(s2.netRxBps, 1000);
  assert.equal(s2.netTxBps, 1000);
  assert.equal(s2.memUsedBytes, (16384000 - 4096000) * 1024);
  assert.equal(s2.diskUsedBytes, 50000000 * 1024);
  assert.equal(samples[1].cpu, 40);
  assert.equal(samples[1].netRxBps, 1000);

  // 70s 后 (>60s) 回退 PROBE_SCRIPT
  fakeNow += 70_000;
  await recorder.tick(false);
  assert.equal(scriptsRun[2], PROBE_SCRIPT);
});

test('MetricRecorder: Windows probeMode 缓存跳过重复 /bin/sh, 出错后重新探测', async (t) => {
  const hosts: HostEntry[] = [{
    id: 'srv_win', name: 'win-box', host: '10.0.0.2', port: 22, username: 'admin', auth: 'password', createdAt: '',
  }];
  let posixCalls = 0;
  let winCalls = 0;
  let failNextWin = false;

  const ssh = {
    async connect() {},
    async execSh() {
      posixCalls += 1;
      return { code: 127, stdout: '', stderr: 'no sh' };
    },
    async exec() {
      winCalls += 1;
      if (failNextWin) throw new Error('win ssh lost');
      return {
        code: 0,
        stderr: '',
        stdout: '@@OS@@\nWindows\nPRETTY_NAME="Windows 11"\n@@CPU@@\nwinload=22\n@@MEM@@\nMemTotal: 8000 kB\nMemFree: 4000 kB\n',
      };
    },
  };
  const metrics = {
    getSettings: (): MetricsSettings => ({ collectIntervalSec: 10, recording: true, pausedHostIds: [] }),
    getNetMonth: () => undefined,
    async applyNetSample() { return { ym: '2026-10', rxBytes: 0, txBytes: 0 }; },
    async append() {},
  };

  const recorder = new MetricRecorder(
    { list: () => hosts } as unknown as HostStore,
    ssh as unknown as HostPool,
    metrics as unknown as MetricStore,
  );
  t.after(() => recorder.stop());

  const [first] = await recorder.tick(false);
  assert.equal(first.state, 'online');
  assert.equal(first.probeMode, 'windows');
  assert.equal(posixCalls, 1);
  assert.equal(winCalls, 1);

  // 第二轮命中缓存:不再调用 execSh
  const [second] = await recorder.tick(false);
  assert.equal(second.state, 'online');
  assert.equal(second.probeMode, 'windows');
  assert.equal(posixCalls, 1);
  assert.equal(winCalls, 2);

  // 出错清除模式缓存,tick(true) 强制重探时会重新走探测流程
  failNextWin = true;
  const [third] = await recorder.tick(false);
  assert.equal(third.state, 'offline');
  failNextWin = false;
  const [fourth] = await recorder.tick(true);
  assert.equal(fourth.state, 'online');
  assert.equal(posixCalls, 2);
});

test('MetricRecorder: 连续离线指数退避 (10s->30s->60s->120s)、tick(true) 重置与增量快照发布', async (t) => {
  let fakeNow = Date.parse('2026-10-01T12:00:00Z');
  t.mock.method(Date, 'now', () => fakeNow);

  const hosts: HostEntry[] = [
    { id: 'fast', name: 'fast', host: '10.0.0.10', port: 22, username: 'u', auth: 'agent', createdAt: '' },
    { id: 'slow', name: 'slow', host: '10.0.0.11', port: 22, username: 'u', auth: 'agent', createdAt: '' },
  ];
  const slowGate = deferred<void>();
  let slowFail = true;
  const connectCounts: Record<string, number> = { fast: 0, slow: 0 };

  const ssh = {
    async connect(id: string) {
      connectCounts[id] += 1;
      if (id === 'slow') {
        if (connectCounts.slow === 1) await slowGate.promise;
        if (slowFail) throw new Error('unreachable');
      }
    },
    async execSh() {
      return { code: 0, stderr: '', stdout: '@@OS@@\nLinux\n@@CPU@@\nwinload=15\n' };
    },
    async exec() { return { code: 0, stderr: '', stdout: '' }; },
  };
  const metrics = {
    getSettings: (): MetricsSettings => ({ collectIntervalSec: 10, recording: true, pausedHostIds: [] }),
    getNetMonth: () => undefined,
    async applyNetSample() { return { ym: '2026-10', rxBytes: 0, txBytes: 0 }; },
    async append() {},
  };

  const recorder = new MetricRecorder(
    { list: () => hosts } as unknown as HostStore,
    ssh as unknown as HostPool,
    metrics as unknown as MetricStore,
  );
  t.after(() => recorder.stop());

  // 增量发布验证:slow 仍在挂起时,fast 已经发布 online 快照
  const pendingTick = recorder.tick(false);
  await new Promise((r) => setImmediate(r));
  await new Promise((r) => setImmediate(r));
  assert.equal(recorder.latestOf('fast').state, 'online');
  assert.equal(recorder.latestOf('slow').state, 'unknown');
  slowGate.resolve();
  await pendingTick;
  assert.equal(recorder.latestOf('slow').state, 'offline');
  assert.equal(connectCounts.slow, 1);

  // 第 1 次离线退避 10s: 5s 后跳过, 10s 后探测(失败 -> 第 2 次退避 30s)
  fakeNow += 5_000;
  await recorder.tick(false);
  assert.equal(connectCounts.slow, 1);

  fakeNow += 5_000;
  await recorder.tick(false);
  assert.equal(connectCounts.slow, 2);

  // 第 2 次离线退避 30s: 20s 后跳过, 30s 后探测(失败 -> 第 3 次退避 60s)
  fakeNow += 20_000;
  await recorder.tick(false);
  assert.equal(connectCounts.slow, 2);

  fakeNow += 10_000;
  await recorder.tick(false);
  assert.equal(connectCounts.slow, 3);

  // 第 3 次离线退避 60s: 59s 后跳过, 但 tick(true) 立即重置并探测
  fakeNow += 59_000;
  await recorder.tick(false);
  assert.equal(connectCounts.slow, 3);

  slowFail = false;
  await recorder.tick(true);
  assert.equal(connectCounts.slow, 4);
  assert.equal(recorder.latestOf('slow').state, 'online');
});

test('AlertTracker: 配置持久化、离线/恢复/CPU/内存/磁盘去抖告警与 Recorder 集成', async (t: TestContext) => {
  const dir = await mkdtemp(join(tmpdir(), 'sd-alerts-'));
  const tracker = new AlertTracker(dir);
  await tracker.load();
  assert.deepEqual(tracker.getConfig(), DEFAULT_ALERT_CONFIG);

  const updated = await tracker.updateConfig({
    offlineConsecutive: 2,
    cpuThreshold: 80,
    cpuConsecutive: 3,
    memThreshold: 85,
    diskThreshold: 90,
  });
  assert.equal(updated.cpuThreshold, 80);

  const reloaded = new AlertTracker(dir);
  await reloaded.load();
  assert.equal(reloaded.getConfig().cpuThreshold, 80);
  assert.equal(reloaded.getConfig().memThreshold, 85);

  const offline: HostStatus = { id: 'h1', state: 'offline' };
  const online = (cpu: number, mem: number, disk: number): HostStatus => ({
    id: 'h1', state: 'online', cpuPercent: cpu, memPercent: mem, diskPercent: disk,
  });

  // 离线去抖: 第 1 次不发, 第 2 次发 offline, 第 3 次不重复
  assert.equal(reloaded.evaluate('h1', 'prod', offline, 1000).length, 0);
  const offEv = reloaded.evaluate('h1', 'prod', offline, 2000);
  assert.equal(offEv.length, 1);
  assert.equal(offEv[0].kind, 'offline');
  assert.equal(reloaded.evaluate('h1', 'prod', offline, 3000).length, 0);

  // 恢复在线: 发 recovered
  const recEv = reloaded.evaluate('h1', 'prod', online(10, 20, 30), 4000);
  assert.equal(recEv.length, 1);
  assert.equal(recEv[0].kind, 'recovered');

  // CPU 去抖: 2 次超标后回落清零;连续 3 次超标才触发 high_cpu
  assert.equal(reloaded.evaluate('h1', 'prod', online(85, 20, 30), 5000).length, 0);
  assert.equal(reloaded.evaluate('h1', 'prod', online(90, 20, 30), 6000).length, 0);
  assert.equal(reloaded.evaluate('h1', 'prod', online(50, 20, 30), 7000).length, 0);
  assert.equal(reloaded.evaluate('h1', 'prod', online(82, 20, 30), 8000).length, 0);
  assert.equal(reloaded.evaluate('h1', 'prod', online(84, 20, 30), 9000).length, 0);
  const cpuEv = reloaded.evaluate('h1', 'prod', online(88, 20, 30), 10000);
  assert.equal(cpuEv.length, 1);
  assert.equal(cpuEv[0].kind, 'high_cpu');
  assert.equal(cpuEv[0].value, 88);

  // 内存 & 磁盘超标触发一次,持续超标不重复刷屏
  const mdEv = reloaded.evaluate('h1', 'prod', online(89, 91, 95), 11000);
  assert.deepEqual(mdEv.map((e) => e.kind), ['high_mem', 'high_disk']);
  assert.equal(reloaded.evaluate('h1', 'prod', online(89, 92, 96), 12000).length, 0);

  // 关闭告警总开关后静默
  await reloaded.updateConfig({ enabled: false });
  assert.equal(reloaded.evaluate('h2', 'db', { id: 'h2', state: 'online', memPercent: 99 }, 13000).length, 0);

  // forget 清理该主机告警
  assert.ok(reloaded.getAlerts('h1').length >= 4);
  reloaded.forget('h1');
  assert.equal(reloaded.getAlerts('h1').length, 0);

  // 与 MetricRecorder 联动
  const alertsForRec = new AlertTracker(dir);
  await alertsForRec.updateConfig({ enabled: true, offlineConsecutive: 1 });
  const hosts: HostEntry[] = [{ id: 'h3', name: 'api', host: '10.0.0.3', port: 22, username: 'u', auth: 'agent', createdAt: '' }];
  const recorder = new MetricRecorder(
    { list: () => hosts } as unknown as HostStore,
    { connect: async () => { throw new Error('down'); } } as unknown as HostPool,
    {
      getSettings: () => ({ collectIntervalSec: 10, recording: true, pausedHostIds: [] }),
      getNetMonth: () => undefined,
      append: async () => {},
    } as unknown as MetricStore,
    alertsForRec,
  );
  t.after(() => recorder.stop());
  await recorder.tick(true);
  assert.equal(alertsForRec.getAlerts('h3')[0]?.kind, 'offline');
  assert.equal(alertsForRec.getAlerts('h3')[0]?.hostName, 'api');
});
