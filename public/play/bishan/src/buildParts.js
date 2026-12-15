import { ROOM_BAY } from './roomBay.js';

export const HIGH_LATTICE = Object.freeze({
  id:'h_1_4', x:1.5, z:4, width:1, label:'堂屋与厨房',
  title:'堂屋与厨房之间', kind:'high-lattice',
});
export const PART_SLOTS = Object.freeze([
  Object.freeze({ ...ROOM_BAY, label:'卧房隔墙', title:"卧房和工作角之间" }), HIGH_LATTICE,
]);

export function eligibleLattice(seg) {
  return seg?.id === HIGH_LATTICE.id && seg.axis === 'x' && seg.x0 === 1 && seg.x1 === 2 && seg.z0 === 4
    && seg.kind === 'wall' && seg.sides.includes('kitchen') && seg.sides.includes('hall');
}

export const latticeMode = house => house?.wallFittings?.[HIGH_LATTICE.id] === HIGH_LATTICE.kind ? HIGH_LATTICE.kind : 'wall';

export function withLatticeMode(world, mode) {
  const house = { ...world.house };
  const slots = { ...house.wallFittings };
  if (mode === HIGH_LATTICE.kind) slots[HIGH_LATTICE.id] = mode;
  else delete slots[HIGH_LATTICE.id];
  if (Object.keys(slots).length) house.wallFittings = slots;
  else delete house.wallFittings;
  return { ...world, house };
}
