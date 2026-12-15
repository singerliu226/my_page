import { gardenFences } from './backroadData.js';
import { deriveRuralHouseSpec } from './ruralHouse.js';
import { savedShortPassage, planShortPassage } from './shortPassage.js';
import { ruralHouseholdSites } from './ruralHouseholdSites.js';
import { COOP_SPEC } from './ruralCoop.js';
import { NEST } from './poultryLife.js';
import { GARDEN_BEDS, gardenRect, activeGardenBeds } from './cropLayout.js';
import { TOOL_RACK } from './gardenTools.js';
import { HOME_ROADS, homeRoadRect, projectHomeRoad } from './homeRoads.js';
import { MARKET_FOOTPRINTS } from './marketScene.js';
import { ROOM_BAY, BAY_MODES, bayMode, eligibleBay, validBayMode, withBayMode } from './roomBay.js';
import { HIGH_LATTICE, eligibleLattice, latticeMode, withLatticeMode } from './buildParts.js';
import { latticeWindowSpec } from './latticeWindow.js';
// 世界数据（v3 扩房版）：房屋、房间、内墙、门集合、窗、檐廊、家具、篱笆、操作点。
// 渲染、碰撞、门洞、可行走格、寻路、撤销全部从这一份数据推出来。
// 坐标：1 单位 = 1 米；+x 向东，+z 向南，+y 向上（右手系，俯视时 x 朝右、z 朝下）。
// 所以 z < 0 是北边：檐廊 [0,-1.8,9,0] 在主屋北侧，大门开在北墙。可行走格 0.25 m。

export const CELL = 0.25;
export const WALL_T = 0.15;
export const WALL_H = 2.6;
export const DOOR_H = 2.1;
export const EAVE_OUT = 0.6;
export const HOUSE_VERSION = 2;
export const FRIDGE_ID = 'fridge';

// L 形主屋：9 × 8 外框减掉东北角 3 × 2 = 66 ㎡；北侧（z<0）再加 1.8 m 深檐廊。全部是本轮试值。
export const HOUSE_SPEC = {
  version: HOUSE_VERSION,
  footprint: [0, 0, 9, 8],
  notch: [6, 0, 9, 2],
  rooms: [
    { id: 'hall', name: '堂屋·吃饭区', kind: 'living', rect: [0, 0, 6, 4] },
    { id: 'kitchen', name: '厨房', kind: 'kitchen', rect: [0, 4, 4, 8] },
    { id: 'bedroom', name: '睡眠处', kind: 'sleep', rect: [4, 4, 6, 8] },
    { id: 'storage', name: '储物·工作角', kind: 'store', rect: [6, 2, 9, 8] },
  ],
  // 檐廊：屋外北侧（z 从 -1.8 到 0）可走，深 1.8 m
  veranda: { rect: [0, -1.8, 9, 0], depth: 1.8 },
  // 门：占一段墙（名义 1 m，净宽见 DOOR）。hinge 'a' = 墙段起点端，'b' = 终点端；
  // swing -1 = 门扇开向墙段法线反侧，+1 = 开向法线一侧。门扇常开、不可关（本轮不做关门）。
  doors: [
    { id: 'd_front', wallId: 'h_2_0', kind: 'front', hinge: 'a', swing: -1 },
    { id: 'd_kitchen', wallId: 'h_3_4', kind: 'inner', hinge: 'a', swing: -1 },
    { id: 'd_bedroom', wallId: 'h_5_4', kind: 'inner', hinge: 'b', swing: 1 },
    { id: 'd_store', wallId: 'v_6_3', kind: 'inner', hinge: 'b', swing: 1 },
  ],
  // 窗：不通行，带窗台与窗框。后缀 = 窗在房间的哪一面（n 北 / s 南 / w 西 / e 东）
  windows: [
    { id: 'w_hall_n', wallId: 'h_1_0' },
    { id: 'w_kitchen_w', wallId: 'v_0_6' },
    { id: 'w_bed_s', wallId: 'h_4_8' },
    { id: 'w_store_e', wallId: 'v_9_5' },
  ],
};

// 门的实际尺寸：门框柱放在净洞外，门框之间就是净宽；门扇绕铰链转 90° 贴墙。
export const DOOR = { frameW: 0.075, clearW: 1.0, threshold: 0.03, leafT: 0.04 };

// 房间里的固定参考点（院口、各房间中心附近）
export const HOUSE_POINTS = {
  gate: { x: 2.5, z: -4.6, name: '院口' },
  veranda: { x: 2.5, z: -0.9, name: '檐廊' },
  hall: { x: 3.0, z: 2.2, name: '堂屋' },
  kitchen: { x: 2.0, z: 5.6, name: '厨房' },
  storage: { x: 7.4, z: 5.0, name: "工作角" },
};
// 操作点挂在家具上（家具局部坐标，随移动/旋转更新）；点本身必须可走
export const OP_POINTS = {
  stoveFront: { furniture: 'stove', name: '灶前' },
  fridgeFront: { furniture: FRIDGE_ID, name: '冰箱前' },
  sinkFront: { furniture: 'sink', name: '水槽前' },
  bedSide: { furniture: 'bed', name: '床边' },
  benchFront: { furniture: 'workbench', name: "修理台前" },
};
// 必须互相连通的点对（堵住任何一对就算"过不去"）
export const CONNECT_PAIRS = [
  ['gate', 'veranda'], ['veranda', 'hall'], ['hall', 'kitchen'], ['hall', 'storage'],
  ['kitchen', 'stoveFront'], ['kitchen', 'sinkFront'], ['hall', 'bedSide'], ['storage', 'benchFront'],
];

