// 家具局部动作：复用家具位置和外观，不改库存、碰撞或存档。
const NO_HIT = () => {};
const clamp = value => Math.max(0, Math.min(1, value));
const ease = value => {
  const t = clamp(value);
  return t * t * (3 - 2 * t);
};

function collect(root, match) {
  const found = [];
  root.traverse(node => { if (match(node)) found.push(node); });
  return found;
}

function kitchenParts(root, ...parts) {
  return collect(root, node => node.isMesh && parts.includes(node.userData.part));
}

// 这些部件均在同一家具局部根下。换铰链时保留闭合姿态和拾取。
function moveParts(T, parts, x, y, z) {
  const parent = parts[0]?.parent;
  if (!parent || !parts.every(node => node.parent === parent)) return null;
  const pivot = new T.Group();
  pivot.position.set(x, y, z);
  parent.add(pivot);
  for (const node of parts) {
    node.position.sub(pivot.position);
    pivot.add(node);
  }
  return pivot;
}

function decoration(T, root, geometry, material, x, y, z) {
  const mesh = new T.Mesh(geometry, material);
  mesh.position.set(x, y, z);
  mesh.raycast = NO_HIT;
  root.add(mesh);
  return mesh;
}

function actionSpec(owner, id, labels) {
  return [{ id, get label() { return owner.active ? labels[1] : labels[0]; } }];
}

function switchAction(id, labels, apply, { duration=.42, timeout=0, tick } = {}) {
  let elapsed = 0;
  let progress = 0;
  let active = false;
  const api = {
    get active() { return active; },
    trigger(action) {
      if (action !== id) return false;
      active = !active;
      elapsed = 0;
      return true;
    },
    update(dt, reduced = false) {
      const step = Math.max(0, Math.min(.1, Number(dt) || 0));
      if (active) {
        elapsed += step;
        if (timeout && elapsed >= timeout) active = false;
      }
      const desired = active ? 1 : 0;
      const next = reduced ? desired : active
        ? Math.min(1, progress + step / duration) : Math.max(0, progress - step / duration);
      if (progress !== next) {
        progress = next;
        apply(ease(progress));
      }
      tick?.(progress, elapsed, reduced);
    },
    reset() {
      active = false; elapsed = progress = 0; apply(0); tick?.(0, 0, false);
    },
    describe() {
      return { id, active, progress, mode: active ? 'open' : progress ? 'closing' : 'closed' };
    },
  };
  api.actions = actionSpec(api, id, labels);
  // 活水是有时限的动作；其它开合只记在当前游玩会话，供家具重建复原。
  if (!timeout) {
    api.save = () => active;
    api.restore = state => {
      active = state === true;
      progress = active ? 1 : 0;
      elapsed = 0;
      apply(progress);
      tick?.(progress, 0, true);
    };
  }
  apply(0);
  return api;
}

function onceAction(id, label, apply, duration = .9) {
  let t = duration;
  let played = false;
  const api = {
    actions: [{ id, label }],
    trigger(action) {
      if (action !== id || t < duration) return false;
      t = 0;
      apply(0, played);
      return true;
    },
    update(dt, reduced = false) {
      if (t >= duration) return;
      t = reduced ? duration : Math.min(duration, t + Math.max(0, Math.min(.1, Number(dt) || 0)));
      apply(t / duration, played);
      if (t === duration) played = true;
    },
    reset() { t = duration; played = false; apply(0, false); },
    save() { return played || t < duration; },
    restore(state) { t = duration; played = state === true; apply(played ? 1 : 0, played); },
    describe() { return { id, active: t < duration, mode: t < duration ? 'working' : played ? 'done' : 'ready', progress: played || t < duration ? t / duration : 0 }; },
  };
  apply(0, false);
  return api;
}

