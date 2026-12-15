// 只计算显示帧；输入距离来自 stepAgent，不写家禽状态或存档。
export const HEN_STEP_EPSILON_M = 1e-7;
export const HEN_DIRECTIONS = Object.freeze({
  image_front: [0, -1], image_front_right: [Math.SQRT1_2, -Math.SQRT1_2],
  image_right: [1, 0], image_back_right: [Math.SQRT1_2, Math.SQRT1_2],
  image_back: [0, 1], image_back_left: [-Math.SQRT1_2, Math.SQRT1_2],
  image_left: [-1, 0], image_front_left: [-Math.SQRT1_2, -Math.SQRT1_2],
});
const finitePair = a => Array.isArray(a) && a.length === 2 && a.every(Number.isFinite);

export function validateHenWalk(manifest) {
  if (manifest?.version !== 1 || manifest.assetId !== 'animal_hen'
      || !['awaiting_art', 'internal_trial', 'test_fixture'].includes(manifest.status)
      || manifest.fallback !== 'nearest_provided' || !Array.isArray(manifest.directions)) {
    throw new Error('母鸡步态清单格式无效');
  }
  if (manifest.status !== 'awaiting_art' && manifest.actualFrames !== true) throw new Error('母鸡步态尚无实际帧');
  if (manifest.status === 'awaiting_art' && manifest.directions.length) throw new Error('待图清单不能含采用帧');
  const names = new Set();
  for (const d of manifest.directions) {
    if (!Object.hasOwn(HEN_DIRECTIONS, d.orientation) || names.has(d.orientation)
        || typeof d.file !== 'string' || !/^[\w-]+\.(png|webp)$/.test(d.file)
        || !finitePair(d.framePx) || d.framePx.some(v => !Number.isInteger(v) || v <= 0)
        || !Number.isInteger(d.cols) || d.cols <= 0 || !Number.isInteger(d.rows) || d.rows <= 0
        || !Number.isFinite(d.metersPerPixel) || d.metersPerPixel <= 0
        || !Number.isFinite(d.strideM) || d.strideM <= 0
        || !Array.isArray(d.frames) || d.frames.length < 4
        || !Number.isInteger(d.idleFrame) || !d.frames[d.idleFrame]
        || !Array.isArray(d.walkFrames) || d.walkFrames.length < 4
        || new Set(d.walkFrames).size !== d.walkFrames.length
        || d.walkFrames.some(i => !Number.isInteger(i) || !d.frames[i])) {
      throw new Error('母鸡步态朝向、尺寸或周期无效');
    }
    names.add(d.orientation);
    for (const f of d.frames) {
      if (!Number.isInteger(f.cell) || f.cell < 0 || f.cell >= d.cols * d.rows
          || !finitePair(f.pivotPx) || f.pivotPx.some((v, i) => v < 0 || v > d.framePx[i])
          || !Number.isFinite(f.renderOffsetM) || !Array.isArray(f.contactsPx)
          || f.contactsPx.length > 2
          || f.contactsPx.some(p => !finitePair(p) || p.some((v, i) => v < 0 || v > d.framePx[i]))) {
        throw new Error('母鸡逐帧脚点或格号无效');
      }
    }
  }
  if (manifest.status !== 'awaiting_art' && !names.size) throw new Error('母鸡步态缺少真实朝向');
  return manifest;
}

function closestDirection(right, away, names, previous = null) {
  let best = previous && names.includes(previous) ? previous : names[0];
  let score = -Infinity;
  for (const key of names) {
    const [x, y] = HEN_DIRECTIONS[key];
    const dot = x * right + y * away;
    if (dot > score + 1e-8 || (Math.abs(dot - score) < 1e-8 && key === previous)) {
      score = dot; best = key;
    }
  }
  return best;
}

export function newHenGait() {
  return { phase: 0, totalDistanceM: 0, anim: 'idle', frame: null, direction: null,
    requestedDirection: null, fallback: false, lastHeading: null, movedM: 0,
    startOffset: 0, startRemaining: 0 };
}

export function advanceHenGait(state, directions, { distanceM = 0, dx = 0, dz = 0,
  viewX = 0, viewZ = -1, active = true } = {}) {
  const moved = active && Number.isFinite(distanceM) && distanceM > HEN_STEP_EPSILON_M;
  const headingLength = Math.hypot(dx, dz);
  if (moved && headingLength > HEN_STEP_EPSILON_M) state.lastHeading = [dx / headingLength, dz / headingLength];
  const heading = state.lastHeading;
  const viewLength = Math.hypot(viewX, viewZ) || 1;
  if (heading) {
    const right = (-viewZ * heading[0] + viewX * heading[1]) / viewLength;
    const away = (viewX * heading[0] + viewZ * heading[1]) / viewLength;
    state.viewMotion = { right, away };
    state.requestedDirection = closestDirection(right, away, Object.keys(HEN_DIRECTIONS), state.requestedDirection);
    state.direction = directions.length ? closestDirection(right, away, directions.map(d => d.orientation), state.direction) : null;
  } else if (!state.direction || !directions.some(d => d.orientation === state.direction)) {
    state.direction = directions[0]?.orientation ?? null;
  }
  const clip = directions.find(d => d.orientation === state.direction);
  state.movedM = moved ? distanceM : 0;
  state.fallback = !!clip && !!state.requestedDirection && clip.orientation !== state.requestedDirection;
  if (moved) state.totalDistanceM += distanceM;
  if (moved && clip) {
    if (state.anim !== 'walk') {
      const idleIndex = clip.walkFrames.indexOf(clip.idleFrame);
      state.startOffset = idleIndex >= 0 ? idleIndex / clip.walkFrames.length : 0;
      state.startRemaining = 1;
    }
    const cycles = distanceM / clip.strideM;
    state.phase = (state.phase + cycles) % 1;
    if (state.phase > 1 - 1e-10 || state.phase < 1e-10) state.phase = 0;
    // 从站姿迈出第一步，偏移随实际位移消失；之后沿用原相位，避免把跳变挪到停步。
    state.startRemaining = Math.max(0, state.startRemaining - cycles);
    const samplePhase = (state.phase + state.startOffset * state.startRemaining) % 1;
    state.anim = 'walk';
    state.frame = clip.walkFrames[Math.min(clip.walkFrames.length - 1, Math.floor(samplePhase * clip.walkFrames.length + 1e-10))];
  } else {
    // 没有位移立即回同朝向站姿，不用计时补走或原地踏步。
    state.phase = 0;
    state.startOffset = state.startRemaining = 0;
    state.anim = 'idle';
    state.frame = clip?.idleFrame ?? null;
  }
  return state;
}
