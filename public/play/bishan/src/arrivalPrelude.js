/* 《碧山》入场短片。画面按记忆的顺序切换，不参与载入计时。 */

import { arrivalObjectsReady, drawArrivalObjects } from './arrivalObjects.js';
import { ARRIVAL_MEMORY_PLATES, drawArrivalMemories } from './arrivalMemories.js';
import { createArrivalNightVideo } from './arrivalNightVideo.js';
import { ARRIVAL_CLIPS } from './arrivalMedia.js';

const assets = new URL('../assets/arrival/', import.meta.url);
const mounted = new WeakMap();
// 时间来自主题曲母带的实际起音；动作和剪辑共用这一根时间轴。
export const ARRIVAL_SHOTS = [
  { key: 'yard-day', at: 0, caption: '到家了。', scale: [1, 1] },
  { key: 'threshold', at: 3.00, caption: "进门得抬一下脚。", scale: [1, 1], transition: .14 },
  { key: 'table', at: 8.00, caption: "西瓜切好了。", scale: [1, 1], transition: .22 },
  { key: 'window', at: 9.00, caption: "窗开着，帘子动了。", scale: [1, 1], transition: .16 },
  { key: 'memory-fan', at: 11.52, caption: "桌边那台老电扇还转着。", scale: [1, 1], transition: .20 },
  { key: 'memory-stove', at: 13.00, caption: "灶上的锅还冒热气。", scale: [1, 1], transition: .25 },
  { key: 'yard-night', at: 15.00, caption: "檐下的灯亮了。", scale: [1, 1], transition: 0 },
  ...(ARRIVAL_CLIPS['memory-supper'] && ARRIVAL_CLIPS['memory-porch'] ? [
    { key: 'memory-supper', at: 22.04, caption: '饭还热着。', scale: [1, 1], transition: 0 },
    { key: 'memory-porch', at: 30.03, caption: "天黑了，窗还开着。", scale: [1, 1], transition: 0 },
    { key: 'present', plate: 'yard-day', at: 38.03, caption: "今年暑假，就住阿公家。", scale: [1, 1], transition: 0 },
  ] : [
    { key: 'present', plate: 'yard-day', at: 21.55, caption: "今年暑假，就住阿公家。", scale: [1, 1], transition: 0 },
  ]),
];
const shots = ARRIVAL_SHOTS;
export const ARRIVAL_END = ARRIVAL_CLIPS['memory-supper'] && ARRIVAL_CLIPS['memory-porch'] ? 44.90 : 22.4;
const END = ARRIVAL_END;
const MOTES = [
  [0.14, 0.68, 1.7, 0.1], [0.23, 0.29, 2.1, 1.4], [0.31, 0.47, 1.1, 3.2],
  [0.41, 0.61, 1.8, 2.7], [0.46, 0.36, 1.7, 0.4], [0.59, 0.69, 2.0, 3.5],
  [0.61, 0.48, 1.2, 2.5], [0.73, 0.34, 1.6, 5.7], [0.81, 0.62, 1.8, 2.1],
];
const clamp = x => Math.min(1, Math.max(0, x));
const fade = x => clamp(x) ** 2 * (3 - 2 * clamp(x));

