/**
 * 主机侧常驻采集:按 collectIntervalSec tick,复用 HostPool,并发 4。
 * - 零 sleep 差分探针(FAST_PROBE_SCRIPT),首采或间隔 >60s 回退 PROBE_SCRIPT
 * - 缓存每主机 probeMode('posix' | 'windows'),Windows 主机不再重复尝试失败的 /bin/sh
 * - 连续离线指数退避(10s -> 30s -> 60s -> 120s),tick(true) 或恢复在线立即重置
 * - 单机完成即增量发布 snapshots,不等批次最慢主机
 * - 与前端是否打开面板无关;面板「刷新」读 latest 快照,可选 force 打一轮。
 */

import { accumulateNetMonth } from '../metrics.ts';
import type { HostStatus, MetricSample } from '../types.ts';
import type { AlertTracker } from './alerts.ts';
import type { HostPool } from './pool.ts';
import {
  FAST_PROBE_SCRIPT,
  PROBE_SCRIPT,
  WINDOWS_PROBE_COMMAND,
  diffCpuPercent,
  hasUsefulMetrics,
  parseProbeOutput,
  type CpuCounters,
} from './probe.ts';
import type { HostStore } from './store.ts';
import type { MetricStore } from './metric-store.ts';

const PROBE_TIMEOUT_MS = 20_000;
const PROBE_CONCURRENCY = 4;
/** 完整系统信息(OS/uptime/核数)刷新间隔,趋势点只用 fast 字段。 */
const FULL_META_MS = 10 * 60_000;
/** 超过此间隔回退 1s 双快照 PROBE_SCRIPT 以保证 CPU 差分精度。 */
const FAST_PROBE_MAX_GAP_MS = 60_000;
/** 连续离线退避阶梯:10s -> 30s -> 60s -> 120s。 */
export const OFFLINE_BACKOFF_MS = [10_000, 30_000, 60_000, 120_000] as const;

interface PrevProbeCounters {
  t: number;
  cpu?: CpuCounters;
  netRx?: number;
  netTx?: number;
}

interface OfflineBackoff {
  failures: number;
  nextProbeAt: number;
}

export class MetricRecorder {
  private timer: ReturnType<typeof setInterval> | undefined;
  private ticking: number | undefined;
  private generation = 0;
  // Preserve manual tick() before start(); only an explicit stop disables it.
  private stopped = false;
  private lastFullAt = new Map<string, number>();
  private meta = new Map<string, Pick<HostStatus, 'osName' | 'uptimeText' | 'cores' | 'kernelOrUptime'>>();
  private snapshots = new Map<string, HostStatus>();
  private prevCounters = new Map<string, PrevProbeCounters>();
  private probeModes = new Map<string, 'posix' | 'windows'>();
  private backoff = new Map<string, OfflineBackoff>();

  constructor(
    private readonly hosts: HostStore,
    private readonly ssh: HostPool,
    private readonly metrics: MetricStore,
    private readonly alerts?: AlertTracker,
  ) {}

  start(): void {
    this.stop();
    this.stopped = false;
    const tick = (): void => { void this.tick(false); };
    tick();
    this.arm();
  }

  stop(): void {
    this.stopped = true;
    this.generation += 1;
    if (this.timer !== undefined) {
      clearInterval(this.timer);
      this.timer = undefined;
    }
  }

  /** 采集周期被设置页改掉后重武装。 */
  arm(): void {
    if (this.stopped) return;
    if (this.timer !== undefined) {
      clearInterval(this.timer);
      this.timer = undefined;
    }
    const sec = this.metrics.getSettings().collectIntervalSec;
    this.timer = setInterval(() => { void this.tick(false); }, sec * 1000);
  }

  latestStatuses(): HostStatus[] {
    return this.hosts.list().map((h) => this.snapshots.get(h.id) ?? { id: h.id, state: 'unknown' });
  }

  latestOf(id: string): HostStatus {
    return this.snapshots.get(id) ?? { id, state: 'unknown' };
  }

  forget(id: string): void {
    this.snapshots.delete(id);
    this.meta.delete(id);
    this.lastFullAt.delete(id);
    this.prevCounters.delete(id);
    this.probeModes.delete(id);
    this.backoff.delete(id);
    this.alerts?.forget(id);
  }

  private isCurrent(generation: number): boolean {
    return !this.stopped && generation === this.generation;
  }

