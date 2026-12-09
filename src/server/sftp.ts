/**
 * SFTP 文件管理后端与只读对话工具：
 *   - 复用 HostPool 长连接打开 SFTP 子系统（conn.sftp()），不修改 pool.ts 核心逻辑
 *   - 严格远端路径规范化（posix.normalize、拒绝 NUL 字节、~ / 空路径经 realpath('.') 解析）
 *   - 文本读取上限 512 KB（NUL 字节二进制检测）、文本写入上限 2 MB、文件上传上限 16 MB（JSON base64 HTTP 体 24 MB）
 *   - 下载流式透传 + RFC 5987 安全 Content-Disposition
 *   - 只读 AI 工具：server_deck_sftp_list / server_deck_sftp_read（按 LLM 上下文安全截断）
 */

import type { IncomingMessage, ServerResponse } from 'node:http';
import { posix } from 'node:path';
import type { FileEntryWithStats, SFTPWrapper, Stats } from 'ssh2';
import { defineTool } from '@deepseek-ai/dsh-tools';
import type { HostEntry } from '../types.ts';
import type {
  SftpEntry,
  SftpEntryKind,
  SftpListResponse,
  SftpReadResponse,
  SftpUploadResponse,
  SftpWriteResponse,
} from './feature-types.ts';
import type { HostPool } from './pool.ts';
import { resolveHost, type HostPick } from './resolve-host.ts';
import type { HostStore } from './store.ts';
import { truncateCapture } from './wrap-command.ts';

export const SFTP_MAX_READ_BYTES = 512 * 1024;
export const SFTP_MAX_WRITE_BYTES = 2 * 1024 * 1024;
export const SFTP_MAX_UPLOAD_BYTES = 16 * 1024 * 1024;
export const SFTP_MAX_UPLOAD_JSON_BODY_BYTES = 24 * 1024 * 1024;
const SFTP_OPEN_TIMEOUT_MS = 15_000;
const SFTP_LLM_MAX_ENTRIES = 200;

const S_IFMT = 0o170000;
const S_IFDIR = 0o040000;
const S_IFREG = 0o100000;
const S_IFLNK = 0o120000;

export function httpError(status: number, message: string): Error & { status: number } {
  return Object.assign(new Error(message), { status });
}

function messageOf(error: unknown): string {
  return error instanceof Error ? error.message : String(error);
}

/** 将 ssh2/SFTP 错误码映射为合理 HTTP 状态码。 */
export function mapSftpError(error: unknown, fallbackMessage: string): Error & { status: number } {
  if (error instanceof Error && typeof (error as { status?: unknown }).status === 'number') {
    return error as Error & { status: number };
  }
  const code = (error as { code?: unknown } | null | undefined)?.code;
  const msg = messageOf(error);
  if (code === 2 || /no such file|ENOENT/i.test(msg)) {
    return httpError(404, `${fallbackMessage}: 路径不存在`);
  }
  if (code === 3 || /permission denied|EACCES/i.test(msg)) {
    return httpError(403, `${fallbackMessage}: 权限不足`);
  }
  if (/not empty|ENOTEMPTY/i.test(msg)) {
    return httpError(409, `${fallbackMessage}: 目录非空`);
  }
  return httpError(500, `${fallbackMessage}: ${msg}`);
}

function isAbsoluteRemotePath(p: string): boolean {
  return p.startsWith('/') || /^[A-Za-z]:\//.test(p);
}

function stripTrailingSlash(p: string): string {
  if (p === '/' || /^[A-Za-z]:\/$/.test(p) || /^\/[A-Za-z]:\/$/.test(p)) return p;
  return p.length > 1 && p.endsWith('/') ? p.slice(0, -1) : p;
}

export function isRootRemotePath(p: string): boolean {
  const clean = stripTrailingSlash(p);
  return clean === '/' || /^\/?[A-Za-z]:\/?$/.test(clean);
}

/**
 * 严格规范化远端 POSIX 路径：
 * - 拒绝 NUL 字节
 * - 空路径 / `~` 映射到 homeDir
 * - `~/...` 相对 homeDir 展开
 * - 相对路径基于 homeDir 解析
 * - 统一走 posix.normalize 并移除多余尾部斜杠
 */
