/**
 * 纯前端数据辅助函数(主机过滤/排序/置顶、容量格式化、SFTP 路径处理、告警时间处理)。
 * 全部无副作用,便于单测直接覆盖。
 */

import type { AlertEvent, HostEntry, HostStatus, SftpEntry } from '../types.ts';
import type { HostSortMode } from './config.ts';

// ---------- 主机筛选 / 排序 / 置顶 ----------

export function collectAllTags(hosts: readonly HostEntry[]): string[] {
  const seen = new Set<string>();
  for (const h of hosts) {
    for (const tag of h.tags ?? []) {
      const trimmed = tag.trim();
      if (trimmed.length > 0) seen.add(trimmed);
    }
  }
  return [...seen].sort((a, b) => a.localeCompare(b, 'zh-Hans-CN'));
}

export function togglePinId(pinned: readonly string[], hostId: string): string[] {
  if (pinned.includes(hostId)) return pinned.filter((id) => id !== hostId);
  return [...pinned, hostId];
}

export function matchesHostFilter(host: HostEntry, query: string, activeTag: string | null): boolean {
  if (activeTag !== null && activeTag.length > 0) {
    const tags = host.tags ?? [];
    if (!tags.includes(activeTag)) return false;
  }
  const q = query.trim().toLowerCase();
  if (q.length === 0) return true;
  const fields = [
    host.name,
    host.host,
    host.username,
    host.notes ?? '',
    ...(host.tags ?? []),
  ];
  return fields.some((value) => value.toLowerCase().includes(q));
}

function offlineRank(status?: HostStatus): number {
  switch (status?.state) {
    case 'offline': return 0;
    case 'probing': return 1;
    case 'unknown':
    case undefined: return 2;
    case 'online': return 3;
  }
}

export function filterAndSortHosts(
  hosts: readonly HostEntry[],
  statuses: Readonly<Record<string, HostStatus | undefined>>,
  options: {
    query: string;
    tag: string | null;
    sort: HostSortMode;
    pinnedIds: readonly string[];
  },
): HostEntry[] {
  const pinnedSet = new Set(options.pinnedIds);
  const indexMap = new Map<string, number>();
  hosts.forEach((h, i) => indexMap.set(h.id, i));

  const filtered = hosts.filter((h) => matchesHostFilter(h, options.query, options.tag));
  return filtered.sort((a, b) => {
    const pinA = pinnedSet.has(a.id) ? 0 : 1;
    const pinB = pinnedSet.has(b.id) ? 0 : 1;
    if (pinA !== pinB) return pinA - pinB;

    if (options.sort === 'offline') {
      const diff = offlineRank(statuses[a.id]) - offlineRank(statuses[b.id]);
      if (diff !== 0) return diff;
    } else if (options.sort === 'cpu') {
      const cpuA = statuses[a.id]?.cpuPercent ?? -1;
      const cpuB = statuses[b.id]?.cpuPercent ?? -1;
      if (cpuA !== cpuB) return cpuB - cpuA;
    } else if (options.sort === 'name') {
      const cmp = a.name.localeCompare(b.name, 'zh-Hans-CN');
      if (cmp !== 0) return cmp;
    }
    return (indexMap.get(a.id) ?? 0) - (indexMap.get(b.id) ?? 0);
  });
}

export function summarizeHostCounts(
  hosts: readonly HostEntry[],
  statuses: Readonly<Record<string, HostStatus | undefined>>,
): { total: number; online: number; offline: number; other: number } {
  let online = 0;
  let offline = 0;
  let other = 0;
  for (const h of hosts) {
    const st = statuses[h.id]?.state;
    if (st === 'online') online += 1;
    else if (st === 'offline') offline += 1;
    else other += 1;
  }
  return { total: hosts.length, online, offline, other };
}

// ---------- 容量格式化 ----------

function compactSize(bytes: number, unitIndex: number): string {
  const value = bytes / (1024 ** unitIndex);
  if (unitIndex === 0) return String(Math.round(value));
  return (Math.round(value * 10) / 10).toFixed(1).replace(/\.0$/, '');
}

const SHORT_UNITS = ['B', 'K', 'M', 'G', 'T'] as const;

/** 将 used/total 字节数格式化为紧凑配对,如 `9.9/16G` 或 `512M/2G`。 */
export function formatCapacityPair(usedBytes?: number, totalBytes?: number): string | null {
  if (
    usedBytes === undefined
    || totalBytes === undefined
    || !Number.isFinite(usedBytes)
    || !Number.isFinite(totalBytes)
    || totalBytes <= 0
    || usedBytes < 0
  ) {
    return null;
  }
  let unit = 0;
  let scaled = totalBytes;
  while (scaled >= 1024 && unit < SHORT_UNITS.length - 1) {
    scaled /= 1024;
    unit += 1;
  }
  const uStr = compactSize(usedBytes, unit);
  const tStr = compactSize(totalBytes, unit);
  return `${uStr}/${tStr}${SHORT_UNITS[unit]}`;
}

export function formatMeterValue(percent?: number, usedBytes?: number, totalBytes?: number): string {
  if (percent === undefined) return '—';
  const pct = `${String(Math.round(percent))}%`;
  const cap = formatCapacityPair(usedBytes, totalBytes);
  return cap !== null ? `${pct} · ${cap}` : pct;
}

// ---------- SFTP 路径与文件辅助 ----------

