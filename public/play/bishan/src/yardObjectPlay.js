import { PUMP_HINGE, PUMP_SPOUT } from './ruralHandPump.js';

const NO_HIT = () => {};
const clamp = v => Math.max(0, Math.min(1, v));
const lerp = (a, b, t) => a + (b - a) * t;
const step = v => { const t = clamp(v); return t * t * (3 - 2 * t); };
const elapsed = dt => Number.isFinite(dt) ? Math.min(.1, Math.max(0, dt)) : 0;

function mesh(T, g, name, geometry, material, x, y, z) {
  const o = new T.Mesh(geometry, material);
  o.name = name;
  o.position.set(x, y, z);
  o.raycast = NO_HIT;
  g.add(o);
  return o;
}

function zoneHit(T, root, size, center) {
  const hit = mesh(T, root, 'household-pick-volume', new T.BoxGeometry(...size),
    new T.MeshBasicMaterial({ colorWrite:false, depthWrite:false }), ...center);
  hit.raycast = T.Mesh.prototype.raycast;
}

function interaction(id, label, seconds, frame, done, inspect, prepareRestore) {
  let clock = null, uses = 0;
  function finish() {
    // 先摆到完成帧，再提交最终状态。
    frame(1);
    done?.();
    clock = null;
  }
  return {
    actions: [{ id, label }],
    trigger(action = id) {
      if (action !== id || clock !== null) return false;
      uses++;
      clock = 0;
      frame(0);
      return true;
    },
    update(dt, reduced = false) {
      if (clock === null) return;
      if (reduced) return finish();
      clock += elapsed(dt);
      if (clock >= seconds) finish();
      else frame(clock / seconds);
    },
    save: () => ({ uses }),
    restore(saved) {
      if (!Number.isSafeInteger(saved?.uses) || saved.uses < 1) return;
      uses = saved.uses;
      prepareRestore?.(uses);
      finish();
    },
    describe: () => ({ uses, active: clock !== null, ...inspect() }),
  };
}

function pump(T, root) {
  const arm = root.getObjectByName('hand-pressure-lever');
  const grip = root.getObjectByName('worn-wood-grip');
  const piston = root.getObjectByName('piston-rod');
  if (!arm || !grip || !piston) return null;
  const handle = new T.Group();
  handle.name = 'moving-pump-handle';
  handle.position.set(...PUMP_HINGE.center);
  root.add(handle);
  for (const part of [arm, grip]) {
    handle.add(part);
    part.position.sub(handle.position);
  }
  const axis = new T.Vector3(...PUMP_HINGE.axis).normalize();
  const packingY = piston.position.y;
  const [x, y, z] = PUMP_SPOUT;
  const waterTint = new T.MeshStandardMaterial({ color:'#9bc1ba', roughness:.47,
    emissive:'#3a736e', emissiveIntensity:.26, side:T.DoubleSide });
  const a = new T.Shape();
  a.moveTo(-.173,-.074); a.lineTo(-.133,-.111); a.lineTo(.147,-.111); a.lineTo(.185,-.074);
  a.lineTo(.185,.069); a.lineTo(.144,.110); a.lineTo(-.136,.110); a.lineTo(-.173,.070); a.closePath();
  const water = mesh(T, root, 'pump-trough-water', new T.ShapeGeometry(a), waterTint, .014, .139, .132);
  water.rotation.x = -Math.PI / 2;
  const glint = mesh(T, root, 'pump-water-glint', new T.TorusGeometry(.041,.004,5,14),
    new T.MeshBasicMaterial({ color:'#c9e0d4', transparent:true, opacity:0 }), x, .16, z);
  glint.rotation.x = -Math.PI / 2;
  const stream = mesh(T, root, 'pump-water-stream', new T.CylinderGeometry(.011,.015,1,8), waterTint, x, .35, z);
  const drops = Array.from({ length:3 }, (_, j) => mesh(T, root, 'pump-splash-' + j,
    new T.SphereGeometry(.012,6,5), waterTint, x, .17, z));
  let collected = 0, amount = 0;
  function showFill(fill) {
    amount = fill;
    water.visible = fill > .015;
    water.scale.setScalar(lerp(.36, 1, fill));
    water.position.y = lerp(.141, .189, fill);
  }
  showFill(0);
  stream.visible = glint.visible = false;
  drops.forEach(drop => { drop.visible = false; });
  zoneHit(T, root, [.62,.94,.48], [.01,.49,-.025]);
  const pulse = (p, begin, end) => step((p - begin) / .085) * (1 - step((p - end) / .105));
  return interaction('pump', '压两下水泵', 1.55, p => {
    const stroke = pulse(p,.05,.17) + pulse(p,.42,.54);
    handle.quaternion.setFromAxisAngle(axis, .64 * stroke);
    piston.position.y = packingY - .039 * stroke;
    const first = pulse(p,.115,.255), second = pulse(p,.485,.655);
    const flow = Math.max(first,second);
    showFill(collected + (1 - collected) * .80 * (.49 * step((p - .15) / .23) + .51 * step((p - .51) / .26)));
    const basinY = water.position.y + .004;
    const visibleDepth = (y - basinY) * step(flow * 2.8);
    stream.visible = flow > .035;
    stream.position.y = y - visibleDepth / 2;
    stream.scale.set(.66 + .52 * flow, Math.max(.001,visibleDepth), .66 + .52 * flow);
    glint.visible = flow > .01;
    glint.position.y = basinY;
    glint.material.opacity = flow * .8;
    glint.scale.setScalar(.55 + .71 * (1 - flow));
    drops.forEach((drop,j) => {
      const t = (p * 7 + j / 3) % 1;
      drop.visible = flow > .16 && t < .93;
      const angle = j * Math.PI * 2 / 3 + .65;
      drop.position.set(x + .060 * t * Math.cos(angle), basinY + .095 * t * (1 - t), z + .047 * t * Math.sin(angle));
    });
  }, () => { collected = amount; }, () => ({
    handleAngle: 2 * Math.acos(clamp(Math.abs(handle.quaternion.w))),
    flowing:stream.visible, waterLevel:amount,
    spout:[x,y,z], surfaceY:water.position.y,
  }), uses => { collected = 1 - .2 ** (uses - 1); });
}