  /** force=true 忽略 recording 开关并清空离线退避,给工具栏「刷新」用。 */
  async tick(force: boolean): Promise<HostStatus[]> {
    const generation = this.generation;
    if (this.stopped || this.ticking === generation) return this.latestStatuses();
    const settings = this.metrics.getSettings();
    if (!force && !settings.recording) return this.latestStatuses();
    if (force) this.backoff.clear();
    this.ticking = generation;
    try {
      const paused = new Set(settings.pausedHostIds);
      const hosts = [...this.hosts.list()];
      const results = new Map<string, HostStatus>();
      for (const h of hosts) {
        results.set(h.id, this.snapshots.get(h.id) ?? { id: h.id, state: 'probing', probedAt: new Date().toISOString() });
      }
      let cursor = 0;
      const worker = async (): Promise<void> => {
        while (this.isCurrent(generation) && cursor < hosts.length) {
          const host = hosts[cursor++];
          if (!force && paused.has(host.id)) {
            const prev = this.snapshots.get(host.id);
            results.set(host.id, prev ?? { id: host.id, state: 'unknown' as const });
            continue;
          }
          if (!force) {
            const bo = this.backoff.get(host.id);
            if (bo !== undefined && Date.now() < bo.nextProbeAt) {
              const prev = this.snapshots.get(host.id);
              results.set(host.id, prev ?? { id: host.id, state: 'offline' as const });
              continue;
            }
          }
          const status = await this.probeOne(host.id, generation);
          if (!this.isCurrent(generation)) return;
          if (status !== undefined) {
            results.set(host.id, status);
            // 单机完成即增量发布,不等整批最慢主机
            this.snapshots.set(host.id, status);
            this.alerts?.evaluate(host.id, host.name ?? host.id, status);
          }
        }
      };
      await Promise.all(Array.from({ length: Math.min(PROBE_CONCURRENCY, Math.max(1, hosts.length)) }, worker));
      if (!this.isCurrent(generation)) return this.latestStatuses();
      return hosts.map((h) => results.get(h.id) ?? { id: h.id, state: 'unknown' as const });
    } finally {
      if (this.ticking === generation) this.ticking = undefined;
    }
  }

