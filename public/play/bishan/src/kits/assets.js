// 资产接入：图片贴图（含品红底色键）、GLB 模型（支持 Draco、meshopt 压缩）、缩放摆正、骨骼动画。
//
//   import { loadTexture, loadModel, fitModel, createAnimator } from './kits/assets.js';
//   const tex = await loadTexture('assets/image/hero.png');                         // 已经抠好透明底的 PNG 直接用
//   const tex2 = await loadTexture('assets/image/gem.png', { magentaKey: true });   // 主 agent 点名「还是品红底」的图
//   const gltf = await loadModel('assets/car_player.glb');                          // {scene, animations}
//   fitModel(gltf.scene, { length: 4.4 });            // 按交接标记的尺寸缩到游戏里的大小（等比，不拉伸）、底部落到 y=0
//   const anim = createAnimator(gltf);  anim.play('Run');  每帧 anim.update(dt);
//
// 朝向：Blender 里朝 -Y 的正面，导出 glb 后在 three.js 里朝 +Z。游戏以 -Z 为前进方向时，model.rotation.y = Math.PI。
// 部件：model.getObjectByName('wheel_fl') 找到要单独动的部件（轮子绕自己的 X 轴转、炮塔绕 Y 轴转）。

import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { DRACOLoader } from 'three/addons/loaders/DRACOLoader.js';
import { MeshoptDecoder } from 'three/addons/libs/meshopt_decoder.module.js';

let gltfLoader = null;
const getGltfLoader = () => {
  if (gltfLoader) return gltfLoader;
  const draco = new DRACOLoader();
  // 解码器是 lib/ 里的纯 JS 版（不用 wasm 文件）
  draco.setDecoderPath('lib/three/examples/jsm/libs/draco/gltf/');
  draco.setDecoderConfig({ type: 'js' });
  gltfLoader = new GLTFLoader();
  gltfLoader.setDRACOLoader(draco);
  gltfLoader.setMeshoptDecoder(MeshoptDecoder);
  return gltfLoader;
};

const loadImage = (url) => new Promise((resolve, reject) => {
  const img = new Image();
  img.onload = () => resolve(img);
  img.onerror = () => reject(new Error(`图片载入失败：${url}`));
  img.src = url;
});

/** 把纯品红（#FF00FF）底抠成透明，阈值和页面抠底、Godot 版色键一样 */
function keyMagenta(img) {
  const canvas = document.createElement('canvas');
  canvas.width = img.naturalWidth;
  canvas.height = img.naturalHeight;
  const g = canvas.getContext('2d', { willReadFrequently: true });
  g.drawImage(img, 0, 0);
  const data = g.getImageData(0, 0, canvas.width, canvas.height);
  const px = data.data;
  for (let i = 0; i < px.length; i += 4) {
    let r = px[i] / 255;
    const gr = px[i + 1] / 255;
    let b = px[i + 2] / 255;
    const d = Math.hypot(r - 1, gr, b - 1);
    if (d < 0.6) {
      r = Math.min(r, gr + 0.15);
      b = Math.min(b, gr + 0.15);
    }
    px[i] = r * 255;
    px[i + 2] = b * 255;
    px[i + 3] *= Math.min(Math.max((d - 0.35) / 0.25, 0), 1);
  }
  g.putImageData(data, 0, 0);
  return canvas;
}

/** 载入贴图。options：magentaKey（品红底抠透明）、repeat [x, y]（平铺）、colorSpace（默认 sRGB；法线、粗糙度贴图传 'linear'） */
export async function loadTexture(url, options = {}) {
  const img = await loadImage(url);
  const source = options.magentaKey ? keyMagenta(img) : img;
  const texture = options.magentaKey ? new THREE.CanvasTexture(source) : new THREE.Texture(source);
  texture.colorSpace = options.colorSpace === 'linear' ? THREE.NoColorSpace : THREE.SRGBColorSpace;
  texture.anisotropy = 4;
  if (options.repeat) {
    texture.wrapS = THREE.RepeatWrapping;
    texture.wrapT = THREE.RepeatWrapping;
    texture.repeat.set(options.repeat[0], options.repeat[1]);
  }
  texture.needsUpdate = true;
  return texture;
}

/** 把一张图做成始终面向相机的平面精灵（2D 角色、道具、粒子），height 是世界里的高度（米） */
export function makeSprite(texture, height = 1) {
  const material = new THREE.SpriteMaterial({ map: texture, transparent: true });
  const sprite = new THREE.Sprite(material);
  const aspect = texture.image ? texture.image.width / texture.image.height : 1;
  sprite.scale.set(height * aspect, height, 1);
  return sprite;
}

/** 载入 GLB：返回 {scene, animations}。模型的阴影默认打开 */
export async function loadModel(url, { shadows = true } = {}) {
  const gltf = await getGltfLoader().loadAsync(url);
  gltf.scene.traverse((node) => {
    if (node.isMesh) {
      node.castShadow = shadows;
      node.receiveShadow = shadows;
    }
  });
  return gltf;
}

/**
 * 等比缩放到目标尺寸并摆到原点：传 height（y）、length（z）、width（x）、size（最长边）中的一个（米）。
 * center: 把包围盒中心移到 x=z=0；ground: 底部落到 y=0。返回缩放比例。
 */
export function fitModel(object, { height, length, width, size, center = true, ground = true } = {}) {
  object.updateMatrixWorld(true);
  const box = new THREE.Box3().setFromObject(object);
  const dims = box.getSize(new THREE.Vector3());
  let scale = 1;
  if (height) scale = height / Math.max(dims.y, 1e-6);
  else if (length) scale = length / Math.max(dims.z, 1e-6);
  else if (width) scale = width / Math.max(dims.x, 1e-6);
  else if (size) scale = size / Math.max(dims.x, dims.y, dims.z, 1e-6);
  object.scale.multiplyScalar(scale);
  object.updateMatrixWorld(true);
  const fitted = new THREE.Box3().setFromObject(object);
  const mid = fitted.getCenter(new THREE.Vector3());
  if (center) {
    object.position.x -= mid.x;
    object.position.z -= mid.z;
  }
  if (ground) object.position.y -= fitted.min.y;
  return scale;
}

/** 骨骼动画：play(名字, {fade, loop}) 交叉淡入；clips 是全部动作名 */
export function createAnimator(gltf, root = gltf.scene) {
  const mixer = new THREE.AnimationMixer(root);
  const actions = new Map(gltf.animations.map((clip) => [clip.name, mixer.clipAction(clip)]));
  let current = null;
  return {
    clips: [...actions.keys()],
    play(name, { fade = 0.2, loop = true, timeScale = 1 } = {}) {
      const next = actions.get(name);
      if (!next || next === current) return next;
      next.reset();
      next.setLoop(loop ? THREE.LoopRepeat : THREE.LoopOnce, Infinity);
      next.clampWhenFinished = !loop;
      next.timeScale = timeScale;
      next.play();
      if (current) current.crossFadeTo(next, fade, false);
      current = next;
      return next;
    },
    update(dt) {
      mixer.update(dt);
    },
    mixer,
  };
}