const FURN = {
  // op：操作点在家具局部坐标里的位置（rot=0 时 +x 东、+z 南），见 opPoint()
  stove: { id: 'stove', kind: 'stove', name: '灶台', x: 1.0, z: 7.4, rot: 0, w: 1.2, d: 0.7, h: 0.9, movable: false, room: 'kitchen', op: { x: 0, z: -0.8 } },
  counter: { id: 'counter', kind: 'counter', name: '操作台', x: 2.6, z: 7.5, rot: 0, w: 1.4, d: 0.7, h: 0.9, movable: true, room: 'kitchen' },
  sink: { id: 'sink', kind: 'sink', name: '水槽', x: 0.6, z: 5.2, rot: 0, w: 0.7, d: 0.55, h: 0.9, movable: true, room: 'kitchen', op: { x: 0.8, z: 0 } },
  bowlrack: { id: 'bowlrack', kind: 'bowlrack', name: '碗架', x: 3.75, z: 5.5, rot: 90, w: 0.8, d: 0.28, h: 1.35, movable: true, room: 'kitchen' },
  ricejar: { id: 'ricejar', kind: 'ricejar', name: '米缸', x: 3.6, z: 6.4, rot: 0, w: 0.55, d: 0.55, h: 0.75, movable: true, room: 'kitchen' },
  fridge: { id: FRIDGE_ID, kind: 'fridge', name: '冰箱', x: 3.62, z: 7.57, rot: 0, w: .56, d: .54, h: 1.39, movable: false, room: 'kitchen', op: { x: 0, z: -.68 } },
  table: { id: 'table', kind: 'table', name: '饭桌', x: 4.5, z: 1.7, rot: 0, w: 1.5, d: 0.95, h: 0.75, movable: true, room: 'hall' },
  stool_a: { id: 'stool_a', kind: 'stool', name: '矮凳', x: 3.3, z: 1.7, rot: 0, w: 0.36, d: 0.36, h: 0.45, movable: true, room: 'hall' },
  stool_b: { id: 'stool_b', kind: 'stool', name: '矮凳', x: 4.5, z: 2.7, rot: 0, w: 0.36, d: 0.36, h: 0.45, movable: true, room: 'hall' },
  stool_c: { id: 'stool_c', kind: 'stool', name: '矮凳', x: 4.5, z: 0.7, rot: 0, w: 0.36, d: 0.36, h: 0.45, movable: true, room: 'hall' },
  bed: { id: 'bed', kind: 'bed', name: '床', x: 5.2, z: 6.9, rot: 0, w: 1.2, d: 1.9, h: 0.5, movable: true, room: 'bedroom', op: { x: -0.85, z: -0.4 } },
  bedsidetable: { id: 'bedsidetable', kind: 'sidetable', name: '床边小桌', x: 4.35, z: 7.55, rot: 0, w: 0.45, d: 0.4, h: 0.55, movable: true, room: 'bedroom' },
  workbench: { id: 'workbench', kind: 'workbench', name: '工作台', x: 7.7, z: 7.4, rot: 0, w: 1.3, d: 0.6, h: 0.9, movable: true, room: 'storage', op: { x: 0, z: -0.75 } },
  chest: { id: 'chest', kind: 'chest', name: '木箱', x: 8.3, z: 4.4, rot: 0, w: 0.9, d: 0.5, h: 0.55, movable: true, room: 'storage' },
  baskets: { id: 'baskets', kind: 'baskets', name: '篮筐', x: 6.7, z: 3.0, rot: 0, w: 0.6, d: 0.5, h: 0.42, movable: true, room: 'storage' },
  toolbox: { id: 'toolbox', kind: 'toolbox', name: '工具箱', x: 6.4, z: 7.6, rot: 0, w: 0.4, d: 0.28, h: 0.2, movable: true, room: 'storage' },
  lamp: { id: 'lamp', kind: 'lamp', name: '灯', x: 0.7, z: 1.0, rot: 0, w: 0.3, d: 0.3, h: 1.6, movable: true, room: 'hall' },
  // 檐廊上的东西：小桌、矮凳、风扇、睡狗占位
  vtable: { id: 'vtable', kind: 'table', name: '檐下小桌', x: 4.4, z: -0.9, rot: 0, w: 0.9, d: 0.9, h: 0.72, movable: true, room: 'veranda' },
  vstool: { id: 'vstool', kind: 'stool', name: '檐下矮凳', x: 3.4, z: -1.0, rot: 0, w: 0.36, d: 0.36, h: 0.45, movable: true, room: 'veranda' },
  fan: { id: 'fan', kind: 'fan', name: '电风扇', x: 5.6, z: -1.3, rot: 0, w: 0.4, d: 0.4, h: 1.1, movable: true, room: 'veranda' },
  dogbed: { id: 'dogbed', kind: 'dogbed', name: '狗的窝', x: 7.2, z: -1.0, rot: 0, w: 0.9, d: 0.6, h: 0.16, movable: true, room: 'veranda' },
};

export function defaultYardWorld() {
  return {
    version: HOUSE_VERSION,
    house: clone(HOUSE_SPEC),
    doors: HOUSE_SPEC.doors.map((d) => ({ ...d })),
    furniture: Object.values(FURN).map((f) => ({ ...f })),
    // 篱笆：线段 [x0,z0,x1,z1]；南侧留出院口
    fences: [[-5, -5, 1.5, -5], [3.5, -5, 11, -5], [-5, -5, -5, 10], [11, -5, 11, 10]],
    sign: { id: 'sign_stream', name: '路牌·溪边', x: -4.4, z: -2.4, to: 'stream' },
    spawn: { x: 2.5, z: -3.4 },
    catSpot: { x: 1.6, z: 3.0 },
    bounds: { x0: -7, z0: -8, x1: 13, z1: 12 },
  };
}

function clone(o) { return JSON.parse(JSON.stringify(o)); }

// 地点 B「溪边」：只有地面、水面和返回路牌
export const STREAM = {
  bounds: { x0: -6, z0: -6, x1: 6, z1: 6 },
  water: { x0: 1.5, z0: -6, x1: 6, z1: 6 },
  sign: { id: 'sign_home', name: '路牌·回小屋', x: -4, z: -3.5, to: 'yard' },
  spawn: { x: -3, z: -2 },
};

export const MARKET = {
  bounds: { x0: -6, z0: -6, x1: 6, z1: 6 },
  spawn: { x: -3, z: -2 },
  spot: { id: 'market-stall', x: .625, z: -.875, reach: .9 },
  sign: { id: 'sign_market_home', x: -3.8, z: -3.6 },
  blocks: MARKET_FOOTPRINTS,
};

// ---------- 房间、区域 ----------
export function roomAt(house, x, z) {
  for (const r of house.rooms) {
    const [x0, z0, x1, z1] = r.rect;
    if (x >= x0 && x < x1 && z >= z0 && z < z1) return r.id;
  }
  return null;
}
export function inVeranda(house, x, z) {
  const v = house.veranda?.rect;
  if (!v) return false;
  return x >= v[0] && x < v[2] && z >= v[1] && z < v[3];
}
/** 区域：房间 id / 'veranda' / null（屋外） */
export function zoneAt(house, x, z) {
  return roomAt(house, x, z) || (inVeranda(house, x, z) ? 'veranda' : null);
}
export function pointInHouse(house, x, z) { return !!roomAt(house, x, z); }
export function houseCellSet(house) {
  const set = new Set();
  for (const r of house.rooms) {
    const [x0, z0, x1, z1] = r.rect;
    for (let x = x0; x < x1; x++) for (let z = z0; z < z1; z++) set.add(`${x},${z}`);
  }
  if (house.veranda) {
    const [x0, z0, x1, z1] = house.veranda.rect;
    for (let x = x0; x < x1; x++) for (let z = z0; z < z1; z++) set.add(`v${x},${z}`);
  }
  return set;
}

