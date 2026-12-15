// 乡间屋面试做：由当前房间与檐廊尺寸派生，同一构件切换完整外观和剖切。
// 这里只建立程序几何与材质槽，不改变 world、门窗、家具或存档。

import { DOOR, DOOR_H, WALL_T, doorParts, wallSegments } from './world.js';

const DEG = Math.PI / 180;
const copy = value => JSON.parse(JSON.stringify(value));
const round = value => +value.toFixed(5);
const ROOF_TILE_TRIAL_SURFACE = 'roof_veranda';
const ROOF_TILE_TRIAL_URL = new URL('../assets/runtime/R01-roof-tile.webp', import.meta.url);
const H01_STONE_FILE = 'H01_M01_stone_surface.webp';
const H01_STONE_URL = new URL('../assets/runtime/H01_M01_stone_surface.webp', import.meta.url);
let h01StoneImage;
function loadH01StoneImage() {
  if (!h01StoneImage) {
    h01StoneImage = new Promise((resolve, reject) => {
      const image = new Image();
      image.onload = () => resolve(image);
      image.onerror = reject;
      image.src = H01_STONE_URL.href;
    }).catch(() => {
      h01StoneImage = null;
      return null;
    });
  }
  return h01StoneImage;
}

let roofTileTrialImage;
function loadRoofTileTrialImage() {
  // 只复用解码后的图。每次房屋重建各自持有纹理，避免释放旧屋时误删新屋的纹理。
  if (!roofTileTrialImage) roofTileTrialImage = new Promise((resolve, reject) => {
    const image = new Image();
    image.onload = () => resolve(image);
    image.onerror = () => reject(new Error('R01 roof tile image failed to load'));
    image.src = ROOF_TILE_TRIAL_URL.href;
  });
  return roofTileTrialImage;
}
const clamp01 = v => Math.max(0, Math.min(1, v));
function smoothstep(lo, hi, value) {
  const t = clamp01((value - lo) / (hi - lo));
  return t * t * (3 - 2 * t);
}

function surfaceGrain(x, y, seed) {
  const ix = Math.floor(x), iy = Math.floor(y);
  const at = (dx, dy) => {
    const n = (Math.imul(ix + dx + seed, 1664525) ^ Math.imul(iy + dy + seed * 11, 1597334677)) >>> 0;
    return ((n ^ (n >>> 13)) & 255) / 255;
  };
  const u = smoothstep(0, 1, x - ix), v = smoothstep(0, 1, y - iy);
  const a = at(0, 0) * (1 - u) + at(1, 0) * u;
  const b = at(0, 1) * (1 - u) + at(1, 1) * u;
  return a * (1 - v) + b * v;
}

function surfaceTexture(THREE, width, height, sample) {
  if (typeof document === 'undefined') return null;
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const context = canvas.getContext('2d');
  if (!context) return null;
  const frame = context.createImageData(width, height);
  for (let y = 0; y < height; y++) for (let x = 0; x < width; x++) {
    sample(frame.data, (y * width + x) * 4, x / (width - 1), 1 - y / (height - 1));
  }
  context.putImageData(frame, 0, 0);
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
}

const rectArea = r => (r[2] - r[0]) * (r[3] - r[1]);
const boundsOf = rooms => [
  Math.min(...rooms.map(r => r.rect[0])), Math.min(...rooms.map(r => r.rect[1])),
  Math.max(...rooms.map(r => r.rect[2])), Math.max(...rooms.map(r => r.rect[3])),
];

