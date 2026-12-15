const MIN_ALPHA = 1e-3;
const finite = n => typeof n === 'number' && Number.isFinite(n);
const clamp = (n, min, max) => Math.max(min, Math.min(max, n));

/**
 * 将已采用的夜景视频画到插画所在的坐标平面。phase 是当前镜头内的秒数，
 * 并由调用方决定是否以曲子为准。seek 供逐帧导出；页面无需等待 ready。
 */
export function createArrivalNightVideo(win, {
  url, at = 0, sourceIn = 0, sourceOut = Infinity, playbackRate = 1,
  drift = .40, anchorX = .5, anchorY = .5, fit = 'cover', timeout = 8000, viewport,
} = {}) {
  if (!win?.document || !url) {
    return { async ready() { return false; }, draw() { return false; }, async seek() { return false; },
      show() { return false; }, warm() {}, pause() {}, destroy() {} };
  }

  const doc = win.document;
  const video = doc.createElement('video');
  video.muted = true;
  video.defaultMuted = true;
  video.volume = 0;
  video.playsInline = true;
  video.setAttribute('playsinline', '');
  video.setAttribute('aria-hidden', 'true');
  video.disablePictureInPicture = true;
  video.preload = 'none';
  if (viewport) {
    video.className = 'arrival-native-video';
    video.style.cssText = `position:absolute;inset:0;width:100%;height:100%;object-fit:${fit};background:#272d28;opacity:0;pointer-events:none`;
    viewport.append(video);
  }
  const pending = new Set();
  const lastFrame = viewport ? null : doc.createElement('canvas');
  const buffer = lastFrame?.getContext('2d');
  let bufferedAt = null;
  const rate = finite(playbackRate) ? clamp(playbackRate, .25, 4) : 1;
  const timeFor = phase => {
    if (!finite(phase) || phase < 0 || !finite(video.duration) || video.duration <= 0) return null;
    const end = Math.max(0, Math.min(finite(sourceOut) ? sourceOut : video.duration, video.duration - .002));
    const start = Math.min(end, Math.max(0, finite(sourceIn) ? sourceIn : 0));
    const seconds = start + phase * rate;
    return { seconds: clamp(seconds, start, end), end: seconds >= end };
  };
  const localTime = (phase, dims) => finite(phase) ? phase : dims?.absoluteTime - at;

  let opened = false, failed = false, disposed = false, rev = 0;
  let sourceUrl = null, fetching = null;
  let transport = 'idle', playable = null, manualTime = null, starting = null;
  let lastTarget = null, lastFrameAt = 0, targetMovedAt = 0, idleTimer = 0, lastSeekAt = -Infinity;

  function awaitMedia(events, test) {
    if (disposed || failed) return Promise.resolve(false);
    if (test()) return Promise.resolve(true);
    return new Promise(resolve => {
      let timer;
      function finish(ok) {
        win.clearTimeout(timer);
        for (const type of events) video.removeEventListener(type, step);
        video.removeEventListener('error', error);
        pending.delete(finish);
        resolve(ok);
      }
      function step() { if (test()) finish(true); }
      function error() { finish(false); }
      pending.add(finish);
      for (const type of events) video.addEventListener(type, step);
      video.addEventListener('error', error);
      timer = win.setTimeout(() => finish(test()), timeout);
      step();
    });
  }

  function startLoad() {
    if (opened || disposed || failed) return;
    opened = true;
    try {
      video.preload = 'auto';
      const mediaUrl = new URL(url, doc.baseURI);
      fetching = new win.AbortController();
      const useSource = source => {
        if (disposed) return;
        video.src = source;
        video.load();
      };
      // 支持分段请求时让浏览器边收边播。返回整片的预览服务继续使用同一份响应。
      const headers = { Range: 'bytes=0-0' };
      win.fetch(mediaUrl, { signal: fetching.signal, headers }).then(async response => {
        if (!response.ok) throw new Error(`HTTP ${response.status}`);
        if (response.status === 206) {
          useSource(mediaUrl.href);
          return;
        }
        const blob = await response.blob();
        if (disposed) return;
        sourceUrl = win.URL.createObjectURL(blob);
        useSource(sourceUrl);
      }).catch(() => useSource(mediaUrl.href));
    } catch { failed = true; }
  }

  function hasFrame() {
    return video.readyState >= 2 && !video.seeking && video.videoWidth > 0 && video.videoHeight > 0;
  }

  function ready() {
    if (disposed || failed) return Promise.resolve(false);
    if (hasFrame()) return Promise.resolve(true);
    if (!playable) {
      startLoad();
      playable = awaitMedia(['loadeddata', 'canplay', 'seeked'], hasFrame).finally(() => { playable = null; });
    }
    return playable;
  }

  function pauseVideo() {
    if (!video.paused) video.pause();
  }

  function pause() {
    rev++;
    transport = 'idle';
    manualTime = null;
    lastTarget = null;
    win.clearTimeout(idleTimer);
    idleTimer = 0;
    pauseVideo();
    if (viewport) video.style.opacity = '0';
  }

  function seekTo(seconds) {
    if (Math.abs(video.currentTime - seconds) <= .002 && hasFrame()) return Promise.resolve(true);
    try { video.currentTime = seconds; }
    catch { return Promise.resolve(false); }
    return awaitMedia(['seeked', 'loadeddata', 'canplay'], () => hasFrame() && Math.abs(video.currentTime - seconds) < .045);
  }

  async function seek(phase) {
    if (disposed || failed) return false;
    const token = ++rev;
    transport = 'manual';
    manualTime = null;
    win.clearTimeout(idleTimer);
    idleTimer = 0;
    pauseVideo();
    if (!await ready() || token !== rev) return false;
    const next = timeFor(phase);
    if (!next || !await seekTo(next.seconds) || token !== rev) return false;
    manualTime = next.seconds;
    return true;
  }

  function checkIdle() {
    idleTimer = 0;
    if (disposed || transport !== 'live') return;
    if (win.performance.now() - lastFrameAt > 450) pause();
    else idleTimer = win.setTimeout(checkIdle, 450);
  }

  function playMuted() {
    if (starting || !video.paused || doc.hidden) return;
    const token = rev;
    try {
      starting = Promise.resolve(video.play()).catch(() => {})
        .finally(() => {
          starting = null;
          if (disposed || transport !== 'live' || token !== rev || doc.hidden) pauseVideo();
        });
    } catch { starting = null; }
  }

  function live(next) {
    if (doc.hidden) { pause(); return; }
    const now = win.performance.now();
    const entering = transport !== 'live';
    transport = 'live';
    lastFrameAt = now;
    if (!idleTimer) idleTimer = win.setTimeout(checkIdle, 450);
    const backwards = lastTarget != null && next.seconds < lastTarget - .04;
    const skipped = lastTarget != null && next.seconds > lastTarget + .6;
    const stalled = lastTarget != null && Math.abs(next.seconds - lastTarget) < .001;
    if (!stalled) targetMovedAt = now;
    lastTarget = next.seconds;

    const offset = Math.abs(video.currentTime - next.seconds);
    const hold = next.end || (stalled && now - targetMovedAt > (viewport ? 320 : 100));
    if (video.playbackRate !== rate) video.playbackRate = rate;
    if (!video.seeking && (entering || backwards || skipped || (offset > (next.end ? .034 : drift) && now - lastSeekAt > 850))) {
      try { if (offset > .016) video.currentTime = next.seconds; } catch {}
      lastSeekAt = now;
    }
    if (hold) pauseVideo();
    else if (!video.seeking) playMuted();
  }

  function show(phase) {
    if (!viewport || disposed || failed) return false;
    if (!opened) startLoad();
    const next = timeFor(phase);
    if (!next) return false;
    live(next);
    if (video.style.opacity === '1') return true;
    if (!hasFrame()) return false;
    video.style.opacity = '1';
    return true;
  }

  function draw(ctx, phase, dims = {}, alpha = 1) {
    if (disposed || failed || !ctx || alpha < MIN_ALPHA) return false;
    if (viewport && transport !== 'manual') return false;
    const t = localTime(phase, dims);
    if (!finite(t) || t < 0) { pause(); return false; }
    if (!opened) startLoad();
    const next = timeFor(t);
    if (!next) return false;
    if (transport === 'manual') {
      if (manualTime == null || Math.abs(manualTime - next.seconds) > .002) return false;
    } else live(next);
    const current = hasFrame();
    if (!current && (transport === 'manual' || bufferedAt == null || !lastFrame?.width)) return false;
    if (current && transport !== 'manual' && buffer
        && (bufferedAt == null || Math.abs(video.currentTime - bufferedAt) > .09)) {
      const bw = Math.min(640, video.videoWidth);
      const bh = Math.round(bw * video.videoHeight / video.videoWidth);
      if (lastFrame.width !== bw || lastFrame.height !== bh) {
        lastFrame.width = bw;
        lastFrame.height = bh;
      }
      buffer.drawImage(video, 0, 0, bw, bh);
      bufferedAt = video.currentTime;
    }

    const w = dims.width ?? 1, h = dims.height ?? 1;
    const plate = dims.image || dims.plate;
    const plateRatio = plate?.naturalWidth && plate?.naturalHeight ? plate.naturalWidth / plate.naturalHeight : null;
    const aspect = plateRatio || dims.aspect || ((w === 1 && h === 1) ? 16 / 9 : w / h);
    const source = current ? video : lastFrame;
    const vw = current ? video.videoWidth : lastFrame.width;
    const vh = current ? video.videoHeight : lastFrame.height;
    const ratio = vw / vh;
    const x = clamp(anchorX, 0, 1), y = clamp(anchorY, 0, 1);
    let sx = 0, sy = 0, sw = vw, sh = vh, dx = 0, dy = 0, dw = w, dh = h;

    if (fit === 'contain') {
      if (ratio > aspect) { dh *= aspect / ratio; dy = (h - dh) * y; }
      else { dw *= ratio / aspect; dx = (w - dw) * x; }
    } else if (ratio > aspect) { sw = vh * aspect; sx = (vw - sw) * x; }
    else { sh = vw / aspect; sy = (vh - sh) * y; }
    ctx.save();
    try {
      ctx.globalAlpha *= alpha;
      ctx.drawImage(source, sx, sy, sw, sh, dx, dy, dw, dh);
      return true;
    } catch { return false; }
    finally { ctx.restore(); }
  }

  const onVisibility = () => { if (doc.hidden && transport === 'live') pause(); };
  const onError = () => { failed = true; pause(); };
  doc.addEventListener('visibilitychange', onVisibility);
  video.addEventListener('error', onError);

  function destroy() {
    if (disposed) return;
    pause();
    disposed = true;
    for (const finish of pending) finish(false);
    doc.removeEventListener('visibilitychange', onVisibility);
    video.removeEventListener('error', onError);
    fetching?.abort();
    video.removeAttribute('src');
    video.load();
    video.remove();
    if (sourceUrl) win.URL.revokeObjectURL(sourceUrl);
  }
  return { ready, draw, seek, show, warm: startLoad, pause, destroy };
}