/** 规范化 POSIX 远端路径(去多余斜杠,解析 . / ..,保证不越过根)。 */
export function normalizePosixPath(raw: string): string {
  const trimmed = raw.trim();
  if (trimmed.length === 0 || trimmed === '~') return '.';
  const isAbs = trimmed.startsWith('/');
  const parts = trimmed.split('/');
  const out: string[] = [];
  for (const part of parts) {
    if (part === '' || part === '.') continue;
    if (part === '..') {
      if (out.length > 0 && out[out.length - 1] !== '..') {
        out.pop();
      } else if (!isAbs) {
        out.push('..');
      }
    } else {
      out.push(part);
    }
  }
  if (isAbs) return `/${out.join('/')}`;
  return out.length > 0 ? out.join('/') : '.';
}

/** 拼接目录与子名称。 */
export function joinPosixPath(dir: string, name: string): string {
  const cleanName = name.replace(/^\/+|\/+$/g, '');
  if (cleanName.length === 0) return normalizePosixPath(dir);
  const base = normalizePosixPath(dir);
  if (base === '/') return `/${cleanName}`;
  if (base === '.') return cleanName;
  return `${base}/${cleanName}`;
}

/** 获取父目录路径;根目录 `/` 返回 `/`。 */
export function parentPosixPath(path: string): string {
  const norm = normalizePosixPath(path);
  if (norm === '/' || norm === '.') return norm;
  const idx = norm.lastIndexOf('/');
  if (idx < 0) return '.';
  if (idx === 0) return '/';
  return norm.slice(0, idx);
}

export interface PathCrumb {
  label: string;
  path: string;
}

/** 将远端路径拆为可点击面包屑段。 */
export function splitPathCrumbs(path: string): PathCrumb[] {
  const norm = normalizePosixPath(path);
  if (norm === '/') return [{ label: '/', path: '/' }];
  const isAbs = norm.startsWith('/');
  const segments = norm.split('/').filter(Boolean);
  const crumbs: PathCrumb[] = [];
  if (isAbs) crumbs.push({ label: '/', path: '/' });
  let acc = isAbs ? '' : '';
  for (const seg of segments) {
    acc = isAbs ? `${acc}/${seg}` : (acc.length > 0 ? `${acc}/${seg}` : seg);
    crumbs.push({ label: seg, path: acc });
  }
  return crumbs.length > 0 ? crumbs : [{ label: '~', path: '.' }];
}

/** SFTP 目录列表排序:目录优先,再按名称不区分大小写排序。 */
export function sortSftpEntries(entries: readonly SftpEntry[]): SftpEntry[] {
  return [...entries].sort((a, b) => {
    const dirA = a.kind === 'dir' ? 0 : 1;
    const dirB = b.kind === 'dir' ? 0 : 1;
    if (dirA !== dirB) return dirA - dirB;
    return a.name.localeCompare(b.name, undefined, { sensitivity: 'base' });
  });
}

/** 兼容 Unix 秒与 Unix 毫秒的修改时间格式化。 */
export function formatRemoteMtime(mtime: number | undefined): string {
  if (mtime === undefined || !Number.isFinite(mtime) || mtime <= 0) return '—';
  const ms = mtime < 1e12 ? mtime * 1000 : mtime;
  const d = new Date(ms);
  const p = (n: number): string => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())} ${p(d.getHours())}:${p(d.getMinutes())}`;
}

/** 将 ArrayBuffer 转为 base64(支持大文件分块转换避免栈溢出)。 */
export function arrayBufferToBase64(buffer: ArrayBuffer): string {
  const bytes = new Uint8Array(buffer);
  const chunkSize = 0x8000;
  let binary = '';
  for (let i = 0; i < bytes.length; i += chunkSize) {
    const slice = bytes.subarray(i, i + chunkSize);
    binary += String.fromCharCode(...slice);
  }
  return btoa(binary);
}

// ---------- 告警辅助 ----------

export function getAlertTimestamp(ev: AlertEvent): number {
  return Number.isFinite(ev.timestamp) ? ev.timestamp : 0;
}

export function getAlertKey(ev: AlertEvent): string {
  if (ev.id.length > 0) return ev.id;
  return `${ev.kind}:${ev.hostId}:${String(getAlertTimestamp(ev))}:${ev.message}`;
}

/** 告警条完整文案:服务端已带主机名前缀时不再重复拼接。 */
export function formatAlertBannerText(ev: AlertEvent): string {
  const msg = ev.message.trim();
  const host = ev.hostName.trim();
  if (host.length === 0 || msg.startsWith(host)) return msg;
  return `${host}: ${msg}`;
}

/** 告警抽屉正文:主机名已加粗显示,剥离消息头部重复的主机名前缀。 */
export function formatAlertDetailBody(ev: AlertEvent): string {
  const msg = ev.message.trim();
  const host = ev.hostName.trim();
  if (host.length > 0 && msg.startsWith(host)) {
    const rest = msg.slice(host.length).replace(/^[\s:：·\-]+/, '');
    if (rest.length > 0) return rest;
  }
  return msg;
}

/** 计算趋势图断档判定的有效采样步长(兼容采集周期大于展示 bucket 粒度的场景)。 */
export function resolveSparklineBucketMs(bucketUsedMs: number, collectIntervalSec?: number): number {
  const collectMs = typeof collectIntervalSec === 'number' && Number.isFinite(collectIntervalSec) && collectIntervalSec > 0
    ? collectIntervalSec * 1000
    : 10_000;
  return Math.max(bucketUsedMs, collectMs);
}
