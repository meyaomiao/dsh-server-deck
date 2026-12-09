/**
 * Batch 3: 常用命令片段库 + 多机批量执行视图。
 * - 片段库:增删改、按标签/关键词筛选、一键复制、送入批量执行
 * - 批量执行:按主机勾选或按标签一键勾选目标机,选片段或输入只读命令并发执行,
 *   可折叠展示每台主机的退出码、耗时、stdout/stderr。
 */

import { useCallback, useEffect, useMemo, useState, type ReactNode } from 'react';
import type { HostEntry, HostStatus } from '../types.ts';
import * as api from './api.ts';
import { collectAllTags } from './deck-helpers.ts';
import type { BatchExecResult, SnippetEntry } from './feature-types.ts';
import {
  IconCheck,
  IconChevron,
  IconClose,
  IconCopy,
  IconEdit,
  IconPlay,
  IconPlus,
  IconSearch,
  IconSnippet,
  IconTrash,
} from './icons.tsx';

export function SnippetsView(props: {
  hosts: readonly HostEntry[];
  statuses: Readonly<Record<string, HostStatus | undefined>>;
  snippets: readonly SnippetEntry[];
  onSnippetsChange: (next: SnippetEntry[]) => void;
}): ReactNode {
  const [tab, setTab] = useState<'library' | 'batch'>('library');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // ---- 片段库状态 ----
  const [search, setSearch] = useState('');
  const [activeTag, setActiveTag] = useState<string | null>(null);
  const [editing, setEditing] = useState<SnippetEntry | null>(null);
  const [formOpen, setFormOpen] = useState(false);
  const [fName, setFName] = useState('');
  const [fCmd, setFCmd] = useState('');
  const [fDesc, setFDesc] = useState('');
  const [fTags, setFTags] = useState('');
  const [fAutoRun, setFAutoRun] = useState(false);
  const [saving, setSaving] = useState(false);
  const [confirmDelId, setConfirmDelId] = useState<string | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  // ---- 多机批量执行状态 ----
  const [selectedHostIds, setSelectedHostIds] = useState<Set<string>>(() => new Set(
    props.hosts.filter((h) => props.statuses[h.id]?.state !== 'offline').map((h) => h.id),
  ));
  const [batchCmd, setBatchCmd] = useState('');
  const [timeoutMs, setTimeoutMs] = useState(30_000);
  const [runningBatch, setRunningBatch] = useState(false);
  const [results, setResults] = useState<readonly BatchExecResult[] | null>(null);
  const [openCards, setOpenCards] = useState<Set<string>>(new Set());

  const refreshSnippets = useCallback(async (): Promise<void> => {
    setLoading(true);
    setError(null);
    try {
      const res = await api.listSnippets();
      props.onSnippetsChange(res.snippets ?? []);
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e));
    } finally {
      setLoading(false);
    }
  }, [props]);

  useEffect(() => {
    if (props.snippets.length === 0) void refreshSnippets();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const snippetTags = useMemo(() => {
    const set = new Set<string>();
    for (const s of props.snippets) {
      for (const t of s.tags ?? []) {
        if (t.trim().length > 0) set.add(t.trim());
      }
    }
    return [...set].sort();
  }, [props.snippets]);

  const filteredSnippets = useMemo(() => {
    const q = search.trim().toLowerCase();
    return props.snippets.filter((s) => {
      if (activeTag !== null && !(s.tags ?? []).includes(activeTag)) return false;
      if (q.length === 0) return true;
      return [s.name, s.command, s.description ?? '', ...(s.tags ?? [])]
        .some((v) => v.toLowerCase().includes(q));
    });
  }, [props.snippets, search, activeTag]);

  const hostTags = useMemo(() => collectAllTags(props.hosts), [props.hosts]);

  const startCreate = (): void => {
    setEditing(null);
    setFName('');
    setFCmd('');
    setFDesc('');
    setFTags('');
    setFAutoRun(false);
    setFormOpen(true);
  };

  const startEdit = (s: SnippetEntry): void => {
    setEditing(s);
    setFName(s.name);
    setFCmd(s.command);
    setFDesc(s.description ?? '');
    setFTags((s.tags ?? []).join(', '));
    setFAutoRun(Boolean(s.autoRun));
    setFormOpen(true);
  };

  const submitSnippet = useCallback(async (): Promise<void> => {
    setError(null);
    if (!fName.trim() || !fCmd.trim()) {
      setError('片段名称与命令为必填');
      return;
    }
    const payload = {
      name: fName.trim(),
      command: fCmd.trim(),
      description: fDesc.trim() || undefined,
      tags: fTags.split(',').map((t) => t.trim()).filter(Boolean),
      autoRun: fAutoRun,
    };
    setSaving(true);
    try {
      if (editing !== null && !editing.builtin) {
        const res = await api.updateSnippet(editing.id, payload);
        props.onSnippetsChange(props.snippets.map((s) => (s.id === editing.id ? res.snippet : s)));
      } else {
        const res = await api.createSnippet(payload);
        props.onSnippetsChange([...props.snippets, res.snippet]);
      }
      setFormOpen(false);
      setEditing(null);
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e));
    } finally {
      setSaving(false);
    }
  }, [fName, fCmd, fDesc, fTags, fAutoRun, editing, props]);

  const removeSnippet = useCallback(async (sid: string): Promise<void> => {
    setError(null);
    try {
      await api.deleteSnippet(sid);
      props.onSnippetsChange(props.snippets.filter((s) => s.id !== sid));
      setConfirmDelId(null);
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e));
    }
  }, [props]);

  const toggleHost = (id: string): void => {
    setSelectedHostIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const selectHostsByTag = (tag: string): void => {
    const tagged = props.hosts.filter((h) => (h.tags ?? []).includes(tag)).map((h) => h.id);
    if (tagged.length === 0) return;
    setSelectedHostIds((prev) => {
      const next = new Set(prev);
      const allSelected = tagged.every((id) => next.has(id));
      for (const id of tagged) {
        if (allSelected) next.delete(id);
        else next.add(id);
      }
      return next;
    });
  };

  const runBatch = useCallback(async (): Promise<void> => {
    const ids = [...selectedHostIds];
    if (ids.length === 0) { setError('请至少选择一台目标服务器'); return; }
    if (batchCmd.trim().length === 0) { setError('请输入要执行的命令'); return; }
    setRunningBatch(true);
    setError(null);
    try {
      const res = await api.batchExecSnippets({
        hostIds: ids,
        command: batchCmd.trim(),
        timeoutMs,
      });
      setResults(res.results ?? []);
      setOpenCards(new Set((res.results ?? []).map((r) => r.hostId)));
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e));
    } finally {
      setRunningBatch(false);
    }
  }, [selectedHostIds, batchCmd, timeoutMs]);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', flex: 1, minHeight: 0 }}>
      <div className="sd-subtabs">
        <button
          type="button"
          className={`sd-btn sm${tab === 'library' ? ' active' : ' ghost'}`}
          onClick={() => setTab('library')}
        >
          <IconSnippet size={12} /> 片段库 ({props.snippets.length})
        </button>
        <button
          type="button"
          className={`sd-btn sm${tab === 'batch' ? ' active' : ' ghost'}`}
          onClick={() => setTab('batch')}
        >
          <IconPlay size={12} /> 多机批量执行
        </button>
        {tab === 'library' ? (
          <button type="button" className="sd-btn primary sm" style={{ marginLeft: 'auto' }} onClick={startCreate}>
            <IconPlus size={12} /> 新建片段
          </button>
        ) : null}
      </div>

      {error !== null ? (
        <div className="sd-banner-wrap">
          <div className="sd-msg err">
            <span className="sd-msg-text">{error}</span>
            <button type="button" className="sd-msg-close" onClick={() => setError(null)} aria-label="关闭"><IconClose size={12} /></button>
          </div>
        </div>
      ) : null}

      {tab === 'library' ? (
        <div className="sd-body">
          <div className="sd-stack">
            <div className="sd-filter-row">
              <div className="sd-search-box">
                <IconSearch size={13} />
                <input
                  className="sd-search-input"
                  value={search}
                  placeholder="搜索片段名、命令、标签…"
                  onChange={(e) => setSearch(e.target.value)}
                />
                {search.length > 0 ? (
                  <button type="button" className="sd-search-clear" onClick={() => setSearch('')} aria-label="清空">
                    <IconClose size={12} />
                  </button>
                ) : null}
              </div>
            </div>

            {snippetTags.length > 0 ? (
              <div className="sd-tag-filters">
                <button
                  type="button"
                  className={`sd-tag-pill${activeTag === null ? ' active' : ''}`}
                  onClick={() => setActiveTag(null)}
                >
                  全部
                </button>
                {snippetTags.map((t) => (
                  <button
                    key={t}
                    type="button"
                    className={`sd-tag-pill${activeTag === t ? ' active' : ''}`}
                    onClick={() => setActiveTag((cur) => (cur === t ? null : t))}
                  >
                    {t}
                  </button>
                ))}
              </div>
            ) : null}

            {formOpen ? (
              <section className="sd-section">
                <div className="sd-section-head">
                  <h3 className="sd-section-title">{editing ? (editing.builtin ? '复制并自定义片段' : '编辑片段') : '新建命令片段'}</h3>
                </div>
                <div className="sd-form" style={{ maxWidth: '100%' }}>
                  <label>名称 *<input value={fName} onChange={(e) => setFName(e.target.value)} placeholder="如 查看磁盘占用" /></label>
                  <label>命令 *<textarea value={fCmd} onChange={(e) => setFCmd(e.target.value)} placeholder="df -h" /></label>
                  <div className="sd-row">
                    <label>说明<input value={fDesc} onChange={(e) => setFDesc(e.target.value)} placeholder="可选说明" /></label>
                    <label>标签(逗号分隔)<input value={fTags} onChange={(e) => setFTags(e.target.value)} placeholder="巡检, 磁盘" /></label>
                  </div>
                  <label style={{ flexDirection: 'row', alignItems: 'center', gap: 6, cursor: 'pointer' }}>
                    <input type="checkbox" checked={fAutoRun} onChange={(e) => setFAutoRun(e.target.checked)} />
                    <span>终端快捷发送时自动附带回车执行</span>
                  </label>
                  <div className="sd-row">
                    <button type="button" className="sd-btn primary" disabled={saving} onClick={() => void submitSnippet()}>
                      {saving ? <><i className="sd-spin" /> 保存中</> : '保存'}
                    </button>
                    <button type="button" className="sd-btn" onClick={() => { setFormOpen(false); setEditing(null); }}>取消</button>
                  </div>
                </div>
              </section>
            ) : null}

            {loading && props.snippets.length === 0 ? (
              <div className="sd-empty"><i className="sd-spin" /> 加载命令片段…</div>
            ) : filteredSnippets.length === 0 ? (
              <div className="sd-empty">没有匹配的命令片段。</div>
            ) : (
              filteredSnippets.map((sn) => (
                <div key={sn.id} className="sd-card">
                  <div className="sd-card-head">
                    <span className="sd-name">{sn.name}</span>
                    {sn.builtin ? <span className="sd-tag neutral">内置</span> : null}
                    {sn.autoRun ? <span className="sd-tag ok">自动执行</span> : null}
                    {(sn.tags ?? []).slice(0, 3).map((t) => <span key={t} className="sd-tag">{t}</span>)}
                  </div>
                  {sn.description ? <div className="sd-line">{sn.description}</div> : null}
                  <pre className="sd-pre" style={{ maxHeight: 90 }}>{sn.command}</pre>
                  <div className="sd-card-foot">
                    <button
                      type="button"
                      className="sd-btn primary sm"
                      onClick={() => { setBatchCmd(sn.command); setTab('batch'); }}
                    >
                      <IconPlay size={11} /> 批量执行
                    </button>
                    <button
                      type="button"
                      className="sd-btn sm"
                      onClick={() => {
                        void navigator.clipboard?.writeText(sn.command);
                        setCopiedId(sn.id);
                        setTimeout(() => setCopiedId((cur) => (cur === sn.id ? null : cur)), 1500);
                      }}
                    >
                      {copiedId === sn.id ? <><IconCheck size={11} /> 已复制</> : <><IconCopy size={11} /> 复制</>}
                    </button>
                    <span className="sd-card-foot-right">
                      <button
                        type="button"
                        className="sd-btn ghost sm icon-only"
                        onClick={() => startEdit(sn)}
                        title={sn.builtin ? '基于内置片段新建副本' : '编辑片段'}
                        aria-label={`编辑 ${sn.name}`}
                      >
                        <IconEdit size={12} />
                      </button>
                      {!sn.builtin ? (
                        confirmDelId === sn.id ? (
                          <span className="sd-confirm-inline">
                            <span>删除?</span>
                            <button type="button" className="sd-btn danger-solid sm" onClick={() => void removeSnippet(sn.id)}>确认</button>
                            <button type="button" className="sd-btn sm" onClick={() => setConfirmDelId(null)}>取消</button>
                          </span>
                        ) : (
                          <button
                            type="button"
                            className="sd-btn ghost danger sm icon-only"
                            onClick={() => setConfirmDelId(sn.id)}
                            title="删除片段"
                            aria-label={`删除 ${sn.name}`}
                          >
                            <IconTrash size={12} />
                          </button>
                        )
                      ) : null}
                    </span>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      ) : (
        /* ---- 多机批量执行视图 ---- */
        <div className="sd-body">
          <div className="sd-stack">
            <section className="sd-section">
              <div className="sd-section-head">
                <h3 className="sd-section-title">目标主机 ({selectedHostIds.size}/{props.hosts.length})</h3>
                <div style={{ display: 'inline-flex', gap: 4 }}>
                  <button
                    type="button"
                    className="sd-btn sm"
                    onClick={() => setSelectedHostIds(new Set(props.hosts.filter((h) => props.statuses[h.id]?.state !== 'offline').map((h) => h.id)))}
                  >
                    全选在线
                  </button>
                  <button
                    type="button"
                    className="sd-btn sm"
                    onClick={() => setSelectedHostIds(new Set())}
                  >
                    清空
                  </button>
                </div>
              </div>
              {hostTags.length > 0 ? (
                <div className="sd-tag-filters">
                  <span className="sd-hint" style={{ padding: 0 }}>按标签勾选:</span>
                  {hostTags.map((tag) => (
                    <button key={tag} type="button" className="sd-tag-pill" onClick={() => selectHostsByTag(tag)}>
                      #{tag}
                    </button>
                  ))}
                </div>
              ) : null}
              <div className="sd-check-grid">
                {props.hosts.map((h) => {
                  const checked = selectedHostIds.has(h.id);
                  const st = props.statuses[h.id]?.state;
                  return (
                    <label key={h.id} className={`sd-check-chip${checked ? ' selected' : ''}`}>
                      <input type="checkbox" checked={checked} onChange={() => toggleHost(h.id)} />
                      <span className={`sd-dot ${st ?? 'unknown'}`} />
                      <span>{h.name}</span>
                    </label>
                  );
                })}
              </div>
            </section>

            <section className="sd-section">
              <div className="sd-section-head">
                <h3 className="sd-section-title">执行命令</h3>
                <select
                  className="sd-select"
                  value=""
                  onChange={(e) => {
                    const found = props.snippets.find((s) => s.id === e.target.value);
                    if (found) setBatchCmd(found.command);
                  }}
                >
                  <option value="">从片段快速填入…</option>
                  {props.snippets.map((s) => (
                    <option key={s.id} value={s.id}>{s.name}</option>
                  ))}
                </select>
              </div>
              <textarea
                className="sd-editor-area"
                style={{ minHeight: 74, resize: 'vertical' }}
                value={batchCmd}
                placeholder="输入只读巡检命令，例如 uptime && df -h /"
                onChange={(e) => setBatchCmd(e.target.value)}
              />
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
                <label className="sd-tb-item">超时
                  <select className="sd-select" value={timeoutMs} onChange={(e) => setTimeoutMs(Number(e.target.value))}>
                    <option value={10_000}>10s</option>
                    <option value={30_000}>30s</option>
                    <option value={60_000}>60s</option>
                  </select>
                </label>
                <button
                  type="button"
                  className="sd-btn primary"
                  disabled={runningBatch || selectedHostIds.size === 0 || batchCmd.trim().length === 0}
                  onClick={() => void runBatch()}
                >
                  {runningBatch ? <><i className="sd-spin" /> 并发执行中…</> : <><IconPlay size={12} /> 在 {selectedHostIds.size} 台主机执行</>}
                </button>
              </div>
            </section>

            {results !== null ? (
              <div className="sd-stack">
                <div className="sd-hint">
                  执行完成：成功 {results.filter((r) => r.ok).length} 台，失败 {results.filter((r) => !r.ok).length} 台
                </div>
                {results.map((r) => {
                  const isOpen = openCards.has(r.hostId);
                  return (
                    <div key={r.hostId} className="sd-card">
                      <div
                        className="sd-card-head"
                        style={{ cursor: 'pointer' }}
                        onClick={() => setOpenCards((prev) => {
                          const next = new Set(prev);
                          if (next.has(r.hostId)) next.delete(r.hostId);
                          else next.add(r.hostId);
                          return next;
                        })}
                      >
                        <IconChevron size={13} open={isOpen} />
                        <span className="sd-name">{r.name}</span>
                        <span className={`sd-tag ${r.ok ? 'ok' : 'err'}`}>
                          {r.timedOut ? '超时' : r.ok ? `退出码 ${String(r.code ?? 0)}` : (r.code !== undefined ? `退出码 ${String(r.code)}` : '失败')}
                        </span>
                        {r.durationMs !== undefined ? <span className="sd-tb-meta">{String(r.durationMs)}ms</span> : null}
                        {r.truncated ? <span className="sd-tag jump">已截断</span> : null}
                      </div>
                      {isOpen ? (
                        <div className="sd-stack" style={{ gap: 6 }}>
                          {r.error ? <div className="sd-line err">✗ {r.error}</div> : null}
                          {r.stdout.length > 0 ? <pre className="sd-pre">{r.stdout}</pre> : null}
                          {r.stderr.length > 0 ? <pre className="sd-pre err">{r.stderr}</pre> : null}
                          {!r.error && r.stdout.length === 0 && r.stderr.length === 0 ? (
                            <div className="sd-hint">(无输出)</div>
                          ) : null}
                        </div>
                      ) : null}
                    </div>
                  );
                })}
              </div>
            ) : null}
          </div>
        </div>
      )}
    </div>
  );
}