export function normalizeRemotePath(raw: string | undefined | null, homeDir: string): string {
  if (homeDir.includes('\0')) throw httpError(400, '主目录路径非法');
  const cleanHome = stripTrailingSlash(posix.normalize(homeDir.trim() || '/'));

  if (raw === undefined || raw === null) return cleanHome;
  if (raw.includes('\0')) throw httpError(400, '路径包含非法空字节');
  const trimmed = raw.trim();
  if (trimmed.length === 0 || trimmed === '~') return cleanHome;

  let combined: string;
  if (trimmed === '~/' || trimmed.startsWith('~/')) {
    const rest = trimmed.slice(2);
    combined = rest.length === 0 ? cleanHome : posix.join(cleanHome, rest);
  } else if (isAbsoluteRemotePath(trimmed)) {
    combined = trimmed;
  } else {
    combined = posix.join(cleanHome, trimmed);
  }
  return stripTrailingSlash(posix.normalize(combined));
}

/** 校验上传文件名，防止目录穿越或控制字符注入。 */
export function sanitizeUploadFilename(filename: unknown): string {
  if (typeof filename !== 'string') throw httpError(400, 'filename 必须为字符串');
  if (filename.includes('\0') || /[\r\n]/.test(filename)) {
    throw httpError(400, 'filename 包含非法控制字符');
  }
  const trimmed = filename.trim();
  if (trimmed.length === 0 || trimmed === '.' || trimmed === '..') {
    throw httpError(400, 'filename 无效');
  }
  if (trimmed.includes('/') || trimmed.includes('\\')) {
    throw httpError(400, 'filename 不能包含路径分隔符');
  }
  return trimmed;
}

