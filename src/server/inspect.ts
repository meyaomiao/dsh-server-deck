/**
 * 按需主机诊断检查器（仅在用户请求 GET /hosts/:id/inspect 时触发，零常驻轮询开销）：
 *   - 单条 POSIX sh 脚本（经 HostPool.execSh 走 stdin，不依赖登录壳语法）+ Windows PowerShell 回退
 *   - 采集：挂载磁盘分区（过滤噪声虚拟文件系统）、Top10 CPU/MEM 进程、Docker 容器、
 *     systemd failed 单元、监听端口（ss/netstat/lsof）、loadAvg
 *   - 生成简洁的 Markdown 排障摘要 aiSummary，方便直接粘贴给 DSH 对话 AI 诊断
 */

import type {
  HostInspectReport,
  InspectContainer,
  InspectDisk,
  InspectFailedUnit,
  InspectPort,
  InspectProcess,
} from './feature-types.ts';
import type { HostPool } from './pool.ts';
import { encodePowerShell } from './probe.ts';
import { looksLikeWindows } from './wrap-command.ts';

const INSPECT_TIMEOUT_MS = 25_000;
const SIGNIFICANT_VIRTUAL_BYTES = 1024 * 1024 * 1024; // 1 GiB

/** 单次 POSIX sh 诊断脚本：兼容 Linux (GNU/BusyBox)、macOS、BSD。 */
export const INSPECT_SCRIPT = [
  'LC_ALL=C',
  'export LC_ALL',
  'echo "@@INSP_OS@@"',
  'uname -s 2>/dev/null',
  'if [ -r /etc/os-release ]; then',
  '  grep PRETTY_NAME /etc/os-release 2>/dev/null | sed -n "1p"',
  'fi',
  'echo "@@INSP_LOAD@@"',
  'if [ -r /proc/loadavg ]; then',
  '  cat /proc/loadavg 2>/dev/null',
  'elif command -v sysctl >/dev/null 2>&1; then',
  '  sysctl -n vm.loadavg 2>/dev/null || uptime 2>/dev/null',
  'else',
  '  uptime 2>/dev/null',
  'fi',
  'echo "@@INSP_DISKS@@"',
  'if df -PTk >/dev/null 2>&1; then',
  '  df -PTk 2>/dev/null',
  'else',
  '  df -Pk 2>/dev/null',
  'fi',
  'echo "@@INSP_TOP_CPU@@"',
  'if ps -eo pid=,user=,pcpu=,pmem=,args= --sort=-pcpu >/dev/null 2>&1; then',
  '  ps -eo pid=,user=,pcpu=,pmem=,args= --sort=-pcpu 2>/dev/null | head -n 10',
  'elif ps -axo pid=,user=,%cpu=,%mem=,command= -r >/dev/null 2>&1; then',
  '  ps -axo pid=,user=,%cpu=,%mem=,command= -r 2>/dev/null | head -n 10',
  'else',
  '  ps -eo pid,user,pcpu,pmem,args 2>/dev/null | sed 1d | head -n 10',
  'fi',
  'echo "@@INSP_TOP_MEM@@"',
  'if ps -eo pid=,user=,pcpu=,pmem=,args= --sort=-pmem >/dev/null 2>&1; then',
  '  ps -eo pid=,user=,pcpu=,pmem=,args= --sort=-pmem 2>/dev/null | head -n 10',
  'elif ps -axo pid=,user=,%cpu=,%mem=,command= -m >/dev/null 2>&1; then',
  '  ps -axo pid=,user=,%cpu=,%mem=,command= -m 2>/dev/null | head -n 10',
  'else',
  '  ps -eo pid,user,pcpu,pmem,args 2>/dev/null | sed 1d | head -n 10',
  'fi',
  'echo "@@INSP_DOCKER@@"',
  'if command -v docker >/dev/null 2>&1; then',
  "  docker ps -a --format '{{.ID}}\t{{.Names}}\t{{.Image}}\t{{.Status}}\t{{.State}}' 2>/dev/null | head -n 50",
  'fi',
  'echo "@@INSP_FAILED@@"',
  'if command -v systemctl >/dev/null 2>&1; then',
  '  systemctl --failed --no-legend --no-pager --plain 2>/dev/null | head -n 50',
  'fi',
  'echo "@@INSP_PORTS@@"',
  'if command -v ss >/dev/null 2>&1; then',
  '  ss -tulnpH 2>/dev/null || ss -tulnp 2>/dev/null',
  'elif command -v netstat >/dev/null 2>&1; then',
  '  netstat -tulnp 2>/dev/null || lsof -i -P -n -sTCP:LISTEN 2>/dev/null',
  'elif command -v lsof >/dev/null 2>&1; then',
  '  lsof -i -P -n -sTCP:LISTEN 2>/dev/null',
  'fi',
].join('\n');

