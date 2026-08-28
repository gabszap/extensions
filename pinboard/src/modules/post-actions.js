  // ==================== UI INJECTION ====================
  function injectButtons() {
    var injectedButtons = document.querySelectorAll('button[data-pinboard-injected="true"]');
    injectedButtons.forEach(function (button) {
      var article = button.closest('article');
      var existingDownloadBtn;
      if (!article) return;
      existingDownloadBtn = article.querySelector('button[data-pinboard-download-injected="true"]');
      if (hasSaveableMedia(article)) {
        button.style.display = '';
        if (existingDownloadBtn) existingDownloadBtn.style.display = '';
        return;
      }
      if (existingDownloadBtn) existingDownloadBtn.style.display = 'none';
      button.style.display = 'none';
    });
    var grokButtons = document.querySelectorAll('article button[aria-label*="Grok" i]:not([data-pinboard-injected]), article:not([data-pinboard-photo-route-checked])');
    grokButtons.forEach(function (button) {
      var _article$querySelecto, _downloadBtn$querySel;
      var article = button.closest('article');
      var isPhotoRouteArticle = button.tagName && button.tagName.toLowerCase() === 'article';
      if (isPhotoRouteArticle) {
        if (!/\/(photo|video)\/\d+\/?$/.test(window.location.pathname || '')) return;
        article = button;
        if (article.querySelector('button[data-pinboard-injected="true"]')) {
          article.setAttribute('data-pinboard-photo-route-checked', 'true');
          return;
        }
        button = article.querySelector('button[aria-label*="Grok" i]:not([data-pinboard-injected])');
        if (!button) {
          if (!hasSaveableMedia(article)) article.setAttribute('data-pinboard-photo-route-checked', 'true');
          return;
        }
      }
      if (!article) {
        button.setAttribute('data-pinboard-injected', 'true');
        return;
      }
      if (article.querySelector('button[data-pinboard-injected="true"]')) return;
      if (!hasSaveableMedia(article)) return;
      if (isPhotoRouteArticle) article.setAttribute('data-pinboard-photo-route-checked', 'true');
      var quotedArea = article.querySelector('[data-testid="quotedTweet"]') || ((_article$querySelecto = article.querySelector('[data-testid="testCondensedMedia"]')) === null || _article$querySelecto === void 0 ? void 0 : _article$querySelecto.closest('[role="link"]'));
      var postUrlElement = null;
      var postDate = null;
      var allTimeElements = article.querySelectorAll('time');
      var _iterator = _createForOfIteratorHelper(allTimeElements),
        _step;
      try {
        for (_iterator.s(); !(_step = _iterator.n()).done;) {
          var timeEl = _step.value;
          var link = timeEl.parentElement;
          if (quotedArea && quotedArea.contains(timeEl)) continue;
          if (link && link.getAttribute('href')) {
            postUrlElement = link;
            postDate = timeEl.getAttribute('datetime');
            break;
          }
        }
      } catch (err) {
        _iterator.e(err);
      } finally {
        _iterator.f();
      }
      var postUrl = null;
      if (postUrlElement && postUrlElement.getAttribute('href')) {
        postUrl = normalizeStatusUrl("https://x.com".concat(postUrlElement.getAttribute('href')));
      } else {
        var currentUrl = window.location.href;
        if (isStatusOrMediaPath(window.location.pathname)) {
          postUrl = normalizeStatusUrl(currentUrl);
        }
      }

      // Criar botão de download rápido
      var downloadBtn = button.cloneNode(true);
      downloadBtn.removeAttribute('data-pinboard-injected');
      downloadBtn.setAttribute('data-pinboard-download-injected', 'true');
      downloadBtn.setAttribute('aria-label', 'Download Direto');
      downloadBtn.title = 'Download';
      downloadBtn.style.marginRight = IN_POST_ACTION_BUTTON_GAP;
      applyInPostActionButtonSize(downloadBtn);
      button.style.marginLeft = '0';
      var downloadIconContainer = (_downloadBtn$querySel = downloadBtn.querySelector('svg')) === null || _downloadBtn$querySel === void 0 ? void 0 : _downloadBtn$querySel.parentElement;
      if (downloadIconContainer) {
        downloadIconContainer.innerHTML = "<svg xmlns=\"http://www.w3.org/2000/svg\" width=\"18\" height=\"18\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\" style=\"vertical-align: middle;\"><path d=\"M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4\"/><polyline points=\"7 10 12 15 17 10\"/><line x1=\"12\" x2=\"12\" y1=\"15\" y2=\"3\"/></svg>";
        downloadIconContainer.style.transition = 'color 0.2s, transform 0.15s';
        downloadIconContainer.style.color = GRAY_COLOR;
        downloadBtn.onmouseenter = function () {
          downloadIconContainer.style.color = '#17bf63';
        };
        downloadBtn.onmouseleave = function () {
          downloadIconContainer.style.color = GRAY_COLOR;
        };
      }
      downloadBtn.addEventListener('click', /*#__PURE__*/function () {
        var _ref2 = _asyncToGenerator(/*#__PURE__*/_regenerator().m(function _callee2(e) {
          var _postUrl$match;
          var targetSvg, allImgElements, hasVideos, images, lightboxImg, src, primaryUrl, urlObj, vxUrl, vxResponse, data, handle, postId, _t;
          return _regenerator().w(function (_context2) {
            while (1) switch (_context2.p = _context2.n) {
              case 0:
                e.preventDefault();
                e.stopPropagation();
                if (postUrl) {
                  _context2.n = 1;
                  break;
                }
                return _context2.a(2);
              case 1:
                targetSvg = downloadBtn.querySelector('svg');
                if (targetSvg) {
                  targetSvg.style.transform = 'scale(0.85)';
                  setTimeout(function () {
                    return targetSvg.style.transform = 'scale(1)';
                  }, 150);
                }
                allImgElements = getActionMediaElements(article);
                hasVideos = false;
                images = Array.from(allImgElements).map(function (el) {
                  var src = el.tagName.toLowerCase() === 'video' ? el.poster : el.src;
                  if (el.tagName.toLowerCase() === 'video') hasVideos = true;
                  if (!src) return '';
                  if (src.includes('video_thumb') || src.includes('ext_tw_video_thumb') || src.includes('tweet_video_thumb')) hasVideos = true;
                  if (el.tagName.toLowerCase() === 'img') {
                    if (src.includes('name=')) {
                      return src.replace(/name=[^&]+/, 'name=4096x4096');
                    } else if (src.includes('?')) {
                      return src + '&name=4096x4096';
                    }
                  }
                  return src;
                }).filter(Boolean);
                if (images.length === 0) {
                  lightboxImg = getLightboxMediaElement();
                  if (lightboxImg) {
                    src = lightboxImg.tagName.toLowerCase() === 'video' ? lightboxImg.poster : lightboxImg.src;
                    if (lightboxImg.tagName.toLowerCase() === 'video') hasVideos = true;
                    if (src && (src.includes('video_thumb') || src.includes('ext_tw_video_thumb'))) hasVideos = true;
                    primaryUrl = src;
                    if (lightboxImg.tagName.toLowerCase() === 'img') {
                      if (src.includes('name=')) {
                        primaryUrl = src.replace(/name=[^&]+/, 'name=4096x4096');
                      } else if (src.includes('?')) {
                        primaryUrl = src + '&name=4096x4096';
                      }
                    }
                    if (primaryUrl) images.push(primaryUrl);
                  }
                }
                if (!hasVideos) {
                  _context2.n = 5;
                  break;
                }
                showBookmarkToast('Extraindo vídeo...', false);
                _context2.p = 2;
                urlObj = new URL(postUrl);
                vxUrl = "https://api.vxtwitter.com".concat(urlObj.pathname);
                _context2.n = 3;
                return new Promise(function (resolve) {
                  GM_xmlhttpRequest({
                    method: 'GET',
                    url: vxUrl,
                    onload: function onload(res) {
                      return resolve(res.responseText);
                    },
                    onerror: function onerror(err) {
                      console.error('[pinboard] Erro no GM_xmlhttpRequest:', err);
                      resolve(null);
                    }
                  });
                });
              case 3:
                vxResponse = _context2.v;
                if (vxResponse) {
                  data = JSON.parse(vxResponse);
                  if (data && data.media_extended && data.media_extended.length > 0) {
                    images = data.media_extended.map(function (m) {
                      return m.url;
                    });
                  }
                }
                _context2.n = 5;
                break;
              case 4:
                _context2.p = 4;
                _t = _context2.v;
                console.error('[pinboard] Erro ao buscar vídeo da API vxtwitter:', _t);
              case 5:
                if (!(images.length === 0)) {
                  _context2.n = 6;
                  break;
                }
                alert('Nenhuma imagem ou vídeo encontrado neste post.');
                return _context2.a(2);
              case 6:
                handle = extractHandle(postUrl) || 'unknown';
                postId = ((_postUrl$match = postUrl.match(/status\/(\d+)/)) === null || _postUrl$match === void 0 ? void 0 : _postUrl$match[1]) || Date.now();
                if (images.length > 1) {
                  showImageSelectModal(images, handle, postId, function (selectedUrls) {
                    var settings = getSettings();
                    var filenames = selectedUrls.map(function (url, idx) {
                      var originalIdx = images.indexOf(url);
                      var ext = url.includes('.mp4') ? 'mp4' : url.includes('.png') ? 'png' : 'jpg';
                      return "".concat(handle, "_").concat(postId, "_").concat(originalIdx + 1, ".").concat(ext);
                    });

                    if (settings.downloadAsZip && selectedUrls.length > 1) {
                      var zipFilename = "@".concat(handle, "_").concat(postId, ".zip");
                      downloadImagesAsZip(selectedUrls, filenames, zipFilename);
                    } else {
                      selectedUrls.forEach(function (url, idx) {
                        var originalIdx = images.indexOf(url);
                        var ext = url.includes('.mp4') ? 'mp4' : url.includes('.png') ? 'png' : 'jpg';
                        var filename = "".concat(handle, "_").concat(postId, "_").concat(originalIdx + 1, ".").concat(ext);
                        setTimeout(function () {
                          return downloadImage(url, filename);
                        }, idx * 300);
                      });
                      showToast("Baixando ".concat(selectedUrls.length, " m\xEDdia(s) selecionada(s)..."));
                    }
                  });
                } else {
                  images.forEach(function (url, idx) {
                    var ext = url.includes('.mp4') ? 'mp4' : url.includes('.png') ? 'png' : 'jpg';
                    var filename = "".concat(handle, "_").concat(postId, "_").concat(idx + 1, ".").concat(ext);
                    downloadImage(url, filename);
                  });
                  showToast("Baixando 1 m\xEDdia...");
                }
              case 7:
                return _context2.a(2);
            }
          }, _callee2, null, [[2, 4]]);
        }));
        return function (_x10) {
          return _ref2.apply(this, arguments);
        };
      }());
      var quickTagBtn = button.cloneNode(true);
      quickTagBtn.removeAttribute('data-pinboard-injected');
      quickTagBtn.setAttribute('data-pinboard-quick-tag-injected', 'true');
      quickTagBtn.setAttribute('data-pinboard-post-url', postUrl || '');
      quickTagBtn.setAttribute('aria-label', 'Editar Tags do Bookmark');
      quickTagBtn.title = 'Adicionar/editar tags deste bookmark';
      quickTagBtn.style.marginRight = IN_POST_ACTION_BUTTON_GAP;
      applyInPostActionButtonSize(quickTagBtn);
      var quickTagSvg = quickTagBtn.querySelector('svg');
      var quickTagIconContainer = quickTagSvg ? quickTagSvg.parentElement : quickTagBtn;
      if (quickTagIconContainer) {
        quickTagIconContainer.innerHTML = '<span data-pinboard-quick-tag-icon="true" style="display:inline-flex; align-items:center; justify-content:center; width:' + IN_POST_ACTION_BUTTON_SIZE + '; height:' + IN_POST_ACTION_BUTTON_SIZE + '; color:' + GRAY_COLOR + '; transition: color 0.2s;">' + ICON_TAG.replace('width="16"', 'width="18"').replace('height="16"', 'height="18"') + '</span>';
      }
      quickTagBtn.onmouseenter = function () {
        setQuickTagButtonVisualState(quickTagBtn, postUrl, true);
      };
      quickTagBtn.onmouseleave = function () {
        setQuickTagButtonVisualState(quickTagBtn, postUrl, false);
      };
      quickTagBtn.addEventListener('click', function (e) {
        e.preventDefault();
        e.stopPropagation();
        var savedBookmark = getBookmarkByPostUrl(postUrl);
        if (!savedBookmark) {
          showBookmarkToast('Salve o post antes de adicionar tags', false);
          return;
        }
        showQuickTagEditor(savedBookmark, function () {
          setQuickTagButtonVisualState(quickTagBtn, postUrl, false);
        });
      });
      if (!button.parentNode) return;
      var bookmarkButton = button;
      button.parentNode.insertBefore(downloadBtn, button);
      button.parentNode.insertBefore(quickTagBtn, button);
      setQuickTagButtonVisualState(quickTagBtn, postUrl, false);
      bookmarkButton.setAttribute('data-pinboard-injected', 'true');
      applyInPostActionButtonSize(bookmarkButton);
      bookmarkButton.style.transition = 'background-color 0.2s, color 0.2s';
      var bookmarkSvg = bookmarkButton.querySelector('svg');
      var iconContainer = bookmarkSvg ? bookmarkSvg.parentElement : bookmarkButton;
      if (iconContainer) {
        iconContainer.innerHTML = BOOKMARK_ICON_SVG;
        iconContainer.style.transition = 'color 0.2s';
        iconContainer.style.color = GRAY_COLOR;
        iconContainer.style.display = 'inline-flex';
        iconContainer.style.alignItems = 'center';
        iconContainer.style.justifyContent = 'center';
        iconContainer.style.width = IN_POST_ACTION_BUTTON_SIZE;
        iconContainer.style.height = IN_POST_ACTION_BUTTON_SIZE;
        iconContainer.style.minWidth = IN_POST_ACTION_BUTTON_SIZE;
        iconContainer.style.minHeight = IN_POST_ACTION_BUTTON_SIZE;
        iconContainer.style.borderRadius = '9999px';
        iconContainer.style.backgroundColor = 'transparent';
        iconContainer.style.transform = 'translateY(0)';
      }
      setBookmarkButtonVisualState(bookmarkButton, iconContainer, postUrl, false);
      bookmarkButton.onmouseenter = function () {
        setBookmarkButtonVisualState(bookmarkButton, iconContainer, postUrl, true);
      };
      bookmarkButton.onmouseleave = function () {
        setBookmarkButtonVisualState(bookmarkButton, iconContainer, postUrl, false);
      };
      bookmarkButton.setAttribute('aria-label', 'Bookmark Interno');
      bookmarkButton.title = 'Salvar/Remover Bookmark Interno';
      bookmarkButton.addEventListener('click', /*#__PURE__*/function () {
        var _ref3 = _asyncToGenerator(/*#__PURE__*/_regenerator().m(function _callee3(e) {
          var allImgElements, hasVideos, images, lightboxImg, src, primaryUrl, urlObj, vxUrl, vxResponse, data, userName, userAvatar, userCell, nameSpans, _iterator2, _step2, span, avatarImg, skipTelegram, result, settings, _t2, _t3;
          return _regenerator().w(function (_context3) {
            while (1) switch (_context3.p = _context3.n) {
              case 0:
                e.preventDefault();
                e.stopPropagation();
                if (postUrl) {
                  _context3.n = 1;
                  break;
                }
                return _context3.a(2);
              case 1:
                allImgElements = getActionMediaElements(article);
                hasVideos = false;
                images = Array.from(allImgElements).map(function (el) {
                  var src = el.tagName.toLowerCase() === 'video' ? el.poster : el.src;
                  if (el.tagName.toLowerCase() === 'video') hasVideos = true;
                  if (!src) return '';
                  if (src.includes('video_thumb') || src.includes('ext_tw_video_thumb') || src.includes('tweet_video_thumb')) hasVideos = true;
                  // Criar URL com 4096x4096 (máxima qualidade)
                  if (el.tagName.toLowerCase() === 'img') {
                    if (src.includes('name=')) {
                      return src.replace(/name=[^&]+/, 'name=4096x4096');
                    } else if (src.includes('?')) {
                      return src + '&name=4096x4096';
                    }
                  }
                  return src;
                }).filter(Boolean); // Fallback: Se não encontrou imagens no article, tentar buscar do lightbox
                if (images.length === 0) {
                  // Lightbox do Twitter geralmente tem a imagem em um layer separado
                  lightboxImg = getLightboxMediaElement();
                  if (lightboxImg) {
                    src = lightboxImg.tagName.toLowerCase() === 'video' ? lightboxImg.poster : lightboxImg.src;
                    if (lightboxImg.tagName.toLowerCase() === 'video') hasVideos = true;
                    if (src && (src.includes('video_thumb') || src.includes('ext_tw_video_thumb'))) hasVideos = true;
                    primaryUrl = src;
                    if (lightboxImg.tagName.toLowerCase() === 'img') {
                      if (src.includes('name=')) {
                        primaryUrl = src.replace(/name=[^&]+/, 'name=4096x4096');
                      } else if (src.includes('?')) {
                        primaryUrl = src + '&name=4096x4096';
                      }
                    }
                    if (primaryUrl) images.push(primaryUrl);
                  }
                }
                if (!hasVideos) {
                  _context3.n = 5;
                  break;
                }
                showBookmarkToast('Extraindo vídeo...', false);
                _context3.p = 2;
                urlObj = new URL(postUrl);
                vxUrl = "https://api.vxtwitter.com".concat(urlObj.pathname);
                _context3.n = 3;
                return new Promise(function (resolve) {
                  GM_xmlhttpRequest({
                    method: 'GET',
                    url: vxUrl,
                    onload: function onload(res) {
                      return resolve(res.responseText);
                    },
                    onerror: function onerror(err) {
                      console.error('[pinboard] Erro no GM_xmlhttpRequest (provável bloqueio de permissão):', err);
                      resolve(null);
                    }
                  });
                });
              case 3:
                vxResponse = _context3.v;
                if (vxResponse) {
                  data = JSON.parse(vxResponse);
                  if (data && data.media_extended && data.media_extended.length > 0) {
                    // Substituir completamente o array pelo que a API encontrou (que possui os links originais dos vídeos e fotos corretos do post principal)
                    images = data.media_extended.map(function (m) {
                      return m.url;
                    });
                  } else {
                    showBookmarkToast('Aviso: API não retornou a mídia', false);
                  }
                } else {
                  showBookmarkToast('Aviso: Permita o api.vxtwitter.com no Violentmonkey', true);
                  console.error('[pinboard] API vxtwitter retornou nulo. A permissão "@connect api.vxtwitter.com" foi concedida?');
                }
                _context3.n = 5;
                break;
              case 4:
                _context3.p = 4;
                _t2 = _context3.v;
                console.error('[pinboard] Erro ao buscar vídeo da API vxtwitter:', _t2);
                showBookmarkToast('Falha ao obter vídeo', false);
              case 5:
                if (!(images.length === 0 && !isBookmarked(postUrl))) {
                  _context3.n = 6;
                  break;
                }
                alert('Nenhuma imagem ou vídeo encontrado no seu post principal.');
                return _context3.a(2);
              case 6:
                // Extrair nome e avatar do usuário
                userName = '';
                userAvatar = '';
                userCell = article.querySelector('[data-testid="User-Name"]');
                if (!userCell) {
                  _context3.n = 13;
                  break;
                }
                nameSpans = userCell.querySelectorAll('span');
                _iterator2 = _createForOfIteratorHelper(nameSpans);
                _context3.p = 7;
                _iterator2.s();
              case 8:
                if ((_step2 = _iterator2.n()).done) {
                  _context3.n = 10;
                  break;
                }
                span = _step2.value;
                if (!(span.textContent && !span.textContent.startsWith('@') && span.textContent.trim())) {
                  _context3.n = 9;
                  break;
                }
                userName = span.textContent.trim();
                return _context3.a(3, 10);
              case 9:
                _context3.n = 8;
                break;
              case 10:
                _context3.n = 12;
                break;
              case 11:
                _context3.p = 11;
                _t3 = _context3.v;
                _iterator2.e(_t3);
              case 12:
                _context3.p = 12;
                _iterator2.f();
                return _context3.f(12);
              case 13:
                avatarImg = article.querySelector('img[src*="profile_images"]');
                if (avatarImg) {
                  userAvatar = avatarImg.src.replace('_normal.', '_400x400.');
                }
                skipTelegram = e.shiftKey;
                result = toggleBookmark({
                  id: Date.now(),
                  postUrl: postUrl,
                  images: images,
                  tags: [],
                  timestamp: new Date().toISOString(),
                  postDate: postDate || null,
                  userName: userName || '',
                  userAvatar: userAvatar || '',
                  skipTelegramBackup: skipTelegram
                });
                setBookmarkButtonVisualState(bookmarkButton, iconContainer, postUrl, false);
                updateQuickTagButtonsForPost(postUrl);

                // Toast centralizado estilo X
                if (result.action === 'added') {
                  if (skipTelegram) {
                    showBookmarkToast('Adicionado aos salvos (Local apenas)', true);
                  } else {
                    showBookmarkToast('Adicionado aos itens salvos', true);

                    // Backup automático no Telegram se configurado
                    settings = getSettings();
                    if (settings.telegramAutoBackup && settings.telegramToken && settings.telegramChatId && result.bookmarkId) {
                      backupBookmarkImages(result.bookmarkId);
                    }
                  }
                  showQuickTagEditor(result.bookmarkId, function () {
                    updateQuickTagButtonsForPost(postUrl);
                  });
                } else {
                  showBookmarkToast('Removido dos itens salvos');
                }
              case 14:
                return _context3.a(2);
            }
          }, _callee3, null, [[7, 11, 12, 13], [2, 4]]);
        }));
        return function (_x11) {
          return _ref3.apply(this, arguments);
        };
      }());
    });

    // Injetar botões overlays nas imagens do feed
    injectImageOverlays();
  }

