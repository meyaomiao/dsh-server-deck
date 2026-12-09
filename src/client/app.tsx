/**
 * 主应用视图:
 * - 卡片(grid): 实时摘要条 / 搜索 / 标签筛选 / 排序 / 置顶 / 绝对容量 / 跳板标记 / 备注 / 告警条
 * - 趋势(trend): CPU/内存/磁盘/网速四图 + 同机联动十字线 + 全局/单机暂停记录
 * - 多终端保活(terminal): CSS 显隐保活多标签 + 顶部活动终端条
 * - Batch 3: SFTP 文件管理 / 主机诊断 Inspect / 本地端口转发 Tunnels / 命令片段与批量执行 Snippets
 * - 主机表单(form): 备注 / SSH 私钥路径自动补全 / 保存前测试连接
 */

import { useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { BUCKET_MS, formatBps, formatBytes } from '../metrics.ts';
import type {
  AlertConfig,
  AlertEvent,
  HostEntry,
  HostInput,
  HostMetricSeries,
  HostStatus,
  MetricsSettings,
  SnippetEntry,
} from '../types.ts';
import * as api from './api.ts';
import { publishDeckBadge } from './badge-store.ts';
import {
  loadAlertNotify,
  loadHostSort,
  loadPinnedHostIds,
  loadRefreshSec,
  loadTrendBucket,
  loadTrendRange,
  saveAlertNotify,
  saveHostSort,
  savePinnedHostIds,
  saveRefreshSec,
  saveTrendBucket,
  saveTrendRange,
  type HostSortMode,
  type TrendRangePref,
} from './config.ts';
import {
  collectAllTags,
  filterAndSortHosts,
  formatAlertBannerText,
  formatAlertDetailBody,
  formatMeterValue,
  getAlertKey,
  getAlertTimestamp,
  resolveSparklineBucketMs,
  summarizeHostCounts,
  togglePinId,
} from './deck-helpers.ts';
import {
  IconActivity,
  IconAlert,
  IconBack,
  IconClose,
  IconEdit,
  IconFolder,
  IconImport,
  IconPause,
  IconPin,
  IconPlay,
  IconPlus,
  IconRefresh,
  IconSearch,
  IconSnippet,
  IconTerminal,
  IconTrash,
  IconTrend,
  IconTunnel,
} from './icons.tsx';
import { ImportView } from './import-view.tsx';
import { InspectView } from './inspect-view.tsx';
import { SftpView } from './sftp-view.tsx';
import { SnippetsView } from './snippets-view.tsx';
import { NetSparkline, Sparkline, valueClass } from './sparkline.tsx';
import {
  bumpTerminalTabReconnect,
  closeTerminalTab,
  openTerminalTab,
  removeHostTerminalTabs,
  TerminalTabsBar,
  updateTerminalTabStatus,
  type TerminalTabSession,
  type TerminalTabStatus,
} from './terminal-tabs.tsx';
import { TerminalPane } from './terminal.tsx';
import { TunnelsView } from './tunnels-view.tsx';

type View =
  | { kind: 'grid' }
  | { kind: 'import' }
  | { kind: 'trend' }
  | { kind: 'form'; host?: HostEntry }
  | { kind: 'terminal' }
  | { kind: 'sftp'; host: HostEntry }
  | { kind: 'inspect'; host: HostEntry }
  | { kind: 'tunnels' }
  | { kind: 'snippets' };

interface Banner { id: number; kind: 'ok' | 'err'; text: string }

function pad2(n: number): string {
  return String(n).padStart(2, '0');
}

/** 本地时区短时间:MM-DD HH:mm。 */
function fmtClock(t: number): string {
  const d = new Date(t);
  return `${pad2(d.getMonth() + 1)}-${pad2(d.getDate())} ${pad2(d.getHours())}:${pad2(d.getMinutes())}`;
}

/** datetime-local 输入值(本地时区)。 */
function toLocalInput(ms: number): string {
  const d = new Date(ms);
  return `${d.getFullYear()}-${pad2(d.getMonth() + 1)}-${pad2(d.getDate())}T${pad2(d.getHours())}:${pad2(d.getMinutes())}`;
}

function fmtPct(v: number | undefined): string {
  return v === undefined ? '—' : `${String(Math.round(v * 10) / 10)}%`;
}

let bannerSeq = 0;

export function ServerDeckApp(props: { visible: boolean }): ReactNode {
  const [hosts, setHosts] = useState<readonly HostEntry[]>([]);
  const [statuses, setStatuses] = useState<Record<string, HostStatus>>({});
  const [view, setView] = useState<View>({ kind: 'grid' });
  const [refreshSec, setRefreshSec] = useState(loadRefreshSec());
  const [busyId, setBusyId] = useState<string | null>(null);
  const [probing, setProbing] = useState(false);
  const [banner, setBanner] = useState<Banner | null>(null);

  // ---- 卡片搜索 / 筛选 / 排序 / 置顶 ----
  const [searchQuery, setSearchQuery] = useState('');
  const [activeTag, setActiveTag] = useState<string | null>(null);
  const [sortBy, setSortBy] = useState<HostSortMode>(loadHostSort());
  const [pinnedIds, setPinnedIds] = useState<string[]>(loadPinnedHostIds());

  // ---- 多终端保活会话(合并为单一原子状态,满足 React 18 StrictMode 纯 updater 规则) ----
  const [termState, setTermState] = useState<{
    tabs: TerminalTabSession[];
    activeTabId: string | null;
  }>({ tabs: [], activeTabId: null });
  const terminalTabs = termState.tabs;
  const activeTabId = termState.activeTabId;

  // ---- 告警与浏览器通知 ----
  const [alerts, setAlerts] = useState<readonly AlertEvent[]>([]);
  const [alertConfig, setAlertConfig] = useState<AlertConfig | null>(null);
  const [dismissedAlerts, setDismissedAlerts] = useState<Set<string>>(() => new Set());
  const [alertsPanelOpen, setAlertsPanelOpen] = useState(false);
  const [notifyEnabled, setNotifyEnabled] = useState<boolean>(loadAlertNotify());
  const notifiedKeysRef = useRef<Set<string>>(new Set());

  // ---- 命令片段缓存(终端快捷发送 & 片段视图共用) ----
  const [snippets, setSnippets] = useState<SnippetEntry[]>([]);
  const snippetsLoadedRef = useRef(false);

  // ---- 趋势视图状态 ----
  const [trendRange, setTrendRange] = useState<TrendRangePref>(loadTrendRange());
  const [trendBucket, setTrendBucket] = useState<string>(loadTrendBucket());
  const now0 = Date.now();
  const [customFrom, setCustomFrom] = useState<string>(toLocalInput(now0 - 6 * 3600_000));
  const [customTo, setCustomTo] = useState<string>(toLocalInput(now0));
  const [seriesMap, setSeriesMap] = useState<Record<string, HostMetricSeries>>({});
  const [trendMeta, setTrendMeta] = useState<{ from: number; to: number; bucketUsed: string } | null>(null);
  const [trendLoading, setTrendLoading] = useState(false);
  const [trendError, setTrendError] = useState<string | null>(null);
  const [settings, setSettings] = useState<MetricsSettings | null>(null);

  const showBanner = useCallback((kind: 'ok' | 'err', text: string): void => {
    bannerSeq += 1;
    setBanner({ id: bannerSeq, kind, text });
  }, []);

  // ok 横幅 4 秒自动消失
  useEffect(() => {
    if (banner === null || banner.kind !== 'ok') return undefined;
    const id = banner.id;
    const timer = setTimeout(() => {
      setBanner((cur) => (cur?.id === id ? null : cur));
    }, 4000);
    return () => clearTimeout(timer);
  }, [banner]);

  /** 启动时的 location.hash,等首份主机列表到位后消费一次。 */
  const bootHashRef = useRef<string | null>(
    typeof location !== 'undefined' && location.hash.startsWith('#sd-') ? location.hash : null,
  );

  const customFromMs = trendRange === 'custom' && customFrom.length > 0 ? Date.parse(customFrom) : undefined;
  const customToMs = trendRange === 'custom' && customTo.length > 0 ? Date.parse(customTo) : undefined;
  const customReady = trendRange !== 'custom'
    || (customFromMs !== undefined && !Number.isNaN(customFromMs)
      && customToMs !== undefined && !Number.isNaN(customToMs)
      && customToMs > customFromMs);

  const ensureSnippetsLoaded = useCallback((): void => {
    if (snippetsLoadedRef.current) return;
    snippetsLoadedRef.current = true;
    void api.listSnippets()
      .then((res) => setSnippets(res.snippets ?? []))
      .catch(() => { snippetsLoadedRef.current = false; });
  }, []);

  const openHostTerminal = useCallback((host: HostEntry, forceNew = false): void => {
    ensureSnippetsLoaded();
    setTermState((prev) => openTerminalTab(prev.tabs, host, forceNew));
    setView({ kind: 'terminal' });
  }, [ensureSnippetsLoaded]);

  const handleCloseTerminalTab = useCallback((tabId: string): void => {
    setTermState((prev) => closeTerminalTab(prev.tabs, prev.activeTabId, tabId));
  }, []);

  // 最后一个终端关闭时自动返回卡片视图(在 effect 中同步,避免 updater 内嵌套 setState)
  useEffect(() => {
    if (view.kind === 'terminal' && terminalTabs.length === 0) {
      setView({ kind: 'grid' });
    }
  }, [view.kind, terminalTabs.length]);

  const handleSelectTerminalTab = useCallback((tabId: string): void => {
    setTermState((prev) => (prev.activeTabId === tabId ? prev : { ...prev, activeTabId: tabId }));
    setView({ kind: 'terminal' });
  }, []);

  const handleTabStatusChange = useCallback((tabId: string, status: TerminalTabStatus): void => {
    setTermState((prev) => {
      const nextTabs = updateTerminalTabStatus(prev.tabs, tabId, status);
      return nextTabs === prev.tabs ? prev : { ...prev, tabs: nextTabs };
    });
  }, []);

  const handleTabReconnect = useCallback((tabId: string): void => {
    setTermState((prev) => ({ ...prev, tabs: bumpTerminalTabReconnect(prev.tabs, tabId) }));
  }, []);

  const refreshAlerts = useCallback(async (): Promise<void> => {
    try {
      const res = await api.getAlerts();
      const next = res.alerts ?? [];
      setAlerts(next);
      if (res.config) setAlertConfig(res.config);

      if (notifyEnabled && typeof Notification !== 'undefined' && Notification.permission === 'granted') {
        for (const ev of next.slice(0, 3)) {
          const key = getAlertKey(ev);
          if (notifiedKeysRef.current.has(key)) continue;
          notifiedKeysRef.current.add(key);
          if (ev.kind !== 'recovered') {
            try { new Notification(`Server Deck · ${ev.hostName}`, { body: ev.message }); } catch { /* 忽略 */ }
          }
        }
      } else {
        for (const ev of next) notifiedKeysRef.current.add(getAlertKey(ev));
      }
    } catch { /* 旧版后端或最小 fixture 忽略 */ }
  }, [notifyEnabled]);

  const refreshStatuses = useCallback(async (force = false): Promise<void> => {
    try {
      const { statuses: list } = await api.getStatuses(force);
      const map: Record<string, HostStatus> = {};
      for (const s of list) map[s.id] = s;
      setStatuses(map);
    } catch { /* 下轮重试 */ }
  }, []);

  const applyHashNav = useCallback((raw: string, list: readonly HostEntry[]): void => {
    const mTerm = /^#sd-terminal\/(.+)$/.exec(raw);
    if (mTerm !== null) {
      const host = list.find((h) => h.id === decodeURIComponent(mTerm[1]));
      if (host !== undefined) openHostTerminal(host, false);
      return;
    }
    const mSftp = /^#sd-sftp\/(.+)$/.exec(raw);
    if (mSftp !== null) {
      const host = list.find((h) => h.id === decodeURIComponent(mSftp[1]));
      if (host !== undefined) setView({ kind: 'sftp', host });
      return;
    }
    const mInspect = /^#sd-inspect\/(.+)$/.exec(raw);
    if (mInspect !== null) {
      const host = list.find((h) => h.id === decodeURIComponent(mInspect[1]));
      if (host !== undefined) setView({ kind: 'inspect', host });
      return;
    }
    if (/^#sd-form/.test(raw)) setView({ kind: 'form' });
    else if (/^#sd-trend/.test(raw)) setView({ kind: 'trend' });
    else if (/^#sd-tunnels/.test(raw)) setView({ kind: 'tunnels' });
    else if (/^#sd-snippets/.test(raw)) setView({ kind: 'snippets' });
    else if (/^#sd-grid/.test(raw)) setView({ kind: 'grid' });
  }, [openHostTerminal]);

  const refreshHosts = useCallback(async (): Promise<void> => {
    try {
      const { hosts: list } = await api.listHosts();
      setHosts(list);
      const raw = bootHashRef.current;
      if (raw !== null) {
        bootHashRef.current = null;
        applyHashNav(raw, list);
      }
    } catch (error) {
      showBanner('err', error instanceof Error ? error.message : String(error));
    }
  }, [applyHashNav, showBanner]);

  const hostsRef = useRef<readonly HostEntry[]>([]);
  useEffect(() => { hostsRef.current = hosts; }, [hosts]);

  useEffect(() => {
    const onHash = (): void => {
      if (location.hash.startsWith('#sd-')) applyHashNav(location.hash, hostsRef.current);
    };
    window.addEventListener('hashchange', onHash);
    return () => window.removeEventListener('hashchange', onHash);
  }, [applyHashNav]);

  // 卡片 / 趋势视图 + 可见时:按周期自动刷新快照与告警
  useEffect(() => {
    if (view.kind !== 'grid' && view.kind !== 'trend') return undefined;
    void refreshHosts();
    void refreshStatuses(false);
    if (props.visible) void refreshAlerts();
    if (!props.visible || refreshSec <= 0) return undefined;
    const timer = setInterval(() => {
      if (document.visibilityState !== 'hidden') {
        void refreshStatuses(false);
        void refreshAlerts();
      }
    }, refreshSec * 1000);
    return () => clearInterval(timer);
  }, [view.kind, props.visible, refreshSec, refreshHosts, refreshStatuses, refreshAlerts]);

  // 采集设置(一次性拉取)
  useEffect(() => {
    void api.getMetricsSettings().then((r) => setSettings(r.settings)).catch(() => { /* 忽略 */ });
  }, []);

  // 趋势序列
  const loadSeries = useCallback(async (): Promise<void> => {
    if (!customReady) return;
    setTrendLoading(true);
    try {
      const r = await api.getMetricSeries({
        range: trendRange,
        bucket: trendBucket === 'auto' ? 'auto' : (trendBucket as never),
        from: customFromMs,
        to: customToMs,
      });
      const map: Record<string, HostMetricSeries> = {};
      for (const s of r.series) map[s.hostId] = s;
      setSeriesMap(map);
      setTrendMeta({ from: r.from, to: r.to, bucketUsed: r.bucketUsed });
      setTrendError(null);
    } catch (error) {
      setTrendError(error instanceof Error ? error.message : String(error));
    } finally {
      setTrendLoading(false);
    }
  }, [trendRange, trendBucket, customFromMs, customToMs, customReady]);

  useEffect(() => {
    if (view.kind !== 'trend') return undefined;
    if (!customReady) return undefined;
    void loadSeries();
    if (!props.visible) return undefined;
    const timer = setInterval(() => {
      if (document.visibilityState !== 'hidden') void loadSeries();
    }, 30_000);
    return () => clearInterval(timer);
  }, [view.kind, props.visible, customReady, loadSeries]);

  const counts = useMemo(() => summarizeHostCounts(hosts, statuses), [hosts, statuses]);
  const unreadAlerts = useMemo(
    () => alerts.filter((a) => !dismissedAlerts.has(getAlertKey(a)) && a.kind !== 'recovered'),
    [alerts, dismissedAlerts],
  );

  // 同步原生侧栏标题徽标
  useEffect(() => {
    publishDeckBadge({
      total: counts.total,
      online: counts.online,
      offline: counts.offline,
      alertCount: unreadAlerts.length,
    });
  }, [counts.total, counts.online, counts.offline, unreadAlerts.length]);

  const runTest = useCallback(async (host: HostEntry): Promise<void> => {
    setBusyId(host.id);
    setBanner(null);
    try {
      const r = await api.testHost(host.id);
      if (r.ok) showBanner('ok', `✓ ${host.name} 连接成功 (${String(r.latencyMs ?? '?')}ms)`);
      else showBanner('err', `✗ ${host.name}: ${r.error ?? '连接失败'}`);
    } catch (error) {
      showBanner('err', error instanceof Error ? error.message : String(error));
    } finally {
      setBusyId(null);
    }
  }, [showBanner]);

  const runDelete = useCallback(async (host: HostEntry): Promise<void> => {
    setBusyId(host.id);
    try {
      await api.deleteHost(host.id);
      setTermState((prev) => removeHostTerminalTabs(prev.tabs, prev.activeTabId, host.id));
      await refreshHosts();
      void refreshStatuses(false);
      if (view.kind === 'trend') void loadSeries();
      setView((cur) => (cur.kind === 'trend' ? cur : { kind: 'grid' }));
      showBanner('ok', `已删除 ${host.name}`);
    } catch (error) {
      showBanner('err', error instanceof Error ? error.message : String(error));
    } finally {
      setBusyId(null);
    }
  }, [refreshHosts, refreshStatuses, view.kind, loadSeries, showBanner]);

  const manualProbe = useCallback(async (): Promise<void> => {
    setProbing(true);
    try {
      await refreshStatuses(true);
      if (props.visible) void refreshAlerts();
    } finally {
      setProbing(false);
    }
  }, [refreshStatuses, refreshAlerts, props.visible]);

  const changeRefresh = useCallback((sec: number): void => {
    setRefreshSec(sec);
    saveRefreshSec(sec);
  }, []);

  const changeSort = useCallback((mode: HostSortMode): void => {
    setSortBy(mode);
    saveHostSort(mode);
  }, []);

  const handleTogglePin = useCallback((hostId: string): void => {
    setPinnedIds((prev) => {
      const next = togglePinId(prev, hostId);
      savePinnedHostIds(next);
      return next;
    });
  }, []);

  const changeTrendRange = useCallback((r: TrendRangePref): void => {
    setTrendRange(r);
    saveTrendRange(r);
  }, []);

  const changeTrendBucket = useCallback((b: string): void => {
    setTrendBucket(b);
    saveTrendBucket(b);
  }, []);

  const changeCollect = useCallback(async (sec: number): Promise<void> => {
    try {
      const r = await api.patchMetricsSettings({ collectIntervalSec: sec as MetricsSettings['collectIntervalSec'] });
      setSettings(r.settings);
      showBanner('ok', `✓ 采集周期已改为 ${String(sec)} 秒，主机侧立即生效`);
    } catch (error) {
      showBanner('err', error instanceof Error ? error.message : String(error));
    }
  }, [showBanner]);

  const toggleGlobalRecording = useCallback(async (): Promise<void> => {
    const nextRec = settings?.recording === false;
    try {
      const r = await api.patchMetricsSettings({ recording: nextRec });
      setSettings(r.settings);
      showBanner('ok', nextRec ? '✓ 已恢复全局趋势记录' : '已暂停全局趋势记录');
    } catch (error) {
      showBanner('err', error instanceof Error ? error.message : String(error));
    }
  }, [settings, showBanner]);

  const toggleHostRecording = useCallback(async (hostId: string): Promise<void> => {
    const currentPaused = settings?.pausedHostIds ?? [];
    const isPaused = currentPaused.includes(hostId);
    const nextPaused = isPaused
      ? currentPaused.filter((id) => id !== hostId)
      : [...currentPaused, hostId];
    try {
      const r = await api.patchMetricsSettings({ pausedHostIds: nextPaused });
      setSettings(r.settings);
    } catch (error) {
      showBanner('err', error instanceof Error ? error.message : String(error));
    }
  }, [settings, showBanner]);

  const toggleBrowserNotify = useCallback(async (): Promise<void> => {
    if (!notifyEnabled) {
      if (typeof Notification !== 'undefined' && Notification.permission === 'default') {
        try {
          const perm = await Notification.requestPermission();
          if (perm !== 'granted') {
            showBanner('err', '浏览器未授予桌面通知权限');
            return;
          }
        } catch { /* ignore */ }
      }
      setNotifyEnabled(true);
      saveAlertNotify(true);
    } else {
      setNotifyEnabled(false);
      saveAlertNotify(false);
    }
  }, [notifyEnabled, showBanner]);

  const toggleServerAlerts = useCallback(async (): Promise<void> => {
    if (alertConfig === null) return;
    try {
      const r = await api.patchAlertConfig({ enabled: !alertConfig.enabled });
      setAlertConfig(r.config);
    } catch (error) {
      showBanner('err', error instanceof Error ? error.message : String(error));
    }
  }, [alertConfig, showBanner]);

  const allTags = useMemo(() => collectAllTags(hosts), [hosts]);
  const visibleHosts = useMemo(
    () => filterAndSortHosts(hosts, statuses, { query: searchQuery, tag: activeTag, sort: sortBy, pinnedIds }),
    [hosts, statuses, searchQuery, activeTag, sortBy, pinnedIds],
  );
  const hostNameById = useMemo(() => {
    const m = new Map<string, string>();
    for (const h of hosts) m.set(h.id, h.name);
    return m;
  }, [hosts]);

  const pinnedSet = useMemo(() => new Set(pinnedIds), [pinnedIds]);
  const pausedSet = useMemo(() => new Set(settings?.pausedHostIds ?? []), [settings]);

  // ---------- 标题与趋势元信息 ----------
  const title = view.kind === 'grid'
    ? '服务器'
    : view.kind === 'import'
      ? '导入 SSH 配置'
      : view.kind === 'trend'
        ? '趋势'
        : view.kind === 'tunnels'
          ? '端口转发'
          : view.kind === 'snippets'
            ? '命令片段与批量'
            : view.kind === 'sftp'
              ? `文件 · ${view.host.name}`
              : view.kind === 'inspect'
                ? `诊断 · ${view.host.name}`
                : view.kind === 'form'
                  ? (view.host !== undefined ? '编辑主机' : '添加服务器')
                  : '终端';

  const bucketUsedText = trendMeta !== null
    ? ({ '10s': '10 秒', '30s': '30 秒', '1m': '1 分钟', '5m': '5 分钟', '15m': '15 分钟', '1h': '1 小时' } as Record<string, string>)[trendMeta.bucketUsed] ?? trendMeta.bucketUsed
    : null;

  const dataStart = useMemo(() => {
    let min: number | undefined;
    for (const s of Object.values(seriesMap)) {
      for (const p of s.points) {
        if (min === undefined || p.t < min) min = p.t;
      }
    }
    return min;
  }, [seriesMap]);

  const bucketUsedMs = trendMeta !== null
    ? BUCKET_MS[trendMeta.bucketUsed as keyof typeof BUCKET_MS] ?? 30_000
    : 30_000;
  const sparklineBucketMs = resolveSparklineBucketMs(bucketUsedMs, settings?.collectIntervalSec);
  const showDataStart = dataStart !== undefined
    && trendMeta !== null
    && dataStart - trendMeta.from > sparklineBucketMs * 3;

  const activeTabObj = terminalTabs.find((t) => t.tabId === activeTabId) ?? null;

  return (
    <div className="sd-app">
      {/* 顶部应用工具栏(终端视图下不显示第二条应用工具栏) */}
      {view.kind !== 'terminal' ? (
        <div className="sd-toolbar">
          {view.kind !== 'grid' ? (
            <button type="button" className="sd-btn" onClick={() => setView({ kind: 'grid' })}>
              <IconBack size={13} /> 卡片
            </button>
          ) : null}
          <h2>{title}</h2>
          <div className="sd-toolbar-actions">
            {view.kind === 'grid' ? (
              <>
                <select
                  className="sd-select"
                  value={refreshSec}
                  onChange={(e) => changeRefresh(Number(e.target.value))}
                  title="状态刷新周期(读主机侧快照)"
                  aria-label="状态刷新周期"
                >
                  <option value={0}>手动</option>
                  <option value={10}>10s</option>
                  <option value={15}>15s</option>
                  <option value={30}>30s</option>
                  <option value={60}>60s</option>
                </select>
                <button type="button" className="sd-btn" disabled={probing} onClick={() => void manualProbe()} title="立即探测所有主机">
                  {probing ? <><i className="sd-spin" /> 探测中</> : <><IconRefresh size={13} /> 刷新</>}
                </button>
                <button
                  type="button"
                  className="sd-btn"
                  disabled={probing}
                  onClick={() => { setBanner(null); setView({ kind: 'import' }); }}
                  title="只读检测 ~/.ssh/config，预览并确认后导入"
                >
                  <IconImport size={13} /> 导入
                </button>
                <button type="button" className="sd-btn primary" onClick={() => setView({ kind: 'form' })}>
                  <IconPlus size={13} /> 添加
                </button>
              </>
            ) : null}
            {view.kind === 'trend' ? (
              <button type="button" className="sd-btn" disabled={trendLoading} onClick={() => void loadSeries()}>
                {trendLoading ? <><i className="sd-spin" /> 加载中</> : <><IconRefresh size={13} /> 刷新</>}
              </button>
            ) : null}
          </div>
        </div>
      ) : null}

      {/* 多终端保活活动标签栏(在卡片/趋势/终端视图均可 1 键直达或新建) */}
      <TerminalTabsBar
        tabs={terminalTabs}
        activeTabId={activeTabId}
        viewingTerminal={view.kind === 'terminal'}
        onSelect={handleSelectTerminalTab}
        onClose={handleCloseTerminalTab}
        onDuplicateActive={activeTabObj !== null ? () => {
          const host = hosts.find((h) => h.id === activeTabObj.hostId);
          if (host !== undefined) openHostTerminal(host, true);
        } : undefined}
      />

      {/* 卡片视图顶部摘要与快捷入口栏 */}
      {view.kind === 'grid' ? (
        <div className="sd-summary-bar">
          <span className="sd-summary-stat">
            <span className={`sd-dot ${counts.offline > 0 ? 'offline' : counts.online > 0 ? 'online' : 'unknown'}`} />
            在线 <strong>{counts.online}/{counts.total}</strong>
            {counts.offline > 0 ? <> · 离线 <span className="sd-stat-off">{counts.offline}</span></> : null}
          </span>
          {unreadAlerts.length > 0 ? (
            <button
              type="button"
              className="sd-alert-pill"
              onClick={() => setAlertsPanelOpen((v) => !v)}
              title="查看告警记录"
            >
              <IconAlert size={11} /> {unreadAlerts.length} 告警
            </button>
          ) : alerts.length > 0 || alertConfig !== null ? (
            <button
              type="button"
              className={`sd-btn ghost sm icon-only${alertsPanelOpen ? ' active' : ''}`}
              onClick={() => setAlertsPanelOpen((v) => !v)}
              title="告警历史与设置"
              aria-label="告警"
            >
              <IconAlert size={12} />
            </button>
          ) : null}
          <div className="sd-nav-pills">
            <button type="button" className="sd-btn sm" onClick={() => setView({ kind: 'trend' })}>
              <IconTrend size={12} /> 趋势
            </button>
            <button type="button" className="sd-btn sm" onClick={() => setView({ kind: 'tunnels' })}>
              <IconTunnel size={12} /> 转发
            </button>
            <button type="button" className="sd-btn sm" onClick={() => { ensureSnippetsLoaded(); setView({ kind: 'snippets' }); }}>
              <IconSnippet size={12} /> 片段/批量
            </button>
          </div>
        </div>
      ) : null}

      {/* 可关闭的告警横条(非展开态时提示最新未读告警) */}
      {view.kind === 'grid' && !alertsPanelOpen && unreadAlerts.length > 0 ? (
        <div className="sd-alert-strip" role="status">
          <IconAlert size={13} />
          <span
            className="sd-alert-strip-text"
            style={{ cursor: 'pointer' }}
            onClick={() => setAlertsPanelOpen(true)}
            title={formatAlertBannerText(unreadAlerts[0])}
          >
            {formatAlertBannerText(unreadAlerts[0])}
            {unreadAlerts.length > 1 ? ` (+${String(unreadAlerts.length - 1)} 条)` : ''}
          </span>
          <button
            type="button"
            className="sd-msg-close"
            aria-label="忽略告警"
            title="忽略当前告警"
            onClick={() => setDismissedAlerts((prev) => {
              const next = new Set(prev);
              for (const ev of unreadAlerts) next.add(getAlertKey(ev));
              return next;
            })}
          >
            <IconClose size={12} />
          </button>
        </div>
      ) : null}

      {/* 告警展开面板 */}
      {view.kind === 'grid' && alertsPanelOpen ? (
        <div className="sd-alert-panel">
          <div className="sd-alert-panel-head">
            <strong style={{ fontSize: 11.5 }}>告警中心 ({alerts.length})</strong>
            <div style={{ display: 'inline-flex', alignItems: 'center', gap: 6, flexWrap: 'wrap' }}>
              {alertConfig !== null ? (
                <button type="button" className={`sd-btn sm${alertConfig.enabled ? ' active' : ''}`} onClick={() => void toggleServerAlerts()}>
                  {alertConfig.enabled ? '服务端告警: 开' : '服务端告警: 关'}
                </button>
              ) : null}
              <button type="button" className={`sd-btn sm${notifyEnabled ? ' active' : ''}`} onClick={() => void toggleBrowserNotify()}>
                {notifyEnabled ? '桌面通知: 开' : '桌面通知: 关'}
              </button>
              <button type="button" className="sd-btn ghost sm icon-only" onClick={() => setAlertsPanelOpen(false)} aria-label="收起告警面板">
                <IconClose size={12} />
              </button>
            </div>
          </div>
          {alerts.length === 0 ? (
            <div className="sd-hint">暂无告警事件。</div>
          ) : (
            alerts.slice(0, 12).map((ev) => {
              const ts = getAlertTimestamp(ev);
              const cls = ev.kind === 'recovered' ? 'recovered' : ev.kind === 'offline' ? 'crit' : 'warn';
              return (
                <div key={getAlertKey(ev)} className={`sd-alert-item ${cls}`}>
                  <span className="sd-alert-time">{ts > 0 ? fmtClock(ts) : '—'}</span>
                  <span className="sd-alert-msg"><strong>{ev.hostName}</strong> · {formatAlertDetailBody(ev)}</span>
                </div>
              );
            })
          )}
        </div>
      ) : null}

      {/* 卡片视图搜索 / 标签 / 排序控制条 */}
      {view.kind === 'grid' && hosts.length > 0 ? (
        <div className="sd-filter-bar">
          <div className="sd-filter-row">
            <div className="sd-search-box">
              <IconSearch size={13} />
              <input
                className="sd-search-input"
                value={searchQuery}
                placeholder="搜索主机名 / IP / 用户 / 标签 / 备注…"
                aria-label="搜索主机"
                onChange={(e) => setSearchQuery(e.target.value)}
              />
              {searchQuery.length > 0 ? (
                <button type="button" className="sd-search-clear" onClick={() => setSearchQuery('')} aria-label="清空搜索">
                  <IconClose size={12} />
                </button>
              ) : null}
            </div>
            <select
              className="sd-select"
              value={sortBy}
              onChange={(e) => changeSort(e.target.value as HostSortMode)}
              title="卡片排序方式(置顶主机始终优先)"
              aria-label="排序方式"
            >
              <option value="default">默认排序</option>
              <option value="offline">离线优先</option>
              <option value="cpu">CPU 高→低</option>
              <option value="name">名称排序</option>
            </select>
          </div>
          {allTags.length > 0 ? (
            <div className="sd-tag-filters" role="group" aria-label="按标签筛选">
              <button
                type="button"
                className={`sd-tag-pill${activeTag === null ? ' active' : ''}`}
                onClick={() => setActiveTag(null)}
              >
                全部 ({hosts.length})
              </button>
              {allTags.map((tag) => (
                <button
                  key={tag}
                  type="button"
                  className={`sd-tag-pill${activeTag === tag ? ' active' : ''}`}
                  onClick={() => setActiveTag((cur) => (cur === tag ? null : tag))}
                >
                  {tag}
                </button>
              ))}
            </div>
          ) : null}
        </div>
      ) : null}

      {/* 趋势控制栏 */}
      {view.kind === 'trend' ? (
        <div className="sd-trend-bar">
          <label className="sd-tb-item">窗口
            <select value={trendRange} onChange={(e) => changeTrendRange(e.target.value as TrendRangePref)}>
              <option value="1h">1 小时</option>
              <option value="24h">24 小时</option>
              <option value="7d">一周</option>
              <option value="30d">一个月</option>
              <option value="custom">自定义</option>
            </select>
          </label>
          <label className="sd-tb-item">粒度
            <select value={trendBucket} onChange={(e) => changeTrendBucket(e.target.value)}>
              <option value="auto">自动</option>
              <option value="10s">10 秒</option>
              <option value="30s">30 秒</option>
              <option value="1m">1 分钟</option>
              <option value="5m">5 分钟</option>
              <option value="15m">15 分钟</option>
              <option value="1h">1 小时</option>
            </select>
          </label>
          {trendRange === 'custom' ? (
            <>
              <label className="sd-tb-item">起
                <input type="datetime-local" value={customFrom} onChange={(e) => setCustomFrom(e.target.value)} />
              </label>
              <label className="sd-tb-item">止
                <input type="datetime-local" value={customTo} onChange={(e) => setCustomTo(e.target.value)} />
              </label>
            </>
          ) : null}
          <label className="sd-tb-item" title="主机侧采集周期(常驻,与面板是否打开无关)">采集
            <select
              value={String(settings?.collectIntervalSec ?? 10)}
              onChange={(e) => void changeCollect(Number(e.target.value))}
            >
              <option value="10">10 秒</option>
              <option value="30">30 秒</option>
              <option value="60">1 分钟</option>
              <option value="300">5 分钟</option>
            </select>
          </label>
          <button
            type="button"
            className={`sd-btn sm${settings?.recording === false ? ' active' : ''}`}
            onClick={() => void toggleGlobalRecording()}
            title={settings?.recording === false ? '恢复所有主机趋势记录' : '暂停全局趋势记录'}
          >
            {settings?.recording === false ? <><IconPlay size={11} /> 恢复记录</> : <><IconPause size={11} /> 暂停记录</>}
          </button>
          <span className="sd-tb-meta">
            {trendError !== null
              ? <span style={{ color: 'var(--sd-danger-text)' }}>✗ {trendError}</span>
              : trendMeta !== null
                ? `${fmtClock(trendMeta.from)} → ${fmtClock(trendMeta.to)} · 粒度 ${bucketUsedText ?? '—'}${showDataStart ? ` · 数据自 ${fmtClock(dataStart ?? 0)} 起` : ''}${settings?.recording === false ? ' · 全局已暂停' : ''}`
                : (customReady ? '加载中…' : '请选择有效的自定义起止时间')}
          </span>
        </div>
      ) : null}

      {/* 可关闭全局状态横幅 */}
      {banner !== null && view.kind !== 'terminal' ? (
        <div className="sd-banner-wrap">
          <div className={`sd-msg ${banner.kind}`} role="status">
            <span className="sd-msg-text">{banner.text}</span>
            <button type="button" className="sd-msg-close" onClick={() => setBanner(null)} aria-label="关闭提示">
              <IconClose size={12} />
            </button>
          </div>
        </div>
      ) : null}

      {/* 卡片网格视图 */}
      {view.kind === 'grid' ? (
        <div className="sd-body">
          {hosts.length === 0 ? (
            <div className="sd-empty">
              还没有服务器。<br />点右上角「添加」手工录入，或用「导入」只读检测 SSH 配置后勾选确认。
            </div>
          ) : visibleHosts.length === 0 ? (
            <div className="sd-empty">
              没有匹配「{searchQuery || activeTag}」的服务器。<br />
              <button type="button" className="sd-btn" style={{ marginTop: 8 }} onClick={() => { setSearchQuery(''); setActiveTag(null); }}>
                清除筛选条件
              </button>
            </div>
          ) : (
            <div className="sd-grid">
              {visibleHosts.map((h) => (
                <ServerCard
                  key={h.id}
                  host={h}
                  status={statuses[h.id]}
                  jumpName={h.jumpHostId ? hostNameById.get(h.jumpHostId) : undefined}
                  pinned={pinnedSet.has(h.id)}
                  busy={busyId === h.id}
                  onTogglePin={() => handleTogglePin(h.id)}
                  onTerminal={() => openHostTerminal(h, false)}
                  onSftp={() => setView({ kind: 'sftp', host: h })}
                  onInspect={() => setView({ kind: 'inspect', host: h })}
                  onTest={() => void runTest(h)}
                  onEdit={() => setView({ kind: 'form', host: h })}
                  onDelete={() => void runDelete(h)}
                />
              ))}
            </div>
          )}
        </div>
      ) : null}

      {/* 趋势视图 */}
      {view.kind === 'trend' ? (
        <div className="sd-body">
          {hosts.length === 0 ? (
            <div className="sd-empty">还没有服务器。先回卡片视图添加或导入。</div>
          ) : (
            <div className="sd-tgrid">
              {hosts.map((h) => (
                <TrendCard
                  key={h.id}
                  host={h}
                  status={statuses[h.id]}
                  series={seriesMap[h.id]}
                  from={trendMeta?.from ?? (customReady && customFromMs !== undefined ? customFromMs : Date.now() - 3600_000)}
                  to={trendMeta?.to ?? (customReady && customToMs !== undefined ? customToMs : Date.now())}
                  bucketMs={sparklineBucketMs}
                  paused={pausedSet.has(h.id)}
                  busy={busyId === h.id}
                  onTogglePause={() => void toggleHostRecording(h.id)}
                  onTerminal={() => openHostTerminal(h, false)}
                  onSftp={() => setView({ kind: 'sftp', host: h })}
                  onInspect={() => setView({ kind: 'inspect', host: h })}
                  onTest={() => void runTest(h)}
                  onEdit={() => setView({ kind: 'form', host: h })}
                  onDelete={() => void runDelete(h)}
                />
              ))}
            </div>
          )}
        </div>
      ) : null}

      {/* SSH 导入视图 */}
      {view.kind === 'import' ? (
        <ImportView onCancel={() => setView({ kind: 'grid' })} onImported={() => { void refreshHosts(); }} />
      ) : null}

      {/* 新增/编辑主机表单 */}
      {view.kind === 'form' ? (
        <div className="sd-body">
          <HostForm
            initial={view.host}
            hosts={hosts}
            onCancel={() => setView({ kind: 'grid' })}
            onSaved={(host) => { showBanner('ok', `✓ 已保存 ${host.name}`); setView({ kind: 'grid' }); void refreshHosts(); }}
          />
        </div>
      ) : null}

      {/* Batch 3: SFTP 文件管理 */}
      {view.kind === 'sftp' ? (
        <SftpView host={view.host} onBack={() => setView({ kind: 'grid' })} />
      ) : null}

      {/* Batch 3: 主机诊断 */}
      {view.kind === 'inspect' ? (
        <InspectView host={view.host} onBack={() => setView({ kind: 'grid' })} />
      ) : null}

      {/* Batch 3: 端口转发 */}
      {view.kind === 'tunnels' ? (
        <TunnelsView hosts={hosts} />
      ) : null}

      {/* Batch 3: 命令片段与多机批量执行 */}
      {view.kind === 'snippets' ? (
        <SnippetsView hosts={hosts} statuses={statuses} snippets={snippets} onSnippetsChange={setSnippets} />
      ) : null}

      {/* 多终端保活层:始终挂载,仅通过 CSS display:none 切换可见性 */}
      {terminalTabs.length > 0 ? (
        <div className={view.kind === 'terminal' ? 'sd-term-dock' : 'sd-term-dock hidden'}>
          {terminalTabs.map((tab) => {
            const isTabActive = view.kind === 'terminal' && activeTabId === tab.tabId;
            return (
              <div key={tab.tabId} className={isTabActive ? 'sd-term-slot' : 'sd-term-slot hidden'}>
                <TerminalPane
                  tabId={tab.tabId}
                  hostId={tab.hostId}
                  name={tab.name}
                  endpoint={tab.endpoint}
                  active={isTabActive}
                  status={tab.status}
                  reconnectSeq={tab.reconnectSeq}
                  snippets={snippets}
                  onStatusChange={(st) => handleTabStatusChange(tab.tabId, st)}
                  onReconnect={() => handleTabReconnect(tab.tabId)}
                  onCloseTab={() => handleCloseTerminalTab(tab.tabId)}
                  onBack={() => setView({ kind: 'grid' })}
                />
              </div>
            );
          })}
        </div>
      ) : null}
    </div>
  );
}

// ---------- 卡片视图 ----------

function dotClass(state: HostStatus['state'] | undefined): string {
  switch (state) {
    case 'online': return 'sd-dot online';
    case 'offline': return 'sd-dot offline';
    case 'probing': return 'sd-dot probing';
    default: return 'sd-dot unknown';
  }
}

function Meter(props: {
  label: string;
  value?: number;
  usedBytes?: number;
  totalBytes?: number;
}): ReactNode {
  const v = props.value;
  const cls = v === undefined ? '' : valueClass(v);
  const text = formatMeterValue(v, props.usedBytes, props.totalBytes);
  return (
    <div className="sd-meter" title={text}>
      <b>{props.label}</b>
      <span className="sd-bar"><i className={cls} style={{ width: `${v === undefined ? 0 : Math.min(100, v)}%` }} /></span>
      <span className="sd-meter-val">{text}</span>
    </div>
  );
}

function NetLine(props: { label: string; left: string; right: string; title: string }): ReactNode {
  return (
    <div className="sd-meter sd-net" title={props.title}>
      <b>{props.label}</b>
      <span className="sd-net-val">↓ {props.left}</span>
      <span className="sd-net-val">↑ {props.right}</span>
    </div>
  );
}

function CardFooterActions(props: {
  hostName: string;
  offline: boolean;
  busy: boolean;
  onTerminal: () => void;
  onSftp: () => void;
  onInspect: () => void;
  onTest: () => void;
  onEdit: () => void;
  onDelete: () => void;
}): ReactNode {
  const [confirming, setConfirming] = useState(false);

  if (confirming) {
    return (
      <div className="sd-card-foot">
        <span className="sd-confirm-inline" style={{ flex: 1 }}>
          <span style={{ flex: 1, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
            确认删除「{props.hostName}」及其趋势记录？
          </span>
          <button
            type="button"
            className="sd-btn danger-solid sm"
            disabled={props.busy}
            onClick={() => { setConfirming(false); props.onDelete(); }}
          >
            删除
          </button>
          <button type="button" className="sd-btn sm" onClick={() => setConfirming(false)}>
            取消
          </button>
        </span>
      </div>
    );
  }

  return (
    <div className="sd-card-foot">
      <button
        type="button"
        className="sd-btn primary sm"
        disabled={props.busy || props.offline}
        onClick={props.onTerminal}
        title={props.offline ? '主机当前离线' : '打开交互终端'}
      >
        <IconTerminal size={12} /> 终端
      </button>
      <button
        type="button"
        className="sd-btn sm"
        disabled={props.busy || props.offline}
        onClick={props.onSftp}
        title={props.offline ? '主机当前离线' : 'SFTP 文件管理'}
      >
        <IconFolder size={12} /> 文件
      </button>
      <button
        type="button"
        className="sd-btn sm"
        disabled={props.busy || props.offline}
        onClick={props.onInspect}
        title={props.offline ? '主机当前离线' : '按需主机诊断'}
      >
        <IconActivity size={12} /> 详情
      </button>
      <span className="sd-card-foot-right">
        <button type="button" className="sd-btn sm" disabled={props.busy} onClick={props.onTest} title="测试 SSH 连通性">
          {props.busy ? <i className="sd-spin" /> : '测试'}
        </button>
        <button type="button" className="sd-btn ghost sm icon-only" onClick={props.onEdit} title="编辑主机" aria-label="编辑">
          <IconEdit size={13} />
        </button>
        <button type="button" className="sd-btn ghost danger sm icon-only" disabled={props.busy} onClick={() => setConfirming(true)} title="删除主机" aria-label="删除">
          <IconTrash size={13} />
        </button>
      </span>
    </div>
  );
}

function ServerCard(props: {
  host: HostEntry;
  status?: HostStatus;
  jumpName?: string;
  pinned: boolean;
  busy: boolean;
  onTogglePin: () => void;
  onTerminal: () => void;
  onSftp: () => void;
  onInspect: () => void;
  onTest: () => void;
  onEdit: () => void;
  onDelete: () => void;
}): ReactNode {
  const { host, status } = props;
  return (
    <div className={`sd-card${props.pinned ? ' pinned' : ''}`}>
      <div className="sd-card-head">
        <span className={dotClass(status?.state)} title={status?.state ?? 'unknown'} />
        <span className="sd-name" title={host.name}>{host.name}</span>
        {props.jumpName ? (
          <span className="sd-tag jump" title={`经由跳板机 ${props.jumpName}`}>via {props.jumpName}</span>
        ) : null}
        {(host.tags ?? []).slice(0, 2).map((t) => <span key={t} className="sd-tag">{t}</span>)}
        <button
          type="button"
          className={`sd-pin-btn${props.pinned ? ' pinned' : ''}`}
          onClick={props.onTogglePin}
          title={props.pinned ? '取消置顶' : '置顶此主机'}
          aria-label={props.pinned ? `取消置顶 ${host.name}` : `置顶 ${host.name}`}
        >
          <IconPin size={13} filled={props.pinned} />
        </button>
      </div>
      <div className="sd-line">{host.username}@{host.host}:{String(host.port)}</div>
      {host.notes && host.notes.trim().length > 0 ? (
        <div className="sd-notes" title={host.notes}>{host.notes}</div>
      ) : null}
      <div className="sd-line">
        {status?.osName ?? '系统未知'}
        {status?.uptimeText !== undefined && status.uptimeText.length > 0 ? ` · 已运行 ${status.uptimeText}` : ''}
        {status?.cores !== undefined ? ` · ${String(status.cores)} 核` : ''}
        {status?.latencyMs !== undefined ? ` · ${String(status.latencyMs)}ms` : ''}
      </div>
      {status?.state === 'offline' && status.error !== undefined ? (
        <div className="sd-line err" title={status.error}>
          ✗ {status.error.length > 64 ? `${status.error.slice(0, 64)}…` : status.error}
        </div>
      ) : null}
      <div className="sd-meters">
        <Meter label="CPU" value={status?.cpuPercent} />
        <Meter label="内存" value={status?.memPercent} usedBytes={status?.memUsedBytes} totalBytes={status?.memTotalBytes} />
        <Meter label="磁盘" value={status?.diskPercent} usedBytes={status?.diskUsedBytes} totalBytes={status?.diskTotalBytes} />
        <NetLine
          label="网速"
          left={formatBps(status?.netRxBps)}
          right={formatBps(status?.netTxBps)}
          title="实时接收 / 发送"
        />
        <NetLine
          label="本月"
          left={formatBytes(status?.monthRxBytes)}
          right={formatBytes(status?.monthTxBytes)}
          title={status?.monthKey !== undefined ? `本月累计 ${status.monthKey}（接收 / 发送）` : '本月累计接收 / 发送'}
        />
      </div>
      <CardFooterActions
        hostName={host.name}
        offline={status?.state === 'offline'}
        busy={props.busy}
        onTerminal={props.onTerminal}
        onSftp={props.onSftp}
        onInspect={props.onInspect}
        onTest={props.onTest}
        onEdit={props.onEdit}
        onDelete={props.onDelete}
      />
    </div>
  );
}

// ---------- 趋势视图 ----------

function TrendMetric(props: {
  label: string;
  series?: HostMetricSeries;
  field: 'cpu' | 'mem' | 'disk';
  from: number;
  to: number;
  bucketMs: number;
  linkedHoverT: number | null;
  onHoverChange: (t: number | null) => void;
}): ReactNode {
  const sum = props.series !== undefined ? props.series[props.field] : undefined;
  const latest = sum?.latest;
  const tip = sum !== undefined && sum.samples > 0
    ? `最高 ${fmtPct(sum.max)} · 最低 ${fmtPct(sum.min)} · 样本 ${String(sum.samples)}`
    : '暂无历史样本(记录开启后约一个采集周期出现第一个点)';
  return (
    <div className="sd-tmetric" title={tip}>
      <div className="sd-tmetric-head">
        <b>{props.label}</b>
        <span className="sd-tval">现 {fmtPct(latest)}</span>
        <span className="sd-tval dim">均 {fmtPct(sum?.avg)}</span>
      </div>
      <Sparkline
        points={props.series?.points ?? []}
        field={props.field}
        from={props.from}
        to={props.to}
        bucketMs={props.bucketMs}
        height={44}
        grid
        linkedHoverT={props.linkedHoverT}
        onHoverChange={props.onHoverChange}
      />
    </div>
  );
}

function TrendNetMetric(props: {
  series?: HostMetricSeries;
  from: number;
  to: number;
  bucketMs: number;
  linkedHoverT: number | null;
  onHoverChange: (t: number | null) => void;
}): ReactNode {
  const rxLatest = props.series?.netRx?.latest;
  const txLatest = props.series?.netTx?.latest;
  return (
    <div className="sd-tmetric" title="实时接收(实线) / 发送(虚线)网络速率趋势">
      <div className="sd-tmetric-head">
        <b>网速</b>
        <span className="sd-tval rx">↓ {formatBps(rxLatest)}</span>
        <span className="sd-tval tx">↑ {formatBps(txLatest)}</span>
      </div>
      <NetSparkline
        points={props.series?.points ?? []}
        from={props.from}
        to={props.to}
        bucketMs={props.bucketMs}
        height={44}
        grid
        linkedHoverT={props.linkedHoverT}
        onHoverChange={props.onHoverChange}
      />
    </div>
  );
}

function TrendCard(props: {
  host: HostEntry;
  status?: HostStatus;
  series?: HostMetricSeries;
  from: number;
  to: number;
  bucketMs: number;
  paused: boolean;
  busy: boolean;
  onTogglePause: () => void;
  onTerminal: () => void;
  onSftp: () => void;
  onInspect: () => void;
  onTest: () => void;
  onEdit: () => void;
  onDelete: () => void;
}): ReactNode {
  const { host, status } = props;
  const [linkedHoverT, setLinkedHoverT] = useState<number | null>(null);

  return (
    <div className="sd-card sd-tcard">
      <div className="sd-card-head">
        <span className={dotClass(status?.state)} title={status?.state ?? 'unknown'} />
        <span className="sd-name" title={host.name}>{host.name}</span>
        {props.paused ? <span className="sd-tag jump">已暂停</span> : null}
        {(host.tags ?? []).slice(0, 2).map((t) => <span key={t} className="sd-tag">{t}</span>)}
        <button
          type="button"
          className={`sd-btn ghost sm icon-only${props.paused ? ' active' : ''}`}
          onClick={props.onTogglePause}
          title={props.paused ? '恢复此主机的趋势记录' : '暂停此主机的趋势记录'}
          aria-label={props.paused ? `恢复 ${host.name} 记录` : `暂停 ${host.name} 记录`}
        >
          {props.paused ? <IconPlay size={12} /> : <IconPause size={12} />}
        </button>
      </div>
      <div className="sd-line">
        {host.username}@{host.host}:{String(host.port)}
        {status?.latencyMs !== undefined ? ` · ${String(status.latencyMs)}ms` : ''}
      </div>
      <div className="sd-tmetrics">
        <TrendMetric label="CPU" series={props.series} field="cpu" from={props.from} to={props.to} bucketMs={props.bucketMs} linkedHoverT={linkedHoverT} onHoverChange={setLinkedHoverT} />
        <TrendMetric label="内存" series={props.series} field="mem" from={props.from} to={props.to} bucketMs={props.bucketMs} linkedHoverT={linkedHoverT} onHoverChange={setLinkedHoverT} />
        <TrendMetric label="磁盘" series={props.series} field="disk" from={props.from} to={props.to} bucketMs={props.bucketMs} linkedHoverT={linkedHoverT} onHoverChange={setLinkedHoverT} />
        <TrendNetMetric series={props.series} from={props.from} to={props.to} bucketMs={props.bucketMs} linkedHoverT={linkedHoverT} onHoverChange={setLinkedHoverT} />
      </div>
      <div className="sd-taxis">
        <span>{fmtClock(props.from)}</span>
        <span>{fmtClock(props.to)}</span>
      </div>
      <CardFooterActions
        hostName={host.name}
        offline={status?.state === 'offline'}
        busy={props.busy}
        onTerminal={props.onTerminal}
        onSftp={props.onSftp}
        onInspect={props.onInspect}
        onTest={props.onTest}
        onEdit={props.onEdit}
        onDelete={props.onDelete}
      />
    </div>
  );
}

// ---------- 主机表单 ----------

function HostForm(props: {
  initial?: HostEntry;
  hosts: readonly HostEntry[];
  onCancel: () => void;
  onSaved: (host: HostEntry) => void;
}): ReactNode {
  const editing = props.initial;
  const [name, setName] = useState(editing?.name ?? '');
  const [host, setHost] = useState(editing?.host ?? '');
  const [port, setPort] = useState(String(editing?.port ?? 22));
  const [username, setUsername] = useState(editing?.username ?? '');
  const [auth, setAuth] = useState<HostEntry['auth']>(editing?.auth ?? 'key');
  const [keyPath, setKeyPath] = useState(editing?.keyPath ?? '~/.ssh/id_ed25519');
  const [jumpHostId, setJumpHostId] = useState(() => {
    const id = editing?.jumpHostId;
    return id !== undefined && props.hosts.some((h) => h.id === id) ? id : '';
  });
  const [tags, setTags] = useState((editing?.tags ?? []).join(','));
  const [notes, setNotes] = useState(editing?.notes ?? '');
  const [password, setPassword] = useState('');
  const [passphrase, setPassphrase] = useState('');
  const [sshKeys, setSshKeys] = useState<readonly string[]>([]);
  const [saving, setSaving] = useState(false);
  const [testing, setTesting] = useState(false);
  const [testResult, setTestResult] = useState<{ ok: boolean; text: string } | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    void api.listSshKeys()
      .then((res) => { if (active) setSshKeys(res.keys ?? []); })
      .catch(() => { /* 旧后端无此路由时静默忽略 */ });
    return () => { active = false; };
  }, []);

  const secretDirty = password.length > 0 || passphrase.length > 0;
  const secretHint = editing !== undefined && !secretDirty
    ? (editing.auth === 'password' ? '(留空 = 不修改已存密码)' : '(留空 = 不修改已存口令)')
    : '';

  const buildInput = useCallback((): HostInput | null => {
    const p = Number(port);
    if (host.trim().length === 0 || username.trim().length === 0) {
      setError('主机地址与用户名为必填');
      return null;
    }
    if (!Number.isInteger(p) || p < 1 || p > 65535) {
      setError('端口必须是 1-65535 的整数');
      return null;
    }
    return {
      name: name.trim(),
      host: host.trim(),
      port: p,
      username: username.trim(),
      auth,
      keyPath: auth === 'key' ? keyPath.trim() : undefined,
      jumpHostId: jumpHostId || null,
      tags: tags.split(',').map((t) => t.trim()).filter(Boolean),
      notes: notes.trim(),
      ...(password.length > 0 ? { password } : {}),
      ...(passphrase.length > 0 ? { passphrase } : {}),
    };
  }, [name, host, port, username, auth, keyPath, jumpHostId, tags, notes, password, passphrase]);

  const runUnsavedTest = useCallback(async (): Promise<void> => {
    setError(null);
    setTestResult(null);
    const input = buildInput();
    if (input === null) return;
    setTesting(true);
    try {
      const r = await api.testUnsavedHost({
        ...input,
        ...(editing !== undefined ? { id: editing.id } : {}),
      });
      setTestResult(r.ok
        ? { ok: true, text: `✓ 连接测试通过 (${String(r.latencyMs ?? '?')}ms)` }
        : { ok: false, text: `✗ 连接失败: ${r.error ?? '未知错误'}` });
    } catch (e) {
      setTestResult({ ok: false, text: `✗ ${e instanceof Error ? e.message : String(e)}` });
    } finally {
      setTesting(false);
    }
  }, [buildInput, editing]);

  const submit = useCallback(async (): Promise<void> => {
    setError(null);
    const input = buildInput();
    if (input === null) return;
    setSaving(true);
    try {
      const result = editing !== undefined
        ? await api.updateHost(editing.id, input)
        : await api.createHost(input);
      props.onSaved(result.host);
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e));
    } finally {
      setSaving(false);
    }
  }, [buildInput, editing, props]);

  return (
    <div className="sd-form">
      <label>展示名<input value={name} onChange={(e) => setName(e.target.value)} placeholder="如 生产网关(留空则用 user@host)" /></label>
      <div className="sd-row">
        <label>主机地址 *<input value={host} onChange={(e) => setHost(e.target.value)} placeholder="IP 或域名" /></label>
        <label style={{ maxWidth: 96, minWidth: 78 }}>端口<input value={port} onChange={(e) => setPort(e.target.value)} /></label>
      </div>
      <label>用户名 *<input value={username} onChange={(e) => setUsername(e.target.value)} placeholder="root" /></label>
      <label>认证方式
        <select value={auth} onChange={(e) => setAuth(e.target.value as HostEntry['auth'])}>
          <option value="key">私钥文件</option>
          <option value="password">密码</option>
          <option value="agent">SSH Agent</option>
        </select>
      </label>
      {auth === 'key' ? (
        <label>私钥路径
          <input
            list="sd-ssh-keys"
            value={keyPath}
            onChange={(e) => setKeyPath(e.target.value)}
            placeholder="~/.ssh/id_ed25519"
          />
          <datalist id="sd-ssh-keys">
            {sshKeys.map((k) => <option key={k} value={k} />)}
          </datalist>
        </label>
      ) : null}
      {auth === 'password' ? (
        <label>密码 {secretHint}<input type="password" value={password} onChange={(e) => setPassword(e.target.value)} autoComplete="off" /></label>
      ) : null}
      {auth === 'key' ? (
        <label>私钥口令 {secretHint}<input type="password" value={passphrase} onChange={(e) => setPassphrase(e.target.value)} autoComplete="off" /></label>
      ) : null}
      <label>跳板机(可选)
        <select value={jumpHostId} onChange={(e) => setJumpHostId(e.target.value)}>
          <option value="">直连</option>
          {props.hosts.filter((h) => h.id !== editing?.id).map((h) => (
            <option key={h.id} value={h.id}>{h.name}({h.host})</option>
          ))}
        </select>
      </label>
      <div className="sd-line">连接时先登录跳板机，再转发到目标；跳板机使用自己的认证。</div>
      <label>标签(逗号分隔)<input value={tags} onChange={(e) => setTags(e.target.value)} placeholder="生产, 华东" /></label>
      <label>备注<textarea value={notes} onChange={(e) => setNotes(e.target.value)} placeholder="用途、机房、运维说明(可选)" /></label>
      {error !== null ? <div className="sd-msg err"><span className="sd-msg-text">{error}</span></div> : null}
      {testResult !== null ? (
        <div className={`sd-msg ${testResult.ok ? 'ok' : 'err'}`}>
          <span className="sd-msg-text">{testResult.text}</span>
        </div>
      ) : null}
      <div className="sd-row">
        <button type="button" className="sd-btn primary" disabled={saving || testing} onClick={() => void submit()}>
          {saving ? <><i className="sd-spin" /> 保存中</> : '保存'}
        </button>
        <button type="button" className="sd-btn" disabled={saving || testing} onClick={() => void runUnsavedTest()}>
          {testing ? <><i className="sd-spin" /> 测试中</> : '测试连接'}
        </button>
        <button type="button" className="sd-btn" onClick={props.onCancel}>取消</button>
      </div>
      <div className="sd-line">密码/口令只保存在本机 ~/.dsh/server-deck.secrets.json(0600)，不随台账回传。</div>
    </div>
  );
}
