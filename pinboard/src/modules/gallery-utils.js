  function debounce(func, delay) {
    var timeout;
    return function () {
      var _this = this;
      for (var _len = arguments.length, args = new Array(_len), _key = 0; _key < _len; _key++) {
        args[_key] = arguments[_key];
      }
      clearTimeout(timeout);
      timeout = setTimeout(function () {
        return func.apply(_this, args);
      }, delay);
    };
  }
  function getGalleryTitleText() {
    var title = String(getSettings().galleryTitle || '').trim();
    if (title) return title;
    return DEFAULT_SETTINGS.galleryTitle;
  }
  function startInlineGalleryTitleEdit() {
    var titleEl = document.getElementById('pinboard-title');
    var editBtn = document.getElementById('pinboard-title-edit');
    if (!titleEl || document.getElementById('pinboard-title-input')) return;
    var originalTitle = getGalleryTitleText();
    var input = document.createElement('input');
    input.id = 'pinboard-title-input';
    input.type = 'text';
    input.value = originalTitle;
    input.setAttribute('aria-label', 'Editar título da galeria');
    input.style = 'width: min(420px, 52vw); padding: 5px 10px; border-radius: 10px; border: 1px solid #1d9bf0; background: rgba(0,0,0,0.55); color: #1d9bf0; font-size: 24px; font-weight: 700; outline: none; box-shadow: 0 0 0 3px rgba(29,155,240,0.18);';
    var isFinished = false;
    var finishEditing = function finishEditing(shouldSave) {
      if (isFinished) return;
      isFinished = true;
      var nextTitle = String(input.value || '').trim();
      if (shouldSave && nextTitle) {
        saveSetting('galleryTitle', nextTitle);
        titleEl.innerText = nextTitle;
        showToast('Título atualizado');
      } else if (shouldSave && !nextTitle) {
        titleEl.innerText = originalTitle;
        showToast('Título vazio descartado');
      } else {
        titleEl.innerText = originalTitle;
      }
      input.remove();
      titleEl.style.display = '';
      if (editBtn) editBtn.style.display = '';
    };
    input.onkeydown = function (event) {
      if (event.key === 'Enter') {
        event.preventDefault();
        finishEditing(true);
        return;
      }
      if (event.key === 'Escape') {
        event.preventDefault();
        finishEditing(false);
      }
    };
    input.onblur = function () {
      finishEditing(true);
    };
    titleEl.parentNode.insertBefore(input, titleEl);
    titleEl.style.display = 'none';
    if (editBtn) editBtn.style.display = 'none';
    input.focus();
    input.select();
  }
  function resolveViewerSource(bookmark, imageIndex, renderedSource) {
    if (!bookmark) return '';
    if (renderedSource && renderedSource.indexOf('data:image/gif;base64') !== 0) return renderedSource;
    var imageData = getImageUrl(bookmark, imageIndex);
    if (imageData && imageData.url) return imageData.url;
    if (bookmark.images && bookmark.images[imageIndex]) return formatTwitterUrl(bookmark.images[imageIndex]);
    return renderedSource || '';
  }
  function resolveViewerTelegramFallback(bookmark, imageIndex, onSuccess, onFailure) {
    if (!bookmark || !bookmark.telegramUrls) {
      onFailure();
      return;
    }
    var tgRef = bookmark.telegramUrls[imageIndex];
    if (!tgRef) {
      onFailure();
      return;
    }
    if (tgRef.indexOf('https://') === 0) {
      onSuccess(tgRef);
      return;
    }
    if (tgRef.indexOf('tg:') !== 0) {
      onFailure();
      return;
    }
    getTelegramFileUrl(tgRef.slice(3)).then(function (url) {
      if (url) {
        onSuccess(url);
        return;
      }
      onFailure();
    }).catch(function () {
      onFailure();
    });
  }
  function showImageViewer(bookmark, startIndex, renderedSources) {
    if (!bookmark || !bookmark.images || bookmark.images.length === 0) return;
    var sources = renderedSources || [];
    var currentIndex = Math.max(0, Math.min(startIndex || 0, bookmark.images.length - 1));
    var zoom = 1;
    var panX = 0;
    var panY = 0;
    var isDragging = false;
    var triedLargeFallback = false;
    var triedTelegramFallback = false;
    var dragStartX = 0;
    var dragStartY = 0;
    var dragOriginX = 0;
    var dragOriginY = 0;
    var dragMoved = false;
    var isViewableImageIndex = function isViewableImageIndex(index) {
      var source = bookmark.images[index] || '';
      source = String(source).toLowerCase();
      return source.indexOf('.mp4') === -1 && source.indexOf('video.twimg.com') === -1;
    };
    if (!isViewableImageIndex(currentIndex)) {
      showToast('Vídeos abrem em nova aba');
      return;
    }
    var overlay = document.createElement('div');
    overlay.id = 'pinboard-image-viewer';
    overlay.setAttribute('data-pinboard-overlay', 'true');
    overlay.style = 'position: fixed; inset: 0; z-index: 10006; background: radial-gradient(circle at 50% 20%, rgba(29,155,240,0.12), rgba(0,0,0,0.96) 44%, rgba(0,0,0,0.99)); color: white; display: flex; flex-direction: column; align-items: center; justify-content: center; font-family: ' + LOCAL_FONT_STACK + '; overflow: hidden;';
    var topBar = document.createElement('div');
    topBar.style = 'position: absolute; top: 18px; left: 20px; right: 20px; z-index: 3; display: flex; align-items: center; justify-content: space-between; gap: 12px; pointer-events: none;';
    var counter = document.createElement('div');
    counter.style = 'background: rgba(15,18,22,0.78); border: 1px solid rgba(255,255,255,0.14); color: #d7e7f7; border-radius: 9999px; padding: 8px 13px; font-size: 13px; box-shadow: 0 12px 30px rgba(0,0,0,0.35); pointer-events: auto;';
    topBar.appendChild(counter);
    var controls = document.createElement('div');
    controls.style = 'display: flex; align-items: center; gap: 8px; pointer-events: auto; background: rgba(15,18,22,0.78); border: 1px solid rgba(255,255,255,0.14); border-radius: 9999px; padding: 6px; box-shadow: 0 12px 30px rgba(0,0,0,0.35);';
    var createControlButton = function createControlButton(label, title) {
      var button = document.createElement('button');
      button.innerHTML = label;
      button.title = title;
      button.style = 'min-width: 34px; height: 34px; border: none; border-radius: 9999px; background: transparent; color: white; cursor: pointer; font-size: 16px; font-weight: 700; display: inline-flex; align-items: center; justify-content: center; transition: background 0.2s, color 0.2s;';
      button.onmouseenter = function () {
        button.style.background = 'rgba(29,155,240,0.22)';
        button.style.color = '#8bd0ff';
      };
      button.onmouseleave = function () {
        button.style.background = 'transparent';
        button.style.color = 'white';
      };
      return button;
    };
    var zoomOutBtn = createControlButton('−', 'Diminuir zoom');
    var zoomInBtn = createControlButton('+', 'Aumentar zoom');
    var zoomPercent = document.createElement('span');
    zoomPercent.style = 'min-width: 48px; height: 30px; border-radius: 9999px; background: rgba(255,255,255,0.08); color: #d7e7f7; display: inline-flex; align-items: center; justify-content: center; font-size: 12px; font-weight: 800; letter-spacing: 0.02em;';
    var resetBtn = createControlButton('Fit', 'Ajustar à tela');
    resetBtn.style.minWidth = '44px';
    resetBtn.style.fontSize = '13px';
    var openBtn = createControlButton(ICON_EXTERNAL_LINK, 'Abrir original');
    var closeBtn = createControlButton(ICON_X, 'Fechar');
    controls.appendChild(zoomPercent);
    controls.appendChild(zoomOutBtn);
    controls.appendChild(zoomInBtn);
    controls.appendChild(resetBtn);
    controls.appendChild(openBtn);
    controls.appendChild(closeBtn);
    topBar.appendChild(controls);
    overlay.appendChild(topBar);
    var stage = document.createElement('div');
    stage.style = 'position: absolute; inset: 0; display: flex; align-items: center; justify-content: center; overflow: hidden; cursor: default;';
    overlay.appendChild(stage);
    var viewerFrame = document.createElement('div');
    viewerFrame.style = 'position: relative; display: inline-flex; align-items: center; justify-content: center; max-width: calc(92vw - 128px); max-height: 86vh;';
    stage.appendChild(viewerFrame);
    var image = document.createElement('img');
    image.alt = 'Imagem do bookmark';
    image.draggable = false;
    image.style = 'max-width: calc(92vw - 128px); max-height: 86vh; object-fit: contain; user-select: none; transform-origin: center center; transition: transform 0.12s ease-out; box-shadow: 0 30px 80px rgba(0,0,0,0.55); border-radius: 10px; cursor: zoom-in;';
    viewerFrame.appendChild(image);
    var styleViewerArrowButton = function styleViewerArrowButton(button, sideProperty) {
      button.style.position = 'absolute';
      button.style[sideProperty] = '-68px';
      button.style.top = '50%';
      button.style.transform = 'translateY(-50%)';
      button.style.width = '52px';
      button.style.height = '52px';
      button.style.minWidth = '52px';
      button.style.borderRadius = '9999px';
      button.style.background = 'rgba(15,18,22,0.86)';
      button.style.border = '1px solid rgba(255,255,255,0.18)';
      button.style.boxShadow = '0 16px 38px rgba(0,0,0,0.42), inset 0 1px 0 rgba(255,255,255,0.08)';
      button.style.color = '#f5fbff';
      button.style.padding = '0';
      button.style.fontSize = '0';
      button.style.lineHeight = '1';
      button.style.display = 'inline-flex';
      button.style.alignItems = 'center';
      button.style.justifyContent = 'center';
      button.style.zIndex = '2';
      var svg = button.querySelector('svg');
      if (svg) {
        svg.style.display = 'block';
        svg.style.filter = 'drop-shadow(0 2px 4px rgba(0,0,0,0.38))';
      }
      button.onmouseenter = function () {
        button.style.background = 'rgba(29,155,240,0.28)';
        button.style.color = '#bfe7ff';
        button.style.borderColor = 'rgba(139,208,255,0.42)';
      };
      button.onmouseleave = function () {
        button.style.background = 'rgba(15,18,22,0.86)';
        button.style.color = '#f5fbff';
        button.style.borderColor = 'rgba(255,255,255,0.18)';
      };
    };
    var prevBtn = createControlButton(ICON_CHEVRON_LEFT, 'Imagem anterior');
    styleViewerArrowButton(prevBtn, 'left');
    var nextBtn = createControlButton(ICON_CHEVRON_RIGHT, 'Próxima imagem');
    styleViewerArrowButton(nextBtn, 'right');
    viewerFrame.appendChild(prevBtn);
    viewerFrame.appendChild(nextBtn);
    var updateZoomDisplay = function updateZoomDisplay() {
      zoomPercent.innerText = Math.round(zoom * 100) + '%';
    };
    var setZoom = function setZoom(nextZoom) {
      zoom = Math.max(0.5, Math.min(nextZoom, 6));
      if (zoom <= 1) {
        panX = 0;
        panY = 0;
      }
      image.style.transform = 'translate(' + panX + 'px, ' + panY + 'px) scale(' + zoom + ')';
      image.style.cursor = zoom > 1 ? 'grab' : 'zoom-in';
      updateZoomDisplay();
    };
    var resetView = function resetView() {
      zoom = 1;
      panX = 0;
      panY = 0;
      setZoom(1);
    };
    var closeViewer;
    var showImageAtIndex = function showImageAtIndex(nextIndex) {
      if (nextIndex < 0 || nextIndex >= bookmark.images.length) return;
      currentIndex = nextIndex;
      triedLargeFallback = false;
      triedTelegramFallback = false;
      resetView();
      counter.innerText = currentIndex + 1 + ' / ' + bookmark.images.length;
      prevBtn.style.display = bookmark.images.length > 1 ? 'inline-flex' : 'none';
      nextBtn.style.display = bookmark.images.length > 1 ? 'inline-flex' : 'none';
      image.style.opacity = '0.45';
      image.src = resolveViewerSource(bookmark, currentIndex, sources[currentIndex]);
    };
    var showRelativeImage = function showRelativeImage(direction) {
      if (bookmark.images.length < 2) return;
      for (var step = 1; step <= bookmark.images.length; step++) {
        var nextIndex = (currentIndex + direction * step + bookmark.images.length) % bookmark.images.length;
        if (isViewableImageIndex(nextIndex)) {
          showImageAtIndex(nextIndex);
          return;
        }
      }
    };
    var onKeyDown = function onKeyDown(event) {
      if (event.key === 'Escape') {
        event.preventDefault();
        closeViewer();
        return;
      }
      if (event.key === 'ArrowLeft') {
        event.preventDefault();
        showRelativeImage(-1);
        return;
      }
      if (event.key === 'ArrowRight') {
        event.preventDefault();
        showRelativeImage(1);
        return;
      }
      if (event.key === '+' || event.key === '=') {
        event.preventDefault();
        setZoom(zoom + 0.25);
        return;
      }
      if (event.key === '-') {
        event.preventDefault();
        setZoom(zoom - 0.25);
        return;
      }
      if (event.key === '0') {
        event.preventDefault();
        resetView();
      }
    };
    var onMouseMove = function onMouseMove(event) {
      if (!isDragging) return;
      if (Math.abs(event.clientX - dragStartX) > 3 || Math.abs(event.clientY - dragStartY) > 3) {
        dragMoved = true;
      }
      panX = dragOriginX + event.clientX - dragStartX;
      panY = dragOriginY + event.clientY - dragStartY;
      setZoom(zoom);
    };
    var onMouseUp = function onMouseUp() {
      if (!isDragging) return;
      isDragging = false;
      image.style.cursor = zoom > 1 ? 'grab' : 'zoom-in';
      if (dragMoved) {
        setTimeout(function () {
          dragMoved = false;
        }, 0);
      }
    };
    closeViewer = function closeViewer() {
      document.removeEventListener('keydown', onKeyDown);
      document.removeEventListener('mousemove', onMouseMove);
      document.removeEventListener('mouseup', onMouseUp);
      overlay.remove();
    };
    image.onload = function () {
      image.style.opacity = '1';
    };
    image.onerror = function () {
      if (!triedLargeFallback && image.src.indexOf('name=4096x4096') > -1) {
        triedLargeFallback = true;
        image.src = image.src.replace('name=4096x4096', 'name=large');
        return;
      }
      if (triedTelegramFallback) {
        showToast('Não foi possível carregar a imagem');
        return;
      }
      triedTelegramFallback = true;
      resolveViewerTelegramFallback(bookmark, currentIndex, function (url) {
        image.src = url;
      }, function () {
        showToast('Não foi possível carregar a imagem');
      });
    };
    stage.onwheel = function (event) {
      event.preventDefault();
      setZoom(zoom + (event.deltaY < 0 ? 0.18 : -0.18));
    };
    stage.onmousedown = function (event) {
      if (event.target !== image) return;
      if (zoom <= 1) return;
      event.preventDefault();
      isDragging = true;
      dragMoved = false;
      dragStartX = event.clientX;
      dragStartY = event.clientY;
      dragOriginX = panX;
      dragOriginY = panY;
      image.style.cursor = 'grabbing';
    };
    document.addEventListener('mousemove', onMouseMove);
    document.addEventListener('mouseup', onMouseUp);
    image.onclick = function (event) {
      event.stopPropagation();
      if (dragMoved) {
        dragMoved = false;
        return;
      }
      if (zoom > 1) {
        resetView();
        return;
      }
      setZoom(2);
    };
    stage.ondblclick = function () {
      if (zoom > 1) {
        resetView();
        return;
      }
      setZoom(2);
    };
    overlay.onclick = function (event) {
      if (event.target === overlay || event.target === stage) closeViewer();
    };
    viewerFrame.onclick = function (event) {
      if (event.target === viewerFrame) closeViewer();
    };
    prevBtn.onclick = function (event) {
      event.stopPropagation();
      showRelativeImage(-1);
    };
    nextBtn.onclick = function (event) {
      event.stopPropagation();
      showRelativeImage(1);
    };
    zoomOutBtn.onclick = function (event) {
      event.stopPropagation();
      setZoom(zoom - 0.25);
    };
    zoomInBtn.onclick = function (event) {
      event.stopPropagation();
      setZoom(zoom + 0.25);
    };
    resetBtn.onclick = function (event) {
      event.stopPropagation();
      resetView();
    };
    openBtn.onclick = function (event) {
      event.stopPropagation();
      if (image.src) window.open(image.src, '_blank');
    };
    closeBtn.onclick = function (event) {
      event.stopPropagation();
      closeViewer();
    };
    document.addEventListener('keydown', onKeyDown);
    document.body.appendChild(overlay);
    showImageAtIndex(currentIndex);
  }
  function showMergedImageViewer(imageUrl) {
    if (!imageUrl) return;
    showImageViewer({
      images: [imageUrl],
      telegramUrls: []
    }, 0, [imageUrl]);
  }

