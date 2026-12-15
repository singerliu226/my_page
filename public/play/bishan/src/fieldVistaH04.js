import { makeOutdoorKit } from './ruralOutdoor.js';

// H04 的布景坐标。u 沿村与山的横向，depth 往田后退。单位为米；
// 这是田口样段的摆位，不能换算成 34 的地图坐标。
export const FIELD_VISTA_MOUNT = Object.freeze({
  origin: [17, -.65],
  right: [3 / Math.sqrt(34), 5 / Math.sqrt(34)],
  back: [5 / Math.sqrt(34), -3 / Math.sqrt(34)],
});
export const VILLAGE_H04 = Object.freeze([
  { id: 'H04-A1', u: -4.83, depth: 27.72, w: 1.31, d: .88, eave: .51, rise: .27, steps: 3, turn: -.15, wall: '#f0eee4' },
  { id: 'H04-A2', u: -3.20, depth: 28.72, w: 1.23, d: .94, eave: .48, rise: .25, steps: 5, turn: .04, wall: '#e4e3d6' },
  { id: 'H04-A3', u: -2.21, depth: 27.32, w: 1.42, d: .87, eave: .39, rise: .22, steps: 0, turn: -.04, wall: '#e9e4d6' },
  { id: 'H04-B1', u: 1.40, depth: 28.01, w: 1.28, d: .91, eave: .48, rise: .27, steps: 3, turn: -.18, wall: '#eceadd' },
  { id: 'H04-B2', u: 3.13, depth: 28.70, w: 1.49, d: .94, eave: .41, rise: .23, steps: 0, turn: .19, wall: '#deded2' },
].map(Object.freeze));

// 每条线保留自己的峰、肩和低口。负数是为固定俯视画面压低的布景高度。
export const RIDGES_H04 = Object.freeze([
  { id: 'H04-R3', depth: 32.98, drop: .29, colors: ['#91aaa2', '#8da7a5'], crest: [
    [-15, .32], [-11, .68], [-7.8, .61], [-5.0, .48], [-2.0, .13], [.50, .21], [2.6, .47],
    [5.7, .69], [7.7, .58], [10.6, .51], [13.5, .52], [16, .27],
  ] },
  { id: 'H04-R2', depth: 31.37, drop: .22, colors: ['#789786', '#709181'], crest: [
    [-15, .24], [-11, .52], [-7.5, .66], [-5.0, .51], [-3.3, .33], [-.15, -.03], [1.65, .04],
    [4.3, .25], [6.9, .55], [9.70, .73], [12.9, .38], [16, .17],
  ] },
  { id: 'H04-R1', depth: 30.16, drop: .18, colors: ['#7c906a', '#71866c'], crest: [
    [-15, .14], [-11, .46], [-8.4, .45], [-6.35, .27], [-4.72, .20], [-1.65, -.05], [.9, -.10],
    [2.65, .12], [5.0, .29], [7.36, .24], [9.5, .13], [12, .10], [16, -.03],
  ] },
].map(Object.freeze));

const clamp = (n, lo, hi) => Math.min(hi, Math.max(lo, n));
const noPick = () => {};
function position(mount, u, depth, y) {
  const { origin, right, back } = mount;
  return [origin[0] + right[0] * u + back[0] * depth, y,
    origin[1] + right[1] * u + back[1] * depth];
}

// 俯视布景换到山脚后，藏起原来延伸到山影里的远稻，不改变田块、主埂或近处稻根。
export function beyondH04PaddyEdge(x, z) {
  const { origin, right, back } = FIELD_VISTA_MOUNT;
  const dx = x - origin[0], dz = z - origin[1];
  return dx * back[0] + dz * back[1] > 29.85 && Math.abs(dx * right[0] + dz * right[1]) < 12.8;
}

