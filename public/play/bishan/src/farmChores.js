// 工序和产物随主存档一起保存；任何一步都可离开，收获只在完成时提交一次。
export const SWEEP_SITE = Object.freeze({ x: 4.35, z: -3.7 });
export const COMPOST_SITE = Object.freeze({
  x: 9.82,
  z: -3.65,
  stand: Object.freeze({ x: 9.875, z: -4.375 }),
});
export const CHORE_SPECS = Object.freeze({
  sweep: {
    name: '扫院门',
    place: '院门内侧',
    reason: '树叶堵在进门的石板上。扫进簸箕，再送到堆肥角。',
    steps: ['拿笤帚', '扫进簸箕', '送到堆肥角'],
    ...SWEEP_SITE,
  },
  shoes: {
    name: '编草鞋',
    place: '工作角',
    reason: '木箱里还有阿公存下的长稻草。编一双鞋，出门时可以穿。',
    steps: ['拿长稻草', '挑草捶软', '绷好经绳', '交错编底', '收紧鞋耳'],
    object: 'workbench',
  },
  drying: {
    name: '晒茄子干',
    place: '檐下晒架',
    reason: '茄子已经蒸熟切开。摊开晒，翻过面，干透才收进袋。',
    steps: ['取竹盘', '摊开茄条', '晒第一面', '翻面再晒', '收进布袋'],
    object: 'drying',
  },
  soil: {
    name: '松土开畦',
    place: '后院菜地',
    reason: '土面结成了硬壳。先捡石子，再碎土，畦面平了才好播种。',
    steps: ['拿锄头', '捡石子', '逐块碎土', '整平畦面'],
    object: 'garden-5',
    x: -3.7,
    z: 4.625,
  },
  fence: {
    name: '补篱笆',
    place: '院门右边',
    reason: '下横档断了一截，竹片晃得厉害。换一条长竹片，再把两头扎牢。',
    steps: ['取旧料', '选好竹片', '嵌进横档', '交叉扎两头', '试一试牢不牢'],
    x: 6.9,
    z: -4.35,
  },
});
const arr = (n) => Array(n).fill(false);
const num = (x, max = 100000) => (Number.isFinite(x) && x >= 0 ? Math.min(max, x) : 0);
const flags = (v, n) => Array.from({ length: n }, (_, i) => v?.[i] === true);
export function newFarmChores() {
  return {
    version: 1,
    active: null,
    introSeen: false,
    supplies: { straw: 1, bamboo: 1, twine: 1 },
    carried: { straw: 0, bamboo: 0, twine: 0 },
    sweep: {
      tool: false,
      carrying: false,
      leaves: arr(6),
      positions: [
        [-0.42, -0.19],
        [-0.1, -0.26],
        [0.28, -0.19],
        [-0.4, 0.22],
        [-0.03, 0.24],
        [0.33, 0.18],
      ],
      done: false,
    },
    shoes: { prepared: false, warps: arr(4), rows: 0, tied: false, done: false, worn: false },
    drying: {
      tray: false,
      spread: arr(4),
      slots: Array(4).fill(-1),
      flips: arr(4),
      packed: arr(4),
      light: 0,
      lastAt: null,
      covered: false,
      done: false,
    },
    soil: {
      stones: arr(3),
      clods: arr(6),
      fed: false,
      fertilized: false,
      inherited: false,
      done: false,
      bedId: 'garden-5',
    },
    fence: { selected: false, fitted: false, ties: arr(2), done: false },
    compost: 0,
    compostReadyAt: null,
    pantry: 0,
    records: [],
  };
}
export function restoreFarmChores(raw) {
  const s = newFarmChores();
  if (!raw || raw.version !== 1) return s;
  s.active = Object.hasOwn(CHORE_SPECS, raw.active) ? raw.active : null;
  s.introSeen = raw.introSeen === true;
  for (const k of Object.keys(s.supplies))
    for (const group of ['supplies', 'carried'])
      if (raw[group]?.[k] != null) s[group][k] = Math.floor(num(raw[group][k], 1));
  for (const [key, base] of Object.entries(s))
    if (
      base &&
      typeof base === 'object' &&
      !Array.isArray(base) &&
      !['supplies', 'carried'].includes(key)
    ) {
      for (const [k, v] of Object.entries(base)) {
        if (Array.isArray(v) && k !== 'positions' && k !== 'slots') base[k] = flags(raw[key]?.[k], v.length);
        else if (typeof v === 'boolean') base[k] = raw[key]?.[k] === true;
      }
    }
  if (s.sweep.done) s.sweep.carrying = false;
  if (s.active && s[s.active].done) s.active = null;
  s.shoes.rows = Math.floor(num(raw.shoes?.rows, 6));
  s.sweep.positions = s.sweep.positions.map((p, i) =>
    Array.isArray(raw.sweep?.positions?.[i]) &&
    raw.sweep.positions[i].length === 2 &&
    raw.sweep.positions[i].every(Number.isFinite)
      ? raw.sweep.positions[i].map((x) => Math.max(-0.9, Math.min(1, x)))
      : p
  );
  s.drying.light = num(raw.drying?.light, 180);
  // 旧档里茄条按原次序摆放。缺失或重复的位置只补到盘上的空位。
  const free = new Set([0, 1, 2, 3]);
  s.drying.spread.forEach((laid, i) => {
    if (!laid) return;
    const slot = raw.drying?.slots?.[i] ?? i;
    if (free.delete(slot)) s.drying.slots[i] = slot;
  });
  s.drying.spread.forEach((laid, i) => {
    if (laid && s.drying.slots[i] < 0) {
      const slot = free.values().next().value;
      free.delete(slot);
      s.drying.slots[i] = slot;
    }
  });
  s.drying.lastAt = Number.isFinite(raw.drying?.lastAt) ? Math.max(0, raw.drying.lastAt) : null;
  s.compost = Math.floor(num(raw.compost, 1));
  s.pantry = Math.floor(num(raw.pantry, 1));
  s.compostReadyAt = Number.isFinite(raw.compostReadyAt) ? Math.max(0, raw.compostReadyAt) : null;
  s.records = Array.isArray(raw.records)
    ? raw.records
        .filter(
          (r) => Object.hasOwn(CHORE_SPECS, r?.id) && typeof r.text === 'string' && Number.isFinite(r.at)
        )
        .slice(-20)
        .map((r) => ({ id: r.id, text: r.text.slice(0, 240), at: r.at }))
    : [];
  return s;
}
export function sunlight(a, b) {
  if (!Number.isFinite(a) || !Number.isFinite(b) || b <= a) return 0;
  let total = 0;
  for (
    let day = Math.floor(a / 1440);
    day <= Math.min(Math.floor(b / 1440), Math.floor(a / 1440) + 30);
    day++
  )
    total += Math.max(0, Math.min(b, day * 1440 + 1020) - Math.max(a, day * 1440 + 420));
  return total;
}
export function settleDrying(s, time) {
  if (s.compostReadyAt !== null && time >= s.compostReadyAt) {
    s.compost = 1;
    s.compostReadyAt = null;
  }
  const d = s.drying,
    previous = d.lastAt;
  d.lastAt = time;
  if (d.done || !d.spread.every(Boolean) || d.covered || previous === null) return false;
  const limit = d.flips.every(Boolean) ? 180 : 90;
  const before = d.light;
  d.light = Math.min(limit, d.light + sunlight(previous, time));
  return before !== d.light;
}
export function choreStep(s, id, tools) {
  const j = s[id];
  if (j.done) return CHORE_SPECS[id].steps.length;
  if (id === 'sweep') return !j.tool ? 0 : j.leaves.every(Boolean) ? 2 : 1;
  if (id === 'shoes')
    return !s.carried.straw && !j.prepared
      ? 0
      : !j.prepared
      ? 1
      : !j.warps.every(Boolean)
      ? 2
      : j.rows < 6
      ? 3
      : 4;
  if (id === 'drying')
    return !j.tray
      ? 0
      : !j.spread.every(Boolean)
      ? 1
      : j.light < 90
      ? 2
      : !j.flips.every(Boolean) || j.light < 180
      ? 3
      : 4;
  if (id === 'soil')
    return tools?.equipped !== 'hoe' ? 0 : !j.stones.every(Boolean) ? 1 : !j.clods.every(Boolean) ? 2 : 3;
  return (!s.carried.bamboo || !s.carried.twine) && !j.selected
    ? 0
    : !j.selected
    ? 1
    : !j.fitted
    ? 2
    : !j.ties.every(Boolean)
    ? 3
    : 4;
}
const fail = (text) => ({ ok: false, text });
export function sweptPath(job, path) {
  if (
    !Array.isArray(path) ||
    path.length < 2 ||
    path.length > 160 ||
    path.some((p) => !Array.isArray(p) || p.length !== 2 || !p.every(Number.isFinite))
  )
    return null;
  const positions = job.positions.map((p) => [...p]),
    leaves = [...job.leaves];
  let moved = false;
  for (let n = 1; n < path.length; n++) {
    const a = path[n - 1],
      b = path[n],
      dx = b[0] - a[0],
      dz = b[1] - a[1],
      len = Math.hypot(dx, dz);
    if (len < 0.006 || len > 0.7) continue;
    for (let i = 0; i < positions.length; i++) {
      if (leaves[i]) continue;
      const p = positions[i],
        u = Math.max(0, Math.min(1, ((p[0] - a[0]) * dx + (p[1] - a[1]) * dz) / (len * len)));
      if (Math.hypot(p[0] - (a[0] + u * dx), p[1] - (a[1] + u * dz)) > 0.24) continue;
      p[0] = Math.max(-0.85, Math.min(0.95, p[0] + dx * 0.91));
      p[1] = Math.max(-0.6, Math.min(0.65, p[1] + dz * 0.91));
      moved = true;
      if (Math.abs(p[0] - 0.72) < 0.24 && Math.abs(p[1] - 0.1) < 0.29) {
        leaves[i] = true;
        p[0] = 0.72;
        p[1] = 0.1;
      }
    }
  }
  return { positions, leaves, moved };
}
const texts = {
  sweep: '在院门扫起六堆树叶，倒进了堆肥角。石板路清出来了，落叶可以拿去肥地。',
  shoes: '在工作角绷好经绳，交错编了六道鞋底，收紧鞋耳。草鞋装进行囊了，随时可以穿。',
  drying: '在檐下把茄条逐片摊开、翻面，晒透后装袋。茄子干可以带走，也可以收进厨房的菜罐。',
  soil: '在后院捡净石子，把六块硬土敲碎。新菜畦可以播种了。',
  fence: '在院门右边补上长竹片，两头交叉扎牢。下横档不再晃，缺口补上了。',
};
function finish(s, id, time) {
  if (s[id].done) return fail('这件已经做完了。');
  s[id].done = true;
  s.active = null;
  let text = texts[id];
  if (id === 'soil' && s.soil.fed) text += '还拌进了扫来的落叶肥。';
  s.records.push({ id, at: time, text });
  if (id === 'sweep') {
    s.sweep.carrying = false;
    s.compost = 0;
    s.compostReadyAt = time + 4320;
    text = '在院门扫起六堆树叶，送进了堆肥角。石板路清出来了。先沤几天，等腐熟了再给后院用。';
    s.records.at(-1).text = text;
  }
  return { ok: true, done: id, text };
}
export function farmAction(s, id, action, value, { time = 420, tools = {}, inventory = {} } = {}) {
  if (!Object.hasOwn(CHORE_SPECS, id)) return fail('找不到这件活。');
  settleDrying(s, time);
  const j = s[id];
  if (id === 'soil' && action === 'feed' && j.done && !j.fed && s.compost) {
    j.fed = true;
    s.compost--;
    const record = s.records.findLast((r) => r.id === 'soil');
    if (record) record.text += '后来把腐熟的落叶肥也拌进去了。';
    return { ok: true, text: '腐熟的落叶肥拌进土里了。' };
  }
  if (j.done && action !== 'wear') return fail('这件已经做完了。');
  if (!j.done) s.active = id;
  s.introSeen = true;
  const step = choreStep(s, id, tools);
  if (action === 'take') {
    const keys = id === 'shoes' ? ['straw'] : id === 'fence' ? ['bamboo', 'twine'] : [];
    if (!keys.length || keys.some((key) => !s.supplies[key])) return fail('这份旧料已经取过了。');
    for (const key of keys) {
      s.supplies[key]--;
      s.carried[key]++;
    }
    return { ok: true, text: '旧料放进行囊了。用多少取多少，不用买。' };
  }
  if (id === 'sweep') {
    if (action === 'tool' && step === 0) j.tool = true;
    else if (action === 'stroke' && step === 1) {
      const next = sweptPath(j, value);
      if (!next?.moved) return fail('笤帚要贴着叶子扫。朝簸箕的开口收拢。');
      j.positions = next.positions;
      j.leaves = next.leaves;
      return {
        ok: true,
        text: j.leaves.every(Boolean)
          ? '都扫进簸箕了。把叶子送去堆肥角。'
          : `簸箕里收了 ${j.leaves.filter(Boolean).length} 堆，散在外面的还能接着扫。`,
      };
    } else if (action === 'leaf' && step === 1 && Number.isInteger(value) && value >= 0 && value < 6)
      j.leaves[value] = true;
    else if (action === 'carry' && step === 2) {
      j.carrying = true;
      return { ok: true, text: '簸箕端稳了，送到鸡窝旁的堆肥角。' };
    } else if (action === 'compost' && step === 2 && j.carrying) return finish(s, id, time);
    else return fail('把落叶扫进右边的簸箕，别扫回门口。');
  } else if (id === 'shoes') {
    if (action === 'prepare' && step === 1) {
      if (value !== 'long') return fail('这束短草一折就断。换长而完整的稻草，润湿揉软再编。');
      j.prepared = true;
      s.carried.straw = 0;
    } else if (action === 'warp' && step === 2 && Number.isInteger(value) && value >= 0 && value < 4)
      j.warps[value] = true;
    else if (action === 'weave' && step === 3) {
      if (value?.direction !== (j.rows % 2 === 0 ? 'right' : 'left'))
        return fail('这一道要从另一边穿回来，经纬交错才不散。');
      if (!Number.isFinite(value?.tension) || value.tension < 0.42 || value.tension > 0.78)
        return fail(
          value?.tension > 0.78
            ? '拉得太紧，鞋底弯起来了。松一点再穿。'
            : '草绳松了，鞋底会散。把松紧调到中间再穿。'
        );
      j.rows++;
    } else if (action === 'tie' && step === 4) {
      j.tied = true;
      inventory.strawShoes = (inventory.strawShoes || 0) + 1;
      return finish(s, id, time);
    } else if (action === 'wear' && j.done) {
      j.worn = !j.worn;
      return { ok: true, text: j.worn ? '草鞋穿好了。' : '草鞋收回行囊了。' };
    } else return fail('先把上一步做完。');
  } else if (id === 'drying') {
    if (action === 'tray' && step === 0) j.tray = true;
    else if (action === 'spread' && step === 1) {
      const index = value?.index ?? value;
      const slot = value?.slot ?? index;
      if (!Number.isInteger(index) || index < 0 || index >= 4 || j.spread[index])
        return fail('这片已经放好了。');
      if (!Number.isInteger(slot) || slot < 0 || slot >= 4 || j.slots.includes(slot))
        return fail('这儿已经有一片了。挪开些，让两片都晒到太阳。');
      j.slots[index] = slot;
      j.spread[index] = true;
      if (j.spread.every(Boolean)) j.lastAt = time;
    } else if (action === 'cover' && step >= 2) {
      j.covered = !j.covered;
      j.lastAt = time;
      return { ok: true, text: j.covered ? '竹盘收回檐下，晒到的程度还在。' : '竹盘搬回日头下了。' };
    } else if (
      action === 'flip' &&
      j.light >= 90 &&
      j.light < 180 &&
      Number.isInteger(value) &&
      value >= 0 &&
      value < 4
    ) {
      if (j.flips[value]) return fail('这片已经翻过了，紫皮朝上就行。');
      j.flips[value] = true;
      if (j.flips.every(Boolean)) j.lastAt = time;
    } else if (action === 'pack' && step === 4 && Number.isInteger(value) && value >= 0 && value < 4) {
      if (j.packed[value]) return fail('这片已经装袋了。');
      j.packed[value] = true;
      if (j.packed.every(Boolean)) {
        inventory.driedEggplant = (inventory.driedEggplant || 0) + 1;
        return finish(s, id, time);
      }
    } else
      return fail(
        j.covered ? '盘子还在檐下，先搬回日头下。' :
          j.light < 90 ? '茄肉摸着还有水，等边缘收干再翻。' : '当中还是软的，再晒一阵。'
      );
  } else if (id === 'soil') {
    if (tools.equipped !== 'hoe') return fail('锄头在后院农具架，先去拿。');
    if (action === 'stone' && step === 1 && Number.isInteger(value) && value >= 0 && value < 3)
      j.stones[value] = true;
    else if (
      action === 'clod' &&
      step === 2 &&
      Number.isInteger(value?.index) &&
      value.index >= 0 &&
      value.index < 6
    ) {
      if (value.depth !== 'shallow') return fail('这是整畦碎土，用浅锄就够。深挖容易把湿土翻上来。');
      j.clods[value.index] = true;
    } else if (action === 'feed' && step === 3 && s.compost) {
      j.fed = true;
      s.compost--;
    } else if (action === 'finish' && step === 3) return finish(s, id, time);
    else return fail('先捡石子，再逐块敲开硬土。');
  } else if (id === 'fence') {
    if (action === 'select' && step === 1) {
      if (value !== 'long') return fail('这条太短，跨不到两根立桩。换右边完整的长竹片。');
      j.selected = true;
      s.carried.bamboo = 0;
    } else if (action === 'fit' && step === 2) j.fitted = true;
    else if (
      action === 'lash' &&
      step === 3 &&
      Number.isInteger(value?.index) &&
      [0, 1].includes(value.index)
    ) {
      if (!value.crossed) return fail('绳子还没绕住交叉处。沿两条斜线交叉绕，再拉紧。');
      if (!Number.isFinite(value.tension) || value.tension < 0.5 || value.tension > 0.85)
        return fail('绳子要吃住竹片。把松紧调进标出的范围，再收结。');
      j.ties[value.index] = true;
    } else if (action === 'test' && step === 4) {
      s.carried.twine = 0;
      return finish(s, id, time);
    } else return fail('长竹片嵌好后，两头都要扎住。');
  }
  return { ok: true };
}
export const farmSummary = (s, id, tools) => {
  const step = choreStep(s, id, tools),
    spec = CHORE_SPECS[id];
  if (s[id].done)
    return (
      '做完了 · ' +
      (id === 'shoes'
        ? s.shoes.worn
          ? '脚上穿着'
          : '在行囊里'
        : id === 'fence'
        ? '横档已经扎牢'
        : id === 'soil'
        ? '可以播种'
        : id === 'sweep'
        ? '石板路清了'
        : '茄子干已装袋')
    );
  if (id === 'shoes' && step === 3)
    return `鞋底已编 ${s.shoes.rows} / 6 道 · ${s.shoes.rows % 2 ? '从右往左穿' : '从左往右穿'}`;
  if (id === 'sweep' && s.sweep.carrying) return '簸箕端好了，送去堆肥角';
  if (id === 'sweep' && step === 1)
    return `已扫进 ${s.sweep.leaves.filter(Boolean).length} / 6 堆 · 继续扫进簸箕`;
  if (id === 'drying' && step === 1)
    return '已摊开 ' + s.drying.spread.filter(Boolean).length + ' / 4 片';
  if (id === 'drying' && s.drying.covered && step < 4) return '竹盘收在檐下，搬回日头下再晒';
  if (id === 'drying' && step === 4)
    return '晒透了，已收好 ' + s.drying.packed.filter(Boolean).length + ' / 4 片';
  if (id === 'shoes' && step === 2)
    return '已绷好 ' + s.shoes.warps.filter(Boolean).length + ' / 4 根经绳';
  if (id === 'fence' && step === 3)
    return s.fence.ties[0] ? '左头扎牢了，再扎右头' : '竹片嵌好了，先扎左头';
  if (id === 'soil' && step === 1)
    return '还剩 ' + (3 - s.soil.stones.filter(Boolean).length) + ' 颗石子';
  if (id === 'soil' && step === 2)
    return '还有 ' + (6 - s.soil.clods.filter(Boolean).length) + ' 块硬土要敲碎';
  if (id === 'drying' && step === 2) return '第一面在晒 · 先去做别的，回来再翻';
  if (id === 'drying' && step === 3)
    return s.drying.flips.every(Boolean)
      ? '第二面在晒 · 晒透再收'
      : `可以翻面了 · 已翻 ${s.drying.flips.filter(Boolean).length} / 4 片`;
  return spec.steps[step];
};