function sink(T, root) {
  const [handle] = kitchenParts(root, 'tap-handle');
  const [basin] = kitchenParts(root, 'thin-water-surface', 'water-in-basin');
  const flow = root.getObjectByName('kitchen-interior:sink')?.userData.flow;
  if (!handle || !basin || !flow) return null;
  const group = new T.Group();
  group.name = '水槽的流水';
  root.add(group);
  const [x, top, z] = flow.outlet;
  const bottom = flow.surfaceY + .003;
  const length = top - bottom;
  const dryWater = basin.material.color.clone(), runningWater = new T.Color('#7dadba');
  const streamMaterial = new T.MeshBasicMaterial({ color: '#a4d4da', transparent: true, opacity: .69, depthWrite: false });
  const stream = decoration(T, group, new T.CylinderGeometry(.016, .022, length, 7), streamMaterial, x, top - length / 2, z);
  const glintMaterial = new T.MeshBasicMaterial({ color: '#edf5de', transparent: true, opacity: .79, depthWrite: false });
  const glint = new T.CylinderGeometry(.006, .004, .039, 5);
  const drops = [0, .21, .42, .63, .84].map((phase, i) => ({
    phase, mesh: decoration(T, group, glint, glintMaterial, x - .007 + (i % 2) * .016, top, z + .009),
  }));
  const rings = [0, .5].map(phase => {
    const material = new T.MeshBasicMaterial({ color:'#d5e5d4', transparent:true, opacity:.36, depthWrite:false, side:T.DoubleSide });
    const mesh = decoration(T, group, new T.RingGeometry(.091, .103, 19), material, x, bottom + .002, z);
    mesh.rotation.x = -Math.PI / 2;
    return {phase,mesh};
  });
  const base = handle.quaternion.clone();
  const turn = new T.Quaternion(), yAxis = new T.Vector3(0, 1, 0);
  return switchAction('water', ["打开龙头", "关上龙头"], p => {
    handle.quaternion.copy(turn.setFromAxisAngle(yAxis, p * Math.PI * .51)).multiply(base);
    group.visible = p > 0;
    stream.scale.set(.65 + p * .35, Math.max(.001, p), .65 + p * .35);
    stream.position.y = top - length * p / 2;
    streamMaterial.opacity = .83 * p;
    basin.material.color.copy(dryWater).lerp(runningWater, p);
  }, { duration: .25, timeout: 6, tick(p, elapsed, reduced) {
    if (!p) return;
    for (const {phase,mesh} of drops) {
      const q = reduced ? phase : (phase + elapsed * 3.1) % 1;
      mesh.visible = p > .4 && q < p;
      mesh.position.y = top - .022 - q * (length - .046);
    }
    for (const {phase,mesh} of rings) {
      const q = reduced ? phase : (phase + elapsed * 1.4) % 1;
      mesh.visible = p > .83;
      mesh.scale.setScalar(.24 + q * 1.1);
      mesh.material.opacity = (.45 - q * .35) * p;
    }
  } });
}

function counter(T, f, root) {
  const cloth = kitchenParts(root, 'dishcloth', 'dishcloth-fold');
  if (cloth.length !== 2) return null;
  const p = moveParts(T, cloth, f.w * .309, f.h + .016, f.d * .06);
  if (!p) return null;
  const marks = [-.162, -.03, .092, .19, .278].map((x, i) => {
    const mesh = decoration(T, root, new T.SphereGeometry(.018 + (i % 2) * .004, 5, 3),
      new T.MeshStandardMaterial({ color:i % 2 ? '#e2c592' : '#bad18b', roughness:1 }),
      x, f.h + .005, -f.d * .34 + .014 * (i % 2));
    mesh.scale.set(1, .32, .7);
    return mesh;
  });
  const home = p.position.clone();
  return onceAction('wipe', "擦台面", (t, wasClean) => {
    const reach = -.411 * f.d;
    const a = ease(t/.20), b = ease((t-.2)/.48), c = ease((t-.75)/.25);
    const sweep = home.x - (home.x + .16) * b;
    p.position.x = sweep + (home.x - sweep) * c;
    p.position.z = home.z + reach * a * (1-c);
    p.position.y = home.y + .046 * (Math.sin(a*Math.PI) + Math.sin(c*Math.PI));
    p.rotation.y = -.2 * Math.sin(Math.PI * b);
    for (const mark of marks) mark.visible = !wasClean && t < 1 && (t < .2 || mark.position.x < sweep - .12);
  }, 1.28);
}

function rack(T, f, root) {
  const parts = kitchenParts(root, 'upper-enamel-bowl', 'upper-enamel-bowl-lip');
  const p = moveParts(T, parts, .039, f.h*.88 + .018, -.008);
  if (!p) return null;
  const {x,y,z} = p.position;
  return switchAction('stack', ["把碗叠好", "把碗分开"], t => {
    const slide = ease((t-.17)/.66);
    p.position.set(x + (-.205 - x) * slide, y + .038 * t + .115 * Math.sin(Math.PI * t), z + .003 * slide);
    p.rotation.z = .14 * Math.sin(Math.PI * t);
  }, { duration:.57 });
}

