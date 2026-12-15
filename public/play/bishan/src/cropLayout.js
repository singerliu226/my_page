// 菜畦在院西，避开大门、檐廊和去溪边的路牌。单位为米。
export const GARDEN_BEDS = Object.freeze([
  { id: 'garden-1', x: -3.70, z: 0.125, w: 1.44, d: 1.10 },
  { id: 'garden-2', x: -1.40, z: 0.125, w: 1.44, d: 1.10 },
  { id: 'garden-3', x: -3.70, z: 2.375, w: 1.44, d: 1.10 },
  { id: 'garden-4', x: -1.40, z: 2.375, w: 1.44, d: 1.10 },
  // 沿院西向屋后延伸；畦间留走道，避开绕屋步道和去山路的坡口。
  { id: 'garden-5', x: -3.70, z: 4.625, w: 1.44, d: 1.10, needsTilling: true },
  { id: 'garden-6', x: -1.40, z: 4.625, w: 1.44, d: 1.10, needsTilling: true },
  { id: 'garden-7', x: -3.70, z: 6.875, w: 1.44, d: 1.10, needsTilling: true },
  { id: 'garden-8', x: -1.40, z: 6.875, w: 1.44, d: 1.10, needsTilling: true },
].map(Object.freeze));

export const REAR_GARDEN_BEDS = Object.freeze(GARDEN_BEDS.filter(bed => bed.needsTilling));
export function isGardenOpen(garden, id) {
  const bed = GARDEN_BEDS.find(bed => bed.id === id);
  return !!bed && (!bed.needsTilling || (Array.isArray(garden?.opened) && garden.opened.includes(id)));
}
export const activeGardenBeds = garden => GARDEN_BEDS.filter(bed => isGardenOpen(garden, bed.id));

export function gardenRect(bed) {
  return { x0: bed.x - bed.w / 2, z0: bed.z - bed.d / 2, x1: bed.x + bed.w / 2, z1: bed.z + bed.d / 2 };
}
