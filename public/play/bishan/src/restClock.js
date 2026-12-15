const DAY_MINUTES = 24 * 60;
const EARLIEST_SLEEP = 22 * 60;
const SLEEP_DEADLINE = 2 * 60;
const WAKE_MINUTE = 7 * 60;
const NAP_MINUTES = 30;
const NAP_ENERGY = 25;

const minuteOfDay = (time) => time % DAY_MINUTES;

export function restRequired(time) {
  const minute = minuteOfDay(time);
  return minute >= SLEEP_DEADLINE && minute < WAKE_MINUTE;
}

export function canSleep(time) {
  const minute = minuteOfDay(time);
  return minute >= EARLIEST_SLEEP || minute < WAKE_MINUTE;
}

// 小憩最多歇到 02:00；醒着散步的时钟可以继续。
export function awakeDeadline(time) {
  const minute = minuteOfDay(time);
  return time - minute + SLEEP_DEADLINE + (minute >= WAKE_MINUTE ? DAY_MINUTES : 0);
}

export function restPlan(time, energy, maxEnergy, kind, { atBedAnytime = false } = {}) {
  if (kind === 'sleep' && (canSleep(time) || atBedAnytime)) {
    const minute = minuteOfDay(time);
    const endedAt = time - minute + WAKE_MINUTE + (minute >= WAKE_MINUTE ? DAY_MINUTES : 0);
    return { kind, startedAt: time, endedAt, energy: maxEnergy, energyGained: maxEnergy - energy };
  }
  if (kind !== 'nap' || restRequired(time)) return null;
  const endedAt = Math.min(time + NAP_MINUTES, awakeDeadline(time));
  const recovered = Math.min(maxEnergy, energy + NAP_ENERGY * (endedAt - time) / NAP_MINUTES);
  return { kind, startedAt: time, endedAt, energy: recovered, energyGained: recovered - energy };
}

export function waitForMorning(time) {
  const minute = minuteOfDay(time);
  if (!Number.isFinite(time) || time < 0 || (minute >= WAKE_MINUTE && minute < 19 * 60)) return null;
  // 06:00 开始亮天，07:00 日间生活恢复；等候不结算睡眠或精力。
  return time - minute + WAKE_MINUTE + (minute >= WAKE_MINUTE ? DAY_MINUTES : 0);
}

export function lightAt(time) {
  const minute = minuteOfDay(time);
  if (minute >= 19 * 60 || minute < 6 * 60) return 'night';
  if (minute >= 17 * 60) return 'dusk';
  return 'day';
}
