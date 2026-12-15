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
  function isVideoPlaybackUrl(src) {
    return /^https?:\/\//i.test(src || '') && /\.(mp4|webm|mov)(?:[?#]|$)/i.test(src);
  }
  function getBookmarkMedia(elements) {
    var needsVideoLookup = false;
    var images = Array.from(elements).map(function (element) {
      if (element.tagName.toLowerCase() === 'video') {
        var source = element.querySelector('source[src]');
        var url = [element.currentSrc, element.src, source && source.src].find(isVideoPlaybackUrl);
        if (!url) needsVideoLookup = true;
        return url;
      }
      if (/video_thumb/i.test(element.src)) {
        needsVideoLookup = true;
        return '';
      }
      return formatTwitterUrl(element.src);
    }).filter(Boolean);
    return { images: images, needsVideoLookup: needsVideoLookup };
  }
  function requestBookmarkMediaJson(url) {
    return new Promise(function (resolve) {
      var unavailable = function () { resolve(null); };
      try {
        GM_xmlhttpRequest({
          method: 'GET',
          url: url,
          timeout: 8000,
          onload: function (response) {
            if (response.status < 200 || response.status >= 300) return unavailable();
            try {
              resolve(JSON.parse(response.responseText));
            } catch {
              unavailable();
            }
          },
          onerror: unavailable,
          onabort: unavailable,
          ontimeout: unavailable
        });
      } catch {
        unavailable();
      }
    });
  }
  function pickBestPlayableVideoFormat(formats) {
    if (!Array.isArray(formats) || formats.length === 0) return null;
    var playable = formats.filter(function (format) {
      return format && isVideoPlaybackUrl(format.url);
    });
    if (!playable.length) return null;
    var preferred = playable.filter(function (format) {
      var url = String(format.url || '').toLowerCase();
      var isMp4 = format.container === 'mp4' || /\.mp4(?:[?#]|$)/i.test(url);
      var isHevc = String(format.codec || '').toLowerCase() === 'hevc' || url.indexOf('hevc') !== -1;
      return isMp4 && !isHevc;
    });
    var pool = preferred.length ? preferred : playable;
    var best = pool[0];
    var bestBitrate = Number(best.bitrate || best.bit_rate) || 0;
    for (var i = 1; i < pool.length; i++) {
      var bitrate = Number(pool[i].bitrate || pool[i].bit_rate) || 0;
      if (bitrate > bestBitrate) {
        best = pool[i];
        bestBitrate = bitrate;
      }
    }
    return best;
  }
  async function resolveBookmarkVideo(postUrl) {
    var path = new URL(postUrl).pathname;
    var vx = await requestBookmarkMediaJson('https://api.vxtwitter.com' + path);
    var vxMedia = (vx && Array.isArray(vx.media_extended) ? vx.media_extended : []).map(function (item) {
      return item && item.url;
    }).filter(function (url) {
      return url && !/video_thumb/i.test(url);
    });
    if (vxMedia.some(isVideoPlaybackUrl)) return vxMedia;

    var fx = await requestBookmarkMediaJson('https://api.fxtwitter.com' + path);
    var media = fx && fx.tweet && fx.tweet.media;
    var items = media && (media.all || [].concat(media.photos || [], media.videos || []));
    var fxMedia = (Array.isArray(items) ? items : []).map(function (item) {
      if (!item) return '';
      var playable = pickBestPlayableVideoFormat(item.formats);
      if (playable) return playable.url;
      if (isVideoPlaybackUrl(item.url)) return item.url;
      return item.type === 'photo' ? item.url : '';
    }).filter(Boolean);
    return fxMedia.some(isVideoPlaybackUrl) ? fxMedia : [];
  }
  function isWithinQuotedPost(article, element) {
    if (!article || !element) return false;
    var quotedArea = article.querySelector('[data-testid="quotedTweet"]');
    if (quotedArea && quotedArea.contains(element)) return true;
    var condensedMedia = article.querySelector('[data-testid="testCondensedMedia"]');
    if (condensedMedia && condensedMedia.contains(element)) return true;
    var linkedCard = element.closest('[role="link"]');
    if (linkedCard && article.contains(linkedCard) && linkedCard.querySelector('time, a[href*="/status/"]')) return true;
    return false;
  }
  function getSaveableMediaElements(article) {
    var mediaElements = [];
    if (!article) return mediaElements;
    var candidates = article.querySelectorAll(
      '[data-testid="tweetPhoto"] img, [data-testid="videoComponent"] video, [data-testid="videoComponent"] img, ' +
      '[data-testid="videoPlayer"] video, [data-testid="videoPlayer"] img, ' +
      'img[src*="pbs.twimg.com/media/"], img[src*="pbs.twimg.com/"][src*="video_thumb"], ' +
      'video[poster*="pbs.twimg.com/"], video[src*="video.twimg.com"], video:has(source[src*="video.twimg.com"])'
    );
    candidates.forEach(function (element) {
      var tagName = element.tagName.toLowerCase();
      var src = tagName === 'video' ? element.poster || element.src : element.src;
      if (element.closest('article') !== article || isWithinQuotedPost(article, element)) return;
      if (element.parentElement.querySelector('a[href*="/i/age_verification/start?"]')) return;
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
  function getArticleStatusLink(article) {
    if (!article) return null;
    var links = article.querySelectorAll('a[href*="/status/"]');
    var permalink = null;
    for (var i = 0; i < links.length; i++) {
      var link = links[i];
      if (link.closest('article') !== article || isWithinQuotedPost(article, link)) continue;
      if (!isStatusOrMediaPath(link.pathname)) continue;
      if (link.querySelector('time')) return link;
      if (!permalink) permalink = link;
    }
    return permalink;
  }
  function getArticleStatusUrl(article) {
    var link = getArticleStatusLink(article);
    return link ? normalizeStatusUrl(link.href) : '';
  }
  function getStatusPublishedAt(postUrl) {
    var match = /\/status\/(\d{15,20})(?=[/?#]|$)/.exec(postUrl || '');
    if (!match) return null;
    var snowflake = BigInt(match[1]);
    if (snowflake > 9223372036854775807n) return null;
    var date = new Date(Number(snowflake >> 22n) + 1288834974657);
    return date.toISOString();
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