// ---------- 墙：从房间边界显式生成，内墙不会被并集消掉 ----------
/**
 * 每段 1 m。sides 记两侧区域（房间 id / 'veranda' / null）。
 * kind: 'wall' | 'door' | 'window'；门口与窗按 house.doors / house.windows 覆盖。
 */
export function wallSegments(house) {
  const map = new Map();
  const add = (id, axis, x0, z0, x1, z1, nx, nz) => {
    if (map.has(id)) return;
    const cx = (x0 + x1) / 2 + nx * 0.3, cz = (z0 + z1) / 2 + nz * 0.3;
    const bx = (x0 + x1) / 2 - nx * 0.3, bz = (z0 + z1) / 2 - nz * 0.3;
    const a = zoneAt(house, cx, cz);
    const b = zoneAt(house, bx, bz);
    if (a === b) return;                       // 同一区域之间不生成墙
    if (!a && !b) return;                      // 完全在屋外
    map.set(id, { id, axis, x0, z0, x1, z1, nx, nz, sides: [a, b], kind: 'wall' });
  };
  for (const r of house.rooms) {
    const [x0, z0, x1, z1] = r.rect;
    for (let x = x0; x < x1; x++) {
      add(`h_${x}_${z0}`, 'x', x, z0, x + 1, z0, 0, -1);
      add(`h_${x}_${z1}`, 'x', x, z1, x + 1, z1, 0, 1);
    }
    for (let z = z0; z < z1; z++) {
      add(`v_${x0}_${z}`, 'z', x0, z, x0, z + 1, -1, 0);
      add(`v_${x1}_${z}`, 'z', x1, z, x1, z + 1, 1, 0);
    }
  }
  const segs = [...map.values()];
  for (const d of house.doors || []) {
    const s = segs.find((x) => x.id === d.wallId);
    if (s) { s.kind = 'door'; s.doorId = d.id; }
  }
  for (const w of house.windows || []) {
    const s = segs.find((x) => x.id === w.wallId);
    if (s) { s.kind = 'window'; s.windowId = w.id; }
  }
  const bay = segs.find(eligibleBay);
  if (bay) {
    bay.bayMode = bayMode(house);
    bay.kind = BAY_MODES[bay.bayMode].segment;
  }
  const lattice = segs.find(eligibleLattice);
  if (lattice) {
    lattice.latticeMode = latticeMode(house);
    if (lattice.latticeMode === HIGH_LATTICE.kind) lattice.kind = 'window';
  }
  segs.sort((a, b) => a.id.localeCompare(b.id));
  return segs;
}

export function wallVertices(segs) {
  const map = new Map();
  for (const s of segs) for (const [x, z] of [[s.x0, s.z0], [s.x1, s.z1]]) map.set(`${x},${z}`, { x, z });
  return [...map.values()];
}

export function footprint(f, x = f.x, z = f.z, rot = f.rot) {
  const swap = Math.round(rot / 90) % 2 !== 0;
  const w = swap ? f.d : f.w;
  const d = swap ? f.w : f.d;
  return { x0: x - w / 2, z0: z - d / 2, x1: x + w / 2, z1: z + d / 2 };
}

const rectsOverlap = (a, b) => a.x0 < b.x1 && a.x1 > b.x0 && a.z0 < b.z1 && a.z1 > b.z0;

export function segRect(s, pad = WALL_T / 2) {
  return s.axis === 'x'
    ? { x0: s.x0, z0: s.z0 - pad, x1: s.x1, z1: s.z0 + pad }
    : { x0: s.x0 - pad, z0: s.z0, x1: s.x0 + pad, z1: s.z1 };
}

// ---------- 门的几何（渲染与可行走格共用这一份） ----------
/**
 * 一扇门在墙段 seg 上的实际部件：两根门框柱（在净洞外）、门扇（绕铰链转 90° 贴墙）。
 * 返回 { clearW, clearH, center, posts:[rect,rect], leaf:{rect, hinge, dir}, threshold }
 */
export function doorParts(seg, door = {}) {
  const along = seg.axis === 'x';
  const cx = (seg.x0 + seg.x1) / 2, cz = (seg.z0 + seg.z1) / 2;
  const half = DOOR.clearW / 2;
  const fw = DOOR.frameW;
  const t = WALL_T / 2 + 0.03;          // 门框柱比墙略厚
  const posts = [-1, 1].map((sg) => {
    const c = half + fw / 2;   // 门框柱内侧正好是净洞边界：柱子在净洞外
    return along
      ? { x0: cx + sg * c - fw / 2, x1: cx + sg * c + fw / 2, z0: cz - t, z1: cz + t }
      : { x0: cx - t, x1: cx + t, z0: cz + sg * c - fw / 2, z1: cz + sg * c + fw / 2 };
  });
  const hs = door.hinge === 'b' ? 1 : -1;            // 铰链在哪一端
  const sw = door.swing === 1 ? 1 : -1;              // 开向法线哪一侧
  const nx = seg.nx * sw, nz = seg.nz * sw;
  const hinge = along ? { x: cx + hs * half, z: cz } : { x: cx, z: cz + hs * half };
  const L = DOOR.clearW, lt = DOOR.leafT;
  // 门扇开 90°：从铰链沿 (nx,nz) 方向伸出 L，紧贴门框内侧
  const inset = -hs * (lt / 2 + 0.005);
  const leaf = along
    ? { x0: hinge.x + inset - lt / 2, x1: hinge.x + inset + lt / 2, z0: Math.min(cz, cz + nz * L), z1: Math.max(cz, cz + nz * L) }
    : { x0: Math.min(cx, cx + nx * L), x1: Math.max(cx, cx + nx * L), z0: hinge.z + inset - lt / 2, z1: hinge.z + inset + lt / 2 };
  return {
    along, center: { x: cx, z: cz }, clearW: DOOR.clearW, clearH: +(DOOR_H - DOOR.threshold).toFixed(3),
    posts, leaf: { rect: leaf, hinge, dir: { x: nx, z: nz }, hingeSide: hs }, threshold: DOOR.threshold,
  };
}

/**
 * 一扇门在可行走格里实际能通行的连续宽度（沿墙线中心线按 0.05 m 采样）。
 * 网格是 0.25 m 的，所以这个值可能略小于几何净宽；标尺用这个实测值，不用名义墙段长度。
 */
export function doorWalkableW(grid, seg, door = {}) {
  const P = doorParts(seg, door);
  const half = P.clearW / 2 + 0.25;
  let usable = 0, best = 0, run = 0;
  for (let t = -half; t <= half + 1e-6; t += 0.05) {
    const x = P.along ? P.center.x + t : P.center.x;
    const z = P.along ? P.center.z : P.center.z + t;
    if (grid.walkable(...grid.cellOf(x, z))) { run += 0.05; if (run > best) best = run; }
    else run = 0;
  }
  usable = best;
  return +usable.toFixed(2);
}