/** Windows PowerShell 诊断脚本（EncodedCommand）。 */
export const WINDOWS_INSPECT_SCRIPT = [
  "$ProgressPreference='SilentlyContinue'",
  "$ErrorActionPreference='SilentlyContinue'",
  '[Console]::OutputEncoding = New-Object System.Text.UTF8Encoding $false',
  '$os = Get-CimInstance Win32_OperatingSystem',
  '$totalMem = [double]($os.TotalVisibleMemorySize * 1024)',
  "Write-Output '@@INSP_OS@@'",
  "Write-Output 'Windows'",
  '$cap = [string]$os.Caption',
  "if ([string]::IsNullOrWhiteSpace($cap)) { $cap = 'Windows' }",
  'Write-Output (\'PRETTY_NAME="\' + $cap + \'"\')',
  "Write-Output '@@INSP_DISKS@@'",
  'Get-CimInstance Win32_LogicalDisk -Filter "DriveType=3" | Sort-Object DeviceID | ForEach-Object {',
  '  if ($_.Size -gt 0) {',
  '    $totK = [int64]($_.Size / 1024)',
  '    $usedK = [int64](($_.Size - $_.FreeSpace) / 1024)',
  '    $freeK = [int64]($_.FreeSpace / 1024)',
  '    $pct = [int][math]::Round((($_.Size - $_.FreeSpace) * 100.0) / $_.Size)',
  '    $fs = if ($_.FileSystem) { $_.FileSystem } else { "NTFS" }',
  '    Write-Output ($_.DeviceID + " " + $fs + " " + $totK + " " + $usedK + " " + $freeK + " " + $pct + "% " + $_.DeviceID + "\\")',
  '  }',
  '}',
  "Write-Output '@@INSP_TOP_CPU@@'",
  'Get-Process | Sort-Object CPU -Descending | Select-Object -First 10 | ForEach-Object {',
  '  $cpu = if ($null -ne $_.CPU) { [math]::Round($_.CPU, 1) } else { 0 }',
  '  $mem = if ($totalMem -gt 0) { [math]::Round(($_.WorkingSet64 * 100.0) / $totalMem, 1) } else { 0 }',
  '  Write-Output ($_.Id.ToString() + " system " + $cpu + " " + $mem + " " + $_.ProcessName)',
  '}',
  "Write-Output '@@INSP_TOP_MEM@@'",
  'Get-Process | Sort-Object WorkingSet64 -Descending | Select-Object -First 10 | ForEach-Object {',
  '  $cpu = if ($null -ne $_.CPU) { [math]::Round($_.CPU, 1) } else { 0 }',
  '  $mem = if ($totalMem -gt 0) { [math]::Round(($_.WorkingSet64 * 100.0) / $totalMem, 1) } else { 0 }',
  '  Write-Output ($_.Id.ToString() + " system " + $cpu + " " + $mem + " " + $_.ProcessName)',
  '}',
  "Write-Output '@@INSP_DOCKER@@'",
  'if (Get-Command docker -ErrorAction SilentlyContinue) {',
  '  docker ps -a --format "{{.ID}}`t{{.Names}}`t{{.Image}}`t{{.Status}}`t{{.State}}" 2>$null | Select-Object -First 50',
  '}',
  "Write-Output '@@INSP_PORTS@@'",
  'Get-NetTCPConnection -State Listen 2>$null | Select-Object -First 100 | ForEach-Object {',
  '  $p = (Get-Process -Id $_.OwningProcess -ErrorAction SilentlyContinue).ProcessName',
  '  $proc = if ($p) { $p + " (pid " + $_.OwningProcess + ")" } else { "" }',
  '  Write-Output ("winport tcp " + $_.LocalAddress + " " + $_.LocalPort + " " + $proc)',
  '}',
].join('\n');

