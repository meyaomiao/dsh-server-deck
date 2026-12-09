/**
 * 多终端保活标签状态管理与顶部标签条组件。
 * 切回卡片/趋势视图时仅隐藏终端 DOM,不卸载、不断开 SSH PTY。
 */

import type { ReactNode } from 'react';
import type { HostEntry } from '../types.ts';
import { IconClose, IconPlus, IconTerminal } from './icons.tsx';

export type TerminalTabStatus = 'connecting' | 'open' | 'closed';

export interface BufferMatch {
  line: number;
  col: number;
  length: number;
}

/** 在终端缓冲行中不区分大小写检索所有匹配位置(纯函数,便于单测)。 */
export function findBufferMatches(lines: readonly string[], query: string): BufferMatch[] {
  const needle = query.trim().toLowerCase();
  if (needle.length === 0) return [];
  const matches: BufferMatch[] = [];
  for (let line = 0; line < lines.length; line += 1) {
    const hay = lines[line].toLowerCase();
    let offset = 0;
    while (offset <= hay.length - needle.length) {
      const idx = hay.indexOf(needle, offset);
      if (idx < 0) break;
      matches.push({ line, col: idx, length: needle.length });
      offset = idx + Math.max(1, needle.length);
    }
  }
  return matches;
}

/** 构造与 pty.ts 无碰撞协议对齐的空字节前缀 resize 控制帧(\x00resize:<JSON>)。 */
export function encodeResizeFrame(cols: number, rows: number): string {
  return `\x00resize:${JSON.stringify({ cols, rows })}`;
}

/** rAF + trailing 防抖调度器(拖动侧栏时合并高频 ResizeObserver 回调)。 */
export function createTrailingRafDebounce(fn: () => void, delayMs = 80): {
  schedule: () => void;
  cancel: () => void;
} {
  let rafId: number | null = null;
  let timerId: ReturnType<typeof setTimeout> | null = null;
  const cancel = (): void => {
    if (rafId !== null && typeof cancelAnimationFrame === 'function') {
      cancelAnimationFrame(rafId);
      rafId = null;
    }
    if (timerId !== null) {
      clearTimeout(timerId);
      timerId = null;
    }
  };
  const schedule = (): void => {
    if (timerId !== null) clearTimeout(timerId);
    timerId = setTimeout(() => {
      timerId = null;
      if (typeof requestAnimationFrame === 'function') {
        if (rafId !== null && typeof cancelAnimationFrame === 'function') {
          cancelAnimationFrame(rafId);
        }
        rafId = requestAnimationFrame(() => {
          rafId = null;
          fn();
        });
      } else {
        fn();
      }
    }, delayMs);
  };
  return { schedule, cancel };
}

export interface TerminalTabSession {
  tabId: string;
  hostId: string;
  name: string;
  endpoint: string;
  status: TerminalTabStatus;
  reconnectSeq: number;
}

function nextTabId(tabs: readonly TerminalTabSession[], hostId: string): string {
  const prefix = `term_${hostId}_`;
  let maxN = 0;
  for (const t of tabs) {
    if (t.tabId.startsWith(prefix)) {
      const n = Number(t.tabId.slice(prefix.length));
      if (Number.isInteger(n) && n > maxN) maxN = n;
    }
  }
  return `${prefix}${String(maxN + 1)}`;
}

export function formatHostEndpoint(host: Pick<HostEntry, 'username' | 'host' | 'port'>): string {
  return `${host.username}@${host.host}:${String(host.port)}`;
}

/**
 * 打开或聚焦某台主机的终端标签(纯函数,StrictMode 双调用安全)。
 * forceNew=false 时优先复用该主机已打开的第一个标签;forceNew=true 始终新建同主机标签。
 */
export function openTerminalTab(
  tabs: readonly TerminalTabSession[],
  host: Pick<HostEntry, 'id' | 'name' | 'username' | 'host' | 'port'>,
  forceNew = false,
): { tabs: TerminalTabSession[]; activeTabId: string } {
  if (!forceNew) {
    const existing = tabs.find((t) => t.hostId === host.id);
    if (existing !== undefined) {
      return { tabs: [...tabs], activeTabId: existing.tabId };
    }
  }
  const session: TerminalTabSession = {
    tabId: nextTabId(tabs, host.id),
    hostId: host.id,
    name: host.name,
    endpoint: formatHostEndpoint(host),
    status: 'connecting',
    reconnectSeq: 0,
  };
  return { tabs: [...tabs, session], activeTabId: session.tabId };
}

