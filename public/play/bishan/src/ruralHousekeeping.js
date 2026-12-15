// 笤帚和晒具的原点落地，+Z 朝向檐外。
const NO_HIT = () => {};
const silk = (T, color) => new T.MeshStandardMaterial({ color, roughness: .96 });

function part(T, group, geometry, material, x = 0, y = 0, z = 0, shadow = false) {
  const mesh = new T.Mesh(geometry, material);
  mesh.position.set(x, y, z);
  mesh.castShadow = shadow;
  mesh.receiveShadow = true;
  mesh.raycast = NO_HIT;
  group.add(mesh);
  return mesh;
}

function beam(T, group, a, b, width, depth, material) {
  const start = new T.Vector3(...a), end = new T.Vector3(...b);
  const delta = end.clone().sub(start), center = start.clone().addScaledVector(delta, .5);
  const mesh = part(T, group, new T.BoxGeometry(width, delta.length(), depth), material, ...center.toArray(), true);
  mesh.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), delta.normalize());
  return mesh;
}

function shafts(T, group, entries, radiusTop, radiusBase, material, shadow = false) {
  const geometry = new T.CylinderGeometry(radiusTop, radiusBase, 1, 6);
  const mesh = new T.InstancedMesh(geometry, material, entries.length);
  const color = new T.Color(), matrix = new T.Matrix4(), up = new T.Vector3(0, 1, 0);
  const start = new T.Vector3(), end = new T.Vector3(), scale = new T.Vector3(), spin = new T.Quaternion();
  for (let i = 0; i < entries.length; i++) {
    const [a, b, width, tone] = entries[i];
    start.fromArray(a); end.fromArray(b).sub(start);
    scale.set(width, end.length(), width);
    spin.setFromUnitVectors(up, end.clone().normalize());
    matrix.compose(start.addScaledVector(end, .5), spin, scale);
    mesh.setMatrixAt(i, matrix);
    if (tone) mesh.setColorAt(i, color.set(tone));
  }
  mesh.instanceMatrix.needsUpdate = true;
  mesh.castShadow = shadow;
  mesh.receiveShadow = true;
  mesh.raycast = NO_HIT;
  group.add(mesh);
  return mesh;
}

export function makeRuralBroom(T) {
  const group = new T.Group();
  group.name = 'rural-broom';
  const wood = silk(T, '#aa8756'), joint = silk(T, '#806137'), tie = silk(T, '#a4936a');
  const bamboo = [
    [[-.010, .237, .106], [-.042, .507, .082], 1],
    [[-.042, .505, .082], [-.075, .747, .059], .94],
    [[-.075, .745, .059], [-.107, 1.015, .028], .89],
  ];
  shafts(T, group, bamboo, .016, .017, wood, true);
  shafts(T, group, [
    [[-.043, .498, .083], [-.045, .513, .082], 1],
    [[-.073, .740, .059], [-.075, .752, .058], .92],
  ], .017, .017, joint);
  const palette = ['#9e7948', '#a6814d', '#ba9755', '#c0a168', '#967145', '#ccb27a', '#a98759'];
  const brush = [];
  const contactTips = [];
  // 三排高粱梢从绳结向两边散开，最外侧比中间稍短。
  for (let row = 0; row < 3; row++) {
    for (let i = 0; i < 17; i++) {
      const u = (i - 8) / 8, wav = Math.sin(i * 2.43 + row * 1.83);
      const endX = u * (.115 + row * .013) + wav * .008;
      const endY = .007 + Math.abs(u) * .035 + (wav + 1) * .009;
      const start = [-.010 + u * .030, .265 + wav * .012, .105 + (row - 1) * .017];
      const middle = [u * .091 + wav * .006, .151 + u * .014, .103 + (row - 1) * .023];
      const end = [endX, endY, .098 + (row - 1) * .027 + wav * .009];
      const tone = palette[(i * 5 + row * 4) % palette.length];
      brush.push([end, middle, .76 + .27 * (1 - Math.abs(u)), tone], [middle, start, 1.12, tone]);
      contactTips.push(end);
    }
  }
  shafts(T, group, brush, .007, .006, silk(T, '#ffffff'), true);
  // 两圈麻绳压住高粱梢，不用一个大色块盖住扎口。
  for (const y of [.244, .261]) {
    const binding = part(T, group, new T.TorusGeometry(.039, .0052, 5, 12), tie, -.008, y, .103);
    binding.rotation.x = Math.PI / 2;
    binding.scale.y = .77;
  }
  shafts(T, group, [
    [[.032, .253, .124], [.048, .222, .135], .85],
    [[.031, .254, .125], [.054, .244, .139], .86],
  ], .0048, .004, tie);
  group.userData.bristleTips = contactTips;
  return group;
}

