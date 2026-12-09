/**
 * 客户端本地偏好:面板宽度 / 自动刷新周期 / 趋势窗口与粒度 / 置顶主机 / 排序 / 终端字号与配色 / 浏览器告警通知。
 * 全部走 localStorage,损坏或隐私模式自动安全回落。
 */

const WIDTH_KEY = 'serverDeck.width';
const REFRESH_KEY = 'serverDeck.refreshSec';
const RANGE_KEY = 'serverDeck.trendRange';
const BUCKET_KEY = 'serverDeck.trendBucket';
const PINNED_KEY = 'serverDeck.pinnedHostIds';
const SORT_KEY = 'serverDeck.sortBy';
const TERM_FONT_KEY = 'serverDeck.termFontSize';
const TERM_THEME_KEY = 'serverDeck.termTheme';
const NOTIFY_KEY = 'serverDeck.alertNotify';

export type HostSortMode = 'default' | 'offline' | 'cpu' | 'name';
export type TerminalThemeMode = 'dark' | 'light';

export function loadPanelWidth(): number {
  const raw = globalThis.localStorage?.getItem(WIDTH_KEY);
  const n = Number(raw);
  return Number.isFinite(n) ? Math.min(760, Math.max(380, n)) : 480;
}

export function savePanelWidth(width: number): void {
  try {
    globalThis.localStorage?.setItem(WIDTH_KEY, String(Math.min(760, Math.max(380, Math.round(width)))));
  } catch { /* 隐私模式等 */ }
}

export function loadRefreshSec(): number {
  const raw = globalThis.localStorage?.getItem(REFRESH_KEY);
  const n = Number(raw);
  return Number.isFinite(n) && n >= 0 ? Math.min(120, n) : 15;
}

export function saveRefreshSec(sec: number): void {
  try {
    globalThis.localStorage?.setItem(REFRESH_KEY, String(Math.min(120, Math.max(0, Math.round(sec)))));
  } catch { /* 同上 */ }
}

export type TrendRangePref = '1h' | '24h' | '7d' | '30d' | 'custom';

const RANGE_PREFS: readonly TrendRangePref[] = ['1h', '24h', '7d', '30d', 'custom'];

export function loadTrendRange(): TrendRangePref {
  const raw = globalThis.localStorage?.getItem(RANGE_KEY);
  if (raw === '3h') return '1h'; // 旧偏好迁移
  if (raw === 'today') return '24h';
  return RANGE_PREFS.includes(raw as TrendRangePref) ? (raw as TrendRangePref) : '1h';
}

export function saveTrendRange(range: TrendRangePref): void {
  try {
    globalThis.localStorage?.setItem(RANGE_KEY, range);
  } catch { /* 同上 */ }
}

const BUCKET_PREFS = ['auto', '10s', '30s', '1m', '5m', '15m', '1h'];

export function loadTrendBucket(): string {
  const raw = globalThis.localStorage?.getItem(BUCKET_KEY);
  return BUCKET_PREFS.includes(raw ?? '') ? (raw as string) : 'auto';
}

export function saveTrendBucket(bucket: string): void {
  try {
    globalThis.localStorage?.setItem(BUCKET_KEY, bucket);
  } catch { /* 同上 */ }
}

export function loadPinnedHostIds(): string[] {
  try {
    const raw = globalThis.localStorage?.getItem(PINNED_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return [...new Set(parsed.filter((v): v is string => typeof v === 'string' && v.length > 0))];
  } catch {
    return [];
  }
}

export function savePinnedHostIds(ids: readonly string[]): void {
  try {
    globalThis.localStorage?.setItem(PINNED_KEY, JSON.stringify([...new Set(ids)]));
  } catch { /* 同上 */ }
}

const SORT_MODES: readonly HostSortMode[] = ['default', 'offline', 'cpu', 'name'];

export function loadHostSort(): HostSortMode {
  const raw = globalThis.localStorage?.getItem(SORT_KEY);
  return SORT_MODES.includes(raw as HostSortMode) ? (raw as HostSortMode) : 'default';
}

export function saveHostSort(mode: HostSortMode): void {
  try {
    globalThis.localStorage?.setItem(SORT_KEY, mode);
  } catch { /* 同上 */ }
}

export const MIN_TERM_FONT_SIZE = 10;
export const MAX_TERM_FONT_SIZE = 22;

export function clampTermFontSize(n: number): number {
  if (!Number.isFinite(n)) return 13;
  return Math.min(MAX_TERM_FONT_SIZE, Math.max(MIN_TERM_FONT_SIZE, Math.round(n)));
}

export function loadTermFontSize(): number {
  const raw = globalThis.localStorage?.getItem(TERM_FONT_KEY);
  const n = Number(raw);
  return raw !== null && raw !== '' && Number.isFinite(n) ? clampTermFontSize(n) : 13;
}

export function saveTermFontSize(size: number): void {
  try {
    globalThis.localStorage?.setItem(TERM_FONT_KEY, String(clampTermFontSize(size)));
  } catch { /* 同上 */ }
}

export function loadTermTheme(): TerminalThemeMode {
  const raw = globalThis.localStorage?.getItem(TERM_THEME_KEY);
  return raw === 'light' ? 'light' : 'dark';
}

export function saveTermTheme(mode: TerminalThemeMode): void {
  try {
    globalThis.localStorage?.setItem(TERM_THEME_KEY, mode);
  } catch { /* 同上 */ }
}

export function loadAlertNotify(): boolean {
  try {
    return globalThis.localStorage?.getItem(NOTIFY_KEY) === '1';
  } catch {
    return false;
  }
}

export function saveAlertNotify(enabled: boolean): void {
  try {
    globalThis.localStorage?.setItem(NOTIFY_KEY, enabled ? '1' : '0');
  } catch { /* 同上 */ }
}
