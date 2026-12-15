import { GARDEN_BEDS, isGardenOpen } from './cropLayout.js';

export const CROPS = Object.freeze({
  greens: Object.freeze({ label: '空心菜', seedKey: 'greensSeed', produceKey: 'greens',
    stageMinutes: Object.freeze([480, 960, 1440]), yield: 2, seedPrice:3, sellPrice:4,
    hint:'剪一把嫩叶，下一茬还能接着种。', phaseText:{sown:'刚播下',sprout:'发了嫩芽',leaf:'正长叶子'} }),
  tomato: Object.freeze({ label: '番茄', seedKey: 'tomatoSeed', produceKey: 'tomato',
    stageMinutes: Object.freeze([600, 1560, 2160]), yield: 3, seedPrice:4, sellPrice:6,
    hint:'等青果转红，就能摘下来炒鸡蛋。', phaseText:{sown:'刚播下',sprout:'发了嫩芽',leaf:'正挂青果'} }),
  radish: Object.freeze({ label:'白萝卜',seedKey:'radishSeed',produceKey:'radish',
    stageMinutes:Object.freeze([360,720,1080]),yield:3,unit:'根',seedPrice:3,sellPrice:4,
    hint:'叶丛下露出白肩，拔起来就是一根。',phaseText:{sown:'刚点下种子',sprout:'冒了小叶',leaf:'正鼓起白肩'} }),
  cucumber: Object.freeze({label:'黄瓜',seedKey:'cucumberSeed',produceKey:'cucumber',
    stageMinutes:Object.freeze([480,1200,1680]),yield:3,unit:'根',seedPrice:4,sellPrice:5,
    hint:'顺着小竹架爬，绿瓜挂在叶子后面。',phaseText:{sown:'刚播下',sprout:'冒了两片叶',leaf:'正顺架爬藤'} }),
  eggplant: Object.freeze({label:'茄子',seedKey:'eggplantSeed',produceKey:'eggplant',
    stageMinutes:Object.freeze([600,1560,2160]),yield:3,unit:'根',seedPrice:5,sellPrice:7,
    hint:'叶子铺得开，紫茄子垂在枝头。',phaseText:{sown:'刚播下',sprout:'出了嫩苗',leaf:'正开小紫花'} }),
  corn: Object.freeze({label:'玉米',seedKey:'cornSeed',produceKey:'corn',
    stageMinutes:Object.freeze([720,1800,2520]),yield:4,unit:'穗',seedPrice:6,sellPrice:6,
    hint:'高秆长穗，熟时能看见金黄的籽。',phaseText:{sown:'刚点下玉米粒',sprout:'钻了小尖芽',leaf:'正拔节抽穗'} }),
  pumpkin: Object.freeze({label:'南瓜',seedKey:'pumpkinSeed',produceKey:'pumpkin',
    stageMinutes:Object.freeze([900,2160,2700]),yield:2,unit:'个',seedPrice:6,sellPrice:9,
    hint:'藤蔓贴着土走，瓜会慢慢长圆。',phaseText:{sown:'刚点下种子',sprout:'撑开了子叶',leaf:'正沿地爬藤'} }),
  pepper: Object.freeze({label:'辣椒',seedKey:'pepperSeed',produceKey:'pepper',
    stageMinutes:Object.freeze([540,1260,1800]),yield:4,unit:'把',seedPrice:4,sellPrice:5,
    hint:'小株上挂一串，从青绿等到红亮。',phaseText:{sown:'刚播下',sprout:'出了细苗',leaf:'正挂青椒'} }),
});

export const FARM_STOCK = Object.freeze(Object.fromEntries(Object.entries(CROPS).flatMap(([id,spec])=>
  [[spec.seedKey,id==='greens'||id==='tomato'?2:1],[spec.produceKey,0]])));

