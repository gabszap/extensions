'use strict';

function getFabRouteState(path) {
  if (path === '/messages/compose' || path === '/compose/post') return 'disabled';
  if (path.includes('/photo/')) return 'hidden';

  var reserved = ['explore', 'messages', 'settings', 'search', 'logout', 'login', 'i', 'compose'];
  var firstSegment = path.split('/')[1];
  var isHome = path === '/home' || path === '/';
  var isExplore = path.startsWith('/explore');
  var isSettings = path.startsWith('/settings');
  var isCommunities = path.startsWith('/communities') || path.startsWith('/i/communities');
  var isNotifications = path === '/notifications';
  var isBookmarks = path === '/i/bookmarks';
  var isHistory = path === '/history' || path.startsWith('/history/') || path === '/i/history' || path.startsWith('/i/history/');
  var isStudio = path === '/i/jf/creators/studio';
  var isProfile = !reserved.includes(firstSegment) && /^\/[a-zA-Z0-9_]{1,15}(\/(with_replies|reposts|media|likes|highlights|articles|communities))?\/?$/.test(path);
  var isStatus = !reserved.includes(firstSegment) && /^\/[a-zA-Z0-9_]{1,15}\/status\/\d+/.test(path);
  var isLists = !reserved.includes(firstSegment) && /^\/[a-zA-Z0-9_]{1,15}\/lists/.test(path);

  return isHome || isExplore || isSettings || isCommunities || isNotifications || isBookmarks || isHistory || isStudio || isProfile || isStatus || isLists ? 'visible' : 'hidden';
}

function getTagBottomOffset(isControlsVisible, controlsHeight) {
  if (!isControlsVisible) return '10px';
  var safeHeight = Number.isFinite(controlsHeight) ? Math.max(0, controlsHeight) : 0;
  return Math.ceil(safeHeight + 8) + 'px';
}

function createAnimationFrameScheduler(callback, requestFrame) {
  var scheduleFrame = requestFrame || requestAnimationFrame;
  var framePending = false;
  var latestArgs;
  var latestThis;
  return function () {
    latestArgs = arguments;
    latestThis = this;
    if (framePending) return;
    framePending = true;
    scheduleFrame(function () {
      framePending = false;
      callback.apply(latestThis, latestArgs);
    });
  };
}

function observeElementSize(element, onResize, ResizeObserverClass) {
  var Observer = ResizeObserverClass || (typeof ResizeObserver === 'function' ? ResizeObserver : null);
  if (!Observer) return function () {};
  var observer = new Observer(function () {
    onResize(element.getBoundingClientRect());
  });
  observer.observe(element);
  return function () {
    observer.disconnect();
  };
}

function cleanupVideoPlayers(root) {
  if (!root || typeof root.querySelectorAll !== 'function') return;
  root.querySelectorAll('[data-pinboard-video-player]').forEach(function (player) {
    var cleanup = player._pinboardCleanup;
    player._pinboardCleanup = null;
    if (typeof cleanup === 'function') cleanup();
  });
}

if (typeof module !== 'undefined' && module.exports) {
  module.exports = {
    cleanupVideoPlayers: cleanupVideoPlayers,
    createAnimationFrameScheduler: createAnimationFrameScheduler,
    getFabRouteState: getFabRouteState,
    getTagBottomOffset: getTagBottomOffset,
    observeElementSize: observeElementSize
  };
}
