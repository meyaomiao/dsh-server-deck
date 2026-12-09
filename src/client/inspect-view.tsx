/**
 * Batch 3: 主机按需诊断面板(Inspect)。
 * 仅在用户主动打开/刷新时调用 GET /hosts/:id/inspect,零后台轮询开销。
 * 展示磁盘挂载点、Top CPU/MEM 进程、Docker 容器、systemd 异常单元、监听端口,
 * 并提供一键「复制排障上下文给 AI」(report.aiSummary)。
 */

import { useCallback, useEffect, useState, type ReactNode } from 'react';
import { formatBytes } from '../metrics.ts';
import type { HostEntry, HostInspectReport } from '../types.ts';
import * as api from './api.ts';
import { formatCapacityPair } from './deck-helpers.ts';
import { IconActivity, IconCheck, IconCopy, IconRefresh } from './icons.tsx';
import { valueClass } from './sparkline.tsx';

async function copyText(text: string): Promise<boolean> {
  try {
    if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
      await navigator.clipboard.writeText(text);
      return true;
    }
  } catch { /* fallback */ }
  try {
    const ta = document.createElement('textarea');
    ta.value = text;
    ta.style.position = 'fixed';
    ta.style.opacity = '0';
    document.body.appendChild(ta);
    ta.select();
    const ok = document.execCommand('copy');
    ta.remove();
    return ok;
  } catch {
    return false;
  }
}

