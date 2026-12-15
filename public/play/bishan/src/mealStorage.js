import { MEAL_TIERS } from './kitchenLife.js';

const DAY = 1440;
const AFTER_MEAL = [13 * 60 + 15, 19 * 60 + 15, 22 * 60];
const TABLE_GRACE = 20;
export const REHEAT_MINUTES = 2.5;
export const newMealStorage = () => ({ table: [], cold: [], held: null });
const NO_CHANGE = { moved:[], discarded:[] };

function times(servedAt) {
  const day = Math.floor(servedAt / DAY) * DAY, minute = servedAt - day;
  const next = AFTER_MEAL.find(at => at > minute) ?? DAY;
  return {
    storeAt: Math.max(day + next, servedAt + TABLE_GRACE),
    discardAt: day + 2 * DAY,
  };
}

const validMeal = (meal, now) => meal && typeof meal.id === 'string'
  && /^[a-z0-9_-]{1,96}$/i.test(meal.id) && Object.hasOwn(MEAL_TIERS, meal.output)
  && Number.isFinite(meal.servedAt) && meal.servedAt >= 0 && meal.servedAt <= now;

export function restoreMealStorage(raw, inventory, now) {
  const storage = newMealStorage(), used = new Set(), tableCounts = {};
  function clean(meal) {
    if (!validMeal(meal, now) || used.has(meal.id)) return null;
    used.add(meal.id);
    return { id:meal.id, output:meal.output, servedAt:meal.servedAt, ...times(meal.servedAt) };
  }
  for (const item of Array.isArray(raw?.table) ? raw.table : []) {
    const key = item?.output;
    if (!Object.hasOwn(MEAL_TIERS, key) || (tableCounts[key] ?? 0) >= inventory[key]) continue;
    const meal = clean(item);
    if (!meal) continue;
    storage.table.push(meal);
    tableCounts[key] = (tableCounts[key] ?? 0) + 1;
  }
  for (const item of Array.isArray(raw?.cold) ? raw.cold : []) {
    const meal = clean(item);
    if (meal) storage.cold.push(meal);
  }
  const meal = clean(raw?.held?.meal);
  if (meal) {
    const rawReady = raw.held.readyAt;
    const readyAt = Number.isFinite(rawReady) && rawReady >= meal.servedAt
      && rawReady <= now + REHEAT_MINUTES + 0.001 ? rawReady : null;
    storage.held = { meal, readyAt };
  }
  return storage;
}

export function rememberTableMeal(storage, id, output, servedAt) {
  const meal = { id, output, servedAt, ...times(servedAt) };
  if (!validMeal(meal, servedAt) || storage.table.some(m => m.id === id)
      || storage.cold.some(m => m.id === id) || storage.held?.meal.id === id) return;
  storage.table.push(meal);
}

// 旧档没有日期的份数不在 table 里。只有记过这份的菜会从可吃库存移走。
export function settleMealStorage(storage, inventory, time, canStore) {
  if (!storage.table.length && !storage.cold.length && !storage.held) return NO_CHANGE;
  const moved = [], discarded = [];
  storage.cold = storage.cold.filter(meal => {
    if (time < meal.discardAt) return true;
    discarded.push(meal); return false;
  });
  if (storage.held && time >= storage.held.meal.discardAt) {
    discarded.push(storage.held.meal);
    storage.held = null;
  }
  if (canStore) storage.table = storage.table.filter(meal => {
    if (time < meal.storeAt) return true;
    if (!(inventory[meal.output] > 0)) return false;
    inventory[meal.output] -= 1;
    if (time >= meal.discardAt) discarded.push(meal);
    else { storage.cold.push(meal); moved.push(meal); }
    return false;
  });
  return { moved, discarded };
}

export function eatTablePortion(storage, key, shownPlateId) {
  const tracked = storage.table.findIndex(m => m.output === key && m.id === shownPlateId);
  const index = tracked >= 0 ? tracked : storage.table.findIndex(m => m.output === key);
  return index < 0 ? null : storage.table.splice(index, 1)[0];
}

export function takeColdMeal(storage, id, now) {
  if (storage.held) return false;
  const index = storage.cold.findIndex(item => item.id === id && now < item.discardAt);
  if (index < 0) return false;
  storage.held = { meal:storage.cold.splice(index, 1)[0], readyAt:null };
  return true;
}

export function returnColdMeal(storage, id, time) {
  if (storage.held?.meal.id !== id || time >= storage.held.meal.discardAt || heatPhase(storage,time)==='warming') return false;
  storage.cold.push(storage.held.meal);
  storage.held = null;
  return true;
}

export function heatPhase(storage, time) {
  const held = storage.held;
  if (!held || time >= held.meal.discardAt) return 'empty';
  return held.readyAt === null ? 'cold' : time < held.readyAt ? 'warming' : 'warm';
}