/** 家具操作点：家具局部坐标 op 按 rot 旋转后加到家具位置上 */
export function opPoint(f) {
  if (!f?.op) return null;
  const r = (Math.round(f.rot / 90) % 4 + 4) % 4;
  let { x, z } = f.op;
  for (let k = 0; k < r; k++) [x, z] = [-z, x];
  return { x: +(f.x + x).toFixed(3), z: +(f.z + z).toFixed(3) };
}

/** 当前布局下全部操作点：固定参考点 + 由家具推出的操作点 */
export function operationPoints(world) {
  const pts = {};
  for (const [k, v] of Object.entries(HOUSE_POINTS)) pts[k] = { ...v, kind: 'ref' };
  for (const [k, v] of Object.entries(OP_POINTS)) {
    const f = world.furniture.find((o) => o.id === v.furniture);
    const p = opPoint(f);
    if (p) pts[k] = { ...p, name: v.name, kind: 'op', furniture: v.furniture };
  }
  return pts;
}

// ---------- 可行走格 ----------
export class Grid {
  constructor(bounds) {
    this.b = bounds;
    this.w = Math.round((bounds.x1 - bounds.x0) / CELL);
    this.h = Math.round((bounds.z1 - bounds.z0) / CELL);
    this.block = new Uint8Array(this.w * this.h);
  }
  cellOf(x, z) { return [Math.floor((x - this.b.x0) / CELL), Math.floor((z - this.b.z0) / CELL)]; }
  center(i, j) { return { x: this.b.x0 + (i + 0.5) * CELL, z: this.b.z0 + (j + 0.5) * CELL }; }
  inside(i, j) { return i >= 0 && j >= 0 && i < this.w && j < this.h; }
  walkable(i, j) { return this.inside(i, j) && !this.block[j * this.w + i]; }
  blockRect(r) {
    const [i0, j0] = this.cellOf(r.x0, r.z0);
    const [i1, j1] = this.cellOf(r.x1, r.z1);
    for (let j = Math.max(0, j0); j <= Math.min(this.h - 1, j1); j++) {
      for (let i = Math.max(0, i0); i <= Math.min(this.w - 1, i1); i++) {
        const c = this.center(i, j);
        if (c.x > r.x0 && c.x < r.x1 && c.z > r.z0 && c.z < r.z1) this.block[j * this.w + i] = 1;
      }
    }
  }
  blockedCount() { let n = 0; for (const v of this.block) n += v; return n; }
  hash() {
    let h = 2166136261;
    for (let k = 0; k < this.block.length; k++) h = Math.imul(h ^ (this.block[k] + k * 31), 16777619) >>> 0;
    return h.toString(16);
  }
  nearestWalkable(i, j, maxR = 12) {
    if (this.walkable(i, j)) return [i, j];
    for (let r = 1; r <= maxR; r++) {
      let best = null, bd = Infinity;
      for (let dj = -r; dj <= r; dj++) for (let di = -r; di <= r; di++) {
        if (Math.max(Math.abs(di), Math.abs(dj)) !== r) continue;
        if (this.walkable(i + di, j + dj)) {
          const d = di * di + dj * dj;
          if (d < bd) { bd = d; best = [i + di, j + dj]; }
        }
      }
      if (best) return best;
    }
    return null;
  }
}

const CLEAR = 0.1;
const PILLAR = 0.12;
const padRect = (r, p) => ({ x0: r.x0 - p, z0: r.z0 - p, x1: r.x1 + p, z1: r.z1 + p });

export function householdSites(world) {
  const reserved = world.furniture.map(f=>footprint(f));
  for (const p of eavePillars(world.house)) reserved.push({x0:p.x-.24,x1:p.x+.24,z0:p.z-.24,z1:p.z+.24});
  for (const [x0,z0,x1,z1] of gardenFences(world.fences))
    reserved.push({x0:Math.min(x0,x1)-.15,x1:Math.max(x0,x1)+.15,z0:Math.min(z0,z1)-.15,z1:Math.max(z0,z1)+.15});
  for (const bed of GARDEN_BEDS) reserved.push(gardenRect(bed));
  reserved.push(TOOL_RACK.rect);
  const segments = wallSegments(world.house);
  for (const door of world.doors || []) {
    const seg = segments.find(s=>s.id===door.wallId);
    if (seg) reserved.push(segRect(seg,.93), doorParts(seg,door).leaf.rect);
  }
  return ruralHouseholdSites(world,reserved);
}

