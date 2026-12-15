// 只维护小鸡的临时显示坐标，不改猫、母鸡、孵化状态或存档。
const EPS = 1e-8;
export function validateChickWalk(s) {
  if (s?.version !== 1 || s.assetId !== 'animal_chick' || s.actualFrames !== true
      || s.orientation !== 'image_front_right' || s.frameCount !== 33
      || ![s.strideM, s.metersPerPixel, s.speedMps, s.heightM].every(v => Number.isFinite(v) && v > 0)
      || Math.abs(s.heightM - .22) > 1e-8 || !Array.isArray(s.frames) || s.frames.length !== 33
      || !Array.isArray(s.headingRightAway) || s.headingRightAway.length !== 2
      || !s.headingRightAway.every(Number.isFinite) || !/^[\w-]+\.webp$/.test(s.file)
      || ![s.cols, s.rows, ...s.framePx].every(v => Number.isInteger(v) && v > 0)) {
    throw new Error('小鸡步态参数无效');
  }
  for (const [i, f] of s.frames.entries()) {
    if (f.cell !== i || f.cell >= s.cols * s.rows || !Number.isFinite(f.renderOffsetM)
        || !Array.isArray(f.pivotPx) || f.pivotPx.length !== 2 || !f.pivotPx.every(Number.isFinite)
        || !Array.isArray(f.contactsPx) || f.contactsPx.length > 2
        || f.contactsPx.some(p => !Array.isArray(p) || p.length !== 2 || !p.every(Number.isFinite))) {
      throw new Error('小鸡逐帧脚点或格号无效');
    }
  }
  return s;
}

export function chickRouteClear(from, to, walkable, nest) {
  if (![from.x, from.z, to.x, to.z].every(Number.isFinite)) return false;
  const steps = Math.max(1, Math.ceil(Math.hypot(to.x - from.x, to.z - from.z) / .01));
  for (let i = 0; i <= steps; i++) {
    const t = i / steps, x = from.x + (to.x - from.x) * t, z = from.z + (to.z - from.z) * t;
    // 鸡窝托盘半径 .31m，另给小鸡 .10m 的身体余量；不依赖网格包含鸡窝。
    if (!walkable(x, z) || Math.hypot(x - nest.x, z - nest.z) < .41) return false;
  }
  return true;
}

export function newChickMotion(id, home) {
  return { id, x: home.x, z: home.z, home: { ...home }, waitSec: 2, goal: null,
    done: false, phase: 0, frame: null, anim: 'idle', movedM: 0, totalDistanceM: 0,
    blocked: false, direction: 'image_front_right', restoredAtHome: true };
}

export function advanceChickMotion(state, { dt = 0, active = false, ready = false, config,
  headingWorld, walkable, nest } = {}) {
  state.movedM = 0; state.anim = 'idle'; state.frame = null;
  if (!active || !ready || !config || !Number.isFinite(dt) || dt <= 0 || state.done) return state;
  const stepDt = Math.min(dt, 1 / 15);
  if (state.waitSec > 0) { state.waitSec = Math.max(0, state.waitSec - stepDt); return state; }
  if (!state.goal) {
    const length = Math.hypot(headingWorld.x, headingWorld.z);
    if (length <= EPS) return state;
    state.goal = { x: state.home.x + .10 * headingWorld.x / length,
      z: state.home.z + .10 * headingWorld.z / length };
  }
  // 每帧重查当前段，布局重建后下一帧即生效；不吸附最近空格。
  if (!chickRouteClear(state, state.goal, walkable, nest)) {
    state.blocked = true; state.phase = 0; return state;
  }
  state.blocked = false;
  const dx = state.goal.x - state.x, dz = state.goal.z - state.z;
  const remaining = Math.hypot(dx, dz), distance = Math.min(remaining, config.speedMps * stepDt);
  if (remaining <= EPS) { state.done = true; state.phase = 0; return state; }
  const x = state.x, z = state.z;
  state.x += dx / remaining * distance; state.z += dz / remaining * distance;
  state.movedM = Math.hypot(state.x - x, state.z - z);
  state.totalDistanceM += state.movedM;
  if (state.movedM > EPS) {
    state.phase = (state.phase + state.movedM / config.strideM) % 1;
    state.frame = Math.min(config.frameCount - 1, Math.floor(state.phase * config.frameCount));
    state.anim = 'walk'; state.restoredAtHome = false;
  }
  if (distance >= remaining - EPS) state.done = true;
  return state;
}
