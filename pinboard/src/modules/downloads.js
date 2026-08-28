  // ==================== LOCAL DOWNLOAD ====================
  function downloadImage(url, filename) {
    GM_download({
      url: url,
      name: filename,
      saveAs: false,
      onload: function onload() {
        return showToast("Download conclu\xEDdo: ".concat(filename));
      },
      onerror: function onerror(err) {
        console.error('[pinboard] Download failed:', err);
        showToast('Erro no download');
      }
    });
  }
  function showImageSelectModal(images, handle, postId, onDownloadSelected) {
    var existing = document.getElementById('pinboard-img-select-modal');
    if (existing) existing.remove();

    var modal = document.createElement('div');
    modal.id = 'pinboard-img-select-modal';
    modal.style.cssText = [
      "position:fixed",
      "top:0",
      "left:0",
      "width:100vw",
      "height:100vh",
      "background:rgba(0, 0, 0, 0.75)",
      "backdrop-filter:blur(4px)",
      "z-index:1000000",
      "display:flex",
      "justify-content:center",
      "align-items:center",
      "font-family:" + LOCAL_FONT_STACK,
      "user-select:none"
    ].join(";");

    var content = document.createElement('div');
    content.style.cssText = [
      "background:#15181c",
      "border:1px solid #2f3336",
      "border-radius:16px",
      "width:90%",
      "max-width:480px",
      "padding:20px",
      "box-shadow:0 8px 32px rgba(0, 0, 0, 0.5)",
      "display:flex",
      "flex-direction:column",
      "gap:16px",
      "animation:pinboardModalFade 0.2s ease-out"
    ].join(";");

    if (!document.getElementById('pinboard-modal-anim-style')) {
      var style = document.createElement('style');
      style.id = 'pinboard-modal-anim-style';
      style.textContent = "@keyframes pinboardModalFade { from { opacity: 0; transform: scale(0.95); } to { opacity: 1; transform: scale(1); } }";
      document.head.appendChild(style);
    }

    var header = document.createElement('div');
    header.style.cssText = "display:flex; justify-content:space-between; align-items:center;";

    var title = document.createElement('h3');
    title.innerText = 'Selecionar Mídias para Baixar';
    title.style.cssText = "margin:0; color:#fff; font-size:16px; font-weight:700;";

    var closeBtn = document.createElement('button');
    closeBtn.innerHTML = "&#10005;";
    closeBtn.style.cssText = "background:transparent; border:none; color:#888; font-size:16px; cursor:pointer; padding:4px; transition:color 0.2s;";
    closeBtn.onmouseenter = function() { closeBtn.style.color = '#fff'; };
    closeBtn.onmouseleave = function() { closeBtn.style.color = '#888'; };
    closeBtn.onclick = function() { modal.remove(); };

    header.appendChild(title);
    header.appendChild(closeBtn);
    content.appendChild(header);

    var grid = document.createElement('div');
    grid.style.cssText = [
      "display:grid",
      "grid-template-columns:repeat(2, 1fr)",
      "gap:12px",
      "max-height:320px",
      "overflow-y:auto",
      "padding:4px"
    ].join(";");

    var selectedUrls = new Set(images);

    images.forEach(function(url, idx) {
      var itemWrapper = document.createElement('div');
      itemWrapper.style.cssText = [
        "position:relative",
        "aspect-ratio:16/9",
        "border-radius:8px",
        "border:2px solid #22c55e",
        "overflow:hidden",
        "cursor:pointer",
        "background:#000",
        "transition:border-color 0.2s"
      ].join(";");

      var isVideo = url.includes('.mp4') || url.includes('video.twimg.com');
      var thumbUrl = url;
      if (!isVideo && url.includes('pbs.twimg.com/media/')) {
        thumbUrl = url.replace(/name=[^&]+/, 'name=small');
      }

      var mediaElement;
      if (isVideo) {
        mediaElement = document.createElement('video');
        mediaElement.src = url;
        mediaElement.muted = true;
        mediaElement.currentTime = 0.5;
        mediaElement.style.cssText = "width:100%; height:100%; object-fit:cover;";
      } else {
        mediaElement = document.createElement('img');
        mediaElement.src = thumbUrl;
        mediaElement.style.cssText = "width:100%; height:100%; object-fit:cover;";
      }

      var checkboxContainer = document.createElement('div');
      checkboxContainer.style.cssText = [
        "position:absolute",
        "top:6px",
        "left:6px",
        "width:20px",
        "height:20px",
        "border-radius:50%",
        "background:#22c55e",
        "display:flex",
        "align-items:center",
        "justify-content:center",
        "color:white",
        "font-size:11px",
        "font-weight:bold",
        "box-shadow:0 2px 4px rgba(0,0,0,0.5)",
        "transition:background 0.2s, border 0.2s"
      ].join(";");
      checkboxContainer.innerHTML = '✓';

      itemWrapper.appendChild(mediaElement);
      itemWrapper.appendChild(checkboxContainer);

      itemWrapper.onclick = function() {
        if (selectedUrls.has(url)) {
          selectedUrls.delete(url);
          itemWrapper.style.borderColor = '#2f3336';
          checkboxContainer.style.background = 'rgba(0,0,0,0.6)';
          checkboxContainer.style.border = '1px solid #888';
          checkboxContainer.innerHTML = '';
        } else {
          selectedUrls.add(url);
          itemWrapper.style.borderColor = '#22c55e';
          checkboxContainer.style.background = '#22c55e';
          checkboxContainer.style.border = 'none';
          checkboxContainer.innerHTML = '✓';
        }
      };

      grid.appendChild(itemWrapper);
    });

    content.appendChild(grid);

    var footer = document.createElement('div');
    footer.style.cssText = "display:flex; gap:12px; justify-content:flex-end; align-items:center; margin-top:8px;";

    var selectAllBtn = document.createElement('button');
    selectAllBtn.innerText = 'Desmarcar Todos';
    selectAllBtn.style.cssText = [
      "background:transparent",
      "border:1px solid #536471",
      "color:#eff3f4",
      "padding:8px 16px",
      "border-radius:999px",
      "font-weight:700",
      "font-size:13px",
      "cursor:pointer",
      "transition:background 0.2s"
    ].join(";");
    selectAllBtn.onmouseenter = function() { selectAllBtn.style.background = 'rgba(255,255,255,0.08)'; };
    selectAllBtn.onmouseleave = function() { selectAllBtn.style.background = 'transparent'; };

    var isAllSelected = true;
    selectAllBtn.onclick = function() {
      if (isAllSelected) {
        selectedUrls.clear();
        Array.from(grid.children).forEach(function(itemWrapper) {
          itemWrapper.style.borderColor = '#2f3336';
          var checkboxContainer = itemWrapper.querySelector('div');
          checkboxContainer.style.background = 'rgba(0,0,0,0.6)';
          checkboxContainer.style.border = '1px solid #888';
          checkboxContainer.innerHTML = '';
        });
        selectAllBtn.innerText = 'Selecionar Todos';
        isAllSelected = false;
      } else {
        images.forEach(function(url) { selectedUrls.add(url); });
        Array.from(grid.children).forEach(function(itemWrapper) {
          itemWrapper.style.borderColor = '#22c55e';
          var checkboxContainer = itemWrapper.querySelector('div');
          checkboxContainer.style.background = '#22c55e';
          checkboxContainer.style.border = 'none';
          checkboxContainer.innerHTML = '✓';
        });
        selectAllBtn.innerText = 'Desmarcar Todos';
        isAllSelected = true;
      }
    };

    var downloadBtn = document.createElement('button');
    downloadBtn.innerText = 'Baixar Mídias';
    downloadBtn.style.cssText = [
      "background:#22c55e",
      "border:none",
      "color:white",
      "padding:8px 20px",
      "border-radius:999px",
      "font-weight:700",
      "font-size:13px",
      "cursor:pointer",
      "transition:background 0.2s"
    ].join(";");
    downloadBtn.onmouseenter = function() { downloadBtn.style.background = '#1a9f4c'; };
    downloadBtn.onmouseleave = function() { downloadBtn.style.background = '#22c55e'; };
    downloadBtn.onclick = function() {
      if (selectedUrls.size === 0) {
        alert('Nenhuma imagem selecionada.');
        return;
      }
      onDownloadSelected(Array.from(selectedUrls));
      modal.remove();
    };

    footer.appendChild(selectAllBtn);
    footer.appendChild(downloadBtn);
    content.appendChild(footer);
    modal.appendChild(content);
    document.body.appendChild(modal);
  }
  // --- Criador de ZIP inline (sem dependência externa) ---
  function crc32(data) {
    var table = new Uint32Array(256);
    for (var i = 0; i < 256; i++) {
      var c = i;
      for (var j = 0; j < 8; j++) {
        c = (c & 1) ? (0xEDB88320 ^ (c >>> 1)) : (c >>> 1);
      }
      table[i] = c >>> 0;
    }
    var crc = 0xFFFFFFFF;
    for (var k = 0; k < data.length; k++) {
      crc = table[(crc ^ data[k]) & 0xFF] ^ (crc >>> 8);
    }
    return (crc ^ 0xFFFFFFFF) >>> 0;
  }

  function createZipBlob(files) {
    // files = [{name: string, data: Uint8Array}, ...]
    // ZIP com método STORE (sem compressão) — ideal para imagens já comprimidas
    var parts = [];
    var centralParts = [];
    var offset = 0;
    var encoder = new TextEncoder();

    for (var i = 0; i < files.length; i++) {
      var nameBytes = encoder.encode(files[i].name);
      var fileData = files[i].data;
      var fileCrc = crc32(fileData);
      var size = fileData.length;

      // Local file header (30 bytes + nome)
      var local = new ArrayBuffer(30 + nameBytes.length);
      var lv = new DataView(local);
      lv.setUint32(0, 0x04034b50, true);       // assinatura
      lv.setUint16(4, 20, true);                // versão necessária
      lv.setUint16(6, 0, true);                 // flags
      lv.setUint16(8, 0, true);                 // compressão STORE
      lv.setUint16(10, 0, true);                // hora modificação
      lv.setUint16(12, 0, true);                // data modificação
      lv.setUint32(14, fileCrc, true);           // crc32
      lv.setUint32(18, size, true);              // tamanho comprimido
      lv.setUint32(22, size, true);              // tamanho descomprimido
      lv.setUint16(26, nameBytes.length, true);  // tamanho do nome
      lv.setUint16(28, 0, true);                 // extra field
      new Uint8Array(local).set(nameBytes, 30);

      parts.push(new Uint8Array(local));
      parts.push(fileData);

      // Central directory header (46 bytes + nome)
      var central = new ArrayBuffer(46 + nameBytes.length);
      var cv = new DataView(central);
      cv.setUint32(0, 0x02014b50, true);        // assinatura
      cv.setUint16(4, 20, true);                // versão que criou
      cv.setUint16(6, 20, true);                // versão necessária
      cv.setUint16(8, 0, true);                 // flags
      cv.setUint16(10, 0, true);                // compressão STORE
      cv.setUint16(12, 0, true);                // hora modificação
      cv.setUint16(14, 0, true);                // data modificação
      cv.setUint32(16, fileCrc, true);           // crc32
      cv.setUint32(20, size, true);              // tamanho comprimido
      cv.setUint32(24, size, true);              // tamanho descomprimido
      cv.setUint16(28, nameBytes.length, true);  // tamanho do nome
      cv.setUint16(30, 0, true);                 // extra field
      cv.setUint16(32, 0, true);                 // comentário
      cv.setUint16(34, 0, true);                 // disco
      cv.setUint16(36, 0, true);                 // atributos internos
      cv.setUint32(38, 0, true);                 // atributos externos
      cv.setUint32(42, offset, true);            // offset do header local
      new Uint8Array(central).set(nameBytes, 46);

      centralParts.push(new Uint8Array(central));
      offset += 30 + nameBytes.length + size;
    }

    // Adicionar central directory ao final
    var centralOffset = offset;
    var centralSize = 0;
    for (var c = 0; c < centralParts.length; c++) {
      parts.push(centralParts[c]);
      centralSize += centralParts[c].length;
    }

    // End of central directory (22 bytes)
    var endBuf = new ArrayBuffer(22);
    var ev = new DataView(endBuf);
    ev.setUint32(0, 0x06054b50, true);          // assinatura
    ev.setUint16(4, 0, true);                   // disco
    ev.setUint16(6, 0, true);                   // disco do central dir
    ev.setUint16(8, files.length, true);         // entradas neste disco
    ev.setUint16(10, files.length, true);        // total de entradas
    ev.setUint32(12, centralSize, true);         // tamanho do central dir
    ev.setUint32(16, centralOffset, true);       // offset do central dir
    ev.setUint16(20, 0, true);                   // comentário
    parts.push(new Uint8Array(endBuf));

    return new Blob(parts, { type: 'application/zip' });
  }

  function saveZipBlob(blob, filename, successMsg) {
    console.log('[pinboard] saveZipBlob: blob size =', blob.size, 'filename =', filename);
    // Método 1: GM_download com blob URL
    try {
      var blobUrl = URL.createObjectURL(blob);
      console.log('[pinboard] Tentando GM_download com blob URL:', blobUrl);
      GM_download({
        url: blobUrl,
        name: filename,
        saveAs: false,
        onload: function () {
          console.log('[pinboard] GM_download blob URL: sucesso');
          showToast(successMsg);
          setTimeout(function () { URL.revokeObjectURL(blobUrl); }, 5000);
        },
        onerror: function (err) {
          console.warn('[pinboard] GM_download blob URL falhou:', JSON.stringify(err));
          URL.revokeObjectURL(blobUrl);
          saveZipFallback2(blob, filename, successMsg);
        }
      });
    } catch (e) {
      console.warn('[pinboard] GM_download lançou exceção:', e);
      saveZipFallback2(blob, filename, successMsg);
    }
  }

  function saveZipFallback2(blob, filename, successMsg) {
    // Método 2: anchor click via unsafeWindow para escapar do sandbox
    console.log('[pinboard] Tentando fallback anchor via contexto da página');
    try {
      var realWindow = typeof unsafeWindow !== 'undefined' ? unsafeWindow : window;
      var blobUrl = realWindow.URL.createObjectURL(blob);
      var a = realWindow.document.createElement('a');
      a.style.display = 'none';
      a.href = blobUrl;
      a.download = filename;
      realWindow.document.body.appendChild(a);
      a.click();
      setTimeout(function () {
        if (a.parentNode) a.parentNode.removeChild(a);
        realWindow.URL.revokeObjectURL(blobUrl);
      }, 10000);
      showToast(successMsg);
      console.log('[pinboard] Fallback anchor: clique disparado');
    } catch (e) {
      console.warn('[pinboard] Fallback anchor falhou:', e);
      saveZipFallback3(blob, filename, successMsg);
    }
  }

  function saveZipFallback3(blob, filename, successMsg) {
    // Método 3: converter para data URL e abrir em nova aba
    console.log('[pinboard] Tentando fallback data URL');
    var reader = new FileReader();
    reader.onloadend = function () {
      try {
        var w = window.open(reader.result, '_blank');
        if (w) {
          showToast(successMsg + " (abriu em nova aba)");
        } else {
          showToast("Erro: popup bloqueado. Permita popups para x.com");
        }
      } catch (e) {
        console.error('[pinboard] Todos os métodos de download falharam:', e);
        showToast("Erro: não foi possível salvar o ZIP");
      }
    };
    reader.readAsDataURL(blob);
  }

  function downloadImagesAsZip(urls, filenames, zipFilename) {
    console.log('[pinboard] downloadImagesAsZip: iniciando', urls.length, 'arquivos');
    showToast("Preparando ZIP...");
    var zipFiles = [];
    var count = 0;
    var total = urls.length;
    var hasErrors = false;

    urls.forEach(function (url, idx) {
      var name = filenames[idx];
      console.log('[pinboard] Baixando para ZIP:', name, url);
      GM_xmlhttpRequest({
        method: "GET",
        url: url,
        responseType: "arraybuffer",
        onload: function (response) {
          console.log('[pinboard] Download concluído:', name, 'status:', response.status, 'bytes:', response.response ? response.response.byteLength : 0);
          if (response.status === 200 && response.response) {
            zipFiles.push({ name: name, data: new Uint8Array(response.response) });
          } else {
            console.error("[pinboard] Falha ao baixar para o ZIP:", url, response.status);
            hasErrors = true;
          }
          count++;
          if (count === total) {
            buildAndSaveZip();
          }
        },
        onerror: function (err) {
          console.error("[pinboard] Erro ao baixar para o ZIP:", url, err);
          hasErrors = true;
          count++;
          if (count === total) {
            buildAndSaveZip();
          }
        }
      });
    });

    function buildAndSaveZip() {
      console.log('[pinboard] buildAndSaveZip: arquivos coletados =', zipFiles.length);
      if (zipFiles.length === 0) {
        showToast("Erro: nenhum arquivo foi baixado para o ZIP");
        return;
      }
      showToast("Gerando arquivo ZIP...");
      try {
        var blob = createZipBlob(zipFiles);
        console.log('[pinboard] ZIP criado: size =', blob.size);
        var msg = hasErrors ? "ZIP concluído com avisos (veja o console)" : "Download do ZIP concluído!";
        saveZipBlob(blob, zipFilename, msg);
      } catch (e) {
        console.error('[pinboard] Erro ao criar ZIP:', e);
        showToast("Erro ao gerar ZIP: " + e.message);
      }
    }
  }
  function loadImageFromBlob(_x6) {
    return _loadImageFromBlob.apply(this, arguments);
  }
  function _loadImageFromBlob() {
    _loadImageFromBlob = _asyncToGenerator(/*#__PURE__*/_regenerator().m(function _callee0(blob) {
      var objectUrl, image, _t1;
      return _regenerator().w(function (_context10) {
        while (1) switch (_context10.p = _context10.n) {
          case 0:
            objectUrl = URL.createObjectURL(blob);
            _context10.p = 1;
            _context10.n = 2;
            return new Promise(function (resolve, reject) {
              var img = new Image();
              img.onload = function () {
                return resolve(img);
              };
              img.onerror = function () {
                return reject(new Error('Falha ao decodificar imagem para mescla'));
              };
              img.src = objectUrl;
            });
          case 2:
            image = _context10.v;
            return _context10.a(2, {
              image: image,
              revoke: function revoke() {
                return URL.revokeObjectURL(objectUrl);
              }
            });
          case 3:
            _context10.p = 3;
            _t1 = _context10.v;
            URL.revokeObjectURL(objectUrl);
            throw _t1;
          case 4:
            return _context10.a(2);
        }
      }, _callee0, null, [[1, 3]]);
    }));
    return _loadImageFromBlob.apply(this, arguments);
  }
  function getMergeCandidates(_x7, _x8) {
    return _getMergeCandidates.apply(this, arguments);
  }
  function _getMergeCandidates() {
    _getMergeCandidates = _asyncToGenerator(/*#__PURE__*/_regenerator().m(function _callee1(bookmark, index) {
      var _bookmark$images2, _bookmark$telegramUrl3;
      var candidates, original, url4k, tgRef, url, _t10;
      return _regenerator().w(function (_context11) {
        while (1) switch (_context11.p = _context11.n) {
          case 0:
            candidates = [];
            original = bookmark === null || bookmark === void 0 || (_bookmark$images2 = bookmark.images) === null || _bookmark$images2 === void 0 ? void 0 : _bookmark$images2[index];
            if (original) {
              url4k = formatTwitterUrl(original);
              if (url4k) candidates.push(url4k);
              if (url4k && url4k.includes('name=4096x4096')) {
                candidates.push(url4k.replace('name=4096x4096', 'name=large'));
              }
              if (original !== url4k) candidates.push(original);
            }
            tgRef = bookmark === null || bookmark === void 0 || (_bookmark$telegramUrl3 = bookmark.telegramUrls) === null || _bookmark$telegramUrl3 === void 0 ? void 0 : _bookmark$telegramUrl3[index];
            if (!tgRef) {
              _context11.n = 6;
              break;
            }
            if (!tgRef.startsWith('tg:')) {
              _context11.n = 5;
              break;
            }
            _context11.p = 1;
            _context11.n = 2;
            return getTelegramFileUrl(tgRef.slice(3));
          case 2:
            url = _context11.v;
            if (url) candidates.push(url);
            _context11.n = 4;
            break;
          case 3:
            _context11.p = 3;
            _t10 = _context11.v;
          case 4:
            _context11.n = 6;
            break;
          case 5:
            if (tgRef.startsWith('https://')) {
              candidates.push(tgRef);
            }
          case 6:
            return _context11.a(2, _toConsumableArray(new Set(candidates.filter(Boolean))));
        }
      }, _callee1, null, [[1, 3]]);
    }));
    return _getMergeCandidates.apply(this, arguments);
  }
  var mergeInProgressIds = new Set();
  function mergeBookmarkImages(_x9) {
    return _mergeBookmarkImages.apply(this, arguments);
  }
  function _mergeBookmarkImages() {
    _mergeBookmarkImages = _asyncToGenerator(/*#__PURE__*/_regenerator().m(function _callee10(bookmark) {
      var decoded, failedIndexes, _bookmark$postUrl$mat5, idx, candidates, loaded, _iterator6, _step6, candidate, blob, decodedImage, targetWidth, drawHeights, totalHeight, canvas, ctx, y, outBlob, handle, postId, filename, _t11, _t12, _t13;
      return _regenerator().w(function (_context12) {
        while (1) switch (_context12.p = _context12.n) {
          case 0:
            if (!(!bookmark || !Array.isArray(bookmark.images) || bookmark.images.length < 2)) {
              _context12.n = 1;
              break;
            }
            showToast('Este post precisa ter 2+ imagens para mesclar');
            return _context12.a(2, null);
          case 1:
            if (!bookmark.images.some(function (url) {
              return (url || '').toLowerCase().includes('.mp4');
            })) {
              _context12.n = 2;
              break;
            }
            showToast('Não é possível mesclar posts que contêm vídeos');
            return _context12.a(2, null);
          case 2:
            if (!mergeInProgressIds.has(bookmark.id)) {
              _context12.n = 3;
              break;
            }
            showToast('Mescla já em andamento para este post');
            return _context12.a(2, null);
          case 3:
            mergeInProgressIds.add(bookmark.id);
            decoded = [];
            failedIndexes = [];
            _context12.p = 4;
            showToast("Mesclando ".concat(bookmark.images.length, " imagens..."));
            idx = 0;
          case 5:
            if (!(idx < bookmark.images.length)) {
              _context12.n = 19;
              break;
            }
            _context12.n = 6;
            return getMergeCandidates(bookmark, idx);
          case 6:
            candidates = _context12.v;
            loaded = null;
            _iterator6 = _createForOfIteratorHelper(candidates);
            _context12.p = 7;
            _iterator6.s();
          case 8:
            if ((_step6 = _iterator6.n()).done) {
              _context12.n = 14;
              break;
            }
            candidate = _step6.value;
            _context12.p = 9;
            _context12.n = 10;
            return downloadUrlAsBlob(candidate);
          case 10:
            blob = _context12.v;
            _context12.n = 11;
            return loadImageFromBlob(blob);
          case 11:
            decodedImage = _context12.v;
            loaded = {
              image: decodedImage.image,
              revoke: decodedImage.revoke,
              source: candidate
            };
            return _context12.a(3, 14);
          case 12:
            _context12.p = 12;
            _t11 = _context12.v;
            console.warn("[pinboard] Merge: falha ao carregar imagem ".concat(idx + 1, " de"), candidate, _t11.message || _t11);
          case 13:
            _context12.n = 8;
            break;
          case 14:
            _context12.n = 16;
            break;
          case 15:
            _context12.p = 15;
            _t12 = _context12.v;
            _iterator6.e(_t12);
          case 16:
            _context12.p = 16;
            _iterator6.f();
            return _context12.f(16);
          case 17:
            if (!loaded) {
              failedIndexes.push(idx + 1);
            } else {
              decoded.push(loaded);
            }
          case 18:
            idx++;
            _context12.n = 5;
            break;
          case 19:
            if (!(failedIndexes.length > 0)) {
              _context12.n = 20;
              break;
            }
            throw new Error("Falha ao carregar imagem(ns): ".concat(failedIndexes.join(', ')));
          case 20:
            targetWidth = Math.max.apply(Math, _toConsumableArray(decoded.map(function (item) {
              return item.image.naturalWidth || item.image.width || 0;
            })));
            drawHeights = decoded.map(function (item) {
              var w = item.image.naturalWidth || item.image.width || 1;
              var h = item.image.naturalHeight || item.image.height || 1;
              return Math.max(1, Math.round(h * (targetWidth / w)));
            });
            totalHeight = drawHeights.reduce(function (sum, h) {
              return sum + h;
            }, 0);
            if (!(targetWidth < 2 || totalHeight < 2)) {
              _context12.n = 21;
              break;
            }
            throw new Error('Dimensões inválidas para mescla');
          case 21:
            if (!(targetWidth > 16384 || totalHeight > 32767)) {
              _context12.n = 22;
              break;
            }
            throw new Error('Imagem final muito grande para o navegador');
          case 22:
            canvas = document.createElement('canvas');
            canvas.width = targetWidth;
            canvas.height = totalHeight;
            ctx = canvas.getContext('2d');
            if (ctx) {
              _context12.n = 23;
              break;
            }
            throw new Error('Não foi possível criar canvas para mescla');
          case 23:
            ctx.fillStyle = '#000';
            ctx.fillRect(0, 0, targetWidth, totalHeight);
            ctx.imageSmoothingEnabled = true;
            ctx.imageSmoothingQuality = 'high';
            y = 0;
            decoded.forEach(function (item, idx) {
              ctx.drawImage(item.image, 0, y, targetWidth, drawHeights[idx]);
              y += drawHeights[idx];
            });
            _context12.n = 24;
            return new Promise(function (resolve, reject) {
              canvas.toBlob(function (blob) {
                if (!blob) {
                  reject(new Error('Falha ao exportar imagem mesclada'));
                  return;
                }
                resolve(blob);
              }, 'image/jpeg', 0.96);
            });
          case 24:
            outBlob = _context12.v;
            handle = extractHandle(bookmark.postUrl) || 'unknown';
            postId = ((_bookmark$postUrl$mat5 = bookmark.postUrl.match(/status\/(\d+)/)) === null || _bookmark$postUrl$mat5 === void 0 ? void 0 : _bookmark$postUrl$mat5[1]) || bookmark.id;
            filename = "@".concat(handle, "_").concat(postId, "_merged.jpg");
            console.log('[pinboard] Merge concluido:', {
              bookmarkId: bookmark.id,
              imagens: bookmark.images.length,
              arquivo: filename,
              fontes: decoded.map(function (item) {
                return item.source;
              })
            });
            return _context12.a(2, {
              blob: outBlob,
              filename: filename,
              width: targetWidth,
              height: totalHeight
            });
          case 25:
            _context12.p = 25;
            _t13 = _context12.v;
            console.error('[pinboard] Falha ao mesclar imagens:', _t13);
            showToast("Erro na mescla: ".concat(_t13.message || 'falha desconhecida'));
            return _context12.a(2, null);
          case 26:
            _context12.p = 26;
            decoded.forEach(function (item) {
              try {
                item.revoke();
              } catch (_) {
                // ignore
              }
            });
            mergeInProgressIds.delete(bookmark.id);
            return _context12.f(26);
          case 27:
            return _context12.a(2);
        }
      }, _callee10, null, [[9, 12], [7, 15, 16, 17], [4, 25, 26, 27]]);
    }));
    return _mergeBookmarkImages.apply(this, arguments);
  }
  function saveMergedImageToGallery(_x0, _x1) {
    return _saveMergedImageToGallery.apply(this, arguments);
  }
  function _saveMergedImageToGallery() {
    _saveMergedImageToGallery = _asyncToGenerator(/*#__PURE__*/_regenerator().m(function _callee11(bookmark, mergeInfo) {
      var _bookmark$postUrl$mat6;
      var handle, postId, fileName, caption, telegramRef, mergedUrl, bookmarks, bmIdx;
      return _regenerator().w(function (_context13) {
        while (1) switch (_context13.n) {
          case 0:
            if (!(!bookmark || !mergeInfo || !mergeInfo.blob)) {
              _context13.n = 1;
              break;
            }
            return _context13.a(2, null);
          case 1:
            handle = extractHandle(bookmark.postUrl) || 'unknown';
            postId = ((_bookmark$postUrl$mat6 = bookmark.postUrl.match(/status\/(\d+)/)) === null || _bookmark$postUrl$mat6 === void 0 ? void 0 : _bookmark$postUrl$mat6[1]) || bookmark.id;
            fileName = "@".concat(handle, "_").concat(postId, "_merged_").concat(Date.now(), ".jpg");
            caption = "@".concat(handle, " \u2014 ").concat(bookmark.postUrl, " (mescla)"); // uploadToTelegram já retorna 'tg:{file_id}'
            _context13.n = 2;
            return uploadToTelegram(mergeInfo.blob, fileName, caption);
          case 2:
            telegramRef = _context13.v;
            if (telegramRef) {
              _context13.n = 3;
              break;
            }
            throw new Error('Telegram não retornou file_id para a imagem mesclada');
          case 3:
            // Armazenar como 'tg:{file_id}' — URL real obtida via getFile quando necessário
            mergedUrl = telegramRef;
            bookmarks = getBookmarks();
            bmIdx = bookmarks.findIndex(function (b) {
              return b.id === bookmark.id;
            });
            if (bmIdx !== -1) {
              bookmarks[bmIdx].mergedImageUrl = mergedUrl;
              bookmarks[bmIdx].mergedImageUpdatedAt = new Date().toISOString();
              saveBookmarks(bookmarks);
            }
            bookmark.mergedImageUrl = mergedUrl;
            bookmark.mergedImageUpdatedAt = new Date().toISOString();
            console.log('[pinboard] Mescla salva na galeria (Telegram):', {
              bookmarkId: bookmark.id,
              mergedUrl: mergedUrl
            });
            return _context13.a(2, mergedUrl);
        }
      }, _callee11);
    }));
    return _saveMergedImageToGallery.apply(this, arguments);
  }
  function downloadBookmarkImages(bookmark) {
    var _bookmark$postUrl$mat2;
    if (!bookmark || !bookmark.images || bookmark.images.length === 0) {
      showToast('Nenhuma imagem para baixar');
      return;
    }
    if (bookmark.mergedImageUrl) {
      var mergedFilename = getMergedImageFilename(bookmark);
      downloadImage(bookmark.mergedImageUrl, mergedFilename);
      showToast('Baixando imagem mesclada...');
      selectedItems.clear();
      return;
    }
    var handle = extractHandle(bookmark.postUrl) || 'unknown';
    var postId = ((_bookmark$postUrl$mat2 = bookmark.postUrl.match(/status\/(\d+)/)) === null || _bookmark$postUrl$mat2 === void 0 ? void 0 : _bookmark$postUrl$mat2[1]) || bookmark.id;

    var urls = [];
    var filenames = [];
    bookmark.images.forEach(function (img, idx) {
      var _getImageUrl = getImageUrl(bookmark, idx),
        url = _getImageUrl.url;
      var ext = url.includes('.mp4') ? 'mp4' : url.includes('.png') ? 'png' : 'jpg';
      var filename = "".concat(handle, "_").concat(postId, "_").concat(idx + 1, ".").concat(ext);
      urls.push(url);
      filenames.push(filename);
    });

    var settings = getSettings();
    if (settings.downloadAsZip && urls.length > 1) {
      var zipFilename = "@".concat(handle, "_").concat(postId, ".zip");
      downloadImagesAsZip(urls, filenames, zipFilename);
    } else {
      urls.forEach(function (url, idx) {
        var filename = filenames[idx];
        setTimeout(function () {
          return downloadImage(url, filename);
        }, idx * 300);
      });
      showToast("Baixando ".concat(urls.length, " imagem(ns)..."));
    }
    selectedItems.clear();
  }
  function downloadSelectedItems() {
    if (selectedItems.size === 0) {
      showToast('Nenhum item selecionado');
      return;
    }
    var bookmarks = getBookmarks();
    var urls = [];
    var filenames = [];

    selectedItems.forEach(function (id) {
      var bookmark = bookmarks.find(function (b) {
        return b.id === id;
      });
      if (bookmark && bookmark.images) {
        var _bookmark$postUrl$mat3;
        var handle = extractHandle(bookmark.postUrl) || 'unknown';
        var postId = ((_bookmark$postUrl$mat3 = bookmark.postUrl.match(/status\/(\d+)/)) === null || _bookmark$postUrl$mat3 === void 0 ? void 0 : _bookmark$postUrl$mat3[1]) || bookmark.id;

        if (bookmark.mergedImageUrl) {
          var mergedFilename = getMergedImageFilename(bookmark);
          urls.push(bookmark.mergedImageUrl);
          filenames.push(mergedFilename);
          return;
        }

        bookmark.images.forEach(function (img, idx) {
          var _getImageUrl2 = getImageUrl(bookmark, idx),
            url = _getImageUrl2.url;
          var ext = url.includes('.mp4') ? 'mp4' : url.includes('.png') ? 'png' : 'jpg';
          var filename = "@".concat(handle, "_").concat(postId, "_").concat(idx + 1, ".").concat(ext);
          urls.push(url);
          filenames.push(filename);
        });
      }
    });

    var settings = getSettings();
    if (settings.downloadAsZip && urls.length > 1) {
      downloadImagesAsZip(urls, filenames, "pinboard_bulk_download.zip");
    } else if (urls.length > 0) {
      var delayOffset = 0;
      urls.forEach(function (url, idx) {
        var filename = filenames[idx];
        setTimeout(function () {
          return downloadImage(url, filename);
        }, delayOffset * 300);
        delayOffset++;
      });
      showToast("Baixando ".concat(urls.length, " arquivo(s) de ").concat(selectedItems.size, " bookmark(s)..."));
    }

    selectedItems.clear();
    updateGalleryContent();
    updateBulkUI();
  }
