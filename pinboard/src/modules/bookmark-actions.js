  function toggleBookmark(bookmark) {
    var bookmarks = getBookmarks();
    var index = bookmarks.findIndex(function (b) {
      return b.postUrl === bookmark.postUrl;
    });
    if (index !== -1) {
      bookmarks.splice(index, 1);
      saveBookmarks(bookmarks);
      return {
        action: 'removed',
        bookmarkId: null
      };
    } else {
      var settings = getSettings();

      // Auto-tag por regras (@username → tag)
      var handle = normalizeAutotagUsername(extractHandle(bookmark.postUrl));
      if (!bookmark.tags) bookmark.tags = [];
      getAutotagTagsForUsername(handle).forEach(function (tag) {
        if (bookmark.tags.includes(tag)) return;
        bookmark.tags.push(tag);
      });

      // Auto-tag para vídeos
      if (settings.autoTagVideos) {
        var hasVideo = bookmark.images && bookmark.images.some(function (u) {
          return (u || '').toLowerCase().includes('.mp4');
        });
        if (hasVideo && !bookmark.tags.includes('video')) {
          bookmark.tags.push('video');
          // Add 'video' to the global tags list if it doesn't exist
          var globalTags = getTags();
          if (!globalTags.includes('video')) {
            saveTags([].concat(_toConsumableArray(globalTags), ['video']));
          }
        }
      }
      bookmarks.push(bookmark);
      saveBookmarks(bookmarks);
      return {
        action: 'added',
        bookmarkId: bookmark.id
      };
    }
  }
  function isBookmarked(postUrl) {
    return getBookmarks().some(function (b) {
      return b.postUrl === postUrl;
    });
  }
  function extractHandle(postUrl) {
    var match = postUrl.match(/x\.com\/([^\/]+)\//);
    return match ? match[1] : '';
  }
