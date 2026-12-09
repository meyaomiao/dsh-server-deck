/**
 * Batch 3 扩展模块共享类型（SFTP 文件管理、SSH 本地端口转发、按需诊断检查、命令片段与批量执行）。
 * 仅包含纯类型声明，可被 host 与 browser client 安全引用。
 */

// ---------------------------------------------------------------------------
// SFTP File Manager
// ---------------------------------------------------------------------------

export type SftpEntryKind = 'file' | 'dir' | 'symlink' | 'other';

export interface SftpEntry {
  name: string;
  path: string;
  kind: SftpEntryKind;
  size: number;
  /** Unix epoch milliseconds. */
  mtime: number;
  mode: number;
  permissions: string;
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

export interface SftpWriteRequest {
  path: string;
  content: string;
}

export interface SftpWriteResponse {
  ok: true;
  path: string;
  size: number;
}

export interface SftpUploadRequest {
  path: string;
  filename: string;
  base64: string;
}

export interface SftpUploadResponse {
  ok: true;
  path: string;
  size: number;
}

// ---------------------------------------------------------------------------
// SSH Local Port Forwarding Tunnels
// ---------------------------------------------------------------------------

export type TunnelState = 'stopped' | 'running' | 'error';

export interface TunnelInput {
  hostId: string;
  name?: string;
  /** 仅允许回环地址 '127.0.0.1' 或 '::1'，默认 '127.0.0.1'。 */
  localHost?: string;
  /** 0（随机可用端口）或 1024-65535。 */
  localPort: number;
  remoteHost: string;
  remotePort: number;
}

export interface TunnelDefinition {
  id: string;
  hostId: string;
  name: string;
  localHost: '127.0.0.1' | '::1';
  localPort: number;
  remoteHost: string;
  remotePort: number;
  createdAt: string;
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
  state: TunnelState;
  activeConnections: number;
  error?: string;
  createdAt: string;
}

// ---------------------------------------------------------------------------
// On-Demand Host Diagnostic Inspector
// ---------------------------------------------------------------------------

export interface InspectDisk {
  mount: string;
  fs: string;
  totalBytes: number;
  usedBytes: number;
  availBytes: number;
  usePercent: number;
}

export interface InspectProcess {
  pid: number;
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
  port: number;
  process?: string;
}

export interface HostInspectReport {
  hostId: string;
  hostName: string;
  collectedAt: string;
  osName?: string;
  loadAvg?: [number, number, number];
  disks: InspectDisk[];
  topCpu: InspectProcess[];
  topMem: InspectProcess[];
  containers: InspectContainer[];
  failedUnits: InspectFailedUnit[];
  ports: InspectPort[];
  aiSummary: string;
}

// ---------------------------------------------------------------------------
// Snippets & Multi-Host Batch Execution
// ---------------------------------------------------------------------------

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
  name?: unknown;
  command?: unknown;
  description?: unknown;
  tags?: unknown;
  autoRun?: unknown;
}

export interface BatchExecRequest {
  hostIds: string[];
  command: string;
  timeoutMs?: number;
}

export interface BatchExecResult {
  hostId: string;
  name: string;
  ok: boolean;
  code?: number;
  stdout: string;
  stderr: string;
  truncated: boolean;
  timedOut: boolean;
  durationMs: number;
  error?: string;
}
