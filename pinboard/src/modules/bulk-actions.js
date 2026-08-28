  // ==================== BULK ACTIONS ====================
  function updateBulkUI() {
    var bulkContainer = document.getElementById('pinboard-bulk-actions');
    var bulkInfo = document.getElementById('pinboard-bulk-info');
    var bulkFavoriteBtn = document.getElementById('pinboard-bulk-favorite');
    if (bulkContainer && bulkInfo) {
      var count = selectedItems.size;
      if (count > 0) {
        bulkContainer.style.display = 'flex';
        bulkInfo.innerText = count === 1 ? '1 item selecionado' : "".concat(count, " itens selecionados");
        if (bulkFavoriteBtn) {
          var bookmarks = getBookmarks();
          var selectedBookmarks = bookmarks.filter(function (b) {
            return selectedItems.has(b.id);
          });
          var allFavorited = selectedBookmarks.length > 0 && selectedBookmarks.every(function (b) {
            return !!b.isFavorite;
          });
          if (allFavorited) {
            bulkFavoriteBtn.innerHTML = "".concat(ICON_STAR, " <span>Desfavoritar</span>");
            bulkFavoriteBtn.style.borderColor = '#f59e0b';
            bulkFavoriteBtn.style.color = '#f59e0b';
          } else {
            bulkFavoriteBtn.innerHTML = "".concat(ICON_STAR, " <span>Favoritar</span>");
            bulkFavoriteBtn.style.borderColor = '#f59e0b';
            bulkFavoriteBtn.style.color = '#f59e0b';
          }
        }
      } else {
        bulkContainer.style.display = 'none';
        if (bulkFavoriteBtn) {
          bulkFavoriteBtn.innerHTML = "".concat(ICON_STAR, " <span>Favoritar</span>");
        }
      }
    }
  }
  function bulkDelete() {
    if (selectedItems.size === 0) return;
    var count = selectedItems.size;
    showConfirmModal("Deseja excluir ".concat(count, " bookmark(s)?"), function () {
      var bookmarks = getBookmarks().filter(function (b) {
        return !selectedItems.has(b.id);
      });
      saveBookmarks(bookmarks);
      selectedItems.clear();
      updateGalleryContent();
      updateBulkUI();
      showToast("".concat(count, " bookmark(s) exclu\xEDdo(s)"));
    });
  }
  function bulkFavorite() {
    if (selectedItems.size === 0) return;
    var bookmarks = getBookmarks();
    var selectedBookmarks = bookmarks.filter(function (b) {
      return selectedItems.has(b.id);
    });
    var allFavorited = selectedBookmarks.length > 0 && selectedBookmarks.every(function (b) {
      return !!b.isFavorite;
    });
    var changed = 0;
    bookmarks.forEach(function (bookmark) {
      if (!selectedItems.has(bookmark.id)) return;
      if (allFavorited) {
        if (bookmark.isFavorite) {
          bookmark.isFavorite = false;
          changed++;
        }
      } else if (!bookmark.isFavorite) {
        bookmark.isFavorite = true;
        changed++;
      }
    });
    if (changed === 0) {
      selectedItems.clear();
      updateGalleryContent();
      updateBulkUI();
      showToast(allFavorited ? 'Itens já estavam desfavoritados' : 'Itens já estavam favoritados');
      return;
    }
    saveBookmarks(bookmarks);
    selectedItems.clear();
    updateGalleryContent();
    updateBulkUI();
    if (allFavorited) {
      showToast(changed === 1 ? '1 item desfavoritado' : "".concat(changed, " itens desfavoritados"));
    } else {
      showToast(changed === 1 ? '1 item favoritado' : "".concat(changed, " itens favoritados"));
    }
  }
  function bulkAddTag() {
    if (selectedItems.size === 0) return;
    var tags = getTags();
    if (tags.length === 0) {
      alert('Nenhuma tag disponível. Crie uma primeiro!');
      return;
    }

    // Encontrar tags comuns a TODOS os itens selecionados
    var bookmarks = getBookmarks();
    var selectedBookmarks = bookmarks.filter(function (b) {
      return selectedItems.has(b.id);
    });
    var commonTags = new Set();
    tags.forEach(function (tag) {
      if (selectedBookmarks.every(function (b) {
        return (b.tags || []).includes(tag);
      })) {
        commonTags.add(tag);
      }
    });
    var overlay = document.createElement('div');
    overlay.setAttribute('data-pinboard-overlay', 'true');
    overlay.style = "\n            position: fixed; top: 0; left: 0; width: 100%; height: 100%;\n            background: rgba(0,0,0,0.8); z-index: 10001;\n            display: flex; justify-content: center; align-items: center;\n        ";
    var modal = document.createElement('div');
    modal.style = "\n            background: #15181c; padding: 25px; border-radius: 16px;\n            width: 400px; max-width: 90%; color: white; border: 1px solid #333;\n        ";
    var title = document.createElement('h3');
    title.innerText = "Gerenciar Tags (".concat(selectedItems.size, " item(s))");
    title.style = 'margin: 0 0 10px 0; color: #1d9bf0;';
    modal.appendChild(title);
    var hint = document.createElement('p');
    hint.innerText = 'Clique para adicionar/remover tag de todos os selecionados';
    hint.style = 'margin: 0 0 20px 0; color: #888; font-size: 12px;';
    modal.appendChild(hint);
    var tagContainer = document.createElement('div');
    tagContainer.style = 'display: flex; flex-wrap: wrap; gap: 10px; margin-bottom: 20px;';
    var selectedTags = new Set(commonTags);
    tags.forEach(function (tag) {
      var chip = document.createElement('button');
      chip.innerText = tag;
      var isSelected = selectedTags.has(tag);
      chip.style = "\n                padding: 8px 16px; border-radius: 20px; border: 1px solid #333;\n                cursor: pointer; transition: all 0.2s;\n                background: ".concat(isSelected ? '#1d9bf0' : '#222', ";\n                color: ").concat(isSelected ? 'white' : '#888', ";\n            ");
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
    var btnRow = document.createElement('div');
    btnRow.style = 'display: flex; gap: 10px;';
    var applyBtn = document.createElement('button');
    applyBtn.innerText = 'Aplicar';
    applyBtn.style = 'flex: 1; background: #1d9bf0; color: white; border: none; padding: 12px; border-radius: 8px; cursor: pointer; text-align: center;';
    applyBtn.onclick = function () {
      var count = selectedItems.size;
      var bks = getBookmarks();
      var added = 0,
        removed = 0;
      bks.forEach(function (b) {
        if (selectedItems.has(b.id)) {
          if (!b.tags) b.tags = [];

          // Adicionar novas tags
          selectedTags.forEach(function (tag) {
            if (!b.tags.includes(tag)) {
              b.tags.push(tag);
              added++;
            }
          });

          // Remover tags desmarcadas (que estavam em commonTags)
          commonTags.forEach(function (tag) {
            if (!selectedTags.has(tag) && b.tags.includes(tag)) {
              b.tags = b.tags.filter(function (t) {
                return t !== tag;
              });
              removed++;
            }
          });
        }
      });
      saveBookmarks(bks);
      selectedItems.clear();
      overlay.remove();
      updateGalleryContent();
      updateBulkUI();
      var msg = 'Tags atualizadas';
      if (added > 0 && removed > 0) msg = "".concat(added, " tag(s) adicionada(s), ").concat(removed, " removida(s)");else if (added > 0) msg = "".concat(added, " tag(s) adicionada(s)");else if (removed > 0) msg = "".concat(removed, " tag(s) removida(s)");
      showToast(msg);
    };
    var cancelBtn = document.createElement('button');
    cancelBtn.innerText = 'Cancelar';
    cancelBtn.style = 'flex: 1; background: #333; color: white; border: none; padding: 12px; border-radius: 8px; cursor: pointer; text-align: center;';
    cancelBtn.onclick = function () {
      return overlay.remove();
    };
    btnRow.appendChild(cancelBtn);
    btnRow.appendChild(applyBtn);
    modal.appendChild(btnRow);
    overlay.appendChild(modal);
    overlay.onclick = function (e) {
      if (e.target === overlay) overlay.remove();
    };
    document.body.appendChild(overlay);
  }
