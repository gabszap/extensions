  function getPinboardRouteInjectionDelays() {
    var delays = [0, 100, 350, 900];
    if (/\/(photo|video)\/\d+\/?$/.test(window.location.pathname || '')) {
      delays.push(1600);
      delays.push(2600);
    }
    return delays;
  }
  function handlePinboardRouteChanged() {
    var delays = getPinboardRouteInjectionDelays();
    for (var i = 0; i < delays.length; i++) {
      if (delays[i] === 0) {
        injectButtons();
        continue;
      }
      setTimeout(injectButtons, delays[i]);
    }
  }
  function installPinboardRouteWatcher() {
    if (window.__pinboardRouteWatcherInstalled) return;
    window.__pinboardRouteWatcherInstalled = true;
    var lastUrl = window.location.href;
    function handleRouteMaybeChanged() {
      if (window.location.href === lastUrl) return;
      lastUrl = window.location.href;
      clearPinboardPhotoRouteChecks();
      handlePinboardRouteChanged();
    }
    function wrapHistoryMethod(methodName) {
      var originalMethod = history[methodName];
      if (!originalMethod) return;
      history[methodName] = function () {
        var result = originalMethod.apply(this, arguments);
        handlePinboardRouteChanged();
        setTimeout(handleRouteMaybeChanged, 0);
        return result;
      };
    }
    wrapHistoryMethod('pushState');
    wrapHistoryMethod('replaceState');
    window.addEventListener('popstate', handlePinboardRouteChanged);
    window.addEventListener('hashchange', handlePinboardRouteChanged);
  }