/** 从世界数据生成可行走格（院子与屋内在同一张图上） */
export function buildYardGrid(world, opts = {}) {
  const grid = new Grid(world.bounds);
  const segs = wallSegments(world.house);
  const doors = opts.doors || world.doors || [];
  const openSet = new Set(doors.map((d) => d.wallId));
  if (opts.moveDoor) openSet.delete(opts.moveDoor.from), openSet.add(opts.moveDoor.to);
  const doorBySeg = new Map();
  for (const d of doors) doorBySeg.set(d.wallId, d);
  if (opts.moveDoor) {
    const d = doors.find((x) => x.wallId === opts.moveDoor.from);
    doorBySeg.delete(opts.moveDoor.from);
    doorBySeg.set(opts.moveDoor.to, d || {});
  }
  for (const s of segs) {
    const door = doorBySeg.get(s.id);
    if (door) {
      // 门洞：墙段本身不封；门框柱与常开的门扇按实际尺寸挡住
      const parts = doorParts(s, door);
      // 门框柱只在垂直墙线方向留检测余量，沿墙线方向按实际尺寸，不再把净宽挤窄
      for (const r of parts.posts) grid.blockRect(s.axis === 'x'
        ? { x0: r.x0, x1: r.x1, z0: r.z0 - 0.08, z1: r.z1 + 0.08 }
        : { x0: r.x0 - 0.08, x1: r.x1 + 0.08, z0: r.z0, z1: r.z1 });
      grid.blockRect(padRect(parts.leaf.rect, 0.03));
      continue;
    }
    if (s.kind !== 'opening' || opts.sealRoomBay) grid.blockRect(segRect(s, 0.2));
  }
  for (const p of eavePillars(world.house)) {
    grid.blockRect({ x0: p.x - PILLAR - 0.1, z0: p.z - PILLAR - 0.1, x1: p.x + PILLAR + 0.1, z1: p.z + PILLAR + 0.1 });
  }
  for (const f of world.furniture) {
    const ov = opts.override?.id === f.id ? opts.override : null;
    const r = footprint(f, ov ? ov.x : f.x, ov ? ov.z : f.z, ov ? ov.rot : f.rot);
    grid.blockRect({ x0: r.x0 - CLEAR, z0: r.z0 - CLEAR, x1: r.x1 + CLEAR, z1: r.z1 + CLEAR });
  }
  // 布置校验预留全部畦位；游玩时只拦已翻过的土，草地仍能走。
  for (const bed of opts.garden === undefined ? GARDEN_BEDS : activeGardenBeds(opts.garden)) grid.blockRect(gardenRect(bed));
  grid.blockRect(TOOL_RACK.rect);
  // 人、车和猫绕鸡舍走；鸡仍可穿过矮门到草窝。已有家具占的格不会因此被打开。
  grid.coopAnimalCells=new Set();
  grid.coopBlockedCells=new Set();
  const coop=COOP_SPEC.bounds, pad=.065;
  const [ci0,cj0]=grid.cellOf(NEST.x+coop.x0-pad,NEST.z+coop.z0-pad);
  const [ci1,cj1]=grid.cellOf(NEST.x+coop.x1+pad,NEST.z+coop.z1+pad);
  for(let j=cj0;j<=cj1;j++)for(let i=ci0;i<=ci1;i++) {
    const p=grid.center(i,j),x=p.x-NEST.x,z=p.z-NEST.z;
    if(x<=coop.x0-pad||x>=coop.x1+pad||z<=coop.z0-pad||z>=coop.z1+pad||!grid.walkable(i,j))continue;
    grid.coopBlockedCells.add(j*grid.w+i);
    if(!COOP_SPEC.solids.some(r=>x>r.x0-pad&&x<r.x1+pad&&z>r.z0-pad&&z<r.z1+pad))
      grid.coopAnimalCells.add(j*grid.w+i);
  }
  grid.blockRect({x0:NEST.x+coop.x0-pad,x1:NEST.x+coop.x1+pad,z0:NEST.z+coop.z0-pad,z1:NEST.z+coop.z1+pad});
  if (!opts.skipHousehold) {
    for (const prop of householdSites(world)) grid.blockRect(padRect(prop.rect, CLEAR));
  }
  if (savedShortPassage(world.shortPassage)) {
    for (const solid of shortPassagePlan().solids) grid.blockRect(padRect(solid, solid.kind==='leaf' ? .03 : .07));
  }
  for (const [x0, z0, x1, z1] of gardenFences(world.fences)) {
    grid.blockRect({ x0: Math.min(x0, x1) - 0.15, z0: Math.min(z0, z1) - 0.15, x1: Math.max(x0, x1) + 0.15, z1: Math.max(z0, z1) + 0.15 });
  }
  for(const road of Object.values(HOME_ROADS))grid.blockRect(homeRoadRect(road));
  const g = world.sign;
  if (g) grid.blockRect({ x0: g.x - 0.2, z0: g.z - 0.2, x1: g.x + 0.2, z1: g.z + 0.2 });
  return grid;
}

export function buildStreamGrid() {
  const grid = new Grid(STREAM.bounds);
  grid.blockRect(STREAM.water);
  const s = STREAM.sign;
  grid.blockRect({ x0: s.x - 0.2, z0: s.z - 0.2, x1: s.x + 0.2, z1: s.z + 0.2 });
  return grid;
}

export function buildMarketGrid({shop=false}={}) {
  const grid = new Grid(MARKET.bounds);
  for (const block of MARKET.blocks) grid.blockRect(block);
  if(shop)grid.blockRect({x0:-2.04,x1:1.34,z0:3.73,z1:6.05});
  const { x, z } = MARKET.sign;
  grid.blockRect({ x0: x - .2, z0: z - .2, x1: x + .2, z1: z + .2 });
  return grid;
}

export function eavePillars(house) {
  const out = [];
  const segs = wallSegments(house);
  const vw = house.veranda?.rect;
  if (vw) {
    // 与实际屋面共用柱规格。旧档也按既有檐廊范围派生，保留原房间/门/家具，不清档。
    for (const p of deriveRuralHouseSpec(house).supportPosts) out.push({ x: p.x, z: p.z, veranda: true, id: p.id, supportVersion: 1 });
  }
  // 屋角外凸的支柱
  const cells = houseCellSet(house);
  for (const v of wallVertices(segs)) {
    const around = [[v.x - 1, v.z - 1], [v.x, v.z - 1], [v.x - 1, v.z], [v.x, v.z]];
    const inside = around.filter(([x, z]) => cells.has(`${x},${z}`));
    if (inside.length !== 1) continue;
    const [cx, cz] = inside[0];
    out.push({ x: v.x + (cx < v.x ? 1 : -1) * 0.12, z: v.z + (cz < v.z ? 1 : -1) * 0.12, corner: true });
  }
  return out;
}

/** 门洞覆盖的格子（测试与调试用） */
export function doorCells(grid, segId) {
  const [, a, b] = segId.split('_');
  const out = [];
  if (segId[0] === 'v') {
    const x = Number(a), z = Number(b);
    for (let k = 0; k < 4; k++) for (const dx of [-CELL / 2, CELL / 2]) out.push(grid.cellOf(x + dx, z + CELL * (k + 0.5)));
  } else {
    const x = Number(a), z = Number(b);
    for (let k = 0; k < 4; k++) for (const dz of [-CELL / 2, CELL / 2]) out.push(grid.cellOf(x + CELL * (k + 0.5), z + dz));
  }
  return out;
}

// ---------- A* ----------
const DIRS = [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [1, -1], [-1, 1], [-1, -1]];

