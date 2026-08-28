  function formatGalleryVideoTime(value) {
    if (!Number.isFinite(value) || value < 0) return '0:00';
    var minutes = Math.floor(value / 60);
    var seconds = Math.floor(value % 60);
    return minutes + ':' + String(seconds).padStart(2, '0');
  }
  function createGalleryVideoPlayer(video, height) {
    var playIcon = '<svg viewBox="0 0 24 24" width="16" height="16" fill="currentColor" aria-hidden="true"><path d="M8 5v14l11-7z"></path></svg>';
    var pauseIcon = '<svg viewBox="0 0 24 24" width="16" height="16" fill="currentColor" aria-hidden="true"><path d="M6 5h4v14H6zm8 0h4v14h-4z"></path></svg>';
    var volumeIcon = '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M11 5 6 9H2v6h4l5 4z"></path><path d="M15.5 8.5a5 5 0 0 1 0 7"></path><path d="M18 6a8 8 0 0 1 0 12"></path></svg>';
    var mutedIcon = '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M11 5 6 9H2v6h4l5 4z"></path><path d="m16 9 5 5"></path><path d="m21 9-5 5"></path></svg>';
    var fullscreenIcon = '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M8 3H3v5"></path><path d="M16 3h5v5"></path><path d="M8 21H3v-5"></path><path d="M16 21h5v-5"></path></svg>';
    var exitFullscreenIcon = '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M3 8h5V3"></path><path d="M21 8h-5V3"></path><path d="M3 16h5v5"></path><path d="M21 16h-5v5"></path></svg>';
    var wrapper = document.createElement('div');
    wrapper.setAttribute('data-pinboard-video-player', 'true');
    wrapper.style = 'position: relative; width: 100%; height: ' + height + '; overflow: hidden; background: #000;';
    video.controls = false;
    video.style.width = '100%';
    video.style.height = '100%';
    video.style.objectFit = 'cover';
    video.style.display = 'block';
    video.style.pointerEvents = 'auto';
    var createPlayerButton = function createPlayerButton(icon, title) {
      var button = document.createElement('button');
      button.type = 'button';
      button.innerHTML = icon;
      button.title = title;
      button.style = 'width: 30px; height: 30px; padding: 0; border: none; border-radius: 9999px; background: transparent; color: white; cursor: pointer; display: inline-flex; align-items: center; justify-content: center; flex-shrink: 0;';
      button.onmouseenter = function () {
        button.style.background = 'rgba(255,255,255,0.16)';
      };
      button.onmouseleave = function () {
        button.style.background = 'transparent';
      };
      return button;
    };
    var centerPlay = createPlayerButton(playIcon, 'Reproduzir');
    centerPlay.setAttribute('data-pinboard-video-center-play', 'true');
    centerPlay.style.position = 'absolute';
    centerPlay.style.left = '50%';
    centerPlay.style.top = '50%';
    centerPlay.style.transform = 'translate(-50%, -50%)';
    centerPlay.style.width = '48px';
    centerPlay.style.height = '48px';
    centerPlay.style.background = 'rgba(15,18,22,0.82)';
    centerPlay.style.border = '1px solid rgba(255,255,255,0.25)';
    centerPlay.style.zIndex = '9';
    var controls = document.createElement('div');
    controls.setAttribute('data-pinboard-video-controls', 'true');
    controls.style = 'position: absolute; left: 0; right: 0; bottom: 0; z-index: 10; padding: 14px 8px 6px; background: linear-gradient(transparent, rgba(0,0,0,0.92)); color: white; display: flex; align-items: center; gap: 4px; opacity: 0; pointer-events: none; transform: translateY(6px); transition: opacity 0.16s ease, transform 0.16s ease;';
    var progress = document.createElement('input');
    progress.type = 'range';
    progress.min = '0';
    progress.max = '1000';
    progress.step = '1';
    progress.value = '0';
    progress.setAttribute('data-pinboard-video-progress', 'true');
    progress.title = 'Progresso do vídeo';
    progress.style = 'position: absolute; left: 8px; right: 8px; top: 4px; width: calc(100% - 16px); height: 4px; margin: 0; cursor: pointer; accent-color: #1d9bf0;';
    var playButton = createPlayerButton(playIcon, 'Reproduzir');
    playButton.setAttribute('data-pinboard-video-play', 'true');
    var timeLabel = document.createElement('span');
    timeLabel.setAttribute('data-pinboard-video-time', 'true');
    timeLabel.style = 'font-size: 10px; color: #f1f5f9; white-space: nowrap; font-variant-numeric: tabular-nums;';
    var spacer = document.createElement('span');
    spacer.style.flex = '1';
    var muteButton = createPlayerButton(mutedIcon, 'Ativar som');
    muteButton.setAttribute('data-pinboard-video-mute', 'true');
    var volume = document.createElement('input');
    volume.type = 'range';
    volume.min = '0';
    volume.max = '1';
    volume.step = '0.05';
    volume.value = video.muted ? '0' : String(video.volume);
    volume.setAttribute('data-pinboard-video-volume', 'true');
    volume.title = 'Volume';
    volume.style = 'width: 48px; height: 4px; margin: 0; cursor: pointer; accent-color: #1d9bf0;';
    var fullscreenButton = createPlayerButton(fullscreenIcon, 'Tela cheia');
    fullscreenButton.setAttribute('data-pinboard-video-fullscreen', 'true');
    var controlsHideTimer = null;
    var controlsVisible = false;
    var disconnectControlsResize = function disconnectControlsResize() {};
    var syncTagBadgesPosition = function syncTagBadgesPosition(controlsHeight) {
      var tagBadges = wrapper.parentElement && wrapper.parentElement.querySelector('[data-pinboard-tag-badges="true"]');
      if (tagBadges) tagBadges.style.bottom = getTagBottomOffset(controlsVisible, controlsHeight);
    };
    var setControlsVisible = function setControlsVisible(isVisible) {
      if (controlsHideTimer) {
        clearTimeout(controlsHideTimer);
        controlsHideTimer = null;
      }
      if (controlsVisible !== isVisible) {
        controlsVisible = isVisible;
        controls.style.opacity = isVisible ? '1' : '0';
        controls.style.pointerEvents = isVisible ? 'auto' : 'none';
        controls.style.transform = isVisible ? 'translateY(0)' : 'translateY(6px)';
        syncTagBadgesPosition(controls.getBoundingClientRect().height);
      }
      var fullscreenElement = document.fullscreenElement || document.webkitFullscreenElement;
      if (isVisible && fullscreenElement === wrapper) {
        controlsHideTimer = setTimeout(function () {
          setControlsVisible(false);
        }, 1800);
      }
    };
    var togglePlayback = function togglePlayback() {
      if (video.paused) {
        video.play().catch(function () {});
      } else {
        video.pause();
      }
    };
    var updatePlaybackState = function updatePlaybackState() {
      var isPaused = video.paused;
      playButton.innerHTML = isPaused ? playIcon : pauseIcon;
      playButton.title = isPaused ? 'Reproduzir' : 'Pausar';
      centerPlay.style.display = isPaused ? 'inline-flex' : 'none';
    };
    var updateTimeline = function updateTimeline() {
      var duration = Number.isFinite(video.duration) ? video.duration : 0;
      progress.value = duration > 0 ? String(Math.round(video.currentTime / duration * 1000)) : '0';
      timeLabel.innerText = formatGalleryVideoTime(video.currentTime) + ' / ' + formatGalleryVideoTime(duration);
    };
    var updateVolumeState = function updateVolumeState() {
      var isMuted = video.muted || video.volume === 0;
      muteButton.innerHTML = isMuted ? mutedIcon : volumeIcon;
      muteButton.title = isMuted ? 'Ativar som' : 'Silenciar';
      volume.value = isMuted ? '0' : String(video.volume);
    };
    playButton.onclick = togglePlayback;
    centerPlay.onclick = togglePlayback;
    video.onclick = togglePlayback;
    progress.oninput = function () {
      if (!Number.isFinite(video.duration) || video.duration <= 0) return;
      video.currentTime = parseInt(progress.value, 10) / 1000 * video.duration;
      updateTimeline();
    };
    muteButton.onclick = function () {
      video.muted = !video.muted;
      if (!video.muted && video.volume === 0) video.volume = 0.8;
      updateVolumeState();
    };
    volume.oninput = function () {
      video.volume = parseFloat(volume.value);
      video.muted = video.volume === 0;
      updateVolumeState();
    };
    fullscreenButton.onclick = function () {
      var fullscreenElement = document.fullscreenElement || document.webkitFullscreenElement;
      if (fullscreenElement === wrapper) {
        if (document.exitFullscreen) {
          document.exitFullscreen();
        } else if (document.webkitExitFullscreen) {
          document.webkitExitFullscreen();
        }
        return;
      }
      if (wrapper.requestFullscreen) {
        wrapper.requestFullscreen();
      } else if (video.webkitEnterFullscreen) {
        video.webkitEnterFullscreen();
      }
    };
    var handleFullscreenPointerMove = function handleFullscreenPointerMove() {
      var fullscreenElement = document.fullscreenElement || document.webkitFullscreenElement;
      if (fullscreenElement === wrapper) setControlsVisible(true);
    };
    var updateFullscreenState = function updateFullscreenState() {
      var fullscreenElement = document.fullscreenElement || document.webkitFullscreenElement;
      var isFullscreen = fullscreenElement === wrapper;
      wrapper.style.width = isFullscreen ? '100vw' : '100%';
      wrapper.style.height = isFullscreen ? '100vh' : height;
      wrapper.style.maxWidth = isFullscreen ? '100vw' : '';
      wrapper.style.maxHeight = isFullscreen ? '100vh' : '';
      video.style.objectFit = isFullscreen ? 'contain' : 'cover';
      fullscreenButton.innerHTML = isFullscreen ? exitFullscreenIcon : fullscreenIcon;
      fullscreenButton.title = isFullscreen ? 'Sair da tela cheia' : 'Tela cheia';
      if (isFullscreen) {
        document.addEventListener('mousemove', handleFullscreenPointerMove, true);
      } else {
        document.removeEventListener('mousemove', handleFullscreenPointerMove, true);
      }
      setControlsVisible(isFullscreen);
    };
    wrapper.addEventListener('fullscreenchange', updateFullscreenState);
    wrapper.addEventListener('webkitfullscreenchange', updateFullscreenState);
    wrapper.addEventListener('mouseenter', function () {
      setControlsVisible(true);
    });
    wrapper.addEventListener('mousemove', function () {
      setControlsVisible(true);
    });
    wrapper.addEventListener('mouseleave', function () {
      setControlsVisible(false);
    });
    video.addEventListener('play', updatePlaybackState);
    video.addEventListener('pause', updatePlaybackState);
    video.addEventListener('timeupdate', updateTimeline);
    video.addEventListener('loadedmetadata', updateTimeline);
    video.addEventListener('durationchange', updateTimeline);
    video.addEventListener('volumechange', updateVolumeState);
    wrapper.onclick = function (event) {
      event.stopPropagation();
    };
    wrapper.ondblclick = function (event) {
      event.stopPropagation();
      fullscreenButton.click();
    };
    controls.onclick = function (event) {
      event.stopPropagation();
    };
    controls.appendChild(progress);
    controls.appendChild(playButton);
    controls.appendChild(timeLabel);
    controls.appendChild(spacer);
    controls.appendChild(muteButton);
    controls.appendChild(volume);
    controls.appendChild(fullscreenButton);
    wrapper.appendChild(video);
    wrapper.appendChild(centerPlay);
    wrapper.appendChild(controls);
    disconnectControlsResize = observeElementSize(controls, function (rect) {
      if (controlsVisible) syncTagBadgesPosition(rect.height);
    });
    wrapper._pinboardCleanup = function () {
      if (controlsHideTimer) clearTimeout(controlsHideTimer);
      disconnectControlsResize();
      document.removeEventListener('mousemove', handleFullscreenPointerMove, true);
    };
    updatePlaybackState();
    updateTimeline();
    updateVolumeState();
    return wrapper;
  }
