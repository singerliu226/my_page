import { CELL, findPath } from './world.js';

const validPoint = point => Number.isFinite(point?.x) && Number.isFinite(point?.z);

export function pathMeters(grid, cells) {
  let distance = 0;
  for (let i = 1; i < cells.length; i++) {
    const a = grid.center(...cells[i - 1]);
    const b = grid.center(...cells[i]);
    distance += Math.hypot(b.x - a.x, b.z - a.z);
  }
  return distance;
}

// 点偏到路肩时，只吸附到近处能实际走到的干地，不改变碰撞格。
export function roadTapGoal(grid, from, point, radius = .50) {
  if (!grid || !validPoint(from) || !validPoint(point) || !Number.isFinite(radius) || radius < 0) return null;
  if (!grid.walkable(...grid.cellOf(from.x, from.z))) return null;

  const [i, j] = grid.cellOf(point.x, point.z);
  function resolve(target, snapped) {
    const path = findPath(grid, from, target);
    return path.reached ? { target, path, snapped } : null;
  }
  // 点中了另一条走不到的路，不替玩家改点当前位置这侧。
  if (grid.walkable(i, j)) return resolve(grid.center(i, j), false);

  const reach = Math.min(radius, 1);
  const extent = Math.ceil(reach / CELL);
  const nearby = [];
  for (let dz = -extent; dz <= extent; dz++) {
    for (let dx = -extent; dx <= extent; dx++) {
      if (!grid.walkable(i + dx, j + dz)) continue;
      const target = grid.center(i + dx, j + dz);
      const distance = Math.hypot(target.x - point.x, target.z - point.z);
      if (distance <= reach) nearby.push({ target, distance });
    }
  }
  nearby.sort((a, b) => a.distance - b.distance);
  for (const { target } of nearby) {
    const choice = resolve(target, true);
    if (choice) return choice;
  }
  return null;
}

const SIDESTEP_ANGLES = [15, 30, 45, 60].map(degrees => degrees * Math.PI / 180);

// 每次最多挪出小半格来查落脚；斜跨格角时，两边也都要能走。
function canRoadStep(grid, position, dx, dz) {
  const limit = Math.max(1, Math.ceil(Math.hypot(dx, dz) / (CELL * .45)));
  let [i, j] = grid.cellOf(position.x, position.z);
  for (let k = 1; k <= limit; k++) {
    const [ni, nj] = grid.cellOf(position.x + dx * k / limit, position.z + dz * k / limit);
    if (!grid.walkable(ni, nj)) return false;
    if (i !== ni && j !== nj && (!grid.walkable(ni, j) || !grid.walkable(i, nj))) return false;
    i = ni;
    j = nj;
  }
  return true;
}

// 只在一步走不通时，尝试朝原方向稍微偏开；偏得越多，走得越短。
export function roadSteerStep(grid, position, dx, dz) {
  if (!grid || !validPoint(position) || !Number.isFinite(dx) || !Number.isFinite(dz)) return null;
  const distance = Math.hypot(dx, dz);
  if (!distance || distance > 2 * CELL || !grid.walkable(...grid.cellOf(position.x, position.z))) return null;
  function step(x, z) {
    return canRoadStep(grid, position, x, z) ? { x: position.x + x, z: position.z + z } : null;
  }
  const direct = step(dx, dz);
  if (direct) return direct;
  for (const angle of SIDESTEP_ANGLES) {
    const forward = Math.cos(angle), lateral = Math.sin(angle);
    for (const side of [1, -1]) {
      const choice = step(
        (dx * forward - side * dz * lateral) * forward,
        (dz * forward + side * dx * lateral) * forward,
      );
      if (choice) return choice;
    }
  }
  return null;
}
