// The field channel runs away from the dry footpath towards decreasing z.
export const FIELD_SLUICE = Object.freeze({
  id: 'field-sluice',
  x: 30.98,
  z: -1.83,
  approachX: 31.26,
  reach: 0.19,
});

export const SLUICE_VIEW = Object.freeze({
  eye: [26.9, 3.6, 5.8],
  focus: [31.08, 0.20, -1.90],
  span: 3.35,
});

export const SLUICE_HELP_VIEW = Object.freeze({
  eye: [32.72, 4.2, -4.3],
  focus: [30.94, .48, -1.42],
  span: 2.36,
});

export function makeFieldSluice(THREE) {
  const group = new THREE.Group();
  group.name = 'field-sluice';
  const { id, x, z } = FIELD_SLUICE;
  const surface = (color) => new THREE.MeshStandardMaterial({ color, roughness: .91 });
  const stone = surface('#6d7060');
  const wetStone = surface('#545c51');
  const dryTimber = surface('#785333');
  const wetTimber = surface('#493b2b');
  const straw = surface('#bc9865');
  const shape = new THREE.BoxGeometry();
  const board = new THREE.Group();
  board.userData.pickId = id;
  group.add(board);

  function part(parent, material, dx, y, dz, w, h, d, angle = 0) {
    const mesh = new THREE.Mesh(shape, material);
    mesh.position.set(x + dx, y, z + dz);
    mesh.scale.set(w, h, d);
    mesh.rotation.y = angle;
    mesh.receiveShadow = true;
    parent.add(mesh);
  }

  for (const side of [-1, 1]) {
    part(group, wetStone, side * .257, -.018, -.018, .18, .15, .34, side * .09);
    part(group, stone, side * .269, .058, .009, .146, .051, .252, side * .09);
    part(group, wetTimber, side * .206, .067, 0, .057, .29, .079);
  }
  part(board, dryTimber, 0, .114, 0, .419, .214, .063);
  part(board, wetTimber, 0, .021, -.003, .419, .052, .066);
  part(board, straw, 0, .234, .015, .113, .029, .043);
  for (const dx of [-.118, .047, .138]) {
    part(board, wetTimber, dx, .131, .032, .008, .132, .004);
  }

  const count = 11;
  const bubbles = new THREE.InstancedMesh(
    new THREE.CircleGeometry(1, 7),
    new THREE.MeshBasicMaterial({ color: '#c9dbbc', transparent: true, opacity: .55, depthWrite: false }),
    count,
  );
  bubbles.frustumCulled = false;
  group.add(bubbles);
  const mask=document.createElement('canvas');mask.width=80;mask.height=256;
  const ink=mask.getContext('2d');
  const edge=ink.createLinearGradient(0,0,80,0);
  edge.addColorStop(0,'#000');edge.addColorStop(.21,'#858585');edge.addColorStop(.51,'#ccc');
  edge.addColorStop(.78,'#969696');edge.addColorStop(1,'#000');
  ink.fillStyle=edge;ink.fillRect(0,0,80,256);
  ink.globalCompositeOperation='multiply';
  const depth=ink.createLinearGradient(0,0,0,256);
  depth.addColorStop(0,'#020202');depth.addColorStop(.14,'#a6a6a6');depth.addColorStop(.82,'#f5f5f5');depth.addColorStop(1,'#080808');
  ink.fillStyle=depth;ink.fillRect(0,0,80,256);
  const flowMask=new THREE.CanvasTexture(mask);
  const run = new THREE.Mesh(
    new THREE.PlaneGeometry(.40, 2.20),
    new THREE.MeshBasicMaterial({ color:'#a7c6b8',alphaMap:flowMask,transparent:true,opacity:0,depthWrite:false }),
  );
  run.rotation.x = -Math.PI / 2;
  run.position.set(x,-.048,z-1.15);
  group.add(run);
  const dummy = new THREE.Object3D();
  dummy.rotation.x = -Math.PI / 2;
  let seconds = .6, opening = 0, flow = 0;

  function update(dt, moving, open = false, help = null) {
    const target = open ? 1 : 0;
    opening = moving ? THREE.MathUtils.damp(opening, target, 9, Math.min(.08,dt)) : target;
    board.position.y = help?.boardOffsetY ?? .114 * opening;
    flow = help?.flow ?? opening;
    run.scale.x = help ? .39 + flow * .61 : 1;
    run.material.opacity = flow * .47;
    if (moving) seconds += Math.min(.08, dt) * (1 + 2.05 * flow);
    for (let i = 0; i < count; i++) {
      const drift = (seconds * (.31 + (i % 3) * .065) + i * .217) % 2.2;
      const across = Math.sin(i * 5.21 + drift * 1.54) * (.085 + drift * .027) * (help ? .42 + flow * .58 : 1);
      const size = (.013 + (i % 4) * .004) * (1 + flow*.67) * Math.min(1, drift * 7, (2.2 - drift) * 5);
      dummy.position.set(x + across, -.047, z - .069 - drift);
      dummy.scale.set(size, size * 1.65, 1);
      dummy.updateMatrix();
      bubbles.setMatrixAt(i, dummy.matrix);
    }
    bubbles.instanceMatrix.needsUpdate = true;
  }

  update(0, false);
  return { group, board, update, get flow() { return flow; } };
}