export function findPath(grid, from, goal) {
  let [si, sj] = grid.cellOf(from.x, from.z);
  const start = grid.nearestWalkable(si, sj);
  if (!start) return { cells: [], reached: false };
  [si, sj] = start;
  const radius = goal.radius || 0;
  let gx = goal.x, gz = goal.z;
  let goalCell = null;
  if (!radius) {
    const [gi, gj] = grid.cellOf(gx, gz);
    goalCell = grid.nearestWalkable(gi, gj);
    if (!goalCell) return { cells: [[si, sj]], reached: false };
    const c = grid.center(goalCell[0], goalCell[1]);
    gx = c.x; gz = c.z;
  }
  const W = grid.w;
  const isGoal = (i, j) => {
    if (goalCell) return i === goalCell[0] && j === goalCell[1];
    const c = grid.center(i, j);
    return Math.hypot(c.x - gx, c.z - gz) <= radius && (!goal.accept || goal.accept(c.x, c.z));
  };
  const hCost = (i, j) => {
    const c = grid.center(i, j);
    return Math.max(0, Math.hypot(c.x - gx, c.z - gz) - radius) / CELL;
  };
  const g = new Float32Array(W * grid.h).fill(Infinity);
  const parent = new Int32Array(W * grid.h).fill(-1);
  const closed = new Uint8Array(W * grid.h);
  const heap = [];
  const push = (f, k) => {
    heap.push([f, k]);
    let n = heap.length - 1;
    while (n > 0) {
      const p = (n - 1) >> 1;
      if (heap[p][0] <= heap[n][0]) break;
      [heap[p], heap[n]] = [heap[n], heap[p]];
      n = p;
    }
  };
  const pop = () => {
    const top = heap[0];
    const last = heap.pop();
    if (heap.length) {
      heap[0] = last;
      let n = 0;
      for (;;) {
        const l = 2 * n + 1, r = l + 1;
        let m = n;
        if (l < heap.length && heap[l][0] < heap[m][0]) m = l;
        if (r < heap.length && heap[r][0] < heap[m][0]) m = r;
        if (m === n) break;
        [heap[m], heap[n]] = [heap[n], heap[m]];
        n = m;
      }
    }
    return top;
  };
  const sk = sj * W + si;
  g[sk] = 0;
  push(hCost(si, sj), sk);
  let found = -1;
  let bestK = sk, bestH = hCost(si, sj);
  while (heap.length) {
    const [, k] = pop();
    if (closed[k]) continue;
    closed[k] = 1;
    const i = k % W, j = (k / W) | 0;
    if (isGoal(i, j)) { found = k; break; }
    const hk = hCost(i, j);
    if (hk < bestH) { bestH = hk; bestK = k; }
    for (const [di, dj] of DIRS) {
      const ni = i + di, nj = j + dj;
      if (!grid.walkable(ni, nj)) continue;
      if (di && dj && (!grid.walkable(i + di, j) || !grid.walkable(i, j + dj))) continue;
      const nk = nj * W + ni;
      if (closed[nk]) continue;
      const ng = g[k] + (di && dj ? Math.SQRT2 : 1);
      if (ng < g[nk]) {
        g[nk] = ng; parent[nk] = k;
        push(ng + hCost(ni, nj), nk);
      }
    }
  }
  const end = found >= 0 ? found : bestK;
  const cells = [];
  for (let k = end; k >= 0; k = parent[k]) cells.push([k % W, (k / W) | 0]);
  cells.reverse();
  return { cells, reached: found >= 0 };
}

export function connected(grid, a, b, strict = false) {
  // strict：点本身所在的格子必须可走（操作点不许被"挪到最近可走格"蒙混过关）
  const pick = (p) => (strict ? (grid.walkable(...grid.cellOf(p.x, p.z)) ? grid.cellOf(p.x, p.z) : null) : grid.nearestWalkable(...grid.cellOf(p.x, p.z), 2));
  const s = pick(a);
  const t = pick(b);
  if (!s || !t) return false;
  const W = grid.w;
  const seen = new Uint8Array(W * grid.h);
  const q = [s[1] * W + s[0]];
  seen[q[0]] = 1;
  const tk = t[1] * W + t[0];
  for (let h = 0; h < q.length; h++) {
    const k = q[h];
    if (k === tk) return true;
    const i = k % W, j = (k / W) | 0;
    for (const [di, dj] of DIRS.slice(0, 4)) {
      const ni = i + di, nj = j + dj;
      if (!grid.walkable(ni, nj)) continue;
      const nk = nj * W + ni;
      if (!seen[nk]) { seen[nk] = 1; q.push(nk); }
    }
  }
  return false;
}

/** 逐对检查必需的连通点，返回断掉的点对（空数组 = 都通）。操作点按 strict 检查 */
export function connectivity(grid, points, pairs = CONNECT_PAIRS) {
  const broken = [];
  const required = pairs === CONNECT_PAIRS && points.fridgeFront ? [...pairs,['kitchen','fridgeFront']] : pairs;
  for (const [a, b] of required) {
    const pa = points[a], pb = points[b];
    if (!pa || !pb) { broken.push([a, b]); continue; }
    if (!connected(grid, pa, pb, true)) broken.push([a, b]);
  }
  return broken;
}

function bayLaneClear(grid) {
  return [-1.5,-.5,.5,1.5].every(offset => grid.walkable(...grid.cellOf(ROOM_BAY.x+offset*CELL,ROOM_BAY.probes[0].z)));
}

export function previewRoomBay(world, mode, actors = []) {
  if (!validBayMode(mode)) return { ok:false, reason:"这面隔墙装不了这件东西。" };
  const segment = wallSegments(world.house).find(s => s.bayMode);
  if (!segment) return { ok:false, reason:"这段墙不能换隔板，看看两间屋子中间那一段。" };
  if (segment.bayMode === mode) return { ok:true, same:true, world };
  const next = withBayMode(world, mode);
  const grid = buildYardGrid(next), before = buildYardGrid(world);
  const walkableAt = (g,p) => g.walkable(...g.cellOf(p.x,p.z));
  if (actors.some(p => walkableAt(before,p) && !walkableAt(grid,p))) {
    return { ok:false, reason:"等洞口的人或动物走开再装。" };
  }
  if (BAY_MODES[mode].crosses && !bayLaneClear(grid)) {
    return { ok:false, reason:"先挪开两边的家具，给人留条路。" };
  }
  if (connectivity(buildYardGrid(next, { sealRoomBay:true }), operationPoints(next)).length) {
    return { ok:false, reason:"先把原来的门口和过道腾出来。" };
  }
  return { ok:true, world:next };
}

function blocksLattice(f, rect) {
  const aperture = latticeWindowSpec(HIGH_LATTICE.width, WALL_H, WALL_T);
  return f.h >= aperture.panes[0].bottom && rectsOverlap(rect, {
    x0: HIGH_LATTICE.x-aperture.clearWidth*.5, x1:HIGH_LATTICE.x+aperture.clearWidth*.5,
    z0: HIGH_LATTICE.z-.3, z1:HIGH_LATTICE.z+.3,
  });
}

export function previewLattice(world, mode) {
  if (mode !== 'wall' && mode !== HIGH_LATTICE.kind) return {ok:false,reason:"这段只能装实墙或高格木窗。"};
  const segment = wallSegments(world.house).find(s=>s.latticeMode);
  if (!segment) return {ok:false,reason:"这里已经有门窗，换一段墙吧。"};
  if (segment.latticeMode === mode) return {ok:true,same:true,world};
  const blocker = mode === HIGH_LATTICE.kind && world.furniture.find(f=>blocksLattice(f,footprint(f)));
  if (blocker) return {ok:false,reason:`${blocker.name}挡在窗前，先挪开再装。`};
  // 窗和原墙的下部占地相同，只换填件；门、屋面和可走格不参与改动。
  return {ok:true,world:withLatticeMode(world,mode)};
}
const pairNames = (broken, pts) => broken.map(([a, b]) => `${pts[a]?.name || a}↔${pts[b]?.name || b}`).join('、');

