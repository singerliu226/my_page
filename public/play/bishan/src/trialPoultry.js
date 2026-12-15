import { makeHenProgramTrial } from './henProgramTrial.js';
import { validateChickWalk, newChickMotion, advanceChickMotion } from './chickWalk.js';
import { validateHenWalk, newHenGait, advanceHenGait } from './henGait.js';
import { makeRuralCoop } from './ruralCoop.js';

const programHen = new URLSearchParams(globalThis.location?.search).get('henRig') === '1';
const assetBase = new URL('../assets/trial-poultry/', import.meta.url);
const assetIds = new Set(['animal_hen', 'item_egg', 'animal_chick']);
const opaqueCutoff = 0.95;
const ignoreRaycast = () => {};

// 面片、接触影与步态显示；家禽规则仍由 poultryLife 和 game 管理。
export function makeYardNest(THREE) {
  return makeRuralCoop(THREE);
}

export async function loadTrialPoultry(THREE, { deferWalks = false } = {}) {
  const response = await fetch(new URL('manifest.json', assetBase));
  if (!response.ok) throw new Error('家禽试装素材清单无法读取');
  const { items } = await response.json();
  if (items?.length !== assetIds.size || new Set(items.map(s => s.assetId)).size !== assetIds.size
    || items.some(s => !assetIds.has(s.assetId) || s.frames !== 1 || s.status !== 'internal_trial'
      || s.userStyleAdopted !== false || !/^[a-z]+_idle\.webp$/.test(s.file))) {
    throw new Error('家禽试装素材清单无效');
  }

  const loader = new THREE.TextureLoader();
  const results = await Promise.allSettled(items.map(s => loader.loadAsync(new URL(s.file, assetBase).href)));
  const releaseTextures = () => results.forEach(r => {
    if (r.status === 'fulfilled') r.value.dispose();
  });
  if (results.some((r, i) => r.status !== 'fulfilled'
    || r.value.image.width !== items[i].framePx[0] || r.value.image.height !== items[i].framePx[1])) {
    releaseTextures();
    throw new Error('家禽试装贴图无法加载或尺寸不符');
  }

  const entries = new Map();
  const renderEntries = [];
  const extraTextures = [];
  function makeEntry(s, texture, metersPerPixel, cell = null, cols = 1, rows = 1) {
    texture.colorSpace = THREE.SRGBColorSpace;
    const [w, h] = s.framePx;
    const [pivotX, pivotY] = s.pivotPx;
    const geometry = new THREE.PlaneGeometry(w * metersPerPixel, h * metersPerPixel);
    geometry.translate((w / 2 - pivotX) * metersPerPixel, (pivotY - h / 2) * metersPerPixel, 0);
    if (cell != null) {
      const uv = geometry.attributes.uv, col = cell % cols, row = Math.floor(cell / cols);
      for (let i = 0; i < uv.count; i++) uv.setXY(i, (col + uv.getX(i)) / cols, (rows - row - 1 + uv.getY(i)) / rows);
      // 图集边沿采样限制在本格内，避免相邻帧串边。
      const padX = .5 / texture.image.width, padY = .5 / texture.image.height;
      for (let i = 0; i < uv.count; i++) uv.setXY(i,
        THREE.MathUtils.clamp(uv.getX(i), col / cols + padX, (col + 1) / cols - padX),
        THREE.MathUtils.clamp(uv.getY(i), (rows - row - 1) / rows + padY, (rows - row) / rows - padY));
    }
    const core = new THREE.MeshBasicMaterial({ map: texture, alphaTest: opaqueCutoff, toneMapped: false });
    const edge = new THREE.MeshBasicMaterial({
      map: texture, alphaTest: 1 / 255, transparent: true, depthWrite: false, toneMapped: false,
    });
    edge.onBeforeCompile = shader => {
      shader.fragmentShader = shader.fragmentShader.replace(
        '#include <alphatest_fragment>',
        `#include <alphatest_fragment>\nif (diffuseColor.a >= ${opaqueCutoff}) discard;`,
      );
    };
    edge.customProgramCacheKey = () => 'a01-poultry-soft-fringe';
    const entry = { s, geometry, core, edge, metersPerPixel };
    renderEntries.push(entry);
    return entry;
  }
  for (const [index, s] of items.entries()) {
    entries.set(s.assetId, makeEntry(s, results[index].value, s.heightM / (s.pivotPx[1] - s.headYPx)));
  }

  // 缺失或损坏的步态不会拖累原有的蛋、雏鸡及母鸡站姿。
  let disposed = false;
  let walkStatus = 'awaiting_art', walkError = null, walkManifest = null;
  const walkDirections = [];
  async function loadHenWalk() {
    walkStatus = 'loading';
    try {
      const response = await fetch(new URL('hen-walk.json', assetBase));
      if (!response.ok) throw new Error('母鸡步态清单未到');
      walkManifest = validateHenWalk(await response.json());
      if (walkManifest.status === 'test_fixture') throw new Error('测试夹具不能作为院内母鸡素材');
      for (const d of walkManifest.directions) {
        const texture = await loader.loadAsync(new URL(d.file, assetBase).href);
        if (disposed) { texture.dispose(); return; }
        extraTextures.push(texture);
        if (texture.image.width !== d.framePx[0] * d.cols || texture.image.height !== d.framePx[1] * d.rows) {
          throw new Error('母鸡步态图集尺寸不符');
        }
        texture.generateMipmaps = false;
        texture.minFilter = THREE.LinearFilter;
        const base = entries.get('animal_hen').s;
        const frameEntries = d.frames.map(f => makeEntry({ ...base, ...f, framePx: d.framePx,
          orientation: d.orientation }, texture, d.metersPerPixel, f.cell, d.cols, d.rows));
        walkDirections.push({ ...d, frameEntries });
      }
      walkStatus = walkDirections.length ? 'ready' : 'awaiting_art';
    } catch (error) {
      walkDirections.length = 0;
      walkStatus = 'unavailable';
      walkError = error.message;
    }
  }

  let chickConfig = null, chickStatus = 'unavailable', chickError = null;
  const chickFrames = [];
  async function loadChickWalk() {
    chickStatus = 'loading';
    try {
      const response = await fetch(new URL('chick-walk.json', assetBase));
      if (!response.ok) throw new Error('小鸡步态清单无法读取');
      chickConfig = validateChickWalk(await response.json());
      const texture = await loader.loadAsync(new URL(chickConfig.file, assetBase).href);
      if (disposed) { texture.dispose(); return; }
      extraTextures.push(texture);
      if (texture.image.width !== chickConfig.framePx[0] * chickConfig.cols
          || texture.image.height !== chickConfig.framePx[1] * chickConfig.rows) throw new Error('小鸡图集尺寸不符');
      texture.generateMipmaps = false;
      texture.minFilter = THREE.LinearFilter;
      const base = entries.get('animal_chick').s;
      for (const f of chickConfig.frames) chickFrames.push(makeEntry({ ...base, ...f,
        framePx: chickConfig.framePx, orientation: chickConfig.orientation }, texture,
        chickConfig.metersPerPixel, f.cell, chickConfig.cols, chickConfig.rows));
      chickStatus = 'ready';
    } catch (error) {
      chickStatus = 'unavailable';
      chickConfig = null; chickFrames.length = 0; chickError = error.message;
    }
  }
  let walkLoads;
  function prepareWalks() {
    if (!disposed) walkLoads ??= Promise.all([loadHenWalk(), loadChickWalk()]);
    return walkLoads;
  }
  if (!deferWalks) await prepareWalks();

  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 64;
  const paint = canvas.getContext('2d');
  const fade = paint.createRadialGradient(32, 32, 1, 32, 32, 31);
  fade.addColorStop(0, 'rgba(40,29,18,.33)');
  fade.addColorStop(.45, 'rgba(40,29,18,.16)');
  fade.addColorStop(1, 'rgba(40,29,18,0)');
  paint.fillStyle = fade;
  paint.fillRect(0, 0, 64, 64);
  const shadowTexture = new THREE.CanvasTexture(canvas);
  shadowTexture.colorSpace = THREE.SRGBColorSpace;
  const shadowGeometry = new THREE.PlaneGeometry(1, 1);
  const shadowMaterial = new THREE.MeshBasicMaterial({
    map: shadowTexture, transparent: true, depthWrite: false, toneMapped: false,
  });
  const instances = new Map();
  const view = new THREE.Vector3();
  const cameraPosition = new THREE.Vector3();

  function create(assetId, { instanceId, x, z, floorY = 0 }) {
    const entry = entries.get(assetId);
    if (disposed || !entry || !instanceId || instances.has(instanceId)
      || ![x, z, floorY].every(Number.isFinite)) {
      throw new Error('家禽试装实例参数无效');
    }
    const { s, geometry, core, edge } = entry;
    const root = new THREE.Group();
    root.name = instanceId;
    root.position.set(x, floorY, z);
    root.userData = { assetId, instanceId, heightM: s.heightM, internalTrial: true };
    const figure = new THREE.Mesh(geometry, core);
    const fringe = new THREE.Mesh(geometry, edge);
    figure.raycast = fringe.raycast = ignoreRaycast;
    figure.position.y = s.renderOffsetM;
    figure.add(fringe);
    root.add(figure);
    const shadows = s.contactsPx.map(() => {
      const mesh = new THREE.Mesh(shadowGeometry, shadowMaterial);
      mesh.raycast = ignoreRaycast;
      mesh.rotation.x = -Math.PI / 2;
      const width = Math.max(.07, s.heightM * .28);
      mesh.scale.set(width, width * .72, 1);
      root.add(mesh);
      return mesh;
    });
    const rig = assetId === 'animal_hen' && programHen ? makeHenProgramTrial(THREE,root,shadowGeometry,shadowMaterial,
      { peckEnabled: new URLSearchParams(globalThis.location?.search).get('henPeck') === '1' }) : null;
    if (rig) figure.visible = false;
    instances.set(instanceId, { root, figure, fringe, shadows, entry, rig, gait: assetId === 'animal_hen' ? newHenGait() : null,
      chick: assetId === 'animal_chick' ? { home: { x, z }, state: null } : null });
    return root;
  }

  // 根节点放在世界坐标容器内；相机只改变面片和接触影，不修改逻辑位置。
  function faceCamera(camera, tint = 1) {
    camera.getWorldPosition(cameraPosition);
    camera.getWorldDirection(view);
    for (const { core, edge } of renderEntries) {
      core.color.setScalar(tint);
      edge.color.setScalar(tint);
    }
    for (const { root, figure, shadows, entry, rig } of instances.values()) {
      if (rig) rig.tint(tint);
      const { s, metersPerPixel } = entry;
      const yaw = (root.userData.assetId === 'animal_hen' || root.userData.assetId === 'animal_chick') && camera.isOrthographicCamera
        ? Math.atan2(-view.x, -view.z)
        : Math.atan2(cameraPosition.x - root.position.x, cameraPosition.z - root.position.z);
      figure.rotation.y = yaw;
      const sin = Math.sin(yaw), cos = Math.cos(yaw);
      shadows.forEach((shadow, i) => {
        shadow.visible = !rig && i < s.contactsPx.length;
        if (!shadow.visible) return;
        const [x, y] = s.contactsPx[i];
        const side = (x - s.pivotPx[0]) * metersPerPixel;
        const vertical = (s.pivotPx[1] - y) * metersPerPixel + s.renderOffsetM;
        const drop = view.y < -.01 ? -vertical / view.y : 0;
        shadow.position.set(side * cos + drop * view.x, .001, -side * sin + drop * view.z);
      });
    }
  }

  function updateHen(instanceId, motion, camera) {
    const instance = instances.get(instanceId);
    if (!instance?.gait || disposed) return;
    camera.getWorldDirection(view);
    instance.rig?.update(motion);
    const gait = advanceHenGait(instance.gait, walkDirections, { ...motion, viewX: view.x, viewZ: view.z });
    const direction = walkDirections.find(d => d.orientation === gait.direction);
    const next = direction?.frameEntries[gait.frame] || entries.get('animal_hen');
    instance.entry = next;
    instance.figure.geometry = instance.fringe.geometry = next.geometry;
    instance.figure.material = next.core;
    instance.fringe.material = next.edge;
    instance.figure.position.y = next.s.renderOffsetM;
    // 两只脚的接触影只取当前帧美术实测的落地点。
    while (instance.shadows.length < next.s.contactsPx.length) {
      const shadow = new THREE.Mesh(shadowGeometry, shadowMaterial);
      shadow.raycast = ignoreRaycast;
      shadow.rotation.x = -Math.PI / 2;
      const width = Math.max(.07, next.s.heightM * .28);
      shadow.scale.set(width, width * .72, 1);
      instance.root.add(shadow);
      instance.shadows.push(shadow);
    }
  }

  function describeHen(instanceId) {
    const instance = instances.get(instanceId);
    if (!instance?.gait) return null;
    const { gait, root, figure, shadows, entry } = instance;
    return { ...gait, ...(instance.rig ? { program:instance.rig.read(), authoredArt:false } : {}), status: walkStatus, error: walkError, placeholder: walkStatus !== 'ready',
      sourceStatus: walkManifest?.status ?? null, availableDirections: walkDirections.map(d => d.orientation),
      renderedDirection: entry.s.orientation, strideM: walkDirections.find(d => d.orientation === gait.direction)?.strideM ?? null,
      x: root.position.x, y: root.position.y, z: root.position.z,
      sourceFrame: entry.s.sourceFrame ?? null, support: entry.s.support ?? null, contactKnown: entry.s.contactKnown ?? true,
      renderOffsetM: figure.position.y, pivotPx: entry.s.pivotPx, contactsPx: entry.s.contactsPx, contactFeet: entry.s.contactFeet ?? [],
      metersPerPixel: entry.metersPerPixel, billboardYaw: figure.rotation.y,
      shadows: shadows.filter(s => s.visible).map(s => ({ x: root.position.x + s.position.x,
        y: root.position.y + s.position.y, z: root.position.z + s.position.z })),
    };
  }

  function updateChick(instanceId, { chickId, dt, active, walkable, nest }, camera) {
    const instance = instances.get(instanceId);
    if (!instance?.chick || disposed) return;
    const holder = instance.chick;
    if (!chickId) holder.state = null;
    else if (holder.state?.id !== chickId) holder.state = newChickMotion(chickId, holder.home);
    camera.getWorldDirection(view);
    const horizontal = Math.hypot(view.x, view.z) || 1;
    const [right, away] = chickConfig?.headingRightAway || [1, 0];
    const headingWorld = { x: (-view.z * right + view.x * away) / horizontal,
      z: (view.x * right + view.z * away) / horizontal };
    const state = holder.state;
    if (state) advanceChickMotion(state, { dt, active, ready: chickStatus === 'ready',
      config: chickConfig, headingWorld, walkable, nest });
    const next = state?.anim === 'walk' ? chickFrames[state.frame] : entries.get('animal_chick');
    instance.entry = next;
    instance.root.position.x = state?.x ?? holder.home.x;
    instance.root.position.z = state?.z ?? holder.home.z;
    instance.figure.geometry = instance.fringe.geometry = next.geometry;
    instance.figure.material = next.core; instance.fringe.material = next.edge;
    instance.figure.position.y = next.s.renderOffsetM;
  }

  function describeChick(instanceId) {
    const instance = instances.get(instanceId);
    if (!instance?.chick) return null;
    const { chick, root, figure, shadows, entry } = instance;
    return { ...chick.state, exists: !!chick.state, status: chickStatus, error: chickError,
      heightM: .22, strideM: chickConfig?.strideM ?? null, speedMps: chickConfig?.speedMps ?? 0,
      availableDirections: chickStatus === 'ready' ? ['image_front_right'] : [], mirrored: false,
      x: root.position.x, z: root.position.z, home: chick.home,
      sourceFrame: entry.s.sourceFrame ?? null, support: entry.s.support ?? null,
      staticPose: chick.state?.anim !== 'walk', contactsPx: entry.s.contactsPx,
      contactFeet: entry.s.contactFeet ?? [], pivotPx: entry.s.pivotPx,
      metersPerPixel: entry.metersPerPixel, renderOffsetM: figure.position.y,
      shadows: shadows.filter(s => s.visible).map(s => ({ x: root.position.x + s.position.x,
        y: root.position.y + s.position.y, z: root.position.z + s.position.z })),
    };
  }

  function dispose() {
    if (disposed) return;
    disposed = true;
    for (const { root,rig } of instances.values()){ rig?.dispose(); root.removeFromParent(); }
    instances.clear();
    for (const { geometry, core, edge } of renderEntries) {
      geometry.dispose();
      core.dispose();
      edge.dispose();
    }
    entries.clear();
    releaseTextures();
    extraTextures.forEach(texture => texture.dispose());
    shadowGeometry.dispose();
    shadowMaterial.dispose();
    shadowTexture.dispose();
  }

  return { create, faceCamera, updateHen, describeHen, updateChick, describeChick, dispose, prepareWalks };
}
