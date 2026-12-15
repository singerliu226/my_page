import { makeVillageTreeLayer, treeArtEnabled } from './villageTreeArt.js';
import { RURAL, addMarketVillageEdge } from './ruralOutdoor.js';
const skipRaycast = () => {};

// 只给摊桌和树干留碰撞。棚布、树影、矮草不占路。
export const MARKET_FOOTPRINTS = Object.freeze([
  Object.freeze({ x0: 1.13, z0: -.42, x1: 2.46, z1: .47 }),
  Object.freeze({ x0: 2.59, z0: .82, x1: 4.09, z1: 1.52 }),
  Object.freeze({ x0: 3.34, z0: 2.60, x1: 4.35, z1: 3.59 }),
]);

const DEFAULT_SPOT = { id: 'market-stall', x: .625, z: -.875, reach: .9 };

export function makeMarketScene(THREE, spot = DEFAULT_SPOT, outdoorKit) {
  const group = new THREE.Group(), pickTarget = new THREE.Group(), openGoods = new THREE.Group();
  group.name = 'village-market';
  pickTarget.name = 'market-counter';
  pickTarget.userData.pickId = spot.id;
  openGoods.name = 'market-open-cloth-and-goods';
  group.add(pickTarget, openGoods);

  const mat = (color, extra = {}) => new THREE.MeshStandardMaterial({ color, roughness: .91, ...extra });
  const shared = mat('#ffffff');
  const box = new THREE.BoxGeometry(1, 1, 1);
  const timber = new THREE.CylinderGeometry(.78, 1, 1, 8);
  const canopy = new THREE.IcosahedronGeometry(1, 2);
  const flint = new THREE.IcosahedronGeometry(1, 1);
  const round = new THREE.SphereGeometry(1, 10, 7);
  const weave = new THREE.CylinderGeometry(1, .76, 1, 16, 1, true);
  const trayBase = new THREE.CylinderGeometry(1, .8, 1, 16);
  const hoop = new THREE.TorusGeometry(1, .063, 5, 16).rotateX(Math.PI / 2);
  const leaf = new THREE.BufferGeometry();
  leaf.setAttribute('position', new THREE.Float32BufferAttribute([
    -.16, 0, 0, .16, 0, 0, .45, .58, .24,
    -.16, 0, 0, .45, .58, .24, -.05, .64, -.06,
    -.05, .64, -.06, .45, .58, .24, .60, 1, .37,
  ], 3));
  leaf.computeVertexNormals();
  const leafMat = mat('#ffffff', { side: THREE.DoubleSide });
  const wickerMat = mat('#ffffff', { side: THREE.DoubleSide });
  const scratch = new THREE.Object3D(), color = new THREE.Color(), up = new THREE.Vector3(0, 1, 0);
  let seed = 457;
  const rand = () => ((seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296);

  function shape(parent, geo, material, x, y, z, w = 1, h = 1, d = 1) {
    const mesh = new THREE.Mesh(geo, material);
    mesh.position.set(x, y, z);
    mesh.scale.set(w, h, d);
    parent.add(mesh);
    return mesh;
  }
  function batch(parent, name, geo, data, { material = shared, shadows = false } = {}) {
    const instances = new THREE.InstancedMesh(geo, material, data.length);
    instances.name = name;
    for (let i = 0; i < data.length; i++) {
      const [x, y, z, w, h, d, turn, tone] = data[i];
      scratch.position.set(x, y, z);
      scratch.scale.set(w, h, d);
      if (typeof turn === 'number') scratch.rotation.set(0, turn, 0);
      else scratch.quaternion.copy(turn);
      scratch.updateMatrix();
      instances.setMatrixAt(i, scratch.matrix);
      instances.setColorAt(i, color.set(tone));
    }
    instances.computeBoundingSphere();
    instances.raycast = skipRaycast;
    instances.receiveShadow = true;
    instances.castShadow = shadows;
    parent.add(instances);
    return instances;
  }

  function segment(data, a, b, r0, r1, tone) {
    const from = new THREE.Vector3(...a), to = new THREE.Vector3(...b);
    const vector = to.clone().sub(from);
    const length = vector.length();
    const q = new THREE.Quaternion().setFromUnitVectors(up, vector.normalize());
    const p = from.lerp(to, .5);
    data.push([p.x, p.y, p.z, r0, length, r1, q, tone]);
  }

  const grasses = shape(group, new THREE.PlaneGeometry(44, 44).rotateX(-Math.PI / 2), mat(RURAL.grass), 0, 0, 0);
  grasses.name = 'market-verge';
  grasses.receiveShadow = true;
  grasses.raycast = skipRaycast;

  const groundPoints = [], groundColors = [];
  function patch(x, z, w, d, height, tone, alpha, angle = 0, twist = .06) {
    const rgb = new THREE.Color(tone);
    const count = 32;
    const ring = (scale, index) => {
      const t = index * Math.PI * 2 / count;
      const wobble = 1 + twist * (Math.sin(t * 3 + x) + .63 * Math.cos(t * 7 + z));
      const xp = w * Math.cos(t) * wobble * scale, zp = d * Math.sin(t) * wobble * scale;
      return [x + xp * Math.cos(angle) - zp * Math.sin(angle), z + xp * Math.sin(angle) + zp * Math.cos(angle)];
    };
    const point = ([px, pz], opacity) => {
      groundPoints.push(px, height, pz);
      groundColors.push(rgb.r, rgb.g, rgb.b, opacity);
    };
    for (let i = 0; i < count; i++) {
      const a = ring(.74, i), b = ring(.74, i + 1), c = ring(1, i), d = ring(1, i + 1);
      point([x, z], alpha); point(b, alpha); point(a, alpha);
      point(a, alpha); point(b, alpha); point(c, 0);
      point(c, 0); point(b, alpha); point(d, 0);
    }
  }
  patch(-4.7, -2.25, 5.1, .92, .004, RURAL.earth, .85, .20);
  patch(.68, -.42, 4.72, 2.55, .006, RURAL.earth, .91, .26, .1);
  patch(.94, -.67, 3.7, 1.54, .008, RURAL.worn, .38, .28);
  patch(3.44, 2.91, 1.34, 1.65, .009, '#818b5b', .34, .64);
  patch(2.87, 2.65, 2.03, .95, .010, '#5d724e', .16, -.24);
  patch(1.79, .045, .80, .47, .011, '#7a5d3b', .27);
  patch(3.32, 1.18, .79, .40, .011, '#7a5d3b', .23);
  for (let n = 0; n < 14; n++) {
    const edge = n % 2 ? 1 : -1;
    patch(-2.6 + n * .46, .04 + edge * (1.53 + .32 * rand()) + (n - 5) * .17,
      .3 + rand() * .47, .15 + rand() * .23, .012 + n * .0001, n % 3 ? '#899b66' : '#b1b978', .19 + rand() * .16, rand());
  }
  const groundDetails = new THREE.BufferGeometry();
  groundDetails.setAttribute('position', new THREE.Float32BufferAttribute(groundPoints, 3));
  groundDetails.setAttribute('color', new THREE.Float32BufferAttribute(groundColors, 4));
  groundDetails.computeVertexNormals();
  const earthPaint = shape(group, groundDetails, mat('#ffffff', {
    vertexColors: true, transparent: true, depthWrite: false, side: THREE.DoubleSide,
  }), 0, 0, 0);
  earthPaint.name = 'market-road-and-worn-earth';
  earthPaint.receiveShadow = true;
  earthPaint.raycast = skipRaycast;

  const roots = [], crowns = [], trim = [], rocks = [], weeds = [];
  const treeHeight = .71;
  const lower = ([x, y, z]) => [x, y * treeHeight, z];
  const tr = [3.9, 0, 3.09], branches = [
    [tr, [3.83, 1.94, 3.12], .31, .30, '#735940'],
    [[3.83, 1.68, 3.12], [3.59, 2.94, 2.94], .23, .20, '#80664b'],
    [[3.85, 1.63, 3.12], [4.72, 2.70, 3.33], .16, .14, '#8d6e4f'],
    [[3.80, 1.74, 3.16], [3.18, 2.73, 3.77], .16, .14, '#795c41'],
    [[3.83, 2.13, 3.13], [3.61, 2.91, 2.36], .105, .105, '#8a6b4a'],
    [[4.35, 2.37, 3.26], [4.83, 2.97, 3.78], .08, .074, '#936f4b'],
    [[3.9, .25, 3.09], [3.49, .027, 2.8], .16, .12, '#826648'],
    [[3.88, .27, 3.11], [3.48, .021, 3.53], .14, .11, '#806549'],
    [[3.92, .22, 3.06], [4.25, .014, 2.79], .13, .12, '#8a6949'],
  ];
  branches.forEach(([a, b, r0, r1, tone]) => segment(roots, lower(a), lower(b), r0, r1, tone));
  if(!treeArtEnabled()) batch(group, 'camphor-trunk-and-roots', timber, roots, { shadows: true });
  const treeTop = [
    [3.61, 3.01, 2.94, .89, .74, .82, '#748960'], [4.40, 3.05, 3.26, .92, .62, .84, '#6c8659'],
    [3.18, 3.02, 3.65, .77, .55, .77, '#839567'], [3.64, 3.04, 2.39, .69, .57, .71, '#81976a'],
    [4.16, 3.55, 3.11, .76, .61, .65, '#8ca16b'], [3.52, 3.55, 3.38, .81, .62, .77, '#93a66e'],
    [4.75, 3.30, 3.54, .64, .57, .69, '#8b9f64'], [3.29, 3.38, 2.54, .66, .43, .58, '#91a470'],
    [4.15, 3.02, 2.42, .68, .45, .64, '#789160'], [4.31, 3.18, 3.80, .69, .57, .82, '#7c955f'],
    [3.16, 3.49, 3.11, .62, .5, .58, '#9cad77'], [4.48, 3.79, 3.54, .55, .43, .51, '#9cac72'],
  ];
  for (const [x, y, z, w, h, d, tone] of treeTop) crowns.push([x, y * treeHeight, z, w, h * treeHeight, d, rand() * 3, tone]);
  for (let n = 0; n < 15; n++) {
    const [x, y, z, w, h, d] = treeTop[n % treeTop.length], a = rand() * 6.29;
    crowns.push([x + Math.cos(a) * w * .69, (y + .18 + rand() * h * .23) * treeHeight, z + Math.sin(a) * d * .69,
      .22 + rand() * .24, (.12 + rand() * .19) * treeHeight, .23 + rand() * .23, a, ['#a8b67b', '#94aa73', '#869e66', '#9fb47e'][n % 4]]);
  }
  if(treeArtEnabled())group.add(makeVillageTreeLayer(THREE,[
    {x:tr[0],y:tr[1],z:tr[2],h:2.99,crown:1.30,trunkRadius:.25,lowerCrown:.47,form:'camphor',seed:73117},
  ],{name:'树木-晒场老樟树',shadow:true}));
  else batch(group, 'camphor-crown', canopy, crowns, { shadows: true });

  for (const [x, z, size] of [[-2.24, -.48, .14], [-1.72, .43, .17], [-1.2, .65, .13], [-.2, 1.4, .12], [2.2, -1.54, .15],
    [2.64, -1.32, .155], [3.28, -1.03, .14], [3.11, 2.63, .18], [4.46, 2.95, .18], [4.07, 3.55, .24], [3.41, 3.6, .24], [4.84, 2.52, .18]]) {
    for (let n = 0; n < 4; n++) {
      rocks.push([x + (rand() - .5) * size * 1.6, .025, z + (rand() - .5) * size, size * (.38 + rand() * .62), .031 + rand() * .048,
        size * .66, rand() * 6.28, ['#a39a80', '#b5aa8b', '#958d78', '#bcaf94'][n]]);
    }
  }
  batch(group, 'stones-at-the-edge-of-the-clearing', flint, rocks);
  for (const [x, z, size] of [[-4, -.31, .16], [-3.1, .13, .21], [-2.6, .34, .17], [-.93, 1.23, .21], [.19, 1.95, .28],
    [1.26, 2.33, .22], [2.65, 2.71, .28], [3.2, 3.31, .25], [4.66, 3.53, .34], [5.12, 2.11, .23], [4.68, .25, .19],
    [3.78, -1.3, .17], [2.71, -1.71, .15], [.36, -2.72, .12], [-1.53, -3.36, .14], [-3.81, -3.51, .18]]) {
    for (let n = 0; n < 5; n++) weeds.push([x + (rand() - .5) * size * .72, .017, z + (rand() - .5) * size * .74,
      size * (.52 + rand() * .26), size * (.69 + rand() * .8), size * .7, rand() * 6.28,
      ['#7a8a54', '#819657', '#688758', '#a0a974', '#889465'][n]]);
  }
  batch(group, 'market-dry-grass', leaf, weeds, { material: leafMat });

  // 桌腿、拉档和不同长短的木板留在原地，货架是可收起的。
  function counter(x, z, width, depth, height, main) {
    for (let i = 0; i < 4; i++) {
      const zz = z - depth * .38 + i * depth * .253;
      trim.push([x + .019 * Math.sin(i * 6), height, zz, width - .019 * i, .075, depth * .245, .007 * Math.sin(i + 2),
        ['#b18a5c', '#bb9669', '#ac875c', '#b99061'][i]]);
    }
    for (const side of [-1, 1]) {
      trim.push([x + side * (width / 2 - .105), height - .10, z, .078, .148, depth - .09, 0, '#9c714c']);
      for (const end of [-1, 1]) trim.push([x + side * (width / 2 - .105), (height - .06) * .5, z + end * (depth / 2 - .078),
        .071, height - .06, .071, side * end * .056, '#866749']);
      trim.push([x, height - .085, z + side * (depth / 2 - .078), width - .13, .111, .062, 0, '#95714e']);
      if (main) trim.push([x, .235, z + side * (depth / 2 - .083), width - .213, .043, .043, 0, '#8e6b4c']);
    }
  }
  counter(1.795, .02, 1.29, .79, .62, true);
  counter(3.34, 1.17, 1.43, .64, .49, false);
  batch(pickTarget, 'planked-tables-and-legs', box, trim, { shadows: true });
  // 只贴着桌面与小牌放点选代理，不拿透明墙挡住路。
  const pickMat = new THREE.MeshBasicMaterial({ visible: false });
  shape(pickTarget, box, pickMat, 1.795, .435, .02, 1.29, .72, .79);
  shape(pickTarget, box, pickMat, 3.34, .378, 1.17, 1.43, .64, .64);

  const poles = [];
  for (const x of [1.22, 2.37]) {
    segment(poles, [x, .011, .35], [x + .027, 1.97, .35], .035, .036, '#88704f');
    segment(poles, [x, .011, -.32], [x - .033, 1.74, -.32], .036, .037, '#9f814f');
    segment(poles, [x - .038, 1.74, -.44], [x + .03, 1.99, .45], .027, .027, '#ad8955');
  }
  segment(poles, [1.04, 1.746, -.35], [2.54, 1.746, -.35], .03, .027, '#967346');
  segment(poles, [1.07, 1.969, .405], [2.54, 1.969, .405], .029, .029, '#98774a');
  batch(group, 'bamboo-posts', timber, poles, { shadows: true });

  // 棚布在中间略松，前边缘带一点细竖纹。收市时与货品一同收走。
  const clothVertices = [], clothColors = [];
  const clothSpec = { left: 1.022, width: 1.555, front: -.487, back: .477 };
  const threadTones = ['#d5c097', '#c9b58b', '#d9c6a0', '#83978b', '#8c9d8b', '#d9c6a0', '#cbb58c', '#d7c5a2'];
  const dye = (tone, multiplier, vector) => {
    const c = new THREE.Color(tone).multiplyScalar(multiplier);
    clothVertices.push(...vector);
    clothColors.push(c.r, c.g, c.b);
  };
  const cloth = (u, v, hem = false) => {
    const x = clothSpec.left + u * clothSpec.width;
    const sway = Math.sin(u * Math.PI * 3) * .017, z = clothSpec.front + v * (clothSpec.back - clothSpec.front) + (1 - v) * sway;
    const y = 1.746 + .245 * v - .085 * Math.sin(Math.PI * v) * Math.sin(Math.PI * u) + .033 * Math.sin(u * Math.PI * 3) * (1 - v) - (hem ? .11 + .015 * Math.sin(u * Math.PI * 8) : 0);
    return [x, y, z];
  };
  for (let i = 0; i < 32; i++) {
    const u0 = i / 32, u1 = (i + 1) / 32;
    const tone = threadTones[Math.floor(i / 4)];
    const shade = .96 + .04 * Math.cos(Math.PI * i * .45);
    for (let j = 0; j < 5; j++) {
      const a = cloth(u0, j / 5), b = cloth(u1, j / 5), c = cloth(u0, (j + 1) / 5), d = cloth(u1, (j + 1) / 5);
      [a, c, b, b, c, d].forEach(p => dye(tone, shade, p));
    }
    const a = cloth(u0, 0), b = cloth(u1, 0), c = cloth(u0, 0, true), d = cloth(u1, 0, true);
    [a, b, c, b, d, c].forEach(p => dye(tone, shade * .91, p));
  }
  const fabricGeo = new THREE.BufferGeometry();
  fabricGeo.setAttribute('position', new THREE.Float32BufferAttribute(clothVertices, 3));
  fabricGeo.setAttribute('color', new THREE.Float32BufferAttribute(clothColors, 3));
  fabricGeo.computeVertexNormals();
  const fabric = shape(openGoods, fabricGeo, mat('#ffffff', { vertexColors: true, side: THREE.DoubleSide }), 0, 0, 0);
  fabric.name = 'market-canvas-awning';
  fabric.castShadow = true;
  fabric.receiveShadow = true;

  const bodies = [], bases = [], rims = [], fruit = [], tags = [], greens = [];
  function basket(x, y, z, rx, height, rz) {
    bodies.push([x, y + height / 2, z, rx, height, rz, 0, '#ac8a57']);
    bases.push([x, y + .022, z, rx * .77, .038, rz * .77, 0, '#c4a171']);
    for (let i = 0; i < 4; i++) {
      const band = .81 + i * .058;
      rims.push([x, y + height * (.21 + i * .24), z, rx * band, .17, rz * band, 0, i % 2 ? '#c7a574' : '#967446']);
    }
  }
  basket(1.43, .659, -.088, .197, .117, .173);
  basket(1.865, .659, -.058, .235, .145, .22);
  basket(2.24, .659, .13, .163, .12, .156);
  basket(3.16, .527, 1.16, .205, .142, .20);
  const tones = { tomato: ['#d27860', '#bf6151', '#c66b51'], green: ['#638551', '#859b65', '#719659'] };
  for (let i = 0; i < 8; i++) {
    const t = i * 2.399, r = Math.sqrt(i / 8) * .123, y = .791 + rand() * .042;
    fruit.push([1.43 + Math.cos(t) * r, y, -.088 + Math.sin(t) * r, .060, .052 + rand() * .014, .057, t, tones.tomato[i % 3]]);
    greens.push([1.43 + Math.cos(t) * r, y + .039, -.088 + Math.sin(t) * r, .032, .032, .03, t, '#64804e']);
  }
  for (let i = 0; i < 14; i++) {
    const t = i * 2.399, r = Math.sqrt(i / 14) * .17;
    greens.push([1.865 + Math.cos(t) * r, .766 + rand() * .034, -.058 + Math.sin(t) * r, .147, .158 + rand() * .044, .15, t, tones.green[i % 3]]);
  }
  for (const [x, z, tilt, body] of [[2.178, .104, .65, '#e5c597'], [2.31, .117, -.43, '#ccaf7d'], [2.242, .194, .15, '#e8cfad']]) {
    fruit.push([x, .804, z, .058, .09, .05, tilt, body]);
    tags.push([x, .888, z, .066, .025, .025, tilt, '#ba996c']);
  }
  for (let i = 0; i < 4; i++) {
    tags.push([3.71 + .016 * i, .557 + i * .055, 1.18 - i * .012, .354 - .025 * i, .047, .16, .10 + i * .026,
      ['#af8b61', '#c7a578', '#a8855d', '#d0ac79'][i]]);
  }
  for (let i = 0; i < 4; i++) {
    const x = 3.033 + i * .077, z = 1.13 + i % 2 * .045;
    fruit.push([x, .68 + (i % 2) * .014, z, .094, .022, .04, 1.63, i % 2 ? '#8ea9a5' : '#9eb8ac']);
    fruit.push([x, .676, z + .092, .041, .016, .034, .44, '#769792']);
  }
  batch(openGoods, 'wicker-basket-sides', weave, bodies, { material: wickerMat });
  batch(openGoods, 'wicker-basket-bases', trayBase, bases);
  batch(openGoods, 'wicker-basket-rims', hoop, rims);
  batch(openGoods, 'vegetables-seeds-and-fish', round, fruit);
  batch(openGoods, 'greens-and-stems', leaf, greens, { material: leafMat });
  batch(openGoods, 'stacked-wood-and-seed-ties', box, tags);

  const wood = mat('#a7845e'), grain = mat('#c6a078');
  shape(pickTarget, box, wood, 1.405, .403, -.412, .50, .219, .077);
  shape(pickTarget, box, grain, 1.405, .423, -.454, .498, .022, .012).raycast = skipRaycast;
  const signPole = shape(pickTarget, box, wood, 1.143, .593, -.358, .062, 1.18, .061);
  signPole.rotation.z = -.043;
  const signBoard = shape(pickTarget, box, mat('#b48b60'), 1.236, 1.18, -.385, .66, .337, .059);
  signBoard.rotation.z = -.029;

  const getPaper = (title, bg, ink) => {
    if (typeof document === 'undefined') return null;
    const canvas = document.createElement('canvas');
    canvas.width = 256; canvas.height = 104;
    const g = canvas.getContext('2d');
    if (!g) return null;
    g.fillStyle = bg; g.fillRect(4, 4, canvas.width - 8, canvas.height - 8);
    g.strokeStyle = ink; g.globalAlpha = .23; g.lineWidth = 2;
    g.strokeRect(10, 10, canvas.width - 20, canvas.height - 20);
    g.globalAlpha = 1; g.fillStyle = ink; g.textAlign = 'center'; g.textBaseline = 'middle';
    g.font = "bold 76px 'PingFang SC', 'Microsoft YaHei', sans-serif";
    g.fillText(title, canvas.width / 2, 54, canvas.width - 38);
    const texture = new THREE.CanvasTexture(canvas);
    texture.colorSpace = THREE.SRGBColorSpace;
    return texture;
  };
  const signFace = new THREE.PlaneGeometry(1, 1).rotateY(Math.PI);
  const openSign = getPaper('开集', '#e8dcb5', '#3a5945');
  const closedSign = getPaper('收摊', '#e5d5b1', '#6c4936');
  const signMaterial = closedSign ? new THREE.MeshBasicMaterial({ map: closedSign, transparent: true, alphaTest: .15 }) : null;
  if (signMaterial) {
    const signPaper = shape(pickTarget, signFace, signMaterial, 1.236, 1.18, -.417, .634, .311, 1);
    signPaper.rotation.z = -.029;
  }

  const closedGoods = new THREE.Group();
  closedGoods.name = 'market-closed-packed-materials';
  group.add(closedGoods);
  if (outdoorKit) addMarketVillageEdge(outdoorKit, group, closedGoods);

  let trading = false;
  openGoods.visible = false;
  function update(open) {
    const next = !!open;
    if (next === trading) return;
    trading = next;
    openGoods.visible = trading;
    closedGoods.visible = !trading;
    if (signMaterial) signMaterial.map = trading ? openSign : closedSign;
  }

  return { group, pickTarget, update, describe: () => ({
    open: trading, goodsVisible: openGoods.visible, spot: { ...spot },
    sign: trading ? '开集' : '收摊', footprints: MARKET_FOOTPRINTS,
  }) };
}