export const WINDOWS_INSPECT_COMMAND = [
  'cmd.exe /c',
  'powershell.exe',
  '-NoProfile',
  '-NonInteractive',
  '-ExecutionPolicy Bypass',
  '-EncodedCommand',
  encodePowerShell(WINDOWS_INSPECT_SCRIPT),
].join(' ');

function extractSection(text: string, marker: string): string {
  const idx = text.indexOf(marker);
  if (idx < 0) return '';
  const rest = text.slice(idx + marker.length);
  const nextIdx = rest.indexOf('@@INSP_');
  return (nextIdx < 0 ? rest : rest.slice(0, nextIdx)).trim();
}

function parseOs(osSection: string): string | undefined {
  if (osSection.length === 0) return undefined;
  const pretty = /PRETTY_NAME="?([^"\n]+)"?/.exec(osSection)?.[1]?.trim();
  if (pretty !== undefined && pretty.length > 0) return pretty;
  const unameLine = osSection
    .split('\n')
    .map((l) => l.trim())
    .find((l) => /^(Linux|Darwin|FreeBSD|OpenBSD|NetBSD|Windows|MINGW|MSYS|CYGWIN)/.test(l));
  if (unameLine === 'Darwin') return 'macOS';
  if (unameLine !== undefined && /^(Windows|MINGW|MSYS|CYGWIN)/.test(unameLine)) return 'Windows';
  return unameLine;
}

function parseLoadAvg(loadSection: string): [number, number, number] | undefined {
  if (loadSection.length === 0) return undefined;
  const uptimeMatch = /load averages?:\s*([\d.]+)[,\s]+([\d.]+)[,\s]+([\d.]+)/i.exec(loadSection);
  if (uptimeMatch !== null) {
    const vals = uptimeMatch.slice(1, 4).map(Number);
    if (vals.every(Number.isFinite)) return [vals[0]!, vals[1]!, vals[2]!];
  }
  const plainMatch = /([\d.]+)\s+([\d.]+)\s+([\d.]+)/.exec(loadSection);
  if (plainMatch !== null) {
    const vals = plainMatch.slice(1, 4).map(Number);
    if (vals.every(Number.isFinite)) return [vals[0]!, vals[1]!, vals[2]!];
  }
  return undefined;
}

const ALWAYS_NOISE_FS = new Set([
  'devtmpfs',
  'devfs',
  'squashfs',
  'proc',
  'sysfs',
  'cgroup',
  'cgroup2',
  'autofs',
  'nsfs',
  'tracefs',
  'securityfs',
  'debugfs',
  'pstore',
  'mqueue',
  'hugetlbfs',
  'fusectl',
  'configfs',
  'binfmt_misc',
  'efivarfs',
  'devpts',
  'rpc_pipefs',
  'bpf',
  'udev',
]);

const CONDITIONAL_NOISE_FS = new Set(['tmpfs', 'overlay', 'ramfs', 'shm']);

function isNoiseMount(mount: string): boolean {
  return (
    mount.startsWith('/snap/')
    || mount.startsWith('/run/')
    || mount === '/run'
    || mount.startsWith('/sys/')
    || mount === '/sys'
    || mount.startsWith('/proc/')
    || mount === '/proc'
    || mount.startsWith('/dev/')
    || mount === '/dev'
    || mount.startsWith('/System/Volumes/VM')
    || mount.startsWith('/System/Volumes/Preboot')
    || mount.startsWith('/System/Volumes/Update')
    || mount.startsWith('/System/Volumes/xarts')
    || mount.startsWith('/System/Volumes/iSCPreboot')
    || mount.startsWith('/System/Volumes/Hardware')
  );
}

