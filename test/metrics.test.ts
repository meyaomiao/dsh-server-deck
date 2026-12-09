process.env.TZ = 'Asia/Shanghai';

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtemp, readFile, stat, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import {
  accumulateNetMonth,
  allowedBuckets,
  autoBucket,
  buildSeries,
  formatBps,
  formatBytes,
  monthKey,
  resolveBucket,
  resolveRange,
  rollup,
  summarizeField,
} from '../src/metrics.ts';
import { HostStore, getDshHome } from '../src/server/store.ts';
import { MetricStore, defaultMetricsDir } from '../src/server/metric-store.ts';
import { parseSarRows, sarRowsToSamples } from '../src/server/backfill.ts';
import type { MetricSample } from '../src/types.ts';

test('resolveRange:1h/24h 滚动 / 自然日对齐 / 自定义上限', () => {
  const now = Date.parse('2026-09-15T15:00:00+08:00');
  const one = resolveRange('1h', now);
  assert.equal(one.to - one.from, 3600_000);

  // 24 小时 = 滚动窗口,不按 0 点对齐
  const day = resolveRange('24h', now);
  assert.equal(day.to - day.from, 24 * 3600_000);
  assert.equal(day.to, now);
  assert.equal(day.from, Date.parse('2026-09-14T15:00:00+08:00'));

  // 一周/一个月按自然日对齐(含今天)
  const seven = resolveRange('7d', now);
  assert.equal(seven.from, Date.parse('2026-09-09T00:00:00+08:00'));
  assert.equal(seven.to, now);
  const thirty = resolveRange('30d', now);
  assert.equal(thirty.from, Date.parse('2026-08-17T00:00:00+08:00'));

  assert.throws(() => resolveRange('custom', now), /自定义周期无效/);
  assert.throws(
    () => resolveRange('custom', now, { from: now, to: now + 40 * 86400_000 }),
    /31 天/,
  );
  const custom = resolveRange('custom', now, { from: now - 2 * 3600_000, to: now });
  assert.equal(custom.to - custom.from, 2 * 3600_000);
});

test('粒度:1h 默认 10s,超 1200 点自动升档', () => {
  assert.equal(autoBucket(3600_000), '10s');
  assert.equal(autoBucket(3 * 3600_000), '1m');
  assert.equal(autoBucket(8 * 86400_000), '1h');

  // 10s 探针:3h 窗口 = 1080 点 ≤ 1200,允许
  const ok = resolveBucket(3 * 3600_000, '10s');
  assert.equal(ok.bucketUsed, '10s');

  // 24h 窗口 10s = 8640 点,升档到 1m
  const lifted = resolveBucket(24 * 3600_000, '10s');
  assert.equal(lifted.requested, '10s');
  assert.equal(lifted.bucketUsed, '1m');

  assert.ok(allowedBuckets(3 * 3600_000).includes('10s'));
  assert.ok(!allowedBuckets(24 * 3600_000).includes('10s'));
});

test('rollup 空桶省略;离线点 online=false 且不计入均值', () => {
  const from = 1_000_000;
  const samples: MetricSample[] = [
    { t: from + 1_000, cpu: 10, mem: 20, disk: 30, online: true },
    { t: from + 2_000, cpu: 30, mem: 40, disk: 50, online: true },
    { t: from + 12_000, online: false },
    { t: from + 22_000, cpu: 90, mem: 80, disk: 70, online: true },
  ];
  const points = rollup(samples, from, from + 30_000, 10_000);
  assert.equal(points.length, 3);
  assert.equal(points[0].cpu, 20);
  assert.equal(points[0].online, true);
  assert.equal(points[1].online, false);
  assert.equal(points[1].cpu, undefined);
  assert.equal(points[2].cpu, 90);

  const sum = summarizeField(samples, 'cpu');
  assert.equal(sum.samples, 3);
  assert.equal(sum.latest, 90);
  assert.equal(sum.avg, 43.3);
  assert.equal(sum.max, 90);
  assert.equal(sum.min, 10);
});

test('buildSeries 三指标独立摘要', () => {
  const samples: MetricSample[] = [
    { t: 10, cpu: 10, mem: 50, disk: 70, online: true },
    { t: 20, cpu: 20, mem: 60, disk: 70, online: true },
  ];
  const s = buildSeries('h1', samples, 0, 30_000, '10s');
  assert.equal(s.hostId, 'h1');
  assert.equal(s.cpu.avg, 15);
  assert.equal(s.mem.avg, 55);
  assert.equal(s.disk.avg, 70);
});

