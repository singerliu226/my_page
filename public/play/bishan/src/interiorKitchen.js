import { WALL_T, wallSegments } from './world.js';

const COLORS = {
  oak: '#b18a59', endGrain: '#876448', wornOak: '#c7a271', darkOak: '#816144',
  wicker: '#ab8249', wickerLight: '#c59e62', bark: '#82674d', logEnd: '#ccb180',
  pottery: '#b18457', clayFoot: '#80624f', buffClay: '#c09367', glaze: '#87988a',
  enamel: '#efe6d1', blueRim: '#657d7e', iron: '#6b7064', metal: '#7c8176',
  stone: '#d4c9ae', water: '#91a9a5', cloth: '#a29d7a', seam: '#ceb99a',
};
const NO_HIT = () => {};

function kit(THREE, name, textures = {}) {
  const root = new THREE.Group();
  root.name = `kitchen-interior:${name}`;
  root.userData.part = name;
  const materials = new Map();
  function material(key) {
    if (materials.has(key)) return materials.get(key);
    const mapSource = key === 'woodMap' ? textures.wood : key === 'plasterMap' ? textures.wall : null;
    let map = null;
    if (mapSource?.isTexture) {
      map = mapSource.clone();
      map.wrapS = map.wrapT = THREE.ClampToEdgeWrapping;
      map.offset.set(0, 0); map.repeat.set(1, 1); map.needsUpdate = true;
    }
    const color = key === 'woodMap' ? (map ? '#e2c7a2' : COLORS.wornOak)
      : key === 'plasterMap' ? (map ? '#d8c5ab' : '#d8c8ae') : (COLORS[key] ?? key);
    const ceramic = ['pottery', 'buffClay', 'glaze', 'enamel', 'blueRim'].includes(key);
    const metal = ['iron', 'metal'].includes(key);
    const mat = new THREE.MeshStandardMaterial({ color, map, roughness: ceramic ? .70 : metal ? .77 : .94,
      metalness: metal ? .18 : 0 });
    materials.set(key, mat);
    return mat;
  }
  function add(id, geo, key, x, y, z) {
    const mesh = new THREE.Mesh(geo, material(key));
    mesh.name = `${root.name}:${id}`;
    mesh.position.set(x, y, z);
    mesh.userData.part = id;
    mesh.castShadow = mesh.receiveShadow = true;
    root.add(mesh);
    return mesh;
  }
  const box = (id, w, h, d, key, x, y, z) => add(id, new THREE.BoxGeometry(w, h, d), key, x, y, z);
  const disk = (id, r, h, key, x, y, z, lower = r) => add(id,
    new THREE.CylinderGeometry(r, lower, h, 20), key, x, y, z);
  const turn = (id, points, key, x, y, z) => add(id,
    new THREE.LatheGeometry(points.map(([r, a]) => new THREE.Vector2(r, a)), 24), key, x, y, z);
  const rim = (id, radius, tube, key, x, y, z, oval = 1) => {
    const mesh = add(id, new THREE.TorusGeometry(radius, tube, 6, 24), key, x, y, z);
    mesh.rotation.x = -Math.PI / 2;
    mesh.scale.y = oval;
    return mesh;
  };
  const rod = (id, a, b, ra, rb, key, fac = 9) => {
    const start = new THREE.Vector3(...a), end = new THREE.Vector3(...b);
    const delta = end.clone().sub(start), center = start.clone().addScaledVector(delta, .5);
    const mesh = add(id, new THREE.CylinderGeometry(rb, ra, delta.length(), fac), key, ...center.toArray());
    mesh.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), delta.normalize());
    return mesh;
  };
  return { root, add, box, disk, turn, rim, rod };
}

function bowl(k, id, x, y, z, radius, { body = 'enamel', edge = 'blueRim', wide = false } = {}) {
  const h = radius * (wide ? .39 : .56), r = radius;
  k.turn(id, [[0, 0], [r * .46, 0], [r * .48, h * .15], [r * .71, h * .40],
    [r * .92, h * .73], [r, h], [r * .92, h], [r * .83, h * .72],
    [r * .65, h * .45], [r * .36, h * .25], [0, h * .25]], body, x, y, z);
  k.rim(`${id}-lip`, r * .97, Math.min(.005, r * .044), edge, x, y + h, z);
  return h;
}

function jar(k, name, x, y, z, r, h, body, closed = 'wornOak', interactive = false) {
  // 米缸揭盖后能看见陶口与内壁；缸内不额外生成可拿取的米。
  const mouth = interactive && name === 'rice-jar'
    ? [[r * .65, h * .94], [r * .63, h * .88], [r * .85, h * .64], [r * .81, h * .38], [r * .63, h * .20], [0, h * .20]]
    : [[0, h * .94]];
  k.turn(`${name}-wall`, [[0, 0], [r * .62, 0], [r * .70, h * .043], [r * .82, h * .21],
    [r * .97, h * .48], [r, h * .67], [r * .94, h * .83], [r * .76, h * .89],
    [r * .75, h * .94], ...mouth], body, x, y, z);
  k.rim(`${name}-foot-band`, r * .70, .008, 'clayFoot', x, y + h * .043, z);
  k.rim(`${name}-shoulder-band`, r * .96, .007, 'buffClay', x, y + h * .744, z);
  k.disk(`${name}-lid`, r * .84, h * .04, closed, x, y + h * .95, z, r * .89);
  k.disk(`${name}-lid-knob`, r * .16, h * .052, closed, x, y + h * .982, z, r * .22);
}

