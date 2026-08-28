  // ==================== INIT ====================
  GM_registerMenuCommand('Ver Meus Bookmarks', createGalleryModal);
  installPinboardRouteWatcher();
  var scheduleButtonInjection = createAnimationFrameScheduler(injectButtons);
  var observer = new MutationObserver(scheduleButtonInjection);
  observer.observe(document.body, {
    childList: true,
    subtree: true
  });
  handlePinboardRouteChanged();