test('MetricStore append / query / 删主机', async () => {
  const dir = await mkdtemp(join(tmpdir(), 'sd-metrics-'));
  const store = new MetricStore(dir);
  await store.load();
  const t0 = Date.now() - 60_000;
  await store.append('srv_a', { t: t0, cpu: 11, mem: 22, disk: 33, online: true });
  await store.append('srv_a', { t: t0 + 30_000, cpu: 21, mem: 32, disk: 43, online: true });
  const rows = await store.query('srv_a', t0 - 1_000, t0 + 40_000);
  assert.equal(rows.length, 2);
  assert.equal(store.getLatest('srv_a')?.cpu, 21);

  const raw = await readFile(join(dir, 'srv_a', 'raw.jsonl'), 'utf8');
  assert.ok(raw.includes('"cpu":11'));

  await store.removeHost('srv_a');
  const after = await store.query('srv_a', t0, t0 + 40_000);
  assert.equal(after.length, 0);
});

test('MetricStore settings 规范化', async () => {
  const dir = await mkdtemp(join(tmpdir(), 'sd-metrics-set-'));
  const store = new MetricStore(dir);
  await store.load();
  const saved = await store.saveSettings({
    collectIntervalSec: 10,
    recording: true,
    pausedHostIds: ['srv_x'],
  });
  assert.equal(saved.collectIntervalSec, 10);
  const again = new MetricStore(dir);
  await again.load();
  assert.equal(again.getSettings().collectIntervalSec, 10);
  assert.deepEqual(again.getSettings().pausedHostIds, ['srv_x']);
});

const SAR_OUT = [
  'Linux 6.8.0 (srv)   09/04/26   _x86_64_   (2 CPU)',
  '',
  '00:00:01        CPU     %usr   %nice    %sys  %iowait   %irq   %soft  %steal  %guest  %gnice   %idle',
  '00:10:01        all     1.52   0.00    1.20    0.01   0.00    0.01    0.00    0.00    0.00   97.26',
  '01:20:01        all     2.00   0.00    1.00    0.00   0.00    0.00    0.00    0.00    0.00   97.00',
  'Average:        all     1.76   0.00    1.10    0.01   0.00    0.01    0.00    0.00    0.00   97.13',
  '@@SAR-R@@',
  '00:00:01 kbmemfree kbavail kbmemused %memused kbbuffers kbcached kbcommit %commit kbactive kbinact kbdirty',
  '00:10:01    123456  654321    987654    37.40     1024   234567  1234567  45.67   345678  123456   123',
  '01:20:01    120000  650000    991110    38.00     1024   234000  1234000  45.70   346000  123400   130',
  'Average:       xxx     xxx       xxx    37.70      xxx      xxx      xxx    xxx      xxx     xxx   xxx',
].join('\n');

test('sar 回填:表头定位列,Average 行与非法值忽略', () => {
  const rows = parseSarRows(SAR_OUT);
  assert.equal(rows.length, 2);
  // clamp01 保留 1 位小数:100 - 97.26 = 2.74 → 2.7
  assert.equal(rows[0].cpu, 2.7);
  assert.equal(rows[0].mem, 37.4);
  assert.equal(rows[1].cpu, 3);
  assert.equal(rows[1].mem, 38);
});

test('sar 回填:小时位映射进窗口(本地/UTC 择优)', () => {
  const rows = parseSarRows(SAR_OUT);
  const now = Date.parse('2026-09-04T02:00:00+08:00');
  const samples = sarRowsToSamples(rows, now - 5 * 3600_000, now, now);
  assert.equal(samples.length, 2);
  assert.equal(samples[0].online, true);
  assert.ok(samples[0].t >= now - 5 * 3600_000 && samples[0].t <= now);
  // 磁盘无法回填:样本不含 disk
  assert.equal(samples[0].disk, undefined);
});

test('monthKey 本地时区 YYYY-MM', () => {
  assert.equal(monthKey(Date.parse('2026-09-15T15:00:00+08:00')), '2026-09');
});

test('formatBytes / formatBps 自适应单位', () => {
  assert.equal(formatBytes(undefined), '—');
  assert.equal(formatBytes(0), '0 B');
  assert.equal(formatBytes(512), '512 B');
  assert.equal(formatBytes(1024), '1 KB');
  assert.equal(formatBytes(12.3 * 1024 * 1024), '12.3 MB');
  assert.equal(formatBps(undefined), '—');
  assert.equal(formatBps(2048), '2 KB/s');
});

