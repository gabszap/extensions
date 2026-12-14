'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');

const {
  cleanupVideoPlayers,
  createAnimationFrameScheduler,
  getFabRouteState,
  getTagBottomOffset,
  observeElementSize
} = require('../src/modules/ui-state.cjs');

test('history routes keep the floating gallery button visible', () => {
  for (const path of ['/history', '/history/likes', '/i/history', '/i/history/likes']) {
    assert.equal(getFabRouteState(path), 'visible', path);
  }
});

test('composer routes disable the floating gallery button', () => {
  assert.equal(getFabRouteState('/messages/compose'), 'disabled');
  assert.equal(getFabRouteState('/compose/post'), 'disabled');
});

test('photo lightboxes and unsupported routes hide the floating button', () => {
  assert.equal(getFabRouteState('/lordland_/status/123/photo/1'), 'hidden');
  assert.equal(getFabRouteState('/messages'), 'hidden');
});

test('ordinary supported X routes keep the floating button visible', () => {
  for (const path of ['/', '/home', '/explore', '/settings/account', '/notifications', '/i/bookmarks', '/lordland_', '/lordland_/reposts', '/lordland_/reposts/', '/lordland_/status/123']) {
    assert.equal(getFabRouteState(path), 'visible', path);
  }
});

test('tag offset follows the real controls height only while visible', () => {
  assert.equal(getTagBottomOffset(false, 40), '10px');
  assert.equal(getTagBottomOffset(true, 40), '48px');
  assert.equal(getTagBottomOffset(true, 52.2), '61px');
});

test('animation-frame scheduler coalesces a mutation burst and keeps latest arguments', () => {
  const frames = [];
  const calls = [];
  const schedule = createAnimationFrameScheduler((value) => calls.push(value), (callback) => {
    frames.push(callback);
    return frames.length;
  });

  schedule('first');
  schedule('second');
  schedule('latest');

  assert.equal(frames.length, 1);
  assert.deepEqual(calls, []);

  frames.shift()();
  assert.deepEqual(calls, ['latest']);

  schedule('next frame');
  assert.equal(frames.length, 1);
  frames.shift()();
  assert.deepEqual(calls, ['latest', 'next frame']);
});

test('element size observer reports later height changes and can be disconnected', () => {
  let observer;
  let height = 50;
  const observed = [];
  const element = {
    getBoundingClientRect: () => ({ height })
  };
  class FakeResizeObserver {
    constructor(callback) {
      this.callback = callback;
      this.disconnected = false;
      observer = this;
    }
    observe(target) {
      this.target = target;
    }
    disconnect() {
      this.disconnected = true;
    }
    trigger() {
      this.callback();
    }
  }

  const disconnect = observeElementSize(element, (rect) => observed.push(rect.height), FakeResizeObserver);
  assert.equal(observer.target, element);

  observer.trigger();
  height = 51;
  observer.trigger();
  assert.deepEqual(observed, [50, 51]);

  disconnect();
  assert.equal(observer.disconnected, true);
});

test('video player cleanup runs once before a gallery subtree is removed', () => {
  const calls = [];
  const players = [
    { _pinboardCleanup: () => calls.push('first') },
    { _pinboardCleanup: () => calls.push('second') },
    { _pinboardCleanup: null }
  ];
  const root = {
    querySelectorAll: (selector) => {
      assert.equal(selector, '[data-pinboard-video-player]');
      return players;
    }
  };

  cleanupVideoPlayers(root);
  cleanupVideoPlayers(root);

  assert.deepEqual(calls, ['first', 'second']);
  assert.equal(players[0]._pinboardCleanup, null);
  assert.equal(players[1]._pinboardCleanup, null);
});
