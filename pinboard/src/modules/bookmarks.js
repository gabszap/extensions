  function applyInPostActionButtonSize(button) {
    if (!button) return;
    button.style.width = IN_POST_ACTION_BUTTON_SIZE;
    button.style.height = IN_POST_ACTION_BUTTON_SIZE;
    button.style.minWidth = IN_POST_ACTION_BUTTON_SIZE;
    button.style.minHeight = IN_POST_ACTION_BUTTON_SIZE;
    button.style.padding = '0';
    button.style.flex = '0 0 ' + IN_POST_ACTION_BUTTON_SIZE;
    button.style.overflow = 'hidden';
    button.style.borderRadius = '9999px';
  }
  function setBookmarkButtonVisualState(button, iconContainer, postUrl, isHovered) {
    var isSaved = postUrl && isBookmarked(postUrl);
    var restingColor = isSaved ? BLUE_COLOR : GRAY_COLOR;
    if (button) {
      button.setAttribute('data-pinboard-resting-color', restingColor);
      button.style.backgroundColor = isHovered ? 'rgba(29, 155, 240, 0.1)' : 'transparent';
    }
    if (iconContainer) {
      iconContainer.style.color = isHovered ? BLUE_COLOR : restingColor;
    }
  }
  function getBookmarkById(bookmarkId) {
    if (!bookmarkId) return null;
    var bookmarks = getBookmarks();
    for (var i = 0; i < bookmarks.length; i++) {
      if (bookmarks[i].id === bookmarkId) return bookmarks[i];
    }
    return null;
  }
  function getBookmarkByPostUrl(postUrl) {
    if (!postUrl) return null;
    var normalizedPostUrl = normalizeStatusUrl(postUrl);
    var bookmarks = getBookmarks();
    for (var i = 0; i < bookmarks.length; i++) {
      if (normalizeStatusUrl(bookmarks[i].postUrl) === normalizedPostUrl) return bookmarks[i];
    }
    return null;
  }
  function getCleanUniqueTags(tags) {
    var cleanTags = [];
    if (!tags || !tags.length) return cleanTags;
    for (var i = 0; i < tags.length; i++) {
      var tag = String(tags[i] || '').trim();
      if (!tag || cleanTags.includes(tag)) continue;
      cleanTags.push(tag);
    }
    return cleanTags;
  }
  function addGlobalTagIfNeeded(tag) {
    var cleanTag = String(tag || '').trim();
    if (!cleanTag) return '';
    var tags = getTags();
    if (!tags.includes(cleanTag)) {
      tags.push(cleanTag);
      saveTags(tags);
    }
    return cleanTag;
  }
  function saveBookmarkTags(bookmarkId, tags) {
    var cleanTags = getCleanUniqueTags(tags);
    var bookmarks = getBookmarks();
    var updatedBookmark = null;
    for (var i = 0; i < bookmarks.length; i++) {
      if (bookmarks[i].id !== bookmarkId) continue;
      bookmarks[i].tags = cleanTags;
      updatedBookmark = bookmarks[i];
      break;
    }
    if (!updatedBookmark) return null;
    saveBookmarks(bookmarks);
    if (document.getElementById('pinboard-gallery')) updateGalleryContent();
    return updatedBookmark;
  }
  function setQuickTagButtonVisualState(button, postUrl, isHovered) {
    if (!button) return;
    var isSaved = postUrl && isBookmarked(postUrl);
    button.style.display = isSaved ? 'inline-flex' : 'none';
    button.style.backgroundColor = isHovered ? 'rgba(29, 155, 240, 0.1)' : 'transparent';
    var iconContainer = button.querySelector('[data-pinboard-quick-tag-icon="true"]') || button.querySelector('svg') && button.querySelector('svg').parentElement;
    if (iconContainer) iconContainer.style.color = isHovered ? BLUE_COLOR : GRAY_COLOR;
  }
  function updateQuickTagButtonsForPost(postUrl) {
    var buttons = document.querySelectorAll('button[data-pinboard-quick-tag-injected="true"]');
    buttons.forEach(function (button) {
      if (button.getAttribute('data-pinboard-post-url') !== postUrl) return;
      setQuickTagButtonVisualState(button, postUrl, false);
    });
  }
  function isPinboardModalArtifact(element) {
    if (!element) return false;
    if (element.id === 'fx-reveal-overlay') return false;
    if (element.getAttribute && element.getAttribute('data-pinboard-overlay') === 'true') return true;
    if (element.id === 'pinboard-gallery') return true;
    if (element.id === 'pinboard-stats-overlay') return true;
    if (element.id === 'pinboard-settings-overlay') return true;
    if (element.id === 'pinboard-autotag-overlay') return true;
    if (element.id === 'pinboard-telegram-routes-overlay') return true;
    if (element.id === 'pinboard-image-viewer') return true;
    if (element.id === 'pinboard-quick-tag-popover') return true;
    if (!element.id && element.style && (element.style.zIndex === '10001' || element.style.zIndex === '10002')) return true;
    return false;
  }
  function getPinboardModalArtifacts() {
    var candidates = document.querySelectorAll('[data-pinboard-overlay="true"], [style*="z-index: 10001"], [style*="z-index: 10002"], #pinboard-gallery, #pinboard-quick-tag-popover');
    var artifacts = [];
    candidates.forEach(function (element) {
      if (element.parentNode !== document.body) return;
      if (!isPinboardModalArtifact(element)) return;
      artifacts.push(element);
    });
    return artifacts;
  }
  function closePinboardModalArtifacts() {
    getPinboardModalArtifacts().forEach(function (element) {
      cleanupVideoPlayers(element);
      element.remove();
    });
  }
  function closePinboardGallery() {
    document.body.style.overflow = '';
    closePinboardModalArtifacts();
  }
  function clearPinboardPhotoRouteChecks() {
    var checkedArticles = document.querySelectorAll('article[data-pinboard-photo-route-checked]');
    checkedArticles.forEach(function (article) {
      article.removeAttribute('data-pinboard-photo-route-checked');
    });
  }
