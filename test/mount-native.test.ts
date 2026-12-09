import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import {
  getDeckBadge,
  NativeTitle,
  publishDeckBadge,
  resetDeckBadge,
  resolveNativeTabVisible,
  subscribeDeckBadge,
} from '../src/client/badge-store.ts';

test('resolveNativeTabVisible respects useTabInfo().tab.visible and safely falls back when absent', () => {
  let called = 0;
  assert.equal(
    resolveNativeTabVisible(() => {
      called += 1;
      return { tab: { visible: false } };
    }),
    false,
  );
  assert.equal(called, 1);

  assert.equal(resolveNativeTabVisible(() => ({ tab: { visible: true } })), true);
  assert.equal(resolveNativeTabVisible(() => ({})), true);
  assert.equal(resolveNativeTabVisible(undefined), true);
});

test('badge store notifies subscribers only on changes and drives NativeTitle markup', () => {
  resetDeckBadge();
  let notifications = 0;
  const unsub = subscribeDeckBadge(() => { notifications += 1; });
  try {
    assert.equal(renderToStaticMarkup(createElement(NativeTitle)), '服务器');

    publishDeckBadge({ total: 3, online: 3, offline: 0, alertCount: 0 });
    assert.equal(notifications, 1);
    assert.equal(getDeckBadge().online, 3);
    assert.match(renderToStaticMarkup(createElement(NativeTitle)), /sd-nav-dot/);

    // Identical publish does not re-notify
    publishDeckBadge({ total: 3, online: 3, offline: 0, alertCount: 0 });
    assert.equal(notifications, 1);

    // Offline host shows red count badge
    publishDeckBadge({ total: 3, online: 1, offline: 2, alertCount: 1 });
    assert.equal(notifications, 2);
    const html = renderToStaticMarkup(createElement(NativeTitle));
    assert.match(html, /sd-nav-badge/);
    assert.match(html, />2</);
  } finally {
    unsub();
    resetDeckBadge();
  }
});
