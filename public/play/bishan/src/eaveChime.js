const STRIKER_LENGTH = .103, STRIKER_RADIUS = .012, LIP_INNER = .052;
const CONTACT = Math.asin((LIP_INNER - STRIKER_RADIUS) / STRIKER_LENGTH);
const GUST_SECONDS = 3.7;
const smooth = v => { const t = Math.max(0, Math.min(1, v)); return t * t * (3 - 2 * t); };

// 程序铃音：一声短接触与三个衰减泛音。通过原环境增益后，峰值约 0.014。
export function makeEaveChimePcm(rate) {
  const data = new Float32Array(Math.round(.48 * rate));
  let seed = 5819, peak = 0, low = 0;
  for (let i = 0; i < data.length; i++) {
    const t = i / rate;
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    low += .25 * (seed / 2147483648 - 1 - low);
    data[i] = smooth(t / .0018) * smooth((.48 - t) / .08) * (
      .54 * Math.sin(2 * Math.PI * 1021 * t) * Math.exp(-t / .105)
      + .24 * Math.sin(2 * Math.PI * 1717 * t) * Math.exp(-t / .075)
      + .10 * Math.sin(2 * Math.PI * 2693 * t) * Math.exp(-t / .042)
      + low * .13 * Math.exp(-t / .006));
    peak = Math.max(peak, Math.abs(data[i]));
  }
  for (let i = 0; i < data.length; i++) data[i] *= .142 / peak;
  return data;
}

export function eaveChimePose(time, strength, direction = 1) {
  const bodyTime = Math.max(0, time);
  const t = Math.max(0, time - .22);
  const body = direction * .15 * strength * smooth(bodyTime / .4) * Math.sin(bodyTime * 3.55) * Math.exp(-bodyTime * .65);
  const relative = direction * strength * smooth(t / .30) * Math.sin(t * 4.25) * Math.exp(-t * .54);
  const clapper = Math.max(-CONTACT, Math.min(CONTACT, relative));
  return { body, clapper, contact: Math.abs(relative) >= CONTACT ? Math.sign(relative) : 0,
    rimGap: LIP_INNER - STRIKER_RADIUS - Math.abs(Math.sin(clapper) * STRIKER_LENGTH) };
}

// 吊点以梁的实际几何尺寸为准。梁的局部 Y 轴沿跨度，反转它的旋转后铃可以垂直悬挂。
export function mountEaveChime(THREE, beam) {
  if (!beam?.geometry?.parameters) return null;
  const { width, height } = beam.geometry.parameters;
  const anchor = new THREE.Vector3(0, height * .017, 0);
  const down = new THREE.Vector3(0, -width / 2 + .004, 0).applyQuaternion(beam.quaternion.clone().invert());
  const group = new THREE.Group(); group.name = 'eave_chime'; group.position.copy(anchor.add(down));
  group.quaternion.copy(beam.quaternion).invert(); beam.add(group);
  const body = new THREE.Group(), striker = new THREE.Group(); group.add(body); body.add(striker);
  const brass = new THREE.MeshStandardMaterial({ color: '#967144', roughness: .64, metalness: .24, side: THREE.DoubleSide });
  const hemp = new THREE.MeshStandardMaterial({ color: '#745b3f', roughness: .93 });
  const paper = new THREE.MeshStandardMaterial({ color: '#c7ac77', roughness: .98 });
  const mesh = (parent, g, m, y) => { const part = new THREE.Mesh(g, m); part.position.y = y; parent.add(part); return part; };
  mesh(group, new THREE.SphereGeometry(.013, 8, 6), hemp, -.005);
  mesh(body, new THREE.CylinderGeometry(.0045, .0045, .081, 8), hemp, -.044);
  const profile = [[0,-.078],[.018,-.079],[.032,-.089],[.044,-.113],[.055,-.154],[.061,-.177],
    [.061,-.187],[LIP_INNER,-.187],[LIP_INNER,-.16],[.046,-.142],[.035,-.111],[.021,-.093],[0,-.089]];
  mesh(body, new THREE.LatheGeometry(profile.map(([r,y]) => new THREE.Vector2(r,y)), 24), brass, 0);
  striker.position.y = -.08;
  mesh(striker, new THREE.CylinderGeometry(.0028, .0028, .158, 6), hemp, -.079);
  mesh(striker, new THREE.SphereGeometry(STRIKER_RADIUS, 10, 8), brass, -STRIKER_LENGTH);
  mesh(striker, new THREE.BoxGeometry(.036, .066, .004), paper, -.172);
  group.visible = false;
  return { group, beam, pose(p) { body.rotation.z = p.body; striker.rotation.z = p.clapper; } };
}

