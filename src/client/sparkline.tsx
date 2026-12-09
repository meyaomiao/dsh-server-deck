/**
 * 迷你趋势图:零依赖 SVG 折线(CPU/内存/磁盘 0-100% + 网络 RX/TX 自动缩放双线)。
 * - useMemo 缓存路径与有效点,hover 不重建 SVG path
 * - O(log N) 二分查找定位就近采样点
 * - 支持同主机多图联动十字线(linkedHoverT / onHoverChange)
 * - 悬浮卡限制在图框内,永不被卡片顶部或边缘裁剪
 * - 全部颜色走浅/深自适应 CSS 令牌
 */

import { useMemo, useState, type ReactNode } from 'react';
import { formatBps } from '../metrics.ts';
import type { MetricPoint } from '../types.ts';

export type TrendField = 'cpu' | 'mem' | 'disk';

/** 阈值色级:与用量条一致(<60 绿 / 60-85 黄 / ≥85 红)。 */
export function valueClass(v: number | undefined): '' | 'warn' | 'bad' {
  if (v === undefined) return '';
  return v >= 85 ? 'bad' : v >= 60 ? 'warn' : '';
}

const STROKE_VARS: Record<'' | 'warn' | 'bad', string> = {
  '': 'var(--sd-ok, #1f883d)',
  warn: 'var(--sd-warn, #b26a00)',
  bad: 'var(--sd-danger, #cf222e)',
};

const LOGICAL_W = 240;
const PAD = 3;

function pad2(n: number): string {
  return String(n).padStart(2, '0');
}

/** 悬浮卡时间:HH:MM(跨天窗口加 MM-DD)。 */
export function fmtTipTime(t: number, from: number): string {
  const d = new Date(t);
  const hm = `${pad2(d.getHours())}:${pad2(d.getMinutes())}`;
  if (new Date(from).getDate() !== d.getDate() || new Date(from).getMonth() !== d.getMonth()) {
    return `${pad2(d.getMonth() + 1)}-${pad2(d.getDate())} ${hm}`;
  }
  return hm;
}

/** O(log N) 二分查找:在按 t 升序排列的数组中找距离 targetT 最近的元素。 */
export function findNearestPoint<T extends { t: number }>(
  sortedPoints: readonly T[],
  targetT: number,
): T | undefined {
  const n = sortedPoints.length;
  if (n === 0) return undefined;
  if (n === 1) return sortedPoints[0];
  if (targetT <= sortedPoints[0].t) return sortedPoints[0];
  if (targetT >= sortedPoints[n - 1].t) return sortedPoints[n - 1];

  let lo = 0;
  let hi = n - 1;
  while (lo <= hi) {
    const mid = (lo + hi) >> 1;
    const mt = sortedPoints[mid].t;
    if (mt === targetT) return sortedPoints[mid];
    if (mt < targetT) lo = mid + 1;
    else hi = mid - 1;
  }
  // 此时 hi < lo, targetT 位于 sortedPoints[hi].t 与 sortedPoints[lo].t 之间
  const left = sortedPoints[hi];
  const right = sortedPoints[lo];
  return Math.abs(targetT - left.t) <= Math.abs(right.t - targetT) ? left : right;
}

/** 计算悬浮卡水平定位(严格约束在 [0%, 100%] 内不越界)。 */
export function computeTooltipAnchor(xFrac: number): { left?: string; right?: string; transform?: string } {
  const clamped = Math.min(1, Math.max(0, xFrac));
  if (clamped >= 0.65) {
    return { right: `${((1 - clamped) * 100).toFixed(2)}%`, transform: 'translateX(-6px)' };
  }
  if (clamped <= 0.35) {
    return { left: `${(clamped * 100).toFixed(2)}%`, transform: 'translateX(6px)' };
  }
  return { left: `${(clamped * 100).toFixed(2)}%`, transform: 'translateX(-50%)' };
}

