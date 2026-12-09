/**
 * 客户端消费的扩展协议类型(与 perf-core / sftp-tunnel REST 契约严格对齐)。
 * 独立存放避免与服务端分支在 src/types.ts 产生合并冲突。
 */

export type AlertEventKind = 'offline' | 'recovered' | 'high_cpu' | 'high_mem' | 'high_disk';

export interface AlertConfig {
  enabled: boolean;
  offlineConsecutive: number;
  cpuThreshold: number;
  cpuConsecutive: number;
  memThreshold: number;
  diskThreshold: number;
}

export interface AlertEvent {
  id?: string;
  kind: AlertEventKind;
  hostId: string;
  hostName: string;
  message: string;
  value?: number;
  timestamp?: number;
  at?: number;
  t?: number;
}

export interface SftpEntry {
  name: string;
  path: string;
  kind: 'file' | 'dir' | 'symlink' | 'other';
  size: number;
  mtime: number;
  mode?: number;
  permissions?: string;
}

export interface SftpListResponse {
  ok: true;
  path: string;
  entries: SftpEntry[];
}

export interface SftpReadResponse {
  ok: true;
  path: string;
  size: number;
  content: string;
  truncated: boolean;
  binary: boolean;
}

export interface SftpWriteResponse {
  ok: true;
  path: string;
  size: number;
}

export interface InspectDisk {
  mount: string;
  fs: string;
  totalBytes: number;
  usedBytes: number;
  availBytes: number;
  usePercent: number;
}

export interface InspectProcess {
  pid: number | string;
  user: string;
  cpu: number;
  mem: number;
  command: string;
}

export interface InspectContainer {
  id: string;
  name: string;
  image: string;
  status: string;
  state: string;
}

export interface InspectFailedUnit {
  unit: string;
  load: string;
  active: string;
  sub: string;
  description: string;
}

export interface InspectPort {
  proto: string;
  address: string;
  port: number | string;
  process?: string;
}

export interface HostInspectReport {
  hostId?: string;
  hostName?: string;
  collectedAt?: string | number;
  osName?: string;
  kernel?: string;
  uptime?: string;
  loadAvg?: [number, number, number];
  disks: InspectDisk[];
  topCpu: InspectProcess[];
  topMem: InspectProcess[];
  containers: InspectContainer[];
  failedUnits: InspectFailedUnit[];
  ports: InspectPort[];
  aiSummary: string;
}

export interface TunnelInput {
  hostId: string;
  name?: string;
  localHost?: string;
  localPort: number;
  remoteHost: string;
  remotePort: number;
}

export interface TunnelStatus {
  id: string;
  hostId: string;
  name: string;
  localHost: string;
  localPort: number;
  boundPort?: number;
  remoteHost: string;
  remotePort: number;
  state: 'stopped' | 'running' | 'error';
  activeConnections: number;
  error?: string;
  createdAt?: string;
}

export interface SnippetEntry {
  id: string;
  name: string;
  command: string;
  description?: string;
  tags?: string[];
  autoRun?: boolean;
  builtin?: boolean;
}

export interface SnippetInput {
  name: string;
  command: string;
  description?: string;
  tags?: string[];
  autoRun?: boolean;
}

export interface BatchExecResult {
  hostId: string;
  name: string;
  ok: boolean;
  code?: number;
  stdout: string;
  stderr: string;
  truncated?: boolean;
  timedOut?: boolean;
  durationMs?: number;
  error?: string;
}
