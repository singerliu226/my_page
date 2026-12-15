// A real video-derived clip on the existing portrait plane. Only game motion advances the walk phase.
const MANIFEST = './assets/trial-girl-video/manifest.json';
const EPS = 1e-6;
const clamp = (v, low, high) => Math.min(high, Math.max(low, v));
const START_M = .26;
const CYCLE_M = .72;
const STOP_SECONDS = .23;

export async function loadGirlWalkVideo(THREE) {
  try {
    const response = await fetch(MANIFEST);
    if (!response.ok) return null;
    const m = await response.json();
    const dims = [m.cols, m.rows, m.frameW, m.frameH];
    if (m.version !== 1 || m.file !== 'assets/trial-girl-video/girl-right-walk.webp'
        || !dims.every(v => Number.isInteger(v) && v>0) || m.cols * m.rows < 97
        || m.frameW * 4 !== m.frameH * 3 || m.frames?.length !== 97 || m.walkFrom !== 23 || m.walkEndExclusive !== 70
        || !Number.isFinite(m.footX) || !Number.isFinite(m.footY) || !Number.isFinite(m.headY)
        || !(0 < m.footX && m.footX < m.frameW && 0 <= m.headY && m.headY < m.footY && m.footY < m.frameH)
        || !m.frames.every((f,i) => f.sourceFrame === i && Number.isFinite(f.soleY) && f.soleY >= 0 && f.soleY < m.frameH
          && Array.isArray(f.contacts) && f.contacts.every(p => Array.isArray(p) && p.length === 2
            && p.every(Number.isFinite) && p[0]>=0 && p[0]<m.frameW && p[1]>=0 && p[1]<m.frameH))) return null;
    const map = await new THREE.TextureLoader().loadAsync(m.file);
    if (map.image?.width !== m.cols*m.frameW || map.image?.height !== m.rows*m.frameH) { map.dispose(); return null; }
    map.colorSpace = THREE.SRGBColorSpace;
    map.repeat.set(1/m.cols, 1/m.rows);
    // Empty per-cell margins and linear sampling avoid leaking adjacent atlas cells.
    map.generateMipmaps = false;
    map.minFilter = THREE.LinearFilter;
    map.magFilter = THREE.LinearFilter;
    return { map, m };
  } catch { return null; }
}

function sourceStopFrame(frame) {
  if (frame >= 66 && frame < 70) return 70;
  if (frame >= 24 && frame <= 33) return frame + 46;
  if (frame >= 70 && frame < 96) return frame;
  return null;
}

export function makeGirlWalkVideo(actor, prepared) {
  const u = actor.userData, original = u.sprite.material.map;
  const neutralUV = [original.offset.x, original.offset.y, original.repeat.x, original.repeat.y];
  const map = prepared.map.clone(); map.needsUpdate = true;
  const m = prepared.m;
  let previous = null, phase = 'idle', frame = null, direction = 'image_front_right';
  let traveled = 0, distanceInCycle = 0, wraps = 0, frameDistance = 0, stopTime = 0, stopFrom = 0;
  let rendering = false, stopKind = null, liftM = 0, keepStand = false;
  const display = (i) => {
    const shown = i !== null;
    if (shown !== rendering) {
      const next = shown ? map : original;
      u.sprite.material.map = next;
      if (u.edge) u.edge.material.map = next;
      rendering = shown;
    }
    frame = i;
    if (shown) map.offset.set((i%m.cols)/m.cols, 1-(Math.floor(i/m.cols)+1)/m.rows);
    else for (const sh of u.shadows) sh.material.opacity = 1;
    return shown;
  };
  function reset() {
    phase = 'idle'; traveled = distanceInCycle = stopTime = liftM = 0;
    return display(null);
  }
  function update({x,z,dt,location,active,reduced,mirrored}) {
    const last = previous;
    previous = {x,z,location};
    const dx = last ? x-last.x : 0, dz = last ? z-last.z : 0;
    const distance = Math.hypot(dx,dz);
    frameDistance = distance;
    const moving = distance > EPS;
    direction = mirrored ? 'image_front_left' : 'image_front_right';
    if (!active || reduced || last?.location !== location || distance > .22) {
      keepStand = false;
      return reset();
    }
    if (moving) {
      keepStand = false;
      if (phase === 'idle' || phase === 'stop') { phase = 'start'; traveled = distanceInCycle = 0; stopKind = null; }
      traveled += distance;
      if (phase === 'start' && traveled < START_M) return display(Math.floor(6+(m.walkFrom-6)*traveled/START_M));
      const before = phase === 'start' ? 0 : distanceInCycle;
      const after = before + (phase === 'start' ? traveled - START_M : distance);
      wraps += Math.floor(after / CYCLE_M);
      distanceInCycle = after % CYCLE_M;
      phase = 'walk';
      return display(m.walkFrom + Math.floor((m.walkEndExclusive-m.walkFrom)*distanceInCycle/CYCLE_M));
    }
    if (phase === 'start' || phase === 'walk') {
      const continuation = sourceStopFrame(frame);
      if (continuation === null) { stopKind = 'direct-stand'; keepStand = true; return reset(); }
      stopFrom = continuation; stopTime = 0; stopKind = 'source-settle'; phase = 'stop';
      return display(stopFrom);
    }
    if (phase !== 'stop') return reset();
    stopTime += clamp(dt, 0, .067);
    if (stopTime >= STOP_SECONDS) { keepStand = true; return reset(); }
    return display(stopFrom + Math.floor((97-stopFrom) * stopTime / STOP_SECONDS));
  }
  function placeShadows(x,z,floorAt,ray) {
    if (!rendering) return;
    const f = m.frames[frame], floor = floorAt(x,z);
    const mpp = u.heightM/(m.footY-m.headY);
    const sourceStandingSole = m.frames[0].soleY;
    // Only prevent clipping of the painted shoe below the ground, bounded at one shoe thickness.
    liftM = clamp((f.soleY - sourceStandingSole)*mpp, 0, .047);
    u.sprite.position.y += liftM;
    const nx = Math.sin(u.sprite.rotation.y), nz = Math.cos(u.sprite.rotation.y);
    for (const [i,sh] of u.shadows.entries()) {
      const p = f.contacts[i];
      if (!p) {
        sh.material.opacity = i ? 0 : .64;
        if (!i) sh.position.set(0, floor+.002, 0);
        continue;
      }
      const localX = (p[0]-m.footX)*mpp*u.sprite.scale.x;
      const planeY = u.sprite.position.y+(m.footY-p[1])*mpp;
      const t = (floor+.002-planeY)/ray.y;
      sh.position.set(localX*nz+ray.x*t, floor+.002, -localX*nx+ray.z*t);
      sh.material.opacity = .85;
    }
  }
  const status = () => ({phase, sourceFrame:frame, rendering, wraps, direction, frameDistance, traveledM:traveled,
    distanceInCycle, cycleM:CYCLE_M, liftM, stopKind, originalTexture:u.sprite.material.map === original,
    usingAtlas:u.sprite.material.map === map && frame !== null && Math.abs(map.offset.x-(frame%m.cols)/m.cols)<EPS
      && Math.abs(map.offset.y-(1-(Math.floor(frame/m.cols)+1)/m.rows))<EPS,
    standingTextureRestored:u.sprite.material.map === original
      && [original.offset.x, original.offset.y, original.repeat.x, original.repeat.y].every((v,i)=>v===neutralUV[i])});
  return { update, placeShadows, status, keepPortrait:()=>keepStand, dispose:()=>{display(null);map.dispose();} };
}