/** 构造单折线 SVG 路径字符串(纯函数,便于 memo 与单测)。 */
export function buildPercentPath(
  points: readonly MetricPoint[],
  field: TrendField,
  from: number,
  to: number,
  bucketMs: number,
  height: number,
): { d: string; latest?: number; valid: { t: number; v: number }[] } {
  const span = Math.max(1, to - from);
  const gapMs = bucketMs * 2.5;
  const x = (t: number): number => ((t - from) / span) * LOGICAL_W;
  const y = (v: number): number => height - PAD - (Math.min(100, Math.max(0, v)) / 100) * (height - PAD * 2);

  let d = '';
  let prevT: number | undefined;
  let latest: number | undefined;
  const valid: { t: number; v: number }[] = [];

  for (const p of points) {
    const v = p[field];
    if (!p.online || v === undefined) {
      prevT = undefined;
      continue;
    }
    valid.push({ t: p.t, v });
    latest = v;
    const cmd = prevT !== undefined && p.t - prevT <= gapMs ? 'L' : 'M';
    d += `${cmd}${x(p.t).toFixed(1)},${y(v).toFixed(1)} `;
    prevT = p.t;
  }
  return { d, latest, valid };
}

export function Sparkline(props: {
  points: readonly MetricPoint[];
  field: TrendField;
  from: number;
  to: number;
  /** 当前粒度毫秒数;相邻点间隔超过 2.5 倍即视为缺口断开。 */
  bucketMs: number;
  height?: number;
  /** 画 0/50/100 参考线(趋势视图用)。 */
  grid?: boolean;
  /** 同主机联动十字线时间戳(受控;缺省则使用局部 hover)。 */
  linkedHoverT?: number | null;
  onHoverChange?: (t: number | null) => void;
}): ReactNode {
  const H = props.height ?? 44;
  const span = Math.max(1, props.to - props.from);
  const [localHoverT, setLocalHoverT] = useState<number | null>(null);

  const isControlled = props.onHoverChange !== undefined;
  const activeT = isControlled ? (props.linkedHoverT ?? null) : localHoverT;

  const { d, latest, valid } = useMemo(
    () => buildPercentPath(props.points, props.field, props.from, props.to, props.bucketMs, H),
    [props.points, props.field, props.from, props.to, props.bucketMs, H],
  );

  const y = (v: number): number => H - PAD - (Math.min(100, Math.max(0, v)) / 100) * (H - PAD * 2);
  const color = STROKE_VARS[valueClass(latest)];
  const gridY = [y(0), y(50), y(100)];

  const hover = useMemo(() => {
    if (activeT === null) return null;
    const best = findNearestPoint(valid, activeT);
    if (best === undefined) return null;
    const xFrac = Math.min(1, Math.max(0, (best.t - props.from) / span));
    return { xFrac, t: best.t, v: best.v };
  }, [activeT, valid, props.from, span]);

  const onMove = (e: React.MouseEvent<SVGSVGElement>): void => {
    const rect = e.currentTarget.getBoundingClientRect();
    if (!(rect.width > 0)) return;
    const frac = Math.min(1, Math.max(0, (e.clientX - rect.left) / rect.width));
    const targetT = props.from + frac * span;
    const best = findNearestPoint(valid, targetT);
    const nextT = best?.t ?? targetT;
    if (isControlled) props.onHoverChange?.(nextT);
    else setLocalHoverT(nextT);
  };

  const onLeave = (): void => {
    if (isControlled) props.onHoverChange?.(null);
    else setLocalHoverT(null);
  };

  const hx = hover !== null ? hover.xFrac * LOGICAL_W : 0;
  const tipStyle = hover !== null ? computeTooltipAnchor(hover.xFrac) : undefined;

  return (
    <div className="sd-spark-wrap">
      <svg
        className="sd-spark"
        viewBox={`0 0 ${LOGICAL_W} ${H}`}
        preserveAspectRatio="none"
        style={{ height: H }}
        role="img"
        aria-label={`${props.field} trend`}
        onMouseMove={onMove}
        onMouseLeave={onLeave}
      >
        {props.grid === true ? (
          <g>
            {gridY.map((gy) => (
              <line
                key={gy}
                x1={0}
                x2={LOGICAL_W}
                y1={gy}
                y2={gy}
                stroke="var(--sd-border, rgba(128,128,128,.2))"
                strokeWidth={1}
                vectorEffect="non-scaling-stroke"
              />
            ))}
          </g>
        ) : null}
        {d.length > 0 ? (
          <path
            d={d}
            fill="none"
            stroke={color}
            strokeWidth={1.6}
            vectorEffect="non-scaling-stroke"
            strokeLinejoin="round"
            strokeLinecap="round"
          />
        ) : null}
        {hover !== null ? (
          <g>
            <line
              x1={hx}
              x2={hx}
              y1={0}
              y2={H}
              stroke="var(--sd-crosshair, rgba(128,128,128,.55))"
              strokeWidth={1}
              vectorEffect="non-scaling-stroke"
            />
            <circle
              cx={hx}
              cy={y(hover.v)}
              r={2.8}
              fill={STROKE_VARS[valueClass(hover.v)]}
              stroke="var(--sd-surface-elevated, #fff)"
              strokeWidth={1}
            />
          </g>
        ) : null}
      </svg>
      {hover !== null ? (
        <div className="sd-spark-tip" style={tipStyle}>
          <b>{fmtTipTime(hover.t, props.from)}</b>
          <span>{`${String(Math.round(hover.v * 10) / 10)}%`}</span>
        </div>
      ) : null}
    </div>
  );
}