export function parseDisksSection(sectionText: string): InspectDisk[] {
  const disks: InspectDisk[] = [];
  const seenMounts = new Set<string>();
  for (const rawLine of sectionText.split('\n')) {
    const line = rawLine.trim();
    if (line.length === 0 || /^Filesystem\b/i.test(line)) continue;
    const tokens = line.split(/\s+/);
    let pctIdx = -1;
    for (let i = 3; i < tokens.length; i++) {
      if (/^\d+%$/.test(tokens[i]!)) {
        pctIdx = i;
        break;
      }
    }
    if (pctIdx < 4 || pctIdx >= tokens.length - 1) continue;

    const totalK = Number(tokens[pctIdx - 3]);
    const usedK = Number(tokens[pctIdx - 2]);
    const availK = Number(tokens[pctIdx - 1]);
    const usePercent = Number(tokens[pctIdx]!.slice(0, -1));
    if (![totalK, usedK, availK, usePercent].every(Number.isFinite) || totalK <= 0) continue;

    const mount = tokens.slice(pctIdx + 1).join(' ');
    if (mount.length === 0 || seenMounts.has(mount)) continue;

    const hasTypeCol = pctIdx >= 5;
    const fsType = hasTypeCol ? tokens[pctIdx - 4]!.toLowerCase() : '';
    const fsDev = hasTypeCol ? tokens.slice(0, pctIdx - 4).join(' ') : tokens.slice(0, pctIdx - 3).join(' ');
    const fsLower = fsDev.toLowerCase();

    const totalBytes = Math.round(totalK * 1024);
    const usedBytes = Math.max(0, Math.round(usedK * 1024));
    const availBytes = Math.max(0, Math.round(availK * 1024));

    if (ALWAYS_NOISE_FS.has(fsType) || ALWAYS_NOISE_FS.has(fsLower) || fsLower.startsWith('/dev/loop')) {
      continue;
    }
    if (isNoiseMount(mount)) continue;

    const isConditionalNoise = CONDITIONAL_NOISE_FS.has(fsType) || CONDITIONAL_NOISE_FS.has(fsLower);
    const isSignificant = mount === '/' || (totalBytes >= SIGNIFICANT_VIRTUAL_BYTES && usePercent >= 80);
    if (isConditionalNoise && !isSignificant) continue;

    seenMounts.add(mount);
    disks.push({
      mount,
      fs: hasTypeCol && fsType.length > 0 && fsType !== fsLower ? `${fsDev} (${tokens[pctIdx - 4]})` : fsDev,
      totalBytes,
      usedBytes,
      availBytes,
      usePercent: Math.max(0, Math.min(100, Math.round(usePercent * 10) / 10)),
    });
  }
  return disks;
}

/** 脱敏进程命令行中可能出现的明文密码/令牌参数，防止排障输出泄露敏感凭据。 */
function sanitizeProcessCommand(raw: string): string {
  const redacted = raw
    .replace(/(--?(?:password|passwd|passphrase|secret|token|api[-_]?key)\s*[=\s]\s*)(?:"[^"]*"|'[^']*'|[^\s'"]+)/gi, '$1***')
    .replace(/\b([A-Z0-9_]*(?:PASSWORD|PASSWD|SECRET|TOKEN|API_KEY)=)(?:"[^"]*"|'[^']*'|[^\s'"]+)/g, '$1***');
  return redacted.length > 200 ? `${redacted.slice(0, 197)}...` : redacted;
}

export function parseProcessesSection(sectionText: string): InspectProcess[] {
  const procs: InspectProcess[] = [];
  for (const rawLine of sectionText.split('\n')) {
    const line = rawLine.trim();
    if (line.length === 0) continue;
    const m = /^(\d+)\s+(\S+)\s+([\d.,]+)\s+([\d.,]+)\s+(.+)$/.exec(line);
    if (m === null) continue;
    const pid = Number(m[1]);
    const cpu = Number(m[3]!.replace(',', '.'));
    const mem = Number(m[4]!.replace(',', '.'));
    if (!Number.isInteger(pid) || !Number.isFinite(cpu) || !Number.isFinite(mem)) continue;
    procs.push({
      pid,
      user: m[2]!,
      cpu: Math.round(cpu * 10) / 10,
      mem: Math.round(mem * 10) / 10,
      command: sanitizeProcessCommand(m[5]!.trim()),
    });
    if (procs.length >= 10) break;
  }
  return procs;
}

