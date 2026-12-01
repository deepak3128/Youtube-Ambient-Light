/**
 * Ambient Light for YouTube
 * Created by Deepak Katiyar
 */
(() => {
  const DEFAULTS = {
    enabled: true,
    intensity: 70,    // glow opacity, %
    blur: 40,         // blur radius, px
    size: 130,        // glow size relative to video, %
    saturation: 180,  // %
    brightness: 100,  // %
    smoothing: 30,    // color fade speed, 1 (very slow) .. 100 (instant)
    fps: 24,          // update rate
    fade: 600,        // fade in/out duration, ms
    fullscreen: true  // show glow in fullscreen
  };
  let cfg = { ...DEFAULTS };

  chrome.storage.sync.get(DEFAULTS, (v) => {
    cfg = { ...DEFAULTS, ...v };
    applyStyle();
  });
  chrome.storage.onChanged.addListener((changes, area) => {
    if (area !== 'sync') return;
    for (const k in changes) cfg[k] = changes[k].newValue;
    applyStyle();
  });

  const wrap = document.createElement('div');
  wrap.id = 'ytal-wrap';
  const canvas = document.createElement('canvas');
  canvas.width = 96;
  canvas.height = 54;
  wrap.appendChild(canvas);
  const ctx = canvas.getContext('2d', { alpha: false });

  function applyStyle() {
    canvas.style.filter =
      `blur(${cfg.blur}px) saturate(${cfg.saturation}%) brightness(${cfg.brightness}%)`;
    wrap.style.transition = `opacity ${cfg.fade}ms ease`;
  }
  applyStyle();

  function findVideo() {
    return (
      document.querySelector('#movie_player video.html5-main-video') ||
      document.querySelector('video.html5-main-video') ||
      document.querySelector('video')
    );
  }

  let lastDraw = 0;
  let needHard = true;      // draw next frame at full strength (no blending)
  let lastKey = '';
  let boundVideo = null;
  let lastAspect = 0;

  function bindVideo(video) {
    if (boundVideo === video) return;
    boundVideo = video;
    const hard = () => { needHard = true; };
    ['loadeddata', 'seeked', 'emptied', 'loadedmetadata'].forEach((e) =>
      video.addEventListener(e, hard)
    );
  }

  function isWatchLike() {
    const p = location.pathname;
    return p.startsWith('/watch') || p.startsWith('/shorts') || p.startsWith('/live');
  }

  function tick(t) {
    requestAnimationFrame(tick);

    const video = findVideo();
    if (!video) { wrap.style.opacity = '0'; return; }
    bindVideo(video);

    const fsEl = document.fullscreenElement;
    const inFs = !!(fsEl && fsEl.contains(video));

    // Attach to <body> normally, or into the fullscreen element so it stays visible
    const target = inFs ? fsEl : document.body;
    if (wrap.parentNode !== target) {
      if (inFs) target.insertBefore(wrap, target.firstChild);
      else target.appendChild(wrap);
      wrap.style.zIndex = inFs ? '0' : '-1';
      needHard = true;
    }

    const rect = video.getBoundingClientRect();
    const va = video.videoWidth && video.videoHeight ? video.videoWidth / video.videoHeight : 0;

    const visible =
      cfg.enabled &&
      (isWatchLike() || inFs) &&
      rect.width > 60 && rect.height > 60 &&
      rect.bottom > 0 && rect.top < window.innerHeight &&
      !document.hidden &&
      video.readyState >= 2 &&
      (!inFs || cfg.fullscreen);

    document.documentElement.classList.toggle('ytal-on', visible && !inFs);
    wrap.style.opacity = visible ? String(cfg.intensity / 100) : '0';
    if (!visible) return;

    // Work out the real picture area (accounts for letterbox / vertical video)
    const ea = rect.width / rect.height;
    let cw = rect.width, ch = rect.height, cx = rect.left, cy = rect.top;
    if (va && Math.abs(va - ea) > 0.01) {
      if (va > ea) { ch = rect.width / va; cy += (rect.height - ch) / 2; }
      else { cw = rect.height * va; cx += (rect.width - cw) / 2; }
    }

    const s = cfg.size / 100;
    const w = cw * s, h = ch * s;
    const left = cx - (w - cw) / 2;
    const top = cy - (h - ch) / 2;
    const key = `${left.toFixed(1)}|${top.toFixed(1)}|${w.toFixed(1)}|${h.toFixed(1)}`;
    if (key !== lastKey) {
      lastKey = key;
      wrap.style.transform = `translate(${left}px, ${top}px)`;
      wrap.style.width = w + 'px';
      wrap.style.height = h + 'px';
    }

    // Keep the tiny sampling buffer in the video's aspect ratio
    const aspect = va || ea;
    if (Math.abs(aspect - lastAspect) > 0.01) {
      lastAspect = aspect;
      canvas.width = 96;
      canvas.height = Math.max(8, Math.round(96 / aspect));
      needHard = true;
    }

    // Draw a new sample at the chosen rate (or once when paused / after seeking)
    const interval = 1000 / Math.max(1, cfg.fps);
    const playing = !video.paused && !video.ended;
    if ((playing && t - lastDraw >= interval) || needHard) {
      lastDraw = t;
      try {
        ctx.globalAlpha = needHard ? 1 : Math.min(1, Math.max(0.01, cfg.smoothing / 100));
        ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
        needHard = false;
      } catch (e) {
        // Protected / unreadable frame — skip silently
      }
    }
  }

  requestAnimationFrame(tick);
  console.log('[Ambient Light for YouTube] active');
})();
