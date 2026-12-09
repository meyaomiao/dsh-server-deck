/**
 * 浏览器端 API 封装:/server-deck/api/*。
 */

import type {
  HostEntry,
  HostInput,
  HostMetricSeries,
  HostStatus,
  ImportConfirmation,
  ImportPreview,
  ImportResult,
  MetricBucket,
  MetricRangeKind,
  MetricsSettings,
} from '../types.ts';
import type {
  AlertConfig,
  AlertEvent,
  BatchExecResult,
  HostInspectReport,
  SftpEntry,
  SftpListResponse,
  SftpReadResponse,
  SftpWriteResponse,
  SnippetEntry,
  SnippetInput,
  TunnelInput,
  TunnelStatus,
} from './feature-types.ts';

async function jfetch<T>(path: string, init?: RequestInit): Promise<T> {
  const res = await fetch(`/server-deck/api${path}`, {
    headers: { 'content-type': 'application/json' },
    ...init,
  });
  let body: unknown = null;
  try {
    body = await res.json();
  } catch { /* 非 JSON */ }
  if (!res.ok) {
    const msg = (body as { error?: string })?.error ?? `HTTP ${res.status}`;
    throw new Error(msg);
  }
  return body as T;
}

export function listHosts(): Promise<{ hosts: HostEntry[] }> {
  return jfetch('/hosts');
}

export function createHost(input: HostInput): Promise<{ host: HostEntry }> {
  return jfetch('/hosts', { method: 'POST', body: JSON.stringify(input) });
}

export function updateHost(id: string, input: HostInput): Promise<{ host: HostEntry }> {
  return jfetch(`/hosts/${encodeURIComponent(id)}`, { method: 'PATCH', body: JSON.stringify(input) });
}

export function deleteHost(id: string): Promise<void> {
  return jfetch(`/hosts/${encodeURIComponent(id)}`, { method: 'DELETE' });
}

export function testHost(id: string): Promise<{ ok: boolean; latencyMs?: number; error?: string }> {
  return jfetch(`/hosts/${encodeURIComponent(id)}/test`, { method: 'POST', body: '{}' });
}

export type UnsavedHostTestInput = HostInput & { id?: string };

/** 保存前测试表单连接(编辑已有主机时可附带 id 复用已存秘密)。 */
export function testUnsavedHost(
  input: UnsavedHostTestInput,
): Promise<{ ok: boolean; latencyMs?: number; error?: string }> {
  return jfetch('/hosts/test-unsaved', { method: 'POST', body: JSON.stringify(input) });
}

/** 扫描 ~/.ssh 候选私钥路径(仅路径,不传内容)。 */
export function listSshKeys(): Promise<{ ok: true; keys: string[] }> {
  return jfetch('/ssh-keys');
}

/** 最新快照;force=true 让主机侧立即探测一轮(工具栏「刷新」)。 */
export function getStatuses(force = false): Promise<{ statuses: HostStatus[] }> {
  return jfetch(`/status${force ? '?force=1' : ''}`);
}

export function getAlerts(): Promise<{ ok: true; alerts: AlertEvent[]; config: AlertConfig }> {
  return jfetch('/alerts');
}

export function patchAlertConfig(patch: Partial<AlertConfig>): Promise<{ ok: true; config: AlertConfig }> {
  return jfetch('/alerts/config', { method: 'PATCH', body: JSON.stringify(patch) });
}

export interface MetricSeriesQuery {
  range: MetricRangeKind;
  bucket?: MetricBucket | 'auto';
  /** range='custom' 时必填(unix ms)。 */
  from?: number;
  to?: number;
}

export interface MetricSeriesResponse {
  ok: true;
  from: number;
  to: number;
  range: MetricRangeKind;
  bucket: MetricBucket | 'auto';
  bucketUsed: MetricBucket;
  allowedBuckets: MetricBucket[];
  series: HostMetricSeries[];
}

export function getMetricSeries(q: MetricSeriesQuery): Promise<MetricSeriesResponse> {
  const params = new URLSearchParams({ range: q.range, bucket: q.bucket ?? 'auto' });
  if (q.from !== undefined) params.set('from', String(q.from));
  if (q.to !== undefined) params.set('to', String(q.to));
  return jfetch(`/metrics?${params}`);
}

export function getMetricsSettings(): Promise<{ ok: true; settings: MetricsSettings }> {
  return jfetch('/metrics/settings');
}

export function patchMetricsSettings(patch: Partial<MetricsSettings>): Promise<{ ok: true; settings: MetricsSettings }> {
  return jfetch('/metrics/settings', { method: 'PATCH', body: JSON.stringify(patch) });
}

export function previewSshConfig(): Promise<ImportPreview> {
  return jfetch('/import-ssh-config', { method: 'POST', body: JSON.stringify({ action: 'preview' }) });
}

export function confirmSshImport(selection: ImportConfirmation): Promise<ImportResult> {
  return jfetch('/import-ssh-config', { method: 'POST', body: JSON.stringify({ action: 'confirm', ...selection }) });
}

// ---------- Batch 3: SFTP ----------

export function sftpList(hostId: string, path = ''): Promise<SftpListResponse> {
  const q = path.length > 0 ? `?path=${encodeURIComponent(path)}` : '';
  return jfetch(`/hosts/${encodeURIComponent(hostId)}/sftp/list${q}`);
}

