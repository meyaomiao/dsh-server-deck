/**
 * ~/.ssh/config 解析(纯函数 + Include 安全递归展开):
 * 支持 Host / HostName / User / Port / IdentityFile / ProxyJump 与通配 Host 行
 * (通配 pattern 含 * 或 ? 的条目跳过)。
 * expandSshConfigIncludes / readSshConfigFile 支持 ~/.ssh/ 下 glob Include 展开,
 * 带循环检测与最大嵌套深度限制(默认 3)。
 */

import { readdir, readFile, realpath, stat } from 'node:fs/promises';
import { homedir as osHomedir } from 'node:os';
import { basename, dirname, isAbsolute, join, parse as parsePath, resolve, sep } from 'node:path';

export interface SshConfigCandidate {
  alias: string;
  /** 同一 Host 行的全部非通配别名(多别名共享一个 HostName)。 */
  aliases: string[];
  hostname?: string;
  user?: string;
  port?: number;
  identityFile?: string;
  proxyJump?: string;
}

export interface SshConfigParseResult {
  candidates: SshConfigCandidate[];
  includes: string[];
}

export interface ExpandSshConfigOptions {
  /** 相对 Include 路径的基准目录(默认 ~/.ssh)。 */
  baseDir?: string;
  /** 最大递归深度(默认 3)。 */
  maxDepth?: number;
  /** 最多展开的文件总数(默认 64)。 */
  maxFiles?: number;
  /** 单个文件最大字节数(默认 512 KB)。 */
  maxFileBytes?: number;
  /** 已在调用栈上的真实路径集合(用于循环检测)。 */
  activeStack?: Set<string>;
}

export interface ExpandedSshConfig {
  text: string;
  includedFiles: string[];
  warnings: string[];
}

const DEFAULT_MAX_DEPTH = 3;
const DEFAULT_MAX_FILES = 64;
const DEFAULT_MAX_FILE_BYTES = 512 * 1024;

function homedirPrefix(): string {
  try {
    return osHomedir();
  } catch {
    return '~';
  }
}

