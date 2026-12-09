/**
 * 原生侧栏标签标题的轻量响应式状态存储与 tab 可见性解析辅助(无浏览器/xterm 依赖,便于单测)。
 * 供 ServerDeckApp 写入,供 NativeTitle 经 useSyncExternalStore 订阅。
 */

import { createElement, useSyncExternalStore, type ReactNode } from 'react';

export interface DeckBadgeSnapshot {
  total: number;
  online: number;
  offline: number;
  alertCount: number;
}

export interface NativeTabInfo {
  tab?: { visible?: boolean };
}

export type UseTabInfoHook = () => NativeTabInfo | undefined;

const FALLBACK_USE_TAB_INFO: UseTabInfoHook = () => undefined;

/** 解析原生 tab 的可见性(无条件调用 hook,旧宿主缺席时回退为 true)。 */
export function resolveNativeTabVisible(useTabInfo?: UseTabInfoHook): boolean {
  const hook = typeof useTabInfo === 'function' ? useTabInfo : FALLBACK_USE_TAB_INFO;
  const info = hook();
  return info?.tab?.visible ?? true;
}

const DEFAULT_BADGE: DeckBadgeSnapshot = {
  total: 0,
  online: 0,
  offline: 0,
  alertCount: 0,
};

let current: DeckBadgeSnapshot = DEFAULT_BADGE;
const listeners = new Set<() => void>();

export function getDeckBadge(): DeckBadgeSnapshot {
  return current;
}

export function subscribeDeckBadge(listener: () => void): () => void {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

export function publishDeckBadge(next: DeckBadgeSnapshot): void {
  if (
    current.total === next.total
    && current.online === next.online
    && current.offline === next.offline
    && current.alertCount === next.alertCount
  ) {
    return;
  }
  current = next;
  for (const listener of listeners) {
    try { listener(); } catch { /* 忽略单个订阅者异常 */ }
  }
}

/** 单测重置辅助。 */
export function resetDeckBadge(): void {
  publishDeckBadge(DEFAULT_BADGE);
}

/** 原生座位的标签标题:订阅响应式状态徽标(有离线显示红标,全在线显示绿点)。 */
export function NativeTitle(): ReactNode {
  const badge = useSyncExternalStore(subscribeDeckBadge, getDeckBadge, getDeckBadge);
  if (badge.offline > 0) {
    return createElement(
      'span',
      { className: 'sd-nav-title' },
      '服务器',
      createElement('span', { className: 'sd-nav-badge', title: `${String(badge.offline)} 台离线` }, String(badge.offline)),
    );
  }
  if (badge.online > 0) {
    return createElement(
      'span',
      { className: 'sd-nav-title' },
      '服务器',
      createElement('span', { className: 'sd-nav-dot', title: `${String(badge.online)}/${String(badge.total)} 在线` }),
    );
  }
  return '服务器';
}
