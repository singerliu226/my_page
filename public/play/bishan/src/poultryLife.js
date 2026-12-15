// 鸡窝没有每日任务；所有蛋与雏鸡的状态都跟随游戏时钟和同一份存档。
export const NEST = Object.freeze({ id: 'yard_hen_nest', x: 8.8, z: -3.5, approachRadius: 1.15 });
export const HEN_ID = 'yard_hen_01';
export const HEN_START = Object.freeze({ x: 8.225, z: -2.825 });
export const CHICK_SPOT = Object.freeze({ x: 8.475, z: -4.125 });
export const FEED_SPOT = Object.freeze({ x: 9.225, z: -2.825 });
export const POULTRY_TIMING = Object.freeze({ firstEggMinutes: 6, nextEggMinutes: 90, hatchMinutes: 45 });
export const FORAGE_SPOTS = Object.freeze([
  Object.freeze({ x: 8.475, z: -4.325 }),
  Object.freeze({ x: 9.725, z: -3.075 }),
  HEN_START,
]);

export function newPoultry(now, previouslyCollected = false) {
  return {
    coopSite:'yard-east-v1',
    hen: { ...HEN_START },
    forageIndex: 0,
    feedPending: false,
    fedCount: 0,
    eggSequence: 0,
    nextLayAt: now + (previouslyCollected ? POULTRY_TIMING.nextEggMinutes : POULTRY_TIMING.firstEggMinutes),
    egg: null,
    chick: null,
  };
}

export function settlePoultry(flock, now) {
  const events = [];
  const egg = flock.egg;
  if (!flock.chick && egg?.hatchAt != null && now >= egg.hatchAt) {
    flock.chick = { id: `yard_chick_${egg.id}`, eggId: egg.id, bornAt: egg.hatchAt };
    flock.egg = null;
    flock.nextLayAt = egg.hatchAt + POULTRY_TIMING.nextEggMinutes;
    events.push('hatch');
  }
  if (!flock.egg && Number.isFinite(flock.nextLayAt) && now >= flock.nextLayAt) {
    flock.egg = { id: `yard_egg_${++flock.eggSequence}`, laidAt: flock.nextLayAt, hatchAt: null };
    flock.nextLayAt = null;
    events.push('lay');
  }
  return events;
}

export function collectYardEgg(flock, inventory, id, now) {
  if (!flock.egg || flock.egg.id !== id) return false;
  flock.egg = null;
  flock.nextLayAt = now + POULTRY_TIMING.nextEggMinutes;
  inventory.egg += 1;
  return true;
}

export function incubateYardEgg(flock, id, now) {
  if (flock.chick || !flock.egg || flock.egg.id !== id || flock.egg.hatchAt != null) return false;
  flock.egg.hatchAt = now + POULTRY_TIMING.hatchMinutes;
  return true;
}