export function deriveRuralHouseSpec(world, options = {}) {
  const house = world.house || world;
  const rooms = house.rooms || [];
  if (!rooms.length) throw new Error('屋面需要实际房间范围');
  const all = boundsOf(rooms);
  const wing = rooms.find(r => r.id === 'storage') || rooms.find(r => r.rect[0] > all[0]);
  const mainRooms = wing ? rooms.filter(r => r !== wing) : rooms;
  const main = boundsOf(mainRooms);
  const side = wing ? [...wing.rect] : null;
  const mainArea = mainRooms.reduce((n, r) => n + rectArea(r.rect), 0);
  const warnings = [];
  if (Math.abs(mainArea - rectArea(main)) > 0.001) warnings.push('主屋房间未填满矩形，当前屋面方案需重审，不能当任意户型屋顶');
  const compatibleWing = side && Math.abs(side[0] - main[2]) < 0.001 && Math.abs(side[3] - main[3]) < 0.001 && side[1] >= main[1];
  if (side && !compatibleWing) warnings.push('侧翼不符合本轮东侧退进布局，需显式提供新的屋面连接方案');
  const wallHeight = options.wallHeight ?? 2.6;
  const eaveWallY = options.eaveWallY ?? 2.78;
  const pitchDeg = options.pitchDeg ?? 22;
  const slope = Math.tan(pitchDeg * DEG);
  const eave = options.eave ?? 0.45;
  const seamX = side && compatibleWing ? main[2] + eave : null;
  // 先做外观可逆试装。其他房型仍沿原来可支持的屋面范围。
  const huizhou = !!options.huizhou && warnings.length === 0;
  const roofMass = (id, rect, x0, x1) => {
    const ridgeZ = (rect[1] + rect[3]) / 2;
    return { id, roomRect: [...rect], x0, x1, z0: rect[1] - eave, z1: rect[3] + eave,
      ridgeZ, ridgeY: eaveWallY + (rect[3] - rect[1]) / 2 * slope, eaveWallY, slope, pitchDeg };
  };
  const masses = [roofMass('roof_main', main, huizhou ? main[0] + 0.09 : main[0] - eave, main[2] + eave)];
  if (side && compatibleWing) masses.push(roofMass('roof_storage', side, seamX, side[2] + eave));
  const surfaces = [];
  for (const m of masses) {
    surfaces.push({ id: `${m.id}_north`, massId: m.id, rect: [m.x0, m.z0, m.x1, m.ridgeZ],
      upZ: m.ridgeZ, downZ: m.z0, upY: m.ridgeY, slope: m.slope, downhill: -1, materialSlot: 'tex_roof_tile' });
    surfaces.push({ id: `${m.id}_south`, massId: m.id, rect: [m.x0, m.ridgeZ, m.x1, m.z1],
      upZ: m.ridgeZ, downZ: m.z1, upY: m.ridgeY, slope: m.slope, downhill: 1, materialSlot: 'tex_roof_tile' });
  }
  const verandaRect = house.veranda?.rect ? [...house.veranda.rect] : null;
  let porch = null;
  const supportPosts = [];
  if (verandaRect) {
    const [x0, z0, x1, z1] = verandaRect;
    const backZ = z1 + 0.05, frontZ = z0 - 0.25;
    const backY = Math.min(eaveWallY - 0.18, wallHeight);
    const frontY = options.verandaFrontY ?? 2.16;
    const porchSlope = (backY - frontY) / (backZ - frontZ);
    porch = { id: 'roof_veranda', rect: [x0 - 0.2, frontZ, x1 + 0.2, backZ], backZ, frontZ, backY, frontY,
      pitchDeg: Math.atan(porchSlope) / DEG, beamDepth: 0.16 };
    surfaces.push({ id: porch.id, massId: porch.id, rect: porch.rect, upZ: backZ, downZ: frontZ,
      upY: backY, slope: porchSlope, downhill: -1, materialSlot: 'tex_roof_tile' });
    const frontLine = z0 + 0.12;
    const rearLine = z1 - 0.04;
    const xs = [x0 + 0.2];
    for (let x = x0 + 3.2; x < x1 - 0.2 - 0.2; x += 3) xs.push(x);
    if (Math.abs(xs.at(-1) - (x1 - 0.2)) > 0.2) xs.push(x1 - 0.2);
    const post = (id, x, z, reason, existing = false) => {
      const roofY = backY - Math.abs(z - backZ) * porchSlope;
      supportPosts.push({ id, x: round(x), z: round(z), baseY: 0, shaftTopY: round(roofY - 0.12),
        width: 0.18, plinthW: 0.24, plinthH: 0.09, reason, sharesExistingColumnFootprint: existing,
        collisionRect: { x0: round(x - 0.12), x1: round(x + 0.12), z0: round(z - 0.12), z1: round(z + 0.12) } });
    };
    xs.forEach((x, i) => post(`veranda_front_post_${i}`, x, frontLine, i === xs.length - 1 ? '补齐北廊东端的梁支承' : '复用北廊原柱线', i < xs.length - 1));
    // 东侧退进角上方的廊棚后梁无墙可承，补两个后柱；不封闭缺角。
    if (main[2] < x1 - 0.4) {
      post('veranda_notch_rear_west', main[2] + 0.2, rearLine, '缺角段后梁支承');
      post('veranda_notch_rear_east', x1 - 0.2, rearLine, '缺角段后梁支承');
    }
  }
  const join = masses.length === 2 ? {
    id: 'roof_step_join', x: seamX,
    z0: Math.max(masses[1].z0, masses[0].z0), z1: masses[1].ridgeZ,
    kind: '高低屋面交接立板与泛水；南坡共面接合',
    supportedFromWallX: main[2], cantileverM: eave,
  } : null;
  return {
    schema: 'bishan-rural-house-geometry-v1', status: 'program_geometry_trial', userAdopted: false,
    unit: 'm', axes: { x: 'east', z: 'south', y: 'up' },
    mainFootprintAreaM2: rooms.reduce((n, r) => n + rectArea(r.rect), 0), wallHeight,
    mainRect: main, wingRect: side, eaveWallY, pitchDeg, eaveM: eave, masses, surfaces, porch, join,
    huizhou, supportPosts, supportColliders: supportPosts.map(p => ({ id: p.id, rect: p.collisionRect, clearanceM: 0.1 })),
    changes: [
      '新增真实坡瓦屋面、屋脊、封边和梁檩；原房间、开口与家具坐标不变',
      '墙顶到屋面之间新增山墙/封檐构件，不把原2.6m墙身当作已经包含屋面',
      '北廊改用按坡顶高度收口的柱梁；替换旧廊柱显示，不能在旧柱上重复叠放',
      '新增东端前柱与缺角后柱的碰撞占地需主控同步至网格，当前模块不自行修改world',
    ],
    replaceLegacyKinds: ['beam', 'eave', 'pillar'],
    retainWallCornerPositions: [[main[0], main[1]], [main[2], main[1]], [main[2], side?.[1] ?? main[3]],
      [side?.[2] ?? main[2], side?.[1] ?? main[1]], [all[2], all[3]], [all[0], all[3]]],
    materialSlots: {
      tex_roof_tile: { status: 'external_pending', geometry: '重叠筒瓦与底瓦面', pieceM: [0.18, 0.35], uv: 'U跨瓦宽，V沿瓦长及排水方向；单片0..1', suggestedPx: [1024, 1024] },
      tex_roof_ridge: { status: 'external_pending', geometry: '半圆脊瓦', uv: 'U跨脊瓦，V沿屋脊', suggestedPx: [1024, 512] },
      tex_roof_timber: { status: 'external_pending', geometry: '梁檩与柱', uv: '木纹沿构件长轴', suggestedPx: [1024, 1024] },
      tex_gable_plaster: { status: 'external_pending', geometry: '山墙封檐', uv: '米制平面UV', suggestedPx: [1024, 1024] },
      tex_plinth_stone: { status: 'external_pending', geometry: '柱础', uv: '各面0..1', suggestedPx: [512, 512] },
    },
    flue: { status: 'socket_only', note: '可用roofYAt测烟道穿屋面高度；本模块没有擅加烟囱或声称已处理屋面开孔' },
    warnings,
  };
}

function roofY(surface, z) {
  return surface.upY - Math.abs(z - surface.upZ) * surface.slope;
}

export const huizhouPreviewEnabled = () => new URLSearchParams(globalThis.location?.search || '').get('huizhou') !== '0';