function firewood(k, f) {
  const x = -.255 * f.w, z = -.077 * f.d, r = .234, oval = .79;
  const y = .018, top = .211;
  const body = k.turn('wood-basket-weave', [[0, y], [r * .79, y], [r * .86, .046],
    [r * .93, .106], [r, top], [r * .93, top], [r * .84, .12], [r * .73, .052], [0, .052]], 'wicker', x, 0, z);
  body.scale.z = oval;
  for (const [i, yy, rr] of [[0, .07, .872], [1, .106, .93], [2, .145, .957], [3, .185, .983], [4, top, 1]]) {
    k.rim(`wood-basket-braid-${i}`, r * rr, i === 4 ? .012 : .004, 'wickerLight', x, yy, z, oval);
  }
  for (const [i, dz, yy, dx, length] of [[0, -.081, .172, -.006, .345], [1, .055, .163, .019, .329],
    [2, -.009, .241, .010, .365], [3, .093, .207, -.019, .303], [4, -.048, .267, -.027, .289]]) {
    const a = [x - length / 2 + dx, yy, z + dz - .055], b = [x + length / 2 + dx, yy + .020, z + dz + .025];
    const radius = i % 2 ? .032 : .044;
    k.rod(`firewood-${i}`, a, b, radius, radius * .83, 'bark', 7);
    k.rod(`firewood-cut-${i}`, [a[0] - .004, a[1], a[2] - .001], a, radius * .90, radius * .90, 'logEnd', 7);
  }
}

function counter(k, f) {
  const { w, d, h } = f;
  // 米缸较大，清水罐放在备菜台下，不加另一个地面物件。
  firewood(k, f);
  jar(k, 'water-jar', w * .289, .022, d * .045, .150, .341, 'glaze', 'enamel');
  k.box('chopping-board', .338, .025, .213, 'woodMap', .071, h + .013, -.042).rotation.y = -.10;
  k.box('board-worn-edge', .294, .007, .012, 'logEnd', .081, h + .025, -.143).rotation.y = -.10;
  bowl(k, 'used-enamel-bowl', -.35, h + .003, .023, .111);
  k.box('dishcloth', .269, .030, .176, 'cloth', w * .309, h + .016, d * .06).rotation.y = .08;
  const seam = k.box('dishcloth-fold', .236, .013, .018, 'seam', w * .314, h + .033, d * .06 - .055);
  seam.rotation.y = .08;
  // 原来台上没有中空的碗，调用方可以省掉旧占位砧板和实心圆柱。
  k.root.userData.replaceProps = true;
}

function rack(k, f) {
  const { w, d, h } = f, x = w / 2 - .033;
  for (const sx of [-1, 1]) {
    for (const sz of [-1, 1]) {
      k.box(`bowl-rack-upright-${sx}-${sz}`, .047, h - .007, .042, 'oak', sx * x, h / 2, sz * (d / 2 - .027));
    }
    k.box(`bowl-rack-side-${sx}`, .032, .12, d - .020, 'darkOak', sx * (x - .014), h - .163, 0);
  }
  for (const [i, y] of [h * .31, h * .61, h * .88].entries()) {
    for (const sz of [-1, 1]) k.box(`bowl-rack-plank-${i}-${sz}`, w - .08, .033, d * .405, 'woodMap', 0, y, sz * d * .250);
    k.box(`bowl-rack-back-${i}`, w - .043, .055, .028, 'darkOak', 0, y + .009, d / 2 - .021);
  }
  bowl(k, 'upper-bowl-green', -.205, h * .88 + .018, -.005, .101, { body: 'glaze', edge: 'enamel' });
  bowl(k, 'upper-enamel-bowl', .039, h * .88 + .018, -.008, .104);
  bowl(k, 'upper-bamboo-plate', .246, h * .88 + .018, .013, .090, { body: 'wickerLight', edge: 'wicker', wide: true });
  bowl(k, 'draining-bowl', -.156, h * .61 + .018, .009, .109, { edge: 'glaze' });
  bowl(k, 'second-draining-bowl', -.152, h * .61 + .055, .009, .096, { edge: 'blueRim' });
  k.box('bowl-rack-lower-board', .265, .028, .171, 'wornOak', .11, h * .31 + .030, 0);
  k.root.userData.replaceBody = true;
}

