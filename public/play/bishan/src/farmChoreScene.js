// 新添的小物件都在原来的路面与篱笆边内，不另加碰撞体。
import { SWEEP_SITE, COMPOST_SITE } from './farmChores.js';
import { makeRuralBroom } from './ruralHousekeeping.js';
export function makeFarmChoreScene(T) {
  const group = new T.Group();
  group.name = 'farm-chores';
  const wood = new T.MeshStandardMaterial({ color: '#9b8155', roughness: 1 }),
    straw = new T.MeshStandardMaterial({ color: '#bda06c', roughness: 1 }),
    leafMat = new T.MeshStandardMaterial({ color: '#a78b46', side: T.DoubleSide, roughness: 1 });
  const make = (g, geo, mat, x, y, z) => {
    const m = new T.Mesh(geo, mat);
    m.position.set(x, y, z);
    m.castShadow = true;
    m.receiveShadow = true;
    m.raycast = () => {};
    g.add(m);
    return m;
  };
  const sweep = new T.Group();
  sweep.position.set(SWEEP_SITE.x, 0.022, SWEEP_SITE.z);
  group.add(sweep);
  const shape = new T.Shape();
  shape.moveTo(-0.08, 0);
  shape.quadraticCurveTo(0, 0.07, 0.08, 0);
  shape.quadraticCurveTo(0, -0.05, -0.08, 0);
  const geo = new T.ShapeGeometry(shape);
  geo.rotateX(-Math.PI / 2);
  const origins = [
    [-0.42, -0.19],
    [-0.1, -0.26],
    [0.28, -0.19],
    [-0.4, 0.22],
    [-0.03, 0.24],
    [0.33, 0.18],
  ];
  const stone = new T.MeshStandardMaterial({ color: '#b3ad96', roughness: 1 });
  for (let i = 0; i < 6; i++) {
    const slab = make(
      sweep,
      new T.BoxGeometry(0.51, 0.018, 0.39),
      stone,
      -0.48 + (i % 3) * 0.53,
      -0.006,
      -0.2 + Math.floor(i / 3) * 0.41
    );
    slab.rotation.y = ((i % 3) - 1) * 0.018;
  }
  const broom = makeRuralBroom(T);
  broom.scale.setScalar(0.75);
  sweep.add(broom);
  broom.visible = false;
  const leaves = origins.map(([x, z], i) => {
    const pile = new T.Group();
    pile.position.set(x, 0, z);
    sweep.add(pile);
    for (let j = 0; j < 5; j++) {
      const m = make(
        pile,
        geo,
        leafMat,
        Math.sin(j * 2) * 0.05,
        0.004 + j * 0.004,
        Math.cos(j * 3) * 0.07
      );
      m.rotation.y = i * 1.4 + j * 0.7;
    }
    return pile;
  });
  const pan = new T.Group();
  pan.position.set(0.72, 0.02, 0.1);
  sweep.add(pan);
  make(pan, new T.BoxGeometry(0.39, 0.026, 0.44), wood, 0, 0, 0);
  for (const x of [-0.19, 0.19]) make(pan, new T.BoxGeometry(0.025, 0.12, 0.44), straw, x, 0.06, 0);
  make(pan, new T.BoxGeometry(0.39, 0.12, 0.025), straw, 0, 0.06, 0.21);
  const compost = new T.Group();
  compost.position.set(COMPOST_SITE.x, 0.015, COMPOST_SITE.z);
  group.add(compost);
  for (const z of [-0.3, 0.3]) make(compost, new T.BoxGeometry(0.7, 0.24, 0.04), wood, 0, 0.12, z);
  for (const x of [-0.35, 0.35]) make(compost, new T.BoxGeometry(0.04, 0.24, 0.6), wood, x, 0.12, 0);
  const heap = make(
    compost,
    new T.SphereGeometry(0.31, 7, 4),
    new T.MeshStandardMaterial({ color: '#6f6741', roughness: 1 }),
    0,
    0.1,
    0
  );
  heap.scale.set(1, 0.5, 1);
  const shoes = new T.Group();
  group.add(shoes);
  const soles = [];
  for (const x of [-0.1, 0.1]) {
    const sole = make(shoes, new T.CapsuleGeometry(0.065, 0.16, 2, 6), straw, x, 0.03, 0);
    sole.rotation.x = Math.PI / 2;
    soles.push(sole);
    const strap = make(shoes, new T.TorusGeometry(0.06, 0.012, 4, 9, Math.PI), wood, x, 0.045, 0);
    strap.rotation.y = Math.PI / 2;
  }
  const dry = new T.Group();
  group.add(dry);
  const slices = [];
  const trayMat = new T.MeshStandardMaterial({ color: '#b89b66', roughness: 1 });
  make(dry, new T.CylinderGeometry(0.165, 0.16, 0.018, 24), trayMat, 0, 0.008, 0);
  const rim = make(dry, new T.TorusGeometry(0.164, 0.009, 5, 24), wood, 0, 0.025, 0);
  rim.rotation.x = -Math.PI / 2;
  for (let i = 0; i < 4; i++) {
    const slice = make(
      dry,
      new T.SphereGeometry(1, 12, 6),
      new T.MeshStandardMaterial({ color: '#a99a71', roughness: 1 }),
      -0.09 + (i % 2) * 0.15,
      0.03,
      Math.floor(i / 2) * 0.14 - 0.07
    );
    slice.rotation.y = i * 0.4;
    slices.push(slice);
  }
  const soil = new T.Group();
  soil.position.set(-3.7, 0.022, 4.625);
  group.add(soil);
  const clods = [],
    stones = [];
  for (let i = 0; i < 6; i++) {
    const m = make(
      soil,
      new T.DodecahedronGeometry(0.11 + (i % 2) * 0.03, 0),
      new T.MeshStandardMaterial({ color: '#8a704c', roughness: 1 }),
      -0.45 + (i % 3) * 0.43,
      0.03,
      -0.26 + Math.floor(i / 3) * 0.48
    );
    m.scale.y = 0.55;
    clods.push(m);
  }
  for (let i = 0; i < 3; i++) {
    const m = make(
      soil,
      new T.DodecahedronGeometry(0.07, 0),
      new T.MeshStandardMaterial({ color: '#9a9b8b', roughness: 1 }),
      -0.48 + i * 0.43,
      0.045,
      (i % 2) * 0.36 - 0.13
    );
    stones.push(m);
  }
  const fence = new T.Group();
  fence.position.set(6.9, 0, -5);
  group.add(fence);
  const broken = make(fence, new T.BoxGeometry(0.86, 0.08, 0.06), wood, -0.12, 0.28, 0);
  broken.rotation.z = -0.18;
  const repaired = make(fence, new T.BoxGeometry(1.35, 0.08, 0.07), straw, 0, 0.35, 0);
  const knots = [];
  for (const x of [-0.57, 0.57]) {
    const k = new T.Group();
    k.position.set(x, 0.35, -0.05);
    fence.add(k);
    for (const angle of [-0.7, 0.7]) {
      const m = make(k, new T.CylinderGeometry(0.012, 0.012, 0.17, 5), wood, 0, 0, 0);
      m.rotation.z = angle;
    }
    knots.push(k);
  }
  const compostLeaves = leaves.map((pile, i) => {
    const fallen = pile.clone();
    fallen.position.set(((i % 3) - 1) * 0.11, 0.245 - (i % 3 === 1 ? 0 : 0.02), i < 3 ? -0.06 : 0.065);
    compost.add(fallen);
    return fallen;
  });
  // 只接收落叶和断档范围内的点按，路面碰撞仍由原院子管理。
  function pickVolume(parent, w, h, d, y) {
    const hit = new T.Mesh(
      new T.BoxGeometry(w, h, d),
      new T.MeshBasicMaterial({ colorWrite: false, depthWrite: false })
    );
    hit.position.y = y;
    parent.add(hit);
    return hit;
  }
  const targets = {
    sweep: pickVolume(sweep, 1.14, 0.06, 0.64, 0.035),
    fence: pickVolume(fence, 1.32, 0.44, 0.1, 0.37),
  };
  const panHome = new T.Vector3(0.72, 0.02, 0.1);
  const heapCenter = compost.position.clone().sub(sweep.position);
  const panStart = new T.Vector3(),
    carried = new T.Vector3();
  const leafOffsets = leaves.map(
    (_, i) => new T.Vector3(((i % 3) - 1) * 0.077, 0.035 + 0.009 * i, i < 3 ? -0.046 : 0.046)
  );
  let tipping = null;
  function tipPan(reduced) {
    if (reduced) {
      tipping = null;
      return;
    }
    panStart.copy(pan.position);
    tipping = { age: 0, turn: pan.rotation.y };
  }
  function update(state, anchors, dt = 0, preview = null) {
    const s = state.farmChores;
    group.visible = state.location === 'yard';
    const swept = preview?.job ?? s.sweep;
    if (!s.sweep.done || !group.visible) tipping = null;
    if (tipping) {
      tipping.age += Math.min(0.075, dt) / 1.4;
      if (tipping.age >= 0.83) tipping = null;
    }
    pan.rotation.set(0, 0, 0, 'YXZ');
    pan.position.copy(panHome);
    pan.visible = !s.sweep.done || !!tipping;
    if (s.sweep.carrying || tipping) {
      // 簸箕朝堆肥框开口，装进去的叶子沿用盘内坐标。
      carried.set(state.player.x - SWEEP_SITE.x, 0.51, state.player.z - SWEEP_SITE.z);
      const dx = heapCenter.x - carried.x,
        dz = heapCenter.z - carried.z;
      const distance = Math.hypot(dx, dz) || 1;
      carried.x += (0.33 * dx) / distance;
      carried.z += (0.33 * dz) / distance;
      pan.position.copy(carried);
      pan.rotation.y = Math.atan2(-dx, -dz);
      if (tipping) {
        const lift = Math.min(1, tipping.age / 0.36);
        pan.position.copy(panStart);
        pan.position.x += (heapCenter.x - panStart.x) * lift * 0.65;
        pan.position.z += (heapCenter.z - panStart.z) * lift * 0.65;
        pan.position.y += 0.17 * Math.sin(lift * Math.PI * 0.67);
        pan.rotation.y = tipping.turn;
        pan.rotation.x = -1.02 * lift;
      }
    }
    for (let i = 0; i < leaves.length; i++) {
      const leaf = leaves[i],
        from = swept.positions[i] ?? origins[i];
      leaf.visible = pan.visible;
      if (!swept.leaves[i]) {
        leaf.position.set(from[0], 0.012, from[1]);
        continue;
      }
      leaf.position.copy(leafOffsets[i]).applyQuaternion(pan.quaternion).add(pan.position);
      if (tipping) {
        const t = Math.min(1, Math.max(0, (tipping.age - 0.2 - i * 0.036) / 0.4));
        leaf.position.x += (heapCenter.x + leafOffsets[i].x * 1.5 - leaf.position.x) * t;
        leaf.position.z += (heapCenter.z + leafOffsets[i].z * 1.7 - leaf.position.z) * t;
        leaf.position.y += (0.21 - leaf.position.y) * t * t;
      }
    }
    for (const pile of compostLeaves)
      pile.visible = s.sweep.done && !tipping && !s.compost && !s.soil.fed;
    heap.visible = s.sweep.done && (!tipping || tipping.age > 0.52);
    heap.scale.y = tipping ? Math.min(0.5, Math.max(0.06, (tipping.age - 0.51) * 1.9)) : 0.5;
    heap.material.color.set(s.compost || s.soil.fed ? '#5b513b' : '#7d743f');
    broom.visible = s.sweep.tool && !s.sweep.done && !s.sweep.carrying;
    if (broom.visible) {
      const at = preview?.point ?? [-0.25, -0.28];
      broom.position.set(at[0], 0.015, at[1] - 0.075);
      broom.rotation.z = -0.16;
    }
    if (anchors.bench) {
      shoes.position.set(anchors.bench.x, 0.93, anchors.bench.z);
      shoes.rotation.y = anchors.bench.yaw || 0;
    }
    if (s.shoes.done && s.shoes.worn) shoes.position.set(state.player.x, 0.025, state.player.z);
    shoes.visible = (s.shoes.prepared && !s.shoes.done) || (s.shoes.done && s.shoes.worn);
    soles.forEach((m) => m.scale.set(1, 0.25 + s.shoes.rows / 8, 1));
    if (Number.isFinite(anchors.dry?.x)) {
      const yaw = anchors.dry.yaw || 0;
      dry.position.set(
        anchors.dry.x + Math.cos(yaw) * 0.207,
        0.631,
        anchors.dry.z - Math.sin(yaw) * 0.207
      );
      dry.rotation.y = yaw;
      const empty = anchors.dry.root?.getObjectByName('empty-bamboo-drying-tray');
      if (empty) empty.visible = !s.drying.tray || s.drying.done;
    }
    dry.visible = Number.isFinite(anchors.dry?.x) && s.drying.tray && !s.drying.done;
    slices.forEach((m, i) => {
      m.visible = s.drying.spread[i] && !s.drying.packed[i];
      if (!m.visible) return;
      const slot = s.drying.slots[i];
      m.position.set(slot % 2 ? .069 : -.069, .028, slot < 2 ? -.061 : .061);
      m.rotation.y = Math.PI / 2 + (i % 2 ? .09 : -.09);
      const drying = s.drying.light / 180;
      m.scale.set(.035 - .014 * drying, .012 - .006 * drying, .062 - .014 * drying);
      m.material.color.set(s.drying.light >= 180 ? '#684233' : s.drying.flips[i] ? '#795366' : '#d9bf73');
    });
    clods.forEach((m, i) => (m.visible = !s.soil.clods[i] && !s.soil.done));
    stones.forEach((m, i) => (m.visible = !s.soil.stones[i] && !s.soil.done));
    broken.visible = !s.fence.fitted && !s.fence.done;
    repaired.visible = s.fence.fitted || s.fence.done;
    knots.forEach((m, i) => (m.visible = s.fence.ties[i] || s.fence.done));
  }
  return {
    group,
    targets,
    update,
    tipPan,
    describe: () => ({
      pan: pan.visible ? pan.position.toArray() : null,
      leafCenters: leaves.filter((o) => o.visible).map((o) => o.position.toArray()),
      tipping: !!tipping,
      leaves: leaves.filter((o) => o.visible).length,
      heap: heap.visible,
      shoes: shoes.visible,
      oldRail: broken.visible,
      newRail: repaired.visible,
      knots: knots.filter((o) => o.visible).length,
      slices: slices.filter((o) => o.visible).length,
    }),
  };
}