const IDS = GARDEN_BEDS.map(bed => bed.id);
const PHASES = ['sown', 'sprout', 'leaf', 'ready'];
const WATER_SHARE = 0.3;
export const CAT_WATER_SHARE = 0.15;
const maxTime = Number.MAX_SAFE_INTEGER - Math.max(...Object.values(CROPS).map(s=>s.stageMinutes.reduce((a,b)=>a+b,0)));
const record = value => value != null && typeof value === 'object' && !Array.isArray(value);
const validTime = time => Number.isFinite(time) && time >= 0 && time <= maxTime;
const validId = id => IDS.includes(id);
const getCrop = id => typeof id === 'string' && Object.hasOwn(CROPS, id) ? CROPS[id] : null;
const getPlot = (garden, id) => isGardenOpen(garden, id) && record(garden?.plots) && Object.hasOwn(garden.plots, id)
  ? garden.plots[id] : null;
const count = n => Number.isSafeInteger(n) && n >= 0 ? n : 0;
const fail = reason => ({ ok: false, reason });

function validPlot(plot) {
  if (!record(plot) || !getCrop(plot.crop) || !validTime(plot.plantedAt)
      || !Array.isArray(plot.ends) || plot.ends.length !== 3) return false;
  let previous = plot.plantedAt;
  for (const end of plot.ends) {
    if (!validTime(end) || end <= previous) return false;
    previous = end;
  }
  return true;
}

const awayMinutes = plot => Number.isFinite(plot.awayMinutes) && plot.awayMinutes > 0
  ? Math.min(plot.awayMinutes, plot.ends[2] - plot.plantedAt) : 0;

function wateringHistory(plot) {
  return Array.isArray(plot.wateredStages)
    ? [...new Set(plot.wateredStages.filter(stage => stage === 0 || stage === 1 || stage === 2))].sort()
    : [];
}
const careHistory=plot=>Array.isArray(plot.careStages)?[...new Set(plot.careStages.filter(n=>[0,1,2].includes(n)))].sort():[];

export function newGarden() {
  return { plots: {}, opened: [] };
}

export function restoreGarden(raw) {
  const restored = newGarden();
  restored.opened = GARDEN_BEDS.filter(bed => bed.needsTilling && Array.isArray(raw?.opened) && raw.opened.includes(bed.id)).map(bed => bed.id);
  for (const id of IDS) {
    if (!isGardenOpen(restored, id)) continue;
    const plot = record(raw?.plots) && Object.hasOwn(raw.plots, id) ? raw.plots[id] : null;
    if (!validPlot(plot)) continue;
    const away = awayMinutes(plot);
    restored.plots[id] = { crop: plot.crop, plantedAt: plot.plantedAt, ends: [...plot.ends],
      wateredStages: wateringHistory(plot), careStages:careHistory(plot), composted:plot.composted===true, ...(away > 0 ? { awayMinutes: away } : {}) };
  }
  return restored;
}

export function cropState(garden, id, time) {
  const plot = getPlot(garden, id);
  if (!validTime(time) || !validPlot(plot)) return {
    phase: 'empty', open: isGardenOpen(garden, id), crop: null, stage: null, remainingMin: 0, stageRemainingMin: 0, canWater: false,
  };
  const away = awayMinutes(plot);
  const now = Math.max(time, plot.plantedAt) + away;
  // 离线刚好补到阶段终点时，不能因浮点舍入停在上一阶段。
  const stage = plot.ends.filter(end => end - now <= 1e-9).length;
  const watered = stage < 3 && Array.isArray(plot.wateredStages) && plot.wateredStages.includes(stage);
  const care=careHistory(plot),bonus=(care.length>=2?1:0)+(plot.composted===true?1:0);
  return {
    open: true, phase: PHASES[stage], crop: plot.crop, stage, plantedAt: plot.plantedAt, readyAt: Math.max(plot.plantedAt, plot.ends[2] - away),
    remainingMin: stage < 3 ? plot.ends[2] - now : 0, stageRemainingMin: stage < 3 ? plot.ends[stage] - now : 0,
    canWater: time >= plot.plantedAt && stage < 3 && !watered, watered,
    careStages:care,bonus,harvestAmount:CROPS[plot.crop].yield+bonus,
  };
}

