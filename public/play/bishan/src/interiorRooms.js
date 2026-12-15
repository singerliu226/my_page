// 室内摆件用家具局部坐标。摆件随原家具移动，不登记额外占地。
const WOOD = { edge: '#946140', joint: '#79543b', top: '#b38661', worn: '#9a7958' };
const CLOTH = { oat: '#d9c6a4', seam: '#a89173', blue: '#79949b', fold: '#abc0bc' };
const ENAMEL = { cream: '#eee9d6', rim: '#4c7267' };

function workshop(T, root) {
  const materials = new Map();
  const mat = (color, roughness = .86) => {
    const key = color + '/' + roughness;
    if (!materials.has(key)) materials.set(key, new T.MeshStandardMaterial({ color, roughness }));
    return materials.get(key);
  };
  function put(parent, geometry, material, x = 0, y = 0, z = 0) {
    const mesh = new T.Mesh(geometry, typeof material === 'string' ? mat(material) : material);
    mesh.position.set(x, y, z);
    mesh.castShadow = mesh.receiveShadow = true;
    parent.add(mesh);
    return mesh;
  }
  function box(parent, x, y, z, w, h, d, color, soften = 0) {
    const g = new T.BoxGeometry(w, h, d, soften ? 4 : 1, soften ? 4 : 1, soften ? 4 : 1);
    if (soften) {
      const position = g.getAttribute('position');
      const normal = g.getAttribute('normal');
      const p = new T.Vector3(), middle = new T.Vector3(), dir = new T.Vector3();
      const r = Math.min(soften, w / 2 - .0001, h / 2 - .0001, d / 2 - .0001);
      const inner = [w / 2 - r, h / 2 - r, d / 2 - r];
      for (let i = 0; i < position.count; i++) {
        p.fromBufferAttribute(position, i);
        middle.set(
          Math.max(-inner[0], Math.min(inner[0], p.x)),
          Math.max(-inner[1], Math.min(inner[1], p.y)),
          Math.max(-inner[2], Math.min(inner[2], p.z)),
        );
        dir.copy(p).sub(middle).normalize();
        p.copy(middle).addScaledVector(dir, r);
        position.setXYZ(i, p.x, p.y, p.z);
        normal.setXYZ(i, dir.x, dir.y, dir.z);
      }
    }
    return put(parent, g, color, x, y, z);
  }
  const lathe = (parent, x, y, z, points, color, roughness = .86, n = 20) =>
    put(parent, new T.LatheGeometry(points.map(([r, py]) => new T.Vector2(r, py)), n), mat(color, roughness), x, y, z);
  const hoop = (parent, x, y, z, r, size, color, arc = Math.PI * 2, flat = false) => {
    const mesh = put(parent, new T.TorusGeometry(r, size, 6, 18, arc), color, x, y, z);
    if (flat) mesh.rotation.x = -Math.PI / 2;
    return mesh;
  };
  function slanted(parent, a, b, r0, r1, color) {
    const from = new T.Vector3(...a), to = new T.Vector3(...b);
    const d = to.clone().sub(from), p = from.lerp(to, .5);
    const beam = put(parent, new T.CylinderGeometry(r1, r0, d.length(), 8), color, p.x, p.y, p.z);
    beam.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), d.normalize());
    return beam;
  }
  function subgroup(name, x, y, z, yaw = 0) {
    const group = new T.Group();
    group.name = name;
    group.position.set(x, y, z);
    group.rotation.y = yaw;
    root.add(group);
    return group;
  }
  return { T, root, mat, put, box, lathe, hoop, slanted, subgroup };
}

function boardFace(a, wood, y, w, d) {
  if (!wood?.image) return;
  const map = wood.clone();
  map.wrapS = map.wrapT = a.T.ClampToEdgeWrapping;
  map.rotation = Math.PI / 2;
  map.center.set(.5, .5);
  map.repeat.set(1, 1);
  map.offset.set(0, 0);
  map.needsUpdate = true;
  const top = a.put(a.root, new a.T.PlaneGeometry(w, d), new a.T.MeshStandardMaterial({ color: '#d0b08b', map, roughness: .93 }), 0, y, 0);
  top.name = '单块旧板面';
  top.rotation.x = -Math.PI / 2;
  top.castShadow = false;
}

