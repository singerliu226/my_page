// 门框嵌在墙段里，白墙端盖向墙内退一点，避免和木框洞内面共面。
export function insetDoorWallCaps(geometry, axis, center, seams) {
  const position = geometry.getAttribute('position');
  const normal = geometry.getAttribute('normal');
  const index = axis === 'x' ? 0 : 2;
  const retreat = .003;
  let moved = 0;
  for (let i = 0; i < position.count; i++) {
    const sign = normal.getComponent(i, index);
    if (Math.abs(sign) < .999) continue;
    const edge = center + position.getComponent(i, index);
    if (!seams.some(seam => Math.abs(seam - edge) < .00001)) continue;
    position.setComponent(i, index, position.getComponent(i, index) - sign * retreat);
    moved++;
  }
  if (moved) {
    position.needsUpdate = true;
    geometry.computeBoundingBox();
    geometry.computeBoundingSphere();
    geometry.userData.doorCapInset = { axis, retreat, vertices: moved };
  }
  return geometry;
}
