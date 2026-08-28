  function showDetails(bookmark) {
    var _bookmark$images;
    var detailModal = document.createElement('div');
    detailModal.setAttribute('data-pinboard-overlay', 'true');
    detailModal.style = "\n            position: fixed; top: 0; left: 0; width: 100%; height: 100%;\n            background: rgba(0,0,0,0.98); z-index: 10000;\n            display: flex; flex-direction: column; align-items: center;\n            padding: 40px; overflow-y: auto; color: white;\n            font-family: -apple-system, BlinkMacSystemFont, \"Segoe UI\", Roboto, Helvetica, Arial, sans-serif;\n        ";
    var mergedPreviewObjectUrl = null;
    var showingMerged = false;
    var cleanupMergedPreview = function cleanupMergedPreview() {
      if (mergedPreviewObjectUrl) {
        URL.revokeObjectURL(mergedPreviewObjectUrl);
        mergedPreviewObjectUrl = null;
      }
    };
    var header = document.createElement('div');
    header.style = 'width: 100%; max-width: 1200px; display: flex; justify-content: space-between; align-items: center; margin-bottom: 30px;';
    var titleEl = document.createElement('h3');
    titleEl.innerText = 'Imagens do Post';
    titleEl.style = 'margin: 0; font-size: 20px; color: #1d9bf0;';
    header.appendChild(titleEl);
    var btnContainer = document.createElement('div');
    btnContainer.style = 'display: flex; gap: 10px;';

    // Botão Editar Links
    var editLinksBtn = document.createElement('button');
    editLinksBtn.innerHTML = "<svg xmlns=\"http://www.w3.org/2000/svg\" width=\"16\" height=\"16\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\" style=\"vertical-align: middle;\"><path d=\"M12 20h9\"/><path d=\"M16.5 3.5a2.12 2.12 0 0 1 3 3L7 19l-4 1 1-4Z\"/></svg> <span>Editar Links</span>";
    editLinksBtn.style = 'background: transparent; color: #1d9bf0; border: 1px solid #1d9bf0; padding: 10px 20px; cursor: pointer; border-radius: 9999px; font-weight: bold; display: flex; align-items: center; gap: 6px; transition: all 0.2s;';
    editLinksBtn.onmouseenter = function () {
      editLinksBtn.style.background = 'rgba(29,155,240,0.1)';
    };
    editLinksBtn.onmouseleave = function () {
      editLinksBtn.style.background = 'transparent';
    };
    editLinksBtn.onclick = function () {
      return showEditLinksModal(bookmark, function () {
        cleanupMergedPreview();
        detailModal.remove();
        // Reabrir com dados atualizados
        var updatedBookmarks = getBookmarks();
        var updatedBookmark = updatedBookmarks.find(function (b) {
          return b.id === bookmark.id;
        });
        if (updatedBookmark) showDetails(updatedBookmark);
        updateGalleryContent();
      });
    };
    btnContainer.appendChild(editLinksBtn);
    var imgList = document.createElement('div');
    imgList.style = 'display: flex; flex-wrap: wrap; gap: 20px; width: 100%; max-width: 1200px; padding-bottom: 50px; justify-content: center;';
    var renderOriginalImages = function renderOriginalImages() {
      imgList.innerHTML = '';
      var renderedSources = [];
      bookmark.images.forEach(function (src, idx) {
        var item = document.createElement('div');
        item.style = 'background: #15181c; border-radius: 16px; overflow: hidden; border: 1px solid #333; width: 280px;';
        var isVideo = (src || '').toLowerCase().includes('.mp4');
        var img = document.createElement(isVideo ? 'video' : 'img');
        if (isVideo) {
          img.controls = true;
        }
        // Usar formatTwitterUrl para garantir 4k
        img.src = formatTwitterUrl(src);
        img.style = 'width: 100%; height: 280px; object-fit: cover; cursor: pointer; display: block;';

        // Chain fallback: 4k → large → Telegram
        img.onerror = function () {
          var _bookmark$telegramUrl2;
          img.dataset.failedAttempts = img.dataset.failedAttempts || '';
          if (img.dataset.failedAttempts.includes(img.src)) {
            img.onerror = null;
            return;
          }
          img.dataset.failedAttempts += img.src + '|';
          var failedUrl = img.src;
          var debugMode = getSettings().debugMode;
          if (img.src.includes('name=4096x4096')) {
            // Tentar large
            if (debugMode) {
              console.log('[pinboard] Details: 4k failed, trying large | URL:', failedUrl);
            } else {
              console.log('[pinboard] Details: 4k failed, trying large');
            }
            img.src = img.src.replace('name=4096x4096', 'name=large');
            renderedSources[idx] = img.src;
          } else if ((_bookmark$telegramUrl2 = bookmark.telegramUrls) !== null && _bookmark$telegramUrl2 !== void 0 && _bookmark$telegramUrl2[idx] && !img.dataset.telegramFallbackShown) {
            var tgRef = bookmark.telegramUrls[idx];
            img.dataset.telegramFallbackShown = '1';
            img.onerror = null;
            var handleFailedBackup = function handleFailedBackup() {
              img.src = '';
              img.style.outline = '2px solid #ef4444';
              img.title = '❌ Falha total (Twitter off, Telegram backup indisponível)';
            };
            var handleSuccessBackup = function handleSuccessBackup(url) {
              img.src = url;
              renderedSources[idx] = url;
              img.style.outline = '2px solid #f59e0b';
              img.title = '⚠️ Twitter indisponível (Exibindo backup comprimido)';
            };
            if (tgRef.startsWith('tg:')) {
              getTelegramFileUrl(tgRef.slice(3)).then(function (url) {
                if (url) handleSuccessBackup(url);else handleFailedBackup();
              }).catch(function () {
                return handleFailedBackup();
              });
            } else if (tgRef.startsWith('https://')) {
              handleSuccessBackup(tgRef);
            } else {
              handleFailedBackup();
            }
          }
        };
        img.onclick = function () {
          if (img.tagName.toLowerCase() === 'video') {
            window.open(formatTwitterUrl(src), '_blank');
            return;
          }
          renderedSources[idx] = img.src;
          showImageViewer(bookmark, idx, renderedSources);
        };
        renderedSources[idx] = img.src;
        item.appendChild(img);
        imgList.appendChild(item);
      });
    };
    var renderMergedPreview = function renderMergedPreview(url) {
      var mergeInfo = arguments.length > 1 && arguments[1] !== undefined ? arguments[1] : null;
      imgList.innerHTML = '';
      var item = document.createElement('div');
      item.style = 'background: #15181c; border-radius: 16px; overflow: hidden; border: 1px solid #333; width: min(100%, 1200px);';
      var meta = document.createElement('div');
      meta.style = 'padding: 12px 16px; color: #f59e0b; font-size: 12px; border-bottom: 1px solid #2a2a2a;';
      if (mergeInfo && mergeInfo.width && mergeInfo.height) {
        meta.innerText = "".concat(bookmark.images.length, " imagens mescladas \u2022 ").concat(mergeInfo.width, "x").concat(mergeInfo.height);
      } else {
        meta.innerText = "".concat(bookmark.images.length, " imagens mescladas \u2022 vers\xE3o salva");
      }
      var img = document.createElement('img');
      img.style = 'width: 100%; height: auto; display: block; cursor: pointer;';
      if (url && url.startsWith('tg:')) {
        getTelegramFileUrl(url.slice(3)).then(function (resolvedUrl) {
          if (resolvedUrl) {
            img.src = resolvedUrl;
            img.onclick = function () {
              showMergedImageViewer(resolvedUrl);
            };
          }
        });
      } else {
        img.src = url;
        img.onclick = function () {
          showMergedImageViewer(img.src || url);
        };
      }
      item.appendChild(meta);
      item.appendChild(img);
      imgList.appendChild(item);
    };
    if ((((_bookmark$images = bookmark.images) === null || _bookmark$images === void 0 ? void 0 : _bookmark$images.length) || 0) > 1) {
      var mergeBtn = document.createElement('button');
      var getMergeIdleLabel = function getMergeIdleLabel() {
        return bookmark.mergedImageUrl ? "".concat(ICON_MERGE, " <span>Ver Mesclada Salva</span>") : "".concat(ICON_MERGE, " <span>Mesclar Imagens</span>");
      };
      mergeBtn.innerHTML = getMergeIdleLabel();
      mergeBtn.style = 'background: transparent; color: #f59e0b; border: 1px solid #f59e0b; padding: 10px 20px; cursor: pointer; border-radius: 9999px; font-weight: bold; display: flex; align-items: center; gap: 6px; transition: all 0.2s;';
      mergeBtn.onmouseenter = function () {
        mergeBtn.style.background = 'rgba(245,158,11,0.12)';
      };
      mergeBtn.onmouseleave = function () {
        mergeBtn.style.background = 'transparent';
      };
      var unmergeBtn = document.createElement('button');
      unmergeBtn.innerHTML = '🗑️ <span>Desfazer Mescla</span>';
      unmergeBtn.title = 'Desfazer mescla e restaurar imagens múltiplas';
      unmergeBtn.style = 'background: transparent; color: #ef4444; border: 1px solid #ef4444; padding: 10px 20px; cursor: pointer; border-radius: 9999px; font-weight: bold; display: flex; align-items: center; gap: 6px; transition: all 0.2s;';
      unmergeBtn.style.display = bookmark.mergedImageUrl ? 'flex' : 'none';
      unmergeBtn.onmouseenter = function () {
        unmergeBtn.style.background = 'rgba(239,68,68,0.1)';
      };
      unmergeBtn.onmouseleave = function () {
        unmergeBtn.style.background = 'transparent';
      };
      unmergeBtn.onclick = function () {
        if (confirm('Tem certeza que deseja apagar a mescla? Voltará a exibir as imagens múltiplas separadas.')) {
          var bookmarks = getBookmarks();
          var idx = bookmarks.findIndex(function (b) {
            return b.id === bookmark.id;
          });
          if (idx !== -1) {
            bookmarks[idx].mergedImageUrl = null;
            saveBookmarks(bookmarks);
            bookmark.mergedImageUrl = null;
            cleanupMergedPreview();
            showingMerged = false;
            titleEl.innerText = 'Imagens do Post';
            updateGalleryContent();
            var updatedBookmark = getBookmarks().find(function (b) {
              return b.id === bookmark.id;
            });
            if (updatedBookmark) {
              detailModal.remove();
              showDetails(updatedBookmark);
            }
          }
        }
      };
      mergeBtn.onclick = /*#__PURE__*/_asyncToGenerator(/*#__PURE__*/_regenerator().m(function _callee6() {
        var mergeInfo, savedMergedUrl, previewUrl, _t8;
        return _regenerator().w(function (_context8) {
          while (1) switch (_context8.p = _context8.n) {
            case 0:
              if (!showingMerged) {
                _context8.n = 1;
                break;
              }
              showingMerged = false;
              titleEl.innerText = 'Imagens do Post';
              mergeBtn.innerHTML = getMergeIdleLabel();
              unmergeBtn.style.display = 'none';
              renderOriginalImages();
              return _context8.a(2);
            case 1:
              if (!bookmark.mergedImageUrl) {
                _context8.n = 2;
                break;
              }
              showingMerged = true;
              titleEl.innerText = 'Imagem Mesclada Salva';
              renderMergedPreview(bookmark.mergedImageUrl, null);
              mergeBtn.innerHTML = "".concat(ICON_GRID, " <span>Ver Originais</span>");
              unmergeBtn.style.display = 'flex';
              return _context8.a(2);
            case 2:
              mergeBtn.disabled = true;
              mergeBtn.style.opacity = '0.65';
              mergeBtn.innerHTML = "".concat(ICON_MERGE, " <span>Mesclando...</span>");
              _context8.p = 3;
              _context8.n = 4;
              return mergeBookmarkImages(bookmark);
            case 4:
              mergeInfo = _context8.v;
              if (mergeInfo) {
                _context8.n = 5;
                break;
              }
              mergeBtn.innerHTML = getMergeIdleLabel();
              return _context8.a(2);
            case 5:
              mergeBtn.innerHTML = "".concat(ICON_CLOUD, " <span>Salvando...</span>");
              _context8.n = 6;
              return saveMergedImageToGallery(bookmark, mergeInfo);
            case 6:
              savedMergedUrl = _context8.v;
              cleanupMergedPreview();
              previewUrl = savedMergedUrl;
              if (!previewUrl) {
                mergedPreviewObjectUrl = URL.createObjectURL(mergeInfo.blob);
                previewUrl = mergedPreviewObjectUrl;
              }
              showingMerged = true;
              titleEl.innerText = savedMergedUrl ? 'Imagem Mesclada Salva' : 'Imagem Mesclada';
              renderMergedPreview(previewUrl, mergeInfo);
              mergeBtn.innerHTML = "".concat(ICON_GRID, " <span>Ver Originais</span>");
              if (savedMergedUrl) unmergeBtn.style.display = 'flex';
              showToast(savedMergedUrl ? 'Mescla salva na galeria' : 'Mescla criada (não foi possível salvar)');
              updateGalleryContent();
              _context8.n = 8;
              break;
            case 7:
              _context8.p = 7;
              _t8 = _context8.v;
              console.error('[pinboard] Falha ao salvar mescla na galeria:', _t8);
              showToast("Erro ao salvar mescla: ".concat(_t8.message || 'falha desconhecida'));
              mergeBtn.innerHTML = getMergeIdleLabel();
            case 8:
              _context8.p = 8;
              mergeBtn.disabled = false;
              mergeBtn.style.opacity = '1';
              return _context8.f(8);
            case 9:
              return _context8.a(2);
          }
        }, _callee6, null, [[3, 7, 8, 9]]);
      }));
      if (bookmark.mergedImageUrl) {
        showingMerged = true;
        titleEl.innerText = 'Imagem Mesclada Salva';
        renderMergedPreview(bookmark.mergedImageUrl, null);
        mergeBtn.innerHTML = "".concat(ICON_GRID, " <span>Ver Originais</span>");
        // unmergeBtn defaults to flex on load so it will be visible
      }
      btnContainer.appendChild(mergeBtn);
      btnContainer.appendChild(unmergeBtn);
    }
    var closeBtn = document.createElement('button');
    closeBtn.innerText = 'Voltar';
    closeBtn.style = 'background: #333; color: white; border: none; padding: 10px 25px; cursor: pointer; border-radius: 9999px; font-weight: bold;';
    closeBtn.onclick = function () {
      cleanupMergedPreview();
      detailModal.remove();
    };
    btnContainer.appendChild(closeBtn);
    header.appendChild(btnContainer);
    detailModal.appendChild(header);
    if (!showingMerged) {
      renderOriginalImages();
    }
    detailModal.appendChild(imgList);
    document.body.appendChild(detailModal);
  }

  // Modal de edição de links do bookmark - Interface melhorada
