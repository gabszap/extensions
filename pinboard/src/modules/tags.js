  // ==================== TAG MANAGEMENT ======================================
  function createTagModal(onSave) {
    var overlay = document.createElement('div');
    overlay.setAttribute('data-pinboard-overlay', 'true');
    overlay.style = "\n            position: fixed; top: 0; left: 0; width: 100%; height: 100%;\n            background: rgba(0,0,0,0.8); z-index: 10001;\n            display: flex; justify-content: center; align-items: center;\n            font-family: ".concat(LOCAL_FONT_STACK, ";\n        ");
    var modal = document.createElement('div');
    modal.style = "\n            background: #15181c; padding: 25px; border-radius: 16px;\n            width: 450px; max-width: 90%; color: white; border: 1px solid #333;\n            position: relative;\n        ";

    // Botão X no canto superior direito
    var closeX = document.createElement('button');
    closeX.innerHTML = ICON_X;
    closeX.style = 'position: absolute; top: 15px; right: 15px; background: transparent; border: none; color: #888; cursor: pointer; padding: 5px; display: flex; align-items: center; justify-content: center;';
    closeX.onclick = function () {
      overlay.remove();
      if (onSave) onSave();
    };
    closeX.onmouseenter = function () {
      return closeX.style.color = 'white';
    };
    closeX.onmouseleave = function () {
      return closeX.style.color = '#888';
    };
    modal.appendChild(closeX);

    // Título com mais destaque
    var title = document.createElement('h3');
    title.innerText = 'Gerenciar Tags';
    title.style = 'margin: 0 0 20px 0; color: #1d9bf0; font-size: 20px; font-weight: 600;';
    modal.appendChild(title);

    // Input para nova tag (inline com botão)
    var inputRow = document.createElement('div');
    inputRow.style = 'display: flex; gap: 10px; margin-bottom: 20px;';
    var input = document.createElement('input');
    input.type = 'text';
    input.placeholder = 'Nova tag...';
    input.style = 'flex: 1; padding: 12px 15px; border-radius: 12px; border: 1px solid #333; background: #1a1a1a; color: white; font-size: 14px;';
    input.onkeypress = function (e) {
      if (e.key === 'Enter') addBtn.click();
    };
    var addBtn = document.createElement('button');
    addBtn.innerHTML = "<span>Criar</span>";
    addBtn.style = 'background: #2d2d2d; color: rgba(255,255,255,0.8); border: 1px solid #444; padding: 12px 18px; border-radius: 12px; cursor: pointer; display: flex; align-items: center; gap: 6px; font-size: 14px;';
    addBtn.onclick = function () {
      var newTag = input.value.trim();
      if (newTag && !getTags().includes(newTag)) {
        saveTags([].concat(_toConsumableArray(getTags()), [newTag]));
        input.value = '';
        renderTags();
      }
    };
    inputRow.appendChild(input);
    inputRow.appendChild(addBtn);
    modal.appendChild(inputRow);

    // Lista de tags como chips horizontais (com drag and drop para reordenar)
    var tagList = document.createElement('div');
    tagList.style = 'display: flex; flex-direction: row; flex-wrap: wrap; gap: 10px; max-height: 300px; overflow-y: auto; padding: 5px 0;';
    var draggedTag = null;
    var draggedElement = null;
    function renderTags() {
      var tags = getTags();
      tagList.innerHTML = '';
      if (tags.length === 0) {
        var emptyMsg = document.createElement('p');
        emptyMsg.innerText = 'Nenhuma tag criada ainda';
        emptyMsg.style = 'color: #666; text-align: center; width: 100%; font-size: 14px; padding: 20px 0;';
        tagList.appendChild(emptyMsg);
        return;
      }
      tags.forEach(function (tag, index) {
        var chip = document.createElement('div');
        chip.draggable = true;
        chip.dataset.tag = tag;
        chip.dataset.index = index;
        chip.style = "\n                    display: flex; align-items: center; gap: 6px;\n                    padding: 8px 14px; background: #2d2d2d; border-radius: 20px;\n                    font-size: 13px; transition: all 0.2s; cursor: grab;\n                    border: 1px solid transparent;\n                ";

        // Ícone grip para arrastar (menor para layout horizontal)
        var gripIcon = document.createElement('span');
        gripIcon.innerHTML = "<svg xmlns=\"http://www.w3.org/2000/svg\" width=\"12\" height=\"12\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><circle cx=\"9\" cy=\"5\" r=\"1\"/><circle cx=\"9\" cy=\"12\" r=\"1\"/><circle cx=\"9\" cy=\"19\" r=\"1\"/><circle cx=\"15\" cy=\"5\" r=\"1\"/><circle cx=\"15\" cy=\"12\" r=\"1\"/><circle cx=\"15\" cy=\"19\" r=\"1\"/></svg>";
        gripIcon.style = 'color: #555; display: flex; align-items: center; flex-shrink: 0;';
        var tagText = document.createElement('span');
        tagText.innerText = tag;
        tagText.style = 'color: #fff; flex: 1;';
        var delBtn = document.createElement('button');
        delBtn.innerHTML = ICON_X.replace('width="16"', 'width="14"').replace('height="16"', 'height="14"');
        delBtn.style = 'background: none; border: none; color: #E57373; cursor: pointer; opacity: 0.5; padding: 2px; display: flex; align-items: center; transition: opacity 0.2s; flex-shrink: 0;';
        delBtn.onmouseenter = function () {
          return delBtn.style.opacity = '1';
        };
        delBtn.onmouseleave = function () {
          return delBtn.style.opacity = '0.5';
        };
        delBtn.onclick = function (e) {
          e.stopPropagation();
          showConfirmModal("Excluir tag \"".concat(tag, "\"?"), function () {
            var updated = getTags().filter(function (t) {
              return t !== tag;
            });
            saveTags(updated);
            var bookmarks = getBookmarks().map(function (b) {
              return _objectSpread(_objectSpread({}, b), {}, {
                tags: (b.tags || []).filter(function (t) {
                  return t !== tag;
                })
              });
            });
            saveBookmarks(bookmarks);
            renderTags();
          });
        };

        // Drag events
        chip.ondragstart = function (e) {
          draggedTag = tag;
          draggedElement = chip;
          chip.style.opacity = '0.5';
          chip.style.cursor = 'grabbing';
          e.dataTransfer.effectAllowed = 'move';
        };
        chip.ondragend = function () {
          chip.style.opacity = '1';
          chip.style.cursor = 'grab';
          draggedTag = null;
          draggedElement = null;
          tagList.querySelectorAll('[data-tag]').forEach(function (el) {
            el.style.borderColor = 'transparent';
            el.style.background = '#2d2d2d';
          });
        };
        chip.ondragover = function (e) {
          e.preventDefault();
          e.dataTransfer.dropEffect = 'move';
          if (chip !== draggedElement) {
            chip.style.borderColor = '#1d9bf0';
            chip.style.background = 'rgba(29,155,240,0.1)';
          }
        };
        chip.ondragleave = function () {
          chip.style.borderColor = 'transparent';
          chip.style.background = '#2d2d2d';
        };
        chip.ondrop = function (e) {
          e.preventDefault();
          chip.style.borderColor = 'transparent';
          chip.style.background = '#2d2d2d';
          if (draggedTag && draggedTag !== tag) {
            var currentTags = getTags();
            var fromIndex = currentTags.indexOf(draggedTag);
            var toIndex = currentTags.indexOf(tag);
            if (fromIndex !== -1 && toIndex !== -1) {
              currentTags.splice(fromIndex, 1);
              currentTags.splice(toIndex, 0, draggedTag);
              saveTags(currentTags);
              renderTags();
              showToast('Tags reordenadas');
            }
          }
        };
        chip.appendChild(gripIcon);
        chip.appendChild(tagText);
        chip.appendChild(delBtn);
        tagList.appendChild(chip);
      });
    }
    renderTags();
    modal.appendChild(tagList);

    // Dica de reordenação
    var reorderHint = document.createElement('div');
    reorderHint.innerHTML = '↕️ Arraste para reordenar';
    reorderHint.style = 'color: #555; font-size: 12px; text-align: center; margin-top: 15px;';
    modal.appendChild(reorderHint);
    overlay.appendChild(modal);
    overlay.onclick = function (e) {
      if (e.target === overlay) {
        overlay.remove();
        if (onSave) onSave();
      }
    };
    document.body.appendChild(overlay);
  }
  function showChoiceModal(message) {
    var choices = arguments.length > 1 && arguments[1] !== undefined ? arguments[1] : [];
    return new Promise(function (resolve) {
      var overlay = document.createElement('div');
      overlay.setAttribute('data-pinboard-overlay', 'true');
      overlay.style = "\n                position: fixed; top: 0; left: 0; width: 100%; height: 100%;\n                background: rgba(0,0,0,0.8); z-index: 10001;\n                display: flex; justify-content: center; align-items: center;\n            ";
      var modal = document.createElement('div');
      modal.style = "\n                background: #15181c; padding: 25px; border-radius: 16px;\n                width: 400px; max-width: 90%; color: white; border: 1px solid #333;\n                text-align: center;\n            ";
      var text = document.createElement('p');
      // Transforma quebras de linha \n em <br> pro texto formatar direito
      text.innerHTML = message.replace(/\\n/g, '<br>');
      text.style = 'margin: 0 0 25px 0; color: #e1e1e1; font-size: 15px; line-height: 1.5;';
      modal.appendChild(text);
      var btnContainer = document.createElement('div');
      btnContainer.style = 'display: flex; flex-direction: column; gap: 10px;';
      choices.forEach(function (choice) {
        var btn = document.createElement('button');
        btn.innerText = choice.label;

        // Tema base
        var bgColor = choice.bg || '#2a2a2a';
        var textColor = choice.color || 'white';
        var fontWeight = choice.bold ? 'bold' : 'normal';
        btn.style = "\n                    width: 100%; padding: 12px; border-radius: 8px; border: 1px solid #333;\n                    background: ".concat(bgColor, "; color: ").concat(textColor, "; font-weight: ").concat(fontWeight, ";\n                    cursor: pointer; transition: all 0.2s; font-size: 14px;\n                ");

        // Hover Effects
        btn.onmouseenter = function () {
          btn.style.filter = 'brightness(1.2)';
          if (bgColor === '#2a2a2a' || bgColor === '#333') btn.style.borderColor = '#555';
        };
        btn.onmouseleave = function () {
          btn.style.filter = 'brightness(1)';
          btn.style.borderColor = '#333';
        };
        btn.onclick = function () {
          resolve(choice.value);
          overlay.remove();
        };
        btnContainer.appendChild(btn);
      });
      modal.appendChild(btnContainer);
      overlay.appendChild(modal);

      // Clicar fora resolve null
      overlay.onclick = function (e) {
        if (e.target === overlay) {
          resolve(null);
          overlay.remove();
        }
      };
      document.body.appendChild(overlay);
    });
  }
  function showTagSelector(bookmark, onUpdate) {
    var overlay = document.createElement('div');
    overlay.setAttribute('data-pinboard-overlay', 'true');
    overlay.style = "\n            position: fixed; top: 0; left: 0; width: 100%; height: 100%;\n            background: rgba(0,0,0,0.8); z-index: 10001;\n            display: flex; justify-content: center; align-items: center;\n        ";
    var modal = document.createElement('div');
    modal.style = "\n            background: #15181c; padding: 25px; border-radius: 16px;\n            width: 350px; max-width: 90%; color: white; border: 1px solid #333;\n        ";
    var title = document.createElement('h3');
    title.innerText = 'Selecionar Tags';
    title.style = 'margin: 0 0 20px 0; color: #1d9bf0;';
    modal.appendChild(title);
    var tags = getTags();
    var selectedTags = new Set(bookmark.tags || []);
    if (tags.length === 0) {
      modal.innerHTML += '<p style="color: #888; text-align: center;">Nenhuma tag disponível. Crie uma primeiro!</p>';
    } else {
      var tagContainer = document.createElement('div');
      tagContainer.style = 'display: flex; flex-wrap: wrap; gap: 10px; margin-bottom: 20px;';
      tags.forEach(function (tag) {
        var chip = document.createElement('button');
        chip.innerText = tag;
        chip.style = "\n                    padding: 8px 16px; border-radius: 20px; border: 1px solid #333;\n                    cursor: pointer; transition: all 0.2s;\n                    background: ".concat(selectedTags.has(tag) ? '#1d9bf0' : '#222', ";\n                    color: ").concat(selectedTags.has(tag) ? 'white' : '#888', ";\n                ");
        chip.onclick = function () {
          if (selectedTags.has(tag)) {
            selectedTags.delete(tag);
            chip.style.background = '#222';
            chip.style.color = '#888';
          } else {
            selectedTags.add(tag);
            chip.style.background = '#1d9bf0';
            chip.style.color = 'white';
          }
        };
        tagContainer.appendChild(chip);
      });
      modal.appendChild(tagContainer);
    }
    var btnRow = document.createElement('div');
    btnRow.style = 'display: flex; gap: 10px;';
    var saveBtn = document.createElement('button');
    saveBtn.innerText = 'Salvar';
    saveBtn.style = 'flex: 1; background: #1d9bf0; color: white; border: none; padding: 12px; border-radius: 8px; cursor: pointer; text-align: center;';
    saveBtn.onclick = function () {
      var bookmarks = getBookmarks();
      var idx = bookmarks.findIndex(function (b) {
        return b.id === bookmark.id;
      });
      if (idx !== -1) {
        bookmarks[idx].tags = Array.from(selectedTags);
        saveBookmarks(bookmarks);
      }
      overlay.remove();
      if (onUpdate) onUpdate();
    };
    var cancelBtn = document.createElement('button');
    cancelBtn.innerText = 'Cancelar';
    cancelBtn.style = 'flex: 1; background: #333; color: white; border: none; padding: 12px; border-radius: 8px; cursor: pointer; text-align: center;';
    cancelBtn.onclick = function () {
      return overlay.remove();
    };
    btnRow.appendChild(cancelBtn);
    btnRow.appendChild(saveBtn);
    modal.appendChild(btnRow);
    overlay.appendChild(modal);
    overlay.onclick = function (e) {
      if (e.target === overlay) overlay.remove();
    };
    document.body.appendChild(overlay);
  }
  function showQuickTagEditor(bookmarkOrId, onUpdate) {
    var bookmark = typeof bookmarkOrId === 'object' ? bookmarkOrId : getBookmarkById(bookmarkOrId);
    if (!bookmark) {
      showToast('Bookmark não encontrado');
      return;
    }
    var existing = document.getElementById('pinboard-quick-tag-popover');
    if (existing) existing.remove();
    var selectedTags = new Set(bookmark.tags || []);
    var popover = document.createElement('div');
    popover.id = 'pinboard-quick-tag-popover';
    popover.style = 'position: fixed; right: 18px; bottom: 88px; z-index: 10005; width: min(360px, calc(100vw - 28px)); max-height: min(520px, calc(100vh - 120px)); overflow-y: auto; background: linear-gradient(145deg, rgba(21,24,28,0.98), rgba(12,18,28,0.98)); color: white; border: 1px solid rgba(29,155,240,0.34); border-radius: 18px; padding: 16px; box-shadow: 0 20px 48px rgba(0,0,0,0.48), 0 0 0 1px rgba(255,255,255,0.04) inset; font-family: ' + LOCAL_FONT_STACK + '; animation: quickTagSlideIn 0.22s ease;';
    var header = document.createElement('div');
    header.style = 'display: flex; align-items: flex-start; justify-content: space-between; gap: 12px; margin-bottom: 12px;';
    var titleWrap = document.createElement('div');
    titleWrap.style = 'display: flex; flex-direction: column; gap: 3px; min-width: 0;';
    var title = document.createElement('strong');
    title.innerText = 'Tags rápidas';
    title.style = 'font-size: 15px; color: #dbeafe; letter-spacing: 0.01em;';
    var subtitle = document.createElement('span');
    subtitle.innerText = 'Aplique tags sem abrir a galeria';
    subtitle.style = 'font-size: 12px; color: #8b98a5;';
    titleWrap.appendChild(title);
    titleWrap.appendChild(subtitle);
    var closeBtn = document.createElement('button');
    closeBtn.innerHTML = ICON_X;
    closeBtn.title = 'Fechar';
    closeBtn.style = 'background: transparent; border: none; color: #8b98a5; width: 30px; height: 30px; border-radius: 9999px; cursor: pointer; display: inline-flex; align-items: center; justify-content: center; flex-shrink: 0;';
    closeBtn.onmouseenter = function () {
      closeBtn.style.background = 'rgba(255,255,255,0.08)';
      closeBtn.style.color = 'white';
    };
    closeBtn.onmouseleave = function () {
      closeBtn.style.background = 'transparent';
      closeBtn.style.color = '#8b98a5';
    };
    closeBtn.onclick = function () {
      popover.remove();
    };
    header.appendChild(titleWrap);
    header.appendChild(closeBtn);
    popover.appendChild(header);
    var chipContainer = document.createElement('div');
    chipContainer.style = 'display: flex; flex-wrap: wrap; gap: 8px; margin-bottom: 12px; max-height: 190px; overflow-y: auto; padding: 2px 0;';
    var renderChips = function renderChips() {
      var tags = getTags();
      chipContainer.innerHTML = '';
      if (tags.length === 0) {
        var empty = document.createElement('div');
        empty.innerText = 'Nenhuma tag criada ainda. Crie a primeira abaixo.';
        empty.style = 'width: 100%; padding: 12px; border-radius: 12px; background: rgba(255,255,255,0.04); color: #8b98a5; font-size: 12px; text-align: center;';
        chipContainer.appendChild(empty);
        return;
      }
      tags.forEach(function (tag) {
        var isSelected = selectedTags.has(tag);
        var chip = document.createElement('button');
        chip.type = 'button';
        chip.innerText = tag;
        chip.style = 'padding: 7px 12px; border-radius: 9999px; border: 1px solid ' + (isSelected ? 'rgba(29,155,240,0.9)' : 'rgba(255,255,255,0.1)') + '; background: ' + (isSelected ? 'rgba(29,155,240,0.95)' : 'rgba(255,255,255,0.055)') + '; color: ' + (isSelected ? 'white' : '#c9d1d9') + '; cursor: pointer; font-size: 12px; font-weight: 700; transition: all 0.16s ease;';
        chip.onclick = function () {
          if (selectedTags.has(tag)) {
            selectedTags.delete(tag);
          } else {
            selectedTags.add(tag);
          }
          renderChips();
        };
        chipContainer.appendChild(chip);
      });
    };
    popover.appendChild(chipContainer);
    var createRow = document.createElement('div');
    createRow.style = 'display: flex; gap: 8px; margin-bottom: 12px;';
    var input = document.createElement('input');
    input.type = 'text';
    input.placeholder = 'Nova tag...';
    input.style = 'flex: 1; min-width: 0; background: rgba(0,0,0,0.36); color: white; border: 1px solid rgba(255,255,255,0.12); border-radius: 12px; padding: 10px 12px; outline: none; font-family: ' + LOCAL_FONT_STACK + ';';
    input.onfocus = function () {
      input.style.borderColor = 'rgba(29,155,240,0.8)';
      input.style.boxShadow = '0 0 0 3px rgba(29,155,240,0.16)';
    };
    input.onblur = function () {
      input.style.borderColor = 'rgba(255,255,255,0.12)';
      input.style.boxShadow = 'none';
    };
    var createBtn = document.createElement('button');
    createBtn.type = 'button';
    createBtn.innerText = 'Criar';
    createBtn.style = 'background: rgba(29,155,240,0.16); color: #8bd0ff; border: 1px solid rgba(29,155,240,0.42); padding: 10px 12px; border-radius: 12px; cursor: pointer; font-weight: 800; font-family: ' + LOCAL_FONT_STACK + ';';
    createBtn.onclick = function () {
      var newTag = addGlobalTagIfNeeded(input.value);
      if (!newTag) return;
      selectedTags.add(newTag);
      input.value = '';
      renderChips();
      input.focus();
    };
    input.onkeydown = function (event) {
      if (event.key !== 'Enter') return;
      event.preventDefault();
      createBtn.click();
    };
    createRow.appendChild(input);
    createRow.appendChild(createBtn);
    popover.appendChild(createRow);
    var actions = document.createElement('div');
    actions.style = 'display: flex; gap: 8px;';
    var clearBtn = document.createElement('button');
    clearBtn.type = 'button';
    clearBtn.innerText = 'Limpar';
    clearBtn.style = 'flex: 1; background: rgba(255,255,255,0.06); color: #c9d1d9; border: 1px solid rgba(255,255,255,0.1); padding: 10px; border-radius: 12px; cursor: pointer; font-weight: 700; font-family: ' + LOCAL_FONT_STACK + ';';
    clearBtn.onclick = function () {
      selectedTags.clear();
      renderChips();
    };
    var saveBtn = document.createElement('button');
    saveBtn.type = 'button';
    saveBtn.innerText = 'Salvar tags';
    saveBtn.style = 'flex: 1.35; background: #1d9bf0; color: white; border: none; padding: 10px; border-radius: 12px; cursor: pointer; font-weight: 800; font-family: ' + LOCAL_FONT_STACK + '; box-shadow: 0 8px 20px rgba(29,155,240,0.25);';
    saveBtn.onclick = function () {
      var updatedBookmark = saveBookmarkTags(bookmark.id, Array.from(selectedTags));
      if (!updatedBookmark) {
        popover.remove();
        showToast('Bookmark não encontrado');
        return;
      }
      bookmark = updatedBookmark;
      popover.remove();
      showToast('Tags atualizadas');
      if (onUpdate) onUpdate(updatedBookmark);
    };
    actions.appendChild(clearBtn);
    actions.appendChild(saveBtn);
    popover.appendChild(actions);
    if (!document.getElementById('pinboard-quick-tag-style')) {
      var style = document.createElement('style');
      style.id = 'pinboard-quick-tag-style';
      style.textContent = '@keyframes quickTagSlideIn { from { opacity: 0; transform: translateY(16px) scale(0.98); } to { opacity: 1; transform: translateY(0) scale(1); } }';
      document.head.appendChild(style);
    }
    renderChips();
    document.body.appendChild(popover);
    setTimeout(function () {
      input.focus();
    }, 40);
  }

