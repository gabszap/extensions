  function formatDate(dateStr) {
    if (!dateStr) return '—';
    var d = new Date(dateStr);
    if (Number.isNaN(d.getTime())) return '—';
    var date = d.toLocaleDateString('pt-BR', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric'
    });
    var time = d.toLocaleTimeString('pt-BR', {
      hour: '2-digit',
      minute: '2-digit'
    });
    return "".concat(date, " ").concat(time);
  }
  function formatCompactNumber(value) {
    return new Intl.NumberFormat('pt-BR').format(value || 0);
  }
  function getCanonicalTagName(tag) {
    return String(tag || '').trim();
  }
  function getSortedCountEntries(counts, limit) {
    var entries = Object.keys(counts).map(function (key) {
      return {
        label: key,
        count: counts[key]
      };
    });
    entries.sort(function (a, b) {
      if (b.count !== a.count) return b.count - a.count;
      return a.label.localeCompare(b.label, 'pt-BR');
    });
    return entries.slice(0, limit);
  }
  function hasBackupUrl(urls) {
    return (urls || []).some(function (url) {
      return typeof url === 'string' && (url.startsWith('tg:') || url.startsWith('https://'));
    });
  }
  function calculateBookmarkStats(bookmarks, createdTags) {
    var userCounts = {};
    var tagCounts = {};
    var uniqueTags = {};
    var taggedBookmarks = 0;
    var bookmarksWithoutTags = 0;
    var favoriteBookmarks = 0;
    var totalMedia = 0;
    var videoBookmarks = 0;
    var backedUpBookmarks = 0;
    var totalAssignedTags = 0;
    var mostRecentTimestamp = null;
    (createdTags || []).forEach(function (tag) {
      var cleanTag = getCanonicalTagName(tag);
      if (cleanTag) uniqueTags[cleanTag] = true;
    });
    bookmarks.forEach(function (bookmark) {
      var handle = extractHandle(bookmark.postUrl || '');
      var userLabel = handle ? '@' + handle : '@desconhecido';
      var bookmarkTags = (bookmark.tags || []).map(getCanonicalTagName).filter(Boolean);
      var bookmarkImages = bookmark.images || [];
      userCounts[userLabel] = (userCounts[userLabel] || 0) + 1;
      totalMedia += bookmarkImages.length;
      if (bookmark.isFavorite) favoriteBookmarks++;
      if (bookmarkImages.some(function (url) {
        return String(url || '').toLowerCase().includes('.mp4');
      })) videoBookmarks++;
      if (hasBackupUrl(bookmark.telegramUrls) || hasBackupUrl([bookmark.mergedImageUrl])) backedUpBookmarks++;
      if (bookmark.timestamp && (!mostRecentTimestamp || new Date(bookmark.timestamp) > new Date(mostRecentTimestamp))) {
        mostRecentTimestamp = bookmark.timestamp;
      }
      if (bookmarkTags.length === 0) {
        bookmarksWithoutTags++;
        return;
      }
      taggedBookmarks++;
      totalAssignedTags += bookmarkTags.length;
      bookmarkTags.forEach(function (tag) {
        uniqueTags[tag] = true;
        tagCounts[tag] = (tagCounts[tag] || 0) + 1;
      });
    });
    return {
      totalBookmarks: bookmarks.length,
      favoriteBookmarks: favoriteBookmarks,
      taggedBookmarks: taggedBookmarks,
      bookmarksWithoutTags: bookmarksWithoutTags,
      totalTagsCreated: Object.keys(uniqueTags).length,
      totalMedia: totalMedia,
      videoBookmarks: videoBookmarks,
      backedUpBookmarks: backedUpBookmarks,
      averageTagsPerBookmark: bookmarks.length ? totalAssignedTags / bookmarks.length : 0,
      mostRecentTimestamp: mostRecentTimestamp,
      topUsers: getSortedCountEntries(userCounts, 10),
      topTags: getSortedCountEntries(tagCounts, 10)
    };
  }
  function createStatsMetric(label, value, note) {
    var card = document.createElement('div');
    card.style = 'background: linear-gradient(145deg, rgba(29,155,240,0.16), rgba(15,23,42,0.88)); border: 1px solid rgba(29,155,240,0.28); border-radius: 18px; padding: 14px; min-height: 76px; display: flex; flex-direction: column; justify-content: space-between; box-shadow: 0 14px 30px rgba(0,0,0,0.25);';
    var labelEl = document.createElement('span');
    labelEl.innerText = label;
    labelEl.style = 'color: #8b98a5; font-size: 11px; font-weight: 700; text-transform: uppercase; letter-spacing: 0.08em;';
    var valueEl = document.createElement('strong');
    valueEl.innerText = value;
    valueEl.style = 'color: #f8fafc; font-size: 24px; line-height: 1.1; margin-top: 8px;';
    card.appendChild(labelEl);
    card.appendChild(valueEl);
    if (note) {
      var noteEl = document.createElement('span');
      noteEl.innerText = note;
      noteEl.style = 'color: #657786; font-size: 11px; margin-top: 6px;';
      card.appendChild(noteEl);
    }
    return card;
  }
  function createStatsList(title, entries, emptyLabel) {
    var section = document.createElement('div');
    section.style = 'background: rgba(10,12,16,0.82); border: 1px solid #263241; border-radius: 18px; padding: 16px; min-width: 0;';
    var heading = document.createElement('h3');
    heading.innerText = title;
    heading.style = 'margin: 0 0 12px 0; color: #e7e9ea; font-size: 15px; letter-spacing: 0.02em;';
    section.appendChild(heading);
    if (!entries.length) {
      var empty = document.createElement('p');
      empty.innerText = emptyLabel;
      empty.style = 'margin: 0; color: #657786; font-size: 13px;';
      section.appendChild(empty);
      return section;
    }
    entries.forEach(function (entry, index) {
      var row = document.createElement('div');
      row.style = 'display: grid; grid-template-columns: 28px minmax(0, 1fr) auto; align-items: center; gap: 10px; padding: 9px 0; border-top: ' + (index === 0 ? 'none' : '1px solid rgba(255,255,255,0.06)') + ';';
      var rank = document.createElement('span');
      rank.innerText = '#' + (index + 1);
      rank.style = 'color: #1d9bf0; font-weight: 800; font-size: 12px;';
      var label = document.createElement('span');
      label.innerText = entry.label;
      label.title = entry.label;
      label.style = 'color: #f1f5f9; font-size: 13px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap;';
      var count = document.createElement('span');
      count.innerText = formatCompactNumber(entry.count);
      count.style = 'background: rgba(29,155,240,0.14); color: #7dd3fc; border: 1px solid rgba(29,155,240,0.26); padding: 3px 9px; border-radius: 999px; font-size: 12px; font-weight: 700;';
      row.appendChild(rank);
      row.appendChild(label);
      row.appendChild(count);
      section.appendChild(row);
    });
    return section;
  }
  function showStatisticsModal() {
    var existing = document.getElementById('pinboard-stats-overlay');
    if (existing) existing.remove();
    var bookmarks = getBookmarks();
    var stats = calculateBookmarkStats(bookmarks, getTags());
    var overlay = document.createElement('div');
    overlay.id = 'pinboard-stats-overlay';
    overlay.setAttribute('data-pinboard-overlay', 'true');
    overlay.style = "position: fixed; inset: 0; z-index: 10002; background: rgba(0,0,0,0.72); backdrop-filter: blur(8px); display: flex; align-items: center; justify-content: center; padding: 18px; font-family: ".concat(LOCAL_FONT_STACK, ";");
    var modal = document.createElement('div');
    modal.style = 'width: min(920px, calc(100vw - 36px)); max-height: calc(100vh - 48px); overflow-y: auto; border-radius: 26px; border: 1px solid #263241; background: radial-gradient(circle at top left, rgba(29,155,240,0.22), transparent 34%), linear-gradient(160deg, #111827 0%, #05070a 78%); color: white; box-shadow: 0 26px 80px rgba(0,0,0,0.72); animation: statsSlideUp 0.24s ease;';
    var header = document.createElement('div');
    header.style = 'display: flex; justify-content: space-between; align-items: flex-start; gap: 16px; padding: 22px 22px 12px 22px;';
    var titleBlock = document.createElement('div');
    var eyebrow = document.createElement('div');
    eyebrow.innerText = 'PAINEL DO PINBOARD';
    eyebrow.style = 'color: #7dd3fc; font-size: 11px; font-weight: 800; letter-spacing: 0.16em; margin-bottom: 8px;';
    var title = document.createElement('h2');
    title.innerText = 'Estatísticas';
    title.style = 'margin: 0; color: #f8fafc; font-size: 28px; letter-spacing: -0.03em;';
    var subtitle = document.createElement('p');
    subtitle.innerText = 'Resumo local calculado a partir dos seus favoritos e tags salvos.';
    subtitle.style = 'margin: 8px 0 0 0; color: #8b98a5; font-size: 13px;';
    titleBlock.appendChild(eyebrow);
    titleBlock.appendChild(title);
    titleBlock.appendChild(subtitle);
    var closeBtn = document.createElement('button');
    closeBtn.innerHTML = ICON_X;
    closeBtn.style = 'background: rgba(255,255,255,0.06); border: 1px solid #334155; color: #cbd5e1; border-radius: 14px; padding: 10px; cursor: pointer; display: flex; align-items: center; justify-content: center; transition: all 0.2s;';
    closeBtn.title = 'Fechar estatísticas';
    closeBtn.onmouseenter = function () {
      closeBtn.style.color = '#ef4444';
      closeBtn.style.borderColor = '#ef4444';
    };
    closeBtn.onmouseleave = function () {
      closeBtn.style.color = '#cbd5e1';
      closeBtn.style.borderColor = '#334155';
    };
    closeBtn.onclick = function () {
      return overlay.remove();
    };
    header.appendChild(titleBlock);
    header.appendChild(closeBtn);
    modal.appendChild(header);
    var content = document.createElement('div');
    content.style = 'padding: 12px 22px 22px 22px;';
    if (stats.totalBookmarks === 0) {
      var empty = document.createElement('div');
      empty.style = 'border: 1px dashed rgba(125,211,252,0.42); border-radius: 20px; padding: 28px; text-align: center; background: rgba(15,23,42,0.62);';
      empty.innerHTML = '<strong style="display:block; color:#f8fafc; font-size:18px; margin-bottom:8px;">Ainda não há favoritos salvos.</strong><span style="color:#8b98a5; font-size:13px;">Salve alguns posts para ver perfis mais salvos, tags mais usadas e atividade recente aqui.</span>';
      content.appendChild(empty);
      modal.appendChild(content);
      overlay.appendChild(modal);
      overlay.onclick = function (e) {
        if (e.target === overlay) overlay.remove();
      };
      document.body.appendChild(overlay);
      return;
    }
    var topUser = stats.topUsers[0];
    var topTag = stats.topTags[0];
    var metrics = document.createElement('div');
    metrics.style = 'display: grid; grid-template-columns: repeat(auto-fit, minmax(150px, 1fr)); gap: 12px; margin-bottom: 14px;';
    metrics.appendChild(createStatsMetric('Bookmarks salvos', formatCompactNumber(stats.totalBookmarks), formatCompactNumber(stats.favoriteBookmarks) + ' marcados como favoritos'));
    metrics.appendChild(createStatsMetric('Perfil mais salvo', topUser ? topUser.label : '—', topUser ? formatCompactNumber(topUser.count) + ' bookmarks' : 'sem dados'));
    metrics.appendChild(createStatsMetric('Tag mais usada', topTag ? topTag.label : '—', topTag ? formatCompactNumber(topTag.count) + ' usos' : 'sem tags usadas'));
    metrics.appendChild(createStatsMetric('Tags criadas', formatCompactNumber(stats.totalTagsCreated), 'únicas/registradas'));
    content.appendChild(metrics);
    var secondary = document.createElement('div');
    secondary.style = 'display: grid; grid-template-columns: repeat(auto-fit, minmax(138px, 1fr)); gap: 10px; margin-bottom: 16px;';
    secondary.appendChild(createStatsMetric('Favoritos', formatCompactNumber(stats.favoriteBookmarks), formatCompactNumber(stats.totalBookmarks) + ' total salvo'));
    secondary.appendChild(createStatsMetric('Média tags/fav', stats.averageTagsPerBookmark.toFixed(1).replace('.', ','), 'por bookmark'));
    secondary.appendChild(createStatsMetric('Mídias individuais', formatCompactNumber(stats.totalMedia), formatCompactNumber(stats.videoBookmarks) + ' com vídeo'));
    secondary.appendChild(createStatsMetric('Com backup', formatCompactNumber(stats.backedUpBookmarks), 'Telegram/links salvos'));
    secondary.appendChild(createStatsMetric('Mais recente', formatDate(stats.mostRecentTimestamp), 'último salvo'));
    content.appendChild(secondary);
    var lists = document.createElement('div');
    lists.style = 'display: grid; grid-template-columns: repeat(auto-fit, minmax(260px, 1fr)); gap: 14px;';
    lists.appendChild(createStatsList('Perfis mais salvos (top 10)', stats.topUsers, 'Nenhum perfil salvo ainda.'));
    lists.appendChild(createStatsList('Tags mais usadas (top 10)', stats.topTags, 'Nenhuma tag aplicada ainda.'));
    content.appendChild(lists);
    modal.appendChild(content);
    overlay.appendChild(modal);
    overlay.onclick = function (e) {
      if (e.target === overlay) overlay.remove();
    };
    if (!document.getElementById('pinboard-stats-style')) {
      var style = document.createElement('style');
      style.id = 'pinboard-stats-style';
      style.textContent = '@keyframes statsSlideUp { from { opacity: 0; transform: translateY(18px) scale(0.98); } to { opacity: 1; transform: translateY(0) scale(1); } }';
      document.head.appendChild(style);
    }
    document.body.appendChild(overlay);
  }