function bowl(a, x, y, z, r) {
  const f = r * .58;
  a.lathe(a.root, x, y, z, [
    [0, .006], [f, .006], [f, .012], [r * .78, r * .22], [r * .95, r * .41],
    [r, r * .56], [r * .95, r * .56], [r * .86, r * .39], [r * .72, r * .21], [0, r * .21],
  ], ENAMEL.cream, .53);
  a.hoop(a.root, x, y + r * .56, z, r * .98, .0035, ENAMEL.rim, Math.PI * 2, true);
}

function teaPot(a, x, y, z) {
  const pot = a.subgroup('旧陶茶壶', x, y, z, -.18);
  a.lathe(pot, 0, 0, 0, [[0,0],[.088,0],[.109,.016],[.131,.048],[.136,.092],[.125,.125],
    [.105,.145],[.076,.155],[.079,.168],[0,.168]], '#8d634e', .7);
  a.lathe(pot, 0, .166, 0, [[0,0],[.087,0],[.078,.012],[.038,.023],[.022,.024],[.019,.04],[0,.041]], '#9a745a', .64);
  a.slanted(pot, [-.105, .078, 0], [-.176, .107, 0], .038, .025, '#8d634e');
  a.slanted(pot, [-.176, .107, 0], [-.207, .151, 0], .027, .017, '#8d634e');
  const tip = a.hoop(pot, -.207, .151, 0, .013, .004, '#603e32');
  tip.rotation.set(-Math.PI / 2, -.5, 0);
  const handle = a.hoop(pot, .121, .101, 0, .055, .010, '#8a654f', Math.PI);
  handle.rotation.z = -Math.PI / 2;
}

function foldedCloth(a, x, y, z, w, d) {
  const cloth = a.subgroup('折过的布巾', x, y, z, .13);
  a.box(cloth, 0, .009, 0, w, .018, d, CLOTH.blue, .006);
  a.box(cloth, .009, .024, -.016, w * .88, .015, d * .82, '#8ba5aa', .005);
  a.box(cloth, -.018, .032, d * .15, w * .54, .0025, .012, '#bac4b5');
}

function table(a, f, wood) {
  const { w, d, h } = f;
  a.box(a.root, 0, h - .035, 0, w, .07, d, WOOD.top, .014);
  boardFace(a, wood, h + .001, w - .055, d - .06);
  for (const sign of [-1, 1]) {
    a.box(a.root, 0, h - .116, sign * (d / 2 - .079), w - .16, .097, .048, WOOD.edge, .007);
    a.box(a.root, sign * (w / 2 - .088), h - .116, 0, .05, .097, d - .162, WOOD.edge, .007);
  }
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) {
    const x = sx * (w / 2 - .086), z = sz * (d / 2 - .083);
    a.box(a.root, x, (h - .07) / 2, z, .083, h - .07, .075, WOOD.joint, .01);
    a.box(a.root, x, h - .124, z - .039, .016, .014, .005, WOOD.worn, .002);
  }
  bowl(a, -.315, h + .002, -.151, .12);
  bowl(a, -.37, h + .002, .165, .093);
  teaPot(a, .22, h + .001, .108);
  foldedCloth(a, .465, h + .001, -.162, .23, .22);
  for (const x of [-.475, -.495]) a.slanted(a.root, [x, h + .006, -.338], [x + .045, h + .006, -.095], .0045, .0055, '#856148');
}

function stool(a, f) {
  const { w, d, h } = f, top = f.id === 'stool_b' ? '#a77450' : '#b18860';
  a.box(a.root, 0, h - .026, 0, w, .052, d, top, .009);
  a.box(a.root, 0, h + .0005, .004, w - .026, .001, .004, '#8d6246');
  for (const sx of [-1, 1]) {
    a.box(a.root, 0, .176, sx * .113, w - .083, .036, .033, WOOD.edge, .004);
    for (const sz of [-1, 1]) a.box(a.root, sx * (w / 2 - .052), (h - .05) / 2, sz * (d / 2 - .045), .051, h - .051, .048, WOOD.joint, .006);
  }
}