/** Mount a decorative view. No method waits for the pictures or blocks game navigation. */
export function bindArrivalPrelude(root, { autoplay = true, captions = false, onBeat, onEnd, plates = {}, mode, fit = 'cover', nativeVideo = false } = {}) {
  const host = root?.querySelector('.arrival-illustration');
  if (!host) return { play() {}, hold() {}, stop() {}, destroy() {}, useVisualClock() {}, seek() {}, async ready() {} };

  mounted.get(root)?.destroy();
  const doc = root.ownerDocument;
  const win = doc.defaultView;
  const caption = root.querySelector('.arrival-caption');
  const motion = win.matchMedia('(prefers-reduced-motion: reduce)');
  const viewport = doc.createElement('div');
  viewport.className = 'arrival-prelude-frames';
  viewport.setAttribute('aria-hidden', 'true');
  viewport.style.cssText = 'position:relative;width:100%;height:100%;overflow:hidden;isolation:isolate;pointer-events:none';
  const plateStyle = `position:absolute;inset:0;width:100%;height:100%;object-fit:${fit};object-position:center;opacity:0;pointer-events:none;`;

  const stills = shots.map(shot => {
    const el = doc.createElement('img');
    el.className = 'arrival-prelude-plate';
    el.dataset.shot = shot.key;
    el.style.cssText = plateStyle;
    if (Number.isFinite(shot.anchorX)) el.style.objectPosition = `${shot.anchorX * 100}% 50%`;
    el.alt = '';
    el.decoding = 'async';
    el.draggable = false;
    el.width = 960;
    el.height = 540;
    viewport.append(el);
    return el;
  });

  // The vignette belongs to the image; controls and text sit outside this view.
  const veil = doc.createElement('div');
  veil.style.cssText = 'position:absolute;inset:0;pointer-events:none;background:radial-gradient(ellipse at 57% 48%,transparent 49%,rgba(30,38,30,.26) 100%);';
  viewport.append(veil);
  const canvas = doc.createElement('canvas');
  canvas.width = 960;
  canvas.height = 540;
  canvas.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;pointer-events:none;';
  viewport.append(canvas);
  const movieShots = shots.filter(shot => ARRIVAL_CLIPS[shot.key]);
  const movies = new Map(movieShots.map(shot => {
    const index = shots.indexOf(shot);
    const duration = (shots[index + 1]?.at ?? END) - shot.at;
    return [shot.key, createArrivalNightVideo(win, {
      at: shot.at, sourceIn: 0, sourceOut: duration, ...ARRIVAL_CLIPS[shot.key],
      ...(nativeVideo ? { viewport, fit } : {}),
    })];
  }));
  host.append(viewport);
  const ctx = canvas.getContext('2d');
  const stillSources = shots.map(({ key, plate = key }) => {
    const poster = ARRIVAL_CLIPS[key]?.poster;
    return plates[key] || plates[plate] || poster || ARRIVAL_MEMORY_PLATES[key] || new URL(plate + '.webp', assets).href;
  });
  function requestStills(index, through = index + 2) {
    for (let i = index; i <= through && i < stills.length; i++) {
      const image = stills[i];
      if (image.hasAttribute('src')) continue;
      image.fetchPriority = i === index ? 'auto' : 'low';
      image.src = stillSources[i];
    }
  }

  let raf = 0, previous = 0, lastPaint = 0, elapsed = 0, selected = -1;
  let running = false, frozen = false, visible = true, disposed = false;
  let soundtrackClock = null;
  let viewWidth = viewport.clientWidth || 640, viewHeight = viewport.clientHeight || 360;
  const ready = i => i >= 0 && stills[i].complete && stills[i].naturalWidth > 0;

  function showBeat(i) {
    if (i === selected) return;
    selected = i;
    root.dataset.arrivalBeat = shots[i].key;
    for (const [key, movie] of movies) if (key !== shots[i].key) movie.pause();
    if (caption && captions) caption.textContent = shots[i].caption;
    onBeat?.({ index: i, key: shots[i].key });
  }
  function readyBefore(i) {
    for (let k = i; k >= 0; k--) if (ready(k)) return k;
    return ready(0) ? 0 : -1;
  }
  function projectOnPlate(index, s, draw) {
    const image = stills[index];
    const fitScale = (fit === 'contain' ? Math.min : Math.max)(viewWidth / image.naturalWidth, viewHeight / image.naturalHeight) * s;
    const w = image.naturalWidth * fitScale, h = image.naturalHeight * fitScale;
    ctx.save();
    ctx.scale(canvas.width / viewWidth, canvas.height / viewHeight);
    const uncroppedWidth = w / s;
    ctx.translate((viewWidth - uncroppedWidth) * (shots[index].anchorX ?? .5)
      + (uncroppedWidth - w) / 2, (viewHeight - h) / 2);
    ctx.scale(w, h);
    draw();
    ctx.restore();
  }
  function drawLiveLight(t, index, alpha, scale) {
    const key = shots[index].key;
    if (key === 'threshold') projectOnPlate(index, scale, () => {
      // 两片树影只在门外石板上走，门槛和原画不变形。
      ctx.beginPath();
      ctx.moveTo(.14, .9); ctx.lineTo(.42, .72); ctx.lineTo(.71, .64);
      ctx.lineTo(1, .4); ctx.lineTo(1, 1); ctx.lineTo(.14, 1); ctx.clip();
      for (let j = 0; j < 2; j++) {
        const x = .68 + j * .15 + .048 * Math.sin(t * 1.22 + j * .7);
        const y = .82 - j * .11 + .024 * Math.sin(t * .94 + j);
        const soft = ctx.createRadialGradient(x, y, 0, x, y, .1);
        soft.addColorStop(0, 'rgba(61,82,69,.33)');
        soft.addColorStop(1, 'rgba(61,82,69,0)');
        ctx.fillStyle = soft;
        ctx.globalAlpha = alpha * .9;
        ctx.beginPath(); ctx.ellipse(x, y, .12, .043, -.53, 0, Math.PI * 2); ctx.fill();
      }
    });
    if (key === 'window') projectOnPlate(index, scale, () => {
      // 窗外的光掠过窗台下面，避开玻璃、木框和原画人物。
      ctx.beginPath();
      ctx.moveTo(.12, .99); ctx.lineTo(.42, .89); ctx.lineTo(.62, .77);
      ctx.lineTo(.81, .65); ctx.lineTo(.855, 1); ctx.closePath(); ctx.clip();
      for (let j = 0; j < 2; j++) {
        const x = .54 + j * .11 + .048 * Math.sin(t * 1.15 + j * .8);
        const y = .94 - j * .065 + .025 * Math.sin(t + j * .4);
        const warm = ctx.createRadialGradient(x, y, 0, x, y, .13);
        warm.addColorStop(0, 'rgba(255,225,137,.64)');
        warm.addColorStop(.45, 'rgba(255,227,159,.35)');
        warm.addColorStop(1, 'rgba(255,227,159,0)');
        ctx.fillStyle = warm;
        ctx.globalAlpha = alpha;
        ctx.beginPath(); ctx.ellipse(x, y, .17, .032, -.52, 0, Math.PI * 2); ctx.fill();
      }
    });
    if (key === 'yard-night' && !ARRIVAL_CLIPS[key]) projectOnPlate(index, scale, () => {
      // 灯的变化只落在灯罩附近，人物动作等正式片替换。
      const waver = .57 + .28 * Math.sin(t * 2.3) + .13 * Math.sin(t * 4.7 + .4);
      const x = .537, y = .17, r = .065;
      const lantern = ctx.createRadialGradient(x, y, 0, x, y, r);
      lantern.addColorStop(0, 'rgba(255,225,149,.36)');
      lantern.addColorStop(.42, 'rgba(248,201,121,.16)');
      lantern.addColorStop(1, 'rgba(248,201,121,0)');
      ctx.globalAlpha = alpha * waver;
      ctx.fillStyle = lantern;
      ctx.fillRect(x - r, y - r, r * 2, r * 2);
    });
    if (key === 'present' && END > 40) projectOnPlate(index, scale, () => {
      const beat = Math.max(0, t - 38.03);
      const slow = 1 - .43 * fade((beat - 2.8) / 3.1);
      ctx.strokeStyle = 'rgba(82,102,76,.32)';
      ctx.fillStyle = 'rgba(84,110,84,.21)';
      ctx.lineCap = 'round';
      ctx.lineWidth = .003;
      ctx.globalAlpha = alpha * (.85 - .25 * fade((beat - 5.0) / 1.8));
      ctx.beginPath();
      ctx.moveTo(.99, .55);
      ctx.quadraticCurveTo(.89 + .021 * Math.sin(beat * 1.4 * slow), .61,
        .83 + .025 * Math.sin(beat * 1.2 * slow), .75);
      ctx.stroke();
      for (let i = 0; i < 6; ++i) {
        const phase = beat * 1.54 * slow + i * .47;
        const x = .96 - i * .023 + Math.sin(phase) * .018;
        const y = .56 + i * .033 + Math.cos(phase + .23) * .018;
        ctx.beginPath();
        ctx.ellipse(x, y, .024, .009, -.54 + Math.sin(phase) * .35, 0, Math.PI * 2);
        ctx.fill();
      }
    });
  }
  function drawWind(t, index, alpha, scale) {
    if (!ctx) return;
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    if (frozen || motion.matches || index < 0 || alpha < .01) return;
    drawLiveLight(t, index, alpha, scale);
    const isRoom = ['threshold', 'table', 'window', 'memory-stove', 'memory-fan'].includes(shots[index].key);
    const isNight = shots[index].key === 'yard-night';
    const intensity = isRoom ? .44 : isNight ? .22 : .12;
    ctx.fillStyle = isNight ? '#f3d59f' : '#ffecb1';
    for (const [x, y, radius, seed] of MOTES) {
      const phase = t * (isRoom ? .65 : .42) + seed;
      const cx = x * canvas.width + Math.sin(phase) * (isRoom ? 12 : 16);
      const cy = y * canvas.height - Math.cos(phase * .83) * (isRoom ? 22 : 13);
      ctx.globalAlpha = Math.max(0, Math.sin(phase * .84 + seed)) * intensity * alpha;
      ctx.beginPath();
      ctx.ellipse(cx, cy, radius * 1.4, Math.max(.8, radius * .9), 0, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
  }
  function drawStagedAction(index, time, alpha, scale) {
    if (!ctx || alpha <= 0 || index < 0 || !ready(index) || frozen || motion.matches) return;
    const shot = shots[index];
    const image = stills[index];
    const duration = (shots[index + 1]?.at || END) - shot.at;
    const phase = Math.max(0, Math.min(duration, time - shot.at));
    projectOnPlate(index, scale, () => {
      const dims = { width: 1, height: 1, image, plate: image, absoluteTime: time, shotDuration: duration };
      if (movies.get(shot.key)?.draw(ctx, phase, dims, alpha)) return;
      if (shot.key === 'threshold') dims.cueTime = 5 - shot.at;
      drawArrivalObjects(ctx, phase, dims, shot.key, alpha);
      drawArrivalMemories(ctx, phase, dims, shot.key, alpha);
    });
  }
  function paint(t) {
    let i = shots.length - 1;
    while (i > 0 && t < shots[i].at) i--;
    requestStills(i);
    const phase = t - shots[i].at;
    const staticFrame = frozen || motion.matches;
    const existing = staticFrame ? (ready(i) ? i : -1) : readyBefore(i);
    const previousReady = staticFrame ? -1 : readyBefore(i - 1);
    const transition = shots[i].transition ?? .24;
    // 正片切镜后只保留当前画面，留边使用底色。避免不同画幅的前一镜从侧边露出来。
    const ratio = nativeVideo || staticFrame || existing !== i || previousReady < 0 || previousReady === existing || transition === 0
      ? 1 : fade(phase / transition);
    if (existing >= 0) showBeat(existing);
    else showBeat(i);
    if (!staticFrame) {
      const next = movieShots.find(shot => shot.at > t);
      if (next && next.at - t <= 6) movies.get(next.key).warm();
    }

    let currentScale = 1;
    for (let j = 0; j < stills.length; j++) {
      const layer = stills[j];
      const opacity = j === existing ? ratio : j === previousReady && ratio < 1 ? 1 : 0;
      const span = j === shots.length - 1 ? 1 : shots[j + 1].at - shots[j].at;
      const p = j === existing && !frozen ? fade(phase / span) : 1;
      const s = shots[j].scale[0] + p * (shots[j].scale[1] - shots[j].scale[0]);
      layer.style.opacity = String(opacity);
      if (opacity > 0) layer.style.transform = s === 1 ? '' : `scale(${s.toFixed(3)})`;
      if (j === existing) currentScale = s;
    }

    const activeShot = shots[existing];
    if (nativeVideo && !staticFrame && activeShot && movies.get(activeShot.key)?.show(t - activeShot.at)) {
      if (stills[existing].style.opacity !== '0') stills[existing].style.opacity = '0';
      if (!canvas.hidden) { canvas.hidden = true; canvas.style.display = 'none'; }
      return;
    }
    if (canvas.hidden) { canvas.hidden = false; canvas.style.display = ''; }
    drawWind(t, existing, existing === i ? ratio : 1, currentScale);
    if (previousReady !== existing && ratio < 1) {
      drawStagedAction(previousReady, shots[i].at, 1 - ratio, shots[previousReady]?.scale[1] || 1);
    }
    drawStagedAction(existing, t, ratio, currentScale);
  }

  function schedule() {
    if (!raf && running && !frozen && !disposed && visible && !doc.hidden && root.isConnected) raf = win.requestAnimationFrame(tick);
  }
  function tick(now) {
    raf = 0;
    if (soundtrackClock) {
      const audioSecond = soundtrackClock();
      if (Number.isFinite(audioSecond)) elapsed = Math.max(0, Math.min(END, audioSecond));
    } else if (previous) elapsed = Math.min(END, elapsed + (now - previous) / 1000);
    previous = now;
    if (now - lastPaint >= 26 || elapsed === END) {
      paint(elapsed);
      lastPaint = now;
    }
    if (elapsed === END) { running = false; onEnd?.(); return; }
    schedule();
  }
  function pauseFrame() {
    if (raf) win.cancelAnimationFrame(raf);
    raf = 0;
    previous = 0;
  }
  function play({ clock = null } = {}) {
    if (disposed) return;
    stop();
    soundtrackClock = typeof clock === 'function' ? clock : null;
    frozen = mode === 'still' || motion.matches;
    elapsed = frozen ? END : 0;
    running = true;
    paint(elapsed);
    schedule();
  }
  function useVisualClock() {
    soundtrackClock = null;
    previous = 0;
    schedule();
  }
  function hold() {
    if (disposed) return;
    pauseFrame();
    elapsed = END;
    running = false;
    frozen = true;
    paint(elapsed);
  }
  function stop() {
    running = false;
    pauseFrame();
    for (const movie of movies.values()) movie.pause();
  }
  async function seek(seconds) {
    stop();
    soundtrackClock = null;
    elapsed = Math.max(0, Math.min(END, seconds));
    const index = shots.findLastIndex(shot => elapsed >= shot.at);
    if (index !== -1) {
      const shot = shots[index];
      requestStills(index);
      await Promise.all([stills[index].decode().catch(() => {}), movies.get(shot.key)?.seek(elapsed - shot.at)]);
    }
    paint(elapsed);
  }
  async function waitForMedia() {
    requestStills(0, stills.length - 1);
    await Promise.allSettled([...stills.map(image => image.decode()), arrivalObjectsReady(), ...Array.from(movies.values(), v => v.ready())]);
  }
  const visibility = () => doc.hidden ? pauseFrame() : schedule();
  const preference = () => { if (running) play({ clock: soundtrackClock }); };
  const onImage = () => { if (!disposed) paint(elapsed); };
  doc.addEventListener('visibilitychange', visibility);
  motion.addEventListener?.('change', preference);
  for (const picture of stills) picture.addEventListener('load', onImage);
  const observer = !win.IntersectionObserver ? null : new win.IntersectionObserver(entries => {
    visible = entries.some(entry => entry.isIntersecting);
    if (visible) schedule();
    else pauseFrame();
  });
  observer?.observe(host);
  const resizeObserver = !win.ResizeObserver ? null : new win.ResizeObserver(([entry]) => {
    viewWidth = entry.contentRect.width || viewWidth;
    viewHeight = entry.contentRect.height || viewHeight;
    if (!disposed) paint(elapsed);
  });
  resizeObserver?.observe(viewport);

  function destroy() {
    stop();
    disposed = true;
    observer?.disconnect();
    resizeObserver?.disconnect();
    doc.removeEventListener('visibilitychange', visibility);
    motion.removeEventListener?.('change', preference);
    for (const picture of stills) picture.removeEventListener('load', onImage);
    viewport.remove();
    for (const movie of movies.values()) movie.destroy();
    delete root.dataset.arrivalBeat;
    if (caption && captions) caption.textContent = '';
    if (mounted.get(root)?.destroy === destroy) mounted.delete(root);
  }
  const api = { play, hold, stop, destroy, useVisualClock, seek, ready: waitForMedia };
  mounted.set(root, api);
  if (autoplay) play();
  else {
    frozen = mode === 'still' || motion.matches;
    elapsed = frozen ? END : 0;
    paint(elapsed);
  }
  return api;
}
