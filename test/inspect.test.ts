import { test, type TestContext } from 'node:test';
import assert from 'node:assert/strict';
import { createServer } from 'node:http';
import type { AddressInfo } from 'node:net';
import type { HostEntry } from '../src/types.ts';
import type { HostPool } from '../src/server/pool.ts';
import type { HostStore } from '../src/server/store.ts';
import type { MetricStore } from '../src/server/metric-store.ts';
import type { MetricRecorder } from '../src/server/recorder.ts';
import { createApiRouter } from '../src/server/router.ts';
import {
  INSPECT_SCRIPT,
  WINDOWS_INSPECT_COMMAND,
  inspectHost,
  parseDisksSection,
  parseInspectOutput,
  parsePortsSection,
} from '../src/server/inspect.ts';

const LINUX_SAMPLE = [
  '@@INSP_OS@@',
  'Linux',
  'PRETTY_NAME="Ubuntu 24.04.1 LTS"',
  '@@INSP_LOAD@@',
  '1.25 0.90 0.72 2/314 9821',
  '@@INSP_DISKS@@',
  'Filesystem     Type      1024-blocks      Used Available Capacity Mounted on',
  'udev           devtmpfs      4012000         0   4012000       0% /dev',
  'tmpfs          tmpfs          812000      2048    809952       1% /run',
  '/dev/vda1      ext4         51474912  45297920   3560000      88% /',
  '/dev/vdb1      xfs         104857600  20971520  83886080      20% /data',
  '/dev/loop0     squashfs        65536     65536         0     100% /snap/core22/100',
  'overlay        overlay      51474912  10000000  41474912      20% /var/lib/docker/overlay2/abc/merged',
  'tmpfs          tmpfs         2097152   1887436    209716      90% /mnt/ramcache',
  '@@INSP_TOP_CPU@@',
  ' 1234 postgres 48.2  6.5 /usr/lib/postgresql/16/bin/postgres --password="super secret" -D /var/lib/postgresql',
  " 2345 node     19.5  4.1 node server.js API_KEY='sk-123456' --token \"tok value\"",
  '@@INSP_TOP_MEM@@',
  ' 1234 postgres 48.2  6.5 /usr/lib/postgresql/16/bin/postgres -D /var/lib/postgresql',
  ' 3456 java      2.1 24.8 java -Xmx2g -jar app.jar',
  '@@INSP_DOCKER@@',
  'a1b2c3d4e5f6\tapi-gateway\tnginx:1.27\tUp 4 days\trunning',
  'f6e5d4c3b2a1\tworker-1\tmyorg/worker:v2\tExited (1) 3 minutes ago\texited',
  '@@INSP_FAILED@@',
  '● certbot.service loaded failed failed Certbot renewal timer service',
  '@@INSP_PORTS@@',
  'tcp   LISTEN 0      128    0.0.0.0:22          0.0.0.0:*    users:(("sshd",pid=812,fd=3))',
  'tcp   LISTEN 0      4096   [::]:443            [::]:*       users:(("nginx",pid=1024,fd=7))',
  'udp   UNCONN 0      0      127.0.0.53%lo:53    0.0.0.0:*    users:(("systemd-resolve",pid=412,fd=12))',
].join('\n');

const WINDOWS_SAMPLE = [
  '@@INSP_OS@@',
  'Windows',
  'PRETTY_NAME="Microsoft Windows Server 2022"',
  '@@INSP_DISKS@@',
  'C: NTFS 104857600 62914560 41943040 60% C:\\',
  '@@INSP_TOP_CPU@@',
  '4012 system 142.5 8.4 sqlservr',
  '@@INSP_TOP_MEM@@',
  '4012 system 142.5 8.4 sqlservr',
  '@@INSP_DOCKER@@',
  '@@INSP_PORTS@@',
  'winport tcp 0.0.0.0 3389 TermService (pid 990)',
].join('\r\n');

