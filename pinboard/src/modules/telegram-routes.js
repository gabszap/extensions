  // ==================== TELEGRAM ROUTES MODAL ====================
  function TelegramRoutesModal() {
    if (document.getElementById('pinboard-telegram-routes-overlay')) return;
    var overlay = document.createElement('div');
    overlay.id = 'pinboard-telegram-routes-overlay';
    overlay.setAttribute('data-pinboard-overlay', 'true');
    overlay.style = "\n            position: fixed; top: 0; left: 0; width: 100%; height: 100%;\n            background: rgba(0, 0, 0, 0.85); z-index: 10002;\n            display: flex; justify-content: center; align-items: center;\n            animation: fadeIn 0.2s ease;\n            font-family: -apple-system, BlinkMacSystemFont, \"Segoe UI\", Roboto, Helvetica, Arial, sans-serif;\n        ";
    if (!document.getElementById('telegram-routes-styles')) {
      var style = document.createElement('style');
      style.id = 'telegram-routes-styles';
      style.textContent = "\n                .tg-route-card:hover { border-color: #444 !important; background: #252525 !important; }\n                .tg-route-card .remove-btn { opacity: 0; transition: opacity 0.2s; }\n                .tg-route-card:hover .remove-btn { opacity: 1; }\n                input[type=\"number\"]::-webkit-outer-spin-button,\n                input[type=\"number\"]::-webkit-inner-spin-button {\n                    -webkit-appearance: none;\n                    margin: 0;\n                }\n                input[type=\"number\"] {\n                    -moz-appearance: textfield;\n                }\n            ";
      document.head.appendChild(style);
    }
    var modal = document.createElement('div');
    modal.style = "\n            background: linear-gradient(145deg, #15181c 0%, #1a1d21 100%);\n            padding: 0; border-radius: 20px; width: 550px; max-width: 95%; max-height: 85vh;\n            color: white; border: 1px solid #2a2a2a; position: relative; overflow: hidden;\n            box-shadow: 0 25px 50px -12px rgba(0, 0, 0, 0.5); animation: slideUp 0.3s ease; display:flex; flex-direction:column;\n        ";
    var header = document.createElement('div');
    header.style = 'padding: 25px 25px 20px 25px; border-bottom: 1px solid #2a2a2a; background: linear-gradient(180deg, rgba(29, 155, 240, 0.1) 0%, transparent 100%); display:flex; justify-content:space-between; align-items:flex-start;';
    var titleSection = document.createElement('div');
    var titleRow = document.createElement('div');
    titleRow.style = 'display: flex; align-items: center; gap: 12px; margin-bottom: 8px;';
    var iconCircle = document.createElement('div');
    iconCircle.innerHTML = ICON_TELEGRAM.replace('width="22"', 'width="24"').replace('height="22"', 'height="24"');
    iconCircle.style = "width: 44px; height: 44px; border-radius: 12px; background: linear-gradient(135deg, #1d9bf0 0%, #0d8bd9 100%); display: flex; align-items: center; justify-content: center; box-shadow: 0 4px 12px rgba(29, 155, 240, 0.3);";
    var title = document.createElement('h3');
    title.innerText = 'Roteamento de Tópicos';
    title.style = 'margin: 0; color: white; font-size: 22px; font-weight: 600;';
    titleRow.appendChild(iconCircle);
    titleRow.appendChild(title);
    titleSection.appendChild(titleRow);
    var subtitle = document.createElement('p');
    subtitle.innerText = 'Envie imagens automaticamente para diferentes chats ou tópicos baseados em Tags ou Favoritos.';
    subtitle.style = 'margin: 0; color: #666; font-size: 13px; margin-left: 56px; line-height:1.4;';
    titleSection.appendChild(subtitle);
    header.appendChild(titleSection);
    var closeX = document.createElement('button');
    closeX.innerHTML = ICON_X.replace('width="16"', 'width="20"').replace('height="16"', 'height="20"');
    closeX.style = "background: rgba(255, 255, 255, 0.05); border: none; color: #666; cursor: pointer; padding: 10px; border-radius: 10px; display: flex; align-items: center; justify-content: center; transition: all 0.2s;";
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
    header.appendChild(closeX);
    modal.appendChild(header);
    var body = document.createElement('div');
    body.style = 'padding: 25px; overflow-y: auto; flex:1;';
    var addSection = document.createElement('div');
    addSection.style = 'background: #1e2126; border-radius: 16px; padding: 20px; margin-bottom: 25px; border: 1px solid #2a2a2a; margin-top: 5px;';
    var topRow = document.createElement('div');
    topRow.style = 'display: grid; grid-template-columns: 1fr 1fr; gap: 12px; align-items: stretch; margin-bottom: 12px; width: 100%;';
    var bottomRow = document.createElement('div');
    bottomRow.style = 'display: flex; gap: 12px; align-items: stretch; margin-bottom: 12px; width: 100%;';
    var tagSelectWrapper = document.createElement('div');
    tagSelectWrapper.style = 'position: relative;';
    var tagSelect = document.createElement('select');
    tagSelect.style = "width: 100%; padding: 14px 16px; border-radius: 12px; border: 1px solid #333; background: #2d2d2d; color: white; font-size: 14px; transition: border-color 0.2s; box-sizing: border-box; appearance: none; cursor:pointer;";
    var selectHtml = "<option value=\"\" disabled selected>Escolha o Gatilho...</option><option value=\"".concat(TAG_FAVORITES, "\">\u2B50 Favoritos</option>");
    getTags().forEach(function (t) {
      return selectHtml += "<option value=\"".concat(t, "\">\uD83C\uDFF7\uFE0F ").concat(t, "</option>");
    });
    tagSelect.innerHTML = selectHtml;
    tagSelectWrapper.appendChild(tagSelect);

    // Chevron para o select para parecer customizado
    var selectChevron = document.createElement('div');
    selectChevron.innerHTML = ICON_CHEVRON_DOWN;
    selectChevron.style = 'position:absolute; right:15px; top:15px; pointer-events:none; color:#666;';
    tagSelectWrapper.appendChild(selectChevron);
    var topicInputWrapper = document.createElement('div');
    topicInputWrapper.style = 'position: relative;';
    var topicInput = document.createElement('input');
    topicInput.type = 'text';
    topicInput.inputMode = 'numeric';
    topicInput.placeholder = 'ID do Tópico';
    topicInput.style = "flex: 1; width: 100%; height: 100%; padding: 14px 16px; border-radius: 12px; border: 1px solid #333; background: #2d2d2d; color: white; font-size: 14px; font-family:monospace; box-sizing: border-box;";
    topicInputWrapper.appendChild(topicInput);
    var helpIcon = document.createElement('span');
    helpIcon.innerHTML = '?';
    helpIcon.title = 'Para pegar o ID de um Tópico, clique com o botão direito em qualquer mensagem dele no Telegram > Copiar Link. O ID do tópico é o número que vem depois do ID do grupo. Ex: t.me/c/12345/6789 -> O ID do Tópico é 6789.';
    helpIcon.style = 'position: absolute; right: 10px; top: 13px; cursor: help; color: #888; border: 1px solid #444; border-radius: 50%; width: 22px; height: 22px; display: inline-flex; align-items: center; justify-content: center; font-size: 12px; font-family: sans-serif; opacity: 0.7; transition: opacity 0.2s; background: #2d2d2d;';
    helpIcon.onmouseenter = function () {
      return helpIcon.style.opacity = '1';
    };
    helpIcon.onmouseleave = function () {
      return helpIcon.style.opacity = '0.7';
    };
    topicInputWrapper.appendChild(helpIcon);
    var aliasInputWrapper = document.createElement('div');
    aliasInputWrapper.style = 'flex: 1; position: relative;';
    var aliasInput = document.createElement('input');
    aliasInput.type = 'text';
    aliasInput.placeholder = 'Nome (Opcional)';
    aliasInput.style = "width: 100%; height: 100%; padding: 14px 16px; border-radius: 12px; border: 1px solid #333; background: #2d2d2d; color: white; font-size: 14px; box-sizing: border-box;";
    aliasInputWrapper.appendChild(aliasInput);
    var nameHelpIcon = document.createElement('span');
    nameHelpIcon.innerHTML = '?';
    nameHelpIcon.title = 'Apenas um apelido visual (ex: "Pictures") para organizar sua visualização de tópicos nesta lista de regras.';
    nameHelpIcon.style = 'position: absolute; right: 10px; top: 13px; cursor: help; color: #888; border: 1px solid #444; border-radius: 50%; width: 22px; height: 22px; display: inline-flex; align-items: center; justify-content: center; font-size: 12px; font-family: sans-serif; opacity: 0.7; transition: opacity 0.2s; background: #2d2d2d;';
    nameHelpIcon.onmouseenter = function () {
      return nameHelpIcon.style.opacity = '1';
    };
    nameHelpIcon.onmouseleave = function () {
      return nameHelpIcon.style.opacity = '0.7';
    };
    aliasInputWrapper.appendChild(nameHelpIcon);
    var addRuleBtn = document.createElement('button');
    addRuleBtn.innerHTML = "<svg xmlns=\"http://www.w3.org/2000/svg\" width=\"20\" height=\"20\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2.5\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M12 5v14\"/><path d=\"M5 12h14\"/></svg>";
    addRuleBtn.style = "background: linear-gradient(135deg, #1d9bf0 0%, #0d8bd9 100%); border: none; color: white; width: 48px; min-width: 48px; height: 48px; border-radius: 12px; cursor: pointer; display: flex; align-items: center; justify-content: center; box-shadow: 0 4px 12px rgba(29, 155, 240, 0.3); transition: transform 0.2s;";
    addRuleBtn.onmouseenter = function () {
      addRuleBtn.style.transform = 'scale(1.05)';
    };
    addRuleBtn.onmouseleave = function () {
      addRuleBtn.style.transform = 'scale(1)';
    };
    topRow.appendChild(tagSelectWrapper);
    topRow.appendChild(topicInputWrapper);
    bottomRow.appendChild(aliasInputWrapper);
    bottomRow.appendChild(addRuleBtn);
    addSection.appendChild(topRow);
    addSection.appendChild(bottomRow);
    var optionsRow = document.createElement('div');
    optionsRow.style = 'display:flex; gap:15px; align-items:center;';
    var copyGeneralLabel = document.createElement('label');
    copyGeneralLabel.style = 'display:flex; align-items:center; gap:8px; color:#aaa; font-size:13px; cursor:pointer; user-select:none;';
    var copyGeneralCheck = document.createElement('input');
    copyGeneralCheck.type = 'checkbox';
    copyGeneralCheck.checked = true; // Por padrão, mantém no geral
    copyGeneralCheck.style = 'accent-color: #1d9bf0; width:16px; height:16px; cursor:pointer;';
    copyGeneralLabel.appendChild(copyGeneralCheck);
    copyGeneralLabel.appendChild(document.createTextNode('Enviar também para o Chat Geral'));
    optionsRow.appendChild(copyGeneralLabel);
    addSection.appendChild(optionsRow);
    body.appendChild(addSection);
    var rulesTitleRow = document.createElement('div');
    rulesTitleRow.style = 'display: flex; justify-content: space-between; align-items: center; margin-bottom: 15px;';
    var rulesTitle = document.createElement('div');
    rulesTitle.innerText = 'Rotas Configuradas';
    rulesTitle.style = 'color: white; font-size: 14px; font-weight: 500;';
    var rulesCount = document.createElement('span');
    rulesCount.style = "background: #2d2d2d; color: #888; padding: 4px 10px; border-radius: 20px; font-size: 12px;";
    rulesTitleRow.appendChild(rulesTitle);
    rulesTitleRow.appendChild(rulesCount);
    body.appendChild(rulesTitleRow);
    var rulesList = document.createElement('div');
    rulesList.style = 'display: flex; flex-direction: column; gap: 8px;';
    function renderRules() {
      rulesList.innerHTML = '';
      var routes = getTelegramRoutes();
      rulesCount.innerText = routes.length + ' rota' + (routes.length !== 1 ? 's' : '');
      if (routes.length === 0) {
        rulesList.innerHTML = "<div style=\"text-align:center; padding:30px 20px; background:#1e2126; border-radius:16px; border:1px dashed #333; color:#666; font-size:13px;\">Nenhuma rota configurada</div>";
        return;
      }
      routes.forEach(function (route, idx) {
        var card = document.createElement('div');
        card.className = 'tg-route-card';
        card.style = "background: #1e2126; border-radius: 12px; padding: 12px 16px; border: 1px solid #2a2a2a; display:flex; align-items:center; gap:15px; animation: fadeIn 0.3s ease;";
        var tagIcon = document.createElement('div');
        tagIcon.innerHTML = route.tag === TAG_FAVORITES ? '⭐' : '🏷️';
        tagIcon.style = 'font-size: 18px; width:36px; height:36px; border-radius:10px; background:#2d2d2d; display:flex; align-items:center; justify-content:center;';
        var infoCol = document.createElement('div');
        infoCol.style = 'flex:1; display:flex; flex-direction:column; gap:4px;';
        var tagEl = document.createElement('div');
        tagEl.innerText = route.tag === TAG_FAVORITES ? 'Favoritos' : route.tag;
        tagEl.style = 'color: #1d9bf0; font-size: 14.5px; font-weight: 500;';
        infoCol.appendChild(tagEl);
        var detailRow = document.createElement('div');
        detailRow.style = 'display:flex; gap:10px; align-items:center;';
        var topicEl = document.createElement('div');
        var displayName = route.topicName ? "".concat(route.topicName, " <span style=\"color:#666;\">(ID: ").concat(route.topicId, ")</span>") : "T\xF3pico: <span style=\"font-family:monospace; color:#ccc;\">".concat(route.topicId, "</span>");
        topicEl.innerHTML = displayName;
        topicEl.style = 'color:#aaa; font-size:12px; background:#2a2a2a; padding:3px 8px; border-radius:6px;';
        detailRow.appendChild(topicEl);
        if (route.copyToGeneral) {
          var copyBadge = document.createElement('div');
          copyBadge.innerText = '+ Geral';
          copyBadge.style = 'color:#22c55e; font-size:11px; font-weight:600; background:rgba(34, 197, 94, 0.1); padding:2px 8px; border-radius:6px;';
          detailRow.appendChild(copyBadge);
        }
        infoCol.appendChild(detailRow);
        var removeBtn = document.createElement('button');
        removeBtn.className = 'remove-btn';
        removeBtn.innerHTML = ICON_TRASH;
        removeBtn.title = 'Remover Rota';
        removeBtn.style = "background: transparent; border: none; color: #666; padding: 8px; cursor: pointer; display: flex; transition: color 0.2s;";
        removeBtn.onmouseenter = function () {
          return removeBtn.style.color = '#e74c3c';
        };
        removeBtn.onmouseleave = function () {
          return removeBtn.style.color = '#666';
        };
        removeBtn.onclick = function () {
          var updated = getTelegramRoutes();
          updated.splice(idx, 1);
          saveTelegramRoutes(updated);
          renderRules();
        };
        card.appendChild(tagIcon);
        card.appendChild(infoCol);
        card.appendChild(removeBtn);
        rulesList.appendChild(card);
      });
    }
    addRuleBtn.onclick = function () {
      var tag = tagSelect.value;
      var topicId = topicInput.value.trim();
      var topicAlias = aliasInput.value.trim();
      var copyGeneral = copyGeneralCheck.checked;
      if (!tag) return showToast('Selecione um gatilho');
      if (!topicId) return showToast('Digite o ID do Tópico');
      var routes = getTelegramRoutes();
      if (routes.some(function (r) {
        return r.tag === tag && r.topicId === topicId;
      })) {
        return showToast('Essa rota já existe!');
      }
      routes.push({
        tag: tag,
        topicId: topicId,
        topicName: topicAlias || null,
        copyToGeneral: copyGeneral
      });
      saveTelegramRoutes(routes);
      topicInput.value = '';
      aliasInput.value = '';
      tagSelect.value = '';
      renderRules();
      showToast('Rota adicionada com sucesso');
    };
    renderRules();
    body.appendChild(rulesList);
    modal.appendChild(body);
    overlay.appendChild(modal);
    overlay.onclick = function (e) {
      if (e.target === overlay) overlay.remove();
    };
    document.body.appendChild(overlay);
  }