function bed(a, f) {
  const { w, d } = f;
  const slatY = .265, matY = .336, head = -d / 2 + .045;
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) {
    a.box(a.root, sx * (w / 2 - .047), .158, sz * (d / 2 - .052), .083, .316, .084, WOOD.joint, .011);
  }
  a.box(a.root, 0, slatY, 0, w - .025, .096, d - .046, WOOD.edge, .011);
  a.box(a.root, 0, .38, head, w - .09, .27, .075, WOOD.top, .011);
  a.box(a.root, 0, .51, head, w - .035, .054, .087, WOOD.joint, .01);
  for (const sx of [-1, 1]) a.box(a.root, sx * (w / 2 - .05), .43, head, .079, .25, .084, WOOD.edge, .008);
  a.box(a.root, 0, matY, 0, w - .082, .048, d - .15, '#cdb17a', .013);
  // 席纹用短格铺在床面；布被和枕头下面不必继续画。
  const weave = a.subgroup('竹席纹', 0, matY + .0244, .04);
  const geom = new a.T.PlaneGeometry(w - .123, d - .18, 58, 1);
  const color = new a.T.Color(), rgb = [], position = geom.getAttribute('position');
  for (let i = 0; i < position.count; i++) {
    const rib = i % 59;
    color.set(rib % 7 === 0 ? '#b49769' : rib % 2 ? '#cbaf76' : '#d2ba86');
    rgb.push(color.r, color.g, color.b);
  }
  geom.setAttribute('color', new a.T.Float32BufferAttribute(rgb,3));
  const warp = a.put(weave, geom, new a.T.MeshStandardMaterial({ vertexColors: true, roughness: .94 }), 0, 0, -.04);
  warp.rotation.x = -Math.PI / 2;
  warp.castShadow = false;
  a.box(a.root, 0, matY + .025, -(d / 2 - .097), w - .097, .005, .031, '#9b865f', .002);
  a.box(a.root, -.232, matY + .071, -.56, .49, .089, .288, CLOTH.oat, .041);
  a.box(a.root, -.236, matY + .115, -.514, .393, .004, .013, '#d9bda2', .001);
  const quilt = a.subgroup('折起的薄被', .05, matY + .026, .47, -.06);
  a.box(quilt, 0, .031, 0, .933, .061, .675, '#758d89', .028);
  a.box(quilt, .015, .07, .064, .913, .023, .53, '#849b94', .01);
  a.box(quilt, 0, .083, .174, .878, .006, .123, '#a3aa92', .002);
  a.box(quilt, 0, .086, .149, .86, .002, .011, '#c0bd9f');
  a.box(quilt, -.22, .083, -.09, .092, .0045, .072, '#7b8d84', .002);
  const drawer = a.subgroup('床下的衣物屉', -.226, 0, -.087);
  a.box(drawer, 0, .128, 0, .525, .185, .67, '#8b644a', .022);
  a.box(drawer, -.254, .136, .006, .022, .159, .63, '#9a7858', .006);
  a.box(drawer, -.27, .152, .006, .022, .017, .092, '#625040', .003);
}

