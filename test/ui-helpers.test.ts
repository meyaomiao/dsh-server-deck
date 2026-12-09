import { test, type TestContext } from 'node:test';
import assert from 'node:assert/strict';
import type { HostEntry, HostStatus } from '../src/types.ts';
import {
  arrayBufferToBase64,
  collectAllTags,
  filterAndSortHosts,
  formatCapacityPair,
  formatMeterValue,
  formatRemoteMtime,
  getAlertKey,
  getAlertTimestamp,
  joinPosixPath,
  normalizePosixPath,
  parentPosixPath,
  sortSftpEntries,
  splitPathCrumbs,
  summarizeHostCounts,
  togglePinId,
} from '../src/client/deck-helpers.ts';
import {
  clampTermFontSize,
  loadAlertNotify,
  loadHostSort,
  loadPinnedHostIds,
  loadTermFontSize,
  loadTermTheme,
  saveAlertNotify,
  saveHostSort,
  savePinnedHostIds,
  saveTermFontSize,
  saveTermTheme,
} from '../src/client/config.ts';
import { formatHostPort } from '../src/client/tunnels-view.tsx';

function mockStorage(t: TestContext): Map<string, string> {
  const map = new Map<string, string>();
  const storage = {
    getItem: (k: string) => map.get(k) ?? null,
    setItem: (k: string, v: string) => { map.set(k, v); },
    removeItem: (k: string) => { map.delete(k); },
    clear: () => map.clear(),
  };
  const orig = Object.getOwnPropertyDescriptor(globalThis, 'localStorage');
  Object.defineProperty(globalThis, 'localStorage', { configurable: true, writable: true, value: storage });
  t.after(() => {
    if (orig) Object.defineProperty(globalThis, 'localStorage', orig);
    else Reflect.deleteProperty(globalThis, 'localStorage');
  });
  return map;
}

const sampleHosts: HostEntry[] = [
  { id: 'h1', name: 'beta-api', host: '10.0.0.2', port: 22, username: 'ubuntu', auth: 'key', tags: ['prod', 'us'], notes: 'primary gateway', createdAt: '2026-01-01' },
  { id: 'h2', name: 'alpha-db', host: '10.0.0.3', port: 22, username: 'postgres', auth: 'key', tags: ['prod', 'db'], notes: 'replica', createdAt: '2026-01-02' },
  { id: 'h3', name: 'staging-web', host: '10.0.0.4', port: 2222, username: 'deploy', auth: 'agent', tags: ['staging'], createdAt: '2026-01-03' },
];

const sampleStatuses: Record<string, HostStatus> = {
  h1: { id: 'h1', state: 'online', cpuPercent: 25 },
  h2: { id: 'h2', state: 'offline', error: 'timeout' },
  h3: { id: 'h3', state: 'online', cpuPercent: 88 },
};

test('collectAllTags extracts unique sorted tags', () => {
  assert.deepEqual(collectAllTags(sampleHosts), ['db', 'prod', 'staging', 'us']);
});

test('filterAndSortHosts filters by query/tag and floats pinned hosts first', () => {
  // Search matches notes
  const byNote = filterAndSortHosts(sampleHosts, sampleStatuses, {
    query: 'gateway',
    tag: null,
    sort: 'default',
    pinnedIds: [],
  });
  assert.deepEqual(byNote.map((h) => h.id), ['h1']);

  // Tag filter
  const byTag = filterAndSortHosts(sampleHosts, sampleStatuses, {
    query: '',
    tag: 'prod',
    sort: 'name',
    pinnedIds: [],
  });
  assert.deepEqual(byTag.map((h) => h.id), ['h2', 'h1']);

  // Sort offline first, but pinned host still floats above offline
  const offlineSortPinned = filterAndSortHosts(sampleHosts, sampleStatuses, {
    query: '',
    tag: null,
    sort: 'offline',
    pinnedIds: ['h3'],
  });
  assert.deepEqual(offlineSortPinned.map((h) => h.id), ['h3', 'h2', 'h1']);

  // Sort CPU descending
  const cpuSort = filterAndSortHosts(sampleHosts, sampleStatuses, {
    query: '',
    tag: null,
    sort: 'cpu',
    pinnedIds: [],
  });
  assert.deepEqual(cpuSort.map((h) => h.id), ['h3', 'h1', 'h2']);
});

test('togglePinId and summarizeHostCounts work accurately', () => {
  assert.deepEqual(togglePinId(['h1'], 'h2'), ['h1', 'h2']);
  assert.deepEqual(togglePinId(['h1', 'h2'], 'h1'), ['h2']);
  assert.deepEqual(summarizeHostCounts(sampleHosts, sampleStatuses), {
    total: 3,
    online: 2,
    offline: 1,
    other: 0,
  });
});

