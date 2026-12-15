// 只试卧房与储物间之间的一米隔段。房间边界和屋面的梁柱不由填件决定。
export const ROOM_BAY = Object.freeze({
  id: 'v_6_5', x: 6, z: 5.5, width: 1,
  probes: Object.freeze([Object.freeze({x:5.625,z:5.375}),Object.freeze({x:6.375,z:5.375})]),
});
export const BAY_MODES = Object.freeze({
  wall: Object.freeze({ label: '实墙', segment: 'wall', crosses: false }),
  window: Object.freeze({ label: '木窗', segment: 'window', crosses: false }),
  open: Object.freeze({ label: "隔板已拆", segment: 'opening', crosses: true }),
});

export const validBayMode = mode => typeof mode === 'string' && Object.hasOwn(BAY_MODES, mode);
export const bayMode = house => validBayMode(house?.roomBay) ? house.roomBay : 'wall';

export function eligibleBay(seg) {
  return !!seg && seg.id === ROOM_BAY.id && seg.axis === 'z' && seg.x0 === ROOM_BAY.x
    && seg.z0 === ROOM_BAY.z - .5 && seg.z1 === ROOM_BAY.z + .5
    && seg.kind === 'wall' && seg.sides.includes('bedroom') && seg.sides.includes('storage');
}

export function withBayMode(world, mode) {
  const house = { ...world.house };
  if (mode === 'wall') delete house.roomBay;
  else house.roomBay = mode;
  return { ...world, house };
}
