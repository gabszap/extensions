  function showPreview(e, src) {
    if (!src) return;
    hidePreview();
    previewEl = document.createElement('div');
    previewEl.style = "\n            position: fixed; z-index: 10002; pointer-events: none;\n            background: #000; border: 2px solid #1d9bf0; border-radius: 12px;\n            padding: 5px; box-shadow: 0 10px 40px rgba(0,0,0,0.8);\n        ";
    var isVideo = (src || '').toLowerCase().includes('.mp4');
    var img = document.createElement(isVideo ? 'video' : 'img');
    if (isVideo) {
      img.muted = true;
      img.loop = true;
      img.autoplay = true; // Sempre tocar no hover
      img.setAttribute('playsinline', '');
      // Para garantir autoplay dinâmico em alguns browsers, forçar play ao ser anexado
      setTimeout(function () {
        if (document.body.contains(img)) img.play().catch(function () {});
      }, 50);
    }
    img.src = src;
    img.style = 'max-width: 400px; max-height: 400px; border-radius: 8px; display: block;';
    previewEl.appendChild(img);
    document.body.appendChild(previewEl);

    // Posicionar - garantir que fique dentro da tela
    var rect = e.target.getBoundingClientRect();
    var previewHeight = 410; // max-height + padding
    var previewWidth = 420;
    var left = rect.right + 10;
    var top = rect.top;

    // Se não cabe à direita, mostra à esquerda
    if (left + previewWidth > window.innerWidth) {
      left = rect.left - previewWidth - 10;
    }

    // Se não cabe embaixo, ajusta pra cima
    if (top + previewHeight > window.innerHeight) {
      top = window.innerHeight - previewHeight - 10;
    }

    // Garantir que não fique negativo
    if (top < 10) top = 10;
    if (left < 10) left = 10;
    previewEl.style.left = left + 'px';
    previewEl.style.top = top + 'px';
  }
  function hidePreview() {
    if (previewEl) {
      previewEl.remove();
      previewEl = null;
    }
  }

