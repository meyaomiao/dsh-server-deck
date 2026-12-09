/**
 * 去抖离线与阈值告警引擎:
 * - 配置持久化于 `<metricsDir>/alerts-config.json`
 * - 连续离线 N 次发 `offline`,恢复在线发 `recovered`
 * - CPU 连续超阈值 N 次发 `high_cpu`;内存/磁盘超阈值发 `high_mem`/`high_disk`
 * - 内存环形保留最近 100 条告警事件(按时间倒序,最新在前)
 */

import { mkdir, readFile, rename, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import type { AlertConfig, AlertEvent, AlertEventKind, HostStatus } from '../types.ts';
import { defaultMetricsDir } from './metric-store.ts';

const MAX_ALERT_EVENTS = 100;

export const DEFAULT_ALERT_CONFIG: AlertConfig = {
  enabled: true,
  offlineConsecutive: 2,
  cpuThreshold: 90,
  cpuConsecutive: 3,
  memThreshold: 90,
  diskThreshold: 85,
};

function clampInt(raw: unknown, fallback: number, min: number, max: number): number {
  const n = Number(raw);
  if (!Number.isFinite(n)) return fallback;
  return Math.max(min, Math.min(max, Math.round(n)));
}

function clampPct(raw: unknown, fallback: number): number {
  const n = Number(raw);
  if (!Number.isFinite(n)) return fallback;
  return Math.max(1, Math.min(100, Math.round(n * 10) / 10));
}

export function normalizeAlertConfig(raw: unknown, base: AlertConfig = DEFAULT_ALERT_CONFIG): AlertConfig {
  const o = raw !== null && typeof raw === 'object' && !Array.isArray(raw)
    ? (raw as Record<string, unknown>)
    : {};
  return {
    enabled: typeof o.enabled === 'boolean' ? o.enabled : base.enabled,
    offlineConsecutive: o.offlineConsecutive !== undefined
      ? clampInt(o.offlineConsecutive, base.offlineConsecutive, 1, 20)
      : base.offlineConsecutive,
    cpuThreshold: o.cpuThreshold !== undefined
      ? clampPct(o.cpuThreshold, base.cpuThreshold)
      : base.cpuThreshold,
    cpuConsecutive: o.cpuConsecutive !== undefined
      ? clampInt(o.cpuConsecutive, base.cpuConsecutive, 1, 20)
      : base.cpuConsecutive,
    memThreshold: o.memThreshold !== undefined
      ? clampPct(o.memThreshold, base.memThreshold)
      : base.memThreshold,
    diskThreshold: o.diskThreshold !== undefined
      ? clampPct(o.diskThreshold, base.diskThreshold)
      : base.diskThreshold,
  };
}

interface HostAlertState {
  offlineStreak: number;
  offlineAlerted: boolean;
  highCpuStreak: number;
  highCpuAlerted: boolean;
  highMemAlerted: boolean;
  highDiskAlerted: boolean;
}

function emptyState(): HostAlertState {
  return {
    offlineStreak: 0,
    offlineAlerted: false,
    highCpuStreak: 0,
    highCpuAlerted: false,
    highMemAlerted: false,
    highDiskAlerted: false,
  };
}

async function atomicWrite(path: string, data: string): Promise<void> {
  const tmp = `${path}.${process.pid}.tmp`;
  await writeFile(tmp, data, 'utf8');
  await rename(tmp, path);
}

export class AlertTracker {
  private config: AlertConfig = { ...DEFAULT_ALERT_CONFIG };
  private configModified = false;
  private states = new Map<string, HostAlertState>();
  private events: AlertEvent[] = [];
  private seq = 0;
  private readonly configFile: string;

  constructor(private readonly directory: string = defaultMetricsDir()) {
    this.configFile = join(directory, 'alerts-config.json');
  }

  async load(): Promise<void> {
    try {
      const raw = JSON.parse(await readFile(this.configFile, 'utf8')) as unknown;
      if (!this.configModified) {
        this.config = normalizeAlertConfig(raw, DEFAULT_ALERT_CONFIG);
      }
    } catch {
      // 无配置文件或损毁:使用默认阈值
    }
  }

  getConfig(): AlertConfig {
    return { ...this.config };
  }

  async updateConfig(patch: Partial<AlertConfig>): Promise<AlertConfig> {
    this.configModified = true;
    this.config = normalizeAlertConfig(patch, this.config);
    await mkdir(this.directory, { recursive: true });
    await atomicWrite(this.configFile, `${JSON.stringify(this.config, null, 2)}\n`);
    return this.getConfig();
  }

  /** 返回近期告警列表(最新在前);可选按 hostId 过滤。 */
  getAlerts(hostId?: string): AlertEvent[] {
    if (hostId !== undefined && hostId.length > 0) {
      return this.events.filter((e) => e.hostId === hostId);
    }
    return [...this.events];
  }

  forget(hostId: string): void {
    this.states.delete(hostId);
    this.events = this.events.filter((e) => e.hostId !== hostId);
  }

  /** 评估单次探测快照并按去抖规则产出告警事件。 */
  evaluate(hostId: string, hostName: string, status: HostStatus, now = Date.now()): AlertEvent[] {
    if (!this.config.enabled) return [];
    if (status.state !== 'online' && status.state !== 'offline') return [];

    let st = this.states.get(hostId);
    if (st === undefined) {
      st = emptyState();
      this.states.set(hostId, st);
    }
    const emitted: AlertEvent[] = [];
    const push = (kind: AlertEventKind, message: string, value?: number): void => {
      this.seq += 1;
      const ev: AlertEvent = {
        id: `alt_${now.toString(36)}_${String(this.seq)}`,
        kind,
        hostId,
        hostName,
        message,
        ...(value !== undefined ? { value } : {}),
        timestamp: now,
      };
      this.events.unshift(ev);
      if (this.events.length > MAX_ALERT_EVENTS) {
        this.events.length = MAX_ALERT_EVENTS;
      }
      emitted.push(ev);
    };

    if (status.state === 'offline') {
      st.offlineStreak += 1;
      st.highCpuStreak = 0;
      st.highCpuAlerted = false;
      st.highMemAlerted = false;
      st.highDiskAlerted = false;
      if (!st.offlineAlerted && st.offlineStreak >= this.config.offlineConsecutive) {
        st.offlineAlerted = true;
        push('offline', `${hostName} 连续 ${st.offlineStreak} 次探测离线`, st.offlineStreak);
      }
      return emitted;
    }

    // status.state === 'online'
    if (st.offlineAlerted) {
      push('recovered', `${hostName} 已恢复在线`);
    }
    st.offlineStreak = 0;
    st.offlineAlerted = false;

    if (status.cpuPercent !== undefined) {
      if (status.cpuPercent >= this.config.cpuThreshold) {
        st.highCpuStreak += 1;
        if (!st.highCpuAlerted && st.highCpuStreak >= this.config.cpuConsecutive) {
          st.highCpuAlerted = true;
          push('high_cpu', `${hostName} CPU 持续过高 (${status.cpuPercent}%)`, status.cpuPercent);
        }
      } else {
        st.highCpuStreak = 0;
        st.highCpuAlerted = false;
      }
    }

    if (status.memPercent !== undefined) {
      if (status.memPercent >= this.config.memThreshold) {
        if (!st.highMemAlerted) {
          st.highMemAlerted = true;
          push('high_mem', `${hostName} 内存使用率过高 (${status.memPercent}%)`, status.memPercent);
        }
      } else {
        st.highMemAlerted = false;
      }
    }

    if (status.diskPercent !== undefined) {
      if (status.diskPercent >= this.config.diskThreshold) {
        if (!st.highDiskAlerted) {
          st.highDiskAlerted = true;
          push('high_disk', `${hostName} 磁盘使用率过高 (${status.diskPercent}%)`, status.diskPercent);
        }
      } else {
        st.highDiskAlerted = false;
      }
    }

    return emitted;
  }
}