test('parseInspectOutput parses Linux disks, noise filtering, secret redaction, docker, systemd, ports, loadAvg, and aiSummary', () => {
  const report = parseInspectOutput(LINUX_SAMPLE, {
    hostId: 'srv_linux',
    hostName: 'prod-1',
    collectedAt: '2026-12-09T00:00:00.000Z',
  });

  assert.equal(report.osName, 'Ubuntu 24.04.1 LTS');
  assert.deepEqual(report.loadAvg, [1.25, 0.9, 0.72]);

  // Real disks + significant high-usage >=1GiB tmpfs kept; devtmpfs /run /snap /docker overlay filtered
  assert.deepEqual(report.disks.map((d) => d.mount), ['/', '/data', '/mnt/ramcache']);
  assert.equal(report.disks[0]!.usePercent, 88);
  assert.equal(report.disks[0]!.totalBytes, 51474912 * 1024);

  // Top CPU/MEM processes + command credential redaction (including single/double-quoted values)
  assert.equal(report.topCpu.length, 2);
  assert.equal(report.topCpu[0]!.pid, 1234);
  assert.equal(report.topCpu[0]!.cpu, 48.2);
  assert.equal(report.topCpu[0]!.command.includes('super secret'), false);
  assert.equal(report.topCpu[0]!.command.includes('--password=***'), true);
  assert.equal(report.topCpu[1]!.command.includes('sk-123456'), false);
  assert.equal(report.topCpu[1]!.command.includes('API_KEY=***'), true);
  assert.equal(report.topCpu[1]!.command.includes('tok value'), false);
  assert.equal(report.topCpu[1]!.command.includes('--token ***'), true);

  assert.equal(report.topMem[1]!.pid, 3456);
  assert.equal(report.topMem[1]!.mem, 24.8);

  // Docker containers
  assert.equal(report.containers.length, 2);
  assert.equal(report.containers[0]!.name, 'api-gateway');
  assert.equal(report.containers[1]!.state, 'exited');

  // Systemd failed units (bullet stripped)
  assert.equal(report.failedUnits.length, 1);
  assert.equal(report.failedUnits[0]!.unit, 'certbot.service');
  assert.equal(report.failedUnits[0]!.description, 'Certbot renewal timer service');

  // Listening ports sorted by port ascending
  assert.deepEqual(
    report.ports.map((p) => `${p.proto}|${p.address}|${String(p.port)}|${p.process ?? ''}`),
    [
      'tcp|0.0.0.0|22|sshd (pid 812)',
      'udp|127.0.0.53%lo|53|systemd-resolve (pid 412)',
      'tcp|::|443|nginx (pid 1024)',
    ],
  );

  // AI Markdown summary
  assert.match(report.aiSummary, /### Host Diagnostics: prod-1 \(Ubuntu 24\.04\.1 LTS\)/);
  assert.match(report.aiSummary, /\[HIGH\]/);
  assert.match(report.aiSummary, /certbot\.service/);
  assert.match(report.aiSummary, /worker-1/);
  assert.equal(report.aiSummary.includes('super secret'), false);
  assert.equal(report.aiSummary.includes('tok value'), false);
});

test('parseDisksSection keeps container root overlay and parses netstat/lsof ports', () => {
  const containerDf = [
    'Filesystem Type 1024-blocks Used Available Capacity Mounted on',
    'overlay overlay 41943040 12345678 29597362 30% /',
    'tmpfs tmpfs 65536 0 65536 0% /dev/shm',
  ].join('\n');
  const disks = parseDisksSection(containerDf);
  assert.deepEqual(disks.map((d) => d.mount), ['/']);

  const netstatOut = [
    'Proto Recv-Q Send-Q Local Address Foreign Address State PID/Program name',
    'tcp 0 0 0.0.0.0:80 0.0.0.0:* LISTEN 500/nginx',
    'tcp 0 0 10.0.0.1:80 10.0.0.9:51234 ESTABLISHED 500/nginx',
    'sshd 123 root 5u IPv4 0x123 0t0 TCP *:22 (LISTEN)',
  ].join('\n');
  const ports = parsePortsSection(netstatOut);
  assert.deepEqual(ports.map((p) => p.port), [22, 80]);
  assert.equal(ports[0]!.process, 'sshd (pid 123)');
  assert.equal(ports[1]!.process, '500/nginx');
});

test('inspectHost uses Windows PowerShell fallback when POSIX output is empty or knownOsName is Windows', async () => {
  assert.equal(WINDOWS_INSPECT_COMMAND.includes('-EncodedCommand'), true);
  assert.equal(INSPECT_SCRIPT.includes('@@INSP_DISKS@@'), true);

  let shCalls = 0;
  let winCalls = 0;
  const pool = {
    execSh: async () => {
      shCalls += 1;
      return { code: 127, stdout: '', stderr: 'not found' };
    },
    exec: async (_id: string, cmd: string) => {
      assert.equal(cmd, WINDOWS_INSPECT_COMMAND);
      winCalls += 1;
      return { code: 0, stdout: WINDOWS_SAMPLE, stderr: '' };
    },
  } as unknown as HostPool;

  // Unknown OS: tries POSIX sh once, falls back to Windows CIM
  const fallbackReport = await inspectHost(pool, { id: 'srv_win', name: 'win-box' });
  assert.equal(shCalls, 1);
  assert.equal(winCalls, 1);
  assert.equal(fallbackReport.osName, 'Microsoft Windows Server 2022');
  assert.equal(fallbackReport.disks[0]!.mount, 'C:\\');
  assert.equal(fallbackReport.ports[0]!.port, 3389);

  // Known Windows OS: skips POSIX sh completely
  const directReport = await inspectHost(pool, { id: 'srv_win', name: 'win-box' }, 'Microsoft Windows 11');
  assert.equal(shCalls, 1);
  assert.equal(winCalls, 2);
  assert.equal(directReport.topCpu[0]!.command, 'sqlservr');
});

test('GET /hosts/:id/inspect REST route enforces auth and returns HostInspectReport', async (t: TestContext) => {
  const hosts: HostEntry[] = [
    { id: 'srv_1', name: 'prod-1', host: '10.0.0.1', port: 22, username: 'ubuntu', auth: 'agent', createdAt: '' },
  ];
  const store = {
    list: () => hosts,
    get: (id: string) => hosts.find((h) => h.id === id),
    dependents: (id: string) => [id],
  } as unknown as HostStore;
  const pool = {
    execSh: async () => ({ code: 0, stdout: LINUX_SAMPLE, stderr: '' }),
    exec: async () => ({ code: 0, stdout: '', stderr: '' }),
  } as unknown as HostPool;

  let authed = false;
  const router = createApiRouter(
    store,
    pool,
    { removeHost: async () => {} } as unknown as MetricStore,
    { latestStatuses: () => [{ id: 'srv_1', state: 'online', osName: 'Ubuntu 24.04.1 LTS' }], forget() {} } as unknown as MetricRecorder,
    undefined,
    { requestRejection: () => (authed ? undefined : 401) },
  );

  const server = createServer((req, res) => { void router(req, res); });
  await new Promise<void>((resolve) => server.listen(0, '127.0.0.1', resolve));
  const port = (server.address() as AddressInfo).port;
  t.after(async () => { await new Promise<void>((resolve) => server.close(() => resolve())); });

  const denied = await fetch(`http://127.0.0.1:${String(port)}/server-deck/api/hosts/srv_1/inspect`);
  assert.equal(denied.status, 401);

  authed = true;
  const missing = await fetch(`http://127.0.0.1:${String(port)}/server-deck/api/hosts/srv_none/inspect`);
  assert.equal(missing.status, 404);

  const okRes = await fetch(`http://127.0.0.1:${String(port)}/server-deck/api/hosts/srv_1/inspect`);
  assert.equal(okRes.status, 200);
  const body = await okRes.json() as { ok: boolean; report: { hostId: string; disks: unknown[]; aiSummary: string } };
  assert.equal(body.ok, true);
  assert.equal(body.report.hostId, 'srv_1');
  assert.equal(body.report.disks.length, 3);
  assert.match(body.report.aiSummary, /prod-1/);
});