export function parseDockerSection(sectionText: string): InspectContainer[] {
  const out: InspectContainer[] = [];
  for (const rawLine of sectionText.split('\n')) {
    const line = rawLine.trim();
    if (line.length === 0) continue;
    const parts = line.split('\t');
    if (parts.length < 5) continue;
    out.push({
      id: parts[0]!.trim(),
      name: parts[1]!.trim(),
      image: parts[2]!.trim(),
      status: parts[3]!.trim(),
      state: parts[4]!.trim(),
    });
  }
  return out;
}

export function parseFailedUnitsSection(sectionText: string): InspectFailedUnit[] {
  const out: InspectFailedUnit[] = [];
  for (const rawLine of sectionText.split('\n')) {
    const line = rawLine.trim().replace(/^[●*•]\s*/, '');
    if (line.length === 0 || /^\d+\s+loaded units/i.test(line)) continue;
    const m = /^(\S+)\s+(\S+)\s+(\S+)\s+(\S+)(?:\s+(.*))?$/.exec(line);
    if (m === null) continue;
    const unit = m[1]!;
    const active = m[3]!;
    if (!unit.includes('.') && active.toLowerCase() !== 'failed') continue;
    out.push({
      unit,
      load: m[2]!,
      active,
      sub: m[4]!,
      description: (m[5] ?? '').trim(),
    });
  }
  return out;
}

function splitHostPort(endpoint: string): { address: string; port: number } | undefined {
  const trimmed = endpoint.trim();
  const lastColon = trimmed.lastIndexOf(':');
  if (lastColon < 0) return undefined;
  const portRaw = trimmed.slice(lastColon + 1);
  const port = Number(portRaw);
  if (!Number.isInteger(port) || port < 1 || port > 65535) return undefined;
  let address = trimmed.slice(0, lastColon);
  if (address.startsWith('[') && address.endsWith(']')) {
    address = address.slice(1, -1);
  }
  if (address.length === 0) address = '*';
  return { address, port };
}

function parseSsProcess(rest: string): string | undefined {
  const m = /users:\(\("([^"]+)"(?:,pid=(\d+))?/.exec(rest);
  if (m === null) return undefined;
  return m[2] !== undefined ? `${m[1]} (pid ${m[2]})` : m[1];
}

export function parsePortsSection(sectionText: string): InspectPort[] {
  const ports: InspectPort[] = [];
  const seen = new Set<string>();
  const add = (item: InspectPort): void => {
    const key = `${item.proto}|${item.address}|${String(item.port)}`;
    if (seen.has(key)) return;
    seen.add(key);
    ports.push(item);
  };

  for (const rawLine of sectionText.split('\n')) {
    const line = rawLine.trim();
    if (line.length === 0) continue;
    if (/^(Netid|Proto|Active|COMMAND)\b/i.test(line)) continue;

    // Windows normalized line: winport tcp 0.0.0.0 3389 svchost (pid 123)
    const winMatch = /^winport\s+(\S+)\s+(\S+)\s+(\d+)(?:\s+(.*))?$/.exec(line);
    if (winMatch !== null) {
      const port = Number(winMatch[3]);
      if (Number.isInteger(port) && port >= 1 && port <= 65535) {
        const proc = winMatch[4]?.trim();
        add({ proto: winMatch[1]!.toLowerCase(), address: winMatch[2]!, port, process: proc || undefined });
      }
      continue;
    }

    const tokens = line.split(/\s+/);
    const proto = tokens[0]?.toLowerCase() ?? '';

    // ss -tulnp: tcp LISTEN 0 128 0.0.0.0:22 0.0.0.0:* users:(("sshd",pid=812,fd=3))
    if (/^(tcp|tcp6|udp|udp6)$/.test(proto) && tokens.length >= 6 && /^(LISTEN|UNCONN)$/i.test(tokens[1]!)) {
      const parsed = splitHostPort(tokens[4]!);
      if (parsed !== undefined) {
        const rest = tokens.slice(6).join(' ');
        add({ proto, address: parsed.address, port: parsed.port, process: parseSsProcess(rest) });
      }
      continue;
    }

    // netstat -tulnp: tcp 0 0 0.0.0.0:22 0.0.0.0:* LISTEN 812/sshd
    if (/^(tcp|tcp6|udp|udp6)$/.test(proto) && tokens.length >= 6 && /^\d+$/.test(tokens[1]!)) {
      const isTcp = proto.startsWith('tcp');
      if (isTcp && tokens[5]?.toUpperCase() !== 'LISTEN') continue;
      const parsed = splitHostPort(tokens[3]!);
      if (parsed !== undefined) {
        const procTok = isTcp ? tokens[6] : tokens[5];
        const proc = procTok !== undefined && procTok !== '-' ? procTok : undefined;
        add({ proto, address: parsed.address, port: parsed.port, process: proc });
      }
      continue;
    }

    // lsof -i -P -n -sTCP:LISTEN: sshd 123 root 5u IPv4 ... TCP *:22 (LISTEN)
    const lsofMatch = /^(\S+)\s+(\d+)\s+\S+\s+\S+\s+\S+\s+\S+\s+\S+\s+(TCP|UDP)\s+(\S+)\s*(?:\(LISTEN\))?$/i.exec(line);
    if (lsofMatch !== null) {
      const parsed = splitHostPort(lsofMatch[4]!);
      if (parsed !== undefined) {
        add({
          proto: lsofMatch[3]!.toLowerCase(),
          address: parsed.address,
          port: parsed.port,
          process: `${lsofMatch[1]} (pid ${lsofMatch[2]})`,
        });
      }
    }
  }

  ports.sort((a, b) => a.port - b.port || a.proto.localeCompare(b.proto) || a.address.localeCompare(b.address));
  return ports.slice(0, 100);
}