export function InspectView(props: {
  host: HostEntry;
  onBack: () => void;
}): ReactNode {
  const [report, setReport] = useState<HostInspectReport | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  const runInspect = useCallback(async (): Promise<void> => {
    setLoading(true);
    setError(null);
    try {
      const res = await api.inspectHost(props.host.id);
      setReport(res.report);
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e));
    } finally {
      setLoading(false);
    }
  }, [props.host.id]);

  useEffect(() => {
    void runInspect();
  }, [runInspect]);

  const handleCopySummary = useCallback(async (): Promise<void> => {
    if (!report?.aiSummary) return;
    const ok = await copyText(report.aiSummary);
    if (ok) {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  }, [report]);

  const disks = report?.disks ?? [];
  const topCpu = report?.topCpu ?? [];
  const topMem = report?.topMem ?? [];
  const containers = report?.containers ?? [];
  const failedUnits = report?.failedUnits ?? [];
  const ports = report?.ports ?? [];

  return (
    <div className="sd-body">
      <div className="sd-stack">
        <div style={{ display: 'flex', alignItems: 'center', gap: 6, flexWrap: 'wrap' }}>
          <span className="sd-line" style={{ flex: 1 }}>
            {props.host.username}@{props.host.host}:{String(props.host.port)}
            {report?.loadAvg ? ` · 负载 ${report.loadAvg.map((v) => v.toFixed(2)).join(' / ')}` : ''}
          </span>
          <button
            type="button"
            className="sd-btn primary"
            disabled={!report?.aiSummary}
            onClick={() => void handleCopySummary()}
            title="复制结构化 Markdown 诊断上下文,直接粘贴给 AI 排查"
          >
            {copied ? <><IconCheck size={13} /> 已复制给 AI</> : <><IconCopy size={13} /> 复制排障上下文给 AI</>}
          </button>
          <button type="button" className="sd-btn" disabled={loading} onClick={() => void runInspect()}>
            {loading ? <><i className="sd-spin" /> 诊断中</> : <><IconRefresh size={13} /> 重新采样</>}
          </button>
        </div>

        {error !== null ? (
          <div className="sd-msg err">
            <span className="sd-msg-text">诊断失败：{error}</span>
          </div>
        ) : null}

        {loading && report === null ? (
          <div className="sd-empty"><i className="sd-spin" /> 正在按需采集系统诊断信息…</div>
        ) : report !== null ? (
          <>
            {(report.osName || report.collectedAt || report.loadAvg) ? (
              <div className="sd-kv-grid">
                {report.osName ? (
                  <div className="sd-kv">
                    <div className="sd-kv-label">系统</div>
                    <div className="sd-kv-val" title={report.osName}>{report.osName}</div>
                  </div>
                ) : null}
                {report.loadAvg ? (
                  <div className="sd-kv">
                    <div className="sd-kv-label">负载 (1/5/15m)</div>
                    <div className="sd-kv-val">{report.loadAvg.map((v) => v.toFixed(2)).join(' / ')}</div>
                  </div>
                ) : null}
                {report.collectedAt ? (
                  <div className="sd-kv">
                    <div className="sd-kv-label">采样时间</div>
                    <div className="sd-kv-val" title={report.collectedAt}>{new Date(report.collectedAt).toLocaleTimeString()}</div>
                  </div>
                ) : null}
              </div>
            ) : null}

            {/* 磁盘挂载点 */}
            <section className="sd-section">
              <div className="sd-section-head">
                <h3 className="sd-section-title"><IconActivity size={13} /> 磁盘挂载点 ({disks.length})</h3>
              </div>
              {disks.length === 0 ? (
                <div className="sd-hint">无挂载点数据</div>
              ) : (
                <div className="sd-meters">
                  {disks.map((d) => {
                    const cap = formatCapacityPair(d.usedBytes, d.totalBytes);
                    return (
                      <div key={`${d.fs}:${d.mount}`} className="sd-meter" title={`${d.fs} → ${d.mount} (可用 ${formatBytes(d.availBytes)})`}>
                        <b style={{ width: 68, textAlign: 'left', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{d.mount}</b>
                        <span className="sd-bar">
                          <i className={valueClass(d.usePercent)} style={{ width: `${Math.min(100, Math.max(0, d.usePercent))}%` }} />
                        </span>
                        <span className="sd-meter-val">{`${Math.round(d.usePercent)}%${cap ? ` · ${cap}` : ''}`}</span>
                      </div>
                    );
                  })}
                </div>
              )}
            </section>

            {/* Top CPU 进程 */}
            <section className="sd-section">
              <div className="sd-section-head">
                <h3 className="sd-section-title">Top CPU 进程 ({topCpu.length})</h3>
              </div>
              {topCpu.length === 0 ? <div className="sd-hint">无进程数据</div> : (
                <div style={{ overflowX: 'auto' }}>
                  <table className="sd-table">
                    <thead>
                      <tr><th>PID</th><th>用户</th><th>CPU%</th><th>MEM%</th><th>命令</th></tr>
                    </thead>
                    <tbody>
                      {topCpu.map((p, idx) => (
                        <tr key={`cpu-${String(p.pid)}-${idx}`}>
                          <td className="sd-mono">{String(p.pid)}</td>
                          <td>{p.user}</td>
                          <td className="sd-mono">{p.cpu.toFixed(1)}%</td>
                          <td className="sd-mono">{p.mem.toFixed(1)}%</td>
                          <td className="sd-mono" style={{ maxWidth: 220, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }} title={p.command}>{p.command}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </section>

            {/* Top MEM 进程 */}
            <section className="sd-section">
              <div className="sd-section-head">
                <h3 className="sd-section-title">Top 内存进程 ({topMem.length})</h3>
              </div>
              {topMem.length === 0 ? <div className="sd-hint">无进程数据</div> : (
                <div style={{ overflowX: 'auto' }}>
                  <table className="sd-table">
                    <thead>
                      <tr><th>PID</th><th>用户</th><th>MEM%</th><th>CPU%</th><th>命令</th></tr>
                    </thead>
                    <tbody>
                      {topMem.map((p, idx) => (
                        <tr key={`mem-${String(p.pid)}-${idx}`}>
                          <td className="sd-mono">{String(p.pid)}</td>
                          <td>{p.user}</td>
                          <td className="sd-mono">{p.mem.toFixed(1)}%</td>
                          <td className="sd-mono">{p.cpu.toFixed(1)}%</td>
                          <td className="sd-mono" style={{ maxWidth: 220, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }} title={p.command}>{p.command}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </section>

            {/* Docker 容器 */}
            <section className="sd-section">
              <div className="sd-section-head">
                <h3 className="sd-section-title">Docker 容器 ({containers.length})</h3>
              </div>
              {containers.length === 0 ? <div className="sd-hint">未检测到运行或已配置的 Docker 容器</div> : (
                <div style={{ overflowX: 'auto' }}>
                  <table className="sd-table">
                    <thead>
                      <tr><th>名称</th><th>状态</th><th className="sd-hide-xs">镜像</th></tr>
                    </thead>
                    <tbody>
                      {containers.map((c) => (
                        <tr key={c.id || c.name}>
                          <td className="sd-mono" title={c.id}>{c.name}</td>
                          <td>
                            <span className={`sd-tag ${c.state === 'running' ? 'ok' : 'err'}`}>{c.state || c.status}</span>
                          </td>
                          <td className="sd-mono sd-hide-xs" style={{ maxWidth: 180, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }} title={c.image}>{c.image}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </section>

            {/* Systemd 异常单元 */}
            <section className="sd-section">
              <div className="sd-section-head">
                <h3 className="sd-section-title">Systemd 异常单元 ({failedUnits.length})</h3>
                {failedUnits.length === 0 ? <span className="sd-tag ok">正常</span> : <span className="sd-tag err">{failedUnits.length} 项异常</span>}
              </div>
              {failedUnits.length === 0 ? (
                <div className="sd-hint">无 failed 状态的 systemd 服务单元</div>
              ) : (
                <div style={{ overflowX: 'auto' }}>
                  <table className="sd-table">
                    <thead>
                      <tr><th>单元</th><th>状态</th><th>说明</th></tr>
                    </thead>
                    <tbody>
                      {failedUnits.map((u) => (
                        <tr key={u.unit}>
                          <td className="sd-mono">{u.unit}</td>
                          <td><span className="sd-tag err">{u.active}/{u.sub}</span></td>
                          <td>{u.description}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </section>

            {/* 监听端口 */}
            <section className="sd-section">
              <div className="sd-section-head">
                <h3 className="sd-section-title">监听端口 ({ports.length})</h3>
              </div>
              {ports.length === 0 ? <div className="sd-hint">无监听端口数据</div> : (
                <div style={{ overflowX: 'auto' }}>
                  <table className="sd-table">
                    <thead>
                      <tr><th>协议</th><th>监听地址</th><th>端口</th><th>进程</th></tr>
                    </thead>
                    <tbody>
                      {ports.map((p, idx) => (
                        <tr key={`${p.proto}-${p.address}-${String(p.port)}-${idx}`}>
                          <td className="sd-mono">{p.proto}</td>
                          <td className="sd-mono">{p.address}</td>
                          <td className="sd-mono">{String(p.port)}</td>
                          <td className="sd-mono">{p.process ?? '—'}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </section>
          </>
        ) : null}
      </div>
    </div>
  );
}