export function createRuralHouse(THREE, world, options = {}) {
  const useHuizhou = options.huizhou ?? huizhouPreviewEnabled();
  const spec = deriveRuralHouseSpec(world, { ...options, huizhou:useHuizhou });
  const group = new THREE.Group(); group.name = 'rural_house_geometry_v1';
  const shell = new THREE.Group(); shell.name = 'rural_roof_shell';
  const timber = new THREE.Group(); timber.name = 'rural_roof_timber';
  const supports = new THREE.Group(); supports.name = 'rural_veranda_supports';
  group.add(shell, timber, supports);
  const parts = [], ownedGeometries = new Set(), ownedMaterials = new Set();
  const trialEnabled = options.roofTileTrial ?? new URLSearchParams(globalThis.location?.search || '').get('roofTileTrial') !== '0';
  const roofTileTrial = { enabled: trialEnabled, surfaceId: ROOF_TILE_TRIAL_SURFACE, status: trialEnabled ? 'not_present' : 'off', instanceCount: 0 };
  let roofTileSurfaceTexture = null;
  const loadTileTexture = () => loadRoofTileTrialImage().then(image => {
    if (disposed || !group.parent) return null;
    if (!roofTileSurfaceTexture) {
      roofTileSurfaceTexture = new THREE.Texture(image);
      roofTileSurfaceTexture.colorSpace = THREE.SRGBColorSpace;
      roofTileSurfaceTexture.wrapS = roofTileSurfaceTexture.wrapT = THREE.ClampToEdgeWrapping;
      roofTileSurfaceTexture.needsUpdate = true;
    }
    return roofTileSurfaceTexture;
  });
  let disposed = false;
  const material = (slot, color, extra = {}) => {
    const m = new THREE.MeshStandardMaterial({ color, roughness: 0.92, metalness: 0, ...extra });
    m.name = slot; m.userData.materialSlot = slot; ownedMaterials.add(m); return m;
  };
  const mats = {
    tile: material('tex_roof_tile', spec.huizhou ? '#444f55' : '#647274', { side: THREE.DoubleSide }),
    base: material('tex_roof_tile', spec.huizhou ? '#363d41' : '#485556', { side: THREE.DoubleSide }),
    ridge: material('tex_roof_ridge', spec.huizhou ? '#333f47' : '#526164', { side: THREE.DoubleSide }),
    wood: material('tex_roof_timber', '#78583b'),
    end: material('tex_roof_timber', '#64482f'),
    plaster: material('tex_gable_plaster', spec.huizhou ? '#e4dfd2' : '#e8dfcb'),
    stone: material('tex_plinth_stone', '#8b8a7b'),
    flashing: material('roof_flashing_placeholder', '#596468', { metalness: 0.15, roughness: 0.7, side: THREE.DoubleSide }),
  };
  const tag = (mesh, id, kind, parent = shell) => {
    mesh.name = id; mesh.userData.componentId = id; mesh.userData.structureKind = kind;
    mesh.castShadow = true; mesh.receiveShadow = true;
    parent.add(mesh); parts.push({ id, kind, materialSlot: mesh.material?.userData?.materialSlot ?? null });
    return mesh;
  };
  const box = (id, w, h, d, x, y, z, mat, kind, parent = shell) => {
    const g = new THREE.BoxGeometry(w, h, d); ownedGeometries.add(g);
    const m = tag(new THREE.Mesh(g, mat), id, kind, parent); m.position.set(x, y, z); return m;
  };
  const beam = (id, a, b, width, depth, mat, kind = 'timber', parent = timber) => {
    const va = new THREE.Vector3(...a), vb = new THREE.Vector3(...b), delta = vb.clone().sub(va);
    const g = new THREE.BoxGeometry(width, delta.length(), depth); ownedGeometries.add(g);
    const m = tag(new THREE.Mesh(g, mat), id, kind, parent);
    m.position.copy(va.add(vb).multiplyScalar(0.5));
    m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), delta.normalize());
    return m;
  };
  const quad = (id, corners, mat, kind, parent = shell) => {
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(corners.flat(), 3));
    const dx = Math.hypot(...corners[1].map((v, i) => v - corners[0][i]));
    const dz = Math.hypot(...corners[3].map((v, i) => v - corners[0][i]));
    g.setAttribute('uv', new THREE.Float32BufferAttribute([0, 0, dx, 0, dx, dz, 0, dz], 2));
    g.setIndex([0, 2, 1, 0, 3, 2]); g.computeVertexNormals(); ownedGeometries.add(g);
    return tag(new THREE.Mesh(g, mat), id, kind, parent);
  };
  const prismAtX = (id, x, polygon, mat) => {
    const thickness = 0.13, positions = [];
    for (const side of [-1, 1]) for (const [z, y] of polygon) positions.push(x + side * thickness / 2, y, z);
    const n = polygon.length, indices = [];
    for (let i = 1; i < n - 1; i++) { indices.push(0, i + 1, i); indices.push(n, n + i, n + i + 1); }
    for (let i = 0; i < n; i++) { const j = (i + 1) % n; indices.push(i, j, n + j, i, n + j, n + i); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
    g.setIndex(indices); g.computeVertexNormals();
    const uv = []; for (let k = 0; k < positions.length; k += 3) uv.push(positions[k + 2], positions[k + 1]);
    g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); ownedGeometries.add(g);
    return tag(new THREE.Mesh(g, mat), id, 'gable_infill');
  };
  const curvedTile = (width, length, rise, segments = 8) => {
    const pos = [], uv = [], ix = [];
    for (let end = 0; end < 2; end++) for (let i = 0; i <= segments; i++) {
      const t = i / segments, angle = (t - 0.5) * Math.PI;
      // 顺坡的瓦尾略抬，压住下一片的瓦头；避免两片重叠面共面闪烁。
      pos.push(Math.sin(angle) * width / 2, Math.cos(angle) * rise + end * 0.018, (end - 0.5) * length);
      uv.push(t, end);
    }
    for (let i = 0; i < segments; i++) { const j = segments + 1 + i; ix.push(i, j, i + 1, i + 1, j, j + 1); }
    const lipStart=pos.length/3;
    for(let i=0;i<=segments;i++){
      const t=i/segments,angle=(t-.5)*Math.PI;
      pos.push(Math.sin(angle)*width/2,Math.cos(angle)*rise+0.006,length/2);
      uv.push(t,1);
    }
    for(let i=0;i<segments;i++){
      const top=segments+1+i,low=lipStart+i;
      ix.push(top,low,top+1,top+1,low,low+1);
    }
    const g = new THREE.BufferGeometry();g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));g.setIndex(ix);g.computeVertexNormals();ownedGeometries.add(g);return g;
  };
  const tileGeo = curvedTile(0.17, 0.35, 0.045);
  const capGeo = curvedTile(0.26, 0.38, 0.13);
  let tileInstances = 0, capInstances = 0, lightTime = null;
  const shade = {value:1};
  const tileFinish = new Set([mats.tile, mats.ridge, mats.base]);
  function reflectSky(m, time) {
    const day = time === 'day', night = time === 'night';
    m.roughness = .94;
    m.emissive.set(day ? '#466076' : night ? '#152641' : '#524c5d');
    m.emissiveIntensity = day ? .12 : .09;
  }

  for (const s of spec.surfaces) {
    const [x0, z0, x1, z1] = s.rect;
    const corners=[[x0,roofY(s,z0),z0],[x1,roofY(s,z0),z0],[x1,roofY(s,z1),z1],[x0,roofY(s,z1),z1]];
    quad(`${s.id}_deck`,corners,mats.base,'roof_deck');
    const underside=corners.map(([x,y,z])=>[x,y-0.065,z]);
    quad(`${s.id}_underside`,[...underside].reverse(),mats.wood,'roof_underside');
    for(let k=0;k<4;k++){const j=(k+1)%4;quad(`${s.id}_deck_edge_${k}`,[corners[k],corners[j],underside[j],underside[k]],mats.end,'roof_edge');}
    const nx = Math.max(1, Math.ceil((x1 - x0) / 0.19));
    const slopeLength = Math.abs(s.downZ - s.upZ) * Math.sqrt(1 + s.slope * s.slope);
    const nr = Math.max(1, Math.ceil(slopeLength / 0.29));
    const inst = new THREE.InstancedMesh(tileGeo, mats.tile, nx * nr); tag(inst, `${s.id}_tiles`, 'tiles');
    inst.userData.instanceIdPattern = `${s.id}:tile:{column}:{row}`;
    const cos = 1 / Math.sqrt(1 + s.slope * s.slope), sin = s.slope * cos;
    const matrix = new THREE.Matrix4(), rotation = new THREE.Matrix4().makeBasis(
      new THREE.Vector3(s.downhill, 0, 0), new THREE.Vector3(0, cos, s.downhill * sin), new THREE.Vector3(0, -sin, s.downhill * cos));
    const q = new THREE.Quaternion().setFromRotationMatrix(rotation), scale = new THREE.Vector3();
    let idx = 0;
    for (let row = 0; row < nr; row++) for (let col = 0; col < nx; col++) {
      const run = (row + 0.5) / nr * Math.abs(s.downZ - s.upZ);
      const z = s.upZ + s.downhill * run, x = x0 + (col + 0.5) * (x1 - x0) / nx;
      const tileLength = Math.min(0.35, slopeLength / nr + 0.04);
      scale.set((x1 - x0) / nx / 0.19, 1, tileLength / 0.35);
      matrix.compose(new THREE.Vector3(x, roofY(s, z) + 0.025, z), q, scale);
      inst.setMatrixAt(idx, matrix);
      const shade = 0.94 + (((col * 13 + row * 7) % 9) / 8) * 0.1;
      const patch = spec.huizhou && (col * 11 + row * 3) % 29 === 9 ? 1.13 : 1;
      inst.setColorAt(idx++, new THREE.Color(shade * patch, shade * patch, shade * patch));
    }
    inst.instanceMatrix.needsUpdate = true; if (inst.instanceColor) inst.instanceColor.needsUpdate = true;
    if (trialEnabled && s.id === ROOF_TILE_TRIAL_SURFACE) {
      roofTileTrial.status = 'loading';
      roofTileTrial.instanceCount = inst.count;
      loadTileTexture().then(texture => {
        if (!texture) return;
        inst.material = material('tex_roof_tile', '#ffffff', { map: texture, side: THREE.DoubleSide });
        tileFinish.add(inst.material);
        reflectSky(inst.material, lightTime || 'day');
        // R01 提供底色，试贴瓦不再叠加原程序的深青底色或逐片调色。
        inst.instanceColor.array.fill(1);
        inst.instanceColor.needsUpdate = true;
        Object.assign(roofTileTrial, {
          status: 'applied', textureSize: [texture.image.naturalWidth, texture.image.naturalHeight],
          colorSpace: texture.colorSpace, tint: inst.material.color.getHexString(),
          instanceTint: 'ffffff', wrap: 'clamp', samplesPerTile: [1, 1],
        });
      }, () => { if (!disposed && group.parent) roofTileTrial.status = 'fallback'; });
    }
    inst.computeBoundingSphere();tileInstances += nx * nr;
    const dz = s.downZ;
    beam(`${s.id}_eave_board`, [x0, roofY(s, dz) - 0.045, dz], [x1, roofY(s, dz) - 0.045, dz], 0.11, 0.10, mats.end, 'fascia', shell);
    // 每片坡面下两条檩，沿 x 承接瓦面；端部接山墙/屋架。
    for (const fraction of [0.35, 0.72]) {
      const z = s.upZ + (s.downZ - s.upZ) * fraction;
      beam(`${s.id}_purlin_${fraction}`, [x0 + 0.15, roofY(s, z) - 0.12, z], [x1 - 0.15, roofY(s, z) - 0.12, z], 0.12, 0.14, mats.wood);
    }
  }

  for (const m of spec.masses) {
    const n = Math.ceil((m.x1 - m.x0) / 0.32);
    const inst = new THREE.InstancedMesh(capGeo, mats.ridge, n); tag(inst, `${m.id}_ridge_caps`, 'ridge_caps');
    const q = new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), Math.PI / 2), mat = new THREE.Matrix4();
    for (let i = 0; i < n; i++) {
      mat.compose(new THREE.Vector3(m.x0 + (i + 0.5) * (m.x1 - m.x0) / n, m.ridgeY + 0.035, m.ridgeZ), q, new THREE.Vector3(1, 1, 1)); inst.setMatrixAt(i, mat);
    }
    inst.instanceMatrix.needsUpdate = true;inst.computeBoundingSphere();capInstances += n;
    beam(`${m.id}_ridge_purlin`, [m.x0 + 0.1, m.ridgeY - 0.12, m.ridgeZ], [m.x1 - 0.1, m.ridgeY - 0.12, m.ridgeZ], 0.16, 0.18, mats.wood);
    const [rx0, rz0, rx1, rz1] = m.roomRect;
    const xs = [rx0 + 0.15, (rx0 + rx1) / 2, rx1 - 0.15];
    for (let i = 0; i < xs.length; i++) {
      const x = xs[i];
      beam(`${m.id}_tie_${i}`, [x, spec.wallHeight - 0.08, rz0], [x, spec.wallHeight - 0.08, rz1], 0.16, 0.17, mats.wood);
      beam(`${m.id}_rafter_n_${i}`, [x, spec.eaveWallY - 0.09, rz0], [x, m.ridgeY - 0.09, m.ridgeZ], 0.10, 0.12, mats.wood);
      beam(`${m.id}_rafter_s_${i}`, [x, m.ridgeY - 0.09, m.ridgeZ], [x, spec.eaveWallY - 0.09, rz1], 0.10, 0.12, mats.wood);
      beam(`${m.id}_ridge_strut_${i}`, [x, spec.wallHeight, m.ridgeZ], [x, m.ridgeY - 0.15, m.ridgeZ], 0.11, 0.12, mats.wood);
    }
    for (const z of [rz0, rz1]) box(`${m.id}_wallplate_${z}`, rx1 - rx0, 0.18, 0.16,
      (rx0 + rx1) / 2, spec.wallHeight + 0.05, z, mats.wood, 'wallplate', timber);
  }

  const main = spec.masses[0], [mx0, mz0, mx1, mz1] = main.roomRect;
  const gable = m => [[m.roomRect[1], spec.wallHeight], [m.roomRect[1], spec.eaveWallY], [m.ridgeZ, m.ridgeY], [m.roomRect[3], spec.eaveWallY], [m.roomRect[3], spec.wallHeight]];
  const huizhouDetails = [];
  let huizhouPlasterMap = null, huizhouStoneMap = null, stoneM01Map = null;
  const huizhouFinishes = spec.huizhou ? { capAlbedo: 'solid', stone: 'solid', plaster: 'solid' } : null;
  const stoneM01Enabled = spec.huizhou && new URLSearchParams(globalThis.location?.search || '').get('stoneM01') === '1';
  const stoneM01 = { enabled:stoneM01Enabled, status:stoneM01Enabled ? 'fallback' : 'off',
    albedo:'baseline', target:'huizhou_facade_stone_courses', instances:0 };

  let entranceLight = null, entranceGlass = null, entrance = null, exteriorPlaster = null, doorTrimSample = null;
  const doorTrimTrial = new URLSearchParams(globalThis.location?.search || '').get('doorTrimTrial') === '1';
  if (spec.huizhou) {
    // 跨宽的各段拼成一面连续端墙。最高阶依附屋脊，瓦坡止于墙内缘。
    const half = (mz1 - mz0) / 2, ridge = main.ridgeZ;
    const spans = [-1, -.62, -.27, .27, .62, 1].map(v => ridge + v * half);
    const stepThickness = .22;
    const steps = spans.slice(0,-1).map((from,i) => {
      const to = spans[i+1], crest = Math.max(from, Math.min(ridge,to));
      const top = main.ridgeY - Math.abs(ridge - crest) * main.slope + (i === 2 ? .40 : .22);
      return {from, to, top, mid:(from+to)/2, length:to-from};
    });
    const capColor = material('huizhou_gable_cap', '#3d4549', { side: THREE.DoubleSide });
    if (typeof Image !== 'undefined') {
      huizhouFinishes.capAlbedo = 'loading';
      loadTileTexture().then(texture => {
        if (!texture) return;
        capColor.map = texture;
        capColor.color.set('#c0c2c4');
        capColor.needsUpdate = true;
        huizhouFinishes.capAlbedo = 'R01-roof-tile.webp';
      }, () => {
        if (!disposed) huizhouFinishes.capAlbedo = 'solid';
      });
    }
    steps.forEach((tier,i) => {
      const {top,mid,length} = tier;
      box(`huizhou_west_wall_${i}`,stepThickness,top-spec.wallHeight,length,mx0,(top+spec.wallHeight)/2,mid,mats.plaster,'huizhou_gable_wall');
      box(`huizhou_west_cap_mortar_${i}`,.227,.044,length,mx0,top+.022,mid,mats.stone,'huizhou_gable_mortar');
      box(`huizhou_west_cap_bed_${i}`,.285,.052,length+.06,mx0,top+.065,mid,mats.base,'huizhou_gable_cap_base');
      const n = Math.max(1,Math.ceil(length/.21));
      const caps = new THREE.InstancedMesh(tileGeo,capColor,n);
      tag(caps,`huizhou_west_tiled_cap_${i}`,'huizhou_gable_tiles');
      const capLength = length/n, matrix = new THREE.Matrix4(), tileTint = new THREE.Color();
      const across = new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0,1,0),Math.PI/2);
      for(let k=0;k<n;k++){
        matrix.compose(new THREE.Vector3(mx0,top+.092,tier.from+(k+.5)*capLength),across,new THREE.Vector3(capLength/.17,1,.88));
        caps.setMatrixAt(k,matrix);
        const oldTile = (k * 7 + i * 11) % 13;
        caps.setColorAt(k,tileTint.setScalar(oldTile > 9 ? 1.24 : .89 + oldTile * .019));
      }
      caps.instanceMatrix.needsUpdate = true;
      caps.instanceColor.needsUpdate = true;
      caps.computeBoundingSphere();
      if(i!==2){
        const z = i<2?tier.from+.085:tier.to-.085;
        box(`huizhou_west_cap_end_${i}`,.30,.06,.14,mx0,top+.145,z,capColor,'huizhou_gable_cap_end');
      }
    });
    huizhouDetails.push({ wall:'west_main', x:mx0, steps:steps.map(({from,to,top})=>({from,to,top:round(top)})) });

    // 墙脚与石门套仅在外墙上可见。石套紧贴实墙，不挤净洞，不碰寻路数据。
    const actualHouse = world.house || world;
    const rooms = new Set(actualHouse.rooms.map(r => r.id));
    const facades = wallSegments(actualHouse).filter(seg => {
      const north = seg.axis==='x' && seg.z0===mz0 && seg.x0>=mx0 && seg.x1<=mx1;
      const west = seg.axis==='z' && seg.x0===mx0 && seg.z0>=mz0 && seg.z1<=mz1;
      return (north || west) && seg.sides.filter(zone => rooms.has(zone)).length===1;
    });
    const stones = [];
    huizhouStoneMap = surfaceTexture(THREE, 128, 72, (pixels, at, u, v) => {
      const speck = surfaceGrain(u * 100, v * 57, 11) - .5;
      const mineral = surfaceGrain(u * 5, v * 3 + u * 1.7, 12) - .5;
      const edge = smoothstep(0, .055, Math.min(u, 1 - u, v, 1 - v));
      const worn = 223 + 22 * mineral + 20 * speck + 16 * edge;
      pixels[at] = worn + 2;
      pixels[at + 1] = worn;
      pixels[at + 2] = worn - 4;
      pixels[at + 3] = 255;
    });
    if (huizhouStoneMap) huizhouFinishes.stone = 'grain-and-two-damp-courses';
    const wornStone = material('huizhou_base_stone', '#ffffff', {
      map: huizhouStoneMap, bumpMap: huizhouStoneMap, bumpScale: .0015,
    });
    const mortar = material('huizhou_base_mortar','#77756b');
    const surround = material('huizhou_door_stone','#8f8e83');
    const reveal = material('huizhou_window_reveal','#8b8170');
    const sillStone = material('huizhou_window_sill','#9b9a8c');
    // 同一外墙连续取色，接缝贴合原开口和转角。不把旧的每米分段柱涂成外露木架。
    const skinOffset = .114;
    const facade = exteriorPlaster = material('huizhou_wall_plaster','#e9e3d6',{
      side:THREE.DoubleSide, emissive:'#8ca9d2', emissiveIntensity:0,
    });
    const wallTop = Math.max(...steps.map(step => step.top));
    // 树影按同一面墙的位置取样，跨窗台和分段墙板时不会从头开始。
    facade.onBeforeCompile = shader => {
      shader.uniforms.bishanShade = shade;
      shader.vertexShader='varying vec3 plasterPoint;\n'+shader.vertexShader.replace('#include <project_vertex>','#include <project_vertex>\n plasterPoint = (modelMatrix*vec4(transformed,1.)).xyz;');
      shader.fragmentShader=`
        uniform float bishanShade;
        varying vec3 plasterPoint;
        float seedAt(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*4375.5453);}
        float canopy(vec2 p){
          vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f);
          return mix(mix(seedAt(i),seedAt(i+vec2(1,0)),f.x),mix(seedAt(i+vec2(0,1)),seedAt(i+vec2(1)),f.x),f.y);
        }
      `+shader.fragmentShader.replace('#include <opaque_fragment>',`
        vec2 p=plasterPoint.zy;
        float edge=length((p-vec2(7.35,.38))*vec2(.4,.53));
        float shade=canopy(p*2.2)*.5+canopy(p*6.1)*.29+canopy(p*10.3)*.21;
        float treeShade=smoothstep(.29,.59,shade)*(1.-smoothstep(.44,1.26,edge+shade*.32));
        if(plasterPoint.x<-.1) outgoingLight*=mix(vec3(1.),vec3(.47,.60,.74),treeShade*bishanShade);
        #include <opaque_fragment>
      `);

    };
    const westLength = mz1 - mz0, northLength = mx1 - mx0;
    const perimeter = westLength + northLength;
    const wallU = (x, z, along) => along ? (westLength + x - mx0) / perimeter : (mz1 - z) / perimeter;
    const dripSources = facades.filter(seg => seg.kind === 'window').flatMap(seg => {
      const along = seg.axis === 'x';
      const centerU = wallU((seg.x0 + seg.x1) / 2, (seg.z0 + seg.z1) / 2, along);
      return [-.38, .38].map(offset => centerU + offset / perimeter);
    });
    huizhouPlasterMap = surfaceTexture(THREE, 768, 288, (pixels, at, u, h) => {
      const meters = u * perimeter, elevation = h * wallTop;
      const cloud = surfaceGrain(meters * 1.3, elevation * 1.4, 1) - .5;
      const grains = surfaceGrain(meters * 41, elevation * 39, 2) - .5;
      const wetEdge = .40 + .22 * surfaceGrain(meters * 1.35, 0, 3);
      const wetGround = (1 - smoothstep(.27, wetEdge, elevation))
        * (.42 + .58 * surfaceGrain(meters * 3.7, elevation * 1.2, 4));
      const speckles = (1 - smoothstep(.27, .65, elevation))
        * smoothstep(.64, .89, surfaceGrain(meters * 25, elevation * 26, 5));
      let streak = 0;
      if (elevation > .4 && elevation < .96) {
        for (const source of dripSources) {
          const width = .095 + (.96 - elevation) * .12;
          const dist = Math.abs(u - source) * perimeter;
          streak = Math.max(streak, (1 - smoothstep(.015, width, dist))
            * smoothstep(.4, .84, elevation));
        }
      }
      const trowel = surfaceGrain(meters * .73, elevation * 2.8, 6) - .5;
      const tone = 239 + 11 * cloud + 7 * grains + 10 * trowel - 29 * wetGround - 16 * streak - 10 * speckles;
      pixels[at] = tone + 2;
      pixels[at + 1] = tone;
      pixels[at + 2] = tone - 7 - 4 * wetGround;
      pixels[at + 3] = 255;
    });
    if (huizhouPlasterMap) {
      huizhouFinishes.plaster = 'continuous-west-and-north-with-window-runoff';
      facade.map = huizhouPlasterMap;
      facade.emissiveMap = huizhouPlasterMap;
      facade.color.set('#ffffff');
      facade.needsUpdate = true;
    }
    function plasterFace(id, pts, along) {
      const mesh=quad(id,pts,facade,'huizhou_plaster_skin');
      const uv=[];
      for(const [x,y,z] of pts){
        uv.push(wallU(x, z, along), y / wallTop);
      }
      mesh.geometry.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));
      mesh.castShadow=false;
    }
    // 上方马头墙和下方墙面共用抹灰与连续纹理，西面不留一条横切线。
    for(const [i,{from,to,top}] of steps.entries()) {
      const x=mx0-skinOffset, y=spec.wallHeight;
      plasterFace(`huizhou_plaster_gable_${i}`, [[x,y,from],[x,y,to],[x,top,to],[x,top,from]],false);
    }
    function coat(seg, a, b, low, high, label) {
      if(b-a<.001||high-low<.001)return;
      const along=seg.axis==='x', off=skinOffset;
      const v=(u,y)=>along?[seg.x0+u,y,seg.z0-off]:[seg.x0-off,y,seg.z0+u];
      plasterFace(`huizhou_plaster_${seg.id}_${label}`,[v(a,low),v(b,low),v(b,high),v(a,high)],along);
    }
    function trialDoorTrim(seg) {
      const parts = doorParts(seg, (world.doors || actualHouse.doors || []).find(door => door.id === 'd_front'));
      const {x,z} = parts.center, half = parts.clearW / 2;
      // 保留原石槛的高度和进深。两侧石落到地面，背面接进原木框，只有门洞外有灰浆。
      const sillFront = z - (WALL_T + .04) / 2;
      const woodenFace = Math.min(...parts.posts.map(post => post.z0));
      const face = z - .151, back = Math.max(woodenFace + .003, sillFront + .002);
      const plasterJoint = material('huizhou_door_joint','#777469');
      const stone = material('huizhou_door_dressed_stone','#a09c93',{
        map: huizhouStoneMap, bumpMap: huizhouStoneMap, bumpScale:.00095,
      });
      const foot = material('huizhou_door_damp_stone','#8c887f',{
        map: huizhouStoneMap, bumpMap: huizhouStoneMap, bumpScale:.00095,
      });
      const stoneWidth = .087, inner = half + .003;
      const footH = .164, lintelBottom = DOOR_H + .006, lintelH = .137;
      const depth = back - face, midZ = (face + back) / 2;
      for (const side of [-1,1]) {
        const sideName = side === -1 ? 'left' : 'right';
        const centerX = x + side * (inner + stoneWidth / 2);
        // 灰缝止在槛的外边，门洞里只有原来那块石槛。
        const seamWidth = .004;
        box(`door_trim_joint_${sideName}`,seamWidth,parts.threshold,.033,
          x + side * (half + seamWidth / 2), parts.threshold / 2, sillFront + .010,
          plasterJoint,'huizhou_door_joint');
        box(`door_trim_foot_${sideName}`,stoneWidth,footH,depth,centerX,footH/2,midZ,foot,'huizhou_door_trim');
        const upperY = footH + .006;
        box(`door_trim_upright_${sideName}`,stoneWidth-.003,lintelBottom-upperY,depth-.003,
          centerX,(upperY+lintelBottom)/2,midZ+.0015,stone,'huizhou_door_trim');
        box(`door_trim_bed_${sideName}`,stoneWidth-.003,.006,depth-.004,centerX,footH+.003,
          midZ+.002,plasterJoint,'huizhou_door_joint');
      }
      box('door_trim_lintel',2*(inner+stoneWidth)+.022,lintelH,depth+.008,
        x,lintelBottom+lintelH/2,midZ-.004,stone,'huizhou_door_trim');
      doorTrimSample = { segment:seg.id, width:parts.clearW, thresholdHeight:parts.threshold,
        thresholdFront:round(sillFront), postBack:round(back), innerStoneOffset:inner,
        lowerStoneY:0, lintelBottom:round(lintelBottom) };
    }
    function facadePart(id, seg, shift, width, height, y, relief, m, kind) {
      const along = seg.axis==='x', x = (seg.x0+seg.x1)/2, z = (seg.z0+seg.z1)/2;
      const normalPos = -(skinOffset + relief/2 - .002);
      return box(id,along?width:relief,height,along?relief:width,
        x+(along?shift:normalPos), y, z+(along?normalPos:shift),m,kind);
    }
    facades.forEach((seg,index) => {
      const along=seg.axis==='x';
      const len=along?seg.x1-seg.x0:seg.z1-seg.z0;
      if(seg.kind==='window'){
        const side=(len-.86)/2;
        coat(seg,0,len,.286,.95,'under_window');
        coat(seg,0,side,.95,2.05,'near_reveal');
        coat(seg,len-side,len,.95,2.05,'far_reveal');
        coat(seg,0,len,2.05,spec.wallHeight,'above_window');
        for(const direction of [-1,1]){
          facadePart(`huizhou_reveal_${seg.id}_${direction}`,seg,direction*.454,.043,1.084,1.502,.044,reveal,'huizhou_window_reveal');
        }
        facadePart(`huizhou_reveal_${seg.id}_top`,seg,0,.974,.071,2.084,.052,reveal,'huizhou_window_reveal');
        facadePart(`huizhou_stone_sill_${seg.id}`,seg,0,.985,.064,.943,.087,sillStone,'huizhou_window_sill');
      }else if(seg.kind==='door'){
        coat(seg,0,len,2.22,spec.wallHeight,'above_door');
      } else coat(seg,0,len,.286,spec.wallHeight,'field');
      if(seg.kind==='door'){
        if(seg.doorId==='d_front' && doorTrimTrial && along && seg.sides.includes('veranda')){
          trialDoorTrim(seg);
        } else if(seg.doorId==='d_front'){
          const side = DOOR.clearW/2+.038;
          for (const shift of [-side,side]){
            facadePart(`huizhou_stone_jamb_${shift}`,seg,shift,.071,2.01,1.028,.020,surround,'huizhou_door_trim');
          }
          facadePart('huizhou_stone_lintel',seg,0,1.147,.132,2.171,.025,surround,'huizhou_door_trim');
        }
        return;
      }
      facadePart(`huizhou_stone_joints_${seg.id}`,seg,0,1,.29,.145,.018,mortar,'huizhou_wall_base');
      for(let row=0;row<2;row++){
        const joint = .25 + ((index*13+row*19)%17)*.011, borders = row ? [0,joint,.70,1] : [0,.38+joint/4,1];
        for(let k=0;k<borders.length-1;k++){
          const shift = (borders[k]+borders[k+1])/2-.5;
          const normal = -(skinOffset+.018+.005);
          stones.push({
            x:(seg.x0+seg.x1)/2+(along?shift:normal),
            y:.077+row*.143+(((index*3+k)%5)-2)*.002,
            z:(seg.z0+seg.z1)/2+(along?normal:shift),
            w:borders[k+1]-borders[k]-.013, d:.018, h:.130, along,
            tint:['#888579','#969185','#838479','#a09a8d','#8c9284'][(index*3+row+k)%5],
            wet: row === 0 ? .83 + .12 * surfaceGrain(index * 1.5, k, 5) : 1,
          });
        }
      }
    });
    if(stones.length){
      const geom = new THREE.BoxGeometry(1,1,1); ownedGeometries.add(geom);
      const mesh = new THREE.InstancedMesh(geom,wornStone,stones.length);
      tag(mesh,'huizhou_facade_stone_courses','huizhou_wall_stones');
      for(const [i,s] of stones.entries()){
        const mat = new THREE.Matrix4().makeScale(s.along?s.w:s.d,s.h,s.along?s.d:s.w); mat.setPosition(s.x,s.y,s.z);
        mesh.setMatrixAt(i,mat); mesh.setColorAt(i, new THREE.Color(s.tint).multiplyScalar(s.wet));
      }
      mesh.instanceMatrix.needsUpdate = true; mesh.instanceColor.needsUpdate = true;
      mesh.computeBoundingSphere();
      stoneM01.instances = stones.length;
      if(stoneM01Enabled && typeof Image !== 'undefined'){
        stoneM01.status = 'loading';
        loadH01StoneImage().then(image => {
          if(disposed) return;
          if(!image) { stoneM01.status = 'fallback'; return; }
          const texture = stoneM01Map = new THREE.Texture(image);
          texture.colorSpace = THREE.SRGBColorSpace;
          texture.anisotropy = 4;
          texture.needsUpdate = true;
          // 只换这一组石块的底色。立柱、门槛、门套和原石面凹凸仍用旧材。
          wornStone.map = texture;
          wornStone.needsUpdate = true;
          stoneM01.status = 'applied';
          stoneM01.albedo = H01_STONE_FILE;
        });
      }
    }
    const front=facades.find(seg=>seg.doorId==='d_front' && seg.axis==='x');
    if(front) {
      const x=(front.x0+front.x1)/2, z=front.z0-.23;
      const iron=material('huizhou_porch_light_iron','#3d3731');
      entranceGlass=material('huizhou_porch_light_glass','#eee1c1',{emissive:'#ffc98e',emissiveIntensity:0});
      box('huizhou_porch_light_bracket',.14,.205,.12,x,2.345,z+.06,iron,'huizhou_porch_light');
      box('huizhou_porch_light_shade',.23,.052,.24,x,2.296,z-.055,iron,'huizhou_porch_light');
      box('huizhou_porch_light_glass',.104,.11,.106,x,2.228,z-.055,entranceGlass,'huizhou_porch_light');
      // 只照真实门槛附近，外墙、院子和房内原灯各自保留夜色。
      entranceLight=new THREE.SpotLight('#ffd59f', 21, 3.8, .77, .68, 2);
      entranceLight.position.set(x,2.07,z-.08);
      entranceLight.target.position.set(x,.03,z-.74);
      entranceLight.visible=false;
      shell.add(entranceLight,entranceLight.target);
      entrance={ segment:front.id, center:entranceLight.position.toArray(), atThreshold:entranceLight.target.position.toArray() };
    }
    huizhouDetails.push({ facadeSegments:facades.map(seg=>seg.id), stoneCount:stones.length, frontDoor:facades.find(seg=>seg.doorId==='d_front')?.id || null });
  } else prismAtX('gable_main_west', mx0, gable(main), mats.plaster);
  if (spec.masses[1]) {
    const wing = spec.masses[1], [wx0, wz0, wx1, wz1] = wing.roomRect;
    prismAtX('gable_storage_east', wx1, gable(wing), mats.plaster);
    prismAtX('gable_main_notch', mx1, [[mz0, spec.wallHeight], [mz0, spec.eaveWallY], [wz0, main.ridgeY - (main.ridgeZ - wz0) * main.slope], [wz0, spec.wallHeight]], mats.plaster);
    // 主屋高屋面与偏房低屋面之间的交接立板，南坡共面处收尖，不让两片屋面互穿。
    const zs = [wing.z0, main.ridgeZ, wing.ridgeZ].filter((z, i, a) => z >= wing.z0 && z <= wing.ridgeZ && a.indexOf(z) === i).sort((a, b) => a - b);
    const top = zs.map(z => [z, main.ridgeY - Math.abs(z - main.ridgeZ) * main.slope]);
    const bottom = [...zs].reverse().map(z => [z, wing.ridgeY - Math.abs(z - wing.ridgeZ) * wing.slope]);
    const poly = [...top, ...bottom].filter((p, i, a) => i === 0 || Math.abs(p[0] - a[i - 1][0]) + Math.abs(p[1] - a[i - 1][1]) > 0.0001);
    prismAtX('roof_step_weatherboard', spec.join.x, poly, mats.base);
    for (let i = 0; i < zs.length - 1; i++) {
      const za = zs[i], zb = zs[i + 1];
      const ya = wing.ridgeY - Math.abs(za - wing.ridgeZ) * wing.slope + 0.03;
      const yb = wing.ridgeY - Math.abs(zb - wing.ridgeZ) * wing.slope + 0.03;
      quad(`roof_step_flashing_${i}`, [[spec.join.x - 0.05, ya + 0.1, za], [spec.join.x + 0.18, ya, za], [spec.join.x + 0.18, yb, zb], [spec.join.x - 0.05, yb + 0.1, zb]], mats.flashing, 'flashing');
    }
  } else prismAtX('gable_main_east', mx1, gable(main), mats.plaster);
  for (const m of spec.masses) for (const z of [m.roomRect[1], m.roomRect[3]]) {
    box(`${m.id}_eave_infill_${z}`, m.roomRect[2] - m.roomRect[0], spec.eaveWallY - spec.wallHeight, 0.15,
      (m.roomRect[0] + m.roomRect[2]) / 2, (spec.eaveWallY + spec.wallHeight) / 2, z, mats.plaster, 'eave_infill');
  }

  if (spec.porch) {
    const p = spec.porch;
    for (const post of spec.supportPosts) {
      const footY = post.baseY;
      box(`${post.id}_plinth`, post.plinthW, post.plinthH, post.plinthW, post.x, footY + post.plinthH / 2, post.z, mats.stone, 'plinth', supports);
      const bottom = footY + post.plinthH;
      box(post.id, post.width, post.shaftTopY - bottom, post.width, post.x, (bottom + post.shaftTopY) / 2, post.z, mats.wood, 'support_post', supports);
      box(`${post.id}_head`, 0.30, 0.10, 0.25, post.x, post.shaftTopY + 0.03, post.z, mats.wood, 'post_head', supports);
    }
    const frontPosts = spec.supportPosts.filter(s => s.id.startsWith('veranda_front'));
    const frontZ = frontPosts[0].z, backZ = spec.porch.rect[3] - 0.09;
    const py = z => p.backY - (p.backY - p.frontY) * (p.backZ - z) / (p.backZ - p.frontZ);
    for (const [label, z] of [['front', frontZ], ['rear', backZ]]) {
      beam(`veranda_${label}_bearing_beam`, [frontPosts[0].x, py(z) - 0.12, z], [frontPosts.at(-1).x, py(z) - 0.12, z], 0.16, 0.18, mats.wood, 'veranda_beam', supports);
    }
    for (let i = 0; i < frontPosts.length; i++) {
      const x = frontPosts[i].x;
      beam(`veranda_rafter_${i}`, [x, py(backZ) - 0.08, backZ], [x, py(frontZ) - 0.08, frontZ], 0.09, 0.10, mats.wood);
      // 小斜撑有实际两端连接，避免柱顶只有一块孤立方盒。
      beam(`veranda_knee_brace_${i}`, [x, frontPosts[i].shaftTopY - 0.28, frontZ], [x, py(frontZ + 0.33) - 0.12, frontZ + 0.33], 0.075, 0.075, mats.wood, 'knee_brace', supports);
    }
  }

  let mode = 'cutaway';
  const setViewMode = next => {
    mode = ['exterior', 'cutaway', 'structure'].includes(next) ? next : 'cutaway';
    shell.visible = mode === 'exterior'; timber.visible = mode === 'exterior' || mode === 'structure'; supports.visible = true;
    return mode;
  };
  setViewMode(options.mode || 'cutaway');
  const setExteriorLight = time => {
    if (lightTime === time) return;
    lightTime = time;
    const on = time === 'night';
    shade.value = on ? 0 : 1;
    for (const m of tileFinish) reflectSky(m, time);
    if (exteriorPlaster) {
      exteriorPlaster.color.set(on ? '#bfcde7' : time === 'day' ? '#fff9ed' : '#fbe7d1');
      exteriorPlaster.emissiveIntensity = on ? .13 : .036;
    }
    if(entranceLight) {
      entranceLight.visible=!!on;
      entranceGlass.emissiveIntensity=on ? 1.15 : 0;
    }
  };
  const roofYAt = (x, z, includeVeranda = true) => {
    const hits = spec.surfaces.filter(s => (includeVeranda || s.massId !== 'roof_veranda') && x >= s.rect[0] && x <= s.rect[2] && z >= s.rect[1] && z <= s.rect[3]).map(s => roofY(s, z));
    return hits.length ? Math.max(...hits) : null;
  };
  return {
    group, shell, timber, supports, setViewMode, setExteriorLight, roofYAt,
    entrancePosition: entranceLight?.position,
    get mode() { return mode; },
    describe: () => ({ ...copy(spec), mode, parts: copy(parts), counts: { visibleObjectGroups: 3, componentMeshes: parts.length, tileInstances, ridgeCapInstances: capInstances },
      roofTileTrial: copy(roofTileTrial), huizhouDetails:copy(huizhouDetails), huizhouFinishes: copy(huizhouFinishes), stoneM01:copy(stoneM01),
      entrance: entrance && { ...entrance, visible: shell.visible && entranceLight.visible }, doorTrimSample: copy(doorTrimSample),
      implementation: roofTileTrial.status === 'applied' ? 'program geometry; R01 albedo on veranda cover tiles only' : 'program geometry; tiled InstancedMesh, no applied roof texture' }),
    dispose: () => { disposed = true; roofTileSurfaceTexture?.dispose(); huizhouPlasterMap?.dispose(); huizhouStoneMap?.dispose(); stoneM01Map?.dispose(); for (const g of ownedGeometries) g.dispose(); for (const m of ownedMaterials) m.dispose(); group.removeFromParent(); },
  };
}
