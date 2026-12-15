// 白天在院门两边的篱笆上歇脚。主场景决定何时显示，鸟不注册碰撞或点选。
const PERCH = Object.freeze({ x: .82, y: .742, z: -5 });
const FAR_PERCH = Object.freeze({ x: -.72, y: .742, z: -5 });
const SECOND = Object.freeze({ x: 4.15, y: .742, z: -5 });
const PERIOD = 17.4;
const FLIGHT_TIME = .90;
const ARCH_M = .49;
const TAU = Math.PI * 2;
const clamp = x => Math.max(0, Math.min(1, x));
const lerp = (a, b, u) => a + (b - a) * u;
const smooth = u => { u = clamp(u); return u * u * (3 - 2 * u); };
const round = v => +v.toFixed(4);
const ignorePick = () => {};

export function makeYardBirds(THREE) {
  const group = new THREE.Group();
  group.name = 'yard-day-birds';
  group.visible = false;
  const sphere = new THREE.SphereGeometry(1, 9, 7);
  const beakShape = new THREE.ConeGeometry(1, 1, 5);
  const mat = color => new THREE.MeshStandardMaterial({ color, roughness: .88 });
  const belly = mat('#efd6af'), brown = mat('#986446'), cap = mat('#ad7955');
  const wingBrown = mat('#684638'), eye = mat('#302522'), feetMat = mat('#805b46');
  const billMat = mat('#926b4e');
  const wingShape = new THREE.BufferGeometry();
  wingShape.setAttribute('position', new THREE.Float32BufferAttribute([
    0, 0, .056, .096, .009, .010, .186, -.006, -.077,
    .152, -.005, -.118, .096, .003, -.104, .041, .002, -.075, 0, 0, -.045,
  ], 3));
  const feather = ['#ad7955', '#976544', '#6b4939', '#5e4136', '#d3aa7a', '#bd9267', '#ad7955'];
  wingShape.setAttribute('color', new THREE.Float32BufferAttribute(feather.flatMap(rgb => new THREE.Color(rgb).toArray()), 3));
  wingShape.setIndex([0, 1, 4, 0, 4, 5, 0, 5, 6, 1, 2, 3, 1, 3, 4]);
  wingShape.computeVertexNormals();
  const wingsMat = new THREE.MeshStandardMaterial({ vertexColors: true, side: THREE.DoubleSide, roughness: .91 });

  function put(parent, material, x, y, z, sx, sy, sz, shape = sphere) {
    const m = new THREE.Mesh(shape, material);
    m.position.set(x, y, z);
    m.scale.set(sx, sy, sz);
    m.raycast = ignorePick;
    parent.add(m);
    return m;
  }

  function addBird(name, scale) {
    const root = new THREE.Group();
    root.name = name;
    root.scale.setScalar(scale);
    group.add(root);
    const body = new THREE.Group();
    root.add(body);
    put(body, belly, 0, .101, .008, .064, .062, .098);
    put(body, brown, 0, .125, -.027, .064, .049, .087);
    const tail = put(body, wingBrown, 0, .102, -.125, .037, .020, .077);
    tail.rotation.x = .22;
    const head = new THREE.Group();
    head.position.set(0, .157, .075);
    body.add(head);
    put(head, cap, 0, 0, .014, .054, .053, .058);
    put(head, belly, 0, -.020, .044, .036, .030, .032);
    const bill = put(head, billMat, 0, -.006, .078, .016, .039, .016, beakShape);
    bill.rotation.x = Math.PI / 2;
    const spread = [], folded = [];
    const feet = new THREE.Group();
    root.add(feet);
    for (const side of [-1, 1]) {
      put(head, eye, side * .044, .010, .039, .012, .012, .010);
      const tucked = put(body, wingBrown, side * .049, .120, -.025, .029, .030, .079);
      tucked.rotation.x = .18;
      folded.push(tucked);
      const hinge = new THREE.Group();
      hinge.position.set(side * .047, .123, .007);
      const wing = put(hinge, wingsMat, 0, 0, 0, side, 1, 1, wingShape);
      wing.name = side < 0 ? 'left-primary-feathers' : 'right-primary-feathers';
      body.add(hinge);
      spread.push({ hinge, wing, side });
      const foot = put(feet, feetMat, side * .031, .020, .018, .008, .021, .008);
      foot.rotation.x = -.18;
      put(feet, feetMat, side * .031, .006, .031, .012, .005, .024);
    }
    return { root, body, head, tail, spread, folded, feet, phase: 'perched', wingSweep: 0 };
  }

  const active = addBird('yard-sparrow-short-flight', 1);
  const resting = addBird('yard-sparrow-on-rail', .90);
  let elapsed = 0;

  function perch(bird, site, yaw, t, quiet, softenLanding = 0) {
    bird.root.position.set(site.x, site.y, site.z);
    bird.root.rotation.y = yaw;
    bird.body.position.y = -.012 * softenLanding;
    bird.body.rotation.set(softenLanding * .09, 0, 0);
    bird.head.rotation.y = quiet ? 0 : .18 * Math.sin(t * 2.1) + .13 * Math.sin(t * 1.17);
    bird.head.rotation.x = quiet ? 0 : .35 * Math.max(0, Math.sin(t * .79 + .3)) ** 16;
    bird.tail.rotation.x = .22;
    bird.feet.position.y = 0;
    bird.folded.forEach(m => { m.visible = true; });
    bird.spread.forEach(({ hinge }) => { hinge.visible = false; });
    bird.phase = 'perched';
    bird.wingSweep = 0;
  }

  function hopFlight(bird, from, to, u, back) {
    const along = smooth(u);
    const lift = ARCH_M * Math.sin(u * Math.PI);
    bird.root.position.set(lerp(from.x, to.x, along), from.y + lift,
      lerp(from.z, to.z, along) + (back ? -.15 : .17) * Math.sin(u * Math.PI));
    const toward = to.x > from.x ? Math.PI / 2 : -Math.PI / 2;
    bird.root.rotation.y = toward + (back ? -.16 : .16) * Math.sin(TAU * u);
    bird.body.position.y = 0;
    bird.body.rotation.set(-.28 * Math.cos(u * Math.PI), 0, (back ? 1 : -1) * .14 * Math.sin(u * Math.PI));
    bird.head.rotation.set(.11 * Math.sin(u * Math.PI), 0, 0);
    bird.tail.rotation.x = .28 + .19 * Math.sin(u * Math.PI);
    const envelope = smooth(u / .10) * smooth((1 - u) / .16);
    const sweep = .20 + .92 * Math.sin(TAU * 5.5 * u) * envelope;
    bird.folded.forEach(m => { m.visible = false; });
    bird.spread.forEach(({ hinge, wing, side }) => {
      hinge.visible = true;
      hinge.rotation.z = side * sweep;
      hinge.rotation.y = side * .25 * (1 - envelope);
      wing.scale.x = side * lerp(.13, 1, envelope);
    });
    bird.feet.position.y = .045 * envelope;
    bird.phase = u < .22 ? 'launch' : u > .78 ? 'landing' : 'flapping';
    bird.wingSweep = sweep;
  }

  function update({ visible, dt = 0, reducedMotion = false } = {}) {
    group.visible = Boolean(visible);
    if (!group.visible) return;
    if (!reducedMotion && Number.isFinite(dt)) elapsed += Math.max(0, Math.min(.1, dt));
    const t = elapsed % PERIOD;
    if (reducedMotion) perch(active, PERCH, -1.25, 0, true);
    else if (t < 5.0) perch(active, PERCH, lerp(1.2, -Math.PI / 2, smooth((t - 3.9) / .85)), t, false);
    else if (t < 5.0 + FLIGHT_TIME) hopFlight(active, PERCH, FAR_PERCH, (t - 5.0) / FLIGHT_TIME, false);
    else if (t < 11.8) perch(active, FAR_PERCH, lerp(lerp(-Math.PI / 2, -1.25, smooth((t - 5.9) / .45)),
      Math.PI / 2, smooth((t - 10.7) / .83)), t, false, 1 - smooth((t - 5.9) / .21));
    else if (t < 11.8 + FLIGHT_TIME) hopFlight(active, FAR_PERCH, PERCH, (t - 11.8) / FLIGHT_TIME, true);
    else perch(active, PERCH, lerp(Math.PI / 2, 1.2, smooth((t - 12.7) / .45)), t, false, 1 - smooth((t - 12.7) / .21));
    perch(resting, SECOND, -.56, t + 5.3, reducedMotion);
  }

  function describe() {
    return { visible: group.visible, elapsed: round(elapsed), count: group.children.length,
      birds: [active, resting].map(b => ({ phase: b.phase,
        position: b.root.position.toArray().map(round), wingSweep: round(b.wingSweep) })) };
  }

  update({ visible: true, reducedMotion: true });
  group.visible = false;
  return { group, update, describe };
}