// ---------- 网络 RX/TX 双线自动缩放趋势图 ----------

export interface NetSamplePoint {
  t: number;
  rx?: number;
  tx?: number;
}

export function buildNetPaths(
  points: readonly MetricPoint[],
  from: number,
  to: number,
  bucketMs: number,
  height: number,
): { rxPath: string; txPath: string; maxBps: number; valid: NetSamplePoint[] } {
  const span = Math.max(1, to - from);
  const gapMs = bucketMs * 2.5;
  const valid: NetSamplePoint[] = [];
  let maxVal = 0;

  for (const p of points) {
    if (!p.online) continue;
    if (p.netRxBps === undefined && p.netTxBps === undefined) continue;
    valid.push({ t: p.t, rx: p.netRxBps, tx: p.netTxBps });
    if (p.netRxBps !== undefined && p.netRxBps > maxVal) maxVal = p.netRxBps;
    if (p.netTxBps !== undefined && p.netTxBps > maxVal) maxVal = p.netTxBps;
  }

  const maxBps = Math.max(1024, maxVal * 1.1);
  const x = (t: number): number => ((t - from) / span) * LOGICAL_W;
  const y = (v: number): number => height - PAD - (Math.min(maxBps, Math.max(0, v)) / maxBps) * (height - PAD * 2);

  let rxPath = '';
  let txPath = '';
  let prevRxT: number | undefined;
  let prevTxT: number | undefined;

  for (const p of points) {
    if (!p.online) {
      prevRxT = undefined;
      prevTxT = undefined;
      continue;
    }
    if (p.netRxBps !== undefined) {
      const cmd = prevRxT !== undefined && p.t - prevRxT <= gapMs ? 'L' : 'M';
      rxPath += `${cmd}${x(p.t).toFixed(1)},${y(p.netRxBps).toFixed(1)} `;
      prevRxT = p.t;
    } else {
      prevRxT = undefined;
    }
    if (p.netTxBps !== undefined) {
      const cmd = prevTxT !== undefined && p.t - prevTxT <= gapMs ? 'L' : 'M';
      txPath += `${cmd}${x(p.t).toFixed(1)},${y(p.netTxBps).toFixed(1)} `;
      prevTxT = p.t;
    } else {
      prevTxT = undefined;
    }
  }

  return { rxPath, txPath, maxBps, valid };
}

