  function updateGalleryContent() {
    var container = document.getElementById('pinboard-container');
    var tagFiltersEl = document.getElementById('pinboard-tag-filters');
    var counterEl = document.getElementById('pinboard-counter');
    var titleEl = document.getElementById('pinboard-title');
    if (!container) return;

    // Atualizar título da galeria
    if (titleEl && !document.getElementById('pinboard-title-input')) {
      titleEl.innerText = getGalleryTitleText();
    }

    // Galeria fixa em grid; o antigo modo lista foi removido da UI.
    container.style.gridTemplateColumns = 'repeat(auto-fill, minmax(280px, 1fr))';
    container.style.maxWidth = '1200px';

    // Render tag filter chips
    if (tagFiltersEl) {
      var allTags = getTags();
      tagFiltersEl.innerHTML = '';

      // Chip "Todos"
      var allChip = document.createElement('button');
      allChip.innerText = 'Todos';
      allChip.style = "\n                padding: 6px 16px; border-radius: 20px; border: none; cursor: pointer;\n                background: ".concat(currentFilter.tags.length === 0 ? '#1d9bf0' : '#222', ";\n                color: ").concat(currentFilter.tags.length === 0 ? 'white' : '#888', ";\n            ");
      allChip.onclick = function () {
        currentFilter.tags = [];
        currentPage = 1;
        updateGalleryContent();
      };
      tagFiltersEl.appendChild(allChip);
      allTags.forEach(function (tag) {
        var isActive = currentFilter.tags.includes(tag);
        var chip = document.createElement('button');
        chip.innerText = tag;
        chip.style = "\n                    padding: 6px 16px; border-radius: 20px; border: none; cursor: pointer;\n                    background: ".concat(isActive ? '#1d9bf0' : '#222', ";\n                    color: ").concat(isActive ? 'white' : '#888', ";\n                ");
        chip.onclick = function () {
          if (isActive) {
            currentFilter.tags = currentFilter.tags.filter(function (t) {
              return t !== tag;
            });
          } else {
            currentFilter.tags.push(tag);
          }
          currentPage = 1;
          updateGalleryContent();
        };
        tagFiltersEl.appendChild(chip);
      });
    }

    // Filter bookmarks
    var bookmarks = getBookmarks();

    // Filtrar por tags (bookmark deve ter pelo menos UMA das tags selecionadas - union)
    if (currentFilter.tags.length > 0) {
      bookmarks = bookmarks.filter(function (b) {
        var bTags = b.tags || [];
        return currentFilter.tags.some(function (tag) {
          return bTags.includes(tag);
        });
      });
    }
    // Filtrar por busca (handle)
    if (currentFilter.search) {
      var search = currentFilter.search.toLowerCase().replace('@', '');
      bookmarks = bookmarks.filter(function (b) {
        return extractHandle(b.postUrl).toLowerCase().includes(search);
      });
    }

    // Ordenar
    switch (currentFilter.sort) {
      case 'oldest_added':
        bookmarks.sort(function (a, b) {
          return new Date(a.timestamp) - new Date(b.timestamp);
        });
        break;
      case 'newest_post':
        bookmarks.sort(function (a, b) {
          return new Date(b.postDate || getStatusPublishedAt(b.postUrl) || 0) - new Date(a.postDate || getStatusPublishedAt(a.postUrl) || 0);
        });
        break;
      case 'oldest_post':
        bookmarks.sort(function (a, b) {
          return new Date(a.postDate || getStatusPublishedAt(a.postUrl) || 0) - new Date(b.postDate || getStatusPublishedAt(b.postUrl) || 0);
        });
        break;
      case 'favorites_first':
        bookmarks.sort(function (a, b) {
          var favDiff = (b.isFavorite ? 1 : 0) - (a.isFavorite ? 1 : 0);
          if (favDiff !== 0) return favDiff;
          return new Date(b.timestamp) - new Date(a.timestamp);
        });
        break;
      case 'most_images':
        bookmarks.sort(function (a, b) {
          var _b$images, _a$images;
          var diff = (((_b$images = b.images) === null || _b$images === void 0 ? void 0 : _b$images.length) || 0) - (((_a$images = a.images) === null || _a$images === void 0 ? void 0 : _a$images.length) || 0);
          if (diff !== 0) return diff;
          // Desempate por data de adição (mais recente primeiro)
          return new Date(b.timestamp) - new Date(a.timestamp);
        });
        break;
      case 'newest_added':
      default:
        bookmarks.sort(function (a, b) {
          return new Date(b.timestamp) - new Date(a.timestamp);
        });
    }
    filteredCount = bookmarks.length;
    cleanupVideoPlayers(container);
    container.innerHTML = filteredCount === 0 ? '<p style="text-align:center; width: 100%; font-size: 18px; color: #888;">Nenhum bookmark encontrado.</p>' : '';

    // Atualizar contador
    if (counterEl) counterEl.innerText = filteredCount;
    var visibleBookmarks = bookmarks.slice(0, currentPage * ITEMS_PER_PAGE);
    visibleBookmarks.forEach(function (b) {
      var item = document.createElement('div');

      // Modo Grid (original)
      var settings = getSettings();
      var gridHeight = settings.gridPhotoHeight;
      item.style = 'background: #15181c; border-radius: 16px; overflow: hidden; position: relative; border: 1px solid #333; transition: transform 0.2s;';
      item.onmouseover = function () {
        item.style.transform = 'scale(1.02)';
      };
      item.onmouseout = function () {
        item.style.transform = 'scale(1)';
      };
      var imgContainer = document.createElement('div');
      var hasMerged = !!b.mergedImageUrl;
      var numImgs = hasMerged ? 1 : b.images ? b.images.length : 1;
      var originalNumImgs = b.images ? b.images.length : 0;
      var hasVideoMedia = !!(b.images && b.images.some(isVideoPlaybackUrl));
      imgContainer.style = "display: grid; grid-template-columns: ".concat(numImgs > 1 ? '1fr 1fr' : '1fr', "; gap: 2px; background: #000; cursor: pointer; height: ").concat(gridHeight, "px; position: relative;");
      imgContainer.title = numImgs > 1 ? 'Clique para ver todas as imagens' : 'Clique para abrir imagem';
      imgContainer.onclick = function (event) {
        if (event.target && event.target.tagName && event.target.tagName.toLowerCase() === 'video') return;
        if (numImgs > 1 || hasMerged) {
          showDetails(b);
        } else {
          var currentImg = imgContainer.querySelector('img, video');
          if (currentImg && currentImg.tagName.toLowerCase() === 'video') return;
          showImageViewer(b, 0, [currentImg ? currentImg.src : '']);
        }
      };
      var displayImages = hasMerged ? [b.mergedImageUrl] : b.images ? b.images.slice(0, 4) : [];
      var backupCount = 0;
      var fallbackCount = 0;
      for (var i = 0; i < originalNumImgs; i++) {
        var _b$telegramUrls;
        var tgRef = (_b$telegramUrls = b.telegramUrls) === null || _b$telegramUrls === void 0 ? void 0 : _b$telegramUrls[i];
        if (tgRef && (tgRef.startsWith('tg:') || tgRef.startsWith('https://'))) {
          backupCount++;
        } else {
          fallbackCount++;
        }
      }
      displayImages.forEach(function (src, idx) {
        var isVideo = isVideoPlaybackUrl(src);
        var img = document.createElement(isVideo && !hasMerged ? 'video' : 'img');
        if (isVideo && !hasMerged) {
          img.controls = false;
          img.muted = true;
          img.loop = true;
          img.autoplay = settings.autoplayVideos !== false;
          img.preload = 'metadata';
          img.setAttribute('playsinline', '');
        } else {
          img.loading = 'lazy';
        }
        var imgData = hasMerged ? {
          url: b.mergedImageUrl,
          hasTelegramBackup: true
        } : getImageUrl(b, idx);
        if (hasMerged && b.mergedImageUrl.startsWith('tg:')) {
          img.src = '';
          getTelegramFileUrl(b.mergedImageUrl.slice(3)).then(function (u) {
            var _b$images2;
            if (u) img.src = u;else img.src = getImageUrl(b, 0).url || ((_b$images2 = b.images) === null || _b$images2 === void 0 ? void 0 : _b$images2[0]) || '';
          }).catch(function () {
            var _b$images3;
            img.src = getImageUrl(b, 0).url || ((_b$images3 = b.images) === null || _b$images3 === void 0 ? void 0 : _b$images3[0]) || '';
          });
        } else {
          img.src = imgData.url;
        }
        var itemHeight = "".concat(gridHeight, "px");
        if (numImgs > 1) {
          itemHeight = numImgs === 2 ? "".concat(gridHeight, "px") : "".concat(Math.floor(gridHeight / 2) - 1, "px");
        }
        img.style = "width: 100%; height: ".concat(itemHeight, "; object-fit: cover; display: block; pointer-events: ").concat(isVideo && !hasMerged ? 'auto' : 'none', ";");
        // Fallback chain: 4096x4096 → large → Telegram
        img.onerror = function () {
          var _b$telegramUrls2;
          img.dataset.failedAttempts = img.dataset.failedAttempts || '';
          if (img.dataset.failedAttempts.includes(img.src)) {
            img.onerror = null;
            return;
          }
          img.dataset.failedAttempts += img.src + '|';
          if (hasMerged) {
            var _b$images4;
            var fallbackThumb = getImageUrl(b, 0).url || ((_b$images4 = b.images) === null || _b$images4 === void 0 ? void 0 : _b$images4[0]);
            if (fallbackThumb && img.src !== fallbackThumb) {
              img.src = fallbackThumb;
              item.style.border = '1px solid #f59e0b';
              return;
            }
          }
          var telegramUrl = (_b$telegramUrls2 = b.telegramUrls) === null || _b$telegramUrls2 === void 0 ? void 0 : _b$telegramUrls2[idx];
          var failedUrl = img.src;
          var debugMode = getSettings().debugMode;

          // Se estava usando 4096x4096 e falhou, tentar large
          if (img.src.includes('name=4096x4096')) {
            if (debugMode) {
              console.log('[pinboard] Grid: 4k failed, trying large | URL:', failedUrl);
            } else {
              console.log('[pinboard] Grid: 4k failed, trying large');
            }
            img.src = img.src.replace('name=4096x4096', 'name=large');
            return;
          }

          // Se large falhou: resolver Telegram backup async
          if (telegramUrl && !img.dataset.telegramFallbackShown) {
            img.dataset.telegramFallbackShown = '1';
            img.onerror = null;
            var showWarningBadge = function showWarningBadge() {
              if (!imgContainer.querySelector('.fallback-badge')) {
                var fallbackBadge = document.createElement('div');
                fallbackBadge.className = 'fallback-badge main-badge';
                fallbackBadge.innerHTML = '⚠️';
                fallbackBadge.title = 'Twitter indisponível (usando backup)';
                var badgeCount = imgContainer.querySelectorAll('.main-badge, .merge-badge, .video-badge, .favorite-badge').length;
                var rightOffset = 10 + badgeCount * 30;
                fallbackBadge.style = "position: absolute; top: 10px; right: ".concat(rightOffset, "px; background: rgba(245,158,11,0.95); color: white; padding: 4px 6px; border-radius: 6px; font-size: 12px; z-index: 7;");
                imgContainer.appendChild(fallbackBadge);
              }
            };
            var handleFailedBackup = function handleFailedBackup() {
              img.src = '';
              item.style.border = '1px solid #f59e0b';
              showWarningBadge();
            };
            if (telegramUrl.startsWith('tg:')) {
              var fileId = telegramUrl.slice(3);
              getTelegramFileUrl(fileId).then(function (url) {
                if (url) {
                  img.src = url;
                  showWarningBadge(); // Mostra warning que fallback visual engatilhou
                } else {
                  handleFailedBackup();
                }
              }).catch(function () {
                return handleFailedBackup();
              });
            } else if (telegramUrl.startsWith('https://')) {
              img.src = telegramUrl;
              showWarningBadge();
            } else {
              handleFailedBackup();
            }
          }
        };
        if (isVideo && !hasMerged) {
          imgContainer.appendChild(createGalleryVideoPlayer(img, itemHeight));
        } else {
          imgContainer.appendChild(img);
        }
      });

      // Indicador de status do backup
      if (!settings.hideOverlays) {
        var nextTopRightBadgeOffset = function nextTopRightBadgeOffset() {
          var badgeCount = imgContainer.querySelectorAll('.main-badge, .merge-badge, .video-badge, .favorite-badge').length;
          return 10 + badgeCount * 30;
        };
        var backupBadge = document.createElement('div');
        backupBadge.className = 'main-badge';
        if (hasMerged) {
          // Mescla salva conta como backup principal
          backupBadge.innerHTML = ICON_TELEGRAM_BADGE;
          backupBadge.title = 'Mescla salva no Telegram';
          var rightOffset = nextTopRightBadgeOffset();
          backupBadge.style = "position: absolute; top: 10px; right: ".concat(rightOffset, "px; background: #2196f3; color: white; padding: 6px; border-radius: 8px; display: flex; align-items: center; justify-content: center; z-index: 6; cursor: help;");
          imgContainer.appendChild(backupBadge);
        } else if (backupCount > 0 && fallbackCount === 0) {
          // Todo backup OK (Telegram)
          backupBadge.innerHTML = ICON_TELEGRAM_BADGE;
          backupBadge.title = 'Imagens salvas no Telegram';
          var _rightOffset = nextTopRightBadgeOffset();
          backupBadge.style = "position: absolute; top: 10px; right: ".concat(_rightOffset, "px; background: #2196f3; color: white; padding: 6px; border-radius: 8px; display: flex; align-items: center; justify-content: center; z-index: 6; cursor: help;");
          imgContainer.appendChild(backupBadge);
        } else if (fallbackCount > 0 && backupCount > 0) {
          // Mix de backup e fallback
          backupBadge.innerHTML = "".concat(ICON_CLOUD_OFF, " <span style=\"margin-left: 4px;\">").concat(backupCount, "/").concat(originalNumImgs, "</span>");
          backupBadge.title = "".concat(backupCount, " de ").concat(originalNumImgs, " imagens no Telegram");
          var _rightOffset2 = nextTopRightBadgeOffset();
          backupBadge.style = "position: absolute; top: 10px; right: ".concat(_rightOffset2, "px; background: rgba(245,158,11,0.95); color: white; padding: 6px 8px; border-radius: 8px; font-size: 10px; display: flex; align-items: center; z-index: 6; cursor: help;");
          imgContainer.appendChild(backupBadge);
        } else if (fallbackCount > 0) {
          // Sem backup (Twitter)
          backupBadge.innerHTML = ICON_TWITTER;
          backupBadge.title = 'Usando imagens do Twitter (sem backup)';
          var _rightOffset3 = nextTopRightBadgeOffset();
          backupBadge.style = "position: absolute; top: 10px; right: ".concat(_rightOffset3, "px; background: rgba(113,118,123,0.95); color: white; padding: 6px; border-radius: 8px; font-size: 10px; display: flex; align-items: center; justify-content: center; z-index: 6; cursor: help;");
          imgContainer.appendChild(backupBadge);
        }
        if (hasMerged) {
          var mergeBadge = document.createElement('div');
          mergeBadge.className = 'merge-badge';
          mergeBadge.innerHTML = ICON_MERGE;
          mergeBadge.title = 'Imagem mesclada salva';
          mergeBadge.style = 'position: absolute; top: 10px; right: 10px; background: rgba(245,158,11,0.95); color: white; padding: 6px; border-radius: 8px; display: flex; align-items: center; justify-content: center; z-index: 7; cursor: help;';
          mergeBadge.style.right = "".concat(nextTopRightBadgeOffset(), "px");
          imgContainer.appendChild(mergeBadge);
        }
        if (hasVideoMedia) {
          var videoBadge = document.createElement('div');
          videoBadge.className = 'video-badge';
          videoBadge.innerHTML = ICON_VIDEO;
          videoBadge.title = 'Contém vídeo';
          videoBadge.style = 'position: absolute; top: 10px; right: 10px; background: rgba(239,68,68,0.95); color: white; padding: 6px; border-radius: 8px; display: flex; align-items: center; justify-content: center; z-index: 7; cursor: help;';
          videoBadge.style.right = "".concat(nextTopRightBadgeOffset(), "px");
          imgContainer.appendChild(videoBadge);
        }
        if (b.isFavorite) {
          var favoriteBadge = document.createElement('div');
          favoriteBadge.className = 'favorite-badge';
          favoriteBadge.innerHTML = ICON_STAR;
          favoriteBadge.title = 'Favorito';
          favoriteBadge.style = 'position: absolute; top: 10px; right: 10px; background: rgba(245,158,11,0.95); color: #fff4bf; padding: 6px; border-radius: 8px; display: flex; align-items: center; justify-content: center; z-index: 8; cursor: help;';
          favoriteBadge.style.right = "".concat(nextTopRightBadgeOffset(), "px");
          var starSvg = favoriteBadge.querySelector('svg');
          if (starSvg) {
            starSvg.setAttribute('width', '14');
            starSvg.setAttribute('height', '14');
          }
          imgContainer.appendChild(favoriteBadge);
        }
      }

      // Tags do bookmark - posicionadas na parte inferior do imgContainer
      if (!settings.hideOverlays && b.tags && b.tags.length > 0) {
        var tagBadges = document.createElement('div');
        tagBadges.setAttribute('data-pinboard-tag-badges', 'true');
        tagBadges.style = 'position: absolute; bottom: 10px; left: 10px; display: flex; flex-wrap: wrap; gap: 5px; max-width: calc(100% - 20px); z-index: 5; transition: bottom 0.16s ease;';
        b.tags.forEach(function (tag) {
          var badge = document.createElement('span');
          badge.innerText = tag;
          badge.style = 'background: rgba(29,155,240,0.7); color: white; padding: 3px 8px; border-radius: 10px; font-size: 11px; text-align: center; display: inline-flex; align-items: center; justify-content: center;';
          tagBadges.appendChild(badge);
        });
        imgContainer.appendChild(tagBadges);
      }

      // User info bar (Nome + @ com avatar) - posicionado no topo da imagem
      if (!settings.hideOverlays && settings.showUserLabel) {
        var userBar = document.createElement('div');
        userBar.style = 'position: absolute; top: 10px; left: 10px; display: flex; align-items: center; gap: 8px; background: rgba(0,0,0,0.7); padding: 5px 10px; border-radius: 20px; max-width: calc(100% - 110px); z-index: 5;';
        if (b.userAvatar) {
          var avatar = document.createElement('img');
          avatar.src = b.userAvatar;
          avatar.style = 'width: 24px; height: 24px; border-radius: 50%; object-fit: cover;';
          userBar.appendChild(avatar);
        }
        var userText = document.createElement('span');
        var displayName = b.userName || '';
        var handle = extractHandle(b.postUrl);
        userText.innerText = displayName ? "".concat(displayName, " (@").concat(handle, ")") : "@".concat(handle);
        userText.style = 'color: white; font-size: 12px; font-weight: 500; overflow: hidden; text-overflow: ellipsis; white-space: nowrap;';
        userBar.appendChild(userText);
        imgContainer.appendChild(userBar);
      }
      var actions = document.createElement('div');
      actions.style = 'padding: 12px 15px; display: flex; justify-content: space-between; align-items: center; background: #15181c; gap: 8px;';
      var infoCol = document.createElement('div');
      infoCol.style = 'display: flex; flex-direction: column; gap: 2px; overflow: hidden; flex: 1;';
      var postDateInfo = document.createElement('span');
      postDateInfo.innerHTML = "".concat(ICON_CALENDAR, " Postado: ").concat(formatDate(b.postDate || getStatusPublishedAt(b.postUrl)));
      postDateInfo.style = 'color: #666; font-size: 10px; display: flex; align-items: center; gap: 4px;';
      var addDateInfo = document.createElement('span');
      addDateInfo.innerHTML = "".concat(ICON_DOWNLOAD, " Adicionado: ").concat(formatDate(b.timestamp));
      addDateInfo.style = 'color: #666; font-size: 10px; display: flex; align-items: center; gap: 4px;';
      infoCol.appendChild(postDateInfo);
      infoCol.appendChild(addDateInfo);

      // Checkbox de seleção
      var checkbox = document.createElement('input');
      checkbox.type = 'checkbox';
      checkbox.checked = selectedItems.has(b.id);
      checkbox.style = 'width: 18px; height: 18px; cursor: pointer; accent-color: #1d9bf0;';
      checkbox.onclick = function (e) {
        e.stopPropagation();
        if (checkbox.checked) {
          selectedItems.add(b.id);
        } else {
          selectedItems.delete(b.id);
        }
        updateBulkUI();
      };

      // Botão Ver Post
      var ICON_LINK_SMALL = "<svg xmlns=\"http://www.w3.org/2000/svg\" width=\"14\" height=\"14\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M15 3h6v6\"/><path d=\"M10 14 21 3\"/><path d=\"M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6\"/></svg>";
      var viewPostBtn = document.createElement('button');
      viewPostBtn.innerHTML = ICON_LINK_SMALL;
      viewPostBtn.title = 'Abrir post original';
      viewPostBtn.style = 'background: transparent; border: 1px solid #333; color: #888; padding: 6px; border-radius: 6px; cursor: pointer; display: flex; align-items: center; justify-content: center; transition: all 0.2s; flex-shrink: 0;';
      viewPostBtn.onmouseenter = function () {
        viewPostBtn.style.borderColor = '#1d9bf0';
        viewPostBtn.style.color = '#1d9bf0';
      };
      viewPostBtn.onmouseleave = function () {
        viewPostBtn.style.borderColor = '#333';
        viewPostBtn.style.color = '#888';
      };
      viewPostBtn.onclick = function (e) {
        e.stopPropagation();
        window.open(b.postUrl, '_blank');
      };

      // Botão Editar Links
      var editLinksBtn = document.createElement('button');
      editLinksBtn.innerHTML = ICON_PENCIL_SMALL;
      editLinksBtn.title = 'Editar links das imagens';
      editLinksBtn.style = 'background: transparent; border: 1px solid #333; color: #888; padding: 6px; border-radius: 6px; cursor: pointer; display: flex; align-items: center; justify-content: center; transition: all 0.2s; flex-shrink: 0;';
      editLinksBtn.onmouseenter = function () {
        editLinksBtn.style.borderColor = '#f97316';
        editLinksBtn.style.color = '#f97316';
      };
      editLinksBtn.onmouseleave = function () {
        editLinksBtn.style.borderColor = '#333';
        editLinksBtn.style.color = '#888';
      };
      editLinksBtn.onclick = function (e) {
        e.stopPropagation();
        showEditLinksModal(b, function () {
          updateGalleryContent();
        });
      };

      // Botão Testar Backup (Injeta a imagem [0] manualmente via uploadToTelegram)
      var ICON_TEST_BACKUP = "<svg xmlns=\"http://www.w3.org/2000/svg\" width=\"14\" height=\"14\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4\"/><polyline points=\"17 8 12 3 7 8\"/><line x1=\"12\" x2=\"12\" y1=\"3\" y2=\"15\"/></svg>";
      var testBackupBtn = document.createElement('button');
      testBackupBtn.innerHTML = ICON_TEST_BACKUP;
      testBackupBtn.title = 'Testar envio (Envia formato Mescla ou Todas Imagens)';
      testBackupBtn.style = 'background: transparent; border: 1px solid #333; color: #10b981; padding: 6px; border-radius: 6px; cursor: pointer; display: flex; align-items: center; justify-content: center; transition: all 0.2s; flex-shrink: 0;';
      testBackupBtn.onmouseenter = function () {
        testBackupBtn.style.borderColor = '#10b981';
        testBackupBtn.style.background = 'rgba(16,185,129,0.1)';
      };
      testBackupBtn.onmouseleave = function () {
        testBackupBtn.style.borderColor = '#333';
        testBackupBtn.style.background = 'transparent';
      };
      testBackupBtn.onclick = /*#__PURE__*/function () {
        var _ref5 = _asyncToGenerator(/*#__PURE__*/_regenerator().m(function _callee5(e) {
          var _t7;
          return _regenerator().w(function (_context7) {
            while (1) switch (_context7.p = _context7.n) {
              case 0:
                e.stopPropagation();
                if (!(!b.images || b.images.length === 0)) {
                  _context7.n = 1;
                  break;
                }
                return _context7.a(2);
              case 1:
                testBackupBtn.style.opacity = '0.5';
                testBackupBtn.disabled = true;
                _context7.p = 2;
                _context7.n = 3;
                return backupBookmarkImages(b.id, {
                  isManual: true,
                  forceUpload: true
                });
              case 3:
                showToast('Testes disparados e roteados!');
                _context7.n = 5;
                break;
              case 4:
                _context7.p = 4;
                _t7 = _context7.v;
                console.error('[pinboard] Erro no teste manual:', _t7);
                showToast('Erro no envio de teste', true);
              case 5:
                _context7.p = 5;
                testBackupBtn.style.opacity = '1';
                testBackupBtn.disabled = false;
                return _context7.f(5);
              case 6:
                return _context7.a(2);
            }
          }, _callee5, null, [[2, 4, 5, 6]]);
        }));
        return function (_x12) {
          return _ref5.apply(this, arguments);
        };
      }();
      actions.appendChild(checkbox);
      actions.appendChild(infoCol);
      if (settings.debugMode) {
        actions.appendChild(testBackupBtn);
      }
      if (b.images && b.images.length > 1) {
        actions.appendChild(editLinksBtn);
      }
      actions.appendChild(viewPostBtn);
      item.appendChild(imgContainer);
      item.appendChild(actions);
      container.appendChild(item);
    });
  }

