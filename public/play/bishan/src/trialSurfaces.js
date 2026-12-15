// 只绑定两个内部试面，不改变房屋、家具、任务或存档数据。
export const TRIAL_WALL = { id: 'trial_wall_kitchen_v4_6_west', segment: 'v_4_6', widthM: 1, heightM: 2.6, face: 'west' };
export const TRIAL_BOARD = { id: 'trial_wood_board_kitchen', x: 2.7, z: 5.8, widthM: 0.45, lengthM: 1.6, floorY: 0.01, thicknessM: 0.014 };

export async function prepareTrialSurfaces(THREE, load, slot, enabled) {
  if (!enabled) return {};
  const [wall, wood] = await Promise.all(['tex_wall', 'tex_floor'].map(id => load(THREE, slot(id))));
  return { wall, wood };
}

function singleSample(THREE, texture) {
  const t = texture.clone();
  t.colorSpace = THREE.SRGBColorSpace;
  t.wrapS = t.wrapT = THREE.ClampToEdgeWrapping;
  t.repeat.set(1, 1); t.offset.set(0, 0); t.needsUpdate = true;
  return t;
}

export function bindTrialWall(THREE, wallMesh, texture, wallThickness) {
  if (!texture) return null;
  const map = singleSample(THREE, texture);
  const face = new THREE.Mesh(new THREE.PlaneGeometry(TRIAL_WALL.widthM, TRIAL_WALL.heightM),
    new THREE.MeshStandardMaterial({ color: '#ffffff', map, roughness: 0.9, metalness: 0 }));
  face.rotation.y = -Math.PI / 2;
  face.position.x = -wallThickness / 2 - 0.001;
  face.receiveShadow = true;
  face.userData = { trialId: TRIAL_WALL.id, assetId: 'tex_wall', uv: [0, 0, 1, 1], worldSizeM: [1, 2.6], source: texture.userData.fromFile };
  wallMesh.add(face);
  return face;
}

export function addTrialBoard(THREE, group, texture) {
  if (!texture) return null;
  const b = TRIAL_BOARD;
  const board = new THREE.Group(); board.position.set(b.x, b.floorY, b.z);
  board.userData.trialId = b.id;
  const side = new THREE.Mesh(new THREE.BoxGeometry(b.widthM, b.thicknessM, b.lengthM),
    new THREE.MeshStandardMaterial({ color: '#826748', roughness: 0.9 }));
  side.position.y = b.thicknessM / 2; side.receiveShadow = true; board.add(side);
  const top = new THREE.Mesh(new THREE.PlaneGeometry(b.widthM, b.lengthM),
    new THREE.MeshStandardMaterial({ color: '#ffffff', map: singleSample(THREE, texture), roughness: 0.9, metalness: 0 }));
  top.rotation.x = -Math.PI / 2; top.position.y = b.thicknessM + 0.001;
  top.receiveShadow = true;
  top.userData = { trialId: b.id, assetId: 'tex_floor', uv: [0, 0, 1, 1], worldSizeM: [b.widthM, b.lengthM], grainAxis: 'z', source: texture.userData.fromFile };
  board.add(top); group.add(board);
  return top;
}

export function describeTrialSurface(mesh) {
  if (!mesh) return null;
  const m=mesh.material, t=m.map;
  mesh.updateWorldMatrix(true,false);
  const e=mesh.matrixWorld.elements;
  return { ...mesh.userData, visible:mesh.visible && mesh.parent.visible, position:{x:e[12],y:e[13],z:e[14]}, mapLoaded:!!t?.image, imageSize:t?.image?[t.image.width,t.image.height]:null, colorSpace:t?.colorSpace, materialColor:m.color.getHexString(), materialType:m.type, repeat:t?.repeat.toArray(), wrapS:t?.wrapS, wrapT:t?.wrapT, textureUuid:t?.uuid, materialUuid:m.uuid };
}