function formatBytes(bytes: number): string {
  if (!Number.isFinite(bytes) || bytes <= 0) return '0 B';
  const units = ['B', 'KiB', 'MiB', 'GiB', 'TiB'];
  let v = bytes;
  let i = 0;
  while (v >= 1024 && i < units.length - 1) {
    v /= 1024;
    i += 1;
  }
  return `${v >= 10 || i === 0 ? v.toFixed(0) : v.toFixed(1)} ${units[i]}`;
}

/** 生成适合直接复制进 DSH 对话的精简 Markdown 诊断上下文。 */
export function buildInspectAiSummary(report: Omit<HostInspectReport, 'aiSummary'>): string {
  const lines: string[] = [];
  const osLabel = report.osName ? ` (${report.osName})` : '';
  lines.push(`### Host Diagnostics: ${report.hostName}${osLabel}`);
  lines.push(`- Host ID: \`${report.hostId}\` | Collected: ${report.collectedAt}`);
  if (report.loadAvg !== undefined) {
    lines.push(`- Load Avg (1m / 5m / 15m): ${report.loadAvg.map((n) => n.toFixed(2)).join(' / ')}`);
  }

  if (report.disks.length > 0) {
    lines.push('', '#### Disks');
    for (const d of report.disks) {
      const warn = d.usePercent >= 85 ? ' **[HIGH]**' : '';
      lines.push(`- \`${d.mount}\` (${d.fs}): ${String(d.usePercent)}% used (${formatBytes(d.usedBytes)} / ${formatBytes(d.totalBytes)}, avail ${formatBytes(d.availBytes)})${warn}`);
    }
  }

  if (report.failedUnits.length > 0) {
    lines.push('', '#### Failed Systemd Units');
    for (const u of report.failedUnits.slice(0, 10)) {
      lines.push(`- \`${u.unit}\` (${u.active}/${u.sub})${u.description ? `: ${u.description}` : ''}`);
    }
  }

  if (report.topCpu.length > 0) {
    lines.push('', '#### Top CPU Processes');
    for (const p of report.topCpu.slice(0, 5)) {
      lines.push(`- PID ${String(p.pid)} (${p.user}) CPU ${String(p.cpu)}% MEM ${String(p.mem)}%: \`${p.command}\``);
    }
  }

  if (report.topMem.length > 0) {
    lines.push('', '#### Top Memory Processes');
    for (const p of report.topMem.slice(0, 5)) {
      lines.push(`- PID ${String(p.pid)} (${p.user}) MEM ${String(p.mem)}% CPU ${String(p.cpu)}%: \`${p.command}\``);
    }
  }

  if (report.containers.length > 0) {
    const running = report.containers.filter((c) => c.state.toLowerCase() === 'running').length;
    const unhealthy = report.containers.filter((c) => c.state.toLowerCase() !== 'running');
    lines.push('', `#### Docker Containers (${String(running)} running / ${String(report.containers.length)} total)`);
    const sample = [...unhealthy.slice(0, 5), ...report.containers.filter((c) => c.state.toLowerCase() === 'running').slice(0, 5)];
    for (const c of sample) {
      lines.push(`- \`${c.name}\` (${c.image}): ${c.state} — ${c.status}`);
    }
  }

  if (report.ports.length > 0) {
    lines.push('', `#### Listening Ports (${String(report.ports.length)})`);
    const preview = report.ports.slice(0, 15).map((p) => {
      const proc = p.process ? ` [${p.process}]` : '';
      return `${p.proto} ${p.address}:${String(p.port)}${proc}`;
    });
    lines.push(`- ${preview.join(', ')}`);
  }

  return lines.join('\n');
}

