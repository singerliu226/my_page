const COLOR = Object.freeze({
  plaster: '#e6dcc6', jamb: '#947657', rail: '#a38461', railDark: '#806548',
  sill: '#a89069', beam: '#786047', peg: '#675039', floorJoin: '#bca27d',
});

// 局部 X 沿墙段，Y 从成品地面起算；走路和存档只读传入的 mode。
export function makeRoomBay(THREE, { id, mode, center, along, width, height, thickness }, { wood, wall } = {}) {
  if (!['wall', 'window', 'open'].includes(mode)) throw new RangeError(`不支持的组合部件：${mode}`);
  const group = new THREE.Group();
  group.name = `room-bay:${id}:${mode}`;
  group.position.set(center.x, 0, center.z);
  if (!along) group.rotation.y = -Math.PI / 2;
  const pieces = [];
  group.userData = { roomBay: id, mode, pieces };

  function piece(name, kind, w, h, d, x, y, tone, texture = null, z = 0) {
    const color = COLOR[tone];
    let map = null;
    if (texture?.isTexture) {
      map = texture.clone();
      map.wrapS = map.wrapT = THREE.ClampToEdgeWrapping;
      map.repeat.set(1, 1);
      map.offset.set(0, 0);
      map.needsUpdate = true;
    }
    const mesh = new THREE.Mesh(new THREE.BoxGeometry(w, h, d),
      new THREE.MeshStandardMaterial({ color, map, roughness: .94 }));
    mesh.name = name;
    mesh.position.set(x, y, z);
    mesh.castShadow = kind !== 'floor';
    mesh.receiveShadow = true;
    mesh.userData = { roomBay: id, segId: id };
    group.add(mesh);
    if (kind !== 'floor') pieces.push({ mesh, kind });
    return mesh;
  }

  // 梁留在原处，墙板、窗或空口共用它。底部标高 2.39 m。
  const beamHeight = height * .08;
  const infillHeight = height - beamHeight;
  piece('old-timber-head', 'lintel', width, beamHeight, thickness + .014,
    0, infillHeight + beamHeight / 2, 'beam', wood);

  if (mode === 'wall') {
    piece('solid-lime-infill', 'wall', width, infillHeight, thickness,
      0, infillHeight / 2, 'plaster', wall);
    return group;
  }

  if (mode === 'open') {
    // 原房间地板间有接缝，接板顶面比 y=.010 的地面高 2 mm，过道没有门槛。
    piece('floor-join', 'floor', width, .002, thickness + .04,
      0, .011, 'floorJoin', wood);
    return group;
  }

  const sideWidth = width * .086;
  const bottom = height * .355;
  const top = height * .765;
  const openingWidth = width - sideWidth * 2;
  const openingHeight = top - bottom;
  piece('window-lime-sill-wall', 'sill', width, bottom, thickness,
    0, bottom / 2, 'plaster', wall);
  piece('window-lime-head', 'lintel', width, infillHeight - top, thickness,
    0, (top + infillHeight) / 2, 'plaster', wall);
  for (const side of [-1, 1]) {
    piece(`window-lime-pier-${side}`, 'wall', sideWidth, openingHeight, thickness,
      side * (width - sideWidth) / 2, (top + bottom) / 2, 'plaster', wall);
  }

  // 木框和格条之间是真空，无玻璃、贴图或透明代理填住窗洞。
  const railW = .047, railDepth = thickness * 1.16;
  for (const side of [-1, 1]) {
    piece(`window-jamb-${side}`, 'window-frame', railW, openingHeight, railDepth,
      side * (openingWidth - railW) / 2, (top + bottom) / 2, 'jamb', wood);
  }
  piece('window-wood-sill', 'window-frame', openingWidth + .023, .055, thickness + .11,
    0, bottom + .0275, 'sill', wood);
  piece('window-wood-head', 'window-frame', openingWidth - railW * 2, .044, railDepth,
    0, top - .022, 'jamb', wood);
  const innerWidth = openingWidth - railW * 2;
  const cross = bottom + openingHeight * .48;
  piece('window-cross-rail', 'window-frame', innerWidth, .037, thickness * .6, 0, cross, 'railDark', wood);
  for (const side of [-1, 1]) {
    piece(`window-muntin-${side}`, 'window-frame', .032, openingHeight - .099, thickness * .55,
      side * innerWidth / 6, (bottom + .055 + top - .044) / 2, 'rail', wood);
  }
  for (const side of [-1, 1]) {
    const x = side * (openingWidth - railW) / 2;
    for (const face of [-1, 1]) {
      for (const y of [bottom + .106, top - .079]) {
        piece(`window-joint-peg-${side}-${face}-${y < cross ? 'low' : 'high'}`, 'window-frame',
          .012, .012, .003, x, y, 'peg', null, face * railDepth / 2);
      }
    }
  }
  return group;
}
