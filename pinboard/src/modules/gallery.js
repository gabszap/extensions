  // ==================== GALLERY ====================
  function createGalleryModal() {
    // Focus Fix: salvar posição de scroll antes de modificar
    var scrollPos = window.scrollY;

    // Função para restaurar scroll (chamada múltiplas vezes para garantir)
    var restoreScroll = function restoreScroll() {
      window.scrollTo(0, scrollPos);
    };

    // Travar scroll da página
    document.body.style.overflow = 'hidden';
    var existing = document.getElementById('pinboard-gallery');
    if (existing) {
      existing.style.display = 'flex';
      existing.scrollTop = 0;
      currentPage = 1;
      updateGalleryContent();
      // Restaurar posição de scroll com múltiplos attempts
      restoreScroll();
      setTimeout(restoreScroll, 0);
      setTimeout(restoreScroll, 50);
      setTimeout(restoreScroll, 100);
      return;
    }
    var modal = document.createElement('div');
    modal.id = 'pinboard-gallery';
    modal.style = "\n            position: fixed; top: 0; left: 0; width: 100%; height: 100%;\n            background: rgba(0,0,0,0.95); z-index: 9999;\n            display: flex; flex-direction: column; align-items: center;\n            padding: 20px 20px 120px 20px; overflow-y: auto; color: white;\n            font-family: -apple-system, BlinkMacSystemFont, \"Segoe UI\", Roboto, Helvetica, Arial, sans-serif;\n        ";

    // Header
    var header = document.createElement('div');
    header.id = 'pinboard-header';
    header.style = 'width: 100%; max-width: 1200px; display: flex; justify-content: space-between; align-items: center; margin-bottom: 20px;';
    var titleArea = document.createElement('div');
    titleArea.style = 'display: flex; align-items: center; gap: 10px;';
    var title = document.createElement('h2');
    title.id = 'pinboard-title';
    title.style = 'margin: 0; font-size: 24px; color: #1d9bf0;';
    title.innerText = getGalleryTitleText();
    titleArea.appendChild(title);
    var editTitleBtn = document.createElement('button');
    editTitleBtn.id = 'pinboard-title-edit';
    editTitleBtn.innerHTML = ICON_PENCIL_SMALL;
    editTitleBtn.title = 'Editar título da galeria';
    editTitleBtn.style = 'background: transparent; border: 1px solid transparent; color: #1d9bf0; padding: 6px; border-radius: 9999px; cursor: pointer; display: flex; align-items: center; justify-content: center; transition: all 0.2s;';
    editTitleBtn.onclick = function (event) {
      event.stopPropagation();
      startInlineGalleryTitleEdit();
    };
    editTitleBtn.onmouseenter = function () {
      editTitleBtn.style.background = 'rgba(29,155,240,0.12)';
      editTitleBtn.style.borderColor = 'rgba(29,155,240,0.4)';
    };
    editTitleBtn.onmouseleave = function () {
      editTitleBtn.style.background = 'transparent';
      editTitleBtn.style.borderColor = 'transparent';
    };
    titleArea.appendChild(editTitleBtn);
    var counter = document.createElement('span');
    counter.id = 'pinboard-counter';
    counter.style = 'background: #1d9bf0; color: white; padding: 4px 12px; border-radius: 20px; font-size: 13px; font-weight: bold;';
    counter.innerText = getBookmarks().length;
    titleArea.appendChild(counter);
    var versionText = document.createElement('span');
    versionText.style = 'font-size: 12px; color: #555;';
    versionText.innerText = "v".concat(VERSION);
    titleArea.appendChild(versionText);
    header.appendChild(titleArea);
    var headerRight = document.createElement('div');
    headerRight.style = 'display: flex; align-items: center; gap: 10px;';
    var refreshBtn = document.createElement('button');
    refreshBtn.innerHTML = ICON_REFRESH.replace('width="16"', 'width="24"').replace('height="16"', 'height="24"');
    refreshBtn.style = 'background: transparent; color: white; border: none; padding: 10px; cursor: pointer; display: flex; align-items: center; justify-content: center; transition: transform 0.3s ease, color 0.2s;';
    refreshBtn.title = 'Atualizar Galeria';
    refreshBtn.onclick = function () {
      var svg = refreshBtn.querySelector('svg');
      if (svg) {
        svg.style.transition = 'transform 0.5s cubic-bezier(0.4, 0, 0.2, 1)';
        svg.style.transform = 'rotate(360deg)';
        setTimeout(function () {
          svg.style.transition = 'none';
          svg.style.transform = 'rotate(0deg)';
        }, 500);
      }
      currentPage = 1;
      updateGalleryContent();
      showToast('Galeria atualizada!');
    };
    refreshBtn.onmouseenter = function () {
      refreshBtn.style.color = '#1d9bf0';
      var svg = refreshBtn.querySelector('svg');
      if (svg) {
        svg.style.transition = 'transform 0.2s ease-out';
        svg.style.transform = 'rotate(45deg)';
      }
    };
    refreshBtn.onmouseleave = function () {
      refreshBtn.style.color = 'white';
      var svg = refreshBtn.querySelector('svg');
      if (svg) {
        svg.style.transition = 'transform 0.2s ease-out';
        svg.style.transform = 'rotate(0deg)';
      }
    };
    var closeBtn = document.createElement('button');
    closeBtn.innerHTML = ICON_X.replace('width="16"', 'width="24"').replace('height="16"', 'height="24"');
    closeBtn.style = 'background: transparent; color: white; border: none; padding: 10px; cursor: pointer; display: flex; align-items: center; justify-content: center; transition: color 0.2s;';
    closeBtn.title = 'Fechar';
    closeBtn.onclick = function () {
      closePinboardGallery(modal);
    };
    closeBtn.onmouseenter = function () {
      return closeBtn.style.color = '#e74c3c';
    };
    closeBtn.onmouseleave = function () {
      return closeBtn.style.color = 'white';
    };
    headerRight.appendChild(refreshBtn);
    headerRight.appendChild(closeBtn);
    header.appendChild(headerRight);
    modal.appendChild(header);

    // Toolbar (Busca + Ordenação + Tags)
    var toolbar = document.createElement('div');
    toolbar.id = 'pinboard-toolbar';
    toolbar.style = 'width: 100%; max-width: 1200px; display: flex; flex-wrap: wrap; gap: 15px; margin-bottom: 20px; padding-bottom: 15px; border-bottom: 1px solid #333;';

    // Busca
    var searchInput = document.createElement('input');
    searchInput.type = 'text';
    searchInput.placeholder = 'Buscar por @usuário...';
    searchInput.style = 'flex: 1; min-width: 200px; padding: 10px 15px; border-radius: 20px; border: 1px solid #333; background: #000; color: white;';
    searchInput.oninput = debounce(function () {
      currentFilter.search = searchInput.value;
      currentPage = 1;
      updateGalleryContent();
    }, 250);
    toolbar.appendChild(searchInput);

    // Ordenação
    var sortContainer = document.createElement('div');
    sortContainer.style = 'display: flex; align-items: center; gap: 8px;';
    var sortLabel = document.createElement('span');
    sortLabel.innerText = 'Ordenar por:';
    sortLabel.style = 'color: #888; font-size: 13px;';
    var sortSelect = document.createElement('select');
    sortSelect.style = 'padding: 10px 15px; border-radius: 20px; border: 1px solid #333; background: #000; color: white; cursor: pointer;';
    sortSelect.innerHTML = "\n            <option value=\"newest_added\">Adicionado (Recente)</option>\n            <option value=\"oldest_added\">Adicionado (Antigo)</option>\n            <option value=\"newest_post\">Postado (Recente)</option>\n            <option value=\"oldest_post\">Postado (Antigo)</option>\n            <option value=\"favorites_first\">Favoritos</option>\n            <option value=\"most_images\">Mais Fotos</option>\n        ";
    sortSelect.value = currentFilter.sort;
    sortSelect.onchange = function (e) {
      currentFilter.sort = e.target.value;
      currentPage = 1;
      updateGalleryContent();
    };
    sortContainer.appendChild(sortLabel);
    sortContainer.appendChild(sortSelect);
    toolbar.appendChild(sortContainer);

    // Botão gerenciar tags
    var manageTagsBtn = document.createElement('button');
    manageTagsBtn.innerHTML = "".concat(ICON_TAG, " <span>Tags</span>");
    manageTagsBtn.style = 'padding: 10px 20px; border-radius: 20px; border: 1px solid #333; background: #222; color: rgba(255,255,255,0.7); cursor: pointer; display: flex; align-items: center; gap: 6px;';
    manageTagsBtn.onclick = function () {
      return createTagModal(updateGalleryContent);
    };
    toolbar.appendChild(manageTagsBtn);

    // Botão configurações
    var settingsBtn = document.createElement('button');
    settingsBtn.innerHTML = "".concat(ICON_SETTINGS, " <span>Configura\xE7\xF5es</span>");
    settingsBtn.style = 'padding: 10px 20px; border-radius: 20px; border: 1px solid #333; background: #222; color: rgba(255,255,255,0.7); cursor: pointer; display: flex; align-items: center; gap: 6px;';
    settingsBtn.onclick = function () {
      return SettingsModal(updateGalleryContent);
    };
    toolbar.appendChild(settingsBtn);

    // Botão estatísticas
    var statsBtn = document.createElement('button');
    statsBtn.id = 'pinboard-stats-button';
    statsBtn.innerHTML = "".concat(ICON_STATS, " <span>Estat\xEDsticas</span>");
    statsBtn.style = 'padding: 10px 20px; border-radius: 20px; border: 1px solid rgba(29,155,240,0.45); background: linear-gradient(135deg, rgba(29,155,240,0.18), #202734); color: #dbeafe; cursor: pointer; display: flex; align-items: center; gap: 6px; box-shadow: 0 8px 20px rgba(29,155,240,0.08);';
    statsBtn.onmouseenter = function () {
      statsBtn.style.borderColor = '#1d9bf0';
      statsBtn.style.color = 'white';
    };
    statsBtn.onmouseleave = function () {
      statsBtn.style.borderColor = 'rgba(29,155,240,0.45)';
      statsBtn.style.color = '#dbeafe';
    };
    statsBtn.onclick = showStatisticsModal;
    toolbar.appendChild(statsBtn);

    // Bulk Actions Container
    var bulkContainer = document.createElement('div');
    bulkContainer.id = 'pinboard-bulk-actions';
    bulkContainer.style = 'display: none; position: fixed; bottom: 18px; left: 50%; transform: translateX(-50%); z-index: 10000; align-items: center; flex-wrap: wrap; justify-content: center; gap: 10px; width: max-content; max-width: calc(100vw - 24px); padding: 10px 12px; border-radius: 16px; border: 1px solid #2f2f2f; background: rgba(18,18,18,0.92); backdrop-filter: blur(8px); box-shadow: 0 10px 26px rgba(0,0,0,0.45);';
    var bulkInfo = document.createElement('span');
    bulkInfo.id = 'pinboard-bulk-info';
    bulkInfo.style = 'color: #888; font-size: 13px;';
    bulkInfo.innerText = '0 selecionados';

    // Botão Selecionar Tudo - azul
    var bulkSelectAllBtn = document.createElement('button');
    bulkSelectAllBtn.id = 'pinboard-select-all';
    bulkSelectAllBtn.innerHTML = "<span>Selecionar Tudo</span>";
    bulkSelectAllBtn.style = 'padding: 8px 15px; border-radius: 20px; border: 1px solid #1d9bf0; background: transparent; color: #1d9bf0; cursor: pointer; display: flex; align-items: center; gap: 6px;';
    bulkSelectAllBtn.onclick = function () {
      var bookmarks = getBookmarks();
      var filtered = bookmarks;
      if (currentFilter.tags.length > 0) {
        filtered = filtered.filter(function (bookmark) {
          var bookmarkTags = bookmark.tags || [];
          return currentFilter.tags.some(function (tag) {
            return bookmarkTags.includes(tag);
          });
        });
      }
      if (currentFilter.search) {
        var search = currentFilter.search.toLowerCase().replace('@', '');
        filtered = filtered.filter(function (b) {
          return extractHandle(b.postUrl).toLowerCase().includes(search);
        });
      }
      filtered.forEach(function (b) {
        return selectedItems.add(b.id);
      });
      updateGalleryContent();
      updateBulkUI();
      showToast("".concat(filtered.length, " item(s) selecionado(s)"));
    };

    // Botão Limpar Seleção - com ícone de vassoura
    var bulkClearBtn = document.createElement('button');
    bulkClearBtn.innerHTML = "".concat(ICON_BROOM, " <span>Limpar Sele\xE7\xE3o</span>");
    bulkClearBtn.style = 'padding: 8px 15px; border-radius: 20px; border: 1px solid #3a3a3a; background: transparent; color: rgba(255,255,255,0.7); cursor: pointer; display: flex; align-items: center; gap: 6px;';
    bulkClearBtn.onclick = function () {
      selectedItems.clear();
      updateGalleryContent();
      updateBulkUI();
      showToast('Seleção limpa');
    };

    // Botão Gerenciar Tags - azul
    var bulkTagBtn = document.createElement('button');
    bulkTagBtn.innerHTML = "".concat(ICON_TAG, " <span>Gerenciar Tags</span>");
    bulkTagBtn.style = 'padding: 8px 15px; border-radius: 20px; border: 1px solid #1d9bf0; background: transparent; color: #1d9bf0; cursor: pointer; display: flex; align-items: center; gap: 6px;';
    bulkTagBtn.onclick = bulkAddTag;

    // Botão Favoritar - amarelo
    var bulkFavoriteBtn = document.createElement('button');
    bulkFavoriteBtn.id = 'pinboard-bulk-favorite';
    bulkFavoriteBtn.innerHTML = "".concat(ICON_STAR, " <span>Favoritar</span>");
    bulkFavoriteBtn.style = 'padding: 8px 15px; border-radius: 20px; border: 1px solid #f59e0b; background: transparent; color: #f59e0b; cursor: pointer; display: flex; align-items: center; gap: 6px;';
    bulkFavoriteBtn.onclick = bulkFavorite;

    // Botão Download - verde
    var bulkDownloadBtn = document.createElement('button');
    bulkDownloadBtn.innerHTML = "".concat(ICON_DOWNLOAD, " <span>Download</span>");
    bulkDownloadBtn.style = 'padding: 8px 15px; border-radius: 20px; border: 1px solid #22c55e; background: transparent; color: #22c55e; cursor: pointer; display: flex; align-items: center; gap: 6px;';
    bulkDownloadBtn.onclick = downloadSelectedItems;

    // Botão Backup - Telegram
    var bulkBackupBtn = document.createElement('button');
    bulkBackupBtn.innerHTML = "".concat(ICON_TELEGRAM, " <span>Backup</span>");
    bulkBackupBtn.style = 'padding: 8px 15px; border-radius: 20px; border: 1px solid #2196f3; background: transparent; color: #2196f3; cursor: pointer; display: flex; align-items: center; gap: 6px;';
    bulkBackupBtn.onclick = /*#__PURE__*/_asyncToGenerator(/*#__PURE__*/_regenerator().m(function _callee4() {
      var settings, allBookmarks, totalImages, hasDuplicates, idsArray, _iterator3, _step3, _loop2, count, modalText, choice, _iterator4, _step4, _loop, progressInfo, _iterator5, _step5, id, _t4, _t5, _t6;
      return _regenerator().w(function (_context6) {
        while (1) switch (_context6.p = _context6.n) {
          case 0:
            if (!(selectedItems.size === 0)) {
              _context6.n = 1;
              break;
            }
            showToast('Nenhum item selecionado');
            return _context6.a(2);
          case 1:
            settings = getSettings();
            if (!(!settings.telegramToken || !settings.telegramChatId)) {
              _context6.n = 2;
              break;
            }
            showToast('Configure o Token e Chat ID do Telegram primeiro');
            return _context6.a(2);
          case 2:
            // Calcular total de imagens para progresso e checar duplicatas
            allBookmarks = getBookmarks();
            totalImages = 0;
            hasDuplicates = false;
            idsArray = _toConsumableArray(selectedItems);
            _iterator3 = _createForOfIteratorHelper(idsArray);
            _context6.p = 3;
            _loop2 = /*#__PURE__*/_regenerator().m(function _loop2() {
              var id, bm, oldTelegramUrls, bmHasTgBackup, needsBackup;
              return _regenerator().w(function (_context5) {
                while (1) switch (_context5.n) {
                  case 0:
                    id = _step3.value;
                    bm = allBookmarks.find(function (b) {
                      return b.id === id;
                    });
                    if (!(bm !== null && bm !== void 0 && bm.images)) {
                      _context5.n = 2;
                      break;
                    }
                    oldTelegramUrls = bm.telegramUrls || [];
                    bmHasTgBackup = oldTelegramUrls.some(function (u) {
                      return u && (u.startsWith('tg:') || u.startsWith('https://'));
                    });
                    if (bmHasTgBackup) hasDuplicates = true;
                    if (!(bm.mergedImageUrl && bm.mergedImageUrl.startsWith('https://'))) {
                      _context5.n = 1;
                      break;
                    }
                    return _context5.a(2, 1);
                  case 1:
                    // Contar apenas imagens sem backup
                    needsBackup = bm.images.filter(function (_, idx) {
                      var _bm$telegramUrls;
                      var tgUrl = (_bm$telegramUrls = bm.telegramUrls) === null || _bm$telegramUrls === void 0 ? void 0 : _bm$telegramUrls[idx];
                      return !(tgUrl && (tgUrl.startsWith('tg:') || tgUrl.startsWith('https://')));
                    }).length;
                    totalImages += needsBackup;
                  case 2:
                    return _context5.a(2);
                }
              }, _loop2);
            });
            _iterator3.s();
          case 4:
            if ((_step3 = _iterator3.n()).done) {
              _context6.n = 7;
              break;
            }
            return _context6.d(_regeneratorValues(_loop2()), 5);
          case 5:
            if (!_context6.v) {
              _context6.n = 6;
              break;
            }
            return _context6.a(3, 6);
          case 6:
            _context6.n = 4;
            break;
          case 7:
            _context6.n = 9;
            break;
          case 8:
            _context6.p = 8;
            _t4 = _context6.v;
            _iterator3.e(_t4);
          case 9:
            _context6.p = 9;
            _iterator3.f();
            return _context6.f(9);
          case 10:
            if (!(totalImages === 0 && !hasDuplicates)) {
              _context6.n = 11;
              break;
            }
            count = selectedItems.size;
            showToast(count === 1 ? 'Este item já tem backup!' : 'Todos os itens já têm backup!');
            return _context6.a(2);
          case 11:
            if (!hasDuplicates) {
              _context6.n = 21;
              break;
            }
            modalText = 'Arquivos com backup existente.\\n\\nRe-enviar o backup fará o re-upload de todas as fotos para pegar os IDs corretos. Esteja ciente que isso NÃO apagará as fotos no telegram por limitação de API, deixando sobras no chat.\\n\\nVocê concorda com isso?';
            _context6.n = 12;
            return showChoiceModal(modalText, [{
              label: 'Sim, Re-enviar',
              value: 'continue',
              bg: '#f4212e',
              bold: true
            }, {
              label: 'Cancelar',
              value: 'cancel',
              bg: '#333'
            }]);
          case 12:
            choice = _context6.v;
            if (!(choice !== 'continue')) {
              _context6.n = 13;
              break;
            }
            return _context6.a(2);
          case 13:
            // Se usuário forçou o re-envio, recalcularemos o totalImages baseando no total de imagens em todos os favoritos com duplicatas,
            // já que o `backupBookmarkImages(..., { forceUpload: true })` vai re-alocar tudo
            totalImages = 0;
            _iterator4 = _createForOfIteratorHelper(idsArray);
            _context6.p = 14;
            _loop = /*#__PURE__*/_regenerator().m(function _loop() {
              var id, bm;
              return _regenerator().w(function (_context4) {
                while (1) switch (_context4.n) {
                  case 0:
                    id = _step4.value;
                    bm = allBookmarks.find(function (b) {
                      return b.id === id;
                    });
                    if (!(bm !== null && bm !== void 0 && bm.images)) {
                      _context4.n = 2;
                      break;
                    }
                    if (!(bm.mergedImageUrl && bm.mergedImageUrl.startsWith('https://'))) {
                      _context4.n = 1;
                      break;
                    }
                    return _context4.a(2, 1);
                  case 1:
                    totalImages += bm.images.length;
                  case 2:
                    return _context4.a(2);
                }
              }, _loop);
            });
            _iterator4.s();
          case 15:
            if ((_step4 = _iterator4.n()).done) {
              _context6.n = 18;
              break;
            }
            return _context6.d(_regeneratorValues(_loop()), 16);
          case 16:
            if (!_context6.v) {
              _context6.n = 17;
              break;
            }
            return _context6.a(3, 17);
          case 17:
            _context6.n = 15;
            break;
          case 18:
            _context6.n = 20;
            break;
          case 19:
            _context6.p = 19;
            _t5 = _context6.v;
            _iterator4.e(_t5);
          case 20:
            _context6.p = 20;
            _iterator4.f();
            return _context6.f(20);
          case 21:
            // Objeto mutável para rastrear progresso entre bookmarks
            progressInfo = {
              current: 0,
              total: totalImages
            };
            _iterator5 = _createForOfIteratorHelper(idsArray);
            _context6.p = 22;
            _iterator5.s();
          case 23:
            if ((_step5 = _iterator5.n()).done) {
              _context6.n = 25;
              break;
            }
            id = _step5.value;
            _context6.n = 24;
            return backupBookmarkImages(id, {
              isManual: true,
              progressInfo: progressInfo,
              forceUpload: hasDuplicates
            });
          case 24:
            _context6.n = 23;
            break;
          case 25:
            _context6.n = 27;
            break;
          case 26:
            _context6.p = 26;
            _t6 = _context6.v;
            _iterator5.e(_t6);
          case 27:
            _context6.p = 27;
            _iterator5.f();
            return _context6.f(27);
          case 28:
            selectedItems.clear();
            showToast('Backup concluído!');
            updateGalleryContent();
            updateBulkUI();
          case 29:
            return _context6.a(2);
        }
      }, _callee4, null, [[22, 26, 27, 28], [14, 19, 20, 21], [3, 8, 9, 10]]);
    }));

    // Botão Excluir
    var bulkDelBtn = document.createElement('button');
    bulkDelBtn.innerHTML = "".concat(ICON_TRASH, " <span>Excluir</span>");
    bulkDelBtn.style = 'padding: 8px 15px; border-radius: 20px; border: 1px solid #f4212e; background: transparent; color: #f4212e; cursor: pointer; display: flex; align-items: center; gap: 6px;';
    bulkDelBtn.onclick = bulkDelete;
    bulkContainer.appendChild(bulkInfo);
    bulkContainer.appendChild(bulkSelectAllBtn);
    bulkContainer.appendChild(bulkClearBtn);
    bulkContainer.appendChild(bulkTagBtn);
    bulkContainer.appendChild(bulkFavoriteBtn);
    bulkContainer.appendChild(bulkDownloadBtn);
    bulkContainer.appendChild(bulkBackupBtn);
    bulkContainer.appendChild(bulkDelBtn);
    modal.appendChild(toolbar);

    // Tag filters
    var tagFilters = document.createElement('div');
    tagFilters.id = 'pinboard-tag-filters';
    tagFilters.style = 'width: 100%; max-width: 1200px; display: flex; flex-wrap: wrap; gap: 10px; margin-bottom: 20px;';
    modal.appendChild(tagFilters);

    // Container
    var container = document.createElement('div');
    container.id = 'pinboard-container';
    container.style = 'display: grid; grid-template-columns: repeat(auto-fill, minmax(280px, 1fr)); gap: 20px; width: 100%; max-width: 1200px; align-items: start;';
    modal.appendChild(container);

    // Bulk actions flutuante para facilitar uso durante scroll
    modal.appendChild(bulkContainer);
    modal.addEventListener('scroll', function () {
      if (modal.scrollTop + modal.clientHeight >= modal.scrollHeight - 300) {
        if (currentPage * ITEMS_PER_PAGE < filteredCount) {
          currentPage++;
          updateGalleryContent();
        }
      }
    });
    document.body.appendChild(modal);
    currentPage = 1;
    updateGalleryContent();
  }