export function makeH04Village(T, textures, mount = FIELD_VISTA_MOUNT) {
  const group = new T.Group();
  group.name = 'h04-village';
  const kit = makeOutdoorKit(T);
  const { box, roof } = kit;
  const roofPos = roof.getAttribute('position');
  const uv = [];
  for (let i = 0; i < roofPos.count; i++) uv.push(roofPos.getX(i) + .5, 1 - Math.abs(roofPos.getZ(i)) * 2);
  roof.setAttribute('uv', new T.Float32BufferAttribute(uv, 2));
  const material = (color, map = null) => new T.MeshStandardMaterial({ color, map, roughness: 1 });
  // 沿用原田路的灰泥、小瓦和石样，远处不用高频的瓦垄与裂缝模型。
  const walls = material('#ffffff', textures.wall);
  const roofs = material('#edf1e7', textures.roof);
  roofs.side = T.DoubleSide;
  const footing = material('#a8ac9d', textures.stone);
  const ridge = material('#4a5555');
  const revealed = material('#778075');
  const windowTone = material('#555d54');
  const yardMaterial = material('#888c68');
  const yardEdge = material('#8f9871');
  const terraceY = .174;
  const make = (root, name, geometry, mat, x, y, z, w, h, d) => {
    const mesh = new T.Mesh(geometry, mat);
    mesh.name = name;
    mesh.position.set(x, y, z);
    mesh.scale.set(w, h, d);
    mesh.raycast = noPick;
    root.add(mesh);
    return mesh;
  };
  const terrace = (name, outline) => {
    const positions = [];
    const center = outline.reduce((point, p) => [point[0] + p[0] / outline.length, point[1] + p[1] / outline.length], [0, 0]);
    for (let i = 0; i < outline.length; i++) {
      const a = outline[i], b = outline[(i + 1) % outline.length];
      positions.push(...position(mount, ...center, terraceY), ...position(mount, ...a, terraceY), ...position(mount, ...b, terraceY));
    }
    const geo = new T.BufferGeometry();
    geo.setAttribute('position', new T.Float32BufferAttribute(positions, 3));
    geo.computeVertexNormals();
    const mesh = new T.Mesh(geo, yardMaterial);
    mesh.name = name;
    mesh.raycast = noPick;
    group.add(mesh);
    const banks = [];
    for (let i = 0; i < outline.length; i++) {
      const a = outline[i], b = outline[(i + 1) % outline.length];
      const qa = [center[0] + 1.17 * (a[0] - center[0]), center[1] + 1.18 * (a[1] - center[1])];
      const qb = [center[0] + 1.17 * (b[0] - center[0]), center[1] + 1.18 * (b[1] - center[1])];
      banks.push(...position(mount, ...a, terraceY), ...position(mount, ...qa, -.004), ...position(mount, ...b, terraceY),
        ...position(mount, ...b, terraceY), ...position(mount, ...qa, -.004), ...position(mount, ...qb, -.004));
    }
    const slope = new T.BufferGeometry();
    slope.setAttribute('position', new T.Float32BufferAttribute(banks, 3));
    slope.computeVertexNormals();
    const skirt = new T.Mesh(slope, yardEdge);
    skirt.name = name + '-foot';
    skirt.raycast = noPick;
    group.add(skirt);
  };
  terrace('h04-a-terrace', [[-6.00, 27.38], [-5.35, 26.86], [-3.81, 26.85], [-2.18, 26.58],
    [-1.35, 26.81], [-1.16, 27.80], [-2.64, 29.36], [-5.14, 29.42], [-6.03, 28.69]]);
  terrace('h04-b-terrace', [[.38, 27.71], [1.12, 27.19], [2.55, 27.40], [4.30, 28.12],
    [4.14, 29.22], [3.26, 29.49], [1.09, 28.87], [.36, 28.65]]);
  for (const item of VILLAGE_H04) {
    const { id, u, depth, w, d, eave, rise, steps, turn, wall } = item;
    const home = new T.Group();
    home.name = id;
    home.position.set(...position(mount, u, depth, terraceY));
    home.rotation.y = turn;
    group.add(home);
    const face = walls.clone();
    face.color.set(wall);
    make(home, 'lime', box, face, 0, eave / 2, 0, w, eave, d);
    make(home, 'stone-foot', box, footing, 0, .032, 0, w + .026, .065, d + .026);
    const x0 = -w / 2 + (steps ? .045 : -.076), x1 = w / 2 + .077;
    const crop = x1 - x0, eaveDepth = d + .14;
    make(home, 'two-slopes', roof, roofs, (x0 + x1) / 2, eave - .012, 0, crop, rise, eaveDepth);
    make(home, 'short-ridge', box, ridge, (x0 + x1) / 2, eave + rise, 0, crop + .029, .058, .086);
    for (const z of [-eaveDepth / 2, eaveDepth / 2]) {
      make(home, 'eave-edge', box, ridge, (x0 + x1) / 2, eave - .014, z, crop, .055, .075);
    }
    if (steps) {
      const breaks = (steps === 5 ? [-1, -.63, -.28, .28, .63, 1] : [-1, -.35, .35, 1])
        .map(x => x * (d / 2 + .071));
      for (let i = 1; i < breaks.length; i++) {
        const lo = breaks[i - 1], hi = breaks[i], span = hi - lo, mid = (lo + hi) / 2;
        const top = eave + rise * (1 - Math.abs(clamp(0, lo, hi)) / (eaveDepth / 2)) + .09;
        make(home, 'west-step-wall', box, face, -w / 2 + .009, (eave + top) / 2 - .025, mid, .094, top - eave + .05, span + .004);
        make(home, 'west-cap-tile', box, ridge, -w / 2 + .009, top + .005, mid, .149, .044, span + .036);
      }
    }
    // 只做两个读得清的暗孔和西窗，没有交互与虚构的灶灯。
    const z = d / 2;
    make(home, 'door', box, revealed, -w * .21, eave * .34, z + .012, .159, eave * .56, .018);
    make(home, 'small-window', box, windowTone, w * .23, eave * .64, z + .014, .129, .125, .019);
    if (steps) {
      make(home, 'west-window', box, windowTone, -w / 2 - .013, eave * .66, d * .15, .021, .120, .128);
    }
  }
  for (const [u, depth, size] of [[-6.05, 28.46, .160], [-.28, 29.17, .184], [4.33, 29.15, .146]]) {
    const [x, , z] = position(mount, u, depth, 0);
    const tree = new T.Group();
    tree.name = 'h04-terrace-tree';
    tree.position.y = .145;
    group.add(tree);
    kit.tree(tree, x, z, size);
    tree.traverse(mesh => { if (mesh.isMesh) mesh.castShadow = false; });
  }
  return group;
}

