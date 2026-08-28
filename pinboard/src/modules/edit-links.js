  function showEditLinksModal(_x13, _x14) {
    return _showEditLinksModal.apply(this, arguments);
  } // ==================== PREVIEW POPUP ====================
  function _showEditLinksModal() {
    _showEditLinksModal = _asyncToGenerator(/*#__PURE__*/_regenerator().m(function _callee13(bookmark, onSave) {
      var overlay, modal, header, headerTop, titleSection, titleRow, iconCircle, title, subtitle, closeX, body, editedImages, hasChanges, urlContainer, renderUrls, addBtn, footer, warning, btnRow, cancelBtn, saveBtn;
      return _regenerator().w(function (_context15) {
        while (1) switch (_context15.n) {
          case 0:
            renderUrls = function _renderUrls() {
              urlContainer.innerHTML = '';
              if (editedImages.length === 0) {
                var emptyState = document.createElement('div');
                emptyState.style = 'text-align: center; padding: 30px; color: #555;';
                emptyState.innerHTML = "\n                    <svg xmlns=\"http://www.w3.org/2000/svg\" width=\"48\" height=\"48\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.5\" stroke-linecap=\"round\" stroke-linejoin=\"round\" style=\"margin-bottom: 12px; opacity: 0.5;\"><rect width=\"18\" height=\"18\" x=\"3\" y=\"3\" rx=\"2\" ry=\"2\"/><circle cx=\"9\" cy=\"9\" r=\"2\"/><path d=\"m21 15-3.086-3.086a2 2 0 0 0-2.828 0L6 21\"/></svg>\n                    <p style=\"margin: 0; font-size: 14px;\">Nenhuma imagem adicionada</p>\n                ";
                urlContainer.appendChild(emptyState);
                return;
              }
              editedImages.forEach(function (url, idx) {
                var card = document.createElement('div');
                card.style = "\n                    background: #1e2126; border: 1px solid #2a2a2a; border-radius: 12px;\n                    padding: 14px; display: flex; gap: 12px; align-items: center;\n                    transition: all 0.2s; animation: ruleSlideIn 0.2s ease;\n                ";
                card.onmouseenter = function () {
                  card.style.borderColor = '#3a3a3a';
                  card.style.background = '#252830';
                };
                card.onmouseleave = function () {
                  card.style.borderColor = '#2a2a2a';
                  card.style.background = '#1e2126';
                };

                // Thumbnail preview
                var thumbContainer = document.createElement('div');
                thumbContainer.style = "\n                    width: 60px; height: 60px; border-radius: 8px; overflow: hidden;\n                    background: #15181c; flex-shrink: 0; position: relative;\n                ";
                var isVideo = (url || '').toLowerCase().includes('.mp4');
                var thumb = document.createElement(isVideo ? 'video' : 'img');
                if (isVideo) {
                  thumb.muted = true;
                  thumb.loop = true;
                  thumb.autoplay = getSettings().autoplayVideos !== false;
                  thumb.setAttribute('playsinline', '');
                }
                thumb.src = formatTwitterUrl(url) || '';
                thumb.style = 'width: 100%; height: 100%; object-fit: cover;';
                thumb.onerror = function () {
                  thumbContainer.innerHTML = "\n                        <div style=\"width: 100%; height: 100%; display: flex; align-items: center; justify-content: center; background: #2a2a2a;\">\n                            <svg xmlns=\"http://www.w3.org/2000/svg\" width=\"24\" height=\"24\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"#555\" stroke-width=\"2\"><rect width=\"18\" height=\"18\" x=\"3\" y=\"3\" rx=\"2\" ry=\"2\"/><circle cx=\"9\" cy=\"9\" r=\"2\"/><path d=\"m21 15-3.086-3.086a2 2 0 0 0-2.828 0L6 21\"/></svg>\n                        </div>\n                    ";
                };
                thumbContainer.appendChild(thumb);

                // Número do índice
                var indexBadge = document.createElement('div');
                indexBadge.innerText = idx + 1;
                indexBadge.style = "\n                    position: absolute; top: 4px; left: 4px;\n                    background: rgba(0,0,0,0.7); color: white;\n                    font-size: 10px; font-weight: bold;\n                    padding: 2px 6px; border-radius: 4px;\n                ";
                thumbContainer.appendChild(indexBadge);
                card.appendChild(thumbContainer);

                // Input container
                var inputContainer = document.createElement('div');
                inputContainer.style = 'flex: 1; display: flex; flex-direction: column; gap: 6px; min-width: 0;';
                var inputLabel = document.createElement('label');
                inputLabel.innerText = "Imagem ".concat(idx + 1);
                inputLabel.style = 'color: #888; font-size: 11px; font-weight: 500;';
                inputContainer.appendChild(inputLabel);
                var input = document.createElement('input');
                input.type = 'text';
                input.value = url;
                input.placeholder = 'Cole a URL da imagem...';
                input.style = "\n                    width: 100%; padding: 10px 12px; border-radius: 8px;\n                    border: 1px solid #333; background: #15181c; color: white;\n                    font-size: 12px; font-family: monospace; box-sizing: border-box;\n                    transition: border-color 0.2s, box-shadow 0.2s;\n                ";
                input.onfocus = function () {
                  input.style.borderColor = '#1d9bf0';
                  input.style.boxShadow = '0 0 0 3px rgba(29,155,240,0.15)';
                };
                input.onblur = function () {
                  input.style.borderColor = '#333';
                  input.style.boxShadow = 'none';
                };
                input.oninput = function () {
                  editedImages[idx] = input.value.trim();
                  hasChanges = true;
                  // Atualizar thumbnail
                  if (input.value.trim()) {
                    thumb.src = formatTwitterUrl(input.value.trim());
                  }
                };
                inputContainer.appendChild(input);
                card.appendChild(inputContainer);

                // Botões de ação
                var actionsContainer = document.createElement('div');
                actionsContainer.style = 'display: flex; gap: 6px; flex-shrink: 0;';

                // Botão de abrir em nova aba
                var openBtn = document.createElement('button');
                openBtn.innerHTML = ICON_EXTERNAL_LINK;
                openBtn.title = 'Abrir em nova aba';
                openBtn.style = "\n                    background: transparent; border: 1px solid #333; color: #666;\n                    padding: 10px; border-radius: 8px; cursor: pointer; display: flex;\n                    transition: all 0.2s;\n                ";
                openBtn.onmouseenter = function () {
                  openBtn.style.borderColor = '#1d9bf0';
                  openBtn.style.color = '#1d9bf0';
                };
                openBtn.onmouseleave = function () {
                  openBtn.style.borderColor = '#333';
                  openBtn.style.color = '#666';
                };
                openBtn.onclick = function () {
                  if (input.value.trim()) window.open(formatTwitterUrl(input.value.trim()), '_blank');
                };
                actionsContainer.appendChild(openBtn);

                // Botão de remover
                var removeBtn = document.createElement('button');
                removeBtn.innerHTML = ICON_TRASH;
                removeBtn.title = 'Remover imagem';
                removeBtn.style = "\n                    background: transparent; border: 1px solid #333; color: #666;\n                    padding: 10px; border-radius: 8px; cursor: pointer; display: flex;\n                    transition: all 0.2s;\n                ";
                removeBtn.onmouseenter = function () {
                  removeBtn.style.borderColor = '#f4212e';
                  removeBtn.style.color = '#f4212e';
                  removeBtn.style.background = 'rgba(244,33,46,0.1)';
                };
                removeBtn.onmouseleave = function () {
                  removeBtn.style.borderColor = '#333';
                  removeBtn.style.color = '#666';
                  removeBtn.style.background = 'transparent';
                };
                removeBtn.onclick = function () {
                  editedImages.splice(idx, 1);
                  hasChanges = true;
                  renderUrls();
                };
                actionsContainer.appendChild(removeBtn);
                card.appendChild(actionsContainer);
                urlContainer.appendChild(card);
              });
            };
            overlay = document.createElement('div');
            overlay.setAttribute('data-pinboard-overlay', 'true');
            overlay.style = "\n            position: fixed; top: 0; left: 0; width: 100%; height: 100%;\n            background: rgba(0,0,0,0.85); z-index: 10001;\n            display: flex; justify-content: center; align-items: center;\n            animation: fadeIn 0.2s ease;\n        ";
            modal = document.createElement('div');
            modal.style = "\n            background: linear-gradient(145deg, #15181c 0%, #1a1d21 100%);\n            padding: 0; border-radius: 20px;\n            width: 650px; max-width: 95%; max-height: 85vh;\n            color: white; border: 1px solid #2a2a2a;\n            position: relative; display: flex; flex-direction: column;\n            box-shadow: 0 25px 50px -12px rgba(0,0,0,0.5);\n            animation: slideUp 0.3s ease;\n        ";

            // Header do modal
            header = document.createElement('div');
            header.style = "\n            padding: 25px 25px 20px 25px;\n            border-bottom: 1px solid #2a2a2a;\n            background: linear-gradient(180deg, rgba(29,155,240,0.08) 0%, transparent 100%);\n            flex-shrink: 0;\n        ";
            headerTop = document.createElement('div');
            headerTop.style = 'display: flex; justify-content: space-between; align-items: flex-start;';
            titleSection = document.createElement('div');
            titleRow = document.createElement('div');
            titleRow.style = 'display: flex; align-items: center; gap: 12px; margin-bottom: 8px;';
            iconCircle = document.createElement('div');
            iconCircle.innerHTML = "<svg xmlns=\"http://www.w3.org/2000/svg\" width=\"22\" height=\"22\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M12 20h9\"/><path d=\"M16.5 3.5a2.12 2.12 0 0 1 3 3L7 19l-4 1 1-4Z\"/></svg>";
            iconCircle.style = "\n            width: 44px; height: 44px; border-radius: 12px;\n            background: linear-gradient(135deg, #1d9bf0 0%, #0d8bd9 100%);\n            display: flex; align-items: center; justify-content: center;\n            box-shadow: 0 4px 12px rgba(29,155,240,0.3);\n        ";
            title = document.createElement('h3');
            title.innerText = 'Editar Links';
            title.style = 'margin: 0; color: white; font-size: 20px; font-weight: 600;';
            titleRow.appendChild(iconCircle);
            titleRow.appendChild(title);
            titleSection.appendChild(titleRow);
            subtitle = document.createElement('p');
            subtitle.innerText = 'Gerencie as URLs das imagens deste bookmark';
            subtitle.style = 'margin: 0; color: #666; font-size: 13px; margin-left: 56px;';
            titleSection.appendChild(subtitle);
            headerTop.appendChild(titleSection);

            // Botão X de fechar
            closeX = document.createElement('button');
            closeX.innerHTML = ICON_X.replace('width="16"', 'width="20"').replace('height="16"', 'height="20"');
            closeX.style = "\n            background: rgba(255,255,255,0.05); border: none; color: #666;\n            cursor: pointer; padding: 10px; border-radius: 10px;\n            display: flex; align-items: center; justify-content: center;\n            transition: all 0.2s;\n        ";
            closeX.onmouseenter = function () {
              closeX.style.color = 'white';
              closeX.style.background = 'rgba(255,255,255,0.1)';
            };
            closeX.onmouseleave = function () {
              closeX.style.color = '#666';
              closeX.style.background = 'rgba(255,255,255,0.05)';
            };
            closeX.onclick = function () {
              return overlay.remove();
            };
            headerTop.appendChild(closeX);
            header.appendChild(headerTop);
            modal.appendChild(header);

            // Corpo do modal
            body = document.createElement('div');
            body.style = 'padding: 25px; overflow-y: auto; flex: 1; min-height: 0;';

            // Estado local das URLs
            editedImages = _toConsumableArray(bookmark.images || []);
            hasChanges = false; // Container das URLs
            urlContainer = document.createElement('div');
            urlContainer.style = 'display: flex; flex-direction: column; gap: 12px;';
            renderUrls();
            body.appendChild(urlContainer);

            // Botão adicionar nova URL
            addBtn = document.createElement('button');
            addBtn.innerHTML = "\n            <svg xmlns=\"http://www.w3.org/2000/svg\" width=\"18\" height=\"18\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M12 5v14\"/><path d=\"M5 12h14\"/></svg>\n            <span>Adicionar Nova Imagem</span>\n        ";
            addBtn.style = "\n            width: 100%; margin-top: 16px; padding: 14px;\n            background: transparent; border: 2px dashed #333;\n            border-radius: 12px; color: #666; cursor: pointer;\n            display: flex; align-items: center; justify-content: center; gap: 8px;\n            font-size: 14px; transition: all 0.2s;\n        ";
            addBtn.onmouseenter = function () {
              addBtn.style.borderColor = '#1d9bf0';
              addBtn.style.color = '#1d9bf0';
              addBtn.style.background = 'rgba(29,155,240,0.05)';
            };
            addBtn.onmouseleave = function () {
              addBtn.style.borderColor = '#333';
              addBtn.style.color = '#666';
              addBtn.style.background = 'transparent';
            };
            addBtn.onclick = function () {
              editedImages.push('');
              hasChanges = true;
              renderUrls();
              // Scroll to bottom
              setTimeout(function () {
                return body.scrollTop = body.scrollHeight;
              }, 100);
            };
            body.appendChild(addBtn);
            modal.appendChild(body);

            // Footer com aviso e botões
            footer = document.createElement('div');
            footer.style = 'padding: 20px 25px; border-top: 1px solid #2a2a2a; background: #15181c; flex-shrink: 0;';

            // Aviso sobre backup do Telegram - AMARELO para chamar atenção
            if (bookmark.telegramUrls && bookmark.telegramUrls.some(function (u) {
              return u && (u.startsWith('tg:') || u.startsWith('https://'));
            })) {
              warning = document.createElement('div');
              warning.innerHTML = "\n                <div style=\"display: flex; align-items: center; gap: 10px;\">\n                    <svg xmlns=\"http://www.w3.org/2000/svg\" width=\"20\" height=\"20\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"#eab308\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3\"/><path d=\"M12 9v4\"/><path d=\"M12 17h.01\"/></svg>\n                    <div>\n                        <div style=\"color: #eab308; font-size: 13px; font-weight: 500;\">Backup detectado</div>\n                        <div style=\"color: #a3a310; font-size: 11px;\">Editar links invalidar\xE1 os backups atuais do Telegram</div>\n                    </div>\n                </div>\n            ";
              warning.style = "\n                background: rgba(234,179,8,0.1); border: 1px solid rgba(234,179,8,0.3);\n                border-radius: 10px; padding: 12px 14px; margin-bottom: 16px;\n            ";
              footer.appendChild(warning);
            }

            // Botões de ação
            btnRow = document.createElement('div');
            btnRow.style = 'display: flex; gap: 12px;';
            cancelBtn = document.createElement('button');
            cancelBtn.innerText = 'Cancelar';
            cancelBtn.style = "\n            flex: 1; background: #2a2a2a; color: white; border: none;\n            padding: 12px 20px; border-radius: 10px; cursor: pointer;\n            font-size: 14px; font-weight: 500; transition: all 0.2s;\n            text-align: center;\n        ";
            cancelBtn.onmouseenter = function () {
              cancelBtn.style.background = '#3a3a3a';
            };
            cancelBtn.onmouseleave = function () {
              cancelBtn.style.background = '#2a2a2a';
            };
            cancelBtn.onclick = function () {
              return overlay.remove();
            };
            btnRow.appendChild(cancelBtn);
            saveBtn = document.createElement('button');
            saveBtn.innerText = 'Salvar';
            saveBtn.style = "\n            flex: 1; background: #1d9bf0; color: white; border: none;\n            padding: 12px 20px; border-radius: 10px; cursor: pointer;\n            font-size: 14px; font-weight: 600; transition: all 0.2s;\n            text-align: center;\n        ";
            saveBtn.onmouseenter = function () {
              saveBtn.style.background = '#1a8cd8';
            };
            saveBtn.onmouseleave = function () {
              saveBtn.style.background = '#1d9bf0';
            };
            saveBtn.onclick = /*#__PURE__*/_asyncToGenerator(/*#__PURE__*/_regenerator().m(function _callee12() {
              var cleanedImages, oldTelegramUrls, hasOldBackups, keepOldBackups, choice, bookmarks, idx;
              return _regenerator().w(function (_context14) {
                while (1) switch (_context14.n) {
                  case 0:
                    // Filtrar URLs vazias
                    cleanedImages = editedImages.filter(function (u) {
                      return u && u.trim() !== '';
                    });
                    if (!(cleanedImages.length === 0)) {
                      _context14.n = 1;
                      break;
                    }
                    showToast('Adicione pelo menos uma URL');
                    return _context14.a(2);
                  case 1:
                    // Verificar se há backups antigos que precisam ser tratados
                    oldTelegramUrls = bookmark.telegramUrls || [];
                    hasOldBackups = oldTelegramUrls.some(function (u) {
                      return u && (u.startsWith('tg:') || u.startsWith('https://'));
                    });
                    keepOldBackups = false;
                    if (!(hasChanges && hasOldBackups)) {
                      _context14.n = 4;
                      break;
                    }
                    _context14.n = 2;
                    return showChoiceModal('O que fazer com os backups antigos no Telegram?', [{
                      label: 'Limpar referências locais',
                      value: 'delete',
                      bg: '#f4212e',
                      bold: true
                    }, {
                      label: 'Manter referências',
                      value: 'keep',
                      bg: '#333'
                    }, {
                      label: 'Cancelar',
                      value: 'cancel',
                      color: '#888'
                    }]);
                  case 2:
                    choice = _context14.v;
                    if (!(choice === 'cancel' || choice === null)) {
                      _context14.n = 3;
                      break;
                    }
                    return _context14.a(2);
                  case 3:
                    if (choice === 'keep') keepOldBackups = true;
                  case 4:
                    // Atualizar bookmark
                    bookmarks = getBookmarks();
                    idx = bookmarks.findIndex(function (b) {
                      return b.id === bookmark.id;
                    });
                    if (idx !== -1) {
                      // Normalizar URLs para 4k
                      bookmarks[idx].images = cleanedImages.map(formatTwitterUrl);
                      // Limpar telegramUrls pois o conteúdo mudou (salvo se o usuário pediu para manter)
                      if (hasChanges && !keepOldBackups) {
                        bookmarks[idx].telegramUrls = [];
                      }
                      saveBookmarks(bookmarks);
                      showToast('Links atualizados com sucesso');
                    }
                    overlay.remove();
                    if (onSave) onSave();
                  case 5:
                    return _context14.a(2);
                }
              }, _callee12);
            }));
            btnRow.appendChild(saveBtn);
            footer.appendChild(btnRow);
            modal.appendChild(footer);
            overlay.appendChild(modal);
            overlay.onclick = function (e) {
              if (e.target === overlay) overlay.remove();
            };
            document.body.appendChild(overlay);
          case 1:
            return _context15.a(2);
        }
      }, _callee13);
    }));
    return _showEditLinksModal.apply(this, arguments);
  }
  var previewEl = null;