const insideRect = (a,b) => a.x0>=b.x0 && a.x1<=b.x1 && a.z0>=b.z0 && a.z1<=b.z1;
const rectangular = ([x0,z0,x1,z1]) => ({x0,z0,x1,z1});

// 给旧屋找空位，沿用原有门路检查，家具和人物保持原处。
export function installKitchenFridge(world, actors = []) {
  if (world.furniture.some(f => f.id === FRIDGE_ID)) return;
  const kitchen = world.house.rooms.find(r=>r.id==='kitchen');
  if (!kitchen) return;
  const [left, top, right, bottom] = kitchen.rect, origin = FURN.fridge;
  const alternatives = [[origin.x,origin.z,origin.rot]];
  for (let x = left + .42; x < right - .40; x += CELL) alternatives.push([x,top+.365,180],[x,bottom-.365,0]);
  for (let z = top + .50; z < bottom - .45; z += CELL) alternatives.push([left+.365,z,90],[right-.365,z,270]);
  const base = buildYardGrid(world);
  const baseSites = householdSites(world);
  for (const [x,z,rot] of alternatives) {
    const fridge = { ...origin, x, z, rot };
    const bounds = footprint(fridge);
    if (!insideRect(bounds,rectangular(kitchen.rect)) || baseSites.some(p=>rectsOverlap(bounds,p.rect))) continue;
    const next = { ...world, furniture:[...world.furniture,fridge] };
    if (checkPlacement(next,FRIDGE_ID,x,z,rot)) continue;
    const updated = buildYardGrid(next);
    if (actors.some(p=>p && base.walkable(...base.cellOf(p.x,p.z)) && !updated.walkable(...updated.cellOf(p.x,p.z)))) continue;
    world.furniture.push(fridge);
    return;
  }
}

export const shortPassagePlan = () => planShortPassage(doorParts);

export function previewShortPassage(world, input, actors=[]) {
  const next={...world};
  if(!input) { delete next.shortPassage; return {ok:true,world:next}; }
  const value=savedShortPassage(input);
  if(!value) return {ok:false,reason:"先选大门外搭短廊的地方。"};
  const door=(world.doors || []).find(d=>d.id==='d_front');
  if(door?.wallId!=='h_2_0' || !world.house.veranda?.rect) {
    return {ok:false,reason:"先把大门挪回原处，才能搭短廊。"};
  }
  const plan=shortPassagePlan(), b=plan.bounds;
  if(!insideRect(b,world.bounds) || world.house.rooms.some(r=>rectsOverlap(b,rectangular(r.rect)))
    || rectsOverlap(b,rectangular(world.house.veranda.rect))
    || householdSites(world).some(p=>rectsOverlap(b,p.rect))
    || eavePillars(world.house).some(p=>rectsOverlap(b,{x0:p.x-.14,x1:p.x+.14,z0:p.z-.14,z1:p.z+.14}))
    || GARDEN_BEDS.some(bed=>rectsOverlap(b,gardenRect(bed)))) {
    return {ok:false,reason:"短廊会挤着老屋或檐下的东西。"};
  }
  for(const [x0,z0,x1,z1] of gardenFences(world.fences)) {
    if(rectsOverlap(b,{x0:Math.min(x0,x1)-.12,x1:Math.max(x0,x1)+.12,z0:Math.min(z0,z1)-.12,z1:Math.max(z0,z1)+.12}))
      return {ok:false,reason:"短廊会压着院里的篱笆。"};
  }
  if (world.furniture.some(f=>rectsOverlap(b,footprint(f)))) return {ok:false,reason:'这块地上还有家具，腾出来再搭。'};
  next.shortPassage=value;
  const grid=buildYardGrid(next), old=buildYardGrid({...world,shortPassage:null});
  if(actors.some(p=>p && old.walkable(...old.cellOf(p.x,p.z)) && !grid.walkable(...grid.cellOf(p.x,p.z))))
    return {ok:false,reason:"门柱或墙边还有人，等走开再搭。"};
  if(!connected(grid,plan.entry,plan.inside,true) || !connected(grid,plan.inside,plan.exit,true)
    || !connected(grid,plan.park,plan.walkEdge,true) || !connected(grid,plan.walkEdge,plan.entry,true)
    || connectivity(buildYardGrid(next,{sealRoomBay:true}),operationPoints(next)).length) return {ok:false,reason:"短廊会挡住门口或停自行车的地方。"};
  const path=findPath(grid,plan.entry,plan.exit);
  const points=path.cells.map(cell=>grid.center(...cell));
  if(!path.reached || !points.some(p=>p.x>2.05 && p.x<2.95 && Math.abs(p.z-plan.door.z)<.17)
    || points.some(p=>p.x<b.x0 || p.x>b.x1)) return {ok:false,reason:"短廊的门口不通，从这儿走不过去。"};
  return {ok:true,world:next,plan,walkHash:grid.hash(),path:points};
}

