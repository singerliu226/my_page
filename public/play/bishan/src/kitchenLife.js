// 料理档次使用单独的库存项目，旧存档里的菜继续保留原种类与数量。
export const COOK_STEP_COST = 2;
// 每份菜按普通、阿粟代做、自己掌好火候分别记账。
function recipe(name, ingredients, cookingStep, recovery, prep, finish) {
  return Object.freeze({name, ingredients:Object.freeze(ingredients), cookingStep, recovery, prep, finish});
}

export const RECIPES = Object.freeze({
  friedRice: recipe('蛋炒饭', {rice:1, egg:1}, '翻炒', [15,10,24],
    '把蛋打散，米饭拨松。', '饭粒裹上蛋花了，趁热盛。'),
  tomatoEgg: recipe('番茄炒蛋', {tomato:1, egg:1}, '翻炒', [15,10,24],
    '番茄切块，蛋打匀。', '番茄出了汁，鸡蛋也嫩。'),
  stewedFish: recipe('清炖溪鱼', {streamFish:1}, '炖煮', [15,10,26],
    '溪鱼收拾好了，添水下锅。', '鱼汤炖白了。'),
  greensEgg: recipe('野菜炒蛋', {wildGreens:1, egg:1}, '翻炒', [16,11,25],
    '把焯好的野菜切碎，拌进蛋液里。', '蛋边微微焦黄，里面还是嫩的。'),
  shootSoup: recipe('山笋菌菇汤', {bambooShoot:1, mountainMushroom:1}, '炖煮', [20,15,32],
    '笋切薄片，山菇撕开，添一碗水。', '笋片透亮，汤里都是菇香。'),
  bambooRice: recipe('柴火笋饭', {bambooShoot:1, rice:1, firewood:1}, '焖饭', [23,17,36],
    '笋丁铺在米上，灶膛里添一捆枯柴。', '揭开锅盖，底下结了一层薄锅巴。'),
  fruitJam: recipe('野果酱', {wildFruit:2}, '熬酱', [13,9,21],
    '把两颗熟果压开，果汁也一起倒进去。', '果酱能挂住勺背了，装进小罐。'),
  greensSoup: recipe('野菜汤', {wildGreens:1}, '煮汤', [12,8,19],
    '掐下嫩叶洗净，等水开了再放。', '菜叶还碧绿，连汤一起盛。'),
  mushroomFish: recipe('山菇炖小鱼', {mountainMushroom:1, smallFish:1}, '炖煮', [19,14,30],
    '山菇撕成条，铺在小鱼旁边。', '菇里吸饱了鱼汤。'),
  pepperEggplant: recipe('青椒炒茄子', {pepper:1, eggplant:1}, '翻炒', [17,12,27],
    '茄子切条，青椒掰成块。', '茄条油亮，青椒还脆。'),
  pumpkinCorn: recipe('南瓜玉米粥', {pumpkin:1, corn:1, rice:1}, '熬粥', [21,16,34],
    '把南瓜切小，玉米剥粒，和米一起煮。', '南瓜煮化了，粥也稠了。'),
  radishFish: recipe('萝卜炖溪鱼', {radish:1, streamFish:1}, '炖煮', [20,15,32],
    '白萝卜切成细丝，和溪鱼一起入锅。', '萝卜丝一夹就断，可以盛汤了。'),
  gardenGreens: recipe('清炒空心菜', {greens:1}, '翻炒', [12,8,19],
    '菜梗和叶子分开，先下梗。', '梗刚断生，叶子也软了。'),
  cucumberEgg: recipe('黄瓜炒蛋', {cucumber:1, egg:1}, '翻炒', [16,11,25],
    '黄瓜切成薄片，鸡蛋打散。', '黄瓜片沾上蛋香了。'),
});

const tiers = {};
const fromCat = {}, fromHand = {};
for (const [key, spec] of Object.entries(RECIPES)) {
  const suffix = key[0].toUpperCase() + key.slice(1);
  const catKey = key === 'friedRice' ? 'friedRiceOk' : 'cat' + suffix;
  const handKey = 'hand' + suffix;
  fromCat[key] = catKey;
  fromHand[key] = handKey;
  const [normal, cat, hand] = spec.recovery;
  const hasOwnArt = ['friedRice','tomatoEgg','stewedFish'].includes(key);
  tiers[key] = {name:spec.name, recovery:normal, icon:key};
  tiers[catKey] = {name:'阿粟的' + spec.name, recovery:cat, icon:hasOwnArt ? catKey : key};
  tiers[handKey] = {name:spec.name + '（火候好）', recovery:hand, icon:hasOwnArt ? handKey : key};
}
export const MEAL_TIERS = Object.freeze(tiers);
export const MEAL_STOCK = Object.freeze(Object.fromEntries(Object.keys(MEAL_TIERS).map(key=>[key,0])));

export function cookedMealKey(pot) {
  const recipe = Object.hasOwn(fromCat,pot.recipeId) ? pot.recipeId : 'friedRice';
  // 接回猫做过的菜最多是「不错」。玩家自己照看完的热饭才能到最好。
  if (pot.owner === 'cat') return fromCat[recipe];
  if (pot.qualityCap === '很好' && !pot.catTouched && pot.handTended === true) return fromHand[recipe];
  if (pot.catTouched && pot.qualityCap !== '不错') return fromCat[recipe];
  return recipe;
}

export function stirDirection(dx, dy) {
  return Math.abs(dx) >= 22 && Math.abs(dx) > Math.abs(dy) * 1.15 ? Math.sign(dx) : 0;
}

export function nextPanStroke(prior, direction) {
  if (direction !== -1 && direction !== 1 || direction === prior?.direction) return null;
  return { direction, count:Math.min(2,(prior?.count || 0)+1) };
}

export const BITE_WINDOW_SECONDS = 4;

export function stepFishingCast(cast, elapsed) {
  if (cast.remaining > 0) {
    cast.remaining = Math.max(0,cast.remaining-elapsed);
    return cast.remaining === 0 ? 'bite' : 'wait';
  }
  if (cast.relaxed) return 'bite-held';
  cast.biteRemaining = Math.max(0,cast.biteRemaining-elapsed);
  return cast.biteRemaining === 0 ? 'escaped' : 'bite-held';
}