export function sftpRead(hostId: string, path: string): Promise<SftpReadResponse> {
  return jfetch(`/hosts/${encodeURIComponent(hostId)}/sftp/read?path=${encodeURIComponent(path)}`);
}

export function sftpWrite(hostId: string, path: string, content: string): Promise<SftpWriteResponse> {
  return jfetch(`/hosts/${encodeURIComponent(hostId)}/sftp/write`, {
    method: 'PUT',
    body: JSON.stringify({ path, content }),
  });
}

export function sftpUpload(
  hostId: string,
  path: string,
  filename: string,
  base64: string,
): Promise<SftpWriteResponse> {
  return jfetch(`/hosts/${encodeURIComponent(hostId)}/sftp/upload`, {
    method: 'POST',
    body: JSON.stringify({ path, filename, base64 }),
  });
}

export function sftpDownloadUrl(hostId: string, path: string): string {
  return `/server-deck/api/hosts/${encodeURIComponent(hostId)}/sftp/download?path=${encodeURIComponent(path)}`;
}

export function sftpMkdir(hostId: string, path: string): Promise<{ ok: true; path: string }> {
  return jfetch(`/hosts/${encodeURIComponent(hostId)}/sftp/mkdir`, {
    method: 'POST',
    body: JSON.stringify({ path }),
  });
}

export function sftpRename(hostId: string, from: string, to: string): Promise<{ ok: true }> {
  return jfetch(`/hosts/${encodeURIComponent(hostId)}/sftp/rename`, {
    method: 'POST',
    body: JSON.stringify({ from, to }),
  });
}

export function sftpDelete(hostId: string, path: string): Promise<{ ok: true }> {
  return jfetch(`/hosts/${encodeURIComponent(hostId)}/sftp?path=${encodeURIComponent(path)}`, {
    method: 'DELETE',
  });
}

// ---------- Batch 3: Inspect ----------

export function inspectHost(hostId: string): Promise<{ ok: true; report: HostInspectReport }> {
  return jfetch(`/hosts/${encodeURIComponent(hostId)}/inspect`);
}

// ---------- Batch 3: Tunnels ----------

export function listTunnels(): Promise<{ ok: true; tunnels: TunnelStatus[] }> {
  return jfetch('/tunnels');
}

export function createTunnel(input: TunnelInput): Promise<{ ok: true; tunnel: TunnelStatus }> {
  return jfetch('/tunnels', { method: 'POST', body: JSON.stringify(input) });
}

export function startTunnel(tid: string): Promise<{ ok: true; tunnel: TunnelStatus }> {
  return jfetch(`/tunnels/${encodeURIComponent(tid)}/start`, { method: 'POST', body: '{}' });
}

export function stopTunnel(tid: string): Promise<{ ok: true; tunnel: TunnelStatus }> {
  return jfetch(`/tunnels/${encodeURIComponent(tid)}/stop`, { method: 'POST', body: '{}' });
}

export function deleteTunnel(tid: string): Promise<{ ok: true }> {
  return jfetch(`/tunnels/${encodeURIComponent(tid)}`, { method: 'DELETE' });
}

// ---------- Batch 3: Snippets & Batch Exec ----------

export function listSnippets(): Promise<{ ok: true; snippets: SnippetEntry[] }> {
  return jfetch('/snippets');
}

export function createSnippet(input: SnippetInput): Promise<{ ok: true; snippet: SnippetEntry }> {
  return jfetch('/snippets', { method: 'POST', body: JSON.stringify(input) });
}

export function updateSnippet(sid: string, patch: Partial<SnippetInput>): Promise<{ ok: true; snippet: SnippetEntry }> {
  return jfetch(`/snippets/${encodeURIComponent(sid)}`, { method: 'PATCH', body: JSON.stringify(patch) });
}

export function deleteSnippet(sid: string): Promise<{ ok: true }> {
  return jfetch(`/snippets/${encodeURIComponent(sid)}`, { method: 'DELETE' });
}

export function batchExecSnippets(payload: {
  hostIds: string[];
  command: string;
  timeoutMs?: number;
}): Promise<{ ok: true; results: BatchExecResult[] }> {
  return jfetch('/snippets/batch-exec', { method: 'POST', body: JSON.stringify(payload) });
}

/** PTY WebSocket 地址:优先使用宿主 transport,否则跟随页面基址。 */
export function ptyUrl(hostId: string, cols: number, rows: number): string {
  const q = new URLSearchParams({ host: hostId, cols: String(cols), rows: String(rows) });
  const globals = globalThis as { __DSH_TRANSPORT__?: { streamBaseUrl?: string } };
  const url = new URL(`server-deck/ws/pty?${q}`, globals.__DSH_TRANSPORT__?.streamBaseUrl ?? document.baseURI);
  url.protocol = url.protocol === 'https:' ? 'wss:' : 'ws:';
  return url.href;
}

export {
  type AlertConfig,
  type AlertEvent,
  type BatchExecResult,
  type HostEntry,
  type HostInput,
  type HostInspectReport,
  type HostStatus,
  type SftpEntry,
  type SnippetEntry,
  type SnippetInput,
  type TunnelInput,
  type TunnelStatus,
};
