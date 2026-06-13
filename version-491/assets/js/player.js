(function () {
  var hlsLoading = null;

  function loadHls(callback) {
    if (window.Hls) {
      callback();
      return;
    }

    if (!hlsLoading) {
      hlsLoading = new Promise(function (resolve, reject) {
        var script = document.createElement('script');
        script.src = 'https://cdn.jsdelivr.net/npm/hls.js@latest';
        script.async = true;
        script.onload = resolve;
        script.onerror = reject;
        document.head.appendChild(script);
      });
    }

    hlsLoading.then(callback).catch(function () {
      callback(new Error('播放库加载失败'));
    });
  }

  function setupPlayer(root) {
    var video = root.querySelector('video');
    var playButton = root.querySelector('[data-play]');
    var message = root.querySelector('[data-player-message]');
    var sourceButtons = Array.prototype.slice.call(root.querySelectorAll('[data-source]'));
    var activeSource = root.getAttribute('data-default-source') || '';
    var hls = null;
    var attachedSource = '';

    function setMessage(text) {
      if (message) {
        message.textContent = text || '';
      }
    }

    function destroyHls() {
      if (hls) {
        hls.destroy();
        hls = null;
      }
    }

    function attachSource(src, done) {
      if (!src) {
        setMessage('当前播放线路暂不可用，请切换其他线路。');
        return;
      }

      if (attachedSource === src) {
        if (done) {
          done();
        }
        return;
      }

      attachedSource = src;
      destroyHls();
      setMessage('正在加载播放源...');

      loadHls(function (error) {
        if (!error && window.Hls && window.Hls.isSupported()) {
          hls = new window.Hls({
            enableWorker: true,
            lowLatencyMode: true
          });
          hls.loadSource(src);
          hls.attachMedia(video);
          hls.on(window.Hls.Events.MANIFEST_PARSED, function () {
            setMessage('');
            if (done) {
              done();
            }
          });
          hls.on(window.Hls.Events.ERROR, function (event, data) {
            if (data && data.fatal) {
              setMessage('播放遇到问题，正在尝试恢复或请切换线路。');
              if (data.type === window.Hls.ErrorTypes.NETWORK_ERROR) {
                hls.startLoad();
              } else if (data.type === window.Hls.ErrorTypes.MEDIA_ERROR) {
                hls.recoverMediaError();
              }
            }
          });
          return;
        }

        if (video.canPlayType('application/vnd.apple.mpegurl')) {
          video.src = src;
          video.addEventListener('loadedmetadata', function onLoaded() {
            video.removeEventListener('loadedmetadata', onLoaded);
            setMessage('');
            if (done) {
              done();
            }
          });
          return;
        }

        video.src = src;
        setMessage('浏览器不支持 HLS 库时会尝试直接播放当前线路。');
        if (done) {
          done();
        }
      });
    }

    sourceButtons.forEach(function (button) {
      button.addEventListener('click', function () {
        sourceButtons.forEach(function (item) {
          item.classList.remove('is-active');
        });
        button.classList.add('is-active');
        activeSource = button.getAttribute('data-source') || activeSource;
        root.classList.remove('is-playing');
        video.pause();
        attachSource(activeSource);
      });
    });

    if (playButton) {
      playButton.addEventListener('click', function () {
        attachSource(activeSource, function () {
          var playPromise = video.play();
          root.classList.add('is-playing');
          if (playPromise && typeof playPromise.catch === 'function') {
            playPromise.catch(function () {
              root.classList.remove('is-playing');
              setMessage('浏览器阻止自动播放，请再次点击播放器播放。');
            });
          }
        });
      });
    }
  }

  document.addEventListener('DOMContentLoaded', function () {
    Array.prototype.slice.call(document.querySelectorAll('[data-player]')).forEach(setupPlayer);
  });
})();