export function NetSparkline(props: {
  points: readonly MetricPoint[];
  from: number;
  to: number;
  bucketMs: number;
  height?: number;
  grid?: boolean;
  linkedHoverT?: number | null;
  onHoverChange?: (t: number | null) => void;
}): ReactNode {
  const H = props.height ?? 44;
  const span = Math.max(1, props.to - props.from);
  const [localHoverT, setLocalHoverT] = useState<number | null>(null);

  const isControlled = props.onHoverChange !== undefined;
  const activeT = isControlled ? (props.linkedHoverT ?? null) : localHoverT;

  const { rxPath, txPath, maxBps, valid } = useMemo(
    () => buildNetPaths(props.points, props.from, props.to, props.bucketMs, H),
    [props.points, props.from, props.to, props.bucketMs, H],
  );

  const y = (v: number): number => H - PAD - (Math.min(maxBps, Math.max(0, v)) / maxBps) * (H - PAD * 2);
  const gridY = [y(0), y(maxBps / 2), y(maxBps)];

  const hover = useMemo(() => {
    if (activeT === null) return null;
    const best = findNearestPoint(valid, activeT);
    if (best === undefined) return null;
    const xFrac = Math.min(1, Math.max(0, (best.t - props.from) / span));
    return { xFrac, t: best.t, rx: best.rx, tx: best.tx };
  }, [activeT, valid, props.from, span]);

  const onMove = (e: React.MouseEvent<SVGSVGElement>): void => {
    const rect = e.currentTarget.getBoundingClientRect();
    if (!(rect.width > 0)) return;
    const frac = Math.min(1, Math.max(0, (e.clientX - rect.left) / rect.width));
    const targetT = props.from + frac * span;
    const best = findNearestPoint(valid, targetT);
    const nextT = best?.t ?? targetT;
    if (isControlled) props.onHoverChange?.(nextT);
    else setLocalHoverT(nextT);
  };

  const onLeave = (): void => {
    if (isControlled) props.onHoverChange?.(null);
    else setLocalHoverT(null);
  };

  const hx = hover !== null ? hover.xFrac * LOGICAL_W : 0;
  const tipStyle = hover !== null ? computeTooltipAnchor(hover.xFrac) : undefined;

  return (
    <div className="sd-spark-wrap">
      <svg
        className="sd-spark"
        viewBox={`0 0 ${LOGICAL_W} ${H}`}
        preserveAspectRatio="none"
        style={{ height: H }}
        role="img"
        aria-label="network trend"
        onMouseMove={onMove}
        onMouseLeave={onLeave}
      >
        {props.grid === true ? (
          <g>
            {gridY.map((gy) => (
              <line
                key={gy}
                x1={0}
                x2={LOGICAL_W}
                y1={gy}
                y2={gy}
                stroke="var(--sd-border, rgba(128,128,128,.2))"
                strokeWidth={1}
                vectorEffect="non-scaling-stroke"
              />
            ))}
          </g>
        ) : null}
        {rxPath.length > 0 ? (
          <path
            d={rxPath}
            fill="none"
            stroke="var(--sd-net-rx, #0969da)"
            strokeWidth={1.6}
            vectorEffect="non-scaling-stroke"
            strokeLinejoin="round"
            strokeLinecap="round"
          />
        ) : null}
        {txPath.length > 0 ? (
          <path
            d={txPath}
            fill="none"
            stroke="var(--sd-net-tx, #bf8700)"
            strokeWidth={1.4}
            strokeDasharray="3 2"
            vectorEffect="non-scaling-stroke"
            strokeLinejoin="round"
            strokeLinecap="round"
          />
        ) : null}
        {hover !== null ? (
          <g>
            <line
              x1={hx}
              x2={hx}
              y1={0}
              y2={H}
              stroke="var(--sd-crosshair, rgba(128,128,128,.55))"
              strokeWidth={1}
              vectorEffect="non-scaling-stroke"
            />
            {hover.rx !== undefined ? (
              <circle
                cx={hx}
                cy={y(hover.rx)}
                r={2.6}
                fill="var(--sd-net-rx, #0969da)"
                stroke="var(--sd-surface-elevated, #fff)"
                strokeWidth={1}
              />
            ) : null}
            {hover.tx !== undefined ? (
              <circle
                cx={hx}
                cy={y(hover.tx)}
                r={2.6}
                fill="var(--sd-net-tx, #bf8700)"
                stroke="var(--sd-surface-elevated, #fff)"
                strokeWidth={1}
              />
            ) : null}
          </g>
        ) : null}
      </svg>
      {hover !== null ? (
        <div className="sd-spark-tip" style={tipStyle}>
          <b>{fmtTipTime(hover.t, props.from)}</b>
          <span style={{ color: 'var(--sd-net-rx)' }}>↓ {formatBps(hover.rx)}</span>
          <span style={{ color: 'var(--sd-net-tx)' }}>↑ {formatBps(hover.tx)}</span>
        </div>
      ) : null}
    </div>
  );
}
