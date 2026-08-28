  function showToast(message) {
    var existing = document.getElementById('pinboard-toast');
    if (existing) existing.remove();
    var toast = document.createElement('div');
    toast.id = 'pinboard-toast';
    toast.innerText = message;
    toast.style = "\n            position: fixed; bottom: 90px; right: 20px; z-index: 10003;\n            background: #1d9bf0; color: white; padding: 12px 20px;\n            border-radius: 10px; font-size: 14px; font-weight: 500;\n            font-family: ".concat(LOCAL_FONT_STACK, "; letter-spacing: 0.01em;\n            box-shadow: 0 4px 12px rgba(0,0,0,0.3);\n            animation: slideIn 0.3s ease;\n        ");

    // Add animation keyframes
    if (!document.getElementById('pinboard-toast-style')) {
      var style = document.createElement('style');
      style.id = 'pinboard-toast-style';
      style.textContent = "\n                @keyframes slideIn {\n                    from { opacity: 0; transform: translateX(50px); }\n                    to { opacity: 1; transform: translateX(0); }\n                }\n                @keyframes slideOut {\n                    from { opacity: 1; transform: translateX(0); }\n                    to { opacity: 0; transform: translateX(50px); }\n                }\n            ";
      document.head.appendChild(style);
    }
    document.body.appendChild(toast);
    setTimeout(function () {
      toast.style.animation = 'slideOut 0.3s ease';
      setTimeout(function () {
        return toast.remove();
      }, 300);
    }, 2500);
  }

  // Toast centralizado estilo X (para adicionar/remover bookmarks)
  function showBookmarkToast(message) {
    var showButton = arguments.length > 1 && arguments[1] !== undefined ? arguments[1] : false;
    var existing = document.getElementById('pinboard-center-toast');
    if (existing) existing.remove();
    var toast = document.createElement('div');
    toast.id = 'pinboard-center-toast';
    toast.style = "\n            position: fixed; bottom: 50px; left: 50%; transform: translateX(-50%);\n            z-index: 10004; display: flex; align-items: center;\n            background: #1d9bf0; color: white;\n            border-radius: 4px; font-size: 15px; font-weight: 400;\n            font-family: ".concat(LOCAL_FONT_STACK, "; letter-spacing: 0.01em;\n            box-shadow: 0 4px 12px rgba(0,0,0,0.4);\n            animation: toastSlideUp 0.25s ease;\n            overflow: hidden;\n        ");
    var textSpan = document.createElement('span');
    textSpan.innerText = message;
    textSpan.style = 'padding: 12px 16px;';
    toast.appendChild(textSpan);
    if (showButton) {
      var divider = document.createElement('div');
      divider.style = 'width: 1px; height: 100%; background: rgba(255,255,255,0.3); align-self: stretch;';
      toast.appendChild(divider);
      var actionBtn = document.createElement('button');
      actionBtn.innerText = 'Ver galeria';
      actionBtn.style = "\n                background: transparent; border: none; color: white;\n                padding: 12px 16px; font-size: 15px; font-weight: 600;\n                font-family: ".concat(LOCAL_FONT_STACK, "; letter-spacing: 0.01em;\n                cursor: pointer; transition: background 0.2s;\n            ");
      actionBtn.onmouseenter = function () {
        return actionBtn.style.background = 'rgba(255,255,255,0.1)';
      };
      actionBtn.onmouseleave = function () {
        return actionBtn.style.background = 'transparent';
      };
      actionBtn.onclick = function () {
        toast.remove();
        createGalleryModal();
      };
      toast.appendChild(actionBtn);
    }

    // Adicionar animação
    if (!document.getElementById('pinboard-center-toast-style')) {
      var style = document.createElement('style');
      style.id = 'pinboard-center-toast-style';
      style.textContent = "\n                @keyframes toastSlideUp {\n                    from { opacity: 0; transform: translateX(-50%) translateY(20px); }\n                    to { opacity: 1; transform: translateX(-50%) translateY(0); }\n                }\n                @keyframes toastSlideDown {\n                    from { opacity: 1; transform: translateX(-50%) translateY(0); }\n                    to { opacity: 0; transform: translateX(-50%) translateY(20px); }\n                }\n            ";
      document.head.appendChild(style);
    }
    document.body.appendChild(toast);
    setTimeout(function () {
      toast.style.animation = 'toastSlideDown 0.25s ease';
      setTimeout(function () {
        return toast.remove();
      }, 250);
    }, 3000);
  }
  function showConfirmModal(message, onConfirm) {
    var overlay = document.createElement('div');
    overlay.setAttribute('data-pinboard-overlay', 'true');
    overlay.style = "\n            position: fixed; top: 0; left: 0; width: 100%; height: 100%;\n            background: rgba(0,0,0,0.8); z-index: 10002;\n            display: flex; justify-content: center; align-items: center;\n            font-family: ".concat(LOCAL_FONT_STACK, ";\n        ");
    var modal = document.createElement('div');
    modal.style = "\n            background: #15181c; padding: 25px; border-radius: 16px;\n            width: 350px; max-width: 90%; color: white; border: 1px solid #333;\n            text-align: center;\n        ";
    var icon = document.createElement('div');
    icon.innerHTML = "<svg xmlns=\"http://www.w3.org/2000/svg\" width=\"48\" height=\"48\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"#f4212e\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6\"/><path d=\"M3 6h18\"/><path d=\"M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2\"/></svg>";
    icon.style = 'margin-bottom: 15px;';
    modal.appendChild(icon);
    var text = document.createElement('p');
    text.innerText = message;
    text.style = 'margin: 0 0 20px 0; font-size: 16px; color: #ccc;';
    modal.appendChild(text);
    var btnRow = document.createElement('div');
    btnRow.style = 'display: flex; gap: 10px;';
    var cancelBtn = document.createElement('button');
    cancelBtn.innerText = 'Cancelar';
    cancelBtn.style = 'flex: 1; background: #333; color: white; border: none; padding: 12px; border-radius: 8px; cursor: pointer; font-size: 14px;';
    cancelBtn.onclick = function () {
      return overlay.remove();
    };
    var confirmBtn = document.createElement('button');
    confirmBtn.innerText = 'Excluir';
    confirmBtn.style = 'flex: 1; background: #f4212e; color: white; border: none; padding: 12px; border-radius: 8px; cursor: pointer; font-size: 14px; font-weight: bold;';
    confirmBtn.onclick = function () {
      overlay.remove();
      onConfirm();
    };
    btnRow.appendChild(cancelBtn);
    btnRow.appendChild(confirmBtn);
    modal.appendChild(btnRow);
    overlay.appendChild(modal);
    overlay.onclick = function (e) {
      if (e.target === overlay) overlay.remove();
    };
    document.body.appendChild(overlay);
  }

  // Modal de escolha assíncrona com múltiplas opções - Interface melhorada
  function showChoiceModal(message, options) {
    return new Promise(function (resolve) {
      var overlay = document.createElement('div');
      overlay.setAttribute('data-pinboard-overlay', 'true');
      overlay.style = "\n                position: fixed; top: 0; left: 0; width: 100%; height: 100%;\n                background: rgba(0,0,0,0.85); z-index: 10002;\n                display: flex; justify-content: center; align-items: center;\n                animation: fadeIn 0.15s ease;\n                font-family: -apple-system, BlinkMacSystemFont, \"Segoe UI\", Roboto, Helvetica, Arial, sans-serif;\n            ";
      var modal = document.createElement('div');
      modal.style = "\n                background: linear-gradient(145deg, #15181c 0%, #1a1d21 100%);\n                padding: 0; border-radius: 16px;\n                width: 380px; max-width: 90%; color: white;\n                border: 1px solid #2a2a2a; overflow: hidden;\n                box-shadow: 0 20px 40px rgba(0,0,0,0.4);\n                animation: slideUp 0.2s ease;\n            ";

      // Header com ícone
      var header = document.createElement('div');
      header.style = "\n                padding: 24px 24px 16px 24px; text-align: center;\n                background: linear-gradient(180deg, rgba(234,179,8,0.08) 0%, transparent 100%);\n            ";
      var iconCircle = document.createElement('div');
      iconCircle.innerHTML = "<svg xmlns=\"http://www.w3.org/2000/svg\" width=\"28\" height=\"28\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"white\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M17.5 19H9a7 7 0 1 1 6.71-9h1.79a4.5 4.5 0 1 1 0 9Z\"/></svg>";
      iconCircle.style = "\n                width: 56px; height: 56px; border-radius: 14px;\n                background: linear-gradient(135deg, #667292 0%, #4a5568 100%);\n                display: flex; align-items: center; justify-content: center;\n                margin: 0 auto 16px auto;\n                box-shadow: 0 4px 12px rgba(102,114,146,0.3);\n            ";
      header.appendChild(iconCircle);
      var title = document.createElement('h3');
      title.innerText = 'Backup no Telegram';
      title.style = 'margin: 0 0 8px 0; font-size: 18px; font-weight: 600; color: white;';
      header.appendChild(title);
      var text = document.createElement('p');
      text.innerText = message;
      text.style = 'margin: 0; font-size: 14px; color: #888; line-height: 1.4;';
      header.appendChild(text);
      modal.appendChild(header);

      // Botões
      var btnContainer = document.createElement('div');
      btnContainer.style = 'padding: 16px 24px 24px 24px; display: flex; flex-direction: column; gap: 10px;';
      options.forEach(function (opt, idx) {
        var btn = document.createElement('button');
        btn.innerText = opt.label;

        // Estilo diferenciado baseado no tipo
        var btnStyle = '';
        if (opt.value === 'delete') {
          btnStyle = "\n                        background: #dc2626; color: white; border: none;\n                        font-weight: 600;\n                    ";
        } else if (opt.value === 'keep') {
          btnStyle = "\n                        background: #2a2a2a; color: white; border: none;\n                        font-weight: 500;\n                    ";
        } else {
          btnStyle = "\n                        background: transparent; color: #666; border: 1px solid #333;\n                        font-weight: 400;\n                    ";
        }
        btn.style = "\n                    width: 100%; padding: 12px 16px; border-radius: 10px; cursor: pointer;\n                    font-size: 14px; transition: all 0.2s; text-align: center;\n                    ".concat(btnStyle, "\n                ");
        btn.onmouseenter = function () {
          if (opt.value === 'delete') btn.style.background = '#b91c1c';else if (opt.value === 'keep') btn.style.background = '#3a3a3a';else {
            btn.style.borderColor = '#555';
            btn.style.color = '#999';
          }
        };
        btn.onmouseleave = function () {
          if (opt.value === 'delete') btn.style.background = '#dc2626';else if (opt.value === 'keep') btn.style.background = '#2a2a2a';else {
            btn.style.borderColor = '#333';
            btn.style.color = '#666';
          }
        };
        btn.onclick = function () {
          overlay.remove();
          resolve(opt.value);
        };
        btnContainer.appendChild(btn);
      });
      modal.appendChild(btnContainer);
      overlay.appendChild(modal);
      overlay.onclick = function (e) {
        if (e.target === overlay) {
          overlay.remove();
          resolve(null);
        }
      };
      document.body.appendChild(overlay);
    });
  }

