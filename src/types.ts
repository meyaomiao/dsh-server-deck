/**
 * server-deck 共享类型(host / client 两半都用)。
 */

/** 认证方式。 */
export type AuthKind = 'password' | 'key' | 'agent';

/** 台账中的一台服务器(公开字段;密码/口令绝不在此结构中落盘或回传)。 */
export interface HostEntry {
  id: string;
  /** 展示名,如「生产网关」。 */
  name: string;
  host: string;
  port: number;
  username: string;
  auth: AuthKind;
  /** auth='key' 时的私钥路径(只存路径引用,不存私钥内容)。 */
  keyPath?: string;
  /** 跳板机:同台账中另一台主机的 id。 */
  jumpHostId?: string;
  tags?: string[];
  notes?: string;
  createdAt: string;
}

/** 客户端提交的主机表单(可含秘密字段,服务端剥离后写入 secrets 文件)。 */
export interface HostInput {
  name?: unknown;
  host?: unknown;
  port?: unknown;
  username?: unknown;
  auth?: unknown;
  keyPath?: unknown;
  jumpHostId?: unknown;
  tags?: unknown;
  notes?: unknown;
  password?: unknown;
  passphrase?: unknown;
}

/** SSH 配置导入预览只包含公开的连接元数据，不传秘密或私钥内容。 */
export interface ImportCandidate {
  id: string;
  name: string;
  aliases: string[];
  host: string;
  username: string;
  port: number;
  proxyJump?: string;
  action: 'create' | 'update' | 'skip' | 'invalid';
  reason: string;
  /** 必需跳板的候选 ID；确认时服务端再次计算闭包。 */
  dependencies: string[];
}

export interface ImportPreview {
  fingerprint: string;
  candidates: ImportCandidate[];
  warnings: string[];
}

export interface ImportConfirmation {
  fingerprint: string;
  selectedIds: string[];
}

export interface ImportResult {
  createdCount: number;
  updatedCount: number;
  skippedCount: number;
  includedDependencies: number;
  /** 失败前已完成的操作也明确显示，避免把部分结果误报为成功。 */
  error?: string;
}

/** 一台服务器的实时状态快照。 */
export interface HostStatus {
  id: string;
  state: 'unknown' | 'probing' | 'online' | 'offline';
  latencyMs?: number;
  error?: string;
  osName?: string;
  kernelOrUptime?: string;
  uptimeText?: string;
  cores?: number;
  cpuPercent?: number;
  memPercent?: number;
  memUsedBytes?: number;
  memTotalBytes?: number;
  diskPercent?: number;
  diskUsedBytes?: number;
  diskTotalBytes?: number;
  /** 缓存的探测模式(减少 Windows 主机重复探测失败)。 */
  probeMode?: 'posix' | 'windows';
  /** 实时接收速率(字节/秒)。 */
  netRxBps?: number;
  /** 实时发送速率(字节/秒)。 */
  netTxBps?: number;
  /** 本机日历月累计接收字节。 */
  monthRxBytes?: number;
  /** 本机日历月累计发送字节。 */
  monthTxBytes?: number;
  /** 月键,本地时区 YYYY-MM。 */
  monthKey?: string;
  probedAt?: string;
}

/** 主机侧当月流量累加器(落盘 net-month.json)。 */
export interface NetMonthState {
  ym: string;
  rxBytes: number;
  txBytes: number;
  lastRx?: number;
  lastTx?: number;
  lastT?: number;
}

/** 趋势时间窗口。1h/24h 为滚动窗口;7d/30d 按本地自然日对齐。 */
export type MetricRangeKind = '1h' | '24h' | '7d' | '30d' | 'custom';

/** 趋势展示粒度。10s 配合 10s 探针,受单次查询 1200 点上限约束。 */
export type MetricBucket = '10s' | '30s' | '1m' | '5m' | '15m' | '1h';

/** 一次采集样本(落盘 JSONL 一行)。 */
export interface MetricSample {
  t: number;
  cpu?: number;
  mem?: number;
  disk?: number;
  netRxBps?: number;
  netTxBps?: number;
  latencyMs?: number;
  online: boolean;
}

/** 对齐到 bucket 后的一个点;空桶不出现,图上断开。 */
export interface MetricPoint {
  t: number;
  cpu?: number;
  mem?: number;
  disk?: number;
  netRxBps?: number;
  netTxBps?: number;
  latencyMs?: number;
  online: boolean;
}

/** 某一指标在窗口内的摘要(仅统计 online 且该字段有值的样本)。 */
export interface MetricFieldSummary {
  latest?: number;
  avg?: number;
  max?: number;
  min?: number;
  samples: number;
}

/** 一台主机在某窗口内的序列。 */
export interface HostMetricSeries {
  hostId: string;
  from: number;
  to: number;
  bucket: MetricBucket;
  bucketUsed: MetricBucket;
  points: MetricPoint[];
  cpu: MetricFieldSummary;
  mem: MetricFieldSummary;
  disk: MetricFieldSummary;
  netRx?: MetricFieldSummary;
  netTx?: MetricFieldSummary;
}

/** 告警事件类型。 */
export type AlertEventKind = 'offline' | 'recovered' | 'high_cpu' | 'high_mem' | 'high_disk';

/** 告警配置(持久化于 alerts-config.json)。 */
export interface AlertConfig {
  enabled: boolean;
  /** 连续离线多少次触发 offline 告警(默认 2)。 */
  offlineConsecutive: number;
  /** CPU 告警阈值百分比(默认 90)。 */
  cpuThreshold: number;
  /** CPU 连续超阈值多少次触发 high_cpu(默认 3)。 */
  cpuConsecutive: number;
  /** 内存告警阈值百分比(默认 90)。 */
  memThreshold: number;
  /** 磁盘告警阈值百分比(默认 85)。 */
  diskThreshold: number;
}

/** 告警事件条目。 */
export interface AlertEvent {
  id: string;
  kind: AlertEventKind;
  hostId: string;
  hostName: string;
  message: string;
  value?: number;
  timestamp: number;
}

/** 采集设置(主机侧常驻)。 */
export interface MetricsSettings {
  /** 默认 10(10s 探针);可选 10/30/60/300。 */
  collectIntervalSec: 10 | 30 | 60 | 300;
  recording: boolean;
  pausedHostIds: string[];
}

export type {
  SftpEntryKind,
  SftpEntry,
  SftpListResponse,
  SftpReadResponse,
  SftpWriteRequest,
  SftpWriteResponse,
  SftpUploadRequest,
  SftpUploadResponse,
  TunnelState,
  TunnelInput,
  TunnelDefinition,
  TunnelStatus,
  InspectDisk,
  InspectProcess,
  InspectContainer,
  InspectFailedUnit,
  InspectPort,
  HostInspectReport,
  SnippetEntry,
  SnippetInput,
  BatchExecRequest,
  BatchExecResult,
} from './server/feature-types.ts';