/** 解析 POSIX 或 Windows 诊断脚本原始输出为结构化报告。 */
export function parseInspectOutput(
  raw: string,
  meta: { hostId: string; hostName: string; collectedAt?: string },
): HostInspectReport {
  const text = raw.replace(/\r/g, '');
  const base: Omit<HostInspectReport, 'aiSummary'> = {
    hostId: meta.hostId,
    hostName: meta.hostName,
    collectedAt: meta.collectedAt ?? new Date().toISOString(),
    osName: parseOs(extractSection(text, '@@INSP_OS@@')),
    loadAvg: parseLoadAvg(extractSection(text, '@@INSP_LOAD@@')),
    disks: parseDisksSection(extractSection(text, '@@INSP_DISKS@@')),
    topCpu: parseProcessesSection(extractSection(text, '@@INSP_TOP_CPU@@')),
    topMem: parseProcessesSection(extractSection(text, '@@INSP_TOP_MEM@@')),
    containers: parseDockerSection(extractSection(text, '@@INSP_DOCKER@@')),
    failedUnits: parseFailedUnitsSection(extractSection(text, '@@INSP_FAILED@@')),
    ports: parsePortsSection(extractSection(text, '@@INSP_PORTS@@')),
  };
  return {
    ...base,
    aiSummary: buildInspectAiSummary(base),
  };
}

function hasUsefulInspect(report: HostInspectReport): boolean {
  return (
    report.osName !== undefined
    || report.disks.length > 0
    || report.topCpu.length > 0
    || report.topMem.length > 0
    || report.ports.length > 0
  );
}

/** 按需采集一台主机的诊断报告。 */
export async function inspectHost(
  pool: HostPool,
  host: { id: string; name: string },
  knownOsName?: string,
): Promise<HostInspectReport> {
  const meta = { hostId: host.id, hostName: host.name, collectedAt: new Date().toISOString() };
  if (looksLikeWindows(knownOsName)) {
    const winRes = await pool.exec(host.id, WINDOWS_INSPECT_COMMAND, INSPECT_TIMEOUT_MS);
    return parseInspectOutput(winRes.stdout, meta);
  }

  let parsed: HostInspectReport | undefined;
  try {
    const posixRes = await pool.execSh(host.id, INSPECT_SCRIPT, INSPECT_TIMEOUT_MS);
    parsed = parseInspectOutput(posixRes.stdout, meta);
    if (hasUsefulInspect(parsed)) return parsed;
  } catch (error) {
    // 仅当 /bin/sh 缺失时尝试 Windows 回退，SSH 连接层异常直接透传。
    const msg = error instanceof Error ? error.message : String(error);
    if (!/exec 失败|No such file|not found|command/i.test(msg)) throw error;
  }

  try {
    const winRes = await pool.exec(host.id, WINDOWS_INSPECT_COMMAND, INSPECT_TIMEOUT_MS);
    const winParsed = parseInspectOutput(winRes.stdout, meta);
    if (hasUsefulInspect(winParsed)) return winParsed;
  } catch { /* 保留 POSIX 结果或空报告 */ }

  return parsed ?? parseInspectOutput('', meta);
}
