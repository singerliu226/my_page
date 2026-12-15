/** 乡间砌体灶的程序构件。原点在底面中心，前面为局部 -z；不接管交互或存档。 */
export const RURAL_STOVE_SPEC = Object.freeze({
  version: 'rural-stove-geometry-1',
  canonicalSizeM: [1.2, 0.9, 0.7],
  frontAxis: '-z',
  bodyTopM: 0.82,
  worktopTopM: 0.875,
  potRimTopM: 0.9,
  fireOpening: { widthM: 0.36, bottomM: 0.30, springM: 0.54, archRadiusM: 0.18, topM: 0.72 },
  ashOpening: { widthM: 0.22, bottomM: 0.08, topM: 0.22 },
  potOpeningDiameterM: 0.49,
  potBowlDepthM: 0.18,
  referenceStatus: 'external_reference_not_applied_as_texture',
});

const SLOT_DEFS = [
  { id: 'tex_stove_plaster', label: '石灰或泥灰抹面', color: '#e8dcc0', roughness: 0.96, metalness: 0,
    usage: 'front/left/right/back plaster; front UV has an actual fire-opening cutout' },
  { id: 'tex_stove_brick', label: '基脚砖与炉膛砖', color: '#a88a70', roughness: 1, metalness: 0,
    usage: 'separate masonry units, image edge aligned to brick edge' },
  { id: 'tex_stove_fireproof', label: '耐火石台面与火口石圈', color: '#8c8b7c', roughness: 0.94, metalness: 0,
    usage: 'worktop / voussoirs / jambs; no wood grain' },
  { id: 'mat_stove_iron', label: '铁锅与炉箅', color: '#343b38', roughness: 0.83, metalness: 0.32,
    usage: 'metal, not a painted-on pot image' },
  { id: 'mat_stove_firebox', label: '炉膛内壁', color: '#61534a', roughness: 1, metalness: 0,
    usage: 'real inner side/back walls; no black cover across the opening' },
];

/** 将独立构件的主平面按其真实包围盒映射到0..1；不把整灶参考图当材质。 */
function boxPlanarUV(THREE, geometry) {
  const g = geometry.index ? geometry.toNonIndexed() : geometry;
  g.computeBoundingBox();
  const b = g.boundingBox, p = g.getAttribute('position'), n = g.getAttribute('normal');
  const span = new THREE.Vector3().subVectors(b.max, b.min);
  const uv = new Float32Array(p.count * 2);
  const norm = (v, min, size) => size > 1e-8 ? (v - min) / size : 0;
  for (let i = 0; i < p.count; i++) {
    const ax = Math.abs(n.getX(i)), ay = Math.abs(n.getY(i)), az = Math.abs(n.getZ(i));
    if (ay >= ax && ay >= az) {
      uv[i * 2] = norm(p.getX(i), b.min.x, span.x);
      uv[i * 2 + 1] = norm(p.getZ(i), b.min.z, span.z);
    } else if (az >= ax) {
      uv[i * 2] = norm(p.getX(i), b.min.x, span.x);
      uv[i * 2 + 1] = norm(p.getY(i), b.min.y, span.y);
    } else {
      uv[i * 2] = norm(p.getZ(i), b.min.z, span.z);
      uv[i * 2 + 1] = norm(p.getY(i), b.min.y, span.y);
    }
  }
  g.setAttribute('uv', new THREE.BufferAttribute(uv, 2));
  if (g !== geometry) geometry.dispose();
  return g;
}

function archPath(THREE, radius, bottom, spring) {
  const p = new THREE.Path();
  p.moveTo(-radius, bottom); p.lineTo(radius, bottom); p.lineTo(radius, spring);
  p.absarc(0, spring, radius, 0, Math.PI, false);
  p.lineTo(-radius, bottom);
  return p;
}

function ringSector(THREE, inner, outer, a0, a1, centerY, depth) {
  const shape = new THREE.Shape();
  shape.moveTo(Math.cos(a0) * outer, centerY + Math.sin(a0) * outer);
  shape.absarc(0, centerY, outer, a0, a1, false);
  shape.lineTo(Math.cos(a1) * inner, centerY + Math.sin(a1) * inner);
  shape.absarc(0, centerY, inner, a1, a0, true);
  shape.closePath();
  return new THREE.ExtrudeGeometry(shape, { depth, bevelEnabled: false, curveSegments: 3, steps: 1 });
}

