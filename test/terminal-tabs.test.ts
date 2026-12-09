import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  bumpTerminalTabReconnect,
  closeTerminalTab,
  createTrailingRafDebounce,
  encodeResizeFrame,
  findBufferMatches,
  formatTerminalTabLabel,
  openTerminalTab,
  removeHostTerminalTabs,
  updateTerminalTabStatus,
} from '../src/client/terminal-tabs.tsx';
import { parseResizeFrame } from '../src/server/pty.ts';

const hostA = { id: 'ha', name: 'prod-1', username: 'root', host: '10.0.0.1', port: 22 };
const hostB = { id: 'hb', name: 'prod-2', username: 'ubuntu', host: '10.0.0.2', port: 2222 };

test('multi-terminal tab lifecycle supports reuse, duplicate on same host, close fallback, and host deletion', () => {
  const r1 = openTerminalTab([], hostA, false);
  assert.equal(r1.tabs.length, 1);
  assert.equal(r1.activeTabId, r1.tabs[0].tabId);
  assert.equal(formatTerminalTabLabel(r1.tabs, r1.tabs[0]), 'prod-1');

  // Re-opening same host with forceNew=false focuses existing tab
  const r2 = openTerminalTab(r1.tabs, hostA, false);
  assert.equal(r2.tabs.length, 1);
  assert.equal(r2.activeTabId, r1.activeTabId);

  // forceNew=true creates a second tab on the same host with #1 / #2 labels
  const r3 = openTerminalTab(r2.tabs, hostA, true);
  assert.equal(r3.tabs.length, 2);
  assert.notEqual(r3.activeTabId, r1.activeTabId);
  assert.equal(formatTerminalTabLabel(r3.tabs, r3.tabs[0]), 'prod-1 #1');
  assert.equal(formatTerminalTabLabel(r3.tabs, r3.tabs[1]), 'prod-1 #2');

  // Open another host
  const r4 = openTerminalTab(r3.tabs, hostB, false);
  assert.equal(r4.tabs.length, 3);
  assert.equal(formatTerminalTabLabel(r4.tabs, r4.tabs[2]), 'prod-2');

  // Status & reconnect updates
  const openTabs = updateTerminalTabStatus(r4.tabs, r4.activeTabId, 'open');
  assert.equal(openTabs[2].status, 'open');
  const reconTabs = bumpTerminalTabReconnect(openTabs, r4.activeTabId);
  assert.equal(reconTabs[2].status, 'connecting');
  assert.equal(reconTabs[2].reconnectSeq, 1);

  // Close active tab -> falls back to neighbor
  const c1 = closeTerminalTab(reconTabs, r4.activeTabId, r4.activeTabId);
  assert.equal(c1.tabs.length, 2);
  assert.equal(c1.activeTabId, reconTabs[1].tabId);

  // Delete host A -> removes all remaining tabs for host A
  const removed = removeHostTerminalTabs(c1.tabs, c1.activeTabId, 'ha');
  assert.equal(removed.tabs.length, 0);
  assert.equal(removed.activeTabId, null);

  // Pure under React 18 StrictMode double-invocation: same inputs yield identical tabId
  const strictA = openTerminalTab([], hostA, true);
  const strictB = openTerminalTab([], hostA, true);
  assert.equal(strictA.activeTabId, strictB.activeTabId);
});

test('findBufferMatches finds case-insensitive matches across lines', () => {
  const lines = [
    'root@prod:~# nginx -t',
    'nginx: configuration file /etc/nginx/nginx.conf test is successful',
    'OK',
  ];
  assert.deepEqual(findBufferMatches(lines, ''), []);
  const hits = findBufferMatches(lines, 'NGINX');
  assert.equal(hits.length, 4);
  assert.deepEqual(hits[0], { line: 0, col: 13, length: 5 });
  assert.deepEqual(hits[1], { line: 1, col: 0, length: 5 });
});

test('encodeResizeFrame produces collision-free control frame parsed identically by pty.ts', () => {
  const frame = encodeResizeFrame(120, 40);
  assert.equal(frame, '\x00resize:{"cols":120,"rows":40}');
  assert.deepEqual(parseResizeFrame(Buffer.from(frame, 'utf8'), false), { cols: 120, rows: 40 });
});

test('createTrailingRafDebounce coalesces bursts and honors cancel', async () => {
  let calls = 0;
  const debounced = createTrailingRafDebounce(() => { calls += 1; }, 25);
  debounced.schedule();
  debounced.schedule();
  debounced.schedule();
  await new Promise((r) => setTimeout(r, 60));
  assert.equal(calls, 1, 'rapid resize burst must coalesce to a single fit/send');

  debounced.schedule();
  debounced.cancel();
  await new Promise((r) => setTimeout(r, 60));
  assert.equal(calls, 1, 'cancelled debounce must not invoke callback');
});
