import { CROPS, CAT_WATER_SHARE, cropState, waterCrop } from './cropLife.js';
import { GARDEN_BEDS } from './cropLayout.js';

export { CAT_WATER_SHARE };

const bedIds = new Set(GARDEN_BEDS.map(bed => bed.id));
const fail = reason => ({ ok: false, reason });
const isTime = time => Number.isFinite(time) && time >= 0;

export function makeCatWatering(garden, bedId, time) {
  if (!bedIds.has(bedId) || !isTime(time)) return fail('invalid');
  const state = cropState(garden, bedId, time);
  if (state.phase === 'empty' || state.phase === 'ready') return fail(state.phase);
  if (time < state.plantedAt) return fail('invalid');
  if (!state.canWater) return fail('already_watered');
  const { crop, plantedAt, stage } = state;
  return { ok: true, job: { bedId, crop, plantedAt, stage } };
}

export function catWateringStatus(job, garden, time) {
  if (!job || !bedIds.has(job.bedId) || !isTime(job.plantedAt) || !isTime(time) || time < job.plantedAt
      || typeof job.crop !== 'string' || !Object.hasOwn(CROPS, job.crop) || ![0, 1, 2].includes(job.stage)) return fail('invalid');
  const state = cropState(garden, job.bedId, time);
  if (state.phase === 'empty') return fail('empty');
  if (state.crop !== job.crop || state.plantedAt !== job.plantedAt) return fail('stale_crop');
  if (state.phase === 'ready') return fail('ready');
  if (state.stage !== job.stage) return fail('stale_stage');
  if (!state.canWater) return fail('already_watered');
  return { ok: true, state };
}

// 存档只记这次约好的植株和阶段；位置、路线在回来后重新算。
export function restoreCatWatering(raw, garden, time) {
  if (!catWateringStatus(raw, garden, time).ok) return null;
  const { bedId, crop, plantedAt, stage } = raw;
  return { bedId, crop, plantedAt, stage };
}

// 调用者确认猫已实走到可操作的畦边，再结这一次浇水。
export function finishCatWatering(job, garden, time) {
  const status = catWateringStatus(job, garden, time);
  if (!status.ok) return status;
  return waterCrop(garden, job.bedId, time, 'cat');
}
