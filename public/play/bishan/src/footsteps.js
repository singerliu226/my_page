import { WALL_T, doorParts, wallSegments, zoneAt } from './world.js';
import { FIELD_FOOTBRIDGE_START } from './fieldRoute.js';
import { RIDGE_CUTS } from './fieldRidge.js';
import { creekEdgeX } from './ruralOutdoor.js';
import { distanceToMountainRoad } from './mountainTrail.js';

const smooth = v => { const t = Math.max(0, Math.min(1, v)); return t * t * (3 - 2 * t); };
const mod = (value, period) => ((value % period) + period) % period;
const STRIDE = .36, FIRST = .19, MIN_CONTACT_M = .19, MAX_CONTACT_M = .53;
const AIR = .15, EPS = .0001;
const SHOE_CONTACT_FRAMES = { image_front_right: [0, 5], image_front_left: [0, 12], image_back: [0, 14] };

const YARD_DIRT_PATHS = [
  [.56, [[2.5, -8], [2.5, -1.8]]],
  [.43, [[2.5, -3.1], [.3, -2.8], [-2.5, -2.5], [-4.45, -2.35], [-5.5, -2.9]]],
  [.34, [[-2.55, -2.5], [-2.55, 3.5]]],
  [.31, [[-4.6, 1.25], [-.4, 1.25]]],
  [.25, [[-.45, -1.8], [-.45, 3.2]]],
];

function yardSoil(x, z) {
  // 院心和踩出来的细路声更实，没踩实的院边和菜畦外更轻。
  if (((x - 4.25) / 4.45) ** 2 + ((z + 3.15) / 1.32) ** 2 <= .82 ** 2) return 'dirt';
  for (const [half, points] of YARD_DIRT_PATHS) for (let i = 1; i < points.length; i++) {
    const [ax, az] = points[i - 1], [bx, bz] = points[i], dx = bx - ax, dz = bz - az;
    const t = Math.max(0, Math.min(1, ((x - ax) * dx + (z - az) * dz) / (dx * dx + dz * dz)));
    if (Math.hypot(x - ax - t * dx, z - az - t * dz) <= half) return 'dirt';
  }
  return 'grass';
}

export function createFootSurfaceResolver() {
  let house, revision, thresholds = [];
  return (world, location, x, z, version, linkId) => {
    if (location === 'field') {
      // 两座桥都是石面；相机拍到的两个桥头仍然是土路。
      if (!linkId && ((x >= 0 && x <= 6.6 && Math.abs(z) <= .8)
          || (x >= FIELD_FOOTBRIDGE_START && x <= 53.4 && Math.abs(z + 6.10) <= .58)
          || x >= RIDGE_CUTS.descent)) return 'stone';
      return 'dirt';
    }
    if (location === 'stream' && x >= creekEdgeX(z) - .63) return 'damp';
    if (location === 'mountain' && distanceToMountainRoad(x, z) > .77) return 'grass';
    if (location !== 'yard') return 'dirt';
    if (world.house !== house || version !== revision) {
      house = world.house; revision = version;
      const doors = new Map(world.doors.map(d => [d.wallId, d]));
      thresholds = wallSegments(house).filter(s => doors.has(s.id)).map(s => doorParts(s, doors.get(s.id)));
    }
    for (const { center, along, clearW } of thresholds) {
      const dx = Math.abs(x - center.x), dz = Math.abs(z - center.z);
      if ((along ? dx : dz) <= clearW / 2 && (along ? dz : dx) <= (WALL_T + .04) / 2) return 'stone';
    }
    const zone = zoneAt(house, x, z);
    if (zone) return zone === 'kitchen' ? 'stone' : 'wood';
    // 门前的磨面踏石。
    for (let i = 0; i < 7; i++) {
      const sx = 1.95 + Math.floor(i / 3) * .52, sz = -1.98 - (i % 3) * .38;
      if (((x - sx) / .45) ** 2 + ((z - sz) / .29) ** 2 <= .86 ** 2) return 'stone';
    }
    return yardSoil(x, z);
  };
}

// 沿用一期修订的鞋底合成音：短促的压力与摩擦声，没有固定音高。
export const STEP_SOUNDS = {
  dirt: { seconds: .125, peak: .042, body: 1, contact: .56, grit: .55, decay: .021 },
  wood: { seconds: .105, peak: .048, body: .81, contact: .97, grit: .11, decay: .018 },
  stone: { seconds: .091, peak: .047, body: .56, contact: 1, grit: .18, decay: .013 },
  grass: { seconds: .123, peak: .034, body: .62, contact: .32, grit: .73, decay: .024 },
  damp:  { seconds: .116, peak: .037, body: .91, contact: .57, grit: .22, decay: .025 },
};