function riceSurface(T, root) {
  const group = new T.Group();
  group.name = 'rice-jar-stock';
  group.visible = false;
  root.add(group);
  const mound = new T.LatheGeometry([
    [0, -.04], [.95, -.04], [1, -.016], [.98, 0], [.73, .009], [.38, .019], [0, .022],
  ].map(([radius,y]) => new T.Vector2(radius,y)), 36);
  decoration(T, group, mound, new T.MeshStandardMaterial({ color:'#dbcea5',roughness:1 }), 0, 0, 0);

  const kernel = new T.SphereGeometry(1, 6, 4);
  const faces = kernel.toNonIndexed();
  const coords = faces.attributes.position, normal = faces.attributes.normal;
  const positions = [], normals = [], colors = [];
  const palette = ['#efe5c2','#fff2d4','#d8c79f','#f1dfbc','#e5d6ad'].map(color => new T.Color(color));
  const grain = new T.Vector3(), direction = new T.Vector3();
  let seed = 72983;
  const roll = () => ((seed = (Math.imul(seed,1664525) + 1013904223) >>> 0) / 4294967296);
  for (let i = 0; i < 150; i++) {
    const radius = .93 * Math.sqrt((i + .4) / 150);
    const angle = 2.399963 * i + .28 * roll();
    const x = radius * Math.cos(angle), z = radius * Math.sin(angle);
    const y = .022 * (1 - radius ** 1.45) + .003 * roll();
    const turn = roll() * Math.PI, c = Math.cos(turn), s = Math.sin(turn);
    const long = .048 + .018 * roll(), wide = .019 + .008 * roll(), high = .0026 + .0012 * roll();
    const tint = palette[Math.floor(roll() * palette.length)];
    for (let j = 0; j < coords.count; j++) {
      grain.fromBufferAttribute(coords,j);
      direction.fromBufferAttribute(normal,j);
      positions.push(x + grain.x*long*c - grain.z*wide*s, y + grain.y*high, z + grain.x*long*s + grain.z*wide*c);
      const nx = direction.x / long, nz = direction.z / wide;
      direction.set(nx*c - nz*s, direction.y/high, nx*s + nz*c).normalize();
      normals.push(direction.x,direction.y,direction.z);
      colors.push(tint.r,tint.g,tint.b);
    }
  }
  faces.dispose();
  kernel.dispose();
  const geometry = new T.BufferGeometry();
  geometry.setAttribute('position', new T.Float32BufferAttribute(positions,3));
  geometry.setAttribute('normal', new T.Float32BufferAttribute(normals,3));
  geometry.setAttribute('color', new T.Float32BufferAttribute(colors,3));
  decoration(T, group, geometry, new T.MeshStandardMaterial({ vertexColors:true,roughness:.93 }), 0, 0, 0);
  return group;
}

function ricejar(T, f, root) {
  const parts = kitchenParts(root, 'rice-jar-lid', 'rice-jar-lid-knob');
  const r = Math.min(f.w, f.d) / 2 - .009;
  const h = f.h - .019;
  const x = .05, y = .014 + h * .95, z = r * .79;
  const p = moveParts(T, parts, x, y, z);
  if (!p) return null;
  const rice = riceSurface(T,p.parent);
  let stock = 0, open = 0, level = 0;
  const play = switchAction('lid', ["揭开米缸", '盖好米缸'], t => {
    p.rotation.x = .92 * t;
    p.rotation.z = .24 * t;
    p.position.y = y + .035 * t;
    open = t;
    rice.visible = stock > 0 && open > .18;
  }, { duration:.40 });
  play.setRiceStock = value => {
    const next = Number.isSafeInteger(value) && value > 0 ? value : 0;
    if (next === stock) return;
    stock = next;
    // 少量时也能从打开的缸口看见米，余量增加后米面逐渐接近缸沿。
    level = stock === 0 ? 0 : [0,.58,.70,.79][stock] ?? (.85 - .06 * Math.exp(-.37 * (stock-3)));
    const wall = level <= .64 ? .81 + .04 * (level-.38)/.26 : .85 - .22 * (level-.64)/.24;
    const radius = r * (wall - .02);
    rice.position.y = .014 + h * level;
    rice.scale.set(radius,1,radius);
    rice.visible = stock > 0 && open > .18;
  };
  const describe = play.describe;
  play.describe = () => ({ ...describe(), stock, riceLevel:level, riceVisible:rice.visible });
  return play;
}

function namedSwitch(T, f, root) {
  const get = id => root.getObjectByName(`生活活动:${id}`);
  if (f.id === 'bedsidetable') {
    const p = get('drawer');
    if (!p) return null;
    const z = p.position.z;
    return switchAction('drawer', ["拉开抽屉", "推回抽屉"], t => { p.position.z = z - .176 * t; }, { duration:.33 });
  }
  if (f.id === 'chest' || f.id === 'toolbox') {
    const p = get('lid');
    if (!p) return null;
    return switchAction('lid', f.id === 'chest' ? ['打开木箱', '合上木箱'] : ['打开工具箱', '合上工具箱'],
      t => { p.rotation.x = t * (f.id === 'chest' ? 1.12 : 1.34); }, { duration:.45 });
  }
  if (f.id === 'baskets') {
    const small = get('small-basket'), strap = get('basket-handle'), cloth = get('basket-cloth');
    if (!small || !strap || !cloth) return null;
    const orig = small.position.clone();
    const fabric = cloth.position.clone();
    return switchAction('nest', ["叠好篮筐", "把篮筐分开"], t => {
      const slide = ease((t-.22)/.67);
      const lift = ease(t/.39);
      small.position.set(orig.x + .25*slide, orig.y + .25*lift + .17*Math.sin(Math.PI*t), orig.z - .109*slide);
      strap.rotation.x = 1.47 * ease(t/.23);
      cloth.position.set(fabric.x, fabric.y - .215 * ease(t/.34), fabric.z);
    }, { duration:.59 });
  }
  return null;
}

export function makeIndoorObjectPlay(THREE, f, g) {
  if (f.id === 'sink') return sink(THREE, g);
  if (f.id === 'counter') return counter(THREE, f, g);
  if (f.id === 'bowlrack') return rack(THREE, f, g);
  if (f.id === 'ricejar') return ricejar(THREE, f, g);
  return namedSwitch(THREE, f, g);
}
