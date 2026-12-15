// 正面朝 +Z；组原点在墙面和木架最低处。所有零件都是不接收点按的摆设。
export function makeRuralTelevision(T) {
  const group = new T.Group();
  group.name = 'rural-television';
  const material = (color, roughness = .9, extra = {}) =>
    new T.MeshStandardMaterial({ color, roughness, ...extra });
  const casing = material('#625349');
  const face = material('#60534c');
  const trim = material('#a28c70', .78);
  const dark = material('#363134');
  const dial = material('#a29277', .79);
  const wood = material('#93714f');
  const timberEnd = material('#795c44');
  const mutePicking = () => {};

  const mesh = (name, geometry, mat, x, y, z, castShadow = false) => {
    const object = new T.Mesh(geometry, mat);
    object.name = name;
    object.position.set(x, y, z);
    object.castShadow = castShadow;
    object.receiveShadow = true;
    object.raycast = mutePicking;
    group.add(object);
    return object;
  };
  const box = (name, w, h, d, mat, x, y, z, shadow = false) =>
    mesh(name, new T.BoxGeometry(w, h, d), mat, x, y, z, shadow);

  // 逐圈放样，让后壳收窄、拐角和鼓起的玻璃有连续的圆弧。
  function profile(rings, { power = 7, tint = null } = {}) {
    const count = 32, positions = [], faces = [], color = [], offsets = [];
    for (const [z, rx, ry] of rings) {
      const n = rx === 0 ? 1 : count;
      offsets.push({ offset: positions.length / 3, n });
      for (let i = 0; i < n; i++) {
        const angle = (i + .5) * Math.PI * 2 / count;
        const smooth = value => Math.sign(value) * Math.pow(Math.abs(value), 2 / power);
        const x = rx * smooth(Math.cos(angle)), y = ry * smooth(Math.sin(angle));
        positions.push(x, y, z);
        if (tint) color.push(...tint(x, y).toArray());
      }
    }
    for (let j = 1; j < offsets.length; j++) {
      const a = offsets[j - 1], b = offsets[j];
      for (let i = 0; i < count; i++) {
        const next = (i + 1) % count;
        if (a.n === 1) faces.push(a.offset, b.offset + next, b.offset + i);
        else if (b.n === 1) faces.push(a.offset + i, a.offset + next, b.offset);
        else faces.push(a.offset + i, a.offset + next, b.offset + next,
          a.offset + i, b.offset + next, b.offset + i);
      }
    }
    const geometry = new T.BufferGeometry();
    geometry.setAttribute('position', new T.Float32BufferAttribute(positions, 3));
    if (tint) geometry.setAttribute('color', new T.Float32BufferAttribute(color, 3));
    geometry.setIndex(faces);
    geometry.computeVertexNormals();
    return geometry;
  }

  mesh('wooden-crt-shelf', profile([
    [.004, 0, 0], [.004, .4, .023], [.012, .413, .025], [.271, .413, .025],
    [.286, .401, .019], [.286, 0, 0],
  ], { power: 18 }), wood, 0, .156, 0, true);
  // 架下面的两道斜撑贴墙，像家里自己钉的木架。
  for (const sign of [-1, 1]) {
    box('wood-cleat', .058, .163, .023, timberEnd, sign * .3, .0815, .015);
    const brace = box('wood-brace', .049, .206, .033, wood, sign * .3, .088, .091, true);
    brace.rotation.x = .76;
    box('crt-foot', .067, .032, .133, dark, sign * .243, .197, .139);
  }

  const y = .424;
  mesh('crt-cabinet', profile([
    [.013, 0, 0], [.013, .183, .142], [.031, .215, .156], [.158, .339, .211],
    [.215, .354, .22], [.235, .343, .211], [.235, 0, 0],
  ]), casing, 0, y, 0, true);
  mesh('front-bezel', profile([
    [.224, .338, .202], [.244, .338, .201], [.25, .324, .192], [.25, 0, 0],
  ]), face, 0, y, 0);
  mesh('screen-rim', profile([
    [.25, .266, .187], [.257, .255, .177], [.257, 0, 0],
  ], { power: 5.5 }), trim, -.061, y + .001, 0);

  const glassBase = new T.Color('#41474a'), glassTop = new T.Color('#777d79');
  const tint = (x, y) => {
    const across = x / .248, high = y / .169;
    const glow = Math.max(0, 1 - Math.hypot((across + .29) * .7, (high - .55) * 1.1));
    return glassBase.clone().lerp(glassTop, glow * .58);
  };
  mesh('convex-dark-crt', profile([
    [.2578, .248, .171], [.2708, .209, .144], [.280, .124, .085], [.284, 0, 0],
  ], { power: 5.4, tint }), material('#ffffff', .39, { vertexColors: true }), -.061, y + .001, 0);

  const panelX = .259;
  box('control-panel', .100, .319, .010, dark, panelX, y - .009, .254);
  for (const [dy, radius] of [[.083, .035], [.001, .029]]) {
    const knob = mesh('channel-dial', new T.CylinderGeometry(radius * .83, radius, .015, 12),
      dial, panelX, y + dy, .269);
    knob.rotation.x = Math.PI / 2;
    const marker = box('dial-mark', .007, .021, .002, casing, panelX + .006, y + dy + .01, .277);
    marker.rotation.z = -.43;
  }
  const vents = new T.InstancedMesh(new T.BoxGeometry(.058, .006, .002), trim, 5);
  const cell = new T.Object3D();
  for (let i = 0; i < 5; i++) {
    cell.position.set(panelX, y - .079 - i * .014, .260);
    cell.updateMatrix();
    vents.setMatrixAt(i, cell.matrix);
  }
  vents.name = 'speaker-slats';
  vents.raycast = mutePicking;
  vents.instanceMatrix.needsUpdate = true;
  group.add(vents);
  return group;
}
