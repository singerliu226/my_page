const source = new URL('../assets/runtime/onsolo_market_earth_v1.webp', import.meta.url);
const textures = new WeakMap();

// 晒场、土垄和畦面共用一张图；允许单次读取失败后重新进入时再试。
export function loadEarthTexture(THREE) {
  let pending = textures.get(THREE);
  if (!pending) {
    pending = new THREE.TextureLoader().loadAsync(source.href).then(texture => {
      texture.colorSpace = THREE.NoColorSpace;
      texture.wrapS = texture.wrapT = THREE.MirroredRepeatWrapping;
      texture.anisotropy = 4;
      texture.needsUpdate = true;
      return texture;
    }).catch(error => {
      textures.delete(THREE);
      throw error;
    });
    textures.set(THREE, pending);
  }
  return pending;
}
