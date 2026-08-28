  // ==================== MIGRAÇÃO: Limpar URLs com pipe ====================
  function migrateCleanPipeUrls() {
    var bookmarks = getBookmarks();
    var migrated = 0;
    bookmarks.forEach(function (bookmark) {
      if (bookmark.images && Array.isArray(bookmark.images)) {
        bookmark.images = bookmark.images.map(function (url) {
          if (url && url.includes('|')) {
            migrated++;
            // Pegar apenas a primeira URL (4k), ignorar o fallback
            return url.split('|')[0];
          }
          return url;
        });
      }
    });
    if (migrated > 0) {
      saveBookmarks(bookmarks);
      console.log("[pinboard] Migra\xE7\xE3o: ".concat(migrated, " URL(s) com pipe corrigida(s)"));
    }
  }

  // Executar migração imediatamente
  migrateCleanPipeUrls();

  // Primeira varredura após 30 segundos para não impactar carregamento inicial
  setTimeout(function () {
    periodicBackupScan(true); // isInitial = true

    // Depois continua a cada X minutos
    setInterval(function () {
      return periodicBackupScan(false);
    }, BACKUP_SCAN_INTERVAL);
  }, 30000);

