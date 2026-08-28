  // ==================== PERIODIC BACKUP SCAN ====================
  // Varredura periódica para fazer backup de bookmarks que têm auto-tag configurado
  function periodicBackupScan() {
    return _periodicBackupScan.apply(this, arguments);
  }
  function _periodicBackupScan() {
    _periodicBackupScan = _asyncToGenerator(/*#__PURE__*/_regenerator().m(function _callee14() {
      var isInitial,
        settings,
        rules,
        normalizedRules,
        autotagUsers,
        bookmarks,
        pendingBookmarks,
        _iterator7,
        _step7,
        _bookmark$images3,
        _bookmark$telegramUrl4,
        _bookmark,
        handle,
        isAutotagUser,
        matchesFilterTag,
        _bookmark$tags2,
        needsBackup,
        _i,
        _pendingBookmarks,
        bookmark,
        _args16 = arguments,
        _t14,
        _t15;
      return _regenerator().w(function (_context16) {
        while (1) switch (_context16.p = _context16.n) {
          case 0:
            isInitial = _args16.length > 0 && _args16[0] !== undefined ? _args16[0] : false;
            settings = getSettings(); // Só executa se backup automático estiver habilitado e credenciais configuradas
            if (!(!settings.telegramAutoBackup || !settings.telegramToken || !settings.telegramChatId)) {
              _context16.n = 1;
              break;
            }
            console.log('[pinboard] Periodic scan skipped: auto backup not configured');
            return _context16.a(2);
          case 1:
            rules = getAutotagRules();
            if (!(rules.length === 0)) {
              _context16.n = 2;
              break;
            }
            console.log('[pinboard] Periodic scan skipped: no auto-tag rules');
            return _context16.a(2);
          case 2:
            normalizedRules = normalizeAutotagRules(rules); // Notificação de início da varredura
            if (isInitial) {
              showToast('Varredura inicial de backup iniciada...');
            }

            // Coletar todos os @usernames das regras
            autotagUsers = new Set(normalizedRules.map(function (r) {
              return getAutotagUsernameKey(r.username);
            }));
            bookmarks = getBookmarks();
            pendingBookmarks = [];
            console.log('[pinboard] Scan config:', {
              autotagUsers: _toConsumableArray(autotagUsers),
              filterTags: settings.telegramFilterTags || [],
              totalBookmarks: bookmarks.length
            });
            _iterator7 = _createForOfIteratorHelper(bookmarks);
            _context16.p = 3;
            _iterator7.s();
          case 4:
            if ((_step7 = _iterator7.n()).done) {
              _context16.n = 11;
              break;
            }
            _bookmark = _step7.value;
            handle = normalizeAutotagUsername(extractHandle(_bookmark.postUrl));
            isAutotagUser = autotagUsers.has(getAutotagUsernameKey(handle)); // Verificar se tem tags no filtro (se configurado)
            matchesFilterTag = false;
            if (settings.telegramFilterTags && settings.telegramFilterTags.length > 0) {
              matchesFilterTag = (_bookmark$tags2 = _bookmark.tags) === null || _bookmark$tags2 === void 0 ? void 0 : _bookmark$tags2.some(function (t) {
                return settings.telegramFilterTags.includes(t);
              });
            }

            // Bookmark deve ser de usuário com auto-tag OU ter tag do filtro
            if (!(!isAutotagUser && !matchesFilterTag)) {
              _context16.n = 5;
              break;
            }
            return _context16.a(3, 10);
          case 5:
            if (!_bookmark.skipTelegramBackup) {
              _context16.n = 6;
              break;
            }
            return _context16.a(3, 10);
          case 6:
            if (!(!_bookmark.images || _bookmark.images.length === 0)) {
              _context16.n = 7;
              break;
            }
            return _context16.a(3, 10);
          case 7:
            if (!(_bookmark.mergedImageUrl && (_bookmark.mergedImageUrl.startsWith('https://') || _bookmark.mergedImageUrl.startsWith('tg:')))) {
              _context16.n = 8;
              break;
            }
            return _context16.a(3, 10);
          case 8:
            // Verificar se já tem backup completo das imagens individuais
            needsBackup = !_bookmark.telegramUrls || _bookmark.telegramUrls.length !== _bookmark.images.length || !_bookmark.telegramUrls.every(function (url) {
              return url && (url.startsWith('tg:') || url.startsWith('https://'));
            });
            if (needsBackup) {
              _context16.n = 9;
              break;
            }
            return _context16.a(3, 10);
          case 9:
            console.log('[pinboard] Found pending:', {
              handle: handle,
              tags: _bookmark.tags,
              hasImages: (_bookmark$images3 = _bookmark.images) === null || _bookmark$images3 === void 0 ? void 0 : _bookmark$images3.length,
              hasTelegramBackup: ((_bookmark$telegramUrl4 = _bookmark.telegramUrls) === null || _bookmark$telegramUrl4 === void 0 ? void 0 : _bookmark$telegramUrl4.length) || 0,
              isAutotagUser: isAutotagUser,
              matchesFilterTag: matchesFilterTag
            });
            pendingBookmarks.push(_bookmark);
          case 10:
            _context16.n = 4;
            break;
          case 11:
            _context16.n = 13;
            break;
          case 12:
            _context16.p = 12;
            _t14 = _context16.v;
            _iterator7.e(_t14);
          case 13:
            _context16.p = 13;
            _iterator7.f();
            return _context16.f(13);
          case 14:
            if (!(pendingBookmarks.length === 0)) {
              _context16.n = 15;
              break;
            }
            console.log('[pinboard] Periodic scan: all bookmarks already backed up');
            if (isInitial) {
              showToast('Varredura concluída: todos os backups em dia');
            }
            return _context16.a(2);
          case 15:
            console.log("[pinboard] Periodic scan: found ".concat(pendingBookmarks.length, " bookmark(s) needing backup"));
            showToast("Varredura: ".concat(pendingBookmarks.length, " bookmark(s) pendente(s)"));

            // Fazer backup de cada um (com delay para não sobrecarregar)
            _i = 0, _pendingBookmarks = pendingBookmarks;
          case 16:
            if (!(_i < _pendingBookmarks.length)) {
              _context16.n = 22;
              break;
            }
            bookmark = _pendingBookmarks[_i];
            _context16.p = 17;
            _context16.n = 18;
            return backupBookmarkImages(bookmark.id);
          case 18:
            _context16.n = 19;
            return new Promise(function (resolve) {
              return setTimeout(resolve, 2000);
            });
          case 19:
            _context16.n = 21;
            break;
          case 20:
            _context16.p = 20;
            _t15 = _context16.v;
            console.error("[pinboard] Periodic backup failed for ".concat(bookmark.id, ":"), _t15);
          case 21:
            _i++;
            _context16.n = 16;
            break;
          case 22:
            console.log('[pinboard] Periodic scan completed');
            showToast("Varredura conclu\xEDda: ".concat(pendingBookmarks.length, " backup(s)"));
          case 23:
            return _context16.a(2);
        }
      }, _callee14, null, [[17, 20], [3, 12, 13, 14]]);
    }));
    return _periodicBackupScan.apply(this, arguments);
  }
  var BACKUP_SCAN_INTERVAL = 5 * 60 * 1000;