export function makeFootstepPcm(surface, rate, variation = 0) {
  const { seconds, peak, body, contact, grit, decay } = STEP_SOUNDS[surface];
  const variant = mod(variation, 4);
  const out = new Float32Array(Math.round(seconds * rate));
  const heel = .0046 + .0007 * variant, toe = .024 + .002 * variant;
  const color = [1, .94, 1.07, .98][variant];
  const touchDecay = surface === 'stone' || surface === 'wood' ? .009 : .016;
  const coefficient = hz => 1 - Math.exp(-2 * Math.PI * hz * color / rate);
  const a = coefficient(105), b = coefficient(370), c = coefficient(1180), d = coefficient(2950);
  let seed = (7168321 + variant * 46271) ^ (surface === 'wood' ? 961 : surface === 'stone' ? 6757 : 12289);
  let low = 0, soft = 0, mid = 0, high = 0, max = 0;
  for (let i = 0; i < out.length; i++) {
    const t = i / rate;
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    const noise = seed / 2147483648 - 1;
    low += a * (noise - low);
    soft += b * (noise - soft);
    mid += c * (noise - mid);
    high += d * (noise - high);
    const pressure = smooth(t / heel) * Math.exp(-t / decay);
    const touch = smooth(t / .0028) * Math.exp(-t / touchDecay);
    const roll = Math.max(0, t - toe);
    const scuff = smooth(roll / .010) * Math.exp(-roll / .015);
    out[i] = ((soft - low) * 1.65 * pressure * body
      + ((mid - soft) + (high - mid) * (surface === 'stone' ? .43 : .20)) * touch * contact
      + ((mid - soft) + (high - mid) * .60) * scuff * grit) * smooth((seconds - t) / .023);
    max = Math.max(max, Math.abs(out[i]));
  }
  const gain = peak * [1, .87, .96, .91][variant] / max;
  for (let i = 0; i < out.length; i++) out[i] *= gain;
  return out;
}


export function spriteStepGait(sprite) {
  const { anim, face, activeCycle: cycle, distanceInCycle: phase, slot } = sprite || {};
  const frames = SHOE_CONTACT_FRAMES[face], clip = slot?.atlas.anims.walk;
  return anim === 'walk' && cycle > 0 && frames && clip ? { face, cycle, phase, frames, clip } : null;
}

function firstContact(gait, distance) {
  const { cycle, phase, frames, clip } = gait;
  const count = clip.to - clip.from + 1;
  const start = mod(phase - distance, cycle);
  let first = null;
  for (const frame of frames) {
    const at = mod((frame - clip.from) / count * cycle - start, cycle);
    if (at > 1e-8 && at <= distance + 1e-8 && (first == null || at < first.at)) first = { at, frame };
  }
  return first;
}

export function createFootstepTrack(play, surfaceAt = createFootSurfaceResolver()) {
  let walked = 0, lastStep = null, lastPosition = null, count = 0, still = 0;
  const events = [];
  function reset() { walked = 0; lastStep = null; lastPosition = null; still = 0; }
  return {
    reset,
    advance({ world, version, location, from, to, distance, dt, gait, riding, linkId, now = performance.now() }) {
      if (riding || distance > .32 || !Number.isFinite(distance)) { reset(); return; }
      if (distance < EPS || Math.hypot(to.x - from.x, to.z - from.z) < EPS) {
        still += dt;
        if (still >= AIR) reset();
        return;
      }
      if (!lastPosition || lastPosition.location !== location
          || Math.hypot(lastPosition.x - from.x, lastPosition.z - from.z) > .004) reset();
      lastPosition = { ...to, location }; still = 0;
      const sinceStep = lastStep === null ? walked : walked - lastStep;
      const contact = gait && firstContact(gait, distance);
      const onGait = contact && (lastStep === null || sinceStep + contact.at >= MIN_CONTACT_M);
      const limit = gait ? (lastStep === null ? FIRST + .14 : MAX_CONTACT_M) : (lastStep === null ? FIRST : STRIDE);
      const at = onGait ? contact.at : sinceStep + distance >= limit ? Math.max(0, limit - sinceStep) : null;
      if (at !== null) {
        const fraction = Math.min(1, at / distance);
        const x = from.x + (to.x - from.x) * fraction, z = from.z + (to.z - from.z) * fraction;
        const surface = surfaceAt(world, location, x, z, version, linkId);
        lastStep = walked + at;
        const variant = count++ % 4, signal = play(surface, variant);
        events.push({ surface, x, z, location, atMs: now, variant, mode: onGait ? 'gait' : 'distance',
          direction: gait?.face ?? null, contactFrame: onGait ? contact.frame : null,
          heard: !!signal, audioTime: signal ? signal.time : null });
        if (events.length > 160) events.shift();
      }
      walked += distance;
    },
    status: () => ({ count, events: [...events] }),
  };
}
