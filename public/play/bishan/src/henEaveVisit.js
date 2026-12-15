// A short daylight visit. Only the already-claimed day belongs in the save.
export const HEN_EAVE = Object.freeze({ x: 4.125, z: -1.875 });
export const HEN_EAVE_WAIT_SEC = 4.2;
export const HEN_EAVE_CUE_SEC = 1.3;
const DAY_MIN = 1440;
const WINDOW_MIN = 14;

export function henEaveOpening(day) {
  return day * DAY_MIN + 438 + (day * 47) % 192;
}

export function dueHenEaveVisit(now, lastClaimDay) {
  const day = Math.floor(now / DAY_MIN);
  if (!Number.isSafeInteger(day) || day < 0 || day % 3 === 2
      || (Number.isSafeInteger(lastClaimDay) && day <= lastClaimDay)) return null;
  const opensAt = henEaveOpening(day);
  return now >= opensAt && now < opensAt + WINDOW_MIN ? { day, opensAt } : null;
}

export function henEaveRouteGrid(grid, safePoint) {
  const walkable = (i, j) => {
    if (!grid.walkable(i, j)) return false;
    const p = grid.center(i, j);
    return safePoint(p.x, p.z);
  };
  return { w: grid.w, h: grid.h, walkable,
    cellOf: (x, z) => grid.cellOf(x, z), center: (i, j) => grid.center(i, j),
    // An unavailable point means this visit is skipped; do not seek a substitute cell.
    nearestWalkable: (i, j) => walkable(i, j) ? [i, j] : null };
}

export function distanceToYardSegment(x, z, a, b = a) {
  const dx = b.x - a.x, dz = b.z - a.z;
  const t = Math.max(0, Math.min(1, ((x - a.x) * dx + (z - a.z) * dz) / (dx * dx + dz * dz || 1)));
  return Math.hypot(x - a.x - t * dx, z - a.z - t * dz);
}