/** 构造 RFC 5987 安全的下载 Content-Disposition 响应头。 */
export function buildContentDisposition(remotePath: string): string {
  const base = posix.basename(remotePath) || 'download';
  const cleaned = base.replace(/[\r\n\0/\\]/g, '_');
  const ascii = cleaned.replace(/[^\x20-\x7E]|["\\;]/g, '_').replace(/^_+$/, '') || 'download';
  const encoded = encodeURIComponent(cleaned).replace(
    /[!'()*]/g,
    (ch) => `%${ch.charCodeAt(0).toString(16).toUpperCase()}`,
  );
  return `attachment; filename="${ascii}"; filename*=UTF-8''${encoded}`;
}

export function entryKindFromStats(mode: number | undefined, stats?: Partial<Stats>, longname?: string): SftpEntryKind {
  if (typeof stats?.isDirectory === 'function' && stats.isDirectory()) return 'dir';
  if (typeof stats?.isSymbolicLink === 'function' && stats.isSymbolicLink()) return 'symlink';
  if (typeof stats?.isFile === 'function' && stats.isFile()) return 'file';
  if (typeof mode === 'number' && (mode & S_IFMT) !== 0) {
    const ft = mode & S_IFMT;
    if (ft === S_IFDIR) return 'dir';
    if (ft === S_IFLNK) return 'symlink';
    if (ft === S_IFREG) return 'file';
    return 'other';
  }
  const lead = longname?.[0];
  if (lead === 'd') return 'dir';
  if (lead === 'l') return 'symlink';
  if (lead === '-') return 'file';
  return 'other';
}

export function formatPermissions(mode: number, kind: SftpEntryKind): string {
  const lead = kind === 'dir' ? 'd' : kind === 'symlink' ? 'l' : kind === 'file' ? '-' : '?';
  const u = [
    (mode & 0o400) !== 0 ? 'r' : '-',
    (mode & 0o200) !== 0 ? 'w' : '-',
    (mode & 0o4000) !== 0 ? ((mode & 0o100) !== 0 ? 's' : 'S') : ((mode & 0o100) !== 0 ? 'x' : '-'),
  ];
  const g = [
    (mode & 0o040) !== 0 ? 'r' : '-',
    (mode & 0o020) !== 0 ? 'w' : '-',
    (mode & 0o2000) !== 0 ? ((mode & 0o010) !== 0 ? 's' : 'S') : ((mode & 0o010) !== 0 ? 'x' : '-'),
  ];
  const o = [
    (mode & 0o004) !== 0 ? 'r' : '-',
    (mode & 0o002) !== 0 ? 'w' : '-',
    (mode & 0o1000) !== 0 ? ((mode & 0o001) !== 0 ? 't' : 'T') : ((mode & 0o001) !== 0 ? 'x' : '-'),
  ];
  return `${lead}${u.join('')}${g.join('')}${o.join('')}`;
}

function normalizeMtimeMs(rawMtime: number | undefined): number {
  if (typeof rawMtime !== 'number' || !Number.isFinite(rawMtime) || rawMtime <= 0) return 0;
  return rawMtime < 1e12 ? Math.round(rawMtime * 1000) : Math.round(rawMtime);
}

/** 复用 HostPool 长连接打开 SFTP 子系统。 */
export async function openSftp(pool: HostPool, hostId: string): Promise<SFTPWrapper> {
  const conn = await pool.connect(hostId);
  return new Promise<SFTPWrapper>((resolve, reject) => {
    let settled = false;
    const timer = setTimeout(() => {
      if (!settled) {
        settled = true;
        reject(httpError(504, '打开 SFTP 会话超时'));
      }
    }, SFTP_OPEN_TIMEOUT_MS);
    try {
      conn.sftp((error, sftp) => {
        clearTimeout(timer);
        if (sftp !== undefined) {
          // 防止 ssh2 SFTPWrapper 触发致命协议 error 时因无监听器导致宿主进程未捕获异常崩溃。
          sftp.on('error', () => { /* 由具体请求回调或流错误事件处理 */ });
        }
        if (settled) {
          try { sftp?.end(); } catch { /* ignore */ }
          return;
        }
        settled = true;
        if ((error !== undefined && error !== null) || sftp === undefined) {
          reject(httpError(502, `打开 SFTP 失败: ${error ? messageOf(error) : '无返回通道'}`));
          return;
        }
        resolve(sftp);
      });
    } catch (error) {
      clearTimeout(timer);
      if (!settled) {
        settled = true;
        reject(httpError(502, `打开 SFTP 失败: ${messageOf(error)}`));
      }
    }
  });
}

export async function withSftp<T>(
  pool: HostPool,
  hostId: string,
  fn: (sftp: SFTPWrapper) => Promise<T>,
): Promise<T> {
  const sftp = await openSftp(pool, hostId);
  try {
    return await fn(sftp);
  } finally {
    try { sftp.end(); } catch { /* ignore */ }
  }
}

function sftpRealpath(sftp: SFTPWrapper, target: string): Promise<string> {
  return new Promise((resolve, reject) => {
    sftp.realpath(target, (err, absPath) => {
      if (err !== undefined && err !== null) reject(err);
      else resolve(absPath);
    });
  });
}

function sftpReaddir(sftp: SFTPWrapper, target: string): Promise<FileEntryWithStats[]> {
  return new Promise((resolve, reject) => {
    sftp.readdir(target, (err, list) => {
      if (err !== undefined && err !== null) reject(mapSftpError(err, '读取目录失败'));
      else resolve(list);
    });
  });
}

function sftpStat(sftp: SFTPWrapper, target: string): Promise<Stats> {
  return new Promise((resolve, reject) => {
    sftp.stat(target, (err, stats) => {
      if (err !== undefined && err !== null) reject(mapSftpError(err, '获取文件信息失败'));
      else resolve(stats);
    });
  });
}

function sftpLstat(sftp: SFTPWrapper, target: string): Promise<Stats> {
  return new Promise((resolve, reject) => {
    sftp.lstat(target, (err, stats) => {
      if (err !== undefined && err !== null) reject(mapSftpError(err, '获取路径信息失败'));
      else resolve(stats);
    });
  });
}

function sftpWriteFile(sftp: SFTPWrapper, target: string, data: Buffer): Promise<void> {
  return new Promise((resolve, reject) => {
    sftp.writeFile(target, data, (err) => {
      if (err !== undefined && err !== null) reject(mapSftpError(err, '写入文件失败'));
      else resolve();
    });
  });
}

function sftpMkdirRaw(sftp: SFTPWrapper, target: string): Promise<void> {
  return new Promise((resolve, reject) => {
    sftp.mkdir(target, (err) => {
      if (err !== undefined && err !== null) reject(mapSftpError(err, '创建目录失败'));
      else resolve();
    });
  });
}

function sftpRenameRaw(sftp: SFTPWrapper, from: string, to: string): Promise<void> {
  return new Promise((resolve, reject) => {
    sftp.rename(from, to, (err) => {
      if (err !== undefined && err !== null) reject(mapSftpError(err, '重命名失败'));
      else resolve();
    });
  });
}

function sftpUnlinkRaw(sftp: SFTPWrapper, target: string): Promise<void> {
  return new Promise((resolve, reject) => {
    sftp.unlink(target, (err) => {
      if (err !== undefined && err !== null) reject(mapSftpError(err, '删除文件失败'));
      else resolve();
    });
  });
}

function sftpRmdirRaw(sftp: SFTPWrapper, target: string): Promise<void> {
  return new Promise((resolve, reject) => {
    sftp.rmdir(target, (err) => {
      if (err !== undefined && err !== null) {
        const code = (err as { code?: unknown }).code;
        const msg = messageOf(err);
        if (code === 4 || /failure|not empty|ENOTEMPTY/i.test(msg)) {
          reject(httpError(409, '目录非空或无法删除（仅允许删除空目录）'));
          return;
        }
        reject(mapSftpError(err, '删除目录失败'));
      } else {
        resolve();
      }
    });
  });
}

async function resolvePathOnSftp(sftp: SFTPWrapper, rawPath: string | undefined | null): Promise<string> {
  if (typeof rawPath === 'string' && rawPath.includes('\0')) {
    throw httpError(400, '路径包含非法空字节');
  }
  const trimmed = rawPath?.trim() ?? '';
  if (trimmed.length > 0 && isAbsoluteRemotePath(trimmed)) {
    return normalizeRemotePath(trimmed, '/');
  }
  let home = '/';
  try {
    home = await sftpRealpath(sftp, '.');
  } catch {
    home = '/';
  }
  return normalizeRemotePath(rawPath, home);
}

/** 列出远端目录内容，按目录优先 + 文件名排序。 */
export async function sftpList(
  pool: HostPool,
  hostId: string,
  rawPath?: string | null,
): Promise<SftpListResponse> {
  return withSftp(pool, hostId, async (sftp) => {
    const dirPath = await resolvePathOnSftp(sftp, rawPath);
    const rawEntries = await sftpReaddir(sftp, dirPath);
    const entries: SftpEntry[] = [];
    for (const item of rawEntries) {
      if (item.filename === '.' || item.filename === '..') continue;
      const mode = typeof item.attrs?.mode === 'number' ? item.attrs.mode : 0;
      const kind = entryKindFromStats(mode, item.attrs, item.longname);
      const fullPath = dirPath === '/' ? `/${item.filename}` : posix.join(dirPath, item.filename);
      entries.push({
        name: item.filename,
        path: fullPath,
        kind,
        size: typeof item.attrs?.size === 'number' && Number.isFinite(item.attrs.size) ? item.attrs.size : 0,
        mtime: normalizeMtimeMs(item.attrs?.mtime),
        mode,
        permissions: formatPermissions(mode, kind),
      });
    }
    entries.sort((a, b) => {
      const aDir = a.kind === 'dir' ? 0 : 1;
      const bDir = b.kind === 'dir' ? 0 : 1;
      if (aDir !== bDir) return aDir - bDir;
      return a.name.localeCompare(b.name);
    });
    return { ok: true, path: dirPath, entries };
  });
}

function readStreamCapped(sftp: SFTPWrapper, target: string, maxBytes: number): Promise<Buffer> {
  return new Promise((resolve, reject) => {
    const stream = sftp.createReadStream(target, { start: 0, end: maxBytes });
    const chunks: Buffer[] = [];
    let total = 0;
    let settled = false;
    const finish = (buf: Buffer): void => {
      if (settled) return;
      settled = true;
      resolve(buf);
    };
    const fail = (err: unknown): void => {
      if (settled) return;
      settled = true;
      reject(mapSftpError(err, '读取文件失败'));
    };
    stream.on('data', (chunk: Buffer | string) => {
      const buf = Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk);
      chunks.push(buf);
      total += buf.length;
      if (total > maxBytes) {
        finish(Buffer.concat(chunks, total));
        stream.destroy();
      }
    });
    stream.on('end', () => finish(Buffer.concat(chunks, total)));
    stream.on('error', fail);
    stream.on('close', () => finish(Buffer.concat(chunks, total)));
  });
}

/** 读取远端文本文件（上限 512 KB，含 NUL 字节检测）。 */
export async function sftpRead(
  pool: HostPool,
  hostId: string,
  rawPath: string | undefined | null,
): Promise<SftpReadResponse> {
  if (rawPath === undefined || rawPath === null || rawPath.trim().length === 0) {
    throw httpError(400, 'path 不能为空');
  }
  return withSftp(pool, hostId, async (sftp) => {
    const remotePath = await resolvePathOnSftp(sftp, rawPath);
    const stats = await sftpStat(sftp, remotePath);
    if (entryKindFromStats(stats.mode, stats) === 'dir') {
      throw httpError(400, '目标路径是目录，无法按文件读取');
    }
    const statSize = typeof stats.size === 'number' && Number.isFinite(stats.size) ? stats.size : 0;
    const rawBuf = await readStreamCapped(sftp, remotePath, SFTP_MAX_READ_BYTES);
    const truncated = rawBuf.length > SFTP_MAX_READ_BYTES || statSize > SFTP_MAX_READ_BYTES;
    const slice = rawBuf.length > SFTP_MAX_READ_BYTES ? rawBuf.subarray(0, SFTP_MAX_READ_BYTES) : rawBuf;
    const reportedSize = Math.max(statSize, slice.length);
    const binary = slice.includes(0);
    return {
      ok: true,
      path: remotePath,
      size: reportedSize,
      content: binary ? '' : slice.toString('utf8'),
      truncated: binary ? false : truncated,
      binary,
    };
  });
}

/** 写入远端文本文件（上限 2 MB）。 */
export async function sftpWrite(
  pool: HostPool,
  hostId: string,
  rawPath: unknown,
  content: unknown,
): Promise<SftpWriteResponse> {
  if (typeof rawPath !== 'string' || rawPath.trim().length === 0) {
    throw httpError(400, 'path 不能为空');
  }
  if (typeof content !== 'string') {
    throw httpError(400, 'content 必须为字符串');
  }
  const buf = Buffer.from(content, 'utf8');
  if (buf.length > SFTP_MAX_WRITE_BYTES) {
    throw httpError(413, `写入内容超过上限 (${Math.round(SFTP_MAX_WRITE_BYTES / (1024 * 1024))} MB)`);
  }
  return withSftp(pool, hostId, async (sftp) => {
    const remotePath = await resolvePathOnSftp(sftp, rawPath);
    if (isRootRemotePath(remotePath)) throw httpError(400, '目标文件路径无效');
    await sftpWriteFile(sftp, remotePath, buf);
    return { ok: true, path: remotePath, size: buf.length };
  });
}

/** 上传二进制文件到远端目录（上限 16 MB）。 */
export async function sftpUpload(
  pool: HostPool,
  hostId: string,
  rawDirPath: string | undefined | null,
  filename: unknown,
  data: Buffer,
): Promise<SftpUploadResponse> {
  const safeName = sanitizeUploadFilename(filename);
  if (data.length > SFTP_MAX_UPLOAD_BYTES) {
    throw httpError(413, `上传文件超过上限 (${Math.round(SFTP_MAX_UPLOAD_BYTES / (1024 * 1024))} MB)`);
  }
  return withSftp(pool, hostId, async (sftp) => {
    const dirPath = await resolvePathOnSftp(sftp, rawDirPath);
    const targetPath = dirPath === '/' ? `/${safeName}` : posix.join(dirPath, safeName);
    if (posix.basename(targetPath) !== safeName) {
      throw httpError(400, '目标文件名非法');
    }
    await sftpWriteFile(sftp, targetPath, data);
    return { ok: true, path: targetPath, size: data.length };
  });
}

export function readRawBody(req: IncomingMessage, maxBytes: number): Promise<Buffer> {
  return new Promise((resolve, reject) => {
    const chunks: Buffer[] = [];
    let total = 0;
    let rejected = false;
    req.on('data', (chunk: Buffer | string) => {
      if (rejected) return;
      const buf = Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk);
      total += buf.length;
      if (total > maxBytes) {
        rejected = true;
        reject(httpError(413, '请求体超过允许上限'));
        req.destroy();
        return;
      }
      chunks.push(buf);
    });
    req.on('end', () => {
      if (!rejected) resolve(Buffer.concat(chunks, total));
    });
    req.on('error', (err) => {
      if (!rejected) {
        rejected = true;
        reject(err);
      }
    });
  });
}

/** 处理 POST /hosts/:id/sftp/upload（兼容 JSON base64 与 application/octet-stream，上限 16 MB 文件 / 24 MB HTTP 体）。 */
export async function handleSftpUpload(
  req: IncomingMessage,
  url: URL,
  pool: HostPool,
  hostId: string,
): Promise<SftpUploadResponse> {
  const contentType = (req.headers['content-type'] ?? '').toLowerCase();
  if (contentType.startsWith('application/octet-stream')) {
    const dirParam = url.searchParams.get('path');
    const filename = url.searchParams.get('filename');
    const data = await readRawBody(req, SFTP_MAX_UPLOAD_BYTES);
    return sftpUpload(pool, hostId, dirParam, filename, data);
  }

  const raw = await readRawBody(req, SFTP_MAX_UPLOAD_JSON_BODY_BYTES);
  let parsed: { path?: unknown; filename?: unknown; base64?: unknown };
  try {
    parsed = JSON.parse(raw.toString('utf8')) as { path?: unknown; filename?: unknown; base64?: unknown };
  } catch {
    throw httpError(400, 'JSON 解析失败');
  }
  if (parsed === null || typeof parsed !== 'object' || Array.isArray(parsed)) {
    throw httpError(400, '上传请求体无效');
  }
  if (parsed.path !== undefined && parsed.path !== null && typeof parsed.path !== 'string') {
    throw httpError(400, 'path 必须为字符串');
  }
  if (typeof parsed.base64 !== 'string') {
    throw httpError(400, 'base64 必须为字符串');
  }
  const compact = parsed.base64.replace(/\s+/g, '');
  if (compact.length % 4 !== 0 || !/^[A-Za-z0-9+/]*={0,2}$/.test(compact)) {
    throw httpError(400, 'base64 编码无效');
  }
  const data = Buffer.from(compact, 'base64');
  return sftpUpload(pool, hostId, parsed.path as string | undefined, parsed.filename, data);
}

/** 处理 GET /hosts/:id/sftp/download?path=...，流式输出远端文件并确保会话释放。 */
export async function handleSftpDownload(
  res: ServerResponse,
  pool: HostPool,
  hostId: string,
  rawPath: string | undefined | null,
): Promise<void> {
  if (rawPath === undefined || rawPath === null || rawPath.trim().length === 0) {
    throw httpError(400, 'path 不能为空');
  }
  const sftp = await openSftp(pool, hostId);
  let closed = false;
  const closeSftp = (): void => {
    if (closed) return;
    closed = true;
    try { sftp.end(); } catch { /* ignore */ }
  };

  try {
    const remotePath = await resolvePathOnSftp(sftp, rawPath);
    const stats = await sftpStat(sftp, remotePath);
    if (entryKindFromStats(stats.mode, stats) === 'dir') {
      throw httpError(400, '无法直接下载目录');
    }

    await new Promise<void>((resolve, reject) => {
      const stream = sftp.createReadStream(remotePath);
      let headersSent = false;
      let settled = false;
      const done = (err?: unknown): void => {
        if (settled) return;
        settled = true;
        closeSftp();
        if (err !== undefined) reject(err);
        else resolve();
      };

      const sendHeaders = (): void => {
        if (headersSent) return;
        headersSent = true;
        const headers: Record<string, string> = {
          'content-type': 'application/octet-stream',
          'content-disposition': buildContentDisposition(remotePath),
          'cache-control': 'no-store',
        };
        if (typeof stats.size === 'number' && Number.isFinite(stats.size) && stats.size > 0) {
          headers['content-length'] = String(stats.size);
        }
        res.writeHead(200, headers);
      };

      stream.once('data', (firstChunk: Buffer | string) => {
        if (settled) return;
        sendHeaders();
        stream.pause();
        stream.unshift(firstChunk);
        stream.pipe(res);
      });
      stream.once('end', () => {
        if (!headersSent && !settled) {
          sendHeaders();
          res.end();
        }
      });
      stream.on('error', (err: Error) => {
        if (!headersSent) {
          done(mapSftpError(err, '下载文件失败'));
        } else {
          res.destroy(err);
          done();
        }
      });
      res.on('finish', () => done());
      res.on('close', () => {
        stream.destroy();
        done();
      });
    });
  } finally {
    closeSftp();
  }
}

/** 创建远端目录。 */
export async function sftpMkdir(
  pool: HostPool,
  hostId: string,
  rawPath: unknown,
): Promise<{ ok: true; path: string }> {
  if (typeof rawPath !== 'string' || rawPath.trim().length === 0) {
    throw httpError(400, 'path 不能为空');
  }
  return withSftp(pool, hostId, async (sftp) => {
    const remotePath = await resolvePathOnSftp(sftp, rawPath);
    if (isRootRemotePath(remotePath)) throw httpError(400, '无法创建根目录');
    await sftpMkdirRaw(sftp, remotePath);
    return { ok: true, path: remotePath };
  });
}

/** 重命名或移动远端文件/目录。 */
export async function sftpRename(
  pool: HostPool,
  hostId: string,
  rawFrom: unknown,
  rawTo: unknown,
): Promise<{ ok: true }> {
  if (typeof rawFrom !== 'string' || rawFrom.trim().length === 0) {
    throw httpError(400, 'from 不能为空');
  }
  if (typeof rawTo !== 'string' || rawTo.trim().length === 0) {
    throw httpError(400, 'to 不能为空');
  }
  return withSftp(pool, hostId, async (sftp) => {
    const fromPath = await resolvePathOnSftp(sftp, rawFrom);
    const toPath = await resolvePathOnSftp(sftp, rawTo);
    if (isRootRemotePath(fromPath) || isRootRemotePath(toPath)) {
      throw httpError(400, '禁止对根目录执行重命名');
    }
    await sftpRenameRaw(sftp, fromPath, toPath);
    return { ok: true };
  });
}

/** 删除远端文件/软链（unlink）或空目录（rmdir）；绝不执行递归删除。 */
export async function sftpDelete(
  pool: HostPool,
  hostId: string,
  rawPath: string | undefined | null,
): Promise<{ ok: true }> {
  if (rawPath === undefined || rawPath === null || rawPath.trim().length === 0) {
    throw httpError(400, 'path 不能为空');
  }
  return withSftp(pool, hostId, async (sftp) => {
    const remotePath = await resolvePathOnSftp(sftp, rawPath);
    if (isRootRemotePath(remotePath)) {
      throw httpError(400, '禁止删除根目录');
    }
    const stats = await sftpLstat(sftp, remotePath);
    if (entryKindFromStats(stats.mode, stats) === 'dir') {
      await sftpRmdirRaw(sftp, remotePath);
    } else {
      await sftpUnlinkRaw(sftp, remotePath);
    }
    return { ok: true };
  });
}

function toPick(h: HostEntry): HostPick {
  return { id: h.id, name: h.name, host: h.host, port: h.port, username: h.username, tags: h.tags };
}

/** 注册只读 SFTP 对话工具：server_deck_sftp_list 与 server_deck_sftp_read。 */
export function registerSftpTools(
  ctx: {
    tools: { register: (tool: unknown) => unknown };
    systemPrompt?: { section: (spec: { name: string; order: number; text: string }) => unknown };
  },
  store: HostStore,
  pool: HostPool,
): void {
  ctx.systemPrompt?.section({
    name: 'tool:server_deck_sftp',
    order: 126,
    text: 'Use server_deck_sftp_list and server_deck_sftp_read for safe read-only remote directory listing and file inspection on Server Deck hosts.',
  });

  ctx.tools.register(
    defineTool({
      name: 'server_deck_sftp_list',
      description:
        'List files and directories on a Server Deck host via SFTP (read-only). Defaults to the remote home directory.',
      parameters: {
        host: {
          type: 'string',
          required: true,
          description: 'Host id, display name, IP, user@host, or unique substring.',
        },
        path: {
          type: 'string',
          description: 'Remote directory path (default: remote home directory).',
        },
      },
      output: {
        schema: {
          type: 'object',
          additionalProperties: false,
          properties: {
            hostId: { type: 'string', required: true },
            name: { type: 'string', required: true },
            path: { type: 'string', required: true },
            totalEntries: { type: 'integer', required: true },
            truncated: { type: 'boolean', required: true },
            entries: {
              type: 'array',
              required: true,
              items: {
                type: 'object',
                additionalProperties: false,
                properties: {
                  name: { type: 'string', required: true },
                  path: { type: 'string', required: true },
                  kind: { type: 'string', required: true },
                  size: { type: 'integer', required: true },
                  mtime: { type: 'integer', required: true },
                  permissions: { type: 'string', required: true },
                },
              },
            },
          },
        },
        render: (_args, value) => {
          const head = `${value.name} (${value.hostId}) ${value.path} (${String(value.totalEntries)} items${value.truncated ? ', truncated' : ''})`;
          const lines = value.entries.map((e) => `${e.permissions} ${String(e.size).padStart(10, ' ')} ${e.name}${e.kind === 'dir' ? '/' : ''}`);
          return [{ type: 'text', text: lines.length > 0 ? `${head}\n${lines.join('\n')}` : head }];
        },
      },
      isConcurrencySafe: () => true,
      async execute(args) {
        const resolved = resolveHost(store.list().map(toPick), args.host);
        if (!resolved.ok) throw new Error(resolved.error);
        const listed = await sftpList(pool, resolved.host.id, args.path);
        const truncated = listed.entries.length > SFTP_LLM_MAX_ENTRIES;
        const sliced = listed.entries.slice(0, SFTP_LLM_MAX_ENTRIES).map((e) => ({
          name: e.name,
          path: e.path,
          kind: e.kind,
          size: e.size,
          mtime: e.mtime,
          permissions: e.permissions,
        }));
        return {
          hostId: resolved.host.id,
          name: resolved.host.name,
          path: listed.path,
          totalEntries: listed.entries.length,
          truncated,
          entries: sliced,
        };
      },
    }),
  );

  ctx.tools.register(
    defineTool({
      name: 'server_deck_sftp_read',
      description:
        'Read a remote text file on a Server Deck host via SFTP (read-only, safely truncated for LLM context). Binary files are detected and not dumped.',
      parameters: {
        host: {
          type: 'string',
          required: true,
          description: 'Host id, display name, IP, user@host, or unique substring.',
        },
        path: {
          type: 'string',
          required: true,
          description: 'Remote file path to read.',
        },
      },
      output: {
        schema: {
          type: 'object',
          additionalProperties: false,
          properties: {
            hostId: { type: 'string', required: true },
            name: { type: 'string', required: true },
            path: { type: 'string', required: true },
            size: { type: 'integer', required: true },
            content: { type: 'string', required: true },
            truncated: { type: 'boolean', required: true },
            binary: { type: 'boolean', required: true },
          },
        },
        render: (_args, value) => {
          const head = `${value.name} (${value.hostId}) ${value.path} (${String(value.size)} bytes${value.binary ? ', binary' : ''}${value.truncated ? ', truncated' : ''})`;
          if (value.binary) return [{ type: 'text', text: `${head}\n[binary file omitted]` }];
          return [{ type: 'text', text: value.content.length > 0 ? `${head}\n${value.content}` : head }];
        },
      },
      isConcurrencySafe: () => true,
      async execute(args) {
        const resolved = resolveHost(store.list().map(toPick), args.host);
        if (!resolved.ok) throw new Error(resolved.error);
        const file = await sftpRead(pool, resolved.host.id, args.path);
        const capped = file.binary ? { text: '', truncated: false } : truncateCapture(file.content);
        return {
          hostId: resolved.host.id,
          name: resolved.host.name,
          path: file.path,
          size: file.size,
          content: capped.text,
          truncated: file.truncated || capped.truncated,
          binary: file.binary,
        };
      },
    }),
  );
}
