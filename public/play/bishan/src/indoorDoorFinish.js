// 门扇两面共用同一套木作尺寸。门洞、铰链坐标和通行仍由原门件决定。
export function attachIndoorDoorFinish(THREE, leaf, { wood, freeEdge } = {}) {
  const { width, height, depth } = leaf.geometry.parameters;
  const alongX = width > depth;
  const span = Math.max(width, depth), halfThickness = Math.min(width, depth) / 2;
  const freeSign = freeEdge < 0 ? -1 : 1;
  const group = new THREE.Group();
  group.name = 'indoor-door-finish';
  group.userData.indoorDoorFinish = true;
  if (!alongX) group.rotation.y = -Math.PI / 2;

  const batch = new Map();
  const addBox = (color, x, y, z, w, h, d) => {
    if (!batch.has(color)) batch.set(color, []);
    batch.get(color).push([x, y, z, w, h, d]);
  };
  const mat = (color, map = null) => new THREE.MeshStandardMaterial({ color, map, roughness: .92 });
  const stileW = .073, railH = .085, margin = .012;
  const panelW = span - (stileW + margin) * 2, panelH = height - (railH + margin) * 2;
  const woodEdge = '#816448', woodRail = '#755a42', woodSeam = '#624a35';
  const latchPlate = '#514f44', latchGrip = '#373a34';
  let panelMat;
  if (wood?.isTexture) {
    const map = wood.clone();
    map.colorSpace = THREE.SRGBColorSpace;
    map.wrapS = map.wrapT = THREE.ClampToEdgeWrapping;
    map.repeat.set(1, 1);
    map.offset.set(0, 0);
    map.center.set(0, 0);
    map.rotation = 0;
    map.needsUpdate = true;
    panelMat = mat('#b19779', map);
  }

  for (const face of [-1, 1]) {
    const at = (amount) => face * (halfThickness + amount);
    if (panelMat) {
      const panel = new THREE.Mesh(new THREE.PlaneGeometry(panelW, panelH), panelMat);
      panel.position.z = at(.002);
      if (face < 0) panel.rotation.y = Math.PI;
      panel.receiveShadow = true;
      panel.raycast = () => {};
      group.add(panel);
    } else {
      // 没有木纹素材的普通入口也能看到木料色差和拼板。
      const colors = ['#927451', '#997b57', '#8e704f', '#957652'];
      const boardW = panelW / colors.length;
      colors.forEach((color, i) => addBox(color, (i + .5) * boardW - panelW / 2,
        0, at(.0015), boardW, panelH, .003));
    }
    for (let i = 1; i <= 3; i++) {
      addBox(woodSeam, panelW * (i / 4 - .5), 0, at(.004), .009, panelH, .004);
    }
    for (const side of [-1, 1]) {
      addBox(woodEdge, side * (span / 2 - margin - stileW / 2),
        0, at(.006), stileW, height - margin * 2, .014);
      addBox(woodRail, 0, side * (height / 2 - margin - railH / 2),
        at(.006), panelW, railH, .014);
    }
    addBox(woodRail, 0, .31, at(.007), panelW, .066, .016);

    const gripX = freeSign * (span / 2 - .105), gripY = -.07;
    addBox(latchPlate, gripX, gripY, at(.008), .055, .163, .018);
    for (const end of [-1, 1]) {
      addBox(latchGrip, gripX, gripY + end * .043, at(.028), .023, .025, .04);
    }
    addBox(latchGrip, gripX, gripY, at(.048), .024, .10, .016);
  }

  const transform = new THREE.Object3D();
  for (const [color, pieces] of batch) {
    const mesh = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 1), mat(color), pieces.length);
    pieces.forEach(([x, y, z, w, h, d], i) => {
      transform.position.set(x, y, z);
      transform.scale.set(w, h, d);
      transform.updateMatrix();
      mesh.setMatrixAt(i, transform.matrix);
    });
    mesh.instanceMatrix.needsUpdate = true;
    mesh.receiveShadow = true;
    mesh.raycast = () => {};
    group.add(mesh);
  }
  leaf.add(group);
  return group;
}
