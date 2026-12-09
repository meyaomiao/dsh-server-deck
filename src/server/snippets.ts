/**
 * 命令片段库与多主机并发批量执行：
 *   - 持久化用户自定义片段于 <DSH_HOME || ~/.dsh>/server-deck-snippets.json（原子写）
 *   - 内置 6 条只读常用诊断预设（builtin: true，不可误删/覆写）
 *   - 批量执行（POST /snippets/batch-exec）：并发上限 4，复用 wrapRemoteCommand + clampTimeoutMs + truncateCapture
 */

import { randomBytes } from 'node:crypto';
import { mkdir, readFile, rename, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import type { BatchExecResult, SnippetEntry, SnippetInput } from './feature-types.ts';
import type { HostPool } from './pool.ts';
import type { MetricRecorder } from './recorder.ts';
import { httpError } from './sftp.ts';
import type { HostStore } from './store.ts';
import { defaultDshDir } from './tunnels.ts';
import { clampTimeoutMs, truncateCapture, wrapRemoteCommand } from './wrap-command.ts';

const BATCH_CONCURRENCY = 4;
const MAX_BATCH_HOSTS = 50;
const MAX_COMMAND_LEN = 8_192;

export const BUILTIN_SNIPPETS: readonly SnippetEntry[] = Object.freeze([
  {
    id: 'builtin_disk_usage',
    name: '磁盘占用 (df -h)',
    command: 'df -h',
    description: '查看所有挂载点磁盘容量与使用率',
    tags: ['disk', 'readonly'],
    autoRun: true,
    builtin: true,
  },
  {
    id: 'builtin_top_procs',
    name: '高负载进程 (Top CPU)',
    command: 'ps aux --sort=-%cpu 2>/dev/null | head -n 15 || ps aux | head -n 15',
    description: '查看 CPU 占用最高的进程列表',
    tags: ['cpu', 'process', 'readonly'],
    autoRun: true,
    builtin: true,
  },
  {
    id: 'builtin_listen_ports',
    name: '监听端口 (ss / netstat)',
    command: 'ss -tulnp 2>/dev/null || netstat -tulnp 2>/dev/null',
    description: '查看当前处于监听状态的 TCP/UDP 端口及进程',
    tags: ['network', 'readonly'],
    autoRun: true,
    builtin: true,
  },
  {
    id: 'builtin_docker_ps',
    name: 'Docker 容器状态',
    command: 'docker ps -a --format "table {{.Names}}\\t{{.Status}}\\t{{.Ports}}"',
    description: '列出所有 Docker 容器运行状态与端口映射',
    tags: ['docker', 'readonly'],
    autoRun: true,
    builtin: true,
  },
  {
    id: 'builtin_systemd_failed',
    name: 'Systemd 异常服务',
    command: 'systemctl --failed --no-pager',
    description: '检查处于 failed 状态的 systemd 服务单元',
    tags: ['systemd', 'readonly'],
    autoRun: true,
    builtin: true,
  },
  {
    id: 'builtin_journal_errors',
    name: '近期系统错误日志',
    command: 'journalctl -p err -n 30 --no-pager',
    description: '查看最近 30 条 error 及以上级别的 journald 日志',
    tags: ['logs', 'systemd', 'readonly'],
    autoRun: true,
    builtin: true,
  },
]);

const BUILTIN_IDS = new Set(BUILTIN_SNIPPETS.map((s) => s.id));

interface SnippetsBlob {
  version: 1;
  snippets: SnippetEntry[];
}

function messageOf(error: unknown): string {
  return error instanceof Error ? error.message : String(error);
}

async function atomicWriteJson(filePath: string, dirPath: string, data: unknown): Promise<void> {
  await mkdir(dirPath, { recursive: true });
  const tmp = `${filePath}.${process.pid}.${randomBytes(4).toString('hex')}.tmp`;
  await writeFile(tmp, `${JSON.stringify(data, null, 2)}\n`, 'utf8');
  await rename(tmp, filePath);
}

function normalizeSnippetFields(
  raw: unknown,
  requireAll: boolean,
): Partial<Omit<SnippetEntry, 'id' | 'builtin'>> {
  if (raw === null || typeof raw !== 'object' || Array.isArray(raw)) {
    throw httpError(400, '片段请求体无效');
  }
  const input = raw as SnippetInput;
  const out: Partial<Omit<SnippetEntry, 'id' | 'builtin'>> = {};

  if (input.name !== undefined || requireAll) {
    if (typeof input.name !== 'string' || input.name.trim().length === 0) {
      throw httpError(400, 'name 不能为空');
    }
    const name = input.name.trim();
    if (name.length > 120) throw httpError(400, 'name 长度不能超过 120 字符');
    out.name = name;
  }

  if (input.command !== undefined || requireAll) {
    if (typeof input.command !== 'string' || input.command.trim().length === 0) {
      throw httpError(400, 'command 不能为空');
    }
    const command = input.command.trim();
    if (command.length > MAX_COMMAND_LEN) {
      throw httpError(400, `command 长度不能超过 ${String(MAX_COMMAND_LEN)} 字符`);
    }
    out.command = command;
  }

  if (input.description !== undefined) {
    if (input.description === null) {
      out.description = undefined;
    } else if (typeof input.description === 'string') {
      const desc = input.description.trim();
      if (desc.length > 500) throw httpError(400, 'description 长度不能超过 500 字符');
      out.description = desc.length > 0 ? desc : undefined;
    } else {
      throw httpError(400, 'description 必须为字符串');
    }
  }

  if (input.tags !== undefined) {
    if (input.tags === null) {
      out.tags = undefined;
    } else if (Array.isArray(input.tags) && input.tags.every((t) => typeof t === 'string')) {
      const cleaned = [...new Set(input.tags.map((t) => t.trim()).filter((t) => t.length > 0))].slice(0, 20);
      out.tags = cleaned.length > 0 ? cleaned : undefined;
    } else {
      throw httpError(400, 'tags 必须为字符串数组');
    }
  }

  if (input.autoRun !== undefined) {
    if (typeof input.autoRun !== 'boolean') throw httpError(400, 'autoRun 必须为布尔值');
    out.autoRun = input.autoRun;
  }

  return out;
}

function isPersistedSnippet(v: unknown): v is SnippetEntry {
  if (v === null || typeof v !== 'object') return false;
  const o = v as Record<string, unknown>;
  return (
    typeof o.id === 'string' && o.id.length > 0 && !BUILTIN_IDS.has(o.id)
    && typeof o.name === 'string' && o.name.trim().length > 0
    && typeof o.command === 'string' && o.command.trim().length > 0
  );
}

export class SnippetStore {
  private readonly dirPath: string;
  private readonly filePath: string;
  private userSnippets: SnippetEntry[] = [];
  private loadPromise: Promise<void> | undefined;
  private loaded = false;

  constructor(dshDir?: string) {
    this.dirPath = dshDir ?? defaultDshDir();
    this.filePath = join(this.dirPath, 'server-deck-snippets.json');
  }

  async load(): Promise<void> {
    if (this.loadPromise !== undefined) return this.loadPromise;
    this.loadPromise = (async () => {
      try {
        const raw = await readFile(this.filePath, 'utf8');
        const parsed = JSON.parse(raw) as Partial<SnippetsBlob>;
        if (Array.isArray(parsed.snippets)) {
          this.userSnippets = parsed.snippets.filter(isPersistedSnippet).map((s) => ({
            id: s.id,
            name: s.name,
            command: s.command,
            description: typeof s.description === 'string' && s.description.length > 0 ? s.description : undefined,
            tags: Array.isArray(s.tags) ? s.tags.filter((t): t is string => typeof t === 'string') : undefined,
            autoRun: typeof s.autoRun === 'boolean' ? s.autoRun : undefined,
            builtin: false,
          }));
        }
      } catch {
        // 文件不存在时仅提供内置预设，不主动 mkdir。
      } finally {
        this.loaded = true;
      }
    })();
    return this.loadPromise;
  }

  async ensureLoaded(): Promise<void> {
    if (!this.loaded) await this.load();
  }

  private async persist(): Promise<void> {
    const blob: SnippetsBlob = { version: 1, snippets: this.userSnippets };
    await atomicWriteJson(this.filePath, this.dirPath, blob);
  }

  async list(): Promise<SnippetEntry[]> {
    await this.ensureLoaded();
    return [...BUILTIN_SNIPPETS.map((s) => ({ ...s, tags: s.tags ? [...s.tags] : undefined })), ...this.userSnippets];
  }

  async get(id: string): Promise<SnippetEntry | undefined> {
    await this.ensureLoaded();
    return BUILTIN_SNIPPETS.find((s) => s.id === id) ?? this.userSnippets.find((s) => s.id === id);
  }

  async create(input: unknown): Promise<SnippetEntry> {
    await this.ensureLoaded();
    const fields = normalizeSnippetFields(input, true);
    const entry: SnippetEntry = {
      id: `snp_${Date.now().toString(36)}_${randomBytes(3).toString('hex')}`,
      name: fields.name!,
      command: fields.command!,
      description: fields.description,
      tags: fields.tags,
      autoRun: fields.autoRun ?? false,
      builtin: false,
    };
    this.userSnippets.push(entry);
    await this.persist();
    return entry;
  }

  async update(id: string, input: unknown): Promise<SnippetEntry> {
    await this.ensureLoaded();
    if (BUILTIN_IDS.has(id)) {
      throw httpError(403, '内置预设片段不可修改');
    }
    const idx = this.userSnippets.findIndex((s) => s.id === id);
    if (idx < 0) {
      throw httpError(404, '片段不存在');
    }
    const fields = normalizeSnippetFields(input, false);
    const next: SnippetEntry = {
      ...this.userSnippets[idx]!,
      ...fields,
      id,
      builtin: false,
    };
    this.userSnippets[idx] = next;
    await this.persist();
    return next;
  }

  async remove(id: string): Promise<boolean> {
    await this.ensureLoaded();
    if (BUILTIN_IDS.has(id)) {
      throw httpError(403, '内置预设片段不可删除');
    }
    const before = this.userSnippets.length;
    this.userSnippets = this.userSnippets.filter((s) => s.id !== id);
    if (this.userSnippets.length === before) return false;
    await this.persist();
    return true;
  }
}

/** 对多台台账主机并发（上限 4）下发单条命令并汇总结构化结果。 */
export async function executeBatchCommand(
  store: HostStore,
  pool: HostPool,
  recorder: Pick<MetricRecorder, 'latestStatuses'> | undefined,
  rawBody: unknown,
): Promise<BatchExecResult[]> {
  if (rawBody === null || typeof rawBody !== 'object' || Array.isArray(rawBody)) {
    throw httpError(400, '批量执行请求体无效');
  }
  const body = rawBody as { hostIds?: unknown; command?: unknown; timeoutMs?: unknown };
  if (!Array.isArray(body.hostIds) || body.hostIds.length === 0) {
    throw httpError(400, 'hostIds 必须为非空数组');
  }
  const seen = new Set<string>();
  const hostIds: string[] = [];
  for (const item of body.hostIds) {
    if (typeof item !== 'string' || item.trim().length === 0) {
      throw httpError(400, 'hostIds 包含无效主机 ID');
    }
    const id = item.trim();
    if (!seen.has(id)) {
      seen.add(id);
      hostIds.push(id);
    }
  }
  if (hostIds.length > MAX_BATCH_HOSTS) {
    throw httpError(400, `单次批量执行最多支持 ${String(MAX_BATCH_HOSTS)} 台主机`);
  }

  if (typeof body.command !== 'string' || body.command.trim().length === 0) {
    throw httpError(400, 'command 不能为空');
  }
  const command = body.command.trim();
  if (command.length > MAX_COMMAND_LEN) {
    throw httpError(400, `command 长度不能超过 ${String(MAX_COMMAND_LEN)} 字符`);
  }
  const timeoutMs = clampTimeoutMs(
    body.timeoutMs === undefined ? undefined : Number(body.timeoutMs),
  );

  const statuses = recorder?.latestStatuses() ?? [];
  const osById = new Map<string, string | undefined>(statuses.map((s) => [s.id, s.osName]));

  const results = new Array<BatchExecResult>(hostIds.length);
  let cursor = 0;

  const worker = async (): Promise<void> => {
    while (cursor < hostIds.length) {
      const idx = cursor++;
      const hostId = hostIds[idx]!;
      const host = store.get(hostId);
      if (host === undefined) {
        results[idx] = {
          hostId,
          name: hostId,
          ok: false,
          stdout: '',
          stderr: '',
          truncated: false,
          timedOut: false,
          durationMs: 0,
          error: '主机不存在',
        };
        continue;
      }

      const started = Date.now();
      try {
        const wrapped = wrapRemoteCommand(command, osById.get(hostId));
        const res = await pool.exec(hostId, wrapped, timeoutMs);
        const out = truncateCapture(res.stdout);
        const err = truncateCapture(res.stderr);
        const timedOut = res.code === null;
        results[idx] = {
          hostId,
          name: host.name,
          ok: res.code === 0,
          code: res.code === null ? undefined : res.code,
          stdout: out.text,
          stderr: err.text,
          truncated: out.truncated || err.truncated,
          timedOut,
          durationMs: Date.now() - started,
        };
      } catch (error) {
        results[idx] = {
          hostId,
          name: host.name,
          ok: false,
          stdout: '',
          stderr: '',
          truncated: false,
          timedOut: false,
          durationMs: Date.now() - started,
          error: messageOf(error),
        };
      }
    }
  };

  const workers = Math.min(BATCH_CONCURRENCY, hostIds.length);
  await Promise.all(Array.from({ length: workers }, worker));
  return results;
}