export function plantCrop(garden, inventory, id, crop, time) {
  const spec = getCrop(crop);
  if (!spec || !record(garden?.plots) || !record(inventory) || !validId(id) || !validTime(time)) return fail('invalid');
  if (!isGardenOpen(garden, id)) return fail('untilled');
  if (validPlot(getPlot(garden, id))) return fail('occupied');
  const seeds = count(inventory[spec.seedKey]);
  if (!seeds) return fail('no_seed');
  let elapsed = 0;
  const ends = spec.stageMinutes.map(minutes => time + (elapsed += minutes));
  if (!validTime(ends[2])) return fail('invalid');
  garden.plots[id] = { crop, plantedAt: time, ends, wateredStages: [], careStages:[] };
  inventory[spec.seedKey] = seeds - 1;
  return { ok: true, crop, readyAt: ends[2] };
}

export function waterCrop(garden, id, time, source = 'player') {
  if (!validId(id) || !validTime(time) || (source !== 'player' && source !== 'cat')) return fail('invalid');
  const plot = getPlot(garden, id);
  if (!validPlot(plot)) return fail('empty');
  const state = cropState(garden, id, time);
  if (state.phase === 'ready') return fail('ready');
  if (time < plot.plantedAt) return fail('invalid');
  if (!state.canWater) return fail('already_watered');
  const savedMinutes = state.stageRemainingMin * (source === 'cat' ? CAT_WATER_SHARE : WATER_SHARE);
  plot.ends = plot.ends.map((end, stage) => stage >= state.stage ? end - savedMinutes : end);
  plot.wateredStages = [...wateringHistory(plot), state.stage];
  if(source==='player')plot.careStages=[...careHistory(plot),state.stage];
  return { ok: true, crop: plot.crop, stage: state.stage, savedMinutes, readyAt: Math.max(plot.plantedAt, plot.ends[2] - awayMinutes(plot)) };
}

// 只推进离开前种下的这一茬，保留播种时刻和浇水阶段标识。
export function advanceGardenAway(garden, time, minutes) {
  let tended = 0, ripe = 0;
  if (!validTime(time) || !Number.isFinite(minutes) || minutes <= 0) return { tended, ripe };
  for (const id of IDS) {
    const plot = getPlot(garden, id);
    const state = cropState(garden, id, time);
    if (state.phase === 'empty' || state.phase === 'ready' || plot.plantedAt > time) continue;
    const gain = Math.min(minutes, state.remainingMin);
    plot.awayMinutes = awayMinutes(plot) + gain;
    tended++;
    if (cropState(garden, id, time).phase === 'ready') ripe++;
  }
  return { tended, ripe };
}

export function harvestCrop(garden, inventory, id, time) {
  if (!record(inventory) || !validId(id) || !validTime(time)) return fail('invalid');
  const state = cropState(garden, id, time);
  if (state.phase === 'empty') return fail('empty');
  if (state.phase !== 'ready') return fail('not_ready');
  const { produceKey, seedKey } = CROPS[state.crop];
  const amount=state.harvestAmount;
  const produce = count(inventory[produceKey]) + amount;
  const seeds = count(inventory[seedKey]) + 1;
  if (!Number.isSafeInteger(produce) || !Number.isSafeInteger(seeds)) return fail('invalid');
  delete garden.plots[id];
  inventory[produceKey] = produce;
  // 采收留下同种种子，玩家不赶集也可以接着种。
  inventory[seedKey] = seeds;
  return { ok: true, crop: state.crop, amount, produceKey, seedKey, bonus:state.bonus,unit:CROPS[state.crop].unit??'份' };
}
