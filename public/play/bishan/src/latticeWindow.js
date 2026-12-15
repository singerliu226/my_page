const FINISH = Object.freeze({
  lime: '#e6dcc6', beam: '#806247', jamb: '#aa835a',
  sill: '#b28d64', muntin: '#997451', peg: '#745640',
});

export function latticeWindowSpec(width, height, thickness) {
  const roughWidth = width * .78, lower = height * .565, upper = height * .76;
  const jamb = width * .046, bottomRail = height * .020, topRail = height * .016, muntin = width * .033;
  const clearWidth = roughWidth - 2 * jamb;
  const clearLower = lower + bottomRail, clearUpper = upper - topRail;
  const paneWidth = (clearWidth - 2 * muntin) / 3;
  const panes = Array.from({ length: 3 }, (_, i) => {
    const left = -clearWidth / 2 + i * (paneWidth + muntin);
    return { left, right: left + paneWidth, bottom: clearLower, top: clearUpper };
  });
  return { width, height, thickness, roughWidth, lower, upper, jamb, bottomRail, topRail, muntin,
    clearWidth, clearHeight: clearUpper - clearLower, paneWidth, panes, beamHeight: height * .08 };
}

// 局部 X 沿墙，Y 自地面向上。三格之间无面片；窗下填墙是实体。
export function makeLatticeWindow(THREE, { id, center, along, width, height, thickness }, { wood, wall } = {}) {
  const spec = latticeWindowSpec(width, height, thickness);
  const group = new THREE.Group();
  group.name = `lattice-window:${id}`;
  group.position.set(center.x, 0, center.z);
  if (!along) group.rotation.y = -Math.PI / 2;
  const pieces = [];
  group.userData = { roomBay: id, mode: 'lattice', pieces, dimensions: spec };

  const sample = source => {
    if (!source?.isTexture) return null;
    const map = source.clone();
    map.wrapS = map.wrapT = THREE.ClampToEdgeWrapping;
    map.repeat.set(1, 1);
    map.offset.set(0, 0);
    map.needsUpdate = true;
    return map;
  };
  const ash = sample(wall), timber = sample(wood);
  const part = (name, kind, w, h, d, x, y, tone, map, z = 0) => {
    const geometry = new THREE.BoxGeometry(w, h, d);
    const material = new THREE.MeshStandardMaterial({ color: FINISH[tone], map, roughness: .92 });
    const mesh = new THREE.Mesh(geometry, material);
    mesh.name = name;
    mesh.position.set(x, y, z);
    mesh.castShadow = mesh.receiveShadow = true;
    mesh.userData = { roomBay: id, segId: id };
    group.add(mesh);
    pieces.push({ mesh, kind });
  };

  const { roughWidth, lower, upper, beamHeight, jamb, bottomRail, topRail, panes, muntin } = spec;
  const masonryHead = height - beamHeight;
  const openingHeight = upper - lower;
  const pierWidth = (width - roughWidth) / 2;
  part('high-window-fixed-timber', 'lintel', width, beamHeight, thickness,
    0, height - beamHeight / 2, 'beam', timber);
  part('high-window-solid-below', 'sill', width, lower, thickness, 0, lower / 2, 'lime', ash);
  part('high-window-lime-head', 'lintel', width, masonryHead - upper, thickness,
    0, (masonryHead + upper) / 2, 'lime', ash);
  for (const side of [-1, 1]) {
    const pi = side * (roughWidth + pierWidth) / 2;
    const jx = side * (roughWidth - jamb) / 2;
    part(`high-window-lime-pier-${side}`, 'wall', pierWidth, openingHeight, thickness,
      pi, (lower + upper) / 2, 'lime', ash);
    part(`high-window-side-${side}`, 'window-frame', jamb, openingHeight, thickness * .90,
      jx, (lower + upper) / 2, 'jamb', timber);
    for (const face of [-1, 1]) for (const edge of [-1, 1]) {
      part(`high-window-peg-${side}-${face}-${edge}`, 'window-frame', width * .011, height * .0041,
        thickness * .019, jx, edge < 0 ? lower + bottomRail * 1.55 : upper - topRail * 1.55,
        'peg', null, face * (thickness * .455));
    }
  }
  part('high-window-bottom-rail', 'window-frame', roughWidth - 2 * jamb, bottomRail, thickness,
    0, lower + bottomRail / 2, 'sill', timber);
  part('high-window-top-rail', 'window-frame', roughWidth - 2 * jamb, topRail, thickness * .87,
    0, upper - topRail / 2, 'jamb', timber);
  for (let i = 0; i < panes.length - 1; i++) {
    const { right, bottom, top } = panes[i];
    part(`high-window-muntin-${i + 1}`, 'window-frame', muntin, top - bottom, thickness * .58,
      right + muntin / 2, (bottom + top) / 2, 'muntin', timber);
  }
  return group;
}
