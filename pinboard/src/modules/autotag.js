  // ==================== AUTOTAG MODAL ====================
  function AutotagModal() {
    // Evitar múltiplos modais
    if (document.getElementById('pinboard-autotag-overlay')) return;
    var overlay = document.createElement('div');
    overlay.id = 'pinboard-autotag-overlay';
    overlay.setAttribute('data-pinboard-overlay', 'true');
    overlay.style = "\n            position: fixed; top: 0; left: 0; width: 100%; height: 100%;\n            background: rgba(0, 0, 0, 0.85); z-index: 10002;\n            display: flex; justify-content: center; align-items: center;\n            animation: fadeIn 0.2s ease;\n            font-family: ".concat(LOCAL_FONT_STACK, ";\n        ");

    // Adicionar animações
    if (!document.getElementById('autotag-modal-styles')) {
      var style = document.createElement('style');
      style.id = 'autotag-modal-styles';
      style.textContent = "\n                @keyframes fadeIn {\n                    from { opacity: 0; }\n                    to { opacity: 1; }\n                }\n                @keyframes slideUp {\n                    from { opacity: 0; transform: translateY(20px); }\n                    to { opacity: 1; transform: translateY(0); }\n                }\n                @keyframes ruleSlideIn {\n                    from { opacity: 0; transform: translateX(-10px); }\n                    to { opacity: 1; transform: translateX(0); }\n                }\n                .autotag-rule-card:hover {\n                    border-color: #444 !important;\n                    background: #252525 !important;\n                }\n                .autotag-rule-card .autotag-quick-remove {\n                    opacity: 0.7;\n                    transition: opacity 0.2s, color 0.2s;\n                }\n                .autotag-rule-card:hover .autotag-quick-remove {\n                    opacity: 1;\n                }\n            ";
      document.head.appendChild(style);
    }
    var modal = document.createElement('div');
    modal.style = "\n            background: linear-gradient(145deg, #15181c 0%, #1a1d21 100%);\n            padding: 0; border-radius: 20px;\n            width: 640px; max-width: 95%; max-height: 85vh;\n            color: white; border: 1px solid #2a2a2a;\n            position: relative; overflow: hidden;\n            box-shadow: 0 25px 50px -12px rgba(0, 0, 0, 0.5);\n            animation: slideUp 0.3s ease;\n        ";

    // Header do modal
    var header = document.createElement('div');
    header.style = "\n            padding: 28px 28px 22px 28px;\n            border-bottom: 1px solid #2a2a2a;\n            background: linear-gradient(180deg, rgba(29, 155, 240, 0.1) 0%, transparent 100%);\n        ";
    var headerTop = document.createElement('div');
    headerTop.style = 'display: flex; justify-content: space-between; align-items: flex-start;';
    var titleSection = document.createElement('div');
    var titleRow = document.createElement('div');
    titleRow.style = 'display: flex; align-items: center; gap: 14px; margin-bottom: 8px;';
    var iconCircle = document.createElement('div');
    iconCircle.innerHTML = ICON_USER.replace('width="16"', 'width="22"').replace('height="16"', 'height="22"');
    iconCircle.style = "\n            width: 44px; height: 44px; border-radius: 12px;\n            background: linear-gradient(135deg, #1d9bf0 0%, #0d8bd9 100%);\n            display: flex; align-items: center; justify-content: center;\n            box-shadow: 0 4px 12px rgba(29, 155, 240, 0.3);\n        ";
    var title = document.createElement('h3');
    title.innerText = 'Auto-tag por Pessoa';
    title.style = "margin: 0; color: white; font-size: 22px; font-weight: 650; letter-spacing: -0.01em; font-family: ".concat(LOCAL_FONT_STACK, ";");
    titleRow.appendChild(iconCircle);
    titleRow.appendChild(title);
    titleSection.appendChild(titleRow);
    var subtitle = document.createElement('p');
    subtitle.innerText = 'Configure tags automáticas para usuários específicos';
    subtitle.style = "margin: 0; color: #8b98a5; font-size: 13px; margin-left: 58px; line-height: 1.4; font-family: ".concat(LOCAL_FONT_STACK, ";");
    titleSection.appendChild(subtitle);
    headerTop.appendChild(titleSection);

    // Botão X de fechar
    var closeX = document.createElement('button');
    closeX.innerHTML = ICON_X.replace('width="16"', 'width="20"').replace('height="16"', 'height="20"');
    closeX.style = "\n            background: rgba(255, 255, 255, 0.05); border: none; color: #666;\n            cursor: pointer; padding: 10px; border-radius: 10px;\n            display: flex; align-items: center; justify-content: center;\n            transition: all 0.2s;\n        ";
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
    var body = document.createElement('div');
    body.style = 'padding: 28px; overflow-y: auto; max-height: calc(85vh - 200px);';

    // Seção de adicionar nova regra
    var addSection = document.createElement('div');
    addSection.style = "\n            background: #1e2126; border-radius: 18px; padding: 22px;\n            margin-bottom: 28px; border: 1px solid #2a2a2a;\n        ";
    var addTitle = document.createElement('div');
    addTitle.innerText = 'Adicionar Nova Regra';
    addTitle.style = "color: white; font-size: 14px; font-weight: 650; margin-bottom: 16px; letter-spacing: 0.01em; font-family: ".concat(LOCAL_FONT_STACK, ";");
    addSection.appendChild(addTitle);
    var inputRow = document.createElement('div');
    inputRow.style = 'display: flex; gap: 14px; align-items: flex-start;';

    // Input @username com autocomplete customizado
    var userInputWrapper = document.createElement('div');
    userInputWrapper.style = 'flex: 1; position: relative; min-width: 170px;';
    var userInput = document.createElement('input');
    userInput.type = 'text';
    userInput.placeholder = 'usuario';
    userInput.autocomplete = 'off';
    userInput.style = "\n            width: 100%; height: 50px; padding: 0 16px 0 40px;\n            border-radius: 12px; border: 1px solid #333;\n            background: #2d2d2d; color: white; font-size: 14px;\n            font-family: ".concat(LOCAL_FONT_STACK, ";\n            transition: border-color 0.2s, box-shadow 0.2s;\n            box-sizing: border-box;\n        ");

    // Ícone @ dentro do input
    var atIcon = document.createElement('span');
    atIcon.innerText = '@';
    atIcon.style = "\n            position: absolute; left: 16px; top: 15px;\n            color: #1d9bf0; font-weight: bold; font-size: 14px;\n            pointer-events: none;\n        ";

    // Dropdown customizado
    var dropdown = document.createElement('div');
    dropdown.style = "\n            position: absolute; top: calc(100% + 4px); left: 0; right: 0;\n            background: #1e2126; border: 1px solid #333; border-radius: 12px;\n            max-height: 200px; overflow-y: auto; overflow-x: hidden; z-index: 10005;\n            display: none; box-shadow: 0 8px 24px rgba(0, 0, 0, 0.4);\n        ";

    // Lista de usernames existentes
    var existingUsernames = [];
    getBookmarks().forEach(function (b) {
      var handle = extractHandle(b.postUrl);
      if (handle && !existingUsernames.includes(handle)) {
        existingUsernames.push(handle);
      }
    });
    function renderDropdown() {
      var filter = arguments.length > 0 && arguments[0] !== undefined ? arguments[0] : '';
      dropdown.innerHTML = '';

      // Smart Selector: esconder usuários que já têm regras
      var editingUser = normalizeAutotagUsername(editingUsername).replace('@', '').toLowerCase();
      var existingRuleUsers = getNormalizedAutotagRules().map(function (r) {
        return r.username.replace('@', '').toLowerCase();
      }).filter(function (username) {
        return username !== editingUser;
      });
      var filtered = existingUsernames.filter(function (u) {
        return !existingRuleUsers.includes(u.toLowerCase());
      });
      if (filter) {
        filtered = filtered.filter(function (u) {
          return u.toLowerCase().includes(filter.toLowerCase());
        });
      }
      if (filtered.length === 0) {
        dropdown.style.display = 'none';
        return;
      }
      filtered.forEach(function (username) {
        var item = document.createElement('div');
        item.style = "\n                    padding: 12px 16px; cursor: pointer;\n                    display: flex; align-items: center; gap: 10px;\n                    transition: background 0.15s;\n                    border-bottom: 1px solid #2a2a2a;\n                ";
        item.onmouseenter = function () {
          return item.style.background = '#2d2d2d';
        };
        item.onmouseleave = function () {
          return item.style.background = 'transparent';
        };
        var avatarIcon = document.createElement('div');
        avatarIcon.innerHTML = ICON_USER.replace('width="16"', 'width="16"').replace('height="16"', 'height="16"');
        avatarIcon.style = "\n                    width: 32px; height: 32px; border-radius: 50%;\n                    background: linear-gradient(135deg, #333 0%, #252525 100%);\n                    display: flex; align-items: center; justify-content: center;\n                    color: #888; flex-shrink: 0;\n                ";
        var usernameText = document.createElement('span');
        usernameText.innerHTML = "<span style=\"color: #1d9bf0;\">@</span><span style=\"color: white;\">".concat(username, "</span>");
        usernameText.style = 'font-size: 14px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; flex: 1; min-width: 0;';
        item.appendChild(avatarIcon);
        item.appendChild(usernameText);
        item.onclick = function () {
          userInput.value = username;
          dropdown.style.display = 'none';
          userInput.focus();
        };
        dropdown.appendChild(item);
      });

      // Remove last border
      if (dropdown.lastChild) {
        dropdown.lastChild.style.borderBottom = 'none';
      }
      dropdown.style.display = 'block';
    }
    userInput.onfocus = function () {
      userInput.style.borderColor = '#1d9bf0';
      userInput.style.boxShadow = '0 0 0 3px rgba(29,155,240,0.15)';
      if (existingUsernames.length > 0) {
        renderDropdown(userInput.value);
      }
    };
    userInput.onblur = function () {
      userInput.style.borderColor = '#333';
      userInput.style.boxShadow = 'none';
      // Delay para permitir click no dropdown
      setTimeout(function () {
        return dropdown.style.display = 'none';
      }, 150);
    };
    userInput.oninput = function () {
      renderDropdown(userInput.value);
    };
    userInputWrapper.appendChild(userInput);
    userInputWrapper.appendChild(atIcon);
    userInputWrapper.appendChild(dropdown);

    // Seletor de múltiplas tags
    var tagSelectWrapper = document.createElement('div');
    tagSelectWrapper.style = 'flex: 1.6; position: relative; min-width: 230px;';
    var selectedTags = new Set();
    var editingUsername = null;

    // Container que parece um input com chips
    var tagContainer = document.createElement('div');
    tagContainer.style = "\n            min-height: 50px; padding: 8px 12px;\n            border-radius: 12px; border: 1px solid #333;\n            background: #2d2d2d; color: white; font-size: 14px;\n            font-family: ".concat(LOCAL_FONT_STACK, "; box-sizing: border-box;\n            cursor: pointer; display: flex; flex-wrap: wrap; gap: 6px;\n            align-items: center; transition: border-color 0.2s;\n        ");
    var placeholder = document.createElement('span');
    placeholder.innerText = 'Clique para selecionar tags...';
    placeholder.style = 'color: #666; font-size: 13px;';

    // Dropdown de tags
    var tagDropdown = document.createElement('div');
    tagDropdown.style = "\n            position: absolute; top: calc(100% + 4px); left: 0; right: 0;\n            background: #1e2126; border: 1px solid #333; border-radius: 12px;\n            max-height: 180px; overflow-y: auto; z-index: 10005;\n            display: none; box-shadow: 0 8px 24px rgba(0, 0, 0, 0.4);\n        ";
    function renderTagChips() {
      tagContainer.innerHTML = '';
      if (selectedTags.size === 0) {
        tagContainer.appendChild(placeholder);
        return;
      }
      selectedTags.forEach(function (tag) {
        var chip = document.createElement('div');
        chip.style = "\n                    display: flex; align-items: center; gap: 4px;\n                    background: #1d9bf0; padding: 4px 10px;\n                    border-radius: 14px; font-size: 12px; color: white;\n                ";
        var tagText = document.createElement('span');
        tagText.innerText = tag;
        var removeBtn = document.createElement('button');
        removeBtn.innerHTML = '×';
        removeBtn.style = "\n                    background: none; border: none; color: rgba(255, 255, 255, 0.7);\n                    cursor: pointer; font-size: 14px; padding: 0 2px;\n                    display: flex; align-items: center;\n                ";
        removeBtn.onmouseenter = function () {
          return removeBtn.style.color = 'white';
        };
        removeBtn.onmouseleave = function () {
          return removeBtn.style.color = 'rgba(255,255,255,0.7)';
        };
        removeBtn.onclick = function (e) {
          e.stopPropagation();
          selectedTags.delete(tag);
          renderTagChips();
          renderTagDropdown();
        };
        chip.appendChild(tagText);
        chip.appendChild(removeBtn);
        tagContainer.appendChild(chip);
      });
    }
    function renderTagDropdown() {
      tagDropdown.innerHTML = '';
      var allTags = getTags();
      if (allTags.length === 0) {
        var emptyMsg = document.createElement('div');
        emptyMsg.innerText = 'Nenhuma tag criada ainda';
        emptyMsg.style = 'padding: 16px; color: #666; font-size: 13px; text-align: center;';
        tagDropdown.appendChild(emptyMsg);
        return;
      }
      allTags.forEach(function (tag) {
        var isSelected = selectedTags.has(tag);
        var item = document.createElement('div');
        item.style = "\n                    padding: 12px 16px; cursor: pointer;\n                    display: flex; align-items: center; justify-content: space-between;\n                    transition: background 0.15s;\n                    border-bottom: 1px solid #2a2a2a;\n                    background: ".concat(isSelected ? 'rgba(29,155,240,0.1)' : 'transparent', ";\n                ");
        item.onmouseenter = function () {
          return item.style.background = isSelected ? 'rgba(29,155,240,0.15)' : '#2d2d2d';
        };
        item.onmouseleave = function () {
          return item.style.background = isSelected ? 'rgba(29,155,240,0.1)' : 'transparent';
        };
        var tagText = document.createElement('span');
        tagText.innerText = tag;
        tagText.style = "color: ".concat(isSelected ? '#1d9bf0' : 'white', "; font-size: 14px;");
        var checkIcon = document.createElement('span');
        checkIcon.innerHTML = isSelected ? "<svg xmlns=\"http://www.w3.org/2000/svg\" width=\"18\" height=\"18\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"#1d9bf0\" stroke-width=\"2.5\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M20 6 9 17l-5-5\" /></svg>" : '';
        checkIcon.style = 'display: flex; align-items: center;';
        item.appendChild(tagText);
        item.appendChild(checkIcon);
        item.onclick = function (e) {
          e.stopPropagation();
          if (selectedTags.has(tag)) {
            selectedTags.delete(tag);
          } else {
            selectedTags.add(tag);
          }
          renderTagChips();
          renderTagDropdown();
        };
        tagDropdown.appendChild(item);
      });

      // Remove last border
      if (tagDropdown.lastChild) {
        tagDropdown.lastChild.style.borderBottom = 'none';
      }
    }
    renderTagChips();
    renderTagDropdown();
    var formActionsRow = document.createElement('div');
    formActionsRow.style = 'display: none; gap: 10px; align-items: center; margin-top: 14px;';
    var editStatus = document.createElement('span');
    editStatus.style = "flex: 1; color: #8b98a5; font-size: 12px; font-family: ".concat(LOCAL_FONT_STACK, ";");
    var cancelEditBtn = document.createElement('button');
    cancelEditBtn.innerText = 'Cancelar edição';
    cancelEditBtn.style = "\n            background: transparent; border: 1px solid #3a3f45; color: #d7dbdf;\n            padding: 9px 14px; border-radius: 10px; cursor: pointer;\n            font-size: 13px; font-weight: 600; font-family: ".concat(LOCAL_FONT_STACK, ";\n            transition: all 0.2s;\n        ");
    cancelEditBtn.onmouseenter = function () {
      cancelEditBtn.style.borderColor = '#66727f';
      cancelEditBtn.style.color = 'white';
    };
    cancelEditBtn.onmouseleave = function () {
      cancelEditBtn.style.borderColor = '#3a3f45';
      cancelEditBtn.style.color = '#d7dbdf';
    };
    formActionsRow.appendChild(editStatus);
    formActionsRow.appendChild(cancelEditBtn);
    function setButtonMode(isEditing) {
      if (isEditing) {
        addTitle.innerText = 'Editar Regra Existente';
        addRuleBtn.innerHTML = ICON_CHECK.replace('width="16"', 'width="20"').replace('height="16"', 'height="20"');
        addRuleBtn.title = 'Salvar alterações';
        formActionsRow.style.display = 'flex';
        editStatus.innerText = 'Editando ' + editingUsername + '. Altere o @ e as tags, depois salve.';
        return;
      }
      addTitle.innerText = 'Adicionar Nova Regra';
      addRuleBtn.innerHTML = "<svg xmlns=\"http://www.w3.org/2000/svg\" width=\"20\" height=\"20\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2.5\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M12 5v14\"/><path d=\"M5 12h14\"/></svg>";
      addRuleBtn.title = 'Adicionar regra';
      formActionsRow.style.display = 'none';
      editStatus.innerText = '';
    }
    function resetAutotagForm() {
      editingUsername = null;
      userInput.value = '';
      selectedTags.clear();
      renderTagChips();
      renderTagDropdown();
      setButtonMode(false);
    }
    function editRulesForUsername(username, tags) {
      editingUsername = normalizeAutotagUsername(username);
      userInput.value = editingUsername.replace('@', '');
      selectedTags.clear();
      tags.forEach(function (tag) {
        return selectedTags.add(tag);
      });
      renderTagChips();
      renderTagDropdown();
      setButtonMode(true);
      userInput.focus();
    }
    cancelEditBtn.onclick = resetAutotagForm;
    var tagDropdownOpen = false;
    tagContainer.onclick = function () {
      tagDropdownOpen = !tagDropdownOpen;
      tagDropdown.style.display = tagDropdownOpen ? 'block' : 'none';
      tagContainer.style.borderColor = tagDropdownOpen ? '#1d9bf0' : '#333';
    };

    // Fechar dropdown ao clicar fora
    document.addEventListener('click', function (e) {
      if (!tagSelectWrapper.contains(e.target)) {
        tagDropdownOpen = false;
        tagDropdown.style.display = 'none';
        tagContainer.style.borderColor = '#333';
      }
    });
    tagSelectWrapper.appendChild(tagContainer);
    tagSelectWrapper.appendChild(tagDropdown);

    // Botão adicionar
    var addRuleBtn = document.createElement('button');
    addRuleBtn.innerHTML = "<svg xmlns=\"http://www.w3.org/2000/svg\" width=\"20\" height=\"20\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2.5\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M12 5v14\"/><path d=\"M5 12h14\"/></svg>";
    addRuleBtn.style = "\n            background: linear-gradient(135deg, #1d9bf0 0%, #0d8bd9 100%);\n            border: none; color: white; width: 50px; min-width: 50px; height: 50px;\n            border-radius: 12px; cursor: pointer; font-size: 20px;\n            display: flex; align-items: center; justify-content: center;\n            transition: transform 0.2s, box-shadow 0.2s;\n            box-shadow: 0 4px 12px rgba(29, 155, 240, 0.3);\n        ";
    addRuleBtn.onmouseenter = function () {
      addRuleBtn.style.transform = 'scale(1.05)';
      addRuleBtn.style.boxShadow = '0 6px 16px rgba(29,155,240,0.4)';
    };
    addRuleBtn.onmouseleave = function () {
      addRuleBtn.style.transform = 'scale(1)';
      addRuleBtn.style.boxShadow = '0 4px 12px rgba(29,155,240,0.3)';
    };
    addRuleBtn.onclick = function () {
      var username = userInput.value.trim();
      if (!username) {
        showToast('Digite um @usuário');
        return;
      }
      if (selectedTags.size === 0) {
        showToast('Selecione ao menos uma tag');
        return;
      }

      // Remover @ se o usuário já digitou (pois vamos adicionar)
      username = username.replace(/^@/, '');
      var formattedUsername = '@' + username;
      var previousUsername = editingUsername || formattedUsername;
      if (!editingUsername && getAutotagTagsForUsername(formattedUsername).length > 0) {
        showToast('Este usuário já existe. Use editar para alterar tags.');
        return;
      }
      var result = upsertAutotagRulesForUsername(previousUsername, formattedUsername, Array.from(selectedTags));
      if (!result.saved) {
        if (result.conflict) {
          showToast(result.username + ' já possui regras. Edite esse usuário diretamente para evitar perda de dados.');
          return;
        }
        showToast('Não foi possível salvar a regra');
        return;
      }
      resetAutotagForm();
      renderRules();
      showToast("".concat(result.count, " tag").concat(result.count > 1 ? 's' : '', " salva").concat(result.count > 1 ? 's' : '', " para ").concat(result.username));
    };

    // Enter para adicionar
    userInput.onkeypress = function (e) {
      if (e.key === 'Enter') addRuleBtn.click();
    };
    inputRow.appendChild(userInputWrapper);
    inputRow.appendChild(tagSelectWrapper);
    inputRow.appendChild(addRuleBtn);
    addSection.appendChild(inputRow);
    addSection.appendChild(formActionsRow);

    // Dica
    var hint = document.createElement('div');
    hint.innerHTML = "\uD83D\uDCA1 <span style=\"color: #666;\">Dica: Selecione m\xFAltiplas tags para aplicar todas automaticamente ao salvar bookmark de @usu\xE1rio.</span>";
    hint.style = "margin-top: 14px; font-size: 12px; line-height: 1.45; color: #8899a6; font-family: ".concat(LOCAL_FONT_STACK, ";");
    addSection.appendChild(hint);
    body.appendChild(addSection);

    // Seção de regras existentes
    var rulesSection = document.createElement('div');
    var rulesTitleRow = document.createElement('div');
    rulesTitleRow.style = 'display: flex; justify-content: space-between; align-items: center; margin-bottom: 16px;';
    var rulesTitle = document.createElement('div');
    rulesTitle.style = "color: white; font-size: 14px; font-weight: 650; letter-spacing: 0.01em; font-family: ".concat(LOCAL_FONT_STACK, ";");
    var rulesCount = document.createElement('span');
    rulesCount.id = 'autotag-rules-count';
    rulesCount.style = "\n            background: #2d2d2d; color: #888; padding: 4px 10px;\n            border-radius: 20px; font-size: 12px; font-family: ".concat(LOCAL_FONT_STACK, ";\n        ");
    rulesTitleRow.appendChild(rulesTitle);
    rulesTitleRow.appendChild(rulesCount);
    rulesSection.appendChild(rulesTitleRow);

    // Container das regras
    var rulesContainer = document.createElement('div');
    rulesContainer.id = 'autotag-rules-list';
    rulesContainer.style = 'display: flex; flex-direction: column; gap: 12px;';
    function renderRules() {
      rulesContainer.innerHTML = '';
      var rules = getNormalizedAutotagRules();
      saveAutotagRules(rules);
      rulesTitle.innerText = 'Regras Configuradas';
      rulesCount.innerText = rules.length + ' regra' + (rules.length !== 1 ? 's' : '');
      if (rules.length === 0) {
        var emptyState = document.createElement('div');
        emptyState.style = "\n                    text-align: center; padding: 40px 20px;\n                    background: #1e2126; border-radius: 16px;\n                    border: 1px dashed #333;\n                ";
        emptyState.innerHTML = "\n                    <div style=\"font-size: 40px; margin-bottom: 12px;\">\uD83D\uDCCB</div>\n                    <div style=\"color: #666; font-size: 14px;\">Nenhuma regra configurada</div>\n                    <div style=\"color: #555; font-size: 12px; margin-top: 4px;\">Adicione sua primeira regra acima</div>\n            ";
        rulesContainer.appendChild(emptyState);
        return;
      }

      // Agrupar regras por usuário
      var groupedRules = {};
      rules.forEach(function (rule, idx) {
        if (!groupedRules[rule.username]) {
          groupedRules[rule.username] = [];
        }
        groupedRules[rule.username].push(_objectSpread(_objectSpread({}, rule), {}, {
          originalIndex: idx
        }));
      });
      Object.keys(groupedRules).forEach(function (username) {
        var userRules = groupedRules[username];
        var card = document.createElement('div');
        card.className = 'autotag-rule-card';
        card.style = "\n                    background: #1e2126; border-radius: 16px; padding: 18px;\n                    border: 1px solid #2a2a2a; transition: all 0.2s;\n                    animation: ruleSlideIn 0.3s ease;\n                ";
        var cardHeader = document.createElement('div');
        cardHeader.style = 'display: flex; align-items: flex-start; gap: 14px;';

        // Avatar placeholder
        var avatar = document.createElement('div');
        avatar.innerHTML = ICON_USER.replace('width="16"', 'width="18"').replace('height="16"', 'height="18"');
        avatar.style = "\n                    width: 40px; height: 40px; border-radius: 10px;\n                    background: linear-gradient(135deg, #2d2d2d 0%, #252525 100%);\n                    display: flex; align-items: center; justify-content: center;\n                    color: #1d9bf0; flex-shrink: 0;\n                ";
        var userInfo = document.createElement('div');
        userInfo.style = 'flex: 1; min-width: 0;';
        var usernameEl = document.createElement('div');
        usernameEl.innerText = username;
        usernameEl.style = "color: #1d9bf0; font-size: 15px; font-weight: 650; letter-spacing: 0.01em; font-family: ".concat(LOCAL_FONT_STACK, ";");
        var tagsList = document.createElement('div');
        tagsList.style = 'display: flex; flex-wrap: wrap; gap: 8px; margin-top: 10px;';
        userRules.forEach(function (ruleData) {
          var tagChip = document.createElement('div');
          tagChip.style = "\n                        display: flex; align-items: center; gap: 6px;\n                        background: #2d2d2d; padding: 6px 12px;\n                        border-radius: 20px; font-size: 13px; color: #ccc;\n                    ";
          var tagText = document.createElement('span');
          tagText.innerText = ruleData.tag;
          var removeTagBtn = document.createElement('button');
          removeTagBtn.className = 'autotag-quick-remove';
          removeTagBtn.innerHTML = ICON_X.replace('width="16"', 'width="12"').replace('height="16"', 'height="12"');
          removeTagBtn.style = "\n                        background: none; border: none; color: #666;\n                        cursor: pointer; padding: 2px;\n                        display: flex; align-items: center;\n                        transition: color 0.2s;\n                    ";
          removeTagBtn.onmouseenter = function () {
            return removeTagBtn.style.color = '#e74c3c';
          };
          removeTagBtn.onmouseleave = function () {
            return removeTagBtn.style.color = '#666';
          };
          removeTagBtn.onclick = function (e) {
            e.stopPropagation();
            var allRules = getNormalizedAutotagRules();
            allRules.splice(ruleData.originalIndex, 1);
            saveAutotagRules(allRules);
            if (editingUsername === username) {
              resetAutotagForm();
            }
            renderRules();
            showToast("Regra removida: ".concat(username, " \u2192 ").concat(ruleData.tag, " "));
          };
          tagChip.appendChild(tagText);
          tagChip.appendChild(removeTagBtn);
          tagsList.appendChild(tagChip);
        });
        userInfo.appendChild(usernameEl);
        userInfo.appendChild(tagsList);
        var editPersonBtn = document.createElement('button');
        editPersonBtn.innerHTML = ICON_PENCIL_SMALL;
        editPersonBtn.title = 'Editar @usuário e tags';
        editPersonBtn.style = "\n                    background: transparent; border: 1px solid #333;\n                    color: #8b98a5; padding: 8px; border-radius: 8px;\n                    cursor: pointer; display: flex; align-items: center;\n                    justify-content: center; transition: all 0.2s;\n                    flex-shrink: 0;\n                ";
        editPersonBtn.onmouseenter = function () {
          editPersonBtn.style.borderColor = '#1d9bf0';
          editPersonBtn.style.color = '#1d9bf0';
        };
        editPersonBtn.onmouseleave = function () {
          editPersonBtn.style.borderColor = '#333';
          editPersonBtn.style.color = '#8b98a5';
        };
        editPersonBtn.onclick = function (e) {
          e.stopPropagation();
          editRulesForUsername(username, userRules.map(function (ruleData) {
            return ruleData.tag;
          }));
        };

        // Botão Delete Person
        var deletePersonBtn = document.createElement('button');
        deletePersonBtn.innerHTML = ICON_TRASH;
        deletePersonBtn.title = 'Remover todas as regras deste usuário';
        deletePersonBtn.style = "\n                    background: transparent; border: 1px solid #333;\n                    color: #666; padding: 8px; border-radius: 8px;\n                    cursor: pointer; display: flex; align-items: center;\n                    justify-content: center; transition: all 0.2s;\n                    flex-shrink: 0;\n                ";
        deletePersonBtn.onmouseenter = function () {
          deletePersonBtn.style.borderColor = '#f4212e';
          deletePersonBtn.style.color = '#f4212e';
        };
        deletePersonBtn.onmouseleave = function () {
          deletePersonBtn.style.borderColor = '#333';
          deletePersonBtn.style.color = '#666';
        };
        deletePersonBtn.onclick = function (e) {
          e.stopPropagation();
          showConfirmModal("Remover todas as ".concat(userRules.length, " regra(s) de ").concat(username, "?"), function () {
            var allRules = getNormalizedAutotagRules();
            var filteredRules = allRules.filter(function (r) {
              return r.username !== username;
            });
            saveAutotagRules(filteredRules);
            if (editingUsername === username) {
              resetAutotagForm();
            }
            renderRules();
            showToast("Todas as regras de ".concat(username, " removidas"));
          });
        };
        var cardActions = document.createElement('div');
        cardActions.style = 'display: flex; gap: 8px; align-items: center; flex-shrink: 0;';
        cardActions.appendChild(editPersonBtn);
        cardActions.appendChild(deletePersonBtn);
        cardHeader.appendChild(avatar);
        cardHeader.appendChild(userInfo);
        cardHeader.appendChild(cardActions);
        card.appendChild(cardHeader);
        rulesContainer.appendChild(card);
      });
    }
    renderRules();
    rulesSection.appendChild(rulesContainer);
    body.appendChild(rulesSection);
    modal.appendChild(body);
    overlay.appendChild(modal);
    overlay.onclick = function (e) {
      if (e.target === overlay) overlay.remove();
    };
    document.body.appendChild(overlay);
  }
  var TAG_FAVORITES = '__FAVORITES__';

