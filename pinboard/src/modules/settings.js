  // ==================== SETTINGS MODAL ====================
  function SettingsModal(onSave) {
    // Evitar múltiplos modais
    if (document.getElementById('pinboard-settings-overlay')) return;
    var settings = getSettings();
    var overlay = document.createElement('div');
    overlay.id = 'pinboard-settings-overlay';
    overlay.setAttribute('data-pinboard-overlay', 'true');
    overlay.style = "\n            position: fixed; top: 0; left: 0; width: 100%; height: 100%;\n            background: rgba(0,0,0,0.8); z-index: 10001;\n            display: flex; justify-content: center; align-items: center;\n            font-family: -apple-system, BlinkMacSystemFont, \"Segoe UI\", Roboto, Helvetica, Arial, sans-serif;\n        ";
    var modal = document.createElement('div');
    modal.style = "\n            background: #15181c; padding: 25px; border-radius: 16px;\n            width: 500px; max-width: 90%; max-height: 85vh; overflow-y: auto;\n            color: white; border: 1px solid #333; position: relative;\n        ";

    // Botão X no canto superior direito
    var closeX = document.createElement('button');
    closeX.innerHTML = ICON_X;
    closeX.style = 'position: absolute; top: 15px; right: 15px; background: transparent; border: none; color: #888; cursor: pointer; padding: 5px; display: flex; align-items: center; justify-content: center;';
    closeX.onclick = function () {
      overlay.remove();
      if (onSave) setTimeout(onSave, 10);
    };
    closeX.onmouseenter = function () {
      return closeX.style.color = 'white';
    };
    closeX.onmouseleave = function () {
      return closeX.style.color = '#888';
    };
    modal.appendChild(closeX);

    // Título
    var title = document.createElement('h3');
    title.innerText = 'Configurações';
    title.style = 'margin: 0 0 25px 0; color: #1d9bf0; font-size: 20px; font-weight: 600;';
    modal.appendChild(title);

    // Container de settings
    var settingsContainer = document.createElement('div');
    settingsContainer.style = 'display: flex; flex-direction: column; gap: 12px;';

    // Helper para criar seção colapsável
    function createCollapsibleSection(sectionId, icon, titleText, contentBuilder) {
      var section = document.createElement('div');
      section.style = 'background: #1a1a1a; border: 1px solid #333; border-radius: 12px; overflow: hidden;';
      var collapsed = settings.collapsedSections || [];
      // Por padrão, todas as seções vêm fechadas (exceto se explicitamente abertas)
      var isCollapsed = !collapsed.includes(sectionId);

      // Header
      var header = document.createElement('div');
      header.style = 'display: flex; align-items: center; justify-content: space-between; padding: 14px 16px; cursor: pointer; transition: background 0.2s;';
      header.onmouseenter = function () {
        return header.style.background = '#222';
      };
      header.onmouseleave = function () {
        return header.style.background = 'transparent';
      };
      var headerLeft = document.createElement('div');
      headerLeft.style = 'display: flex; align-items: center; gap: 10px; color: white; font-size: 14px; font-weight: 500;';
      headerLeft.innerHTML = "".concat(icon, " <span>").concat(titleText, "</span>");
      var chevron = document.createElement('span');
      chevron.innerHTML = isCollapsed ? ICON_CHEVRON_DOWN : ICON_CHEVRON_UP;
      chevron.style = 'color: #666; display: flex;';
      header.appendChild(headerLeft);
      header.appendChild(chevron);

      // Content
      var content = document.createElement('div');
      content.style = "padding: ".concat(isCollapsed ? '0 16px' : '16px', "; display: flex; flex-direction: column; gap: 15px; border-top: ").concat(isCollapsed ? 'none' : '1px solid #333', "; overflow: hidden; max-height: ").concat(isCollapsed ? '0' : '2000px', "; opacity: ").concat(isCollapsed ? '0' : '1', "; transition: all 0.3s ease;");
      contentBuilder(content);

      // Toggle
      header.onclick = function () {
        var cols = getSettings().collapsedSections || [];
        var idx = cols.indexOf(sectionId);
        if (idx > -1) {
          // Está na lista de abertas -> fechar (remover da lista)
          cols.splice(idx, 1);
          content.style.padding = '0 16px';
          content.style.maxHeight = '0';
          content.style.opacity = '0';
          content.style.borderTop = 'none';
          chevron.innerHTML = ICON_CHEVRON_DOWN;
        } else {
          // Não está na lista -> abrir (adicionar à lista)
          cols.push(sectionId);
          content.style.padding = '16px';
          content.style.maxHeight = '2000px';
          content.style.opacity = '1';
          content.style.borderTop = '1px solid #333';
          chevron.innerHTML = ICON_CHEVRON_UP;
        }
        saveSetting('collapsedSections', cols);
      };
      section.appendChild(header);
      section.appendChild(content);
      return section;
    }

    // Helper para criar toggle row
    function createToggleRow(labelText, description, key) {
      var row = document.createElement('div');
      row.style = 'display: flex; justify-content: space-between; align-items: center;';
      var info = document.createElement('div');
      info.innerHTML = "<span style=\"color: white; font-size: 13px;\">".concat(labelText, "</span><br><span style=\"color: #666; font-size: 11px;\">").concat(description, "</span>");
      var toggle = document.createElement('input');
      toggle.type = 'checkbox';
      toggle.checked = settings[key];
      toggle.style = 'width: 18px; height: 18px; cursor: pointer; accent-color: #1d9bf0;';
      toggle.onchange = function () {
        return saveSetting(key, toggle.checked);
      };
      row.appendChild(info);
      row.appendChild(toggle);
      return row;
    }

    // === SEÇÃO 1: APARÊNCIA ===
    settingsContainer.appendChild(createCollapsibleSection('appearance', ICON_PALETTE, 'Aparência', function (content) {
      // Toggle Mostrar usuário
      content.appendChild(createToggleRow('Mostrar usuário', 'Exibe foto e nome sobre as imagens', 'showUserLabel'));

      // Toggle Esconder overlays
      content.appendChild(createToggleRow('Esconder overlays', 'Oculta perfil, nome, tags e badge de backup', 'hideOverlays'));

      // Sliders serão adicionados após a função createSliderRow
    }));

    // Helper para criar slider + input numérico (layout refinado)
    function createSliderRow(label, description, key, min, max, unit) {
      var row = document.createElement('div');
      row.style = 'display: flex; flex-direction: column; gap: 8px;';
      var defaultVal = DEFAULT_SETTINGS[key];
      var currentVal = settings[key];

      // Header: título + input numérico inline + botão reset condicional
      var headerRow = document.createElement('div');
      headerRow.style = 'display: flex; align-items: center; justify-content: space-between; gap: 10px;';
      var titleSection = document.createElement('div');
      titleSection.style = 'display: flex; align-items: baseline; gap: 8px; flex: 1;';
      var labelText = document.createElement('span');
      labelText.innerText = label;
      labelText.style = 'color: white; font-size: 14px;';

      // Input numérico integrado (seamless)
      var numInput = document.createElement('input');
      numInput.type = 'number';
      numInput.min = min;
      numInput.max = max;
      numInput.value = currentVal;
      numInput.style = "\n                width: 50px; padding: 2px 4px; border-radius: 4px;\n                border: none; background: transparent; color: #1d9bf0;\n                text-align: center; font-size: 14px; font-weight: 500;\n                outline: none; transition: background 0.2s;\n                -moz-appearance: textfield;\n            ";
      numInput.onmouseenter = function () {
        return numInput.style.background = 'rgba(29,155,240,0.1)';
      };
      numInput.onmouseleave = function () {
        if (document.activeElement !== numInput) numInput.style.background = 'transparent';
      };
      numInput.onfocus = function () {
        return numInput.style.background = 'rgba(29,155,240,0.15)';
      };
      numInput.onblur = function () {
        return numInput.style.background = 'transparent';
      };
      numInput.onkeydown = function (e) {
        // Permitir: teclas de controle e navegação
        var allowedKeys = ['Backspace', 'Delete', 'Tab', 'Escape', 'Enter', 'ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'Home', 'End'];
        if (allowedKeys.includes(e.key) || e.ctrlKey && ['a', 'c', 'v', 'x'].includes(e.key.toLowerCase())) {
          return;
        }
        // Bloquear se não for número
        if (!/^\d$/.test(e.key)) {
          e.preventDefault();
        }
      };
      var unitLabel = document.createElement('span');
      unitLabel.innerText = unit;
      unitLabel.style = 'color: #666; font-size: 12px;';
      titleSection.appendChild(labelText);
      titleSection.appendChild(numInput);
      titleSection.appendChild(unitLabel);

      // Botão restaurar padrão (condicional - só mostra se valor != padrão)
      var resetBtn = document.createElement('button');
      resetBtn.innerText = '↺';
      resetBtn.title = 'Restaurar padrão';
      resetBtn.style = "\n                background: transparent; border: 1px solid #444; color: #888;\n                padding: 4px 8px; border-radius: 6px; cursor: pointer; font-size: 12px;\n                transition: all 0.2s; opacity: ".concat(currentVal !== defaultVal ? '1' : '0', ";\n                pointer-events: ").concat(currentVal !== defaultVal ? 'auto' : 'none', ";\n            ");
      resetBtn.onmouseenter = function () {
        resetBtn.style.borderColor = '#1d9bf0';
        resetBtn.style.color = '#1d9bf0';
      };
      resetBtn.onmouseleave = function () {
        resetBtn.style.borderColor = '#444';
        resetBtn.style.color = '#888';
      };
      headerRow.appendChild(titleSection);
      headerRow.appendChild(resetBtn);

      // Descrição
      var descEl = document.createElement('span');
      descEl.innerText = description;
      descEl.style = 'color: #666; font-size: 12px; margin-top: -4px;';

      // Slider container (visual unificado)
      var sliderContainer = document.createElement('div');
      sliderContainer.style = 'display: flex; align-items: center; gap: 10px; background: #1a1a1a; padding: 8px 12px; border-radius: 8px;';
      var slider = document.createElement('input');
      slider.type = 'range';
      slider.min = min;
      slider.max = max;
      slider.value = currentVal;
      slider.style = 'flex: 1; cursor: pointer; accent-color: #1d9bf0;';

      // Função para atualizar visibilidade do botão reset
      var updateResetVisibility = function updateResetVisibility() {
        var isModified = parseInt(numInput.value) !== defaultVal;
        resetBtn.style.opacity = isModified ? '1' : '0';
        resetBtn.style.pointerEvents = isModified ? 'auto' : 'none';
      };
      resetBtn.onclick = function () {
        slider.value = defaultVal;
        numInput.value = defaultVal;
        saveSetting(key, defaultVal);
        updateResetVisibility();
      };
      slider.oninput = function () {
        numInput.value = slider.value;
        saveSetting(key, parseInt(slider.value));
        updateResetVisibility();
      };
      numInput.oninput = function () {
        var val = parseInt(numInput.value) || min;
        val = Math.max(min, Math.min(max, val));
        slider.value = val;
        saveSetting(key, val);
        updateResetVisibility();
      };
      sliderContainer.appendChild(slider);
      row.appendChild(headerRow);
      row.appendChild(descEl);
      row.appendChild(sliderContainer);
      return row;
    }

    // === SEÇÃO 2: DOWNLOADS ===
    settingsContainer.appendChild(createCollapsibleSection('downloads', ICON_DOWNLOAD, 'Downloads', function (content) {
      content.style.display = 'flex';
      content.style.flexDirection = 'column';
      content.style.gap = '12px';
      content.appendChild(createToggleRow('Baixar mídias como ZIP', 'Agrupa todas as mídias selecionadas/baixadas em um arquivo ZIP em vez de baixá-las individualmente', 'downloadAsZip'));
    }));

    // === SEÇÃO 3: ATALHOS ===
    settingsContainer.appendChild(createCollapsibleSection('shortcuts', ICON_SETTINGS, 'Atalhos de Teclado', function (content) {
      var shortcuts = settings.shortcuts || DEFAULT_SETTINGS.shortcuts;
      var shortcutLabels = {
        openGallery: 'Abrir galeria',
        closeModal: 'Fechar modal',
        openSettings: 'Abrir configurações'
      };
      function createShortcutRow(key, label) {
        var _shortcuts$key;
        var row = document.createElement('div');
        row.style = 'display: flex; justify-content: space-between; align-items: center;';
        var labelEl = document.createElement('span');
        labelEl.innerText = label;
        labelEl.style = 'color: #888; font-size: 13px;';
        var keyBtn = document.createElement('button');
        keyBtn.innerText = ((_shortcuts$key = shortcuts[key]) === null || _shortcuts$key === void 0 ? void 0 : _shortcuts$key.toUpperCase()) || '—';
        keyBtn.style = 'background: #2d2d2d; border: 1px solid #444; color: #1d9bf0; padding: 8px 16px; border-radius: 8px; cursor: pointer; font-size: 12px; font-weight: bold; min-width: 80px;';
        var listening = false;
        keyBtn.onclick = function () {
          if (listening) return;
          listening = true;
          isListeningForShortcut = true;
          keyBtn.innerText = '...';
          keyBtn.style.borderColor = '#1d9bf0';
          var _handler = function handler(e) {
            e.preventDefault();
            e.stopPropagation();
            e.stopImmediatePropagation();
            var modifierKeys = ['Control', 'Shift', 'Alt', 'Meta'];
            if (modifierKeys.includes(e.key)) return;
            var combo = [];
            if (e.ctrlKey) combo.push('ctrl');
            if (e.shiftKey) combo.push('shift');
            if (e.altKey) combo.push('alt');
            combo.push(e.key.toLowerCase());
            var newShortcut = combo.join('+');
            shortcuts[key] = newShortcut;
            saveSetting('shortcuts', shortcuts);
            keyBtn.innerText = newShortcut.toUpperCase();
            keyBtn.style.borderColor = '#444';
            listening = false;
            isListeningForShortcut = false;
            document.removeEventListener('keydown', _handler, true);
          };
          document.addEventListener('keydown', _handler, true);
        };
        row.appendChild(labelEl);
        row.appendChild(keyBtn);
        return row;
      }
      Object.keys(shortcutLabels).forEach(function (key) {
        content.appendChild(createShortcutRow(key, shortcutLabels[key]));
      });
      var resetBtn = document.createElement('button');
      resetBtn.innerText = 'Restaurar padrões';
      resetBtn.style = 'background: transparent; border: 1px solid #444; color: #888; padding: 8px 12px; border-radius: 8px; cursor: pointer; font-size: 12px; margin-top: 5px;';
      resetBtn.onmouseenter = function () {
        resetBtn.style.borderColor = '#1d9bf0';
        resetBtn.style.color = '#1d9bf0';
      };
      resetBtn.onmouseleave = function () {
        resetBtn.style.borderColor = '#444';
        resetBtn.style.color = '#888';
      };
      resetBtn.onclick = function () {
        saveSetting('shortcuts', DEFAULT_SETTINGS.shortcuts);
        overlay.remove();
        SettingsModal(onSave);
      };
      content.appendChild(resetBtn);
    }));

    // Sliders para Aparência (adicionados após seção Aparência existente)
    var appearanceSection = settingsContainer.querySelector('div');
    if (appearanceSection) {
      var appearanceContent = appearanceSection.querySelector('div:last-child');
      if (appearanceContent && appearanceContent.style.display === 'flex') {
        appearanceContent.appendChild(createSliderRow('Altura das fotos (Grid)', 'Altura das imagens no modo grid', 'gridPhotoHeight', 150, 500, 'px'));

        // Opções de vídeo
        appearanceContent.appendChild(document.createElement('hr')).style.cssText = 'border: none; border-top: 1px solid #333; margin: 10px 0;';
        appearanceContent.appendChild(createToggleRow('Reproduzir vídeos automaticamente', 'Tocar vídeos nas miniaturas da galeria sem som', 'autoplayVideos'));
        appearanceContent.appendChild(createToggleRow('Criar tag "video" automática', 'Adiciona a tag "video" sempre que salvar mídias em mp4', 'autoTagVideos'));
      }
    }

    // === SEÇÃO 3: BACKUP NA NUVEM ===
    settingsContainer.appendChild(createCollapsibleSection('backup', ICON_CLOUD, 'Backup no Telegram', function (content) {
      // Indicador de status
      var statusIndicator = document.createElement('div');
      statusIndicator.style = 'display: flex; align-items: center; gap: 8px; margin-bottom: 10px;';
      var statusDot = document.createElement('span');
      var hasCredentials = !!(settings.telegramToken && settings.telegramChatId);
      statusDot.style = "width: 8px; height: 8px; border-radius: 50%; background: ".concat(hasCredentials ? '#22c55e' : '#ef4444', "; transition: background 0.3s ease;");
      var statusText = document.createElement('span');
      statusText.innerText = hasCredentials ? 'Configurado' : 'Credenciais não configuradas';
      statusText.style = "color: ".concat(hasCredentials ? '#22c55e' : '#ef4444', "; font-size: 11px; transition: color 0.3s ease;");
      statusIndicator.appendChild(statusDot);
      statusIndicator.appendChild(statusText);
      content.appendChild(statusIndicator);
      var desc = document.createElement('p');
      desc.innerText = 'Imagens são enviadas ao chat do Telegram como documentos (sem compressão) ao salvar um bookmark.';
      desc.style = 'color: #666; font-size: 11px; margin: 0 0 10px 0;';
      content.appendChild(desc);

      // Função para atualizar status visual
      var updateStatus = function updateStatus(state, message) {
        var colors = {
          valid: '#22c55e',
          invalid: '#ef4444',
          validating: '#eab308',
          empty: '#ef4444'
        };
        statusDot.style.background = colors[state] || colors.empty;
        statusText.style.color = colors[state] || colors.empty;
        statusText.innerText = message;
      };

      // Token input
      var tokenRow = document.createElement('div');
      tokenRow.style = 'margin-bottom: 8px;';
      tokenRow.innerHTML = '<label style="display: block; color: #888; font-size: 11px; margin-bottom: 4px;">Bot Token</label>';
      var tokenInputWrapper = document.createElement('div');
      tokenInputWrapper.style = 'position: relative; display: flex; align-items: center;';
      var tokenInput = document.createElement('input');
      tokenInput.type = 'password';
      tokenInput.placeholder = '123456:ABC-DEF...';
      tokenInput.value = settings.telegramToken || '';
      tokenInput.style = "\n                width: 100%; padding: 10px 40px 10px 12px; border-radius: 8px;\n                border: 1px solid #333; background: #15181c; color: white;\n                font-size: 12px; box-sizing: border-box; font-family: monospace;\n                transition: border-color 0.3s ease;\n            ";
      var toggleTokenVisibility = document.createElement('button');
      toggleTokenVisibility.innerHTML = ICON_EYE;
      toggleTokenVisibility.title = 'Mostrar/ocultar token';
      toggleTokenVisibility.style = "\n                position: absolute; right: 8px; top: 50%; transform: translateY(-50%);\n                background: transparent; border: none; color: #666; cursor: pointer;\n                padding: 4px; display: flex; align-items: center; justify-content: center;\n                transition: color 0.2s;\n            ";
      toggleTokenVisibility.onmouseenter = function () {
        return toggleTokenVisibility.style.color = '#1d9bf0';
      };
      toggleTokenVisibility.onmouseleave = function () {
        return toggleTokenVisibility.style.color = '#666';
      };
      toggleTokenVisibility.onclick = function () {
        var isPass = tokenInput.type === 'password';
        tokenInput.type = isPass ? 'text' : 'password';
        toggleTokenVisibility.innerHTML = isPass ? ICON_EYE_OFF : ICON_EYE;
      };
      tokenInputWrapper.appendChild(tokenInput);
      tokenInputWrapper.appendChild(toggleTokenVisibility);
      tokenRow.appendChild(tokenInputWrapper);
      var tokenError = document.createElement('div');
      tokenError.style = 'color: #ef4444; font-size: 11px; margin-top: 4px; display: none;';
      tokenRow.appendChild(tokenError);
      content.appendChild(tokenRow);

      // Chat ID input
      var groupRow = document.createElement('div');
      groupRow.style = 'margin-bottom: 10px;';
      var groupLabel = document.createElement('label');
      groupLabel.style = 'display: flex; justify-content: space-between; align-items: flex-end; color: #888; font-size: 11px; margin-bottom: 4px;';
      groupLabel.innerHTML = "<span>Chat ID <span style=\"color:#555;\">(grupo: -100..., DM: seu user ID)</span></span><span id=\"pinboard-chat-title\" style=\"color:#10b981; font-weight:600; font-size:12px;\"></span>";
      groupRow.appendChild(groupLabel);
      var groupInput = document.createElement('input');
      groupInput.type = 'text';
      groupInput.placeholder = '-1001234567890 ou 123456789';
      groupInput.value = settings.telegramChatId || '';
      groupInput.style = "\n                width: 100%; padding: 10px 12px; border-radius: 8px;\n                border: 1px solid #333; background: #15181c; color: white;\n                font-size: 12px; box-sizing: border-box; font-family: monospace;\n                transition: border-color 0.3s ease;\n            ";
      groupRow.appendChild(groupInput);
      content.appendChild(groupRow);

      // Botão Verificar bot
      var verifyRow = document.createElement('div');
      verifyRow.style = 'margin-bottom: 12px;';
      var verifyBtn = document.createElement('button');
      verifyBtn.innerText = 'Verificar bot';
      verifyBtn.style = "\n                padding: 8px 16px; border-radius: 20px;\n                background: #1d9bf0; border: none;\n                color: white; cursor: pointer; font-size: 12px; font-weight: 600;\n                transition: background 0.2s ease;\n            ";
      verifyBtn.onmouseenter = function () {
        return verifyBtn.style.background = '#1a8cd8';
      };
      verifyBtn.onmouseleave = function () {
        return verifyBtn.style.background = '#1d9bf0';
      };
      verifyBtn.onclick = /*#__PURE__*/_asyncToGenerator(/*#__PURE__*/_regenerator().m(function _callee() {
        var token, groupId, result, chatTitleInfo, chatRes, chatTitleEl;
        return _regenerator().w(function (_context) {
          while (1) switch (_context.n) {
            case 0:
              token = tokenInput.value.trim();
              groupId = groupInput.value.trim();
              if (token) {
                _context.n = 1;
                break;
              }
              tokenError.innerText = '❌ Insira o token do bot';
              tokenError.style.display = 'block';
              updateStatus('invalid', 'Token não configurado');
              return _context.a(2);
            case 1:
              tokenError.style.display = 'none';
              updateStatus('validating', 'Verificando...');
              verifyBtn.disabled = true;
              verifyBtn.innerText = 'Verificando...';
              _context.n = 2;
              return validateTelegramCredentials(token);
            case 2:
              result = _context.v;
              verifyBtn.disabled = false;
              verifyBtn.innerText = 'Verificar bot';
              if (!result.valid) {
                _context.n = 5;
                break;
              }
              chatTitleInfo = '';
              if (!groupId) {
                _context.n = 4;
                break;
              }
              _context.n = 3;
              return validateTelegramChat(token, groupId);
            case 3:
              chatRes = _context.v;
              if (chatRes.valid) chatTitleInfo = chatRes.title;
            case 4:
              chatTitleEl = document.getElementById('pinboard-chat-title');
              if (chatTitleEl) chatTitleEl.innerText = chatTitleInfo;
              saveSetting('telegramToken', token);
              if (groupId) saveSetting('telegramChatId', groupId);
              updateStatus('valid', "Conectado: @".concat(result.botName, " \u2713"));
              tokenInput.style.borderColor = '#22c55e';
              showSaveIndicator(tokenInput);
              _context.n = 6;
              break;
            case 5:
              updateStatus('invalid', 'Token inválido');
              tokenError.innerText = "\u274C ".concat(result.error || 'Falha na validação');
              tokenError.style.display = 'block';
              tokenInput.style.borderColor = '#ef4444';
            case 6:
              return _context.a(2);
          }
        }, _callee);
      }));
      verifyRow.appendChild(verifyBtn);
      content.appendChild(verifyRow);

      // Salvar chat ID ao mudar
      groupInput.onchange = function () {
        var val = groupInput.value.trim();
        if (val) {
          saveSetting('telegramChatId', val);
          showSaveIndicator(groupInput);
        }
      };

      // Toggle backup automático
      var autoRow = document.createElement('div');
      autoRow.style = 'display: flex; align-items: center; justify-content: space-between; padding: 10px 12px; background: #15181c; border-radius: 8px; margin-top: 2px;';
      autoRow.innerHTML = '<div><span style="color: white; font-size: 13px;">Backup automático</span><br><span style="color: #666; font-size: 11px;">Envia imagens ao salvar bookmark</span></div>';
      var autoToggle = document.createElement('button');
      var isOn = settings.telegramAutoBackup;
      autoToggle.innerHTML = isOn ? 'On' : 'Off';

      // Toggle formato de upload
      var formatRow = document.createElement('div');
      formatRow.style = 'margin-top: 15px; margin-bottom: 5px;';
      formatRow.innerHTML = "\n                <label style=\"display: flex; align-items: center; gap: 6px; color: white; font-size: 13px; margin-bottom: 6px;\">\n                    Modo de Envio \n                    <span title=\"Caso haja compress\xE3o na imagem ao ler fotos longas, o envio como documento garante zero compress\xE3o adicional e tamanho exato daquele download em cache.\" style=\"cursor: help; color: #888; border: 1px solid #444; border-radius: 50%; width: 14px; height: 14px; display: inline-flex; align-items: center; justify-content: center; font-size: 10px;\">?</span>\n                </label>\n            ";
      var formatSelect = document.createElement('select');
      formatSelect.innerHTML = "\n                <option value=\"document\">Documento (Original / Sem restri\xE7\xF5es)</option>\n                <option value=\"photo\">Foto (Pode haver compress\xE3o)</option>\n                <option value=\"both\">Ambos (Pesa 2x no chat)</option>\n            ";
      formatSelect.value = settings.telegramUploadMode || 'document';
      formatSelect.style = "\n                width: 100%; padding: 8px 10px; border-radius: 8px;\n                border: 1px solid #333; background: #15181c; color: white;\n                font-size: 12px; cursor: pointer; outline: none;\n            ";
      formatSelect.onchange = function (e) {
        return saveSetting('telegramUploadMode', e.target.value);
      };
      formatRow.appendChild(formatSelect);
      content.appendChild(formatRow);
      autoToggle.style = "padding: 8px 18px; border-radius: 20px; border: none; cursor: pointer; font-size: 12px; font-weight: 600; background: ".concat(isOn ? '#1d9bf0' : '#333', "; color: ").concat(isOn ? 'white' : '#888', "; transition: all 0.2s;");
      autoToggle.onclick = function () {
        isOn = !isOn;
        saveSetting('telegramAutoBackup', isOn);
        autoToggle.innerHTML = isOn ? 'On' : 'Off';
        autoToggle.style.background = isOn ? '#1d9bf0' : '#333';
        autoToggle.style.color = isOn ? 'white' : '#888';
      };
      autoRow.appendChild(autoToggle);
      content.appendChild(autoRow);

      // Filtro de tags
      var filterRow = document.createElement('div');
      filterRow.style = 'margin-top: 12px; padding-top: 12px; border-top: 1px solid #2a2a2a;';
      filterRow.innerHTML = '<label style="display: block; color: #888; font-size: 11px; margin-bottom: 4px;">Filtro de Tags <span style="color: #555;">(opcional)</span></label>';
      var filterHint = document.createElement('div');
      filterHint.innerText = 'Se preenchido, só faz backup de bookmarks com estas tags:';
      filterHint.style = 'color: #555; font-size: 10px; margin-bottom: 8px;';
      filterRow.appendChild(filterHint);
      var filterTagsContainer = document.createElement('div');
      filterTagsContainer.style = 'display: flex; flex-wrap: wrap; gap: 6px;';
      var allTags = getTags();
      var selectedFilterTags = new Set(settings.telegramFilterTags || []);
      if (allTags.length === 0) {
        var noTagsMsg = document.createElement('span');
        noTagsMsg.innerText = 'Nenhuma tag criada ainda';
        noTagsMsg.style = 'color: #555; font-size: 11px; font-style: italic;';
        filterTagsContainer.appendChild(noTagsMsg);
      } else {
        allTags.forEach(function (tag) {
          var tagChip = document.createElement('button');
          var isSelected = selectedFilterTags.has(tag);
          tagChip.innerText = tag;
          tagChip.style = "\n                        padding: 4px 10px; border-radius: 12px; border: none;\n                        cursor: pointer; font-size: 11px; transition: all 0.2s;\n                        background: ".concat(isSelected ? '#22c55e' : '#2d2d2d', ";\n                        color: ").concat(isSelected ? 'white' : '#888', ";\n                    ");
          tagChip.onclick = function () {
            if (selectedFilterTags.has(tag)) {
              selectedFilterTags.delete(tag);
              tagChip.style.background = '#2d2d2d';
              tagChip.style.color = '#888';
            } else {
              selectedFilterTags.add(tag);
              tagChip.style.background = '#22c55e';
              tagChip.style.color = 'white';
            }
            saveSetting('telegramFilterTags', Array.from(selectedFilterTags));
          };
          filterTagsContainer.appendChild(tagChip);
        });
      }
      filterRow.appendChild(filterTagsContainer);
      content.appendChild(filterRow);
      var routesBtn = document.createElement('button');
      routesBtn.innerHTML = "<span>Configurar Rotas de T\xF3picos</span>";
      routesBtn.style = 'margin-top: 15px; width: 100%; padding: 12px 16px; border-radius: 10px; border: 1px solid #3d8bd9; background: rgba(29, 155, 240, 0.1); color: #1d9bf0; cursor: pointer; display: flex; align-items: center; justify-content: center; font-size: 13px; font-weight: 500; transition: all 0.2s;';
      routesBtn.onmouseenter = function () {
        routesBtn.style.background = 'rgba(29, 155, 240, 0.2)';
      };
      routesBtn.onmouseleave = function () {
        routesBtn.style.background = 'rgba(29, 155, 240, 0.1)';
      };
      routesBtn.onclick = function () {
        return TelegramRoutesModal();
      };
      content.appendChild(routesBtn);
    }));

    // === SEÇÃO 4: AUTOMAÇÃO ===
    settingsContainer.appendChild(createCollapsibleSection('automation', ICON_USER, 'Automação', function (content) {
      var autoTagBtn = document.createElement('button');
      autoTagBtn.innerHTML = "".concat(ICON_USER, " <span>Gerenciar Auto-tags por Pessoa</span>");
      autoTagBtn.style = 'width: 100%; padding: 12px 16px; border-radius: 10px; border: 1px solid #333; background: #15181c; color: rgba(255,255,255,0.8); cursor: pointer; display: flex; align-items: center; justify-content: center; gap: 8px; font-size: 13px; transition: all 0.2s;';
      autoTagBtn.onmouseenter = function () {
        autoTagBtn.style.borderColor = '#1d9bf0';
        autoTagBtn.style.color = '#1d9bf0';
      };
      autoTagBtn.onmouseleave = function () {
        autoTagBtn.style.borderColor = '#333';
        autoTagBtn.style.color = 'rgba(255,255,255,0.8)';
      };
      autoTagBtn.onclick = function () {
        return AutotagModal();
      };
      content.appendChild(autoTagBtn);
    }));

    // === SEÇÃO 5: DESENVOLVEDOR ===
    var ICON_CODE = "<svg xmlns=\"http://www.w3.org/2000/svg\" width=\"16\" height=\"16\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\" style=\"vertical-align: middle;\"><polyline points=\"16 18 22 12 16 6\"/><polyline points=\"8 6 2 12 8 18\"/></svg>";
    settingsContainer.appendChild(createCollapsibleSection('developer', ICON_CODE, 'Desenvolvedor', function (content) {
      content.appendChild(createToggleRow('Modo Debug', 'Mostra logs detalhados no console do navegador', 'debugMode'));
    }));
    modal.appendChild(settingsContainer);
    overlay.appendChild(modal);
    overlay.onclick = function (e) {
      if (e.target === overlay) {
        overlay.remove();
        if (onSave) {
          // Executa onSave assincronamente pra não travar o fechamento visual da UI
          setTimeout(onSave, 10);
        }
      }
    };
    document.body.appendChild(overlay);
  }