/** 检查一件家具能不能放在 (x,z,rot)。返回 null 表示可以，否则返回原因。 */
export function checkPlacement(world, id, x, z, rot) {
  const f = world.furniture.find((o) => o.id === id);
  if (!f) return "这件家具不在这儿了";
  const r = footprint(f, x, z, rot);
  const b = world.bounds;
  if(Object.values(HOME_ROADS).some(road=>rectsOverlap(r,homeRoadRect(road,.25)) || (z<-5.1 && projectHomeRoad(road,x,z).distance<road.half+Math.hypot(f.w,f.d)/2+.25)))return '会挡住院外的路口';
  if (r.x0 < b.x0 + 0.3 || r.z0 < b.z0 + 0.3 || r.x1 > b.x1 - 0.3 || r.z1 > b.z1 - 0.3) return "这里已经出院界了";
  if (latticeMode(world.house) === HIGH_LATTICE.kind && blocksLattice(f,r)) return '会挡住高格木窗';
  if (savedShortPassage(world.shortPassage)) {
    const {bounds,park,walkEdge,entry,exit}=shortPassagePlan();
    if (rectsOverlap(r,bounds) || [park,walkEdge,entry,exit].some(p=>rectsOverlap(r,{x0:p.x-.15,x1:p.x+.15,z0:p.z-.15,z1:p.z+.15})))
      return "短廊门口和停车的地方都得空着";
  }
  for (const s of wallSegments(world.house)) if (rectsOverlap(r, segRect(s))) return "会挤到墙";
  for (const o of world.furniture) if (o.id !== id && rectsOverlap(r, footprint(o))) return `会碰到${o.name}`;
  if (GARDEN_BEDS.some(bed => rectsOverlap(r, gardenRect(bed)))) return '会占到菜地的位置';
  if (rectsOverlap(r,TOOL_RACK.rect) || rectsOverlap(r,{x0:TOOL_RACK.stand.x-.24,z0:TOOL_RACK.stand.z-.24,x1:TOOL_RACK.stand.x+.24,z1:TOOL_RACK.stand.z+.24})) return '会挡住拿放农具的位置';
  const cb=COOP_SPEC.bounds;
  if(rectsOverlap(r,{x0:NEST.x+cb.x0-.1,x1:NEST.x+cb.x1+.1,z0:NEST.z+cb.z0-.1,z1:NEST.z+cb.z1+.1}))return '会挡住鸡舍';
  const prop = householdSites(world).find(p=>rectsOverlap(r,p.rect));
  if (prop) return prop.id==='pump' ? '会碰到水井' : '会挡住晒架';
  for (const p of eavePillars(world.house)) if (rectsOverlap(r, { x0:p.x-0.12,z0:p.z-0.12,x1:p.x+0.12,z1:p.z+0.12 })) return "会碰到檐下的柱子";
  for (const [x0, z0, x1, z1] of world.fences) {
    if (rectsOverlap(r, { x0: Math.min(x0, x1) - 0.1, z0: Math.min(z0, z1) - 0.1, x1: Math.max(x0, x1) + 0.1, z1: Math.max(z0, z1) + 0.1 })) return "会碰到篱笆";
  }
  const sg = world.sign;
  if (sg && rectsOverlap(r, { x0: sg.x - 0.3, z0: sg.z - 0.3, x1: sg.x + 0.3, z1: sg.z + 0.3 })) return "会碰到路牌";
  for (const s2 of wallSegments(world.house)) {
    const d = (world.doors || []).find((o) => o.wallId === s2.id);
    if (d && rectsOverlap(r, doorParts(s2, d).leaf.rect)) return "会挡着门";
  }
  // 支线通道不能替原门解决堵路；试验槽本身也仍预留给装回填板。
  const grid = buildYardGrid(world, { override: { id, x, z, rot }, sealRoomBay:true });
  if (bayMode(world.house) === 'open' && !bayLaneClear(buildYardGrid(world, { override:{id,x,z,rot} }))) {
    return "会堵住拆了隔板的那条路";
  }
  const moved = { ...world, furniture: world.furniture.map((o) => (o.id === id ? { ...o, x, z, rot } : o)) };
  const pts = operationPoints(moved);
  const broken = connectivity(grid, pts);
  if (broken.length) return `这样摆，${pairNames(broken, pts)}就走不通了`;
  return null;
}

/** 检查某扇门能不能挪到墙段 segId：那里必须是没门没窗的墙，挪完所有关键点仍连通 */
export function checkDoorMove(world, doorId, segId) {
  if (doorId==='d_front' && savedShortPassage(world.shortPassage)) return '要换大门位置，先拆下门前短廊';
  const segs = wallSegments(world.house);
  const target = segs.find((s) => s.id === segId);
  if (!target) return '这里没有墙';
  if (segId === ROOM_BAY.id) return "这段要装隔板，换个地方开门吧";
  if (target.kind === 'window') return "这儿是窗，门要挪到没开窗的墙上";
  const door = (world.doors || []).find((d) => d.id === doorId);
  if (!door) return '没有这扇门';
  if (door.wallId === segId) return '门已经在这里了';
  if (segs.some((s) => s.kind === 'door' && s.id === segId)) return '这段墙上已经有一扇门';
  const grid = buildYardGrid(world, { moveDoor: { from: door.wallId, to: segId }, sealRoomBay:true });
  const pts = operationPoints(world);
  const broken = connectivity(grid, pts);
  if (broken.length) return `门挪过去，${pairNames(broken, pts)}就走不通了`;
  // 门扇不能压到家具
  const leaf = doorParts(target, door).leaf.rect;
  const prop = householdSites(world).find(p=>rectsOverlap(leaf,p.rect) || rectsOverlap(segRect(target,.93),p.rect));
  if (prop) return prop.id==='pump' ? "门会碰到井边的水泵" : "门会碰到晒架";
  const hit = world.furniture.find((f) => rectsOverlap(leaf, footprint(f)));
  if (hit) return `开门会碰到${hit.name}`;
  return null;
}

/** 布局指纹：房间、墙、门、窗、家具、篱笆（不含时间与光照） */
export function layoutHash(world) {
  const s = JSON.stringify({
    house: world.house, doors: world.doors,
    furniture: world.furniture.map((f) => [f.id, f.kind, f.x, f.z, f.rot]),
    fences: world.fences, roofSupportVersion: 1,
    shortPassage:savedShortPassage(world.shortPassage) || undefined,
  });
  let h = 2166136261;
  for (let k = 0; k < s.length; k++) h = Math.imul(h ^ s.charCodeAt(k), 16777619) >>> 0;
  return h.toString(16);
}

/** 房屋摘要（对话/报告用） */
export function describeHouse(world) {
  const area = world.house.rooms.reduce((n, r) => n + (r.rect[2] - r.rect[0]) * (r.rect[3] - r.rect[1]), 0);
  const v = world.house.veranda?.rect;
  const vArea = v ? (v[2] - v[0]) * (v[3] - v[1]) : 0;
  return {
    houseVersion: world.house.version,
    rooms: world.house.rooms.map((r) => ({ id: r.id, name: r.name, area: (r.rect[2] - r.rect[0]) * (r.rect[3] - r.rect[1]), rect: r.rect })),
    interiorAreaM2: area, verandaAreaM2: vArea,
    doors: (world.doors || []).map((d) => ({ id: d.id, wallId: d.wallId })),
    windows: (world.house.windows || []).map((w) => ({ id: w.id, wallId: w.wallId })),
    furniture: world.furniture.map((f) => ({ id: f.id, kind: f.kind, room: f.room || null, x: f.x, z: f.z, rot: f.rot, w: f.w, d: f.d, h: f.h, ...(f.op ? { op: opPoint(f) } : {}) })),
    points: operationPoints(world),
    doorParts: (world.doors || []).map((d) => {
      const seg = wallSegments(world.house).find((x) => x.id === d.wallId);
      const p = seg ? doorParts(seg, d) : null;
      if (!p) return { id: d.id, wallId: d.wallId };
      const grid = buildYardGrid(world);
      return { id: d.id, wallId: d.wallId, hinge: d.hinge, swing: d.swing, clearW: p.clearW, measuredW: doorWalkableW(grid, seg, d), clearH: p.clearH, posts: p.posts, leaf: p.leaf.rect };
    }),
  };
}
