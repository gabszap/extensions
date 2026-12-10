  // ==================== FLOATING BUTTON ====================
  function createFloatingButton() {
    if (document.getElementById('pinboard-fab')) return;
    var settings = getSettings();

    // Criar o botão com estilo nativo do X
    var fab = document.createElement('button');
    fab.id = 'pinboard-fab';
    fab.setAttribute('role', 'button');
    fab.setAttribute('type', 'button');
    fab.innerHTML = BOOKMARK_ICON_SVG;
    fab.querySelector('svg').style.fill = 'currentColor';
    fab.title = "Abrir Meus Bookmarks (".concat(settings.shortcuts.openGallery.toUpperCase(), ")");
    fab.onmousedown = function (event) {
      if (event.button === 0) event.preventDefault();
    };
    fab.onclick = function (event) {
      event.preventDefault();
      event.stopPropagation();
      createGalleryModal();
    };

    // Estilo nativo do X - fundo preto com bordas arredondadas e glow
    fab.style.cssText = "\n            position: fixed; bottom: 20px; right: 80px; z-index: 9998;\n            width: 57px; height: 57px; border-radius: 16px;\n            background: rgb(0, 0, 0); color: rgb(231, 233, 234);\n            border: 1px solid rgba(255, 255, 255, 0.3);\n            cursor: pointer; display: flex; align-items: center; justify-content: center;\n            transition: background 0.2s, transform 0.2s;\n            box-shadow: 0 0 20px rgba(255, 255, 255, 0.2);\n        ";
    fab.onmouseover = function () {
      return fab.style.background = fab.hasAttribute('data-pinboard-docked')
        ? 'var(--x-btn-ghost-hover, rgb(39, 42, 46))'
        : 'rgb(22, 24, 28)';
    };
    fab.onmouseout = function () {
      return fab.style.background = fab.hasAttribute('data-pinboard-docked')
        ? 'var(--x-bg-modal, rgb(22, 24, 28))'
        : 'rgb(0, 0, 0)';
    };
    document.body.appendChild(fab);

    var observedGrokDrawer = null;
    var drawerResizeObserver = null;

    // Sincronizar posição com o GrokDrawer
    function syncPosition() {
      var path = window.location.pathname;
      var routeState = getFabRouteState(path);
      fab.disabled = routeState === 'disabled';
      if (routeState === 'disabled') {
        fab.style.display = 'flex';
        fab.style.opacity = '0.5';
        fab.style.pointerEvents = 'none';
      } else if (routeState === 'hidden') {
        fab.style.display = 'none';
      } else {
        fab.style.display = 'flex';
        fab.style.opacity = '1';
        fab.style.pointerEvents = 'auto';
      }
      var dock = document.querySelector('[data-slot="xds-dock"]');
      var docked = !!dock;
      var parent = dock || document.body;
      if (fab.parentElement !== parent) parent.prepend(fab);
      if (docked !== fab.hasAttribute('data-pinboard-docked')) {
        fab.toggleAttribute('data-pinboard-docked', docked);
        fab.style.position = docked ? 'static' : 'fixed';
        fab.style.width = docked ? '52px' : '57px';
        fab.style.height = fab.style.width;
        fab.style.flexShrink = '0';
        fab.style.borderRadius = docked ? '50%' : '16px';
        fab.style.boxShadow = docked ? 'none' : '0 0 20px rgba(255, 255, 255, 0.2)';
        fab.style.borderColor = docked ? 'var(--x-border-normal, rgba(255, 255, 255, 0.14))' : 'rgba(255, 255, 255, 0.3)';
        fab.style.color = docked ? 'var(--x-fg-primary, rgb(231, 233, 234))' : 'rgb(231, 233, 234)';
        fab.onmouseout();
      }
      var grokDrawer = docked ? null : document.querySelector('[data-testid="GrokDrawer"]');
      if (drawerResizeObserver && grokDrawer !== observedGrokDrawer) {
        if (observedGrokDrawer) drawerResizeObserver.unobserve(observedGrokDrawer);
        observedGrokDrawer = grokDrawer;
        if (observedGrokDrawer) drawerResizeObserver.observe(observedGrokDrawer);
      }
      if (grokDrawer) {
        var grokRect = grokDrawer.getBoundingClientRect();
        var grokAnchor = grokDrawer.querySelector('[data-testid="GrokDrawerHeader"]') || grokDrawer;
        var grokAnchorRect = grokAnchor.getBoundingClientRect();
        // Centralizar diretamente sobre o botão do Grok. Usar a posição
        // absoluta evita o deslocamento causado pela scrollbar no Chromium.
        fab.style.bottom = window.innerHeight - grokRect.top + 12 + 'px';
        fab.style.left = grokAnchorRect.left + grokAnchorRect.width / 2 - fab.offsetWidth / 2 + 'px';
        fab.style.right = 'auto';
      } else {
        fab.style.bottom = '20px';
        fab.style.left = 'auto';
        fab.style.right = '80px';
      }
    }

    var schedulePositionSync = createAnimationFrameScheduler(syncPosition);
    if (typeof ResizeObserver === 'function') drawerResizeObserver = new ResizeObserver(schedulePositionSync);

    // Sincronizar imediatamente e quando houver mudanças estruturais
    syncPosition();
    var posObserver = new MutationObserver(schedulePositionSync);
    posObserver.observe(document.body, {
      childList: true,
      subtree: true
    });

    // Também sincronizar no scroll e resize
    window.addEventListener('scroll', schedulePositionSync, {
      passive: true
    });
    window.addEventListener('resize', schedulePositionSync, {
      passive: true
    });
  }
  createFloatingButton();