test('accumulateNetMonth:首点无增量,正常差分,回绕跳过,跨月清零', () => {
  const t0 = Date.parse('2026-09-15T12:00:00+08:00');
  const t1 = t0 + 10_000;
  const t2 = t1 + 10_000;
  const wrap = t2 + 10_000;
  const nextMonth = Date.parse('2026-10-01T00:00:01+08:00');

  const a = accumulateNetMonth(undefined, t0, 1000, 2000);
  assert.equal(a.ym, '2026-09');
  assert.equal(a.rxBytes, 0);
  assert.equal(a.txBytes, 0);
  assert.equal(a.lastRx, 1000);

  const b = accumulateNetMonth(a, t1, 1500, 2600);
  assert.equal(b.rxBytes, 500);
  assert.equal(b.txBytes, 600);

  const c = accumulateNetMonth(b, t2, 1800, 3000);
  assert.equal(c.rxBytes, 800);
  assert.equal(c.txBytes, 1000);

  const d = accumulateNetMonth(c, wrap, 10, 20);
  assert.equal(d.rxBytes, 800);
  assert.equal(d.txBytes, 1000);
  assert.equal(d.lastRx, 10);

  const e = accumulateNetMonth(d, nextMonth, 110, 120);
  assert.equal(e.ym, '2026-10');
  assert.equal(e.rxBytes, 100);
  assert.equal(e.txBytes, 100);
});

test('MetricStore 月累计节流落盘、flushAll、跨月立即刷盘与删主机级联', async () => {
  const dir = await mkdtemp(join(tmpdir(), 'sd-net-'));
  const store = new MetricStore(dir);
  await store.load();
  const t0 = Date.parse('2026-09-15T12:00:00+08:00');
  // 首次初始化立即落盘
  const first = await store.applyNetSample('srv_a', t0, 1000, 2000);
  assert.equal(first.rxBytes, 0);
  // 10s 后:内存立即更新为 500,磁盘写被 60s 节流跳过
  const second = await store.applyNetSample('srv_a', t0 + 10_000, 1500, 2600);
  assert.equal(second.rxBytes, 500);
  assert.equal(store.getNetMonth('srv_a')?.rxBytes, 500);
  const throttledDisk = JSON.parse(await readFile(join(dir, 'srv_a', 'net-month.json'), 'utf8')) as { rxBytes: number };
  assert.equal(throttledDisk.rxBytes, 0);

  // 超过 60s 自动刷盘
  const third = await store.applyNetSample('srv_a', t0 + 65_000, 2000, 3200);
  assert.equal(third.rxBytes, 1000);
  const flushedDisk = JSON.parse(await readFile(join(dir, 'srv_a', 'net-month.json'), 'utf8')) as { rxBytes: number };
  assert.equal(flushedDisk.rxBytes, 1000);

  // 10s 内再更新并通过 flushAll(dispose 路径)补写
  await store.applyNetSample('srv_a', t0 + 75_000, 2300, 3500);
  await store.flushAll();
  const afterFlushAll = JSON.parse(await readFile(join(dir, 'srv_a', 'net-month.json'), 'utf8')) as { rxBytes: number };
  assert.equal(afterFlushAll.rxBytes, 1300);

  // 跨月翻转即使在 60s 内也立即刷盘
  const nextMonth = Date.parse('2026-10-01T00:00:05+08:00');
  await store.applyNetSample('srv_a', nextMonth - 5_000, 2500, 3700);
  await store.applyNetSample('srv_a', nextMonth, 2700, 4000);
  const rolloverDisk = JSON.parse(await readFile(join(dir, 'srv_a', 'net-month.json'), 'utf8')) as { ym: string; rxBytes: number };
  assert.equal(rolloverDisk.ym, '2026-10');
  assert.equal(rolloverDisk.rxBytes, 200);

  const again = new MetricStore(dir);
  await again.load();
  assert.equal(again.getNetMonth('srv_a')?.rxBytes, 200);

  await again.removeHost('srv_a');
  assert.equal(again.getNetMonth('srv_a'), undefined);
});