function drying(T, root) {
  const tray = root.getObjectByName('drying-tray-with-radish');
  const chips = tray?.getObjectByName('drying-radish-slices');
  if (!Array.isArray(chips?.userData.centers)) return null;
  const centers = chips.userData.centers.map(a => new T.Vector3(...a));
  const landed = centers.map((_,j) => {
    const t = j / 9 * Math.PI * 2 + .26;
    const radius = j % 3 === 0 ? .10 : .160;
    return new T.Vector3(Math.cos(t)*radius,.034,Math.sin(t)*radius);
  });
  const poses = Array.from({length:chips.count}, (_,i) => {
    const m = new T.Matrix4();
    chips.getMatrixAt(i,m);
    return m;
  });
  const palettes = ['#b88a5e','#b9844f','#ca945b','#aa6945'];
  const color = new T.Color();
  chips.frustumCulled = false;
  const tilt = tray.rotation.x;
  const move = new T.Matrix4(), transform = new T.Matrix4(), toCenter = new T.Matrix4(), back = new T.Matrix4();
  const pose = new T.Matrix4();
  let turned = false, angle = 0, flipping = 0;
  zoneHit(T, root, [.70,.58,.45], [0,.42,0]);
  return interaction('turn', "给萝卜干翻个面", .9, p => {
    tray.rotation.x = tilt + .23 * Math.sin(Math.PI * p);
    for (let j=0; j<centers.length; j++) {
      const old = centers[j];
      const target = landed[j];
      const t = step((p - (j % 3) * .13) / .62);
      let h = .135 * 4 * t * (1 - t);
      if (p === 1 || p === 0) h = 0;
      const from = turned ? target : old;
      toCenter.makeTranslation(-old.x,-old.y,-old.z);
      transform.makeRotationX(angle + Math.PI * t);
      back.makeTranslation(lerp(from.x,target.x,t), .034 + h, lerp(from.z,target.z,t));
      move.multiplyMatrices(back, transform).multiply(toCenter);
      for (let edge=0; edge<2; edge++) {
        const i = j * 2 + edge;
        chips.setMatrixAt(i, pose.multiplyMatrices(move,poses[i]));
        if (t > .5) chips.setColorAt(i,color.set(palettes[(j + edge + (turned ? 1 : 0)) % palettes.length]));
      }
    }
    chips.instanceMatrix.needsUpdate = true;
    if (chips.instanceColor) chips.instanceColor.needsUpdate = true;
    flipping = p < 1 ? Math.sin(Math.PI * p) : 0;
  }, () => { turned = true; angle = (angle + Math.PI) % (Math.PI * 2); }, () => ({
    turned, flipping, trayTilt:tray.rotation.x, radishCount:centers.length,
  }), uses => { turned = uses > 1; angle = ((uses - 1) % 2) * Math.PI; });
}

