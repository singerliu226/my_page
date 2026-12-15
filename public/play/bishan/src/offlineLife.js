import { advanceGardenAway } from './cropLife.js';
import { setLinePhase } from './fishingLife.js';
import { settlePoultry } from './poultryLife.js';

export function offlineBudget(savedAt, now, capHours, minutePerSec) {
  const cap = Number.isFinite(capHours) && capHours > 0 ? Math.min(capHours, 24) : 8;
  const elapsedSec = Number.isFinite(savedAt) && Number.isFinite(now) && savedAt > 0
    ? Math.max(0, (now - savedAt) / 1000) : 0;
  const usedSec = Math.min(elapsedSec, cap * 3600);
  const minutes = Number.isFinite(minutePerSec) && minutePerSec > 0 ? usedSec * minutePerSec : 0;
  return { elapsedSec, usedSec, minutes, cap };
}

// 不推进世界时间；只结算离开前已开始的生活事务，不代收菜、鱼或下一枚蛋。
export function applyOfflineLife(state, minutes) {
  const { garden, fishing, poultry, gameTime } = state;
  const result = {
    tended: 0, ripe: 0, rodAdvanced: false, rodReady: false,
    incubationAdvanced: false, hatched: false,
  };
  if (!Number.isFinite(minutes) || minutes <= 0 || !Number.isFinite(gameTime) || gameTime < 0) return result;
  Object.assign(result, advanceGardenAway(garden, gameTime, minutes));
  if (setLinePhase(fishing, gameTime) === 'setting') {
    fishing.dueAt = Math.max(gameTime, .001, fishing.dueAt - minutes);
    result.rodAdvanced = true;
    result.rodReady = setLinePhase(fishing, gameTime) === 'ready';
  }
  const egg = poultry.egg;
  if (!poultry.chick && Number.isFinite(egg?.hatchAt)) {
    egg.hatchAt = Math.max(gameTime, egg.hatchAt - minutes);
    result.incubationAdvanced = true;
    if (egg.hatchAt <= gameTime) result.hatched = settlePoultry(poultry, gameTime).includes('hatch');
  }
  return result;
}
