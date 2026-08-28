  function getHeaderValue(rawHeaders, headerName) {
    if (!rawHeaders) return '';
    var escaped = headerName.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    var re = new RegExp("^".concat(escaped, ":\\s*(.+)$"), 'im');
    var match = rawHeaders.match(re);
    return match ? match[1].trim() : '';
  }
  function guessImageExtension(mimeType, fallbackUrl) {
    var type = (mimeType || '').toLowerCase();
    if (type.includes('mp4') || type.includes('video')) return 'mp4';
    if (type.includes('png')) return 'png';
    if (type.includes('webp')) return 'webp';
    if (type.includes('gif')) return 'gif';
    if (type.includes('jpeg') || type.includes('jpg')) return 'jpg';
    var cleanUrl = (fallbackUrl || '').split('?')[0].toLowerCase();
    if (cleanUrl.endsWith('.mp4')) return 'mp4';
    if (cleanUrl.endsWith('.png')) return 'png';
    if (cleanUrl.endsWith('.webp')) return 'webp';
    if (cleanUrl.endsWith('.gif')) return 'gif';
    return 'jpg';
  }
  function downloadUrlAsBlob(url) {
    return new Promise(function (resolve, reject) {
      GM_xmlhttpRequest({
        method: 'GET',
        url: url,
        responseType: 'arraybuffer',
        headers: {
          'Cache-Control': 'no-cache',
          'Pragma': 'no-cache'
        },
        onload: function onload(response) {
          if (response.status < 200 || response.status >= 300 || !response.response) {
            reject(new Error("Falha ao baixar original (".concat(response.status, ")")));
            return;
          }
          var contentType = getHeaderValue(response.responseHeaders || '', 'content-type') || 'application/octet-stream';
          resolve(new Blob([response.response], {
            type: contentType
          }));
        },
        onerror: function onerror() {
          return reject(new Error('Erro de rede ao baixar imagem original'));
        }
      });
    });
  }

  // Verifica se o bot está configurado corretamente chamando getMe
  function validateTelegramCredentials(_x) {
    return _validateTelegramCredentials.apply(this, arguments);
  }
  function _validateTelegramCredentials() {
    _validateTelegramCredentials = _asyncToGenerator(/*#__PURE__*/_regenerator().m(function _callee7(token) {
      return _regenerator().w(function (_context9) {
        while (1) switch (_context9.n) {
          case 0:
            if (token) {
              _context9.n = 1;
              break;
            }
            return _context9.a(2, {
              valid: false,
              error: 'Token vazio'
            });
          case 1:
            return _context9.a(2, new Promise(function (resolve) {
              GM_xmlhttpRequest({
                method: 'GET',
                url: "https://api.telegram.org/bot".concat(token, "/getMe"),
                onload: function onload(response) {
                  try {
                    var data = JSON.parse(response.responseText);
                    if (data.ok) {
                      resolve({
                        valid: true,
                        botName: data.result.username
                      });
                    } else {
                      resolve({
                        valid: false,
                        error: data.description || 'Token inválido'
                      });
                    }
                  } catch (e) {
                    resolve({
                      valid: false,
                      error: 'Resposta inválida da API'
                    });
                  }
                },
                onerror: function onerror() {
                  return resolve({
                    valid: false,
                    error: 'Erro de rede'
                  });
                }
              });
            }));
        }
      }, _callee7);
    }));
    return _validateTelegramCredentials.apply(this, arguments);
  }
  function validateTelegramChat(token, chatId) {
    return new Promise(function (resolve) {
      GM_xmlhttpRequest({
        method: 'GET',
        url: "https://api.telegram.org/bot".concat(token, "/getChat?chat_id=").concat(encodeURIComponent(chatId)),
        onload: function onload(response) {
          try {
            var data = JSON.parse(response.responseText);
            if (data.ok) {
              resolve({
                valid: true,
                title: data.result.title || data.result.first_name || data.result.username || 'Chat'
              });
            } else {
              resolve({
                valid: false,
                error: data.description
              });
            }
          } catch (e) {
            resolve({
              valid: false,
              error: 'Resposta inválida'
            });
          }
        },
        onerror: function onerror() {
          return resolve({
            valid: false,
            error: 'Erro de rede'
          });
        }
      });
    });
  }
  function getTelegramFileUrl(fileId) {
    var token = getSettings().telegramToken;
    if (!token || !fileId) return Promise.reject(new Error('Token ou file_id ausente'));
    return new Promise(function (resolve, reject) {
      GM_xmlhttpRequest({
        method: 'GET',
        url: "https://api.telegram.org/bot".concat(token, "/getFile?file_id=").concat(encodeURIComponent(fileId)),
        onload: function onload(response) {
          try {
            var _data$result;
            var data = JSON.parse(response.responseText);
            if (!data.ok || !((_data$result = data.result) !== null && _data$result !== void 0 && _data$result.file_path)) {
              reject(new Error(data.description || 'getFile falhou'));
              return;
            }
            var fileUrl = "https://api.telegram.org/file/bot".concat(token, "/").concat(data.result.file_path);
            // Nova chamada em formato binário para contornar bloqueio CSP do Twitter
            GM_xmlhttpRequest({
              method: 'GET',
              url: fileUrl,
              responseType: 'arraybuffer',
              onload: function onload(fileRes) {
                if (fileRes.status === 200) {
                  var _fileRes$responseHead;
                  var headerMatch = (_fileRes$responseHead = fileRes.responseHeaders) === null || _fileRes$responseHead === void 0 ? void 0 : _fileRes$responseHead.match(/content-type:\s*([^\r\n]*)/i);
                  var contentType = headerMatch ? headerMatch[1].trim() : 'image/jpeg';
                  var blob = new Blob([fileRes.response], {
                    type: contentType
                  });
                  resolve(URL.createObjectURL(blob));
                } else {
                  reject(new Error('Falha ao carregar conteúdo blob CSP bypass'));
                }
              },
              onerror: function onerror() {
                return reject(new Error('Erro de rede no CSP bypass'));
              }
            });
          } catch (e) {
            reject(new Error('Resposta inválida do getFile'));
          }
        },
        onerror: function onerror() {
          return reject(new Error('Falha de rede no getFile'));
        }
      });
    });
  }

  // Envia um blob para o chat do Telegram via sendDocument e/ou sendPhoto com base nas configurações
  function uploadToTelegram(_x2, _x3, _x4) {
    return _uploadToTelegram.apply(this, arguments);
  }
  function _uploadToTelegram() {
    _uploadToTelegram = _asyncToGenerator(/*#__PURE__*/_regenerator().m(function _callee8(blob, filename, caption) {
      var threadId,
        settings,
        token,
        chatId,
        mode,
        isVideo,
        sendPhoto,
        sendVideo,
        sendDocument,
        photoId,
        _yield$Promise$all,
        _yield$Promise$all2,
        docId,
        _photoId,
        finalId,
        _args0 = arguments,
        _t9;
      return _regenerator().w(function (_context0) {
        while (1) switch (_context0.p = _context0.n) {
          case 0:
            threadId = _args0.length > 3 && _args0[3] !== undefined ? _args0[3] : null;
            settings = getSettings();
            token = settings.telegramToken;
            chatId = settings.telegramChatId;
            mode = settings.telegramUploadMode || 'document'; // 'document', 'photo', 'both'
            if (!(!token || !chatId)) {
              _context0.n = 1;
              break;
            }
            return _context0.a(2, Promise.reject(new Error('Telegram não configurado: insira o token e o Chat ID nas configurações')));
          case 1:
            isVideo = filename.toLowerCase().endsWith('.mp4');
            sendPhoto = function sendPhoto() {
              return new Promise(function (resolve) {
                var photoData = new FormData();
                photoData.append('chat_id', chatId);
                if (threadId) photoData.append('message_thread_id', threadId);
                if (typeof blob === 'string') {
                  photoData.append('photo', blob);
                } else {
                  photoData.append('photo', blob, filename);
                }
                if (caption) photoData.append('caption', caption);
                if (getSettings().debugMode) {
                  console.log("[pinboard] sendPhoto disparado para chat_id=".concat(chatId, ", topic=").concat(threadId));
                  console.log('[Telegram Upload Payload]', {
                    threadId: threadId,
                    mode: mode,
                    chatId: chatId,
                    formDataKeys: Array.from(photoData.keys())
                  });
                }
                GM_xmlhttpRequest({
                  method: 'POST',
                  url: "https://api.telegram.org/bot".concat(token, "/sendPhoto"),
                  data: photoData,
                  onload: function onload(response) {
                    try {
                      var _data$result2;
                      var data = JSON.parse(response.responseText);
                      if (data.ok && (_data$result2 = data.result) !== null && _data$result2 !== void 0 && _data$result2.photo) {
                        var largestPhoto = data.result.photo.pop();
                        resolve(largestPhoto.file_id ? "tg:".concat(largestPhoto.file_id) : null);
                      } else {
                        resolve(null);
                      }
                    } catch (e) {
                      resolve(null);
                    }
                  },
                  onerror: function onerror(e) {
                    console.error('[pinboard] Erro no sendPhoto:', e);
                    resolve(null);
                  }
                });
              });
            };
            sendVideo = function sendVideo() {
              return new Promise(function (resolve, reject) {
                var formData = new FormData();
                formData.append('chat_id', chatId);
                if (threadId) formData.append('message_thread_id', threadId);
                if (typeof blob === 'string') {
                  formData.append('video', blob);
                } else {
                  formData.append('video', blob, filename);
                }
                if (caption) formData.append('caption', caption);
                if (getSettings().debugMode) console.log("[pinboard] sendVideo disparado para chat_id=".concat(chatId, ", topic=").concat(threadId));
                GM_xmlhttpRequest({
                  method: 'POST',
                  url: "https://api.telegram.org/bot".concat(token, "/sendVideo"),
                  data: formData,
                  onload: function onload(response) {
                    try {
                      var _data$result3;
                      var data = JSON.parse(response.responseText);
                      if (!data.ok) {
                        reject(new Error(data.description || 'Telegram API error no sendVideo'));
                        return;
                      }
                      var fileId = (_data$result3 = data.result) === null || _data$result3 === void 0 || (_data$result3 = _data$result3.video) === null || _data$result3 === void 0 ? void 0 : _data$result3.file_id;
                      resolve(fileId ? "tg:".concat(fileId) : null);
                    } catch (e) {
                      reject(new Error('Resposta inválida do Telegram no sendVideo'));
                    }
                  },
                  onerror: function onerror() {
                    return reject(new Error('Falha de rede no upload para o Telegram'));
                  }
                });
              });
            };
            sendDocument = function sendDocument() {
              return new Promise(function (resolve, reject) {
                var formData = new FormData();
                formData.append('chat_id', chatId);
                if (threadId) formData.append('message_thread_id', threadId);
                if (typeof blob === 'string') {
                  formData.append('document', blob);
                } else {
                  formData.append('document', blob, filename);
                }
                if (caption) formData.append('caption', caption);
                if (getSettings().debugMode) console.log("[pinboard] sendDocument disparado para chat_id=".concat(chatId, ", topic=").concat(threadId));
                GM_xmlhttpRequest({
                  method: 'POST',
                  url: "https://api.telegram.org/bot".concat(token, "/sendDocument"),
                  data: formData,
                  onload: function onload(response) {
                    try {
                      var _data$result4;
                      var data = JSON.parse(response.responseText);
                      if (!data.ok) {
                        reject(new Error(data.description || 'Telegram API error no sendDocument'));
                        return;
                      }
                      var fileId = (_data$result4 = data.result) === null || _data$result4 === void 0 || (_data$result4 = _data$result4.document) === null || _data$result4 === void 0 ? void 0 : _data$result4.file_id;
                      resolve(fileId ? "tg:".concat(fileId) : null);
                    } catch (e) {
                      reject(new Error('Resposta inválida do Telegram no sendDocument'));
                    }
                  },
                  onerror: function onerror() {
                    return reject(new Error('Falha de rede no upload para o Telegram'));
                  }
                });
              });
            };
            _context0.p = 2;
            if (!isVideo) {
              _context0.n = 6;
              break;
            }
            if (!(mode === 'document')) {
              _context0.n = 4;
              break;
            }
            _context0.n = 3;
            return sendDocument();
          case 3:
            return _context0.a(2, _context0.v);
          case 4:
            _context0.n = 5;
            return sendVideo();
          case 5:
            return _context0.a(2, _context0.v);
          case 6:
            if (!(mode === 'photo')) {
              _context0.n = 9;
              break;
            }
            _context0.n = 7;
            return sendPhoto();
          case 7:
            photoId = _context0.v;
            if (photoId) {
              _context0.n = 8;
              break;
            }
            throw new Error('Falha ao enviar foto');
          case 8:
            return _context0.a(2, photoId);
          case 9:
            if (!(mode === 'both')) {
              _context0.n = 12;
              break;
            }
            _context0.n = 10;
            return Promise.all([sendDocument().catch(function (e) {
              console.error('Erro doc fallback both:', e);
              return null;
            }), sendPhoto().catch(function (e) {
              console.error('Erro photo fallback both:', e);
              return null;
            })]);
          case 10:
            _yield$Promise$all = _context0.v;
            _yield$Promise$all2 = _slicedToArray(_yield$Promise$all, 2);
            docId = _yield$Promise$all2[0];
            _photoId = _yield$Promise$all2[1];
            finalId = docId || _photoId;
            if (finalId) {
              _context0.n = 11;
              break;
            }
            throw new Error('Ambos os uploads (both mode) falharam.');
          case 11:
            return _context0.a(2, finalId);
          case 12:
            _context0.n = 13;
            return sendDocument();
          case 13:
            return _context0.a(2, _context0.v);
          case 14:
            _context0.n = 16;
            break;
          case 15:
            _context0.p = 15;
            _t9 = _context0.v;
            return _context0.a(2, Promise.reject(_t9));
          case 16:
            return _context0.a(2);
        }
      }, _callee8, null, [[2, 15]]);
    }));
    return _uploadToTelegram.apply(this, arguments);
  }
  function backupBookmarkImages(_x5) {
    return _backupBookmarkImages.apply(this, arguments);
  }
  function _backupBookmarkImages() {
    _backupBookmarkImages = _asyncToGenerator(/*#__PURE__*/_regenerator().m(function _callee9(bookmarkId) {
      var _bookmark$postUrl$mat4, _bookmark$mergedImage;
      var options,
        _options$isManual,
        isManual,
        _options$progressInfo,
        progressInfo,
        _options$forceUpload,
        forceUpload,
        bookmarks,
        bookmark,
        settings,
        _bookmark$tags,
        hasTags,
        imagesToUpload,
        isMergeUpload,
        telegramUrls,
        allValid,
        handle,
        postId,
        routes,
        bTags,
        isFav,
        targetThreads,
        anyRouteMatched,
        shouldKeepInGeneral,
        targetsArray,
        debugMode,
        i,
        progressText,
        imgUrl,
        blob,
        ext,
        suffix,
        filename,
        caption,
        finalRef,
        t,
        tid,
        payload,
        ref,
        updatedBookmarks,
        idx,
        successCount,
        _args1 = arguments,
        _t0;
      return _regenerator().w(function (_context1) {
        while (1) switch (_context1.p = _context1.n) {
          case 0:
            options = _args1.length > 1 && _args1[1] !== undefined ? _args1[1] : {};
            _options$isManual = options.isManual, isManual = _options$isManual === void 0 ? false : _options$isManual, _options$progressInfo = options.progressInfo, progressInfo = _options$progressInfo === void 0 ? null : _options$progressInfo, _options$forceUpload = options.forceUpload, forceUpload = _options$forceUpload === void 0 ? false : _options$forceUpload;
            bookmarks = getBookmarks();
            bookmark = bookmarks.find(function (b) {
              return b.id === bookmarkId;
            });
            if (!(!bookmark || !bookmark.images || bookmark.images.length === 0)) {
              _context1.n = 1;
              break;
            }
            return _context1.a(2);
          case 1:
            if (!(!forceUpload && bookmark.mergedImageUrl && bookmark.mergedImageUrl.startsWith('tg:'))) {
              _context1.n = 2;
              break;
            }
            if (isManual) {
              showToast('A mescla do post já possui backup cloud');
            }
            return _context1.a(2);
          case 2:
            // Verificar filtro de tags (apenas para backup automático)
            settings = getSettings();
            if (!(!isManual && settings.telegramFilterTags && settings.telegramFilterTags.length > 0)) {
              _context1.n = 3;
              break;
            }
            hasTags = (_bookmark$tags = bookmark.tags) === null || _bookmark$tags === void 0 ? void 0 : _bookmark$tags.some(function (t) {
              return settings.telegramFilterTags.includes(t);
            });
            if (hasTags) {
              _context1.n = 3;
              break;
            }
            console.log('[pinboard] Backup skipped: no matching filter tags');
            return _context1.a(2);
          case 3:
            // Se já tem telegramUrls completo, não faz nada
            // Array helper iterável (se mescla disponível e em HTTP, priorizamos o upload exclusivo delo mesclada ao invés do carrossel cortado)
            imagesToUpload = [];
            isMergeUpload = false;
            if (bookmark.mergedImageUrl && bookmark.mergedImageUrl.startsWith('https://')) {
              imagesToUpload = [bookmark.mergedImageUrl];
              isMergeUpload = true;
            } else {
              imagesToUpload = bookmark.images;
            }

            // Se já tem telegramUrls completo *com base na array ativa*, não faz nada
            telegramUrls = bookmark.telegramUrls || [];
            if (!(!isMergeUpload && telegramUrls.length === imagesToUpload.length)) {
              _context1.n = 4;
              break;
            }
            allValid = telegramUrls.every(function (url) {
              return url && url.startsWith('tg:');
            });
            if (!(allValid && !options.forceUpload)) {
              _context1.n = 4;
              break;
            }
            return _context1.a(2);
          case 4:
            handle = extractHandle(bookmark.postUrl) || 'unknown';
            postId = ((_bookmark$postUrl$mat4 = bookmark.postUrl.match(/status\/(\d+)/)) === null || _bookmark$postUrl$mat4 === void 0 ? void 0 : _bookmark$postUrl$mat4[1]) || bookmark.id; // --- PREPARAR ROTAS DE TÓPICOS ---
            routes = getTelegramRoutes();
            bTags = bookmark.tags || [];
            isFav = bookmark.isFavorite;
            targetThreads = new Set();
            anyRouteMatched = false;
            shouldKeepInGeneral = true;
            routes.forEach(function (r) {
              var matchFav = r.tag === '__FAVORITES__' && isFav;
              var matchTag = bTags.includes(r.tag);
              if (matchFav || matchTag) {
                anyRouteMatched = true;
                if (r.topicId) targetThreads.add(r.topicId);
                // Se QUALQUER rota matched explícita negar a cópia pro geral, respeitamos
                if (r.copyToGeneral === false) shouldKeepInGeneral = false;
              }
            });
            if (!anyRouteMatched || shouldKeepInGeneral) {
              targetThreads.add(null);
            }

            // Queremos garantir que o null (Geral) seja sempre o PRIMEIRO a subir pra gerar o file_id base
            targetsArray = Array.from(targetThreads).sort(function (a, b) {
              return a === null ? -1 : b === null ? 1 : 0;
            });
            debugMode = getSettings().debugMode;
            if (debugMode) console.log('[pinboard] Iniciando backup automático...', {
              postId: bookmark.id,
              bookmarkTags: bTags,
              isFavorite: isFav,
              routesMatched: routes.filter(function (r) {
                return bTags.includes(r.tag) || r.tag === '__FAVORITES__' && isFav;
              }),
              resolvedTargets: targetsArray,
              shouldKeepInGeneral: shouldKeepInGeneral
            });
            i = 0;
          case 5:
            if (!(i < imagesToUpload.length)) {
              _context1.n = 15;
              break;
            }
            if (!(!isMergeUpload && telegramUrls[i] && telegramUrls[i].startsWith('tg:') && !options.forceUpload)) {
              _context1.n = 6;
              break;
            }
            return _context1.a(3, 14);
          case 6:
            // Já tem
            progressText = void 0;
            if (progressInfo) {
              progressInfo.current++;
              progressText = "Fazendo backup ".concat(progressInfo.current, "/").concat(progressInfo.total, "...");
            } else {
              progressText = isMergeUpload ? "Fazendo backup da mescla..." : "Fazendo backup ".concat(i + 1, "/").concat(imagesToUpload.length, "...");
            }
            showToast(progressText);
            _context1.p = 7;
            // A formatTwitterUrl pega o formato certo pra download caso o direct link seja 'small' / 'thumb' etc
            imgUrl = isMergeUpload ? imagesToUpload[i] : formatTwitterUrl(imagesToUpload[i]);
            _context1.n = 8;
            return downloadUrlAsBlob(imgUrl);
          case 8:
            blob = _context1.v;
            ext = guessImageExtension(blob.type, imgUrl);
            suffix = isMergeUpload ? 'mescla' : "".concat(i + 1);
            filename = "@".concat(handle, "_").concat(postId, "_").concat(suffix, ".").concat(ext);
            caption = "@".concat(handle, " \u2014 ").concat(bookmark.postUrl);
            if (isFav) caption += ' | ⭐ Favorite';
            if (bTags.includes('AI?')) caption += ' | Possivelmente IA';else if (bTags.includes('Yes, AI')) caption += ' | é IA';
            finalRef = null;
            t = 0;
          case 9:
            if (!(t < targetsArray.length)) {
              _context1.n = 12;
              break;
            }
            tid = targetsArray[t]; // Na 1a iteração, envia o Blob. Nas demais, envia a ref (file_id) pra economizar banda e tempo.
            payload = t === 0 ? blob : finalRef.replace('tg:', '');
            _context1.n = 10;
            return uploadToTelegram(payload, filename, caption, tid);
          case 10:
            ref = _context1.v;
            if (t === 0) finalRef = ref;
          case 11:
            t++;
            _context1.n = 9;
            break;
          case 12:
            if (isMergeUpload) {
              bookmark.mergedImageUrl = finalRef;
            } else {
              telegramUrls[i] = finalRef || null;
            }
            _context1.n = 14;
            break;
          case 13:
            _context1.p = 13;
            _t0 = _context1.v;
            console.error('Telegram upload error:', _t0);
            if (!isMergeUpload) telegramUrls[i] = null; // Marca como falha
          case 14:
            i++;
            _context1.n = 5;
            break;
          case 15:
            // Atualizar bookmark com novos links
            updatedBookmarks = getBookmarks();
            idx = updatedBookmarks.findIndex(function (b) {
              return b.id === bookmarkId;
            });
            if (idx !== -1) {
              if (isMergeUpload) {
                updatedBookmarks[idx].mergedImageUrl = bookmark.mergedImageUrl;
              } else {
                updatedBookmarks[idx].telegramUrls = telegramUrls;
              }
              saveBookmarks(updatedBookmarks);
              console.log('[pinboard] Dados atualizados no array do Telegram/Mescla.');
            }
            successCount = isMergeUpload ? (_bookmark$mergedImage = bookmark.mergedImageUrl) !== null && _bookmark$mergedImage !== void 0 && _bookmark$mergedImage.startsWith('tg:') ? 1 : 0 : telegramUrls.filter(function (u) {
              return u && u.startsWith('tg:');
            }).length;
            showToast(isMergeUpload ? successCount ? 'Backup da mescla concluído' : 'Falha no backup da mescla' : "Backup conclu\xEDdo: ".concat(successCount, "/").concat(imagesToUpload.length, " imagens"));
          case 16:
            return _context1.a(2);
        }
      }, _callee9, null, [[7, 13]]);
    }));
    return _backupBookmarkImages.apply(this, arguments);
  }
  function getImageUrl(bookmark, index) {
    var _bookmark$telegramUrl;
    // Prioriza Twitter (CDN mais rápido) com 4k, fallback para Telegram
    var tgRef = (_bookmark$telegramUrl = bookmark.telegramUrls) === null || _bookmark$telegramUrl === void 0 ? void 0 : _bookmark$telegramUrl[index];
    var hasTelegramBackup = tgRef ? tgRef.startsWith('tg:') || tgRef.startsWith('https://') : false;
    if (bookmark.images && bookmark.images[index]) {
      // Usar formatTwitterUrl para garantir 4k
      var url4k = formatTwitterUrl(bookmark.images[index]);
      return {
        url: url4k,
        fallbackUrl: null,
        isFallback: false,
        hasTelegramBackup: hasTelegramBackup
      };
    }
    // Se não tem Twitter, não podemos retornar a URL do Telegram sincronamente se for tg:
    // Retornamos um dummy para engatilhar o onerror, ou a URL legacy se existir.
    if (tgRef && tgRef.startsWith('https://')) {
      return {
        url: tgRef,
        fallbackUrl: null,
        isFallback: true,
        hasTelegramBackup: true
      };
    } else if (tgRef && tgRef.startsWith('tg:')) {
      return {
        url: 'data:image/gif;base64,R0lGODlhAQABAAD/ACwAAAAAAQABAAACADs=',
        fallbackUrl: null,
        isFallback: true,
        hasTelegramBackup: true
      };
    }
    return {
      url: null,
      fallbackUrl: null,
      isFallback: true,
      hasTelegramBackup: false
    };
  }
  function getMergedImageFilename(bookmark) {
    var _bookmark$postUrl$mat;
    var handle = extractHandle(bookmark.postUrl) || 'unknown';
    var postId = ((_bookmark$postUrl$mat = bookmark.postUrl.match(/status\/(\d+)/)) === null || _bookmark$postUrl$mat === void 0 ? void 0 : _bookmark$postUrl$mat[1]) || bookmark.id;
    return "@".concat(handle, "_").concat(postId, "_merged.jpg");
  }

