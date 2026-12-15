export const FISHING_SPOT = Object.freeze({ id: 'fishing-bank', x: .625, z: -.875, reach: .65 });
export const FISH_STOCK = Object.freeze({ streamFish: 0, smallFish: 0 });
export const BITE_SECONDS = 3.5;
export const SET_MINUTES = 360;
export const FISH_REST = 8;

export function restoreFishing(data) {
  const dueAt = data?.dueAt;
  return { dueAt: Number.isFinite(dueAt) && dueAt > 0 ? dueAt : null };
}

export function setLinePhase(fishing, gameTime) {
  return fishing.dueAt === null ? 'idle' : gameTime >= fishing.dueAt ? 'ready' : 'setting';
}

export function leaveLine(fishing, gameTime) {
  if (fishing.dueAt !== null) return false;
  fishing.dueAt = gameTime + SET_MINUTES;
  return true;
}

export function gatherSetLine(fishing, inventory, gameTime) {
  if (setLinePhase(fishing, gameTime) !== 'ready') return false;
  fishing.dueAt = null;
  inventory.smallFish++;
  return true;
}

export function clearEmptyLine(fishing, gameTime) {
  if (setLinePhase(fishing, gameTime) !== 'setting') return false;
  fishing.dueAt = null;
  return true;
}
