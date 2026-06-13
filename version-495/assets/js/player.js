(function () {
  var video = document.querySelector('[data-player]');

  if (!video) {
    return;
  }

  var stream = video.getAttribute('data-stream');
  var overlay = document.querySelector('[data-play-button]');
  var initialized = false;

  function initialize() {
    if (initialized || !stream) {
      return;
    }

    initialized = true;

    if (video.canPlayType('application/vnd.apple.mpegurl')) {
      video.src = stream;
      return;
    }

    if (window.Hls && window.Hls.isSupported()) {
      var hls = new window.Hls({
        enableWorker: true,
        lowLatencyMode: true
      });
      hls.loadSource(stream);
      hls.attachMedia(video);
      video.hlsInstance = hls;
    }
  }

  function hideOverlay() {
    if (overlay) {
      overlay.classList.add('is-hidden');
    }
  }

  function showOverlay() {
    if (overlay) {
      overlay.classList.remove('is-hidden');
    }
  }

  function startVideo() {
    initialize();
    hideOverlay();
    var request = video.play();

    if (request && request.catch) {
      request.catch(function () {
        showOverlay();
      });
    }
  }

  if (overlay) {
    overlay.addEventListener('click', startVideo);
  }

  video.addEventListener('click', function () {
    if (video.paused) {
      startVideo();
    } else {
      video.pause();
    }
  });

  video.addEventListener('play', hideOverlay);
  video.addEventListener('ended', showOverlay);
})();
