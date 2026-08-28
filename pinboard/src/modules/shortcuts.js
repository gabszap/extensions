  // ==================== KEYBOARD SHORTCUTS ====================
  function matchesShortcut(e, shortcut) {
    if (!shortcut) return false;
    var parts = shortcut.toLowerCase().split('+');
    var needsCtrl = parts.includes('ctrl');
    var needsShift = parts.includes('shift');
    var needsAlt = parts.includes('alt');
    var key = parts.filter(function (p) {
      return !['ctrl', 'shift', 'alt'].includes(p);
    })[0];
    if (needsCtrl !== e.ctrlKey) return false;
    if (needsShift !== e.shiftKey) return false;
    if (needsAlt !== e.altKey) return false;
    if (key === 'escape') return e.key === 'Escape';
    return e.key.toLowerCase() === key;
  }

  // Usar capture: true para interceptar antes do site
  document.addEventListener('keydown', function (e) {
    var _document$activeEleme, _document$activeEleme2, _document$activeEleme3;
    // Ignorar se estamos definindo um novo atalho
    if (isListeningForShortcut) return;
    var settings = getSettings();
    var shortcuts = settings.shortcuts || DEFAULT_SETTINGS.shortcuts;
    var gallery = document.getElementById('pinboard-gallery');
    var isGalleryOpen = gallery && gallery.style.display !== 'none';
    var isInputFocused = ((_document$activeEleme = document.activeElement) === null || _document$activeEleme === void 0 ? void 0 : _document$activeEleme.tagName) === 'INPUT' || ((_document$activeEleme2 = document.activeElement) === null || _document$activeEleme2 === void 0 ? void 0 : _document$activeEleme2.tagName) === 'TEXTAREA' || ((_document$activeEleme3 = document.activeElement) === null || _document$activeEleme3 === void 0 ? void 0 : _document$activeEleme3.isContentEditable);

    // Abrir/fechar galeria
    if (matchesShortcut(e, shortcuts.openGallery)) {
      e.preventDefault();
      e.stopImmediatePropagation();
      if (isGalleryOpen) {
        closePinboardGallery(gallery);
      } else {
        createGalleryModal();
      }
      return;
    }

    // Fechar modal ativo (ESC só fecha, nunca abre)
    if (matchesShortcut(e, shortcuts.closeModal)) {
      // Primeiro tenta fechar modais internos (settings, tags, etc)
      var overlays = getPinboardModalArtifacts().filter(function (element) {
        return element.id !== 'pinboard-gallery';
      });
      if (overlays.length > 0) {
        e.preventDefault();
        overlays[overlays.length - 1].remove();
        return;
      }
      // Depois fecha a galeria se estiver aberta
      if (isGalleryOpen) {
        e.preventDefault();
        closePinboardGallery(gallery);
        return;
      }
      // Se nada está aberto, não faz nada
      return;
    }

    // Atalhos que só funcionam na galeria e sem foco em input
    if (!isGalleryOpen || isInputFocused) return;

    // Abrir configurações
    if (matchesShortcut(e, shortcuts.openSettings)) {
      e.preventDefault();
      SettingsModal(updateGalleryContent);
      return;
    }
  }, true);
})();