/** 关闭指定标签,若该标签正在激活则自动切到相邻标签(无剩余则返回 null)。 */
export function closeTerminalTab(
  tabs: readonly TerminalTabSession[],
  activeTabId: string | null,
  targetTabId: string,
): { tabs: TerminalTabSession[]; activeTabId: string | null } {
  const idx = tabs.findIndex((t) => t.tabId === targetTabId);
  if (idx < 0) return { tabs: [...tabs], activeTabId };
  const next = tabs.filter((t) => t.tabId !== targetTabId);
  if (activeTabId !== targetTabId) {
    return { tabs: next, activeTabId };
  }
  if (next.length === 0) {
    return { tabs: next, activeTabId: null };
  }
  const fallbackIdx = Math.min(idx, next.length - 1);
  return { tabs: next, activeTabId: next[fallbackIdx].tabId };
}

/** 删除主机时清理该主机下所有已打开的终端标签。 */
export function removeHostTerminalTabs(
  tabs: readonly TerminalTabSession[],
  activeTabId: string | null,
  hostId: string,
): { tabs: TerminalTabSession[]; activeTabId: string | null } {
  const next = tabs.filter((t) => t.hostId !== hostId);
  if (next.length === tabs.length) return { tabs: [...tabs], activeTabId };
  const stillExists = activeTabId !== null && next.some((t) => t.tabId === activeTabId);
  return {
    tabs: next,
    activeTabId: stillExists ? activeTabId : (next[0]?.tabId ?? null),
  };
}

export function updateTerminalTabStatus(
  tabs: readonly TerminalTabSession[],
  tabId: string,
  status: TerminalTabStatus,
): TerminalTabSession[] {
  let changed = false;
  const next = tabs.map((t) => {
    if (t.tabId !== tabId || t.status === status) return t;
    changed = true;
    return { ...t, status };
  });
  return changed ? next : (tabs as TerminalTabSession[]);
}

export function bumpTerminalTabReconnect(
  tabs: readonly TerminalTabSession[],
  tabId: string,
): TerminalTabSession[] {
  return tabs.map((t) => (
    t.tabId === tabId
      ? { ...t, status: 'connecting', reconnectSeq: t.reconnectSeq + 1 }
      : t
  ));
}

/** 同主机打开多个终端时自动附加 #1 / #2 序号区分。 */
export function formatTerminalTabLabel(
  tabs: readonly TerminalTabSession[],
  tab: TerminalTabSession,
): string {
  const siblings = tabs.filter((t) => t.hostId === tab.hostId);
  if (siblings.length <= 1) return tab.name;
  const ordinal = siblings.findIndex((t) => t.tabId === tab.tabId) + 1;
  return `${tab.name} #${String(ordinal)}`;
}

function tabDotClass(status: TerminalTabStatus): string {
  switch (status) {
    case 'open': return 'sd-dot online';
    case 'connecting': return 'sd-dot probing';
    case 'closed': return 'sd-dot offline';
  }
}

export function TerminalTabsBar(props: {
  tabs: readonly TerminalTabSession[];
  activeTabId: string | null;
  viewingTerminal: boolean;
  onSelect: (tabId: string) => void;
  onClose: (tabId: string) => void;
  onDuplicateActive?: () => void;
}): ReactNode {
  if (props.tabs.length === 0) return null;
  return (
    <div className="sd-term-strip" role="tablist" aria-label="活动终端会话">
      {props.tabs.map((tab) => {
        const isActive = props.viewingTerminal && props.activeTabId === tab.tabId;
        const label = formatTerminalTabLabel(props.tabs, tab);
        return (
          <div
            key={tab.tabId}
            role="tab"
            aria-selected={isActive}
            className={`sd-term-pill${isActive ? ' active' : ''}`}
            onClick={() => props.onSelect(tab.tabId)}
            title={`${label} (${tab.endpoint}) · ${tab.status === 'open' ? '已连接' : tab.status === 'connecting' ? '连接中' : '已断开'}`}
          >
            <span className={tabDotClass(tab.status)} />
            <IconTerminal size={12} />
            <span className="sd-term-pill-label">{label}</span>
            <button
              type="button"
              className="sd-term-pill-x"
              aria-label={`关闭终端 ${label}`}
              title="关闭此终端"
              onClick={(e) => {
                e.stopPropagation();
                props.onClose(tab.tabId);
              }}
            >
              <IconClose size={11} />
            </button>
          </div>
        );
      })}
      {props.viewingTerminal && props.onDuplicateActive !== undefined ? (
        <button
          type="button"
          className="sd-btn ghost sm icon-only"
          onClick={props.onDuplicateActive}
          title="在同一主机新建终端标签"
          aria-label="新建同主机终端"
        >
          <IconPlus size={12} />
        </button>
      ) : null}
    </div>
  );
}
