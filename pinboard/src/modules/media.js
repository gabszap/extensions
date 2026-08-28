  // ==================== TELEGRAM BACKUP ====================
  // Normaliza URLs do Twitter para máxima qualidade (4096x4096)
  function formatTwitterUrl(src) {
    if (!src) return '';
    // Limpar formatos antigos (pipe fallback)
    if (src.includes('|')) src = src.split('|')[0];
    if (src.includes('twimg.com')) {
      // Ignorar vídeos
      if (src.includes('.mp4') || src.includes('video.twimg.com')) return src;

      // Forçar resolução máxima 4k
      if (src.includes('name=')) return src.replace(/name=[^&]+/, 'name=4096x4096');
      if (src.includes('?')) return src + '&name=4096x4096';
    }
    return src;
  }
  function isSaveableMediaSource(src) {
    if (!src) return false;
    src = String(src);
    if (src.indexOf('pbs.twimg.com/media') > -1) return true;
    if (src.indexOf('video.twimg.com') > -1) return true;
    if (src.indexOf('.mp4') > -1) return true;
    if (src.indexOf('video_thumb') > -1) return true;
    if (src.indexOf('ext_tw_video_thumb') > -1) return true;
    if (src.indexOf('tweet_video_thumb') > -1) return true;
    return false;
  }
  function isWithinQuotedPost(article, element) {
    if (!article || !element) return false;
    var quotedArea = article.querySelector('[data-testid="quotedTweet"]');
    if (quotedArea && quotedArea.contains(element)) return true;
    var condensedMedia = article.querySelector('[data-testid="testCondensedMedia"]');
    if (condensedMedia && condensedMedia.contains(element)) return true;
    return false;
  }
  function getSaveableMediaElements(article) {
    var mediaElements = [];
    if (!article) return mediaElements;
    var candidates = article.querySelectorAll('div[data-testid="tweetPhoto"] img, div[data-testid="videoComponent"] video, div[data-testid="videoComponent"] img, div[data-testid="videoPlayer"] video, div[data-testid="videoPlayer"] img');
    candidates.forEach(function (element) {
      var tagName = element.tagName.toLowerCase();
      var src = tagName === 'video' ? element.poster || element.src : element.src;
      if (isWithinQuotedPost(article, element)) return;
      if (tagName === 'video') {
        mediaElements.push(element);
        return;
      }
      if (!isSaveableMediaSource(src)) return;
      mediaElements.push(element);
    });
    return mediaElements;
  }
  function getLightboxMediaElement() {
    return document.querySelector('[data-testid="swipe-to-dismiss"] img[src*="pbs.twimg.com/media"]') || document.querySelector('[role="dialog"] img[src*="pbs.twimg.com/media"]') || document.querySelector('div[aria-modal="true"] img[src*="pbs.twimg.com/media"]') || document.querySelector('[role="dialog"] video') || document.querySelector('div[aria-modal="true"] video');
  }
  function getArticleStatusUrl(article) {
    if (!article) return '';
    var quotedArea = article.querySelector('[data-testid="quotedTweet"]');
    var allTimeElements = article.querySelectorAll('time');
    for (var i = 0; i < allTimeElements.length; i++) {
      var timeEl = allTimeElements[i];
      var link = timeEl.parentElement;
      if (quotedArea && quotedArea.contains(timeEl)) continue;
      if (link && link.getAttribute('href')) return normalizeStatusUrl('https://x.com' + link.getAttribute('href'));
    }
    return '';
  }
  function getCurrentStatusUrl() {
    if (!isStatusOrMediaPath(window.location.pathname)) return '';
    return normalizeStatusUrl(window.location.href);
  }
  function hasStatusPhotoRouteLightboxMedia(article) {
    if (!article || !/\/photo\/\d+\/?$/.test(window.location.pathname || '')) return false;
    var currentStatusUrl = getCurrentStatusUrl();
    var articleStatusUrl = getArticleStatusUrl(article);
    if (currentStatusUrl && articleStatusUrl && currentStatusUrl !== articleStatusUrl) return false;
    return !!getLightboxMediaElement();
  }
  function hasSaveableMedia(article) {
    return getSaveableMediaElements(article).length > 0 || hasStatusPhotoRouteLightboxMedia(article);
  }
  function getActionMediaElements(article) {
    var mediaElements = getSaveableMediaElements(article);
    var lightboxMedia;
    if (mediaElements.length > 0) return mediaElements;
    lightboxMedia = getLightboxMediaElement();
    if (lightboxMedia) mediaElements.push(lightboxMedia);
    return mediaElements;
  }
  function normalizeStatusUrl(url) {
    if (!url) return '';
    var cleanUrl = String(url).split('?')[0].split('#')[0];
    return cleanUrl.replace(/\/photo\/\d+\/?$/, '').replace(/\/video\/\d+\/?$/, '');
  }
  function isStatusOrMediaPath(path) {
    return /^\/[a-zA-Z0-9_]{1,15}\/status\/\d+(\/(photo|video)\/\d+)?\/?$/.test(path || '');
  }
