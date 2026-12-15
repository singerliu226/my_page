import { STREAM } from './world.js';
import { creekEdgeX } from './ruralOutdoor.js';

const ignoreRaycast = () => {};

export function makeFishingScene(THREE, spot) {
  const group = new THREE.Group();
  group.name = 'creek-fishing';
  group.position.set(spot.x, 0, spot.z);
  const pickTarget = new THREE.Group();
  pickTarget.name = 'fishing-gear';
  if (spot.id) pickTarget.userData.pickId = spot.id;
  group.add(pickTarget);

  const box = new THREE.BoxGeometry(1, 1, 1);
  const stalk = new THREE.CylinderGeometry(.8, 1, 1, 6);
  const stone = new THREE.IcosahedronGeometry(1, 1);
  const round = new THREE.SphereGeometry(1, 12, 8);
  const material = (color, extra = {}) => new THREE.MeshStandardMaterial({
    color, roughness: .87, ...extra,
  });
  const brushed = material('#ffffff');
  const wood = material('#9c6d43');
  const darkWood = material('#705136');
  const bamboo = material('#a7783b');
  const braid = material('#c5a672');
  const rotation = new THREE.Quaternion();
  const v = new THREE.Vector3();
  const up = new THREE.Vector3(0, 1, 0);
  const scratch = new THREE.Object3D();
  const tint = new THREE.Color();

  const solid = (parent, geo, mat, x, y, z, w, h, d) => {
    const obj = new THREE.Mesh(geo, mat);
    obj.position.set(x, y, z);
    obj.scale.set(w, h, d);
    obj.receiveShadow = true;
    parent.add(obj);
    return obj;
  };
  const pile = (parent, geo, points, mat = brushed) => {
    const mesh = new THREE.InstancedMesh(geo, mat, points.length);
    points.forEach(([x, y, z, w, h, d, turn, color], i) => {
      scratch.position.set(x, y, z);
      scratch.rotation.set(0, turn, 0);
      scratch.scale.set(w, h, d);
      scratch.updateMatrix();
      mesh.setMatrixAt(i, scratch.matrix);
      mesh.setColorAt(i, tint.set(color));
    });
    mesh.instanceMatrix.needsUpdate = true;
    mesh.instanceColor.needsUpdate = true;
    mesh.computeBoundingSphere();
    mesh.raycast = ignoreRaycast;
    mesh.receiveShadow = true;
    parent.add(mesh);
    return mesh;
  };
  const segment = (parent, start, end, radius, mat, geo = stalk) => {
    const middle = start.clone().add(end).multiplyScalar(.5);
    v.subVectors(end, start);
    const len = v.length();
    rotation.setFromUnitVectors(up, v.normalize());
    const obj = solid(parent, geo, mat, middle.x, middle.y, middle.z, radius, len, radius);
    obj.quaternion.copy(rotation);
    return obj;
  };
  const point = (x, y, z) => new THREE.Vector3(x, y, z);

  // 木凳放在站位后侧，竿托在岸沿；中心不盖住玩家接竿的位置。
  pile(pickTarget, box, [
    [-.12, .31, .57, .47, .067, .146, .04, '#b98c5e'],
    [-.12, .31, .727, .47, .067, .146, .04, '#ae8153'],
    [-.28, .144, .60, .058, .289, .063, .12, '#82603e'],
    [.043, .144, .60, .058, .289, .063, -.06, '#7a5939'],
    [-.28, .146, .743, .058, .29, .062, -.09, '#7a5939'],
    [.043, .146, .743, .058, .29, .062, .08, '#82603e'],
    [-.123, .21, .66, .39, .047, .046, .02, '#886341'],
  ]);
  // 只让紧贴凳面的代理参与点选，不用隐形平面盖住岸边。
  solid(pickTarget, box, new THREE.MeshBasicMaterial({ visible: false }),
    -.12, .21, .65, .53, .44, .39);
  const cradleX = .54, cradleZ = .08;
  segment(pickTarget, point(cradleX, .015, cradleZ), point(cradleX, .49, cradleZ), .043, darkWood);
  segment(pickTarget, point(cradleX, .38, cradleZ), point(cradleX - .045, .57, cradleZ - .092), .027, wood);
  segment(pickTarget, point(cradleX, .38, cradleZ), point(cradleX + .022, .58, cradleZ + .092), .026, wood);
  segment(pickTarget, point(cradleX - .023, .487, cradleZ - .054), point(cradleX + .011, .487, cradleZ + .054), .023, darkWood);
  for (const side of [-1, 1]) {
    segment(pickTarget, point(cradleX, .13, cradleZ), point(cradleX - .09, .026, cradleZ + side * .11), .025, darkWood);
  }

  const rod = new THREE.Group();
  rod.name = 'bank-supported-bamboo-rod';
  pickTarget.add(rod);
  const rodPoints = [
    point(.12, .44, .13), point(.68, .542, .08), point(1.12, .647, .025),
    point(1.55, .723, -.035), point(1.88, .742, -.077), point(2.06, .721, -.098),
  ];
  const tip = rodPoints.at(-1);
  rodPoints.slice(1).forEach((end, i) => segment(rod, rodPoints[i], end, .027 - .0043 * i, bamboo));
  segment(rod, rodPoints[0], point(.34, .48, .11), .036, braid);
  [.39, .53, .71, .85].forEach((x, i) => {
    const start = i < 2 ? rodPoints[0] : rodPoints[1], end = i < 2 ? rodPoints[1] : rodPoints[2];
    const ratio = (x - start.x) / (end.x - start.x);
    const pin = start.clone().lerp(end, ratio);
    segment(rod, pin, pin.clone().lerp(end, .035), .03 - .002 * i, darkWood);
  });

  // 漂和线跟随同一挂点；咬钩时漂下沉，水纹留在水面。
  const bob = new THREE.Group();
  bob.name = 'river-bobber';
  group.add(bob);
  const ivory = material('#f6ead5');
  const red = material('#bf5139', { emissive: '#3b1208', emissiveIntensity: .23 });
  const lower = solid(bob, round, ivory, 0, -.017, 0, .075, .086, .075);
  const upper = solid(bob, round, red, 0, .041, 0, .071, .064, .071);
  const stem = solid(bob, stalk, red, 0, .127, 0, .021, .133, .021);
  for (const child of [lower, upper, stem]) child.raycast = ignoreRaycast;
  const nightIvory = material('#eccea2', { emissive: '#b68752', emissiveIntensity: .54 });
  const nightAmber = material('#eab576', { emissive: '#e3a35e', emissiveIntensity: .70 });
  const threadDay = new THREE.Color('#f3efcf');
  const threadNight = new THREE.Color('#a9c4c6');
  // 亮处只贴着漂，不照亮整片水面。
  const reflectionShape = new THREE.RingGeometry(.89, 1, 30, 1, .18, Math.PI * 1.47);
  reflectionShape.rotateX(-Math.PI / 2);
  const reflection = new THREE.Mesh(reflectionShape, new THREE.MeshBasicMaterial({
    color: '#dcbb89', transparent: true, opacity: .28, depthWrite: false,
    polygonOffset: true, polygonOffsetFactor: -1,
  }));
  reflection.name = 'bobber-water-reflection';
  reflection.raycast = ignoreRaycast;
  group.add(reflection);

  const lineGeometry = new THREE.BufferGeometry();
  const linePos = new THREE.BufferAttribute(new Float32Array(9), 3).setUsage(THREE.DynamicDrawUsage);
  lineGeometry.setAttribute('position', linePos);
  const line = new THREE.Line(lineGeometry, new THREE.LineBasicMaterial({
    color: '#f3efcf', opacity: .72, transparent: true, depthWrite: false,
  }));
  line.name = 'bamboo-to-bobber-line';
  line.frustumCulled = false;
  line.raycast = ignoreRaycast;
  group.add(line);

  const ringShape = new THREE.RingGeometry(.83, 1, 28);
  ringShape.rotateX(-Math.PI / 2);
  const rings = [0, 1].map(index => {
    const mesh = new THREE.Mesh(ringShape, new THREE.MeshBasicMaterial({
      color: index ? '#d1e5d3' : '#e5e9bf', transparent: true, opacity: 0, depthWrite: false,
      polygonOffset: true, polygonOffsetFactor: -1,
    }));
    mesh.raycast = ignoreRaycast;
    group.add(mesh);
    return mesh;
  });

  // 不给景物加碰撞；芦苇放在另一段岸沿，不占钓位和回家路牌。
  const waterEdge = STREAM.water.x0 - spot.x;
  const waterPoint = point(Math.max(waterEdge + .75, 2.11), .02, -.23);
  // 夜钓的点击区域固定在水面，漂沉下去后仍能点同一个位置。
  const floatPick = new THREE.Mesh(new THREE.SphereGeometry(.35, 12, 8),
    new THREE.MeshBasicMaterial({ visible: false }));
  floatPick.userData.pickId = 'fishing-float';
  floatPick.position.copy(waterPoint);
  floatPick.position.y += .04;
  group.add(floatPick);
  const waterline = (x, z) => x + creekEdgeX(spot.z + z) - STREAM.water.x0;
  pile(group, stone, [
    [waterEdge - .14, .035, 1.26, .20, .079, .14, .3, '#a6a088'],
    [waterEdge - .06, .025, 1.50, .15, .064, .11, .9, '#919482'],
    [waterEdge + .04, .03, 1.72, .14, .075, .105, -.7, '#a8a68e'],
    [waterEdge - .095, .037, -1.14, .21, .088, .18, -.3, '#878d79'],
    [waterEdge + .018, .051, -1.51, .27, .112, .17, -.9, '#a3a58f'],
    [waterEdge + .093, .026, -1.79, .16, .067, .13, .3, '#a7a58b'],
    [waterEdge + .083, .022, .82, .10, .052, .096, .6, '#a5a78b'],
  ].map(([x, y, z, ...rest]) => [waterline(x, z), y, z, ...rest]));
  const reedMaterial = material('#758556');
  const reedTip = material('#9c824d');
  for (const [x, z, size, bend] of [
    [waterEdge - .02, -1.87, .46, -.11], [waterEdge + .02, -1.74, .54, .02],
    [waterEdge + .04, -1.64, .36, .095], [waterEdge - .045, 1.86, .49, .065],
    [waterEdge + .06, 1.96, .41, -.055],
  ]) {
    const bankX = waterline(x, z);
    const top = point(bankX + bend, size, z + bend * .24);
    const base = point(bankX, .02, z);
    segment(group, base, top, .016, reedMaterial).raycast = ignoreRaycast;
    segment(group, top.clone().lerp(base, .42), top.clone().add(point(-.10, -.035, .12)), .015, reedMaterial).raycast = ignoreRaycast;
    segment(group, top, top.clone().add(point(bend *.26, .077, 0)), .032, reedTip).raycast = ignoreRaycast;
  }
  const meadow = [];
  for (const [x, z, h] of [
    [waterEdge - .29, -2.96, .18], [waterEdge - .32, -1.76, .17],
    [waterEdge - .31, 1.71, .14], [waterEdge - .51, 2.78, .21],
  ]) {
    for (let i = 0; i < 4; i++) {
      const angle = i * 2.4 + z;
      const height = h * (.75 + i * .1);
      meadow.push([waterline(x, z) + .056 * Math.cos(angle), .009, z + .054 * Math.sin(angle),
        .065, height, .10, angle, ['#818a53', '#657c51', '#8e945e', '#798b59'][i]]);
    }
  }
  const blade = new THREE.BufferGeometry();
  blade.setAttribute('position', new THREE.Float32BufferAttribute([
    -.36, 0, 0, .35, 0, 0, -.22, .60, .16, .28, .64, .20, .67, 1, .58,
  ], 3));
  blade.setIndex([0, 1, 2, 2, 1, 3, 2, 3, 4]);
  blade.computeVertexNormals();
  pile(group, blade, meadow, material('#ffffff', { side: THREE.DoubleSide }));

  let elapsed = 0;
  let cueTime = 0;
  let lastPhase = '';
  let lastNight = false;
  const reducedMotion = typeof window !== 'undefined'
    ? window.matchMedia?.('(prefers-reduced-motion: reduce)')
    : null;

  function update(dt, phase = 'idle', unattended = 'idle', { night = false } = {}) {
    if (night !== lastNight) {
      lastNight = night;
      lower.material = night ? nightIvory : ivory;
      upper.material = stem.material = night ? nightAmber : red;
      line.material.color.copy(night ? threadNight : threadDay);
      line.material.opacity = night ? .55 : .72;
    }
    const step = Number.isFinite(dt) ? Math.max(0, Math.min(dt, .1)) : 0;
    elapsed = (elapsed + step) % 24;
    const cue = phase === 'bite' ? 'bite' : phase === 'waiting' || unattended === 'setting'
      ? 'waiting' : unattended === 'ready' ? 'ready' : 'idle';
    if (cue !== lastPhase) {
      lastPhase = cue;
      cueTime = 0;
    } else {
      cueTime += step;
    }
    const showing = cue !== 'idle';
    line.visible = bob.visible = showing;
    const gentle = !reducedMotion?.matches;
    const biteDepth = night ? .158 : .09;
    const dip = cue === 'bite'
      ? (gentle ? biteDepth * Math.sin(Math.min(1, cueTime * 3.4) * Math.PI * .5) : night ? .148 : .074)
      : 0;
    const wave = gentle ? Math.sin(elapsed * 2.65) * (night ? .009 : .014) : 0;
    bob.position.set(waterPoint.x, waterPoint.y + .035 + wave - dip,
      waterPoint.z + (gentle ? Math.sin(elapsed * .8) * .017 : 0));
    reflection.visible = night && showing && cue !== 'bite';
    if (reflection.visible) {
      reflection.position.set(bob.position.x, waterPoint.y + .009, bob.position.z);
      reflection.scale.set(.187, 1, .142);
    }
    if (showing) {
      const y = bob.position.y + .18;
      linePos.setXYZ(0, tip.x, tip.y, tip.z);
      linePos.setXYZ(1, (tip.x + bob.position.x) * .5, (tip.y + y) * .5 - .033, (tip.z + bob.position.z) * .5 + .027);
      linePos.setXYZ(2, bob.position.x, y, bob.position.z);
      linePos.needsUpdate = true;
    }
    rings.forEach((ring, index) => {
      const ringTime = cueTime - index * .19;
      ring.visible = cue === 'bite' && ringTime >= 0 && (gentle ? ringTime < 1.36 : index === 0);
      if (!ring.visible) return;
      const t = gentle ? Math.min(1, ringTime / 1.36) : .45;
      ring.position.set(waterPoint.x, waterPoint.y + .008 + .002 * index, bob.position.z);
      ring.scale.setScalar(.125 + (1 - (1 - t) ** 2) * (.31 + index * .06));
      ring.material.opacity = (.66 - index * .13) * (1 - t * .9);
    });
  }
  update(0);

  return { group, pickTarget, floatPick, update };
}