export function describeRuralStove(f = {}) {
  const w = Number(f.w) || 1.2, d = Number(f.d) || 0.7, h = Number(f.h) || 0.9;
  const sx = w / 1.2, sy = h / 0.9, sz = d / 0.7;
  return {
    version: RURAL_STOVE_SPEC.version,
    instanceId: f.id || 'stove',
    localOrigin: 'bottom-center', frontAxis: '-z',
    sizeM: { width: w, depth: d, totalHeight: h },
    localBounds: { min: [-w / 2, 0, -d / 2], max: [w / 2, h, d / 2] },
    worldPlacementFromCaller: { x: f.x ?? 1, z: f.z ?? 7.4, rotDeg: f.rot ?? 0 },
    operationPointUnchanged: { x: 1, z: 6.6, note: 'default v4 position; world data remains authoritative' },
    worktopTopM: 0.875 * sy,
    fireOpening: { widthM: 0.36 * sx, heightM: 0.42 * sy, bottomM: 0.30 * sy, springM: 0.54 * sy, topM: 0.72 * sy, direction: [0, 0, -1] },
    ashOpening: { widthM: 0.22 * sx, heightM: 0.14 * sy, bottomM: 0.08 * sy, topM: 0.22 * sy },
    potOpening: { centerM: [0, 0.875 * sy, 0], diameterXM: 0.49 * sx, diameterZM: 0.49 * sz, bowlDepthM: 0.18 * sy, rimTopM: 0.9 * sy },
    flueSocket: { positionM: [0.43 * sx, 0.80 * sy, 0.27 * sz], direction: [0, 1, 0], diameterM: 0.12, instantiated: false, note: 'roof/chimney connection pending; no tall flue added to furniture bounds' },
    materialSlots: SLOT_DEFS.map(({ id, label, usage }) => ({ id, label, usage, status: 'external_pending', colorSpace: 'sRGB', texturePxTrial: [1024, 1024] })),
    faces: [
      { id: 'plaster_front', slot: 'tex_stove_plaster', boundsM: [w, 0.59 * sy], normal: [0, 0, -1], uv: { u: '+x', v: '+y', range: [0, 1] }, opening: 'real arch cutout' },
      { id: 'plaster_back', slot: 'tex_stove_plaster', boundsM: [w - 0.14 * sx, 0.59 * sy], normal: [0, 0, 1], uv: { u: '+x', v: '+y', range: [0, 1] } },
      { id: 'plaster_sides', slot: 'tex_stove_plaster', boundsM: [d, 0.59 * sy], normal: ['-x', '+x'], uv: { u: '+z', v: '+y', range: [0, 1] } },
      { id: 'worktop', slot: 'tex_stove_fireproof', boundsM: [w, d], normal: [0, 1, 0], uv: { u: '+x', v: '+z', range: [0, 1] }, opening: 'real round pot cutout' },
      { id: 'masonry_units', slot: 'tex_stove_brick', unitSizeTrialM: [0.19 * sx, 0.075 * sy, 0.055 * sz], uv: 'one sample per unit; no fixed tileM' },
    ],
    rules: { noImageBackgroundPlane: true, noWoodTextureOnBody: true, unchangedCollisionAndTask: true, sourceImageAdopted: false },
  };
}