test('formatCapacityPair and formatMeterValue format absolute capacities cleanly', () => {
  const GiB = 1024 ** 3;
  assert.equal(formatCapacityPair(9.9 * GiB, 16 * GiB), '9.9/16G');
  assert.equal(formatMeterValue(61.8, 9.9 * GiB, 16 * GiB), '62% · 9.9/16G');
  assert.equal(formatMeterValue(42), '42%');
  assert.equal(formatMeterValue(undefined), '—');
  assert.equal(formatCapacityPair(10, 0), null);
});

test('SFTP POSIX path helpers handle normalization, join, parent, breadcrumbs and sorting', () => {
  assert.equal(normalizePosixPath('/var/log/../www//nginx/'), '/var/www/nginx');
  assert.equal(normalizePosixPath('/../../../etc'), '/etc');
  assert.equal(normalizePosixPath(''), '.');
  assert.equal(normalizePosixPath('~'), '.');
  assert.equal(joinPosixPath('/', 'etc'), '/etc');
  assert.equal(joinPosixPath('/var/log', 'syslog'), '/var/log/syslog');
  assert.equal(joinPosixPath('.', 'app.log'), 'app.log');
  assert.equal(parentPosixPath('/var/log/nginx'), '/var/log');
  assert.equal(parentPosixPath('/var'), '/');
  assert.equal(parentPosixPath('/'), '/');

  assert.deepEqual(splitPathCrumbs('/var/www/html'), [
    { label: '/', path: '/' },
    { label: 'var', path: '/var' },
    { label: 'www', path: '/var/www' },
    { label: 'html', path: '/var/www/html' },
  ]);

  const sorted = sortSftpEntries([
    { name: 'z.txt', path: '/z.txt', kind: 'file', size: 10, mtime: 1 },
    { name: 'beta', path: '/beta', kind: 'dir', size: 0, mtime: 1 },
    { name: 'a.txt', path: '/a.txt', kind: 'file', size: 5, mtime: 1 },
    { name: 'Alpha', path: '/Alpha', kind: 'dir', size: 0, mtime: 1 },
  ]);
  assert.deepEqual(sorted.map((e) => e.name), ['Alpha', 'beta', 'a.txt', 'z.txt']);
});

test('formatRemoteMtime supports seconds and milliseconds; arrayBufferToBase64 encodes correctly', () => {
  assert.equal(formatRemoteMtime(0), '—');
  assert.match(formatRemoteMtime(1_700_000_000), /^\d{4}-\d{2}-\d{2} \d{2}:\d{2}$/);
  assert.equal(formatRemoteMtime(1_700_000_000), formatRemoteMtime(1_700_000_000_000));
  const bytes = new TextEncoder().encode('hello server-deck');
  assert.equal(arrayBufferToBase64(bytes.buffer), Buffer.from('hello server-deck').toString('base64'));
});

test('alert timestamp and key helpers tolerate timestamp/at/t field variants', () => {
  assert.equal(getAlertTimestamp({ kind: 'offline', hostId: 'h1', hostName: 'a', message: 'down', timestamp: 100 }), 100);
  assert.equal(getAlertTimestamp({ kind: 'offline', hostId: 'h1', hostName: 'a', message: 'down', at: 200 }), 200);
  assert.equal(getAlertTimestamp({ kind: 'offline', hostId: 'h1', hostName: 'a', message: 'down', t: 300 }), 300);
  assert.equal(getAlertKey({ id: 'al_1', kind: 'offline', hostId: 'h1', hostName: 'a', message: 'down' }), 'al_1');
  assert.match(getAlertKey({ kind: 'high_cpu', hostId: 'h1', hostName: 'a', message: '95%', at: 500 }), /high_cpu:h1:500/);
});

test('config persists pinned hosts, sort mode, terminal font/theme, and alert notify safely', (t) => {
  mockStorage(t);
  savePinnedHostIds(['h2', 'h1', 'h2']);
  assert.deepEqual(loadPinnedHostIds(), ['h2', 'h1']);

  saveHostSort('cpu');
  assert.equal(loadHostSort(), 'cpu');

  assert.equal(clampTermFontSize(4), 10);
  assert.equal(clampTermFontSize(99), 22);
  saveTermFontSize(16);
  assert.equal(loadTermFontSize(), 16);

  saveTermTheme('light');
  assert.equal(loadTermTheme(), 'light');

  saveAlertNotify(true);
  assert.equal(loadAlertNotify(), true);
});

test('formatHostPort brackets IPv6 addresses consistently for display and copy', () => {
  assert.equal(formatHostPort('127.0.0.1', 5432), '127.0.0.1:5432');
  assert.equal(formatHostPort('::1', 5432), '[::1]:5432');
  assert.equal(formatHostPort('[::1]', 5432), '[::1]:5432');
  assert.equal(formatHostPort('db.internal', 6379), 'db.internal:6379');
});
