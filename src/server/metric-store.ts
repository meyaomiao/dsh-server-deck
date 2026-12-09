/**
 * 时序落盘:`<DSH_HOME || ~/.dsh>/server-deck-metrics/{hostId}/raw.jsonl` + settings.json。
 * 原始点保留约 3h;1 分钟 / 15 分钟 / 1 小时 rollup 分别留 24h / 7d / 31d。
 */

import { appendFile, mkdir, readdir, readFile, rename, rm, stat, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import {
  accumulateNetMonth,
  BUCKET_MS,
  DEFAULT_SETTINGS,
  normalizeNetMonth,
  normalizeSettings,
  rollup,
} from '../metrics.ts';
import type { MetricPoint, MetricSample, MetricsSettings, NetMonthState } from '../types.ts';
import { getDshHome } from './store.ts';

export function defaultMetricsDir(): string {
  return join(getDshHome(), 'server-deck-metrics');
}

export const DEFAULT_METRICS_DIR = defaultMetricsDir();

const RAW_KEEP_MS = 3 * 3600_000 + 5 * 60_000;
const M1_KEEP_MS = 24 * 3600_000 + 10 * 60_000;
const M15_KEEP_MS = 7 * 24 * 3600_000 + 60 * 60_000;
const H1_KEEP_MS = 31 * 24 * 3600_000 + 60 * 60_000;

const COMPACT_EVERY_MS = 5 * 60_000;
const NET_MONTH_FLUSH_MS = 60_000;

type Layer = 'raw' | 'm1' | 'm15' | 'h1';
type RollupLayer = Exclude<Layer, 'raw'>;

interface CachedLayer {
  mtimeMs: number;
  size: number;
  rows: MetricSample[];
}

function layerFile(root: string, hostId: string, layer: Layer): string {
  return join(root, hostId, `${layer}.jsonl`);
}

function layerCacheKey(hostId: string, layer: RollupLayer): string {
  return `${hostId}:${layer}`;
}

async function atomicWrite(path: string, data: string): Promise<void> {
  const tmp = `${path}.${process.pid}.tmp`;
  await writeFile(tmp, data, 'utf8');
  await rename(tmp, path);
}

function parseLine(line: string): MetricSample | undefined {
  const t = line.trim();
  if (t.length === 0) return undefined;
  try {
    const o = JSON.parse(t) as MetricSample;
    if (typeof o.t !== 'number' || !Number.isFinite(o.t)) return undefined;
    return o;
  } catch {
    return undefined;
  }
}

async function readJsonl(path: string): Promise<MetricSample[]> {
  try {
    const text = await readFile(path, 'utf8');
    const out: MetricSample[] = [];
    for (const line of text.split('\n')) {
      const s = parseLine(line);
      if (s !== undefined) out.push(s);
    }
    return out;
  } catch {
    return [];
  }
}

function pointToSample(p: MetricPoint): MetricSample {
  const out: MetricSample = {
    t: p.t,
    cpu: p.cpu,
    mem: p.mem,
    disk: p.disk,
    latencyMs: p.latencyMs,
    online: p.online,
  };
  if (p.netRxBps !== undefined) out.netRxBps = p.netRxBps;
  if (p.netTxBps !== undefined) out.netTxBps = p.netTxBps;
  return out;
}

/** 指标仓库:append-only JSONL + 每主机独立定时压缩 + rollup 层 mtime 缓存。rootDir 可注入,方便单测。 */
export class MetricStore {
  /** 每主机上次压缩时间(防止多主机共享单标量导致其它主机饥饿)。 */
  private lastCompactAt = new Map<string, number>();
  private settings: MetricsSettings = { ...DEFAULT_SETTINGS };
  private latest = new Map<string, MetricSample>();
  /** 内存环形缓冲,供 3h 细粒度查询,避免每次读盘。 */
  private rawCache = new Map<string, MetricSample[]>();
  /** m1/m15/h1 层按 (mtimeMs, size) 缓存,避免 /metrics 轮询重复读盘解析。 */
  private layerCache = new Map<string, CachedLayer>();
  /** 已创建目录的主机集合,避免每次 10s 写入重复 mkdir。 */
  private ensuredDirs = new Set<string>();
  /** 当月流量累加器。 */
  private netMonth = new Map<string, NetMonthState>();
  /** 每主机上次 net-month.json 落盘时间。 */
  private lastNetFlushAt = new Map<string, number>();
  /** 有未落盘月流量更新的主机集合。 */
  private dirtyNetMonth = new Set<string>();
  /** 已删除主机:挡住在途 compact/append 把目录重建出来(竞态)。 */
  private removed = new Set<string>();
  /** 每主机写锁:append / compact / removeHost / flush 串行,防压缩旧读数覆盖新行。 */
  private locks = new Map<string, Promise<unknown>>();

  private withLock<T>(hostId: string, fn: () => Promise<T>): Promise<T> {
    const prev = this.locks.get(hostId) ?? Promise.resolve();
    const next = prev.then(fn, fn);
    this.locks.set(hostId, next.catch(() => { /* 错误随调用方返回 */ }));
    return next;
  }

  constructor(private readonly rootDir: string = defaultMetricsDir()) {}

  private async ensureHostDir(hostId: string): Promise<void> {
    if (this.ensuredDirs.has(hostId)) return;
    await mkdir(join(this.rootDir, hostId), { recursive: true });
    this.ensuredDirs.add(hostId);
  }

  private async readRollupLayer(hostId: string, layer: RollupLayer): Promise<MetricSample[]> {
    const file = layerFile(this.rootDir, hostId, layer);
    const key = layerCacheKey(hostId, layer);
    try {
      const st = await stat(file);
      const cached = this.layerCache.get(key);
      if (cached !== undefined && cached.mtimeMs === st.mtimeMs && cached.size === st.size) {
        return cached.rows;
      }
      const rows = await readJsonl(file);
      this.layerCache.set(key, { mtimeMs: st.mtimeMs, size: st.size, rows });
      return rows;
    } catch {
      this.layerCache.delete(key);
      return [];
    }
  }

  async load(): Promise<void> {
    await mkdir(this.rootDir, { recursive: true });
    try {
      const raw = JSON.parse(await readFile(join(this.rootDir, 'settings.json'), 'utf8')) as Record<string, unknown>;
      this.settings = normalizeSettings(raw);
      // 迁移:旧版默认 30s → 新默认 10s
      if (raw.collectIntervalSec === 30) {
        this.settings = { ...this.settings, collectIntervalSec: 10 };
        await this.saveSettings(this.settings).catch(() => { /* 下次再写 */ });
      }
    } catch {
      this.settings = { ...DEFAULT_SETTINGS };
    }
    let hostIds: string[] = [];
    try {
      hostIds = (await readdir(this.rootDir, { withFileTypes: true }))
        .filter((d) => d.isDirectory())
        .map((d) => d.name);
    } catch {
      hostIds = [];
    }
    const now = Date.now();
    for (const id of hostIds) {
      this.ensuredDirs.add(id);
      const raw = await readJsonl(layerFile(this.rootDir, id, 'raw'));
      const kept = raw.filter((s) => s.t >= now - RAW_KEEP_MS);
      this.rawCache.set(id, kept);
      const last = kept[kept.length - 1] ?? (await this.newestFromLayers(id));
      if (last !== undefined) this.latest.set(id, last);
      try {
        const netRaw = JSON.parse(await readFile(join(this.rootDir, id, 'net-month.json'), 'utf8')) as unknown;
        const state = normalizeNetMonth(netRaw);
        if (state !== undefined) {
          this.netMonth.set(id, state);
          this.lastNetFlushAt.set(id, state.lastT ?? now);
        }
      } catch { /* 无文件或坏文件 = 从零计 */ }
    }
  }

  getSettings(): MetricsSettings {
    return this.settings;
  }

  async saveSettings(next: MetricsSettings): Promise<MetricsSettings> {
    this.settings = normalizeSettings(next);
    await mkdir(this.rootDir, { recursive: true });
    await atomicWrite(join(this.rootDir, 'settings.json'), JSON.stringify(this.settings, null, 2));
    return this.settings;
  }

  getLatest(hostId: string): MetricSample | undefined {
    return this.latest.get(hostId);
  }

  allLatest(): ReadonlyMap<string, MetricSample> {
    return this.latest;
  }

  getNetMonth(hostId: string): NetMonthState | undefined {
    return this.netMonth.get(hostId);
  }

  /**
   * 用本次计数器推进当月累计(内存立即更新,磁盘写节流至每主机最多 60s 一次;
   * 首次初始化或跨月翻转时立即落盘;插件卸载调用 flushAll 补写)。
   */
  async applyNetSample(hostId: string, now: number, rx?: number, tx?: number): Promise<NetMonthState> {
    const prev = this.netMonth.get(hostId);
    const next = accumulateNetMonth(prev, now, rx, tx);
    this.netMonth.set(hostId, next);
    if (this.removed.has(hostId)) return next;
    if (prev === next) return next;
    this.dirtyNetMonth.add(hostId);
    const monthRollover = prev === undefined || prev.ym !== next.ym;
    const lastFlush = this.lastNetFlushAt.get(hostId);
    const intervalElapsed = lastFlush === undefined || now - lastFlush >= NET_MONTH_FLUSH_MS || now < lastFlush;
    if (monthRollover || intervalElapsed) {
      await this.flushNetMonth(hostId, now);
    }
    return next;
  }

  private async flushNetMonth(hostId: string, flushAt: number): Promise<void> {
    if (this.removed.has(hostId) || !this.dirtyNetMonth.has(hostId)) return;
    await this.withLock(hostId, async () => {
      if (this.removed.has(hostId) || !this.dirtyNetMonth.has(hostId)) return;
      const snapshot = this.netMonth.get(hostId);
      if (snapshot === undefined) {
        this.dirtyNetMonth.delete(hostId);
        return;
      }
      await this.ensureHostDir(hostId);
      try {
        await atomicWrite(join(this.rootDir, hostId, 'net-month.json'), `${JSON.stringify(snapshot)}\n`);
      } catch (error) {
        if ((error as NodeJS.ErrnoException)?.code === 'ENOENT') {
          this.ensuredDirs.delete(hostId);
          await this.ensureHostDir(hostId);
          await atomicWrite(join(this.rootDir, hostId, 'net-month.json'), `${JSON.stringify(snapshot)}\n`);
        } else {
          throw error;
        }
      }
      // 仅当写盘期间没有更晚的内存更新时清除 dirty 标记
      if (this.netMonth.get(hostId) === snapshot) {
        this.dirtyNetMonth.delete(hostId);
      }
      this.lastNetFlushAt.set(hostId, flushAt);
    });
  }

  /** 将所有有未落盘月流量的主机立即刷盘(插件 dispose 时调用)。 */
  async flushAll(): Promise<void> {
    if (this.dirtyNetMonth.size === 0) return;
    const now = Date.now();
    const ids = [...this.dirtyNetMonth];
    await Promise.all(ids.map((id) => this.flushNetMonth(id, now)));
  }

  async append(hostId: string, sample: MetricSample): Promise<void> {
    if (this.removed.has(hostId)) return;
    await this.withLock(hostId, async () => {
      if (this.removed.has(hostId)) return;
      await this.ensureHostDir(hostId);
      const rawPath = layerFile(this.rootDir, hostId, 'raw');
      const line = `${JSON.stringify(sample)}\n`;
      try {
        await appendFile(rawPath, line, 'utf8');
      } catch (error) {
        if ((error as NodeJS.ErrnoException)?.code === 'ENOENT') {
          this.ensuredDirs.delete(hostId);
          await this.ensureHostDir(hostId);
          await appendFile(rawPath, line, 'utf8');
        } else {
          throw error;
        }
      }
      this.latest.set(hostId, sample);
      const buf = this.rawCache.get(hostId) ?? [];
      buf.push(sample);
      const cut = sample.t - RAW_KEEP_MS;
      this.rawCache.set(hostId, buf.filter((s) => s.t >= cut));
    });
    const now = Date.now();
    const prevCompact = this.lastCompactAt.get(hostId) ?? 0;
    if (now - prevCompact > COMPACT_EVERY_MS) {
      this.lastCompactAt.set(hostId, now);
      void this.compact(hostId).catch(() => { /* 下轮再压 */ });
    }
  }

  /**
   * 取窗口内样本:短窗走 raw,长窗合并 rollup 层。
   * 返回的样本已按 t 升序,可能含各层粒度混杂——调用方再 rollup。
   */
  async query(hostId: string, from: number, to: number): Promise<MetricSample[]> {
    const span = to - from;
    if (span <= RAW_KEEP_MS) {
      const cached = this.rawCache.get(hostId);
      if (cached !== undefined) return cached.filter((s) => s.t >= from && s.t <= to);
      const raw = await readJsonl(layerFile(this.rootDir, hostId, 'raw'));
      return raw.filter((s) => s.t >= from && s.t <= to);
    }
    const layers: Layer[] = span <= M1_KEEP_MS
      ? ['raw', 'm1']
      : span <= M15_KEEP_MS
        ? ['m1', 'm15']
        : ['m1', 'm15', 'h1'];
    const merged: MetricSample[] = [];
    const seen = new Set<number>();
    for (const layer of layers) {
      const rows = layer === 'raw'
        ? (this.rawCache.get(hostId) ?? await readJsonl(layerFile(this.rootDir, hostId, 'raw')))
        : await this.readRollupLayer(hostId, layer);
      for (const s of rows) {
        if (s.t < from || s.t > to) continue;
        if (seen.has(s.t)) continue;
        seen.add(s.t);
        merged.push(s);
      }
    }
    merged.sort((a, b) => a.t - b.t);
    return merged;
  }

  /** 批量写入(sar 回填用):单次 append,锁内执行。 */
  async appendMany(hostId: string, samples: MetricSample[]): Promise<void> {
    if (samples.length === 0 || this.removed.has(hostId)) return;
    await this.withLock(hostId, async () => {
      if (this.removed.has(hostId)) return;
      await this.ensureHostDir(hostId);
      const body = samples.map((s) => JSON.stringify(s)).join('\n');
      await appendFile(layerFile(this.rootDir, hostId, 'raw'), `${body}\n`, 'utf8');
      let newest = this.latest.get(hostId);
      for (const s of samples) {
        if (newest === undefined || s.t > newest.t) newest = s;
      }
      if (newest !== undefined) this.latest.set(hostId, newest);
      const cut = Date.now() - RAW_KEEP_MS;
      const merged = [...(this.rawCache.get(hostId) ?? []), ...samples]
        .filter((s) => s.t >= cut)
        .sort((a, b) => a.t - b.t);
      this.rawCache.set(hostId, merged);
    });
  }

  /** 本地最早的样本时刻(跨 rollup 层);完全没有数据返回 undefined。 */
  async oldestT(hostId: string): Promise<number | undefined> {
    for (const layer of ['h1', 'm15', 'm1'] as const) {
      const rows = await this.readRollupLayer(hostId, layer);
      if (rows.length > 0) return rows[0].t;
    }
    const raw = this.rawCache.get(hostId) ?? await readJsonl(layerFile(this.rootDir, hostId, 'raw'));
    if (raw.length > 0) return raw[0].t;
    return undefined;
  }

  async removeHost(hostId: string): Promise<void> {
    this.latest.delete(hostId);
    this.rawCache.delete(hostId);
    this.netMonth.delete(hostId);
    this.dirtyNetMonth.delete(hostId);
    this.lastNetFlushAt.delete(hostId);
    this.lastCompactAt.delete(hostId);
    this.ensuredDirs.delete(hostId);
    this.layerCache.delete(layerCacheKey(hostId, 'm1'));
    this.layerCache.delete(layerCacheKey(hostId, 'm15'));
    this.layerCache.delete(layerCacheKey(hostId, 'h1'));
    this.removed.add(hostId);
    // 等在途写完成再删,避免目录被并发写复活
    await this.withLock(hostId, () =>
      rm(join(this.rootDir, hostId), { recursive: true, force: true, maxRetries: 3 }));
  }

  /** 把 raw 压进 m1/m15/h1 并裁剪过期行。公开给单测。 */
  async compact(hostId: string): Promise<void> {
    if (this.removed.has(hostId)) return;
    await this.withLock(hostId, () => this.doCompact(hostId));
  }

  private async doCompact(hostId: string): Promise<void> {
    if (this.removed.has(hostId)) return;
    const now = Date.now();
    const raw = await readJsonl(layerFile(this.rootDir, hostId, 'raw'));
    const rawKeep = raw.filter((s) => s.t >= now - RAW_KEEP_MS);
    await this.writeLayer(hostId, 'raw', rawKeep);
    // 锁内无并发 append,缓存直接对齐本次读数;已删除主机不回写。
    if (!this.removed.has(hostId)) this.rawCache.set(hostId, rawKeep);

    const m1 = await this.mergeLayer(hostId, 'm1', raw, now - M1_KEEP_MS, now, BUCKET_MS['1m']);
    const m15 = await this.mergeLayer(hostId, 'm15', m1, now - M15_KEEP_MS, now, BUCKET_MS['15m']);
    await this.mergeLayer(hostId, 'h1', m15, now - H1_KEEP_MS, now, BUCKET_MS['1h']);
  }

  private async mergeLayer(
    hostId: string,
    layer: RollupLayer,
    source: MetricSample[],
    keepFrom: number,
    now: number,
    bucketMs: number,
  ): Promise<MetricSample[]> {
    const existing = await this.readRollupLayer(hostId, layer);
    const rolled = rollup(source, keepFrom, now, bucketMs).map(pointToSample);
    const byT = new Map<number, MetricSample>();
    for (const s of existing) {
      if (s.t >= keepFrom) byT.set(s.t, s);
    }
    for (const s of rolled) byT.set(s.t, s);
    const next = [...byT.values()].sort((a, b) => a.t - b.t);
    await this.writeLayer(hostId, layer, next);
    return next;
  }

  private async writeLayer(hostId: string, layer: Layer, rows: MetricSample[]): Promise<void> {
    if (this.removed.has(hostId)) return;
    await this.ensureHostDir(hostId);
    const file = layerFile(this.rootDir, hostId, layer);
    const body = rows.map((s) => JSON.stringify(s)).join('\n');
    await atomicWrite(file, body.length === 0 ? '' : `${body}\n`);
    if (layer !== 'raw') {
      const key = layerCacheKey(hostId, layer);
      try {
        const st = await stat(file);
        this.layerCache.set(key, { mtimeMs: st.mtimeMs, size: st.size, rows });
      } catch {
        this.layerCache.delete(key);
      }
    }
  }

  private async newestFromLayers(hostId: string): Promise<MetricSample | undefined> {
    const raw = await readJsonl(layerFile(this.rootDir, hostId, 'raw'));
    if (raw.length > 0) return raw[raw.length - 1];
    for (const layer of ['m1', 'm15', 'h1'] as const) {
      const rows = await this.readRollupLayer(hostId, layer);
      if (rows.length > 0) return rows[rows.length - 1];
    }
    return undefined;
  }
}
