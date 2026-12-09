/**
 * 对话侧工具:列出台账主机(含实时指标/备注/跳板) + 只读历史趋势与告警查询 + 非交互 SSH 下发。
 * 不走卡片 xterm,不暴露浏览器 REST,绝不泄露密码/口令/私钥。
 */

import { defineTool } from '@deepseek-ai/dsh-tools';
import { buildSeries, formatBps, resolveBucket, resolveRange } from '../metrics.ts';
import type { HostEntry, MetricFieldSummary } from '../types.ts';
import type { AlertTracker } from './alerts.ts';
import type { MetricStore } from './metric-store.ts';
import type { HostPool } from './pool.ts';
import type { MetricRecorder } from './recorder.ts';
import type { HostStore } from './store.ts';
import { resolveHost, type HostPick } from './resolve-host.ts';
import { clampTimeoutMs, truncateCapture, wrapRemoteCommand } from './wrap-command.ts';

function toPick(h: HostEntry): HostPick {
  return { id: h.id, name: h.name, host: h.host, port: h.port, username: h.username, tags: h.tags };
}

const METRIC_SUMMARY_SCHEMA = {
  type: 'object' as const,
  additionalProperties: false,
  properties: {
    latest: { type: 'number' as const },
    avg: { type: 'number' as const },
    max: { type: 'number' as const },
    min: { type: 'number' as const },
    samples: { type: 'integer' as const, required: true as const },
  },
};

function formatSummaryLine(label: string, s: MetricFieldSummary | undefined, unit: '%' | 'bps'): string {
  if (s === undefined || s.samples === 0) return `- ${label}: 无数据`;
  const fmt = (v: number | undefined): string => {
    if (v === undefined) return '—';
    return unit === 'bps' ? formatBps(v) : `${v}%`;
  };
  return `- ${label}: latest ${fmt(s.latest)} | avg ${fmt(s.avg)} | max ${fmt(s.max)} | min ${fmt(s.min)} (${s.samples} samples)`;
}