test('MetricStore 每主机独立 compact(无饥饿)、net 序列保留与 rollup mtime 缓存', async () => {
  const dir = await mkdtemp(join(tmpdir(), 'sd-compact-'));
  const store = new MetricStore(dir);
  await store.load();
  const now = Date.now();
  const t1 = now - 120_000;
  const t2 = now - 60_000;

  // 监测自动 compact 触发:两台主机依次 append 都应各自触发一次 compact(无饥饿)
  const compactedHosts: string[] = [];
  const origCompact = store.compact.bind(store);
  const compactPromises: Promise<void>[] = [];
  store.compact = (hostId: string) => {
    compactedHosts.push(hostId);
    const p = origCompact(hostId);
    compactPromises.push(p);
    return p;
  };

  await store.append('srv_a', { t: t1, cpu: 10, mem: 20, disk: 30, netRxBps: 1000, netTxBps: 500, online: true });
  await store.append('srv_b', { t: t1, cpu: 40, mem: 50, disk: 60, netRxBps: 2000, netTxBps: 800, online: true });
  // 紧接着同一主机再次 append 应在 5min 节流窗内不重复触发 compact
  await store.append('srv_a', { t: t1 + 10_000, cpu: 12, mem: 22, disk: 30, netRxBps: 1000, netTxBps: 500, online: true });
  await Promise.all(compactPromises);
  assert.deepEqual(compactedHosts, ['srv_a', 'srv_b']);

  // 确认两台主机都生成了 m1.jsonl 且保留 netRxBps/netTxBps
  const m1a = await readFile(join(dir, 'srv_a', 'm1.jsonl'), 'utf8');
  const m1b = await readFile(join(dir, 'srv_b', 'm1.jsonl'), 'utf8');
  assert.ok(m1a.includes('"netRxBps":1000'));
  assert.ok(m1b.includes('"netRxBps":2000'));

  // buildSeries 包含 netRx / netTx 摘要与点位
  const samples = await store.query('srv_a', now - 24 * 3600_000, now);
  const series = buildSeries('srv_a', samples, now - 24 * 3600_000, now, '1m');
  assert.equal(series.netRx?.avg, 1000);
  assert.equal(series.netTx?.avg, 500);
  assert.equal(series.points[0]?.netRxBps, 1000);

  // 验证 m1 层 mtime 缓存命中与失效
  const firstQ = await store.query('srv_a', now - 24 * 3600_000, now);
  assert.ok(firstQ.length >= 1);
  // 覆盖 m1.jsonl(改变内容长度与 mtime)后再次查询应拿到新数据
  const m1Path = join(dir, 'srv_a', 'm1.jsonl');
  const prevStat = await stat(m1Path);
  await writeFile(m1Path, `${JSON.stringify({ t: t2, cpu: 99, mem: 88, disk: 77, netRxBps: 9999, netTxBps: 4444, online: true })}\n`, 'utf8');
  const nextStat = await stat(m1Path);
  assert.ok(nextStat.size !== prevStat.size || nextStat.mtimeMs !== prevStat.mtimeMs);
  const secondQ = await store.query('srv_a', now - 24 * 3600_000, now);
  assert.ok(secondQ.some((s) => s.cpu === 99 && s.netRxBps === 9999));
});

test('DSH_HOME 环境变量覆盖 HostStore 与 MetricStore 默认目录', async (t) => {
  const customHome = await mkdtemp(join(tmpdir(), 'sd-dsh-home-'));
  const prev = process.env.DSH_HOME;
  process.env.DSH_HOME = customHome;
  t.after(() => {
    if (prev === undefined) delete process.env.DSH_HOME;
    else process.env.DSH_HOME = prev;
  });
  assert.equal(getDshHome(), customHome);
  assert.equal(defaultMetricsDir(), join(customHome, 'server-deck-metrics'));
  const hostStore = new HostStore();
  await hostStore.load();
  await hostStore.create({ name: 'env-host', host: '127.0.0.1', username: 'u', auth: 'agent' });
  const saved = JSON.parse(await readFile(join(customHome, 'server-deck.json'), 'utf8')) as { hosts: Array<{ name: string }> };
  assert.equal(saved.hosts[0]?.name, 'env-host');

  const metricStore = new MetricStore();
  await metricStore.load();
  await metricStore.saveSettings({ collectIntervalSec: 60, recording: true, pausedHostIds: [] });
  const settingsRaw = JSON.parse(await readFile(join(customHome, 'server-deck-metrics', 'settings.json'), 'utf8')) as { collectIntervalSec: number };
  assert.equal(settingsRaw.collectIntervalSec, 60);
});
