  // ==================== FEEDBACK VISUAL ====================
  function showSaveIndicator(inputElement) {
    var _inputElement$parentE;
    if (!inputElement) return;

    // Adicionar estilos de animação se não existirem
    if (!document.getElementById('pinboard-save-indicator-style')) {
      var style = document.createElement('style');
      style.id = 'pinboard-save-indicator-style';
      style.textContent = "\n                @keyframes saveGlow {\n                    0% { box-shadow: 0 0 0 0 rgba(34, 197, 94, 0.4); }\n                    50% { box-shadow: 0 0 8px 2px rgba(34, 197, 94, 0.3); }\n                    100% { box-shadow: 0 0 0 0 rgba(34, 197, 94, 0); }\n                }\n                @keyframes checkFadeIn {\n                    from { opacity: 0; transform: scale(0.8); }\n                    to { opacity: 1; transform: scale(1); }\n                }\n                @keyframes checkFadeOut {\n                    from { opacity: 1; transform: scale(1); }\n                    to { opacity: 0; transform: scale(0.8); }\n                }\n            ";
      document.head.appendChild(style);
    }

    // Aplicar glow verde no input
    inputElement.style.animation = 'saveGlow 1s ease';
    setTimeout(function () {
      return inputElement.style.animation = '';
    }, 1000);

    // Criar checkmark indicator
    var existingCheck = (_inputElement$parentE = inputElement.parentElement) === null || _inputElement$parentE === void 0 ? void 0 : _inputElement$parentE.querySelector('.save-check-indicator');
    if (existingCheck) existingCheck.remove();
    var checkmark = document.createElement('span');
    checkmark.className = 'save-check-indicator';
    checkmark.innerHTML = ICON_CHECK;
    checkmark.style = "\n            position: absolute; right: 10px; top: 50%; transform: translateY(-50%);\n            color: #22c55e; display: flex; align-items: center;\n            animation: checkFadeIn 0.2s ease;\n        ";

    // Garantir que o parent tem position relative
    var parent = inputElement.parentElement;
    if (parent && getComputedStyle(parent).position === 'static') {
      parent.style.position = 'relative';
    }
    if (parent) {
      parent.appendChild(checkmark);
      setTimeout(function () {
        checkmark.style.animation = 'checkFadeOut 0.3s ease forwards';
        setTimeout(function () {
          return checkmark.remove();
        }, 300);
      }, 1200);
    }
  }