function bedside(a, f, _wood, interactive) {
  const { w, d, h } = f;
  a.box(a.root, 0, h - .022, 0, w, .044, d, '#b18660', .011);
  if (interactive) {
    for (const side of [-1, 1]) {
      a.box(a.root, side * (w / 2 - .035), .286, .016, .029, .432, d - .043, '#947456', .009);
    }
    a.box(a.root, 0, .286, d * .416, w - .072, .414, .037, '#836749', .006);
    a.box(a.root, 0, .097, .014, w - .072, .051, d - .055, '#947456', .007);
    a.box(a.root, 0, .282, .014, w - .072, .028, d - .055, '#987958', .006);
  } else {
    a.box(a.root, 0, .286, .016, w - .043, .432, d - .043, '#947456', .018);
  }
  for (const y of [.194, .371]) {
    const drawer = interactive && y > .3 ? a.subgroup('生活活动:drawer', 0, 0, 0) : a.root;
    a.box(drawer, 0, y, -d / 2 + .022, w - .073, .144, .042, y < .3 ? '#9f7b58' : '#aa8764', .011);
    a.box(drawer, 0, y + .008, -d / 2 + (interactive ? .001 : .008), .082, .017, interactive ? .017 : .014, '#675a4e', .004);
    if (interactive && y > .3) {
      const D = d * .70, W = w - .106;
      a.box(drawer, 0, y - .052, -.021, W, .018, D, '#8b6e50', .004);
      for (const side of [-1, 1]) {
        a.box(drawer, side * (W / 2 - .008), y - .018, -.021, .016, .065, D, '#9a7859', .004);
      }
      a.box(drawer, 0, y - .017, -.021 + D / 2 - .009, W - .014, .060, .016, '#a48362', .004);
      a.box(drawer, -.045, y - .033, -.112, .106, .020, .076, CLOTH.oat, .005);
    }
  }
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) {
    a.box(a.root, sx * (w / 2 - .048), .049, sz * (d / 2 - .047), .054, .098, .049, '#86654a', .008);
  }
  const x = .062, z = -.022, r = .049;
  a.lathe(a.root, x, h + .001, z, [[0,0],[.035,0],[.042,.016],[r,.083],[.046,.083],[.042,.025],[0,.025]], ENAMEL.cream, .55);
  a.hoop(a.root, x, h + .083, z, r, .0025, '#608278', Math.PI * 2, true);
  const grip = a.hoop(a.root, x - .043, h + .045, z, .021, .0055, ENAMEL.cream, Math.PI);
  grip.rotation.z = Math.PI / 2;
}

function chest(a, f, _wood, interactive) {
  const { w, d, h } = f;
  if (!interactive) {
    a.box(a.root, 0, (h - .082) / 2 + .017, 0, w - .029, h - .082, d - .026, '#947452', .016);
    a.box(a.root, 0, h - .046, 0, w, .088, d, '#9c805d', .016);
    for (const side of [-1, 1]) {
      a.box(a.root, side * (w / 2 - .074), h - .001, 0, .062, .006, d - .032, '#766447', .003);
      a.box(a.root, side * (w / 2 - .069), .293, -d / 2 + .012, .048, .38, .018, '#695c48', .005);
      for (const y of [.13,.45]) a.box(a.root, side * (w / 2 - .069), y, -d / 2 + .004, .013, .012, .006, '#b9a37e', .002);
    }
    a.box(a.root, 0, h - .171, -d / 2 + .012, .105, .053, .021, '#695c48', .004);
    foldedCloth(a, -.178, h + .004, .036, .286, .192);
    return;
  }
  const rimY = h - .093, rimH = rimY - .019, wall = .063;
  a.box(a.root, 0, .062, 0, w - .037, .083, d - .037, '#72583f', .01);
  for (const side of [-1, 1]) {
    a.box(a.root, 0, rimH / 2 + .019, side * (d / 2 - .015 - wall / 2),
      w - .029, rimH, wall, '#947452', .009);
    a.box(a.root, side * (w / 2 - .015 - wall / 2), rimH / 2 + .019, 0,
      wall, rimH, d - .03 - 2 * wall, '#8b6c4c', .009);
  }
  const hingeZ = d / 2 - .022, hingeY = h - .088;
  const lid = a.subgroup('生活活动:lid', 0, hingeY, hingeZ);
  a.box(lid, 0, h - .046 - hingeY, -hingeZ, w, .088, d, '#9c805d', .016);
  a.box(a.root, -.175, .130, .025, .249, .077, .181, '#6f8784', .017);
  a.box(a.root, -.169, .200, .028, .243, .077, .178, '#758b88', .014);
  a.box(a.root, -.175, .272, .032, .250, .083, .185, CLOTH.blue, .016);
  a.box(a.root, -.169, .323, .037, .228, .029, .163, '#8ba5aa', .008);
  a.box(a.root, .139, .135, -.016, .174, .084, .175, '#c2ac8d', .018);
  a.box(a.root, .150, .203, -.020, .166, .070, .157, '#cdb798', .016);
  a.box(a.root, .139, .275, -.016, .158, .093, .153, CLOTH.oat, .029);
  for (const side of [-1, 1]) {
    a.box(lid, side * (w / 2 - .074), h - .001 - hingeY, -hingeZ, .062, .006, d - .032, '#766447', .003);
    a.box(a.root, side * (w / 2 - .069), .26, -d / 2 + .012, .048, .35, .018, '#695c48', .005);
    for (const y of [.13,.412]) a.box(a.root, side * (w / 2 - .069), y, -d / 2 + .004, .013, .012, .006, '#b9a37e', .002);
  }
  a.box(a.root, 0, h - .171, -d / 2 + .012, .105, .053, .021, '#695c48', .004);
  a.box(lid, 0, .042, -d / 2 - hingeZ + .013, .052, .045, .027, '#695c48', .004);
}