export function registerExecTools(
  ctx: { tools: { register: (tool: unknown) => unknown }; systemPrompt: { section: (spec: { name: string; order: number; text: string }) => unknown } },
  store: HostStore,
  pool: HostPool,
  recorder: MetricRecorder,
  metrics?: MetricStore,
  alerts?: AlertTracker,
): void {
  ctx.systemPrompt.section({
    name: 'tool:server_deck',
    order: 125,
    text: [
      'Use server_deck_hosts to inspect ledger hosts (with live CPU/mem/disk, notes, and jump host), server_deck_metrics for read-only historical metric trends and recent alerts, and server_deck_exec to run a non-interactive command on a host from the Server Deck ledger (same SSH as the card terminal, not the open xterm).',
      'Identify the machine with id / name / IP. On Windows OpenSSH, commands are wrapped for PowerShell DefaultShell; prefix cmd.exe / powershell.exe if you need a specific interpreter.',
      'Do not use these tools for interactive sudo/password prompts — tell the user to open the card terminal.',
    ].join(' '),
  });

  ctx.tools.register(
    defineTool({
      name: 'server_deck_hosts',
      description:
        'List Server Deck ledger hosts (id, name, address, username, tags, last probed OS, live CPU/mem/disk %, notes, jumpHostName). No secrets.',
      parameters: {},
      output: {
        schema: {
          type: 'object',
          additionalProperties: false,
          properties: {
            hosts: {
              type: 'array',
              required: true,
              items: {
                type: 'object',
                additionalProperties: false,
                properties: {
                  id: { type: 'string', required: true },
                  name: { type: 'string', required: true },
                  host: { type: 'string', required: true },
                  port: { type: 'integer', required: true },
                  username: { type: 'string', required: true },
                  tags: { type: 'array', items: { type: 'string' } },
                  osName: { type: 'string' },
                  state: { type: 'string' },
                  cpuPercent: { type: 'number' },
                  memPercent: { type: 'number' },
                  diskPercent: { type: 'number' },
                  notes: { type: 'string' },
                  jumpHostName: { type: 'string' },
                },
              },
            },
          },
        },
        render: (_args, value) => {
          const lines = value.hosts.map((h) => {
            const tag = h.tags !== undefined && h.tags.length > 0 ? ` [${h.tags.join(',')}]` : '';
            const os = h.osName !== undefined ? ` ${h.osName}` : '';
            const st = h.state !== undefined ? ` ${h.state}` : '';
            const stats = [
              h.cpuPercent !== undefined ? `CPU ${h.cpuPercent}%` : '',
              h.memPercent !== undefined ? `MEM ${h.memPercent}%` : '',
              h.diskPercent !== undefined ? `DISK ${h.diskPercent}%` : '',
            ].filter(Boolean).join(' ');
            const statStr = stats.length > 0 ? ` (${stats})` : '';
            const jump = h.jumpHostName !== undefined ? ` via ${h.jumpHostName}` : '';
            const notes = h.notes !== undefined ? ` — ${h.notes}` : '';
            return `- ${h.name} \`${h.id}\` ${h.username}@${h.host}:${String(h.port)}${os}${st}${statStr}${jump}${tag}${notes}`;
          });
          return [{ type: 'text', text: lines.length > 0 ? lines.join('\n') : '台账为空' }];
        },
      },
      isConcurrencySafe: () => true,
      async execute() {
        const list = store.list();
        const byId = new Map(list.map((h) => [h.id, h]));
        const statuses = recorder.latestStatuses();
        const hosts = list.map((h) => {
          const st = statuses.find((s) => s.id === h.id);
          return {
            id: h.id,
            name: h.name,
            host: h.host,
            port: h.port,
            username: h.username,
            tags: h.tags,
            osName: st?.osName,
            state: st?.state,
            cpuPercent: st?.cpuPercent,
            memPercent: st?.memPercent,
            diskPercent: st?.diskPercent,
            notes: h.notes,
            jumpHostName: h.jumpHostId !== undefined ? byId.get(h.jumpHostId)?.name : undefined,
          };
        });
        return { hosts };
      },
    }),
  );

  ctx.tools.register(
    defineTool({
      name: 'server_deck_metrics',
      description:
        'Read-only historical metrics summary (CPU/memory/disk/network avg, max, min, latest) and recent alerts for one Server Deck host over 1h, 24h, or 7d.',
      parameters: {
        host: {
          type: 'string',
          required: true,
          description: 'Host id, display name, IP, user@host, or unique substring.',
        },
        range: {
          type: 'string',
          enum: ['1h', '24h', '7d'] as const,
          description: "Time window: '1h' (default), '24h', or '7d'.",
        },
      },
      output: {
        schema: {
          type: 'object',
          additionalProperties: false,
          properties: {
            hostId: { type: 'string', required: true },
            name: { type: 'string', required: true },
            range: { type: 'string', required: true },
            from: { type: 'number', required: true },
            to: { type: 'number', required: true },
            bucketUsed: { type: 'string', required: true },
            state: { type: 'string', required: true },
            cpu: { ...METRIC_SUMMARY_SCHEMA, required: true },
            mem: { ...METRIC_SUMMARY_SCHEMA, required: true },
            disk: { ...METRIC_SUMMARY_SCHEMA, required: true },
            netRx: METRIC_SUMMARY_SCHEMA,
            netTx: METRIC_SUMMARY_SCHEMA,
            recentAlerts: {
              type: 'array',
              required: true,
              items: {
                type: 'object',
                additionalProperties: false,
                properties: {
                  kind: { type: 'string', required: true },
                  message: { type: 'string', required: true },
                  value: { type: 'number' },
                  timestamp: { type: 'number', required: true },
                },
              },
            },
          },
        },
        render: (_args, value) => {
          const lines = [
            `${value.name} (${value.hostId}) · ${value.range} [${value.state}]`,
            formatSummaryLine('CPU', value.cpu, '%'),
            formatSummaryLine('MEM', value.mem, '%'),
            formatSummaryLine('DISK', value.disk, '%'),
            formatSummaryLine('NET RX', value.netRx, 'bps'),
            formatSummaryLine('NET TX', value.netTx, 'bps'),
          ];
          if (value.recentAlerts.length > 0) {
            lines.push('Recent alerts:');
            for (const a of value.recentAlerts) {
              lines.push(`- [${a.kind}] ${a.message} (${new Date(a.timestamp).toISOString()})`);
            }
          }
          return [{ type: 'text', text: lines.join('\n') }];
        },
      },
      isConcurrencySafe: () => true,
      async execute(args) {
        const resolved = resolveHost(store.list().map(toPick), args.host);
        if (!resolved.ok) throw new Error(resolved.error);
        const range = args.range ?? '1h';
        if (range !== '1h' && range !== '24h' && range !== '7d') {
          throw new Error('range 必须是 1h | 24h | 7d');
        }
        const now = Date.now();
        const { from, to } = resolveRange(range, now);
        const { bucketUsed } = resolveBucket(to - from, 'auto');
        const samples = metrics !== undefined
          ? await metrics.query(resolved.host.id, from, to)
          : [];
        const series = buildSeries(resolved.host.id, samples, from, to, bucketUsed);
        const status = recorder.latestOf(resolved.host.id);
        const recentAlerts = (alerts?.getAlerts(resolved.host.id) ?? []).slice(0, 10).map((a) => ({
          kind: a.kind,
          message: a.message,
          ...(a.value !== undefined ? { value: a.value } : {}),
          timestamp: a.timestamp,
        }));
        return {
          hostId: resolved.host.id,
          name: resolved.host.name,
          range,
          from,
          to,
          bucketUsed,
          state: status.state,
          cpu: series.cpu,
          mem: series.mem,
          disk: series.disk,
          netRx: series.netRx,
          netTx: series.netTx,
          recentAlerts,
        };
      },
    }),
  );

  ctx.tools.register(
    defineTool({
      name: 'server_deck_exec',
      description:
        'Run one non-interactive command on a Server Deck host over SSH. Returns exit code, stdout and stderr. Not the card xterm; no secrets in the result.',
      parameters: {
        host: {
          type: 'string',
          required: true,
          description: 'Host id, display name, IP, user@host, or unique substring.',
        },
        command: {
          type: 'string',
          required: true,
          description: 'Command to run. Windows DefaultShell is PowerShell; prefix cmd.exe / powershell.exe to skip wrapping.',
        },
        timeout_ms: {
          type: 'integer',
          description: 'Timeout in milliseconds (1000–300000). Default 60000.',
        },
      },
      timeoutMs: 310_000,
      output: {
        schema: {
          type: 'object',
          additionalProperties: false,
          properties: {
            hostId: { type: 'string', required: true },
            name: { type: 'string', required: true },
            command: { type: 'string', required: true },
            wrapped: { type: 'boolean', required: true },
            code: { type: 'integer' },
            stdout: { type: 'string', required: true },
            stderr: { type: 'string', required: true },
            truncated: { type: 'boolean', required: true },
            timedOut: { type: 'boolean', required: true },
          },
        },
        render: (_args, value) => {
          const code = value.code === undefined ? 'timeout' : String(value.code);
          const head = `${value.name} (${value.hostId}) exit ${code}${value.timedOut ? ' timed out' : ''}`;
          const body = [value.stdout, value.stderr].filter((s) => s.length > 0).join('\n');
          return [{ type: 'text', text: body.length > 0 ? `${head}\n${body}` : head }];
        },
      },
      isConcurrencySafe: () => false,
      async execute(args) {
        const command = args.command.trim();
        if (command.length === 0) throw new Error('command 不能为空');
        const resolved = resolveHost(store.list().map(toPick), args.host);
        if (!resolved.ok) throw new Error(resolved.error);
        const osName = recorder.latestStatuses().find((s) => s.id === resolved.host.id)?.osName;
        const wrappedCmd = wrapRemoteCommand(command, osName);
        const timeoutMs = clampTimeoutMs(args.timeout_ms);
        const result = await pool.exec(resolved.host.id, wrappedCmd, timeoutMs);
        const out = truncateCapture(result.stdout);
        const err = truncateCapture(result.stderr);
        return {
          hostId: resolved.host.id,
          name: resolved.host.name,
          command,
          wrapped: wrappedCmd !== command,
          code: result.code === null ? undefined : result.code,
          stdout: out.text,
          stderr: err.text,
          truncated: out.truncated || err.truncated,
          timedOut: result.code === null,
        };
      },
    }),
  );
}
