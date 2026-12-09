/**
 * Batch 3: SFTP 文件管理器视图。
 * 支持面包屑导航、上级 ..、目录优先排序、拖拽/选文件上传(base64)、下载、
 * 在线文本查看与编辑保存、新建目录、重命名、内联二次确认删除。
 */

import { useCallback, useEffect, useRef, useState, type ReactNode } from 'react';
import { formatBytes } from '../metrics.ts';
import type { HostEntry } from '../types.ts';
import * as api from './api.ts';
import {
  arrayBufferToBase64,
  formatRemoteMtime,
  joinPosixPath,
  parentPosixPath,
  sortSftpEntries,
  splitPathCrumbs,
} from './deck-helpers.ts';
import type { SftpEntry } from './feature-types.ts';
import {
  IconBack,
  IconCheck,
  IconClose,
  IconDownload,
  IconEdit,
  IconFile,
  IconFolder,
  IconFolderPlus,
  IconRefresh,
  IconSymlink,
  IconTrash,
  IconUpload,
} from './icons.tsx';

const MAX_UPLOAD_BYTES = 16 * 1024 * 1024;

interface OpenEditorState {
  path: string;
  name: string;
  size: number;
  content: string;
  savedContent: string;
  truncated: boolean;
  binary: boolean;
}

