export const DOG_ID = 'yard-dog';
export const DOG_REST = Object.freeze({ veranda: 'veranda', bed: 'dogbed' });
export const DOG_WAKE_MINUTES = 2.5;

const DAY_MINUTES = 24 * 60;
export function dogOutingSeed(raw) {
  if (Number.isInteger(raw) && raw >= 1 && raw <= 0xffffffff) return raw;
  return (Math.random() * 0xffffffff >>> 0) || 1;
}
const validTime = n => Number.isFinite(n) && n >= 0 && n < Number.MAX_SAFE_INTEGER - DAY_MINUTES;
const hasPosition = spot => Number.isFinite(spot?.x) && Number.isFinite(spot?.z);
const isRestSite = site => site === DOG_REST.veranda || site === DOG_REST.bed;
const facing = (value, fallback = 0) => Number.isFinite(value)
  ? Math.atan2(Math.sin(value), Math.cos(value)) : fallback;

export function preferredDogRest(time) {
  const minute = validTime(time) ? time % DAY_MINUTES : 7 * 60;
  if ((minute >= 7 * 60 && minute < 12 * 60) || (minute >= 17 * 60 && minute < 19 * 60)) return DOG_REST.veranda;
  return DOG_REST.bed;
}

export function newDog(time, spawn) {
  const site = isRestSite(spawn?.site) || spawn?.site === null ? spawn.site : preferredDogRest(time);
  const pos = hasPosition(spawn) ? spawn : site === DOG_REST.bed ? { x: 7.2, z: -1 } : { x: 8.125, z: -1.375 };
  return { x: pos.x, z: pos.z, yaw: facing(spawn?.yaw), site, awakeSince: null, awakeUntil: null, outingSeed: dogOutingSeed(), skippedOuting: null, outingNotBefore: {} };
}

function wakeWindow(dog, time) {
  const since = dog?.awakeSince, until = dog?.awakeUntil;
  return validTime(time) && validTime(since) && validTime(until)
    && since <= time && time < until && until <= since + DOG_WAKE_MINUTES;
}

export function restoreDog(raw, time, spawn) {
  const dog = newDog(time, spawn);
  if (!hasPosition(raw)) return dog;
  dog.outingSeed = dogOutingSeed(raw.outingSeed);
  dog.skippedOuting = typeof raw.skippedOuting === 'string' && /^\d+:\d$/.test(raw.skippedOuting) ? raw.skippedOuting : null;
  const day = Math.floor(time / DAY_MINUTES);
  for (const [id, until] of Object.entries(raw.outingNotBefore ?? {})) {
    if (new RegExp('^' + day + ':[0-2]$').test(id) && Number.isFinite(until)
        && until >= day * DAY_MINUTES && until < (day + 1) * DAY_MINUTES) dog.outingNotBefore[id] = until;
  }
  dog.x = raw.x;
  dog.z = raw.z;
  dog.yaw = facing(raw.yaw, dog.yaw);
  dog.site = isRestSite(raw.site) ? raw.site : null;
  if (wakeWindow(raw, time)) {
    dog.awakeSince = raw.awakeSince;
    dog.awakeUntil = raw.awakeUntil;
  }
  return dog;
}

// 距离、地面可达性和是否在院子里由调用方检查。重复摸不会把这次回应拉长。
export function petDog(dog, time) {
  if (!hasPosition(dog) || !validTime(time) || !validTime(time + DOG_WAKE_MINUTES) || wakeWindow(dog, time)) return false;
  dog.awakeSince = time;
  dog.awakeUntil = time + DOG_WAKE_MINUTES;
  return true;
}

export function dogResponse(dog, time) {
  if (!wakeWindow(dog, time)) return { alert: false, progress: 0, remaining: 0 };
  const duration = dog.awakeUntil - dog.awakeSince;
  return { alert: true, progress: (time - dog.awakeSince) / duration, remaining: dog.awakeUntil - time };
}