/** 返回局部构件；调用方负责把group挂到原stove节点并施加原位置/旋转。 */
export function createRuralStove(THREE, f = {}, options = {}) {
  const spec = describeRuralStove(f), group = new THREE.Group();
  group.name = `${spec.instanceId}:rural-masonry-v1`;
  group.userData = { furnitureId: spec.instanceId, programGeometry: true, frontAxis: '-z', spec };
  const materials = Object.fromEntries(SLOT_DEFS.map(s => [s.id, new THREE.MeshStandardMaterial({
    color: s.color, roughness: s.roughness, metalness: s.metalness,
    side: s.id === 'mat_stove_iron' ? THREE.DoubleSide : THREE.FrontSide,
  })]));
  const add = (name, geometry, slot, position = [0, 0, 0]) => {
    const mesh = new THREE.Mesh(geometry, materials[slot]);
    mesh.name = `${spec.instanceId}:${name}`;
    mesh.position.set(...position); mesh.castShadow = true; mesh.receiveShadow = true;
    mesh.userData = { partId: mesh.name, materialSlot: slot, decorative: true };
    group.add(mesh); return mesh;
  };
  const box = (name, w, h, d, x, y, z, slot) => add(name, new THREE.BoxGeometry(w, h, d), slot, [x, y, z]);

  // 基础、侧壁和后壁围成真实内腔，前面没有一块遮住火口的整盒。
  box('foundation', 1.2, 0.06, 0.7, 0, 0.03, 0, 'tex_stove_fireproof');
  box('left-body', 0.07, 0.59, 0.7, -0.565, 0.525, 0, 'tex_stove_plaster');
  box('right-body', 0.07, 0.59, 0.7, 0.565, 0.525, 0, 'tex_stove_plaster');
  box('back-body', 1.06, 0.59, 0.07, 0, 0.525, 0.315, 'tex_stove_plaster');

  const face = new THREE.Shape();
  face.moveTo(-0.6, 0.23); face.lineTo(0.6, 0.23); face.lineTo(0.6, 0.82); face.lineTo(-0.6, 0.82); face.closePath();
  face.holes.push(archPath(THREE, 0.18, 0.30, 0.54));
  add('front-plaster-with-open-fire-mouth', boxPlanarUV(THREE, new THREE.ExtrudeGeometry(face, { depth: 0.07, bevelEnabled: false, curveSegments: 12 })), 'tex_stove_plaster', [0, 0, -0.337]);

  // 基脚砖在清灰口两侧分段；短砖和错缝是几何，不是刷在表面的线。
  const bricks = [];
  const line = (a, b, y, z, side = false, phase = 0) => {
    let at = a, index = 0;
    while (at < b - 0.003) {
      const length = Math.min(index === 0 && phase ? 0.10 : 0.205, b - at);
      bricks.push({ x: side ? z : at + length / 2, y, z: side ? at + length / 2 : z,
        w: side ? 0.055 : length - 0.008, h: 0.075, d: side ? length - 0.008 : 0.055 });
      at += length; index++;
    }
  };
  for (let row = 0; row < 2; row++) {
    const y = 0.108 + row * 0.083;
    line(-0.6, -0.11, y, -0.3225, false, row);
    line(0.11, 0.6, y, -0.3225, false, row);
    line(-0.295, 0.295, y, -0.5725, true, row);
    line(-0.295, 0.295, y, 0.5725, true, row);
    line(-0.6, 0.6, y, 0.3225, false, row);
  }
  const brickMesh = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 1), materials.tex_stove_brick, bricks.length);
  const matrix = new THREE.Matrix4(), quat = new THREE.Quaternion(), scale = new THREE.Vector3(), pos = new THREE.Vector3();
  const tones = ['#c6b295', '#b6a084', '#bda88d', '#ad987e'];
  bricks.forEach((b, i) => {
    pos.set(b.x, b.y, b.z); scale.set(b.w, b.h, b.d); matrix.compose(pos, quat, scale);
    brickMesh.setMatrixAt(i, matrix); brickMesh.setColorAt(i, new THREE.Color(tones[i % tones.length]));
  });
  brickMesh.name = `${spec.instanceId}:base-bricks`; brickMesh.castShadow = brickMesh.receiveShadow = true;
  brickMesh.userData = { materialSlot: 'tex_stove_brick', partId: brickMesh.name, unitCount: bricks.length, decorative: true };
  group.add(brickMesh);
  box('ash-lintel', 0.34, 0.05, 0.12, 0, 0.255, -0.29, 'tex_stove_fireproof');
  box('ash-back', 0.34, 0.14, 0.04, 0, 0.15, 0.22, 'mat_stove_firebox');
  for (const sign of [-1, 1]) box(`ash-inner-side-${sign}`, 0.04, 0.14, 0.48, sign * 0.13, 0.15, -0.055, 'mat_stove_firebox');

  // 火口的门槛、侧石和八块拱券围成开口，内壁在后方，能看到进深。
  box('fire-sill', 0.47, 0.035, 0.13, 0, 0.2825, -0.285, 'tex_stove_fireproof');
  for (const sign of [-1, 1]) box(`fire-jamb-${sign}`, 0.055, 0.24, 0.10, sign * 0.2075, 0.42, -0.30, 'tex_stove_fireproof');
  for (let i = 0; i < 8; i++) {
    const a0 = i * Math.PI / 8 + 0.009, a1 = (i + 1) * Math.PI / 8 - 0.009;
    add(`arch-stone-${i}`, boxPlanarUV(THREE, ringSector(THREE, 0.18, 0.235, a0, a1, 0.54, 0.10)), 'tex_stove_fireproof', [0, 0, -0.35]);
  }
  for (const sign of [-1, 1]) box(`firebox-side-${sign}`, 0.045, 0.41, 0.50, sign * 0.2025, 0.505, -0.01, 'mat_stove_firebox');
  box('firebox-back', 0.45, 0.43, 0.055, 0, 0.515, 0.2675, 'mat_stove_firebox');
  box('firebox-floor', 0.45, 0.025, 0.50, 0, 0.275, -0.01, 'tex_stove_fireproof');
  for (let i = 0; i < 5; i++) box(`grate-${i}`, 0.018, 0.014, 0.35, -0.14 + i * 0.07, 0.294, -0.035, 'mat_stove_iron');

  // 耐火台面真正留圆孔；铁锅是开口曲面，锅体低于台面而非圆柱浮在其上。
  const top = new THREE.Shape();
  top.moveTo(-0.6, -0.35); top.lineTo(0.6, -0.35); top.lineTo(0.6, 0.35); top.lineTo(-0.6, 0.35); top.closePath();
  const opening = new THREE.Path(); opening.absarc(0, 0, 0.245, 0, Math.PI * 2, true); top.holes.push(opening);
  const slab = new THREE.ExtrudeGeometry(top, { depth: 0.055, bevelEnabled: false, curveSegments: 32 });
  slab.rotateX(-Math.PI / 2); slab.translate(0, 0.82, 0);
  add('open-worktop', boxPlanarUV(THREE, slab), 'tex_stove_fireproof');
  const profile = [[0, 0.705], [0.045, 0.706], [0.105, 0.725], [0.17, 0.765], [0.215, 0.82], [0.244, 0.883]].map(([x, y]) => new THREE.Vector2(x, y));
  add('open-iron-pot', new THREE.LatheGeometry(profile, 40), 'mat_stove_iron');
  const rim = new THREE.TorusGeometry(0.247, 0.012, 8, 40); rim.rotateX(Math.PI / 2);
  add('pot-rim', rim, 'mat_stove_iron', [0, 0.888, 0]);

  group.scale.set(spec.sizeM.width / 1.2, spec.sizeM.totalHeight / 0.9, spec.sizeM.depth / 0.7);
  group.updateMatrixWorld(true);

  const applyTexture = (slotId, texture) => {
    const material = materials[slotId];
    if (!material || !texture) return false;
    const t = texture.clone(); t.colorSpace = THREE.SRGBColorSpace;
    t.wrapS = t.wrapT = THREE.ClampToEdgeWrapping; t.repeat.set(1, 1); t.needsUpdate = true;
    material.map = t; material.color.set('#ffffff'); material.needsUpdate = true;
    // 图片自带颜色时取消程序砖色，避免再次乘色。
    if (slotId === 'tex_stove_brick') {
      for (let i = 0; i < bricks.length; i++) brickMesh.setColorAt(i, new THREE.Color('#ffffff'));
      brickMesh.instanceColor.needsUpdate = true;
    }
    return true;
  };
  for (const [key, tex] of Object.entries(options.textures || {})) applyTexture(key, tex);
  return { group, spec, materials, materialSlots: spec.materialSlots, describe: () => JSON.parse(JSON.stringify(spec)), applyTexture };
}