export function SftpView(props: {
  host: HostEntry;
  onBack: () => void;
}): ReactNode {
  const [currentPath, setCurrentPath] = useState<string>('');
  const [entries, setEntries] = useState<readonly SftpEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [dragging, setDragging] = useState(false);

  // 新建目录 / 重命名 / 内联删除确认
  const [mkdirOpen, setMkdirOpen] = useState(false);
  const [mkdirName, setMkdirName] = useState('');
  const [renameTarget, setRenameTarget] = useState<SftpEntry | null>(null);
  const [renameValue, setRenameValue] = useState('');
  const [confirmDeletePath, setConfirmDeletePath] = useState<string | null>(null);

  // 在线文本查看/编辑器
  const [editor, setEditor] = useState<OpenEditorState | null>(null);
  const [savingFile, setSavingFile] = useState(false);

  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const loadDir = useCallback(async (targetPath = ''): Promise<void> => {
    setLoading(true);
    setError(null);
    setConfirmDeletePath(null);
    setRenameTarget(null);
    try {
      const res = await api.sftpList(props.host.id, targetPath);
      setCurrentPath(res.path);
      setEntries(sortSftpEntries(res.entries ?? []));
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e));
    } finally {
      setLoading(false);
    }
  }, [props.host.id]);

  useEffect(() => {
    setEditor(null);
    void loadDir('');
  }, [loadDir]);

  const openFile = useCallback(async (entry: SftpEntry): Promise<void> => {
    setBusy(true);
    setError(null);
    setNotice(null);
    try {
      const res = await api.sftpRead(props.host.id, entry.path);
      setEditor({
        path: res.path,
        name: entry.name,
        size: res.size,
        content: res.content,
        savedContent: res.content,
        truncated: res.truncated,
        binary: res.binary,
      });
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e));
    } finally {
      setBusy(false);
    }
  }, [props.host.id]);

  const saveEditor = useCallback(async (): Promise<void> => {
    if (editor === null) return;
    setSavingFile(true);
    setError(null);
    setNotice(null);
    try {
      const res = await api.sftpWrite(props.host.id, editor.path, editor.content);
      setEditor((prev) => (prev ? { ...prev, size: res.size, savedContent: prev.content } : null));
      setNotice(`已保存 ${editor.name} (${formatBytes(res.size)})`);
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e));
    } finally {
      setSavingFile(false);
    }
  }, [editor, props.host.id]);

  const uploadFiles = useCallback(async (files: FileList | readonly File[]): Promise<void> => {
    const list = Array.from(files);
    if (list.length === 0) return;
    setBusy(true);
    setError(null);
    setNotice(null);
    let okCount = 0;
    try {
      for (const file of list) {
        if (file.size > MAX_UPLOAD_BYTES) {
          throw new Error(`文件「${file.name}」超过 16 MB 上传上限`);
        }
        const buf = await file.arrayBuffer();
        const base64 = arrayBufferToBase64(buf);
        await api.sftpUpload(props.host.id, currentPath || '.', file.name, base64);
        okCount += 1;
      }
      setNotice(`已上传 ${String(okCount)} 个文件`);
      await loadDir(currentPath);
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e));
    } finally {
      setBusy(false);
    }
  }, [props.host.id, currentPath, loadDir]);

  const runMkdir = useCallback(async (): Promise<void> => {
    const name = mkdirName.trim();
    if (name.length === 0) return;
    setBusy(true);
    setError(null);
    try {
      const dest = joinPosixPath(currentPath || '.', name);
      await api.sftpMkdir(props.host.id, dest);
      setMkdirOpen(false);
      setMkdirName('');
      setNotice(`已新建目录 ${name}`);
      await loadDir(currentPath);
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e));
    } finally {
      setBusy(false);
    }
  }, [mkdirName, currentPath, props.host.id, loadDir]);

  const runRename = useCallback(async (): Promise<void> => {
    if (renameTarget === null) return;
    const nextName = renameValue.trim();
    if (nextName.length === 0 || nextName === renameTarget.name) {
      setRenameTarget(null);
      return;
    }
    setBusy(true);
    setError(null);
    try {
      const to = joinPosixPath(parentPosixPath(renameTarget.path), nextName);
      await api.sftpRename(props.host.id, renameTarget.path, to);
      setRenameTarget(null);
      setNotice(`已重命名为 ${nextName}`);
      await loadDir(currentPath);
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e));
    } finally {
      setBusy(false);
    }
  }, [renameTarget, renameValue, props.host.id, currentPath, loadDir]);

  const runDelete = useCallback(async (entry: SftpEntry): Promise<void> => {
    setBusy(true);
    setError(null);
    try {
      await api.sftpDelete(props.host.id, entry.path);
      setConfirmDeletePath(null);
      setNotice(`已删除 ${entry.name}`);
      await loadDir(currentPath);
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e));
    } finally {
      setBusy(false);
    }
  }, [props.host.id, currentPath, loadDir]);

  const crumbs = splitPathCrumbs(currentPath || '/');
  const canGoUp = currentPath.length > 0 && currentPath !== '/';

  // ---- 在线文本编辑视图 ----
  if (editor !== null) {
    const dirty = editor.content !== editor.savedContent;
    return (
      <div className="sd-sftp">
        <div className="sd-editor-wrap">
          <div className="sd-editor-head">
            <button type="button" className="sd-btn" onClick={() => setEditor(null)}>
              <IconBack size={13} /> 返回目录
            </button>
            <span className="sd-mono" style={{ flex: 1, minWidth: 0, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }} title={editor.path}>
              {editor.path}
            </span>
            <span className="sd-tag neutral">{formatBytes(editor.size)}</span>
            {dirty ? <span className="sd-tag jump">未保存</span> : null}
            <a
              className="sd-btn"
              href={api.sftpDownloadUrl(props.host.id, editor.path)}
              download={editor.name}
              style={{ textDecoration: 'none' }}
            >
              <IconDownload size={13} /> 下载
            </a>
            {!editor.binary && !editor.truncated ? (
              <button
                type="button"
                className="sd-btn primary"
                disabled={savingFile || !dirty}
                onClick={() => void saveEditor()}
              >
                {savingFile ? <><i className="sd-spin" /> 保存中</> : <><IconCheck size={13} /> 保存</>}
              </button>
            ) : null}
          </div>
          {error !== null ? (
            <div className="sd-msg err">
              <span className="sd-msg-text">{error}</span>
              <button type="button" className="sd-msg-close" onClick={() => setError(null)} aria-label="关闭"><IconClose size={12} /></button>
            </div>
          ) : null}
          {notice !== null ? (
            <div className="sd-msg ok">
              <span className="sd-msg-text">{notice}</span>
              <button type="button" className="sd-msg-close" onClick={() => setNotice(null)} aria-label="关闭"><IconClose size={12} /></button>
            </div>
          ) : null}
          {editor.binary ? (
            <div className="sd-empty">
              该文件为二进制内容，无法在线文本编辑。<br />请使用右上角「下载」保存到本地查看。
            </div>
          ) : (
            <>
              {editor.truncated ? (
                <div className="sd-msg warn">
                  <span className="sd-msg-text">文件超过 512 KB 预览上限，当前仅展示前段内容（只读，防止截断写回）。</span>
                </div>
              ) : null}
              <textarea
                className="sd-editor-area"
                value={editor.content}
                readOnly={editor.truncated}
                spellCheck={false}
                onChange={(e) => setEditor((prev) => (prev ? { ...prev, content: e.target.value } : null))}
              />
            </>
          )}
        </div>
      </div>
    );
  }

  // ---- 目录列表视图 ----
  return (
    <div className="sd-sftp">
      <div className="sd-sftp-bar">
        <div className="sd-crumbs" aria-label="路径导航">
          {crumbs.map((c, idx) => (
            <span key={c.path} style={{ display: 'inline-flex', alignItems: 'center', gap: 2 }}>
              {idx > 0 ? <span className="sd-crumb-sep">/</span> : null}
              <button
                type="button"
                className={`sd-crumb${idx === crumbs.length - 1 ? ' current' : ''}`}
                onClick={() => void loadDir(c.path)}
                title={c.path}
              >
                {c.label}
              </button>
            </span>
          ))}
        </div>
        <button type="button" className="sd-btn sm" disabled={loading || busy} onClick={() => void loadDir(currentPath)} title="刷新目录">
          <IconRefresh size={12} /> 刷新
        </button>
        <button type="button" className="sd-btn sm" disabled={busy} onClick={() => { setMkdirOpen((v) => !v); setMkdirName(''); }} title="新建目录">
          <IconFolderPlus size={12} /> 新建目录
        </button>
        <button type="button" className="sd-btn primary sm" disabled={busy} onClick={() => fileInputRef.current?.click()} title="上传文件到当前目录(也可直接拖拽)">
          <IconUpload size={12} /> 上传
        </button>
        <input
          ref={fileInputRef}
          type="file"
          multiple
          style={{ display: 'none' }}
          onChange={(e) => {
            if (e.target.files) void uploadFiles(e.target.files);
            e.target.value = '';
          }}
        />
      </div>

      {mkdirOpen ? (
        <div className="sd-sftp-bar" style={{ background: 'var(--sd-surface-subtle)' }}>
          <input
            className="sd-search-input"
            style={{ paddingLeft: 8, maxWidth: 260 }}
            value={mkdirName}
            placeholder="输入新目录名…"
            autoFocus
            onChange={(e) => setMkdirName(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter') void runMkdir();
              else if (e.key === 'Escape') setMkdirOpen(false);
            }}
          />
          <button type="button" className="sd-btn primary sm" disabled={busy || mkdirName.trim().length === 0} onClick={() => void runMkdir()}>创建</button>
          <button type="button" className="sd-btn sm" onClick={() => setMkdirOpen(false)}>取消</button>
        </div>
      ) : null}

      {error !== null ? (
        <div className="sd-banner-wrap">
          <div className="sd-msg err">
            <span className="sd-msg-text">{error}</span>
            <button type="button" className="sd-msg-close" onClick={() => setError(null)} aria-label="关闭"><IconClose size={12} /></button>
          </div>
        </div>
      ) : null}
      {notice !== null ? (
        <div className="sd-banner-wrap">
          <div className="sd-msg ok">
            <span className="sd-msg-text">{notice}</span>
            <button type="button" className="sd-msg-close" onClick={() => setNotice(null)} aria-label="关闭"><IconClose size={12} /></button>
          </div>
        </div>
      ) : null}

      <div
        className={`sd-dropzone${dragging ? ' dragging' : ''}`}
        onDragOver={(e) => { e.preventDefault(); setDragging(true); }}
        onDragLeave={() => setDragging(false)}
        onDrop={(e) => {
          e.preventDefault();
          setDragging(false);
          if (e.dataTransfer.files.length > 0) void uploadFiles(e.dataTransfer.files);
        }}
      >
        {loading ? (
          <div className="sd-empty"><i className="sd-spin" /> 正在读取目录…</div>
        ) : (
          <table className="sd-table">
            <thead>
              <tr>
                <th>名称</th>
                <th>大小</th>
                <th className="sd-hide-xs">修改时间</th>
                <th className="sd-hide-xs">权限</th>
                <th style={{ textAlign: 'right' }}>操作</th>
              </tr>
            </thead>
            <tbody>
              {canGoUp ? (
                <tr>
                  <td colSpan={5}>
                    <button
                      type="button"
                      className="sd-file-btn"
                      onClick={() => void loadDir(parentPosixPath(currentPath))}
                    >
                      <IconFolder size={14} />
                      <span className="sd-file-name">.. (上级目录)</span>
                    </button>
                  </td>
                </tr>
              ) : null}
              {entries.length === 0 ? (
                <tr>
                  <td colSpan={5} style={{ textAlign: 'center', color: 'var(--sd-text-dim)', padding: '24px 8px' }}>
                    目录为空，可点击「上传」或直接拖入文件
                  </td>
                </tr>
              ) : entries.map((entry) => {
                const isRenaming = renameTarget?.path === entry.path;
                const isConfirmingDel = confirmDeletePath === entry.path;
                return (
                  <tr key={entry.path}>
                    <td>
                      {isRenaming ? (
                        <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}>
                          <input
                            className="sd-search-input"
                            style={{ paddingLeft: 6, width: 150 }}
                            value={renameValue}
                            autoFocus
                            onChange={(e) => setRenameValue(e.target.value)}
                            onKeyDown={(e) => {
                              if (e.key === 'Enter') void runRename();
                              else if (e.key === 'Escape') setRenameTarget(null);
                            }}
                          />
                          <button type="button" className="sd-btn primary sm" disabled={busy} onClick={() => void runRename()}>确定</button>
                          <button type="button" className="sd-btn sm" onClick={() => setRenameTarget(null)}>取消</button>
                        </span>
                      ) : (
                        <button
                          type="button"
                          className="sd-file-btn"
                          onClick={() => {
                            if (entry.kind === 'dir') void loadDir(entry.path);
                            else void openFile(entry);
                          }}
                          title={entry.path}
                        >
                          {entry.kind === 'dir' ? <IconFolder size={14} /> : entry.kind === 'symlink' ? <IconSymlink size={14} /> : <IconFile size={14} />}
                          <span className="sd-file-name">{entry.name}{entry.kind === 'dir' ? '/' : ''}</span>
                        </button>
                      )}
                    </td>
                    <td className="sd-mono">{entry.kind === 'dir' ? '—' : formatBytes(entry.size)}</td>
                    <td className="sd-mono sd-hide-xs">{formatRemoteMtime(entry.mtime)}</td>
                    <td className="sd-mono sd-hide-xs">{entry.permissions ?? '—'}</td>
                    <td style={{ textAlign: 'right', whiteSpace: 'nowrap' }}>
                      {isConfirmingDel ? (
                        <span className="sd-confirm-inline">
                          <span>删除?</span>
                          <button type="button" className="sd-btn danger-solid sm" disabled={busy} onClick={() => void runDelete(entry)}>确认</button>
                          <button type="button" className="sd-btn sm" onClick={() => setConfirmDeletePath(null)}>取消</button>
                        </span>
                      ) : (
                        <span style={{ display: 'inline-flex', gap: 3 }}>
                          {entry.kind !== 'dir' ? (
                            <a
                              className="sd-btn ghost sm icon-only"
                              href={api.sftpDownloadUrl(props.host.id, entry.path)}
                              download={entry.name}
                              title="下载文件"
                              aria-label={`下载 ${entry.name}`}
                              style={{ textDecoration: 'none' }}
                            >
                              <IconDownload size={12} />
                            </a>
                          ) : null}
                          <button
                            type="button"
                            className="sd-btn ghost sm icon-only"
                            disabled={busy}
                            onClick={() => { setRenameTarget(entry); setRenameValue(entry.name); setConfirmDeletePath(null); }}
                            title="重命名"
                            aria-label={`重命名 ${entry.name}`}
                          >
                            <IconEdit size={12} />
                          </button>
                          <button
                            type="button"
                            className="sd-btn ghost danger sm icon-only"
                            disabled={busy}
                            onClick={() => { setConfirmDeletePath(entry.path); setRenameTarget(null); }}
                            title="删除"
                            aria-label={`删除 ${entry.name}`}
                          >
                            <IconTrash size={12} />
                          </button>
                        </span>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
