// 小凳倒扣在台上修，换好腿后再翻回正面。
export function makeRepairStool(THREE, base) {
  const group = new THREE.Group();
  group.position.set(base.x, base.y, base.z);
  group.name = 'workbench-repair-stool';
  const model = new THREE.Group();
  group.add(model);
  const surface = color => new THREE.MeshStandardMaterial({ color, roughness: .87 });
  const oldWood = surface('#986940');
  const oldSide = surface('#754e32');
  const seat = [surface('#b98b5c'), surface('#aa7950'), surface('#b28657')];
  const newWood = surface('#cfab76');
  const ring = surface('#8e6848');
  const pin = surface('#cdbb91');
  const hole = surface('#3c2c22');
  const mesh = (parent, dims, { x = 0, y = 0, z = 0 }, material) => {
    const object = new THREE.Mesh(new THREE.BoxGeometry(...dims), material);
    object.position.set(x, y, z);
    object.castShadow = object.receiveShadow = true;
    parent.add(object);
    return object;
  };
  const height = .41;
  for (const [i, z] of [-.113, 0, .113].entries()) {
    mesh(model, [.39, .049, .109], { y: height - .0245, z }, seat[i]);
  }
  mesh(model, [.345, .05, .04], { y: .334, z: -.122 }, oldSide);
  mesh(model, [.345, .05, .04], { y: .334, z: .122 }, oldSide);
  for (const [x, z] of [[-.144, -.12], [-.144, .12], [.144, .12]]) {
    const leg = mesh(model, [.052, .339, .052], { x, y: .17, z }, oldWood);
    leg.rotation.z = x * .14;
  }
  const socket = mesh(model, [.071, .01, .071], { x: .144, y: .304, z: -.12 }, hole);
  const replacement = new THREE.Group();
  model.add(replacement);
  mesh(replacement, [.054, .34, .053], { x: .144, y: .17, z: -.12 }, newWood);
  mesh(replacement, [.061, .031, .06], { x: .144, y: .317, z: -.12 }, ring);
  const peg = mesh(replacement, [.013, .012, .008], { x: .144, y: .317, z: -.152 }, pin);
  const spare = mesh(group, [.062, .052, .265], { x: -.287, y: .027, z: .056 }, newWood);
  spare.rotation.y = -.36;
  let shown = '';
  function update(fixed, staged) {
    const phase = fixed ? 'fixed' : staged ? 'fitted' : 'broken';
    if (shown === phase) return;
    shown = phase;
    group.userData.phase = phase;
    replacement.visible = staged || fixed;
    socket.visible = spare.visible = !staged && !fixed;
    peg.visible = fixed;
    model.rotation.z = fixed ? 0 : Math.PI;
    model.position.y = fixed ? .003 : height + .003;
  }
  update(false, false);
  return { group, update };
}