/** 解析 ssh config 文本为候选主机列表。 */
export function parseSshConfig(text: string): SshConfigParseResult {
  const candidates: SshConfigCandidate[] = [];
  const includes: string[] = [];
  let current: SshConfigCandidate | null = null;

  for (const rawLine of text.split(/\r?\n/)) {
    const line = rawLine.replace(/#.*$/, '').trim();
    if (line.length === 0) continue;
    const m = /^(\S+)\s+(.+)$/.exec(line);
    if (m === null) continue;
    const keyword = m[1].toLowerCase();
    const value = m[2].trim();

    if (keyword === 'host') {
      current = null;
      const names = value.split(/\s+/).filter((n) => !n.includes('*') && !n.includes('?'));
      if (names.length > 0) {
        current = { alias: names[0], aliases: names };
        candidates.push(current);
      }
      continue;
    }
    if (keyword === 'include') {
      for (const inc of value.split(/\s+/)) includes.push(inc);
      continue;
    }
    if (current === null) continue;
    if (keyword === 'hostname') current.hostname = value;
    else if (keyword === 'user') current.user = value;
    else if (keyword === 'port') {
      const p = Number(value);
      if (Number.isInteger(p) && p >= 1 && p <= 65535) current.port = p;
    } else if (keyword === 'identityfile') current.identityFile = value.replace(/^~(?=\/|$)/, homedirPrefix());
    else if (keyword === 'proxyjump') current.proxyJump = value.split(/\s+/)[0];
  }

  return { candidates, includes };
}

/** 切分 Include 行的空格/引号分隔路径列表。 */
function tokenizeIncludeArgs(raw: string): string[] {
  const tokens: string[] = [];
  let i = 0;
  while (i < raw.length) {
    while (i < raw.length && /\s/.test(raw[i]!)) i += 1;
    if (i >= raw.length || raw[i] === '#') break;
    if (raw[i] === '"') {
      i += 1;
      let buf = '';
      while (i < raw.length && raw[i] !== '"') {
        buf += raw[i];
        i += 1;
      }
      if (i < raw.length && raw[i] === '"') i += 1;
      if (buf.length > 0) tokens.push(buf);
    } else {
      let buf = '';
      while (i < raw.length && !/\s/.test(raw[i]!) && raw[i] !== '#') {
        buf += raw[i];
        i += 1;
      }
      if (buf.length > 0) tokens.push(buf);
    }
  }
  return tokens;
}

function segmentToRegex(segment: string): RegExp {
  const escaped = segment.replace(/[.+^${}()|[\]\\]/g, '\\$&');
  const pattern = escaped.replace(/\*/g, '[^/\\\\]*').replace(/\?/g, '[^/\\\\]');
  return new RegExp(`^${pattern}$`);
}

/** 无依赖安全路径 glob 展开(支持 `*` 和 `?`,按字母排序,只返回普通文件)。 */
async function expandGlobPattern(patternPath: string, maxFileBytes: number): Promise<string[]> {
  const parsed = parsePath(patternPath);
  const root = parsed.root || sep;
  const rest = patternPath.slice(root.length);
  const segments = rest.split(/[/\\]+/).filter((s) => s.length > 0);
  if (segments.length === 0) return [];

  let candidates: string[] = [root];
  for (let i = 0; i < segments.length; i += 1) {
    const seg = segments[i]!;
    const isLast = i === segments.length - 1;
    const hasWildcard = seg.includes('*') || seg.includes('?');
    const next: string[] = [];

    if (!hasWildcard) {
      for (const base of candidates) {
        const full = join(base, seg);
        try {
          const st = await stat(full);
          if (isLast ? st.isFile() && st.size <= maxFileBytes : st.isDirectory()) {
            next.push(full);
          }
        } catch {
          // 缺失或不可访问的路径按 OpenSSH 语义静默忽略
        }
      }
    } else {
      const re = segmentToRegex(seg);
      const allowDot = seg.startsWith('.');
      for (const base of candidates) {
        let entries: string[];
        try {
          entries = await readdir(base);
        } catch {
          continue;
        }
        entries.sort((a, b) => a.localeCompare(b));
        for (const name of entries) {
          if (!allowDot && name.startsWith('.')) continue;
          if (!re.test(name)) continue;
          const full = join(base, name);
          try {
            const st = await stat(full);
            if (isLast ? st.isFile() && st.size <= maxFileBytes : st.isDirectory()) {
              next.push(full);
            }
          } catch {
            // 不可读条目跳过
          }
        }
      }
    }

    candidates = next;
    if (candidates.length === 0) break;
  }

  return candidates;
}

/**
 * 递归展开 SSH 配置中的 `Include` 指令(深度上限默认 3,带循环检测与优雅降级)。
 */
export async function expandSshConfigIncludes(
  text: string,
  options: ExpandSshConfigOptions = {},
): Promise<ExpandedSshConfig> {
  const baseDir = options.baseDir ?? join(homedirPrefix(), '.ssh');
  const maxDepth = Math.max(0, options.maxDepth ?? DEFAULT_MAX_DEPTH);
  const maxFiles = Math.max(1, options.maxFiles ?? DEFAULT_MAX_FILES);
  const maxFileBytes = Math.max(1024, options.maxFileBytes ?? DEFAULT_MAX_FILE_BYTES);
  const includedFiles: string[] = [];
  const warnings: string[] = [];
  let capWarned = false;

  const walk = async (source: string, depth: number, activeStack: Set<string>): Promise<string> => {
    const outLines: string[] = [];
    for (const rawLine of source.split(/\r?\n/)) {
      const match = /^\s*include(?:\s*=\s*|\s+)(.+)$/i.exec(rawLine);
      if (match === null) {
        outLines.push(rawLine);
        continue;
      }
      const patterns = tokenizeIncludeArgs(match[1]!);
      if (patterns.length === 0) continue;

      if (depth >= maxDepth) {
        warnings.push(`Include 嵌套深度超过上限 (${maxDepth})，已跳过：${patterns.join(' ')}`);
        continue;
      }

      for (const rawPattern of patterns) {
        const expandedHome = rawPattern.replace(/^~(?=\/|\\|$)/, homedirPrefix());
        const targetPattern = isAbsolute(expandedHome) ? expandedHome : join(baseDir, expandedHome);
        const matched = await expandGlobPattern(targetPattern, maxFileBytes);
        for (const file of matched) {
          if (includedFiles.length >= maxFiles) {
            if (!capWarned) {
              capWarned = true;
              warnings.push(`Include 展开文件数量超过上限 (${maxFiles})，已跳过剩余文件`);
            }
            break;
          }
          const canonical = await realpath(file).catch(() => resolve(file));
          if (activeStack.has(canonical)) {
            warnings.push(`Include 存在循环引用，已跳过：${basename(file)}`);
            continue;
          }
          let content: string;
          try {
            content = await readFile(canonical, 'utf8');
          } catch {
            warnings.push(`无法读取 Include 文件，已跳过：${basename(file)}`);
            continue;
          }
          if (content.includes('\0')) {
            warnings.push(`Include 文件包含二进制内容，已跳过：${basename(file)}`);
            continue;
          }
          includedFiles.push(canonical);
          const nextStack = new Set(activeStack);
          nextStack.add(canonical);
          const nested = await walk(content, depth + 1, nextStack);
          outLines.push(nested);
        }
      }
    }
    return outLines.join('\n');
  };

  const expanded = await walk(text, 0, new Set(options.activeStack));
  return { text: expanded, includedFiles, warnings };
}

/** 读取 SSH 主配置文件并安全展开其中的 Include 指令。 */
export async function readSshConfigFile(
  configPath: string = join(homedirPrefix(), '.ssh', 'config'),
  options: ExpandSshConfigOptions = {},
): Promise<ExpandedSshConfig> {
  const raw = await readFile(configPath, 'utf8');
  const canonical = await realpath(configPath).catch(() => resolve(configPath));
  const baseDir = options.baseDir ?? dirname(configPath);
  const activeStack = new Set(options.activeStack);
  activeStack.add(canonical);
  return expandSshConfigIncludes(raw, { ...options, baseDir, activeStack });
}
