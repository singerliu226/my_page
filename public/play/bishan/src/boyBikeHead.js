import { facingForMotion } from './characterAnimation.js';

const manifestUrl = new URL('../assets/runtime/boy-bike-head/manifest.json', import.meta.url);

export async function loadBoyBikeHead(THREE, facings) {
  const directions = ['image_front_right', 'image_front_left', 'image_back'];
  if (!directions.every(direction => facings.has(direction))) return null;
  const textures = [];
  try {
    const response = await fetch(manifestUrl);
    if (!response.ok) return null;
    const rows = await response.json();
    const entries = new Map();
    for (const direction of directions) {
      const row = rows.find(item => item.direction === direction);
      const slot = facings.get(direction).slot;
      if (!row || row.source !== slot.file || row.frame !== slot.atlas.anims.idle.from) return null;
    }
    const loader = new THREE.TextureLoader();
    for (const direction of directions) {
      const row = rows.find(item => item.direction === direction);
      const texture = await loader.loadAsync(new URL('../' + row.asset, import.meta.url).href);
      textures.push(texture);
      texture.colorSpace = THREE.SRGBColorSpace;
      if (texture.image.width !== row.pixelSize[0] || texture.image.height !== row.pixelSize[1]) {
        throw new Error('骑车头像尺寸与来源表不同');
      }
      entries.set(direction, { row, texture });
    }
    return entries;
  } catch {
    for (const texture of textures) texture.dispose();
    return null;
  }
}

// 只换可见的头颈。转向沿用走路视图的三向判定，原车把、踏板和四肢仍由骑行骨架驱动。
export function attachBoyBikeHead(THREE, rider, entries) {
  const anchor = new THREE.Vector3();
  const heads = new Map();
  for (const [direction, { row, texture }] of entries) {
    const [w, h] = row.pixelSize, [ax, ay] = row.anchorPx, scale = row.metersPerPixel;
    const geometry = new THREE.PlaneGeometry(w * scale, h * scale);
    geometry.translate((w / 2 - ax) * scale, (ay - h / 2) * scale, 0);
    const mesh = new THREE.Mesh(geometry, new THREE.MeshBasicMaterial({
      map: texture, alphaTest: .5, toneMapped: false,
    }));
    mesh.name = 'boy-walk-art-head:' + direction;
    mesh.visible = false;
    mesh.raycast = () => {};
    rider.group.add(mesh);
    heads.set(direction, { mesh, row });
  }
  const available = [...heads.keys()];
  let direction = null;
  return {
    update({ camera, right, forward, bike, tint, fromStanding = null }) {
      const dx = Math.sin(bike.yaw), dz = Math.cos(bike.yaw);
      const requested = heads.has(fromStanding) ? fromStanding :
        facingForMotion(dx * right.x + dz * right.z, dx * forward.x + dz * forward.z,
        direction, available);
      // 读回田路骑行档的首帧，路段相机方向可能尚未建立。
      const next = heads.has(requested) ? requested : heads.has(direction) ? direction : available[0];
      if (direction !== next) {
        if (direction) heads.get(direction).mesh.visible = false;
        direction = next;
        heads.get(direction).mesh.visible = true;
      }
      const { mesh } = heads.get(direction);
      const yaw = Math.atan2(camera.x - bike.x, camera.z - bike.z) - bike.yaw;
      rider.neckBase(anchor);
      mesh.position.set(anchor.x + Math.sin(yaw) * .045, anchor.y, anchor.z + Math.cos(yaw) * .045);
      mesh.rotation.y = yaw;
      mesh.material.color.setScalar(tint);
      rider.setPaintedLook(true, tint);
    },
    report() {
      const row = heads.get(direction)?.row;
      return row ? { source: 'walk-art', direction, bitmap: row.asset,
        originalAtlas: row.source, originalFrame: row.frame } : null;
    },
  };
}