  private async probeOne(id: string, generation: number): Promise<HostStatus | undefined> {
    const now = Date.now();
    const base: HostStatus = { id, state: 'probing', probedAt: new Date().toISOString(), ...this.meta.get(id) };
    try {
      await this.ssh.connect(id);
      if (!this.isCurrent(generation)) return;

      const cachedMode = this.probeModes.get(id);
      const prev = this.prevCounters.get(id);
      const canFast = cachedMode === 'posix'
        && prev?.cpu !== undefined
        && now >= prev.t
        && (now - prev.t) <= FAST_PROBE_MAX_GAP_MS;

      const started = Date.now();
      let parsed: ReturnType<typeof parseProbeOutput>;
      let detectedMode: 'posix' | 'windows' | undefined;

      if (cachedMode === 'windows') {
        const win = await this.ssh.exec(id, WINDOWS_PROBE_COMMAND, PROBE_TIMEOUT_MS);
        if (!this.isCurrent(generation)) return;
        parsed = parseProbeOutput(win.stdout);
        if (hasUsefulMetrics(parsed)) {
          detectedMode = 'windows';
        } else {
          // 缓存失效:重新探测 POSIX
          const posix = await this.ssh.execSh(id, PROBE_SCRIPT, PROBE_TIMEOUT_MS);
          if (!this.isCurrent(generation)) return;
          const posixParsed = parseProbeOutput(posix.stdout);
          if (hasUsefulMetrics(posixParsed)) {
            parsed = posixParsed;
            detectedMode = 'posix';
          }
        }
      } else {
        const script = canFast ? FAST_PROBE_SCRIPT : PROBE_SCRIPT;
        const posix = await this.ssh.execSh(id, script, PROBE_TIMEOUT_MS);
        if (!this.isCurrent(generation)) return;
        parsed = parseProbeOutput(posix.stdout);
        if (hasUsefulMetrics(parsed)) {
          detectedMode = 'posix';
        } else {
          const win = await this.ssh.exec(id, WINDOWS_PROBE_COMMAND, PROBE_TIMEOUT_MS);
          if (!this.isCurrent(generation)) return;
          const winParsed = parseProbeOutput(win.stdout);
          if (hasUsefulMetrics(winParsed)) {
            parsed = winParsed;
            detectedMode = 'windows';
          }
        }
      }

      const finishedAt = Date.now();
      const latencyMs = finishedAt - started;

      let cpuPercent = parsed.cpuPercent;
      if (cpuPercent === undefined && parsed.rawCpu !== undefined && prev?.cpu !== undefined) {
        cpuPercent = diffCpuPercent(prev.cpu, parsed.rawCpu);
      }

      const prevNet = this.metrics.getNetMonth(id);
      const month = await this.metrics.applyNetSample(id, now, parsed.netRxBytes, parsed.netTxBytes).catch(() =>
        accumulateNetMonth(prevNet, now, parsed.netRxBytes, parsed.netTxBytes));
      if (!this.isCurrent(generation)) return;

      let netRxBps = parsed.netRxBps;
      let netTxBps = parsed.netTxBps;
      const hasPrevCounter = prev !== undefined && (prev.netRx !== undefined || prev.netTx !== undefined);
      const prevRx = hasPrevCounter ? prev.netRx : prevNet?.lastRx;
      const prevTx = hasPrevCounter ? prev.netTx : prevNet?.lastTx;
      const prevT = hasPrevCounter ? prev.t : prevNet?.lastT;
      const dtSec = prevT !== undefined ? (finishedAt - prevT) / 1000 : 0;
      if (netRxBps === undefined && parsed.netRxBytes !== undefined && prevRx !== undefined && dtSec > 0 && parsed.netRxBytes >= prevRx) {
        netRxBps = Math.round((parsed.netRxBytes - prevRx) / dtSec);
      }
      if (netTxBps === undefined && parsed.netTxBytes !== undefined && prevTx !== undefined && dtSec > 0 && parsed.netTxBytes >= prevTx) {
        netTxBps = Math.round((parsed.netTxBytes - prevTx) / dtSec);
      }

      const prevMeta = this.meta.get(id);
      const needFull = (this.lastFullAt.get(id) ?? 0) + FULL_META_MS < now;
      const nextMeta = {
        osName: parsed.osName ?? prevMeta?.osName,
        uptimeText: parsed.uptimeText ?? prevMeta?.uptimeText,
        cores: parsed.cores ?? prevMeta?.cores,
        kernelOrUptime: prevMeta?.kernelOrUptime,
      };

      const sample: MetricSample = {
        t: now,
        cpu: cpuPercent,
        mem: parsed.memPercent,
        disk: parsed.diskPercent,
        latencyMs,
        online: true,
      };
      if (netRxBps !== undefined) sample.netRxBps = netRxBps;
      if (netTxBps !== undefined) sample.netTxBps = netTxBps;

      await this.metrics.append(id, sample);
      if (!this.isCurrent(generation)) return;

      // 仅在 generation 仍有效时提交内存状态缓存
      if (detectedMode !== undefined) this.probeModes.set(id, detectedMode);
      else this.probeModes.delete(id);
      this.backoff.delete(id);
      if (needFull && !canFast) this.lastFullAt.set(id, now);
      if (parsed.osName !== undefined || parsed.uptimeText !== undefined || parsed.cores !== undefined) {
        this.meta.set(id, nextMeta);
      }
      this.prevCounters.set(id, {
        t: finishedAt,
        cpu: parsed.rawCpu ?? (detectedMode === 'posix' ? prev?.cpu : undefined),
        netRx: parsed.netRxBytes,
        netTx: parsed.netTxBytes,
      });

      const status: HostStatus = {
        ...base,
        ...this.meta.get(id),
        cpuPercent,
        memPercent: parsed.memPercent,
        memUsedBytes: parsed.memUsedBytes,
        memTotalBytes: parsed.memTotalBytes,
        diskPercent: parsed.diskPercent,
        diskUsedBytes: parsed.diskUsedBytes,
        diskTotalBytes: parsed.diskTotalBytes,
        probeMode: detectedMode,
        netRxBps,
        netTxBps,
        monthRxBytes: month.rxBytes,
        monthTxBytes: month.txBytes,
        monthKey: month.ym,
        state: 'online',
        latencyMs,
        probedAt: new Date().toISOString(),
      };
      return status;
    } catch (error) {
      if (!this.isCurrent(generation)) return;
      const month = this.metrics.getNetMonth(id);
      const status: HostStatus = {
        ...base,
        state: 'offline',
        error: error instanceof Error ? error.message : String(error),
        probedAt: new Date().toISOString(),
        monthRxBytes: month?.rxBytes,
        monthTxBytes: month?.txBytes,
        monthKey: month?.ym,
      };
      await this.metrics.append(id, { t: now, online: false }).catch(() => { /* 离线也尽量记 */ });
      if (!this.isCurrent(generation)) return;
      // 探测出错时清除 mode/差分缓存,并推进离线指数退避
      this.probeModes.delete(id);
      this.prevCounters.delete(id);
      const failures = (this.backoff.get(id)?.failures ?? 0) + 1;
      const delayMs = OFFLINE_BACKOFF_MS[Math.min(failures - 1, OFFLINE_BACKOFF_MS.length - 1)]!;
      this.backoff.set(id, { failures, nextProbeAt: Date.now() + delayMs });
      return status;
    }
  }
}