function broom(T, root) {
  const moving = new T.Group();
  const anchor = [0,.013,.10];
  moving.name = 'moving-sorghum-broom';
  for (const part of root.children.slice()) {
    moving.add(part);
    part.position.set(part.position.x - anchor[0], part.position.y - anchor[1], part.position.z - anchor[2]);
  }
  moving.position.set(...anchor);
  root.add(moving);
  const tips = (root.userData.bristleTips ?? []).map(p => new T.Vector3(...p).sub(moving.position));
  const probe = new T.Vector3();
  const mark = new T.Shape();
  mark.moveTo(-.043,0); mark.quadraticCurveTo(-.012,.029,.045,.008); mark.quadraticCurveTo(.008,-.027,-.043,0);
  const geometry = new T.ShapeGeometry(mark,3);
  geometry.rotateX(-Math.PI/2);
  const tones = ['#ad7941','#b49960','#8b734a','#885a38'];
  const colors = tones.map(color => new T.MeshStandardMaterial({ color, roughness:1, side:T.DoubleSide }));
  const leafOrigins = [[.30,.32], [.16,.34], [.25,.40], [.05,.39], [-.02,.32], [-.11,.41], [-.25,.32]];
  const leaves = leafOrigins.map(([x,z],i) => {
    const leaf = mesh(T,root,'sweepable-leaf-' + i,geometry,colors[i % colors.length],x,.015,z);
    leaf.rotation.y = i * .88;
    leaf.scale.setScalar(.60 + (i % 3) * .19);
    return leaf;
  });
  let clean = false, groundStroke = false, bristleGroundY = 0;
  // 接近路径的落叶不参与拾取。
  zoneHit(T,root,[.30,.93,.16],[-.065,.49,.08]);
  return interaction('sweep', "扫扫地", 1.42, p => {
    const place = step(p/.19), retreat = step((p - .77)/.23);
    const travel = step((p - .23)/.50);
    const sweep = lerp(.40,-.43,travel);
    const stroke = place * (1-retreat);
    moving.rotation.set(.18 * stroke,0,(.22 + .42 * (travel-.5)) * stroke);
    const tipFloor = Math.min(0, ...tips.map(tip => probe.copy(tip).applyQuaternion(moving.quaternion).y));
    const lifted = .095 * (4 * place * (1-place) + 4 * retreat * (1-retreat));
    moving.position.set(sweep * stroke, lerp(anchor[1], .008 - tipFloor, stroke) + lifted, lerp(anchor[2],.349,stroke));
    bristleGroundY = moving.position.y + tipFloor;
    groundStroke = p >= .23 && p <= .73;
    if (!clean) {
      leaves.forEach((leaf,i) => {
        const [ox,oz] = leafOrigins[i];
        const gather = p <= .23 ? 0 : step((ox + .12 - sweep)/Math.max(.12,ox + .50));
        const pileX = -.46 - (i % 3) * .017, pileZ = .34 + Math.floor(i / 3) * .023;
        leaf.position.set(lerp(ox,pileX,gather), .015 + .012 * 4 * gather * (1-gather), lerp(oz,pileZ,gather));
        leaf.rotation.y = i * .88 + gather * 1.26;
      });
    }
  }, () => { clean = true; }, () => ({
    clean, groundStroke, bristleGroundY, bristles: moving.position.toArray(),
    leaves:leaves.map(o => [o.position.x,o.position.z]),
  }), () => { clean = false; });
}

export function makeYardObjectPlay(THREE, id, root) {
  if (id === 'pump') return pump(THREE,root);
  if (id === 'drying') return drying(THREE,root);
  if (id === 'broom') return broom(THREE,root);
  return null;
}
