const MOVING_FRAME_BUDGET = 1 / 47;
const FRAME_TOLERANCE = 1 / 34;
const MIN_CLEAR_DENSITY = 2;
const MOBILE_PIXEL_BUDGET = 3_200_000;
const HIGH_DETAIL_PIXEL_BUDGET = 4_200_000;

export function createRenderQuality(renderer, quality, onChange) {
  const preferences = ['自动', '高清', '流畅'];
  let detail = quality.adaptive ? '高清' : preferences[0];
  if (quality.adaptive) {
    try {
      const saved = localStorage.getItem('bishan-display-detail');
      if (preferences.includes(saved)) detail = saved;
    } catch {}
  }
  let limit;
  let frameTime = 0;
  let frameCount = 0;
  let slowFrames = 0;
  let trialAfter = 0;
  let lastFrame;

  function clearWindow() {
    frameTime = frameCount = slowFrames = 0;
  }

  function resize(width, height, nativeDensity = window.devicePixelRatio || 1) {
    const previousLimit = limit;
    const pixelBudget = detail === '高清' ? HIGH_DETAIL_PIXEL_BUDGET : MOBILE_PIXEL_BUDGET;
    limit = Math.min(nativeDensity, quality.adaptive
      ? Math.min(
        Math.max(1, Math.sqrt(pixelBudget / (width * height))),
        renderer.capabilities.maxTextureSize / Math.max(width, height)
      )
      : quality.pixelRatio);
    const floor = Math.min(MIN_CLEAR_DENSITY, limit);
    const ratio = previousLimit === undefined ? limit
      : renderer.getPixelRatio() === previousLimit ? limit : renderer.getPixelRatio();
    const next = !quality.adaptive || detail === '高清' ? limit
      : detail === '流畅' ? floor : Math.max(floor, Math.min(ratio, limit));
    // 旋转和换画质只重建一次画布。逻辑像素用于触点，物理像素用于实际绘制。
    renderer.setDrawingBufferSize(width, height, next);
    if (previousLimit !== undefined) onChange(next, limit);
    clearWindow();
    lastFrame = undefined;
  }

  function frame(now, playing) {
    if (!quality.adaptive || detail !== '自动') return;
    if (!playing) {
      if (lastFrame !== undefined) {
        clearWindow();
        lastFrame = undefined;
      }
      return;
    }
    const before = lastFrame;
    lastFrame = now;
    if (before === undefined) return;
    const duration = Math.min((now - before) / 1000, .1);
    if (duration <= 0) return;
    frameTime += duration;
    frameCount++;
    if (duration > FRAME_TOLERANCE) slowFrames++;
    const average = frameTime / frameCount;
    const sustained = slowFrames / frameCount;
    const overwhelmed = frameTime >= .4 && average > .047 && sustained >= .65;
    if (!overwhelmed && frameTime < .72) return;

    const current = renderer.getPixelRatio();
    let next = current;
    const floor = Math.min(MIN_CLEAR_DENSITY, limit);
    if (overwhelmed || (sustained > .28 && average > .027)) {
      next = overwhelmed ? floor : Math.max(floor, current * .82);
      trialAfter = now + 4600;
    } else if (now >= trialAfter && average < MOVING_FRAME_BUDGET && sustained < .14) {
      next = Math.min(limit, current + .5);
    }
    clearWindow();
    if (next === current) return;
    renderer.setPixelRatio(next);
    onChange(next, limit);
    lastFrame = undefined;
  }

  function changeDetail(width, height) {
    detail = preferences[(preferences.indexOf(detail) + 1) % preferences.length];
    try { localStorage.setItem('bishan-display-detail', detail); } catch {}
    resize(width, height);
    return detail;
  }

  return { resize, frame, changeDetail, get detail() { return detail; }, get limit() { return limit; } };
}
