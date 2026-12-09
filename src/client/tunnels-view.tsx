/**
 * Batch 3: SSH 本地端口转发(Tunnels)管理视图。
 * 仅允许回环地址 127.0.0.1 / ::1 监听,支持启停、复制本地地址、内联新增与删除确认。
 */

import { useCallback, useEffect, useState, type ReactNode } from 'react';
import type { HostEntry } from '../types.ts';
import * as api from './api.ts';
import type { TunnelStatus } from './feature-types.ts';
import {
  IconCheck,
  IconClose,
  IconCopy,
  IconPlay,
  IconPlus,
  IconRefresh,
  IconStop,
  IconTrash,
  IconTunnel,
} from './icons.tsx';

export function formatHostPort(host: string, port: number): string {
  const hostDisplay = host.includes(':') && !host.startsWith('[') ? `[${host}]` : host;
  return `${hostDisplay}:${String(port)}`;
}

export function TunnelsView(props: {
  hosts: readonly HostEntry[];
}): ReactNode {
  const [tunnels, setTunnels] = useState<readonly TunnelStatus[]>([]);
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  // 新增转发内联表单
  const [formOpen, setFormOpen] = useState(false);
  const [hostId, setHostId] = useState(props.hosts[0]?.id ?? '');
  const [name, setName] = useState('');
  const [localHost, setLocalHost] = useState('127.0.0.1');
  const [localPort, setLocalPort] = useState('0');
  const [remoteHost, setRemoteHost] = useState('127.0.0.1');
  const [remotePort, setRemotePort] = useState('5432');
  const [creating, setCreating] = useState(false);

  useEffect(() => {
    if (hostId.length === 0 && props.hosts.length > 0) setHostId(props.hosts[0].id);
  }, [hostId, props.hosts]);

  const loadTunnels = useCallback(async (): Promise<void> => {
    setLoading(true);
    setError(null);
    try {
      const res = await api.listTunnels();
      setTunnels(res.tunnels ?? []);
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadTunnels();
  }, [loadTunnels]);

  const hostNameOf = (id: string): string => props.hosts.find((h) => h.id === id)?.name ?? id;

  const toggleTunnel = useCallback(async (tunnel: TunnelStatus): Promise<void> => {
    setBusyId(tunnel.id);
    setError(null);
    try {
      const res = tunnel.state === 'running'
        ? await api.stopTunnel(tunnel.id)
        : await api.startTunnel(tunnel.id);
      setTunnels((prev) => prev.map((t) => (t.id === tunnel.id ? res.tunnel : t)));
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e));
      void loadTunnels();
    } finally {
      setBusyId(null);
    }
  }, [loadTunnels]);

  const removeTunnel = useCallback(async (tid: string): Promise<void> => {
    setBusyId(tid);
    setError(null);
    try {
      await api.deleteTunnel(tid);
      setTunnels((prev) => prev.filter((t) => t.id !== tid));
      setConfirmDeleteId(null);
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e));
    } finally {
      setBusyId(null);
    }
  }, []);

  const submitCreate = useCallback(async (): Promise<void> => {
    setError(null);
    const lp = Number(localPort);
    const rp = Number(remotePort);
    if (!hostId) { setError('请先选择目标服务器'); return; }
    if (!Number.isInteger(lp) || (lp !== 0 && (lp < 1024 || lp > 65535))) {
      setError('本地端口需为 0(自动分配)或 1024-65535');
      return;
    }
    if (!remoteHost.trim()) { setError('远端地址不能为空'); return; }
    if (!Number.isInteger(rp) || rp < 1 || rp > 65535) {
      setError('远端端口需为 1-65535');
      return;
    }
    setCreating(true);
    try {
      const res = await api.createTunnel({
        hostId,
        name: name.trim() || undefined,
        localHost,
        localPort: lp,
        remoteHost: remoteHost.trim(),
        remotePort: rp,
      });
      setTunnels((prev) => [...prev, res.tunnel]);
      setName('');
      setFormOpen(false);
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e));
    } finally {
      setCreating(false);
    }
  }, [hostId, name, localHost, localPort, remoteHost, remotePort]);

  const copyAddr = useCallback(async (t: TunnelStatus): Promise<void> => {
    const port = t.boundPort ?? t.localPort;
    const text = formatHostPort(t.localHost, port);
    try {
      await navigator.clipboard?.writeText(text);
      setCopiedId(t.id);
      setTimeout(() => setCopiedId((cur) => (cur === t.id ? null : cur)), 1800);
    } catch { /* ignore */ }
  }, []);

  return (
    <div className="sd-body">
      <div className="sd-stack">
        <div style={{ display: 'flex', alignItems: 'center', gap: 6, flexWrap: 'wrap' }}>
          <span className="sd-line" style={{ flex: 1 }}>SSH 本地端口转发（仅绑定回环 127.0.0.1 / ::1）</span>
          <button type="button" className="sd-btn" disabled={loading} onClick={() => void loadTunnels()}>
            <IconRefresh size={12} /> 刷新
          </button>
          <button
            type="button"
            className="sd-btn primary"
            disabled={props.hosts.length === 0}
            onClick={() => setFormOpen((v) => !v)}
          >
            <IconPlus size={12} /> 新增端口转发
          </button>
        </div>

        {error !== null ? (
          <div className="sd-msg err">
            <span className="sd-msg-text">{error}</span>
            <button type="button" className="sd-msg-close" onClick={() => setError(null)} aria-label="关闭"><IconClose size={12} /></button>
          </div>
        ) : null}

        {formOpen ? (
          <section className="sd-section">
            <div className="sd-section-head">
              <h3 className="sd-section-title"><IconTunnel size={13} /> 新增本地端口转发</h3>
            </div>
            <div className="sd-form" style={{ maxWidth: '100%' }}>
              <div className="sd-row">
                <label>经由服务器 *
                  <select value={hostId} onChange={(e) => setHostId(e.target.value)}>
                    {props.hosts.map((h) => (
                      <option key={h.id} value={h.id}>{h.name} ({h.host})</option>
                    ))}
                  </select>
                </label>
                <label>备注名称
                  <input value={name} onChange={(e) => setName(e.target.value)} placeholder="如 生产 PostgreSQL" />
                </label>
              </div>
              <div className="sd-row">
                <label style={{ maxWidth: 130 }}>本地回环
                  <select value={localHost} onChange={(e) => setLocalHost(e.target.value)}>
                    <option value="127.0.0.1">127.0.0.1</option>
                    <option value="::1">::1</option>
                  </select>
                </label>
                <label style={{ maxWidth: 120 }}>本地端口(0=自动)
                  <input value={localPort} onChange={(e) => setLocalPort(e.target.value)} placeholder="0 或 15432" />
                </label>
                <label>远端目标主机 *
                  <input value={remoteHost} onChange={(e) => setRemoteHost(e.target.value)} placeholder="127.0.0.1" />
                </label>
                <label style={{ maxWidth: 100 }}>远端端口 *
                  <input value={remotePort} onChange={(e) => setRemotePort(e.target.value)} placeholder="5432" />
                </label>
              </div>
              <div className="sd-row">
                <button type="button" className="sd-btn primary" disabled={creating} onClick={() => void submitCreate()}>
                  {creating ? <><i className="sd-spin" /> 创建中</> : '创建转发'}
                </button>
                <button type="button" className="sd-btn" onClick={() => setFormOpen(false)}>取消</button>
              </div>
            </div>
          </section>
        ) : null}

        {loading && tunnels.length === 0 ? (
          <div className="sd-empty"><i className="sd-spin" /> 加载转发列表…</div>
        ) : tunnels.length === 0 ? (
          <div className="sd-empty">
            暂无本地端口转发。<br />点「新增端口转发」将远端数据库、Redis 或内网 Web 映射到本机 127.0.0.1。
          </div>
        ) : (
          <div className="sd-stack">
            {tunnels.map((t) => {
              const port = t.boundPort ?? t.localPort;
              const localDisplay = formatHostPort(t.localHost, port);
              const remoteDisplay = formatHostPort(t.remoteHost, t.remotePort);
              const isRunning = t.state === 'running';
              const isBusy = busyId === t.id;
              return (
                <div key={t.id} className="sd-card">
                  <div className="sd-card-head">
                    <span className={`sd-dot ${isRunning ? 'online' : t.state === 'error' ? 'offline' : 'unknown'}`} />
                    <span className="sd-name">{t.name || remoteDisplay}</span>
                    <span className="sd-tag">{hostNameOf(t.hostId)}</span>
                    <span className={`sd-tag ${isRunning ? 'ok' : t.state === 'error' ? 'err' : 'neutral'}`}>
                      {isRunning ? `运行中 · ${String(t.activeConnections)} 连接` : t.state === 'error' ? '错误' : '已停止'}
                    </span>
                  </div>
                  <div className="sd-line sd-mono">
                    {localDisplay} → {remoteDisplay}
                  </div>
                  {t.error ? <div className="sd-line err" title={t.error}>✗ {t.error}</div> : null}
                  <div className="sd-card-foot">
                    <button
                      type="button"
                      className={`sd-btn ${isRunning ? '' : 'primary'}`}
                      disabled={isBusy}
                      onClick={() => void toggleTunnel(t)}
                    >
                      {isBusy ? <i className="sd-spin" /> : isRunning ? <><IconStop size={12} /> 停止</> : <><IconPlay size={12} /> 启动</>}
                    </button>
                    <button
                      type="button"
                      className="sd-btn"
                      onClick={() => void copyAddr(t)}
                      title={`复制 ${localDisplay}`}
                    >
                      {copiedId === t.id ? <><IconCheck size={12} /> 已复制</> : <><IconCopy size={12} /> 复制本地地址</>}
                    </button>
                    <span className="sd-card-foot-right">
                      {confirmDeleteId === t.id ? (
                        <span className="sd-confirm-inline">
                          <span>删除?</span>
                          <button type="button" className="sd-btn danger-solid sm" disabled={isBusy} onClick={() => void removeTunnel(t.id)}>确认</button>
                          <button type="button" className="sd-btn sm" onClick={() => setConfirmDeleteId(null)}>取消</button>
                        </span>
                      ) : (
                        <button
                          type="button"
                          className="sd-btn ghost danger icon-only"
                          disabled={isBusy}
                          onClick={() => setConfirmDeleteId(t.id)}
                          title="删除转发"
                          aria-label={`删除转发 ${t.name}`}
                        >
                          <IconTrash size={13} />
                        </button>
                      )}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
