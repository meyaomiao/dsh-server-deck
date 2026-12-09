/**
 * 终端视图:xterm.js ↔ /server-deck/ws/pty WebSocket。
 * 支持:
 * - 保活隐藏/恢复自动 fit
 * - rAF + 80ms 尾防抖 ResizeObserver(拖动侧栏宽度不抖动、不刷爆 resize 帧)
 * - 断线重连 / 字号缩放(持久化) / 清屏 / 浅深终端配色切换(持久化)
 * - Ctrl/Cmd+F 终端缓冲文本搜索
 * - 常用命令片段快捷发送(按 autoRun 决定仅输入还是附带回车执行)
 */

import { useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { Terminal } from '@xterm/xterm';
import { FitAddon } from '@xterm/addon-fit';
import { ptyUrl } from './api.ts';
import type { SnippetEntry } from './feature-types.ts';
import {
  clampTermFontSize,
  loadTermFontSize,
  loadTermTheme,
  MAX_TERM_FONT_SIZE,
  MIN_TERM_FONT_SIZE,
  saveTermFontSize,
  saveTermTheme,
  type TerminalThemeMode,
} from './config.ts';
import {
  IconBack,
  IconClear,
  IconClose,
  IconMoon,
  IconReconnect,
  IconSearch,
  IconSnippet,
  IconSun,
} from './icons.tsx';
import { openTerminalWebSocket } from './terminal-connection.ts';
import {
  createTrailingRafDebounce,
  encodeResizeFrame,
  findBufferMatches,
  type BufferMatch,
  type TerminalTabStatus,
} from './terminal-tabs.tsx';

export { createTrailingRafDebounce, encodeResizeFrame, findBufferMatches, type BufferMatch };

const TERM_THEMES: Record<TerminalThemeMode, {
  background: string;
  foreground: string;
  cursor: string;
  selectionBackground: string;
}> = {
  dark: {
    background: '#0d1117',
    foreground: '#c9d1d9',
    cursor: '#58a6ff',
    selectionBackground: 'rgba(88,166,255,.30)',
  },
  light: {
    background: '#f8fafc',
    foreground: '#1f2328',
    cursor: '#2563eb',
    selectionBackground: 'rgba(37,99,235,.22)',
  },
};

export interface TerminalPaneProps {
  tabId: string;
  hostId: string;
  /** 展示名(标题,可收缩省略)。 */
  name: string;
  /** user@host:port(副标签)。 */
  endpoint: string;
  /** 当前标签是否可见(隐藏态保持 PTY 存活,重新可见时自动 fit)。 */
  active: boolean;
  status: TerminalTabStatus;
  reconnectSeq: number;
  snippets?: readonly SnippetEntry[];
  onStatusChange: (status: TerminalTabStatus) => void;
  onReconnect: () => void;
  onCloseTab: () => void;
  onBack: () => void;
}

export function TerminalPane(props: TerminalPaneProps): ReactNode {
  const bodyRef = useRef<HTMLDivElement | null>(null);
  const termRef = useRef<Terminal | null>(null);
  const fitRef = useRef<FitAddon | null>(null);
  const wsRef = useRef<WebSocket | null>(null);
  const lastSizeRef = useRef<{ cols: number; rows: number } | null>(null);
  const activeRef = useRef(props.active);
  activeRef.current = props.active;

  const backRef = useRef(props.onBack);
  backRef.current = props.onBack;
  const statusCbRef = useRef(props.onStatusChange);
  statusCbRef.current = props.onStatusChange;

  const [fontSize, setFontSize] = useState<number>(() => loadTermFontSize());
  const [termTheme, setTermTheme] = useState<TerminalThemeMode>(() => loadTermTheme());
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [matchIdx, setMatchIdx] = useState(0);
  const [matchCount, setMatchCount] = useState(0);
  const [snippetsOpen, setSnippetsOpen] = useState(false);
  const searchInputRef = useRef<HTMLInputElement | null>(null);
  const matchesRef = useRef<BufferMatch[]>([]);

  const fontSizeRef = useRef(fontSize);
  fontSizeRef.current = fontSize;
  const termThemeRef = useRef(termTheme);
  termThemeRef.current = termTheme;

  const syncSize = useCallback((forceSend = false): void => {
    const el = bodyRef.current;
    const fit = fitRef.current;
    const term = termRef.current;
    if (!activeRef.current || el === null || fit === null || term === null) return;
    const rect = el.getBoundingClientRect();
    if (!(rect.width > 0 && rect.height > 0)) return;
    try { fit.fit(); } catch { /* 容器尺寸尚未就绪 */ }
    const cols = Math.max(2, term.cols);
    const rows = Math.max(2, term.rows);
    const prev = lastSizeRef.current;
    if (!forceSend && prev !== null && prev.cols === cols && prev.rows === rows) return;
    lastSizeRef.current = { cols, rows };
    const ws = wsRef.current;
    if (ws !== null && ws.readyState === WebSocket.OPEN) {
      ws.send(encodeResizeFrame(cols, rows));
    }
  }, []);

  // 主生命周期:仅随 hostId / reconnectSeq 重建 SSH PTY
  useEffect(() => {
    const el = bodyRef.current;
    if (el === null) return undefined;

    lastSizeRef.current = null;
    statusCbRef.current('connecting');

    const term = new Terminal({
      cursorBlink: true,
      fontSize: fontSizeRef.current,
      scrollback: 5000,
      fontFamily: "'JetBrains Mono','Fira Code',Menlo,Consolas,'Courier New',monospace",
      theme: TERM_THEMES[termThemeRef.current],
    });
    const fit = new FitAddon();
    term.loadAddon(fit);
    term.open(el);
    termRef.current = term;
    fitRef.current = fit;

    term.writeln(`\x1b[90m[server-deck] 正在连接 ${props.name}(${props.endpoint}) …\x1b[0m`);
    try { fit.fit(); } catch { /* 容器未布局完 */ }

    let ws: WebSocket | null = null;
    let disposed = false;

    try {
      ws = openTerminalWebSocket(ptyUrl(props.hostId, Math.max(term.cols, 2), Math.max(term.rows, 2)));
      wsRef.current = ws;
    } catch (error) {
      statusCbRef.current('closed');
      term.writeln(`\r\n\x1b[31m[server-deck] ${error instanceof Error ? error.message : String(error)}\x1b[0m`);
      return () => {
        termRef.current = null;
        fitRef.current = null;
        wsRef.current = null;
        term.dispose();
      };
    }

    ws.binaryType = 'arraybuffer';
    ws.onopen = () => {
      if (disposed) return;
      statusCbRef.current('open');
      term.reset();
      syncSize(true);
    };
    ws.onmessage = (ev: MessageEvent<string | ArrayBuffer>) => {
      if (disposed) return;
      term.write(typeof ev.data === 'string' ? ev.data : new Uint8Array(ev.data));
    };
    ws.onclose = (ev: CloseEvent) => {
      if (disposed) return;
      statusCbRef.current('closed');
      term.writeln(`\r\n\x1b[90m[server-deck] 连接已关闭${ev.reason !== '' && ev.reason.length > 0 ? ':' + ev.reason : ''}\x1b[0m`);
    };
    ws.onerror = () => {
      if (disposed) return;
      statusCbRef.current('closed');
      term.writeln('\r\n\x1b[31m[server-deck] WebSocket 错误\x1b[0m');
    };
    const dataSub = term.onData((d) => {
      if (ws !== null && ws.readyState === WebSocket.OPEN) ws.send(d);
    });

    const debounced = createTrailingRafDebounce(() => syncSize(false), 80);
    const ro = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(() => debounced.schedule()) : null;
    if (ro !== null) ro.observe(el);

    return () => {
      disposed = true;
      debounced.cancel();
      dataSub.dispose();
      ro?.disconnect();
      try { ws?.close(); } catch { /* 已断 */ }
      if (wsRef.current === ws) wsRef.current = null;
      if (termRef.current === term) termRef.current = null;
      if (fitRef.current === fit) fitRef.current = null;
      term.dispose();
    };
  }, [props.hostId, props.name, props.endpoint, props.reconnectSeq, syncSize]);

  // 切回可见时自动重新 fit 并聚焦
  useEffect(() => {
    if (!props.active) return undefined;
    const raf = typeof requestAnimationFrame === 'function'
      ? requestAnimationFrame(() => {
        syncSize(false);
        termRef.current?.focus();
      })
      : null;
    return () => {
      if (raf !== null && typeof cancelAnimationFrame === 'function') cancelAnimationFrame(raf);
    };
  }, [props.active, syncSize]);

  // 动态响应字号与配色变更(无需重连)
  useEffect(() => {
    const term = termRef.current;
    if (term === null) return;
    term.options.fontSize = fontSize;
    syncSize(false);
  }, [fontSize, syncSize]);

  useEffect(() => {
    const term = termRef.current;
    if (term === null) return;
    term.options.theme = TERM_THEMES[termTheme];
  }, [termTheme]);

  // 终端缓冲搜索
  const runSearch = useCallback((query: string, moveDelta = 0): void => {
    const term = termRef.current;
    if (term === null || query.trim().length === 0) {
      matchesRef.current = [];
      setMatchCount(0);
      setMatchIdx(0);
      term?.clearSelection();
      return;
    }
    const buf = term.buffer.active;
    const lines: string[] = [];
    for (let i = 0; i < buf.length; i += 1) {
      const line = buf.getLine(i);
      lines.push(line ? line.translateToString(true) : '');
    }
    const found = findBufferMatches(lines, query);
    matchesRef.current = found;
    setMatchCount(found.length);
    if (found.length === 0) {
      setMatchIdx(0);
      term.clearSelection();
      return;
    }
    setMatchIdx((prev) => {
      const base = moveDelta === 0 ? found.length - 1 : (prev + moveDelta + found.length) % found.length;
      const target = found[base];
      term.scrollToLine(Math.max(0, target.line - 2));
      term.select(target.col, target.line, target.length);
      return base;
    });
  }, []);

  const openSearch = useCallback((): void => {
    setSearchOpen(true);
    setSnippetsOpen(false);
    setTimeout(() => searchInputRef.current?.focus(), 0);
  }, []);

  const closeSearch = useCallback((): void => {
    setSearchOpen(false);
    setSearchQuery('');
    matchesRef.current = [];
    setMatchCount(0);
    setMatchIdx(0);
    termRef.current?.clearSelection();
    termRef.current?.focus();
  }, []);

  // Ctrl/Cmd + F 打开终端搜索
  const handleKeyDown = useCallback((e: React.KeyboardEvent<HTMLDivElement>): void => {
    if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'f') {
      e.preventDefault();
      openSearch();
    } else if (e.key === 'Escape' && searchOpen) {
      e.preventDefault();
      closeSearch();
    }
  }, [openSearch, closeSearch, searchOpen]);

  const adjustFont = useCallback((delta: number): void => {
    setFontSize((prev) => {
      const next = clampTermFontSize(prev + delta);
      saveTermFontSize(next);
      return next;
    });
  }, []);

  const toggleTheme = useCallback((): void => {
    setTermTheme((prev) => {
      const next: TerminalThemeMode = prev === 'dark' ? 'light' : 'dark';
      saveTermTheme(next);
      return next;
    });
  }, []);

  const clearTerminal = useCallback((): void => {
    termRef.current?.clear();
    termRef.current?.focus();
  }, []);

  const sendSnippet = useCallback((snippet: SnippetEntry, forceExecute?: boolean): void => {
    const ws = wsRef.current;
    if (ws === null || ws.readyState !== WebSocket.OPEN) return;
    const execute = forceExecute ?? Boolean(snippet.autoRun);
    ws.send(execute ? `${snippet.command}\r` : snippet.command);
    setSnippetsOpen(false);
    termRef.current?.focus();
  }, []);

  const availableSnippets = useMemo(() => props.snippets ?? [], [props.snippets]);

  return (
    <div className="sd-term-wrap" onKeyDown={handleKeyDown}>
      <div className="sd-term-head">
        <button type="button" className="sd-btn" onClick={() => backRef.current()} title="返回卡片视图(保持终端后台运行)">
          <IconBack size={13} /> 返回
        </button>
        <span className="sd-title" title={`${props.name} · ${props.endpoint}`}>{props.name}</span>
        <span className="sd-line">{props.endpoint}</span>
        <div className="sd-term-controls">
          {props.status === 'closed' ? (
            <button
              type="button"
              className="sd-btn primary sm"
              onClick={props.onReconnect}
              title="重新连接 SSH 终端"
            >
              <IconReconnect size={12} /> 重连
            </button>
          ) : (
            <button
              type="button"
              className="sd-btn ghost sm icon-only sd-term-hide-narrow"
              onClick={props.onReconnect}
              title="重新连接"
              aria-label="重新连接"
            >
              <IconReconnect size={13} />
            </button>
          )}
          <button
            type="button"
            className="sd-btn ghost sm icon-only sd-term-hide-narrow"
            disabled={fontSize <= MIN_TERM_FONT_SIZE}
            onClick={() => adjustFont(-1)}
            title={`缩小字号(${String(fontSize)}px)`}
            aria-label="缩小字号"
          >
            A-
          </button>
          <button
            type="button"
            className="sd-btn ghost sm icon-only sd-term-hide-narrow"
            disabled={fontSize >= MAX_TERM_FONT_SIZE}
            onClick={() => adjustFont(1)}
            title={`放大字号(${String(fontSize)}px)`}
            aria-label="放大字号"
          >
            A+
          </button>
          <button
            type="button"
            className="sd-btn ghost sm icon-only sd-term-hide-narrow"
            onClick={clearTerminal}
            title="清屏"
            aria-label="清屏"
          >
            <IconClear size={13} />
          </button>
          <button
            type="button"
            className="sd-btn ghost sm icon-only sd-term-hide-narrow"
            onClick={toggleTheme}
            title={termTheme === 'dark' ? '切换浅色终端配色' : '切换深色终端配色'}
            aria-label={termTheme === 'dark' ? '切换浅色终端' : '切换深色终端'}
          >
            {termTheme === 'dark' ? <IconSun size={13} /> : <IconMoon size={13} />}
          </button>
          <button
            type="button"
            className={`sd-btn ghost sm icon-only sd-term-hide-narrow${searchOpen ? ' active' : ''}`}
            onClick={() => (searchOpen ? closeSearch() : openSearch())}
            title="搜索终端输出 (Ctrl/Cmd+F)"
            aria-label="搜索终端"
          >
            <IconSearch size={13} />
          </button>
          <div className="sd-term-snippets sd-term-hide-narrow">
            <button
              type="button"
              className={`sd-btn ghost sm icon-only${snippetsOpen ? ' active' : ''}`}
              onClick={() => setSnippetsOpen((v) => !v)}
              title="快捷发送命令片段"
              aria-label="命令片段"
            >
              <IconSnippet size={13} />
            </button>
            {snippetsOpen ? (
              <div className="sd-term-snippets-menu" role="menu">
                {availableSnippets.length === 0 ? (
                  <div className="sd-hint" style={{ padding: '6px 8px' }}>暂无片段，可在「片段/批量」页添加</div>
                ) : (
                  availableSnippets.map((sn) => (
                    <button
                      key={sn.id}
                      type="button"
                      className="sd-term-snippet-item"
                      role="menuitem"
                      onClick={() => sendSnippet(sn)}
                      title={sn.autoRun ? '点击直接执行(附带回车)' : '点击输入到终端(不自动回车)'}
                    >
                      <span style={{ display: 'flex', alignItems: 'center', gap: 5 }}>
                        <strong style={{ fontWeight: 600 }}>{sn.name}</strong>
                        {sn.autoRun ? <span className="sd-tag ok">自动执行</span> : <span className="sd-tag neutral">仅输入</span>}
                      </span>
                      <span className="sd-term-snippet-cmd">{sn.command}</span>
                    </button>
                  ))
                )}
              </div>
            ) : null}
          </div>
          <button
            type="button"
            className="sd-btn ghost sm icon-only"
            onClick={props.onCloseTab}
            title="关闭并断开此终端"
            aria-label="关闭终端"
          >
            <IconClose size={13} />
          </button>
        </div>
      </div>

      {searchOpen ? (
        <div className="sd-term-search">
          <IconSearch size={13} />
          <input
            ref={searchInputRef}
            value={searchQuery}
            placeholder="搜索终端缓冲内容…"
            onChange={(e) => {
              const val = e.target.value;
              setSearchQuery(val);
              runSearch(val, 0);
            }}
            onKeyDown={(e) => {
              if (e.key === 'Enter') {
                e.preventDefault();
                runSearch(searchQuery, e.shiftKey ? -1 : 1);
              } else if (e.key === 'Escape') {
                e.preventDefault();
                closeSearch();
              }
            }}
          />
          <span className="sd-tb-meta">
            {matchCount > 0 ? `${String(matchIdx + 1)}/${String(matchCount)}` : (searchQuery.trim() ? '无匹配' : '')}
          </span>
          <button type="button" className="sd-btn sm" disabled={matchCount === 0} onClick={() => runSearch(searchQuery, -1)} title="上一个">↑</button>
          <button type="button" className="sd-btn sm" disabled={matchCount === 0} onClick={() => runSearch(searchQuery, 1)} title="下一个">↓</button>
          <button type="button" className="sd-btn ghost sm icon-only" onClick={closeSearch} aria-label="关闭搜索">
            <IconClose size={12} />
          </button>
        </div>
      ) : null}

      <div className="sd-term-body" data-term-theme={termTheme}>
        <div ref={bodyRef} style={{ position: 'absolute', inset: 0 }} />
      </div>
    </div>
  );
}
