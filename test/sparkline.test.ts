import { test } from 'node:test';
import assert from 'node:assert/strict';
import type { MetricPoint } from '../src/types.ts';
import {
  buildNetPaths,
  buildPercentPath,
  computeTooltipAnchor,
  findNearestPoint,
  fmtTipTime,
  valueClass,
} from '../src/client/sparkline.tsx';

test('findNearestPoint performs O(log N) binary search across edge and interior timestamps', () => {
  assert.equal(findNearestPoint([], 500), undefined);
  assert.deepEqual(findNearestPoint([{ t: 100 }], 500), { t: 100 });

  const pts = Array.from({ length: 1000 }, (_, i) => ({ t: 1_000_000 + i * 10_000, v: i }));
  assert.equal(findNearestPoint(pts, 500_000)?.t, 1_000_000);
  assert.equal(findNearestPoint(pts, 99_000_000)?.t, pts[pts.length - 1].t);
  assert.equal(findNearestPoint(pts, 1_000_000 + 420 * 10_000)?.v, 420);
  assert.equal(findNearestPoint(pts, 1_000_000 + 420 * 10_000 + 3_000)?.v, 420);
  assert.equal(findNearestPoint(pts, 1_000_000 + 420 * 10_000 + 7_000)?.v, 421);
});

test('buildPercentPath breaks segments on gaps > 2.5x bucketMs and offline samples', () => {
  const from = 1_000_000;
  const points: MetricPoint[] = [
    { t: from, cpu: 20, online: true },
    { t: from + 10_000, cpu: 40, online: true },
    { t: from + 20_000, cpu: 50, online: false },
    { t: from + 30_000, cpu: 60, online: true },
    { t: from + 90_000, cpu: 80, online: true }, // gap > 25_000
  ];
  const res = buildPercentPath(points, 'cpu', from, from + 100_000, 10_000, 44);
  assert.equal(res.latest, 80);
  assert.equal(res.valid.length, 4);
  // Three separate Move commands: start, after offline, after large gap
  assert.equal((res.d.match(/M/g) ?? []).length, 3);
  assert.equal((res.d.match(/L/g) ?? []).length, 1);
});

test('buildNetPaths builds auto-scaled dual RX/TX paths', () => {
  const from = 1_000_000;
  const points: MetricPoint[] = [
    { t: from, netRxBps: 50_000, netTxBps: 10_000, online: true },
    { t: from + 10_000, netRxBps: 100_000, netTxBps: 20_000, online: true },
  ];
  const res = buildNetPaths(points, from, from + 20_000, 10_000, 44);
  assert.equal(res.valid.length, 2);
  assert.ok(res.maxBps >= 100_000);
  assert.match(res.rxPath, /^M[\d.,]+ L[\d.,]+ /);
  assert.match(res.txPath, /^M[\d.,]+ L[\d.,]+ /);

  const empty = buildNetPaths([], from, from + 20_000, 10_000, 44);
  assert.equal(empty.maxBps, 1024);
  assert.equal(empty.rxPath, '');
  assert.equal(empty.txPath, '');
});

test('computeTooltipAnchor clamps tooltip inside bounds', () => {
  const left = computeTooltipAnchor(0.05);
  assert.ok(left.left !== undefined && left.right === undefined);
  const mid = computeTooltipAnchor(0.5);
  assert.equal(mid.transform, 'translateX(-50%)');
  const right = computeTooltipAnchor(0.92);
  assert.ok(right.right !== undefined && right.left === undefined);
});

test('valueClass and fmtTipTime format severity and cross-day timestamps', () => {
  assert.equal(valueClass(undefined), '');
  assert.equal(valueClass(45), '');
  assert.equal(valueClass(65), 'warn');
  assert.equal(valueClass(90), 'bad');

  const base = new Date(2026, 5, 10, 8, 0, 0).getTime();
  assert.equal(fmtTipTime(base + 30 * 60_000, base), '08:30');
  assert.equal(fmtTipTime(base + 24 * 3600_000, base), '06-11 08:00');
});