function basket(a, x, y, z, r, h, color, root = a.root) {
  a.lathe(root, x, y, z, [[0,0],[r*.72,0],[r*.77,.02],[r*.92,h*.58],[r,h],
    [r-.011,h],[r*.86,h*.56],[r*.68,.019],[0,.019]], color, .92, 16);
  for (const ratio of [.3,.56,.83,1]) {
    const roll = r * (.77 + .23 * ratio);
    a.hoop(root, x, y + h * ratio, z, roll, ratio === 1 ? .01 : .004, ratio === 1 ? '#aa8251' : '#b39765', Math.PI * 2, true);
  }
}

function shelfClutter(a) {
  // 下层木板的面在 .36 m，摆件不用新的可走格，也不抢修理台的点按。
  const shelf = a.subgroup('修理台下层杂物', 0, .36, 0);
  const boards = new a.T.Group();
  boards.name = '两截剩木料';
  boards.position.set(.19, 0, .03);
  boards.rotation.y = -.16;
  shelf.add(boards);
  a.box(boards, 0, .027, 0, .43, .054, .13, '#a9835d', .006);
  a.box(boards, -.028, .078, .015, .32, .048, .10, '#bc986b', .006).rotation.y = .085;
  a.box(boards, -.186, .032, -.066, .036, .027, .002, '#c2a076', .001);
  for (let i = 0; i < 4; i++) {
    a.hoop(shelf, -.31 + i * .003, .013 + i * .015, -.091, .093 - i * .004, .012,
      i % 2 ? '#ad9368' : '#94744f', Math.PI * 2, true);
  }
  a.slanted(shelf, [-.235, .022, -.144], [-.173, .014, -.193], .009, .007, '#a7895c');

  const brush = new a.T.Group();
  brush.name = '旧木柄刷';
  brush.position.set(.21, 0, -.148);
  brush.rotation.y = -.15;
  shelf.add(brush);
  a.box(brush, -.062, .019, 0, .127, .038, .086, '#6e5a40', .006);
  a.box(brush, -.062, .052, 0, .139, .026, .089, '#a88c62', .007);
  a.box(brush, .076, .052, 0, .165, .022, .04, '#88745a', .01);
  shelf.traverse(part => { if (part.isMesh) part.raycast = () => {}; });
}

function basketClutter(a, parent, x = 0, z = 0) {
  const roll = new a.T.Group();
  roll.name = '小篮里的旧布卷';
  roll.position.set(x - .006, .019, z - .004);
  roll.rotation.y = .21;
  parent.add(roll);
  a.box(roll, 0, .042, 0, .137, .084, .147, '#a6a38a', .024);
  a.box(roll, .007, .104, -.011, .126, .047, .138, '#9a7660', .016);
  a.box(roll, .009, .127, -.04, .093, .003, .02, '#ba9a7f', .001);
  roll.traverse(part => { if (part.isMesh) part.raycast = () => {}; });
}

