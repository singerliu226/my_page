// 按相机方向选真实绘制的帧；面片不负责碰撞、寻路或存档。
export const MIN_WALK_STEP_M = 1e-5;

const Q = Math.SQRT1_2;
const FACINGS = {
  image_front_left: [-Q, -Q], image_front_right: [Q, -Q],
  image_back_left: [-Q, Q], image_back_right: [Q, Q],
  image_back: [0, 1], image_front: [0, -1],
};

export function facingForMotion(right, away, previous, available) {
  const length = Math.hypot(right, away);
  if (length <= MIN_WALK_STEP_M) return previous;
  const x = right / length, y = away / length;
  // 微小转角不来回抖；折返时旧朝向分数为负，会立即换面。
  if (previous?.startsWith('image_back') && y >= 0.50 && available.includes(previous)) return previous;
  if (y >= 0.62) {
    const sideBack = x < 0 ? 'image_back_left' : 'image_back_right';
    return available.includes(sideBack) ? sideBack : 'image_back';
  }
  if (Math.abs(x) < 0.14 && (previous === 'image_front_left' || previous === 'image_front_right')) return previous;
  return x < 0 ? 'image_front_left' : 'image_front_right';
}

// 田路的相机俯角各不相同。这里判定的是画面里脚点的位移，
// 横向走时用已有的左、右斜侧帧；确实朝景深走才用背向帧。
export function facingForFieldMotion(right, up, previous, available) {
  const length = Math.hypot(right, up);
  if (length <= MIN_WALK_STEP_M) return previous;
  const x = right / length, y = up / length;
  const wasBack = previous === 'image_back';
  if (available.includes('image_back') && y > (wasBack ? .65 : .75)) return 'image_back';
  if (Math.abs(x) < .24 && (previous === 'image_front_left' || previous === 'image_front_right')) return previous;
  return x < 0 ? 'image_front_left' : 'image_front_right';
}

export function availableFacing(desired, available, right, away) {
  if (available.includes(desired)) return desired;
  let best = null, bestScore = -Infinity;
  for (const key of available) {
    const v = FACINGS[key];
    if (!v) continue;
    const score = v[0] * right + v[1] * away;
    if (score > bestScore) { bestScore = score; best = key; }
  }
  return best;
}

export function validBillboardAtlas(slot, texture) {
  const a = slot?.atlas;
  const image = texture?.image;
  if (!a || !image || ![a.frameW, a.frameH, a.cols, a.rows].every(v => Number.isInteger(v) && v > 0)) return false;
  if (image.width !== a.frameW * a.cols || image.height !== a.frameH * a.rows) return false;
  if (![slot.footX, slot.footY, slot.headY, slot.renderOffsetY].every(Number.isFinite)
      || slot.footX < 0 || slot.footX > a.frameW || slot.headY < 0 || slot.footY > a.frameH || slot.footY <= slot.headY) return false;
  const validClip = clip => clip && Number.isInteger(clip.from) && Number.isInteger(clip.to)
    && clip.from >= 0 && clip.to >= clip.from && clip.to < a.cols * a.rows && Number.isFinite(clip.fps) && clip.fps > 0;
  return validClip(a.anims?.idle) && (!a.anims.walk || validClip(a.anims.walk));
}

export function validWalkAtlas(slot, texture) {
  return validBillboardAtlas(slot, texture) && slot.atlas.anims.walk?.to > slot.atlas.anims.walk?.from
    && Number.isFinite(slot.strideM_trial) && slot.strideM_trial > 0;
}

export function advanceAtlasFrame(state, atlas, dt, distance, strideM = null, tuning = null) {
  const moved = Number.isFinite(distance) && distance > MIN_WALK_STEP_M;
  if (tuning && atlas.anims.walk && strideM > 0) {
    const { walk, idle } = atlas.anims;
    const count = walk.to - walk.from + 1;
    if (moved) {
      if (state.anim !== 'walk' && state.anim !== 'settle') {
        const entry = Math.max(0, Math.min(count - 1, (tuning.entryFrame ?? walk.from) - walk.from));
        const phase = state.incomingPhase ?? entry / count;
        state.distanceInCycle = phase * strideM;
      }
      state.incomingPhase = null;
      state.anim = 'walk'; state.stillFor = 0; state.settleFrom = null;
      state.distanceInCycle = ((state.distanceInCycle || 0) + distance) % strideM;
      return walk.from + Math.min(count - 1, Math.floor(state.distanceInCycle / strideM * count));
    }
    if (state.anim === 'walk' || state.anim === 'settle') {
      state.stillFor = (state.stillFor || 0) + dt;
      if (state.stillFor < 0.095 && tuning.stanceFrames?.length) {
        state.anim = 'settle';
        // 只接当前姿势旁边的落脚帧，不瞬间抽到半个周期外。
        if (state.settleFrom == null) state.settleFrom = state.frameIndex ?? walk.from;
        const elapsedFrames = Math.floor(state.stillFor * walk.fps * 1.5);
        const nextStance = Math.min(...tuning.stanceFrames.map(frame => (frame - state.settleFrom + count) % count));
        if (nextStance <= 3) return walk.from + (state.settleFrom - walk.from + Math.min(nextStance, elapsedFrames)) % count;
        if (state.stillFor < 0.045) return state.settleFrom;
      }
    }
    state.anim = 'idle'; state.distanceInCycle = 0; state.incomingPhase = null; state.settleFrom = null;
    return idle.from;
  }
  const name = moved && atlas.anims.walk ? 'walk' : 'idle';
  const clip = atlas.anims[name];
  const count = clip.to - clip.from + 1;
  if (state.anim !== name) {
    state.anim = name;
    state.frameT = 0;
    state.distanceInCycle = 0;
  }
  const frame = clip.from + (Math.floor(state.frameT) % count);
  if (name === 'walk' && strideM > 0) {
    state.distanceInCycle = ((state.distanceInCycle || 0) + distance) % strideM;
    state.frameT = state.distanceInCycle / strideM * count;
  } else {
    state.frameT = (state.frameT + dt * clip.fps) % count;
  }
  return frame;
}