export function makeH04Ridges(T, mount = FIELD_VISTA_MOUNT) {
  const group = new T.Group();
  group.name = 'h04-ridges';
  const haze = new T.MeshBasicMaterial({ color: '#c4d7ce', fog: false, toneMapped: false, side: T.DoubleSide });
  function mesh(name, p, mat, colors = null) {
    const geometry = new T.BufferGeometry();
    geometry.setAttribute('position', new T.Float32BufferAttribute(p, 3));
    if (colors) geometry.setAttribute('color', new T.Float32BufferAttribute(colors, 3));
    geometry.computeVertexNormals();
    const item = new T.Mesh(geometry, mat);
    item.name = name;
    item.raycast = noPick;
    group.add(item);
  }
  // 薄幕在三道山背后，与游戏天空同色，只遮住样板继续延伸的远处田块。
  const sky = [[-19, 34.19, -.46], [19, 34.19, -.46], [19, 34.19, 4], [-19, 34.19, 4]];
  mesh('h04-atmosphere-back', [0, 1, 2, 0, 2, 3].flatMap(i => position(mount, ...sky[i])), haze);
  for (const [layerIndex, ridge] of RIDGES_H04.entries()) {
    const points = ridge.crest.map(([u, y]) => new T.Vector3(u, y, 0));
    const curve = new T.CatmullRomCurve3(points, false, 'centripetal');
    const rows = curve.getPoints(53).map(({ x: u, y: height }, i) => {
      const y = height - ridge.drop;
      const depth = ridge.depth + .21 * Math.sin(i * .14 + layerIndex) + .13 * Math.sin(i * .37);
      const front = depth - [1.11, 1.56, 2.13][layerIndex];
      return [
        position(mount, u, front, -.16),
        position(mount, u, depth - .51, Math.max(-.12, y * .48 - .035)),
        position(mount, u, depth, y),
        position(mount, u, depth + .79, -.21),
      ];
    });
    const p = [], colors = [];
    const a = new T.Color(ridge.colors[0]), b = new T.Color(ridge.colors[1]);
    for (let i = 1; i < rows.length; i++) for (let j = 0; j < 3; j++) {
      for (const [k, l] of [[i - 1, j], [i - 1, j + 1], [i, j], [i, j], [i - 1, j + 1], [i, j + 1]]) {
        p.push(...rows[k][l]);
        const color = a.clone().lerp(b, .35 + .16 * Math.sin(k * .24 + layerIndex) + l * .10);
        colors.push(color.r, color.g, color.b);
      }
    }
    mesh(ridge.id, p, new T.MeshStandardMaterial({ vertexColors: true, roughness: 1, side: T.DoubleSide }), colors);
  }
  return { group, setSky: color => haze.color.copy(color) };
}
