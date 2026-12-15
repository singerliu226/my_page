import { CELL, buildYardGrid, findPath, zoneAt } from './world.js';
import { DOG_REST } from './dogLife.js';

export const DOG_REACH = .95;
export const DOG_SPEED = .86;
const DOG_BED = 'dogbed';
export const DEFAULT_DOG_SPOT = { site: DOG_REST.veranda, x: 8.125, z: -1.375, yaw: -Math.PI / 2 };
const PORCH_CANDIDATES = [[DEFAULT_DOG_SPOT.x, DEFAULT_DOG_SPOT.z], [1.125, -.625], [6.125, -.625]];
const outdoor = (world, x, z) => {
  const zone = zoneAt(world.house, x, z);
  return zone == null || zone === 'veranda';
};
const walkable = (grid, x, z) => grid.walkable(...grid.cellOf(x, z));

function clearSegment(grid, world, ax, az, bx, bz) {
  const n = Math.max(1, Math.ceil(Math.hypot(ax - bx, az - bz) / (CELL / 4)));
  for (let i = 0; i <= n; i++) {
    const q = i / n, x = ax + (bx - ax) * q, z = az + (bz - az) * q;
    if (!outdoor(world, x, z) || !walkable(grid, x, z)) return false;
  }
  return true;
}

export function canReachDog(world, humanGrid, dogGrid, from, dog) {
  return !!dogGrid && outdoor(world, from.x, from.z) && walkable(humanGrid, from.x, from.z)
    && Math.hypot(from.x - dog.x, from.z - dog.z) <= DOG_REACH
    && clearSegment(dogGrid, world, from.x, from.z, dog.x, dog.z);
}

export function dogHabitat(world, humanGrid = buildYardGrid(world)) {
  const bed = world.furniture.find(f => f.id === DOG_BED);
  const grid = buildYardGrid({ ...world, furniture: world.furniture.filter(f => f !== bed) });
  // 狗沿廊下和院子走，不穿堂屋抄近路，也不改变人的走路范围。
  for (const room of world.house.rooms) {
    const [x0, z0, x1, z1] = room.rect;
    grid.blockRect({ x0, z0, x1, z1 });
  }
  const acceptable = target => {
    if (!target || zoneAt(world.house, target.x, target.z) !== 'veranda') return false;
    const sx = Math.sin(target.yaw), sz = Math.cos(target.yaw);
    // 给蜷着的身体和头脚都找一块空地，再找得到旁边可摸的落脚点。
    if (![0, -.36, .36].every(along => [0, -.20, .20].every(across => {
      const x = target.x + sx * along + sz * across, z = target.z + sz * along - sx * across;
      return zoneAt(world.house, x, z) === 'veranda' && walkable(grid, x, z);
    }))) return false;
    const [ix, iz] = humanGrid.cellOf(target.x, target.z);
    for (let dx = -4; dx <= 4; dx++) for (let dz = -4; dz <= 4; dz++) {
      if (!humanGrid.walkable(ix + dx, iz + dz)) continue;
      if (canReachDog(world, humanGrid, grid, humanGrid.center(ix + dx, iz + dz), target)) return true;
    }
    return false;
  };
  const veranda = PORCH_CANDIDATES.map(([x,z]) => ({ ...DEFAULT_DOG_SPOT, x, z }))
    .find(p => acceptable(p) && (!bed || Math.hypot(p.x - bed.x, p.z - bed.z) > .95)) ?? null;
  const bedSpot = bed ? { site: DOG_REST.bed, x: bed.x, z: bed.z, yaw: -Math.PI / 2 - (bed.rot ?? 0) * Math.PI / 180 } : null;
  const bedSite = acceptable(bedSpot) ? bedSpot : null;
  return { grid, sites: { [DOG_REST.veranda]: veranda, [DOG_REST.bed]: bedSite }, bed };
}

export function routeForDog(grid, world, from, to) {
  if (!to || !walkable(grid, from.x, from.z) || !walkable(grid, to.x, to.z)) return null;
  if (Math.hypot(to.x - from.x, to.z - from.z) < .001) return [];
  const result = findPath(grid, from, to);
  if (!result.reached) return null;
  const points = [...result.cells.slice(1).map(cell => grid.center(...cell)), to];
  const route = [];
  let past = from;
  for (const next of points) {
    if (!clearSegment(grid, world, past.x, past.z, next.x, next.z)) return null;
    if (Math.hypot(past.x - next.x, past.z - next.z) >= .001) route.push(next);
    past = next;
  }
  return route;
}
