  function injectImageOverlays() {
    try {
      var injectedContainers = document.querySelectorAll('div[data-testid="tweetPhoto"][data-pinboard-overlay-injected="true"]');
      injectedContainers.forEach(function (container) {
        if (!container.querySelector('video, [data-testid="videoPlayer"], [data-testid="videoComponent"]')) return;
        var existingBadge = Array.from(container.children).find(function (element) {
          return element.title === 'Visualizar';
        });
        if (existingBadge) existingBadge.remove();
      });
      var photoContainers = document.querySelectorAll('div[data-testid="tweetPhoto"]:not([data-pinboard-overlay-injected])');
      photoContainers.forEach(function (container) {
        try {
          container.setAttribute('data-pinboard-overlay-injected', 'true');
          if (container.querySelector('video, [data-testid="videoPlayer"], [data-testid="videoComponent"]')) return;

          var badge = document.createElement('div');
          badge.innerHTML = ICON_FULLSCREEN;
          badge.title = 'Visualizar';
          badge.style.cssText = [
            'position: absolute',
            'top: 8px',
            'right: 8px',
            'background: rgba(15, 18, 22, 0.75)',
            'border: 1px solid rgba(255, 255, 255, 0.15)',
            'border-radius: 9999px',
            'width: 28px',
            'height: 28px',
            'display: flex',
            'align-items: center',
            'justify-content: center',
            'cursor: pointer',
            'color: white',
            'z-index: 99',
            'opacity: 0',
            'pointer-events: none',
            'box-shadow: 0 4px 12px rgba(0, 0, 0, 0.5)',
            'transition: opacity 0.15s, background-color 0.2s, transform 0.15s'
          ].join(';');

          container.addEventListener('mouseenter', function () {
            badge.style.opacity = '1';
            badge.style.pointerEvents = 'auto';
          });

          container.addEventListener('mouseleave', function () {
            badge.style.opacity = '0';
            badge.style.pointerEvents = 'none';
            badge.style.background = 'rgba(15, 18, 22, 0.75)';
            badge.style.transform = 'scale(1)';
          });

          badge.onmouseenter = function () {
            badge.style.background = 'rgba(29, 155, 240, 0.9)';
            badge.style.transform = 'scale(1.08)';
          };

          badge.onmouseleave = function () {
            badge.style.background = 'rgba(15, 18, 22, 0.75)';
            badge.style.transform = 'scale(1)';
          };

          badge.onclick = function (e) {
            try {
              e.preventDefault();
              e.stopPropagation();

              var targetImg = container.querySelector('img');
              if (!targetImg) return;
              var targetSrc = targetImg.src;

              var article = container.closest('article');
              if (!article) return;

              var allImgElements = getActionMediaElements(article);
              var images = Array.from(allImgElements).map(function (el) {
                var src = el.tagName.toLowerCase() === 'video' ? el.poster : el.src;
                if (!src) return '';
                if (el.tagName.toLowerCase() === 'img') {
                  if (src.includes('name=')) {
                    return src.replace(/name=[^&]+/, 'name=4096x4096');
                  } else if (src.includes('?')) {
                    return src + '&name=4096x4096';
                  }
                }
                return src;
              }).filter(Boolean);

              var viewableImages = images.filter(function (url) {
                var u = (url || '').toLowerCase();
                return !u.includes('.mp4') && !u.includes('video.twimg.com');
              });

              if (viewableImages.length === 0) {
                showToast('Nenhuma imagem encontrada para visualizar.');
                return;
              }

              var cleanTargetSrc = targetSrc.split('?')[0].split('&')[0];
              var startIndex = 0;
              for (var idx = 0; idx < viewableImages.length; idx++) {
                var cleanSrc = viewableImages[idx].split('?')[0].split('&')[0];
                if (cleanSrc === cleanTargetSrc) {
                  startIndex = idx;
                  break;
                }
              }

              var mockBookmark = {
                images: viewableImages,
                telegramUrls: []
              };
              showImageViewer(mockBookmark, startIndex, viewableImages);
            } catch (clickErr) {
              console.error('[pinboard] Erro ao clicar no overlay de imagem:', clickErr);
            }
          };

          container.appendChild(badge);
        } catch (itemErr) {
          console.error('[pinboard] Erro ao criar overlay em container:', itemErr);
        }
      });
    } catch (err) {
      console.error('[pinboard] Erro na injeção de overlays:', err);
    }
  }