function wovenTray(T, root, config, materials) {
  const { radius, x, y, z, angle, loaded } = config;
  const { reed, edge, weave, food } = materials;
  const tray = new T.Group();
  tray.name = loaded ? 'drying-tray-with-radish' : 'empty-bamboo-drying-tray';
  tray.position.set(x, y, z);
  tray.rotation.x = angle;
  root.add(tray);
  part(T, tray, new T.CylinderGeometry(radius - .012, radius - .018, .016, 26), reed, 0, .009, 0, true);
  const lip = part(T, tray, new T.TorusGeometry(radius - .008, .013, 5, 26), edge, 0, .043, 0, true);
  lip.rotation.x = -Math.PI / 2;
  const inner = part(T, tray, new T.TorusGeometry(radius - .015, .007, 5, 26), reed, 0, .024, 0);
  inner.rotation.x = -Math.PI / 2;
  // 编纹用长短交错的篾条，盘沿之内都有连续的竹底。
  const bands = [];
  const limit = radius - .017, step = .027;
  for (let i = -Math.floor(limit / step); i <= Math.floor(limit / step); i++) {
    const offset = i * step, extent = Math.sqrt(limit * limit - offset * offset);
    if (extent < .015) continue;
    bands.push([offset, extent]);
  }
  const strips = new T.InstancedMesh(new T.BoxGeometry(1, 1, 1), weave, bands.length * 2);
  const t = new T.Object3D(), color = new T.Color(), tones = ['#bf935a', '#d8b375', '#cba572', '#bd925a'];
  for (let run = 0; run < 2; run++) {
    for (let i = 0; i < bands.length; i++) {
      const [offset, extent] = bands[i];
      t.position.set(run ? 0 : offset, .019 + run * .003, run ? offset : 0);
      t.scale.set(run ? extent * 2 : .014, .004, run ? .013 : extent * 2);
      t.updateMatrix();
      const k = run * bands.length + i;
      strips.setMatrixAt(k, t.matrix);
      strips.setColorAt(k, color.set(tones[(i + run * 3) % tones.length]));
    }
  }
  strips.instanceMatrix.needsUpdate = true;
  strips.receiveShadow = true;
  strips.raycast = NO_HIT;
  tray.add(strips);
  if (loaded) {
    const scraps = [
      [-.099, -.060, .33, .072], [-.117, .050, -.56, .045], [-.041, .077, -.09, .074],
      [.033, -.098, -.48, .055], [.092, -.025, .61, .076], [.051, .059, .16, .060],
      [-.014, -.009, -.60, .056], [.135, .068, -.32, .055], [-.043, -.135, .35, .042],
    ];
    const chips = [];
    const shades = ['#aa663c', '#b97746', '#cb8a50', '#a9724a'];
    for (let i = 0; i < scraps.length; i++) {
      const [sx, sz, a, length] = scraps[i], dx = Math.cos(a) * length / 2, dz = Math.sin(a) * length / 2;
      const center = [sx - .003, .034, sz + .010 * (i % 3 - 1)];
      chips.push([[sx - dx, .029, sz - dz], center, 1, shades[i % shades.length]],
        [center, [sx + dx, .033, sz + dz], .84, shades[(i + 1) % shades.length]]);
    }
    const radish = shafts(T, tray, chips, .010, .007, food);
    radish.name = 'drying-radish-slices';
    radish.userData.centers = scraps.map(([sx, sz], i) => [sx - .003, .034, sz + .010 * (i % 3 - 1)]);
  }
  return tray;
}

function addRackLashing(T, parent) {
  const old = new T.Group(), tied = new T.Group();
  old.name = '晾晒架/松绳'; tied.name = '晾晒架/扎紧的绳结';
  parent.add(old,tied);
  const fiber = silk(T,'#c3a16d'), shadow = silk(T,'#947647');
  const tube = (group, points, material, width = .011) => {
    const curve = new T.CatmullRomCurve3(points.map(point => new T.Vector3(...point)));
    const strand = new T.Mesh(new T.TubeGeometry(curve,16,width,6,false),material);
    strand.raycast = () => {};
    group.add(strand);
  };
  tube(old,[[.295,.545,-.162],[.313,.512,-.177],[.300,.438,-.166],[.263,.428,-.158],[.253,.478,-.163]],shadow);
  tube(old,[[.287,.53,-.156],[.298,.486,-.173],[.319,.452,-.191]],fiber,.008);
  for (const y of [.508,.526,.544]) {
    tube(tied,[[.249,y,-.123],[.249,y,-.160],[.278,y-.007,-.179],[.311,y,-.163],[.311,y+.001,-.124]],fiber);
  }
  tube(tied,[[.255,.536,-.178],[.279,.511,-.189],[.304,.549,-.187],[.284,.554,-.186],[.274,.519,-.177]],shadow,.010);
  tied.visible = false;
  return flag => { old.visible = !flag; tied.visible = flag; };
}

export function makeRuralDryingTools(T) {
  const group = new T.Group();
  group.name = 'rural-drying-tools';
  const ash = silk(T, '#96744b'), worn = silk(T, '#af8b58'), peg = silk(T, '#796048');
  const railZ = .143;
  // 两头各一副交叉脚，用木销接在中间。
  for (const x of [-.273, .273]) {
    beam(T, group, [x - .019, .015, -.226], [x - .019, .536, railZ], .036, .042, ash);
    beam(T, group, [x + .019, .015, .226], [x + .019, .536, -railZ], .037, .046, worn);
  }
  for (const z of [-railZ, railZ]) {
    part(T, group, new T.BoxGeometry(.661, .038, .042), ash, 0, .539, z, true);
  }
  shafts(T, group, [
    [[-.312,.335,0],[-.23,.335,0],.9], [[.235,.335,0],[.312,.335,0],.9],
  ], .019, .019, peg);
  // 前横梁垫高一边，竹盘稍微倾向檐外；另一只空盘靠在木架上。
  part(T, group, new T.BoxGeometry(.23, .025, .19), worn, -.128, .569, -.047, true);
  const trays = {
    reed: silk(T, '#bd955b'), edge: silk(T, '#ac804c'),
    weave: silk(T, '#ffffff'), food: silk(T, '#ffffff'),
  };
  wovenTray(T, group, { radius:.229, x:-.147, y:.583, z:-.013, angle:.11, loaded:true }, trays);
  const cradle = part(T, group, new T.BoxGeometry(.143, .084, .057), worn, .208, .585, .070, true);
  cradle.rotation.x = .28;
  wovenTray(T, group, { radius:.172, x:.207, y:.716, z:-.069, angle:1.02, loaded:false }, trays);
  group.userData.setLashing = addRackLashing(T,group);
  return group;
}
