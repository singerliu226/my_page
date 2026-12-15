// 睡姿和趴着抬头共用同一个落地锚；走路由四足骨架负责。
const BASE = new URL('../assets/trial-dog/', import.meta.url);
const SPRITES = ['dog-sleep.webp', 'dog-head-up.webp'];
const WIDTH = 384;
const HEIGHT = 256;
const PIVOT = [226, 203];
const METERS_PER_PIXEL = .00235;
const FLOOR_OFFSET = .008;
const OPAQUE_CUTOFF = .95;
const ignoreRaycast = () => {};

export function makeDogArtTrial(THREE, { petTrial = false, enabled = new URLSearchParams(globalThis.location?.search || '').get('dogArtTrial') !== '0' } = {}) {
  let pair = null;
  let status = enabled ? 'loading' : 'disabled';
  let displayed = null, poseLift = null;
  const group = new THREE.Group();
  group.name = 'dog-art-trial';
  group.visible = false;

  if (enabled) {
    const loader = new THREE.TextureLoader();
    void Promise.allSettled(SPRITES.map(file => loader.loadAsync(new URL(file, BASE).href))).then(results => {
      if (results.some(result => result.status !== 'fulfilled'
        || result.value.image.width !== WIDTH || result.value.image.height !== HEIGHT)) {
        for (const result of results) if (result.status === 'fulfilled') result.value.dispose();
        status = 'fallback';
        return;
      }
      const maps = results.map(({ value }) => value);
      for (const texture of maps) texture.colorSpace = THREE.SRGBColorSpace;

      const board = new THREE.PlaneGeometry(WIDTH * METERS_PER_PIXEL, HEIGHT * METERS_PER_PIXEL, petTrial ? 48 : 1, petTrial ? 32 : 1);
      board.translate((WIDTH / 2 - PIVOT[0]) * METERS_PER_PIXEL,
        (PIVOT[1] - HEIGHT / 2) * METERS_PER_PIXEL, 0);
      const core = new THREE.Mesh(board, new THREE.MeshBasicMaterial({
        map: maps[0], alphaTest: OPAQUE_CUTOFF, toneMapped: false,
      }));
      const edgeMat = new THREE.MeshBasicMaterial({
        map: maps[0], alphaTest: 1 / 255, transparent: true, depthWrite: false, toneMapped: false,
      });
      edgeMat.onBeforeCompile = shader => {
        shader.fragmentShader = shader.fragmentShader.replace('#include <alphatest_fragment>',
          `#include <alphatest_fragment>\nif (diffuseColor.a >= ${OPAQUE_CUTOFF}) discard;`);
      };
      edgeMat.customProgramCacheKey = () => 'dog-art-soft-fringe';
      const edge = new THREE.Mesh(board, edgeMat);
      core.raycast = edge.raycast = ignoreRaycast;
      core.position.y = FLOOR_OFFSET;
      core.add(edge);
      group.add(core);

      const canvas = document.createElement('canvas');
      canvas.width = canvas.height = 48;
      const paint = canvas.getContext('2d');
      const fade = paint.createRadialGradient(24, 24, 1, 24, 24, 23);
      fade.addColorStop(0, 'rgba(49,33,22,.35)');
      fade.addColorStop(.5, 'rgba(49,33,22,.19)');
      fade.addColorStop(1, 'rgba(49,33,22,0)');
      paint.fillStyle = fade;
      paint.fillRect(0, 0, 48, 48);
      const shadowMap = new THREE.CanvasTexture(canvas);
      shadowMap.colorSpace = THREE.SRGBColorSpace;
      const shadow = new THREE.Mesh(new THREE.PlaneGeometry(.78, .35), new THREE.MeshBasicMaterial({
        map: shadowMap, transparent: true, depthWrite: false, toneMapped: false,
      }));
      shadow.raycast = ignoreRaycast;
      shadow.rotation.x = -Math.PI / 2;
      // 影子留在共同腹部支撑区，抬头换图时不移动。
      shadow.position.set((180 - PIVOT[0]) * METERS_PER_PIXEL, .0015, 0);
      group.add(shadow);
      pair = { maps, core, edge, neutral: petTrial ? board.attributes.position.array.slice() : null };
      status = 'ready';
    }).catch(() => { status = 'fallback'; });
  }

  // 只挪原画头顶与耳朵所在区域。后背、尾巴与两条前爪仍用已对齐的原图。
  function shift(x,y,lift) {
    const smooth = (v,a,b) => THREE.MathUtils.smoothstep(v,a,b);
    const weight = smooth(x,183,249)*(1-smooth(y,86,155));
    return [x+23*(1-lift)*weight,y+59*(1-lift)*weight];
  }

  function update({ usable, headUp, yawFromCamera, tint, petLift = null }) {
    group.visible = !!pair && usable && Number.isFinite(yawFromCamera);
    displayed = group.visible ? (headUp ? 'head-up' : 'sleep') : null;
    if (!group.visible) return false;
    group.rotation.y = yawFromCamera;
    const deform = petTrial && headUp && petLift != null && petLift < 1 ? petLift : null;
    if (poseLift !== deform) {
      poseLift = deform;
      const {position,uv}=pair.core.geometry.attributes;
      const {neutral}=pair;
      for (let i=0;i<position.count;i++) {
        if (deform===null) { position.setXY(i,neutral[3*i],neutral[3*i+1]); continue; }
        const x=uv.getX(i)*WIDTH,y=(1-uv.getY(i))*HEIGHT;
        const [u,v]=shift(x,y,deform);
        position.setXY(i,(u-PIVOT[0])*METERS_PER_PIXEL,(PIVOT[1]-v)*METERS_PER_PIXEL);
      }
      position.needsUpdate=true;
    }
    const texture = pair.maps[headUp ? 1 : 0];
    for (const mesh of [pair.core, pair.edge]) {
      mesh.material.map = texture;
      mesh.material.color.setScalar(tint);
    }
    return true;
  }

  function crown() {
    if (!group.visible || !pair) return null;
    let [x,y] = displayed === 'head-up' ? [276,11] : [303,76];
    if (poseLift !== null) [x,y]=shift(x,y,poseLift);
    return pair.core.localToWorld(new THREE.Vector3((x-PIVOT[0])*METERS_PER_PIXEL,(PIVOT[1]-y)*METERS_PER_PIXEL,0));
  }

  function describe() {
    return { enabled, status, displayed, pivotPx: PIVOT, framePx: [WIDTH, HEIGHT],
      floorOffsetM: FLOOR_OFFSET, metersPerPixel: METERS_PER_PIXEL };
  }

  return { group, update, crown, describe };
}