function stoneSink(k, f, interactive) {
  const { w, d } = f;
  // 盆沿在原口的四边，盆心仍为空；摆件不靠行走的一侧越界。
  for (const z of [-d * .334, d * .334]) k.box(`stone-sink-rim-z-${z}`, w * .832, .025, .027, 'stone', 0, .827, z);
  for (const x of [-w * .403, w * .403]) k.box(`stone-sink-rim-x-${x}`, .027, .025, d * .643, 'stone', x, .827, 0);
  const water = k.box('thin-water-surface', w * .748, .003, d * .608, 'water', 0, .821, .002);
  const x = -w * .30;
  k.rod('tap-bend', [x, 1.061, 0], [x + .107, 1.061, .055], .021, .018, 'metal');
  const outlet = [x + .107, 1.025, .055];
  k.rod('tap-nozzle', [x + .107, 1.061, .055], outlet, .018, .016, 'metal');
  k.rod('tap-handle', [x - .048, 1.083, 0], [x + .042, 1.083, 0], .013, .013, 'metal');
  if (interactive) {
    // 用二期原龙头的实际出水口、水面来接流水，避免把水画到旧一期的位置。
    k.root.userData.flow = { outlet, surfaceY: water.position.y + water.geometry.parameters.height / 2 };
  }
}

/** 家具原点仍为底面中心；返回组由调用方沿用原 ID、坐标与旋转。 */
export function dressKitchen(THREE, f, textures = {}, interactive = false) {
  if (!f || !['stove', 'counter', 'sink', 'bowlrack', 'ricejar'].includes(f.id)) return null;
  const k = kit(THREE, f.id, textures);
  if (f.id === 'counter') counter(k, f);
  else if (f.id === 'sink') stoneSink(k, f, interactive);
  else if (f.id === 'bowlrack') rack(k, f);
  else if (f.id === 'ricejar') {
    jar(k, 'rice-jar', 0, .014, 0, Math.min(f.w, f.d) / 2 - .009, f.h - .019, 'pottery', 'wornOak', interactive);
    k.root.userData.replaceBody = true;
  } else {
    // 只放一只矮搪瓷碟在灶台边，铁锅和火口的开孔保留原样。
    bowl(k, 'stove-seasoning-dish', f.w * .393, f.h * .9723, f.d * .14, .091,
      { edge: 'blueRim', wide: true });
  }
  if (!k.root.userData.replaceBody) k.root.traverse(obj => { if (obj.isMesh) obj.raycast = NO_HIT; });
  return k.root;
}

/** 只贴灶后的实墙；墙改成窗门或移离灶台时，不悬挂。 */
export function makeStoveWall(THREE, world, textures = {}) {
  const stove = world?.furniture?.find(f => f.id === 'stove');
  const room = world?.house?.rooms?.find(r => r.id === 'kitchen');
  if (!stove || !room || stove.rot !== 0) return null;
  const south = room.rect[3];
  if (Math.abs(south - stove.z - stove.d / 2) > .35) return null;
  const x = stove.x + .40;
  const wall = wallSegments(world.house).find(s => s.axis === 'x' && s.kind === 'wall'
    && s.z0 === south && s.x0 + .30 <= x && s.x1 - .30 >= x);
  if (!wall) return null;

  const k = kit(THREE, 'stove-wall', textures);
  k.root.position.set(x, 0, south - WALL_T / 2);
  k.root.userData.wallSegmentId = wall.id;
  // 墙内面为局部 Z=0；防溅灰面与挂件都在灶后，不伸入过道。
  k.box('stove-backsplash', .665, .462, .022, 'plasterMap', 0, 1.109, -.012);
  k.box('stove-backsplash-sill', .665, .024, .028, 'stone', 0, .887, -.016);
  k.box('utensil-rack', .631, .068, .045, 'woodMap', 0, 1.470, -.030);
  for (const dx of [-.233, -.040, .160]) {
    k.rod(`utensil-peg-${dx}`, [dx, 1.465, -.049], [dx, 1.465, -.089], .010, .010, 'darkOak', 7);
  }
  k.rod('ladle-long-handle', [-.229, 1.472, -.092], [-.201, 1.214, -.105], .011, .014, 'darkOak');
  const ladle = k.turn('rounded-ladle-head', [[0, 0], [.040, .010], [.057, .023], [.056, .035],
    [.052, .035], [.045, .023], [0, .014]], 'darkOak', -.197, 1.198, -.110);
  ladle.rotation.x = -1.28;
  k.box('spatula', .032, .193, .017, 'wornOak', -.043, 1.370, -.091).rotation.z = -.05;
  k.box('spatula-blade', .059, .112, .024, 'oak', -.050, 1.233, -.101).rotation.z = -.05;
  k.rod('towel-loop', [.158, 1.461, -.094], [.174, 1.408, -.090], .007, .007, 'seam');
  k.box('hanging-cloth', .139, .225, .016, 'cloth', .179, 1.306, -.096).rotation.z = .055;
  k.box('hanging-cloth-hem', .130, .021, .020, 'seam', .184, 1.201, -.098).rotation.z = .055;
  k.root.traverse(obj => { if (obj.isMesh) obj.raycast = NO_HIT; });
  return k.root;
}