function baskets(a, f, _wood, interactive) {
  if (!interactive) {
    basket(a, -.119, 0, .047, .133, .214, '#b2905a');
    basketClutter(a, a.root, -.119, .047);
    basket(a, .132, 0, -.062, .15, .331, '#bfa578');
    const handle = a.hoop(a.root, .132, .299, -.062, .127, .012, '#a18760', Math.PI);
    handle.rotation.y = .3;
    a.box(a.root, .119, .265, -.061, .166, .078, .129, CLOTH.oat, .019);
    return;
  }
  const small = a.subgroup('生活活动:small-basket', -.119, 0, .047);
  basket(a, 0, 0, 0, .133, .214, '#b2905a', small);
  basketClutter(a, small);
  basket(a, .132, 0, -.062, .15, .331, '#bfa578');
  const grip = a.subgroup('生活活动:basket-handle', .132, .299, -.062);
  const handle = a.hoop(grip, 0, 0, 0, .127, .012, '#a18760', Math.PI);
  handle.rotation.y = .3;
  const cloth = a.subgroup('生活活动:basket-cloth', .119, .265, -.061);
  a.box(cloth, 0, 0, 0, .166, .078, .129, CLOTH.oat, .019);
}

function tools(a, f, _wood, interactive) {
  const { w, d, h } = f;
  if (!interactive) {
    a.box(a.root, 0, h * .39, 0, w - .014, h * .78, d - .01, '#886b50', .012);
    a.box(a.root, 0, h * .8, 0, w, .046, d, '#9c7d5e', .008);
    a.box(a.root, -.046, h - .062, -d / 2 + .011, .057, .041, .017, '#5f564d', .004);
    const grip = a.hoop(a.root, 0, h - .007, 0, .066, .01, '#5f564d', Math.PI);
    grip.rotation.y = .14;
    return;
  }
  const hingeZ = d / 2 - .019, hingeY = h * .68;
  const wallH = h * .63, thickness = .027;
  a.box(a.root, 0, .027, 0, w - .019, .045, d - .018, '#775c41', .008);
  for (const side of [-1, 1]) {
    a.box(a.root, 0, .021 + wallH / 2, side * (d / 2 - .009 - thickness / 2), w - .014, wallH, thickness, '#886b50', .005);
    a.box(a.root, side * (w / 2 - .012 - thickness / 2), .021 + wallH / 2, 0, thickness, wallH, d - .062, '#886b50', .005);
  }
  const lid = a.subgroup('生活活动:lid', 0, hingeY, hingeZ);
  a.box(lid, 0, h * .8 - hingeY, -hingeZ, w, .046, d, '#9c7d5e', .008);
  a.box(a.root, -.046, h - .079, -d / 2 + .011, .057, .035, .026, '#5f564d', .004);
  const grip = a.hoop(lid, 0, h - .007 - hingeY, -hingeZ, .066, .01, '#5f564d', Math.PI);
  grip.rotation.y = .14;
  // 箱内看得见一把小锤和两枚钉；都是摆件，不可领取。
  a.box(a.root, 0, .068, -.061, .205, .028, .024, '#b68c57', .006).rotation.y = -.13;
  a.box(a.root, -.089, .071, -.055, .048, .042, .072, '#6f7167', .005).rotation.y = -.13;
  for (const x of [.053, .099]) {
    a.box(a.root, x, .055, .050, .010, .012, .061, '#7a7b6d', .003).rotation.y = .25;
    a.box(a.root, x-.007, .054, .025, .025, .013, .014, '#7a7b6d', .002);
  }
}

const FURNITURE_DRESS = {
  table, stool_a: stool, stool_b: stool, stool_c: stool, bed, bedsidetable: bedside, chest, baskets, toolbox: tools,
  workbench: shelfClutter,
};

export function dressRoomFurniture(THREE, f, { wood } = {}, interactive = false) {
  if (!Object.hasOwn(FURNITURE_DRESS, f.id)) return null;
  const group = new THREE.Group();
  group.name = '乡屋物件/' + f.id;
  group.userData.replaceBody = f.id !== 'workbench';
  FURNITURE_DRESS[f.id](workshop(THREE, group), f, wood, interactive);
  return group;
}