export function createEaveChime({ ring, silence, random = Math.random }) {
  let rig = null, gust = null, wait = null, nextLong = false, visible = false;
  const origin = { x: 0, y: 0, z: 0 };
  let pose = eaveChimePose(0, 0), strikes = 0, sounded = 0, elapsed = 0, last = null;
  function cancel() {
    if (gust) nextLong = true;
    gust = null; wait = null; pose = eaveChimePose(0, 0);
    rig?.pose(pose); silence();
  }
  return {
    mount(next) {
      if (rig) cancel();
      rig = next;
      if (rig) {
        const at = rig.group.getWorldPosition(rig.group.position.clone());
        Object.assign(origin, { x: at.x, y: at.y, z: at.z });
      }
    },
    touch({ reduced = false, action = true } = {}) {
      if (!rig || !visible) return false;
      if (reduced) {
        cancel();
        strikes++;
        const heard = action && ring(.86,true);
        if (heard) sounded++;
        last = { elapsed, contact: 1, rimGap: 0, heard: !!heard, gain: .86 };
        return true;
      }
      gust = { time: 0, strength: .94, direction: 1, contact: 0, hits: 0, manual: true };
      wait = null;
      return true;
    },
    cancel,
    update({ dt, show, active, reduced, night, x, z, ambient, action = true }) {
      if (!rig) return;
      const wasVisible = visible;
      visible = show && rig.beam.visible;
      rig.group.visible = visible;
      const distance = Math.hypot(x - origin.x, z - origin.z);
      if (!visible || !active || reduced || (night && !gust?.manual) || distance > 5.6) {
        if (gust || wait != null || (wasVisible && !visible)) cancel();
        return;
      }
      const step = Math.min(.10, Math.max(0, dt));
      elapsed += step;
      if (!gust) {
        // 只计院里近处的前台时间；长间隔不会在暂停、切景或夜里积欠。
        if (wait == null) wait = nextLong ? 65 + random() * 50 : 9 + random() * 6;
        wait -= step;
        if (wait > 0) return;
        const choice = random(), direction = random() < .5 ? -1 : 1;
        gust = { time: 0, strength: choice < .78 ? .66 : .82, direction, contact: 0, hits: 0 };
        wait = null; nextLong = true;
      }
      gust.time += step;
      pose = eaveChimePose(gust.time, gust.strength, gust.direction);
      rig.pose(pose);
      if (pose.contact && pose.contact !== gust.contact && gust.hits < 2) {
        gust.hits++; strikes++;
        const gain = Math.max(.36, 1 - distance * .105) * (gust.hits === 1 ? 1 : .64);
        const heard = (gust.manual ? action : ambient) && ring(gain,gust.manual);
        if (heard) sounded++;
        last = { elapsed, gustTime: gust.time, contact: pose.contact, rimGap: pose.rimGap, heard: !!heard, gain };
      }
      gust.contact = pose.contact;
      if (gust.time >= GUST_SECONDS) { gust = null; pose = eaveChimePose(0, 0); rig.pose(pose); }
    },
    status() {
      return { mounted: !!rig, visible, anchor: { ...origin }, beam: rig?.beam.name, phase: gust ? 'gust' : 'idle',
        wait, elapsed, pose: { ...pose }, strikes, sounded, last };
    },
  };
}
