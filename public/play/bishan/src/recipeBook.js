import { RECIPES } from './kitchenLife.js';
import { ITEM_INFO, makeItemIcon } from './itemIcons.js';
import { MOUNTAIN_GOODS } from './marketLife.js';

const names = { rice:'集市买米', egg:'鸡窝捡蛋', streamFish:'溪边钓鱼', smallFish:'溪边钓鱼' };
const sourceOf = key => names[key] || (Object.hasOwn(MOUNTAIN_GOODS,key) ? '山路采集' : '菜地收菜');

function element(tag, className, text) {
  const node = document.createElement(tag);
  node.className = className;
  if (text) node.textContent = text;
  return node;
}

export function fillRecipeBook({row, inventory, button, start, hasRecipe, mastered, tab, switchTab, choice}) {
  const book = element('div','bs-recipe-book');
  const tabs = element('div','bs-recipe-tabs');
  tabs.setAttribute('role','group');
  tabs.setAttribute('aria-label','挑食谱');
  const keys = Object.keys(RECIPES);
  const ready = keys.filter(hasRecipe);
  for (const [id,label] of [['all','全部'],['wild','山货'],['ready','能做的 ' + ready.length]]) {
    const select = button(label,()=>switchTab(id));
    select.setAttribute('aria-pressed',String(id === tab));
    select.dataset.recipeTab = id;
    tabs.append(select);
  }
  book.append(tabs);
  const list = element('div','bs-recipe-list');
  const ordered = [...ready, ...keys.filter(key=>!hasRecipe(key))];
  if (ordered.includes(choice)) ordered.unshift(...ordered.splice(ordered.indexOf(choice),1));
  for (const key of ordered) {
    const spec = RECIPES[key];
    const materials = Object.entries(spec.ingredients);
    const wild = materials.some(([item])=>Object.hasOwn(MOUNTAIN_GOODS,item));
    const available = hasRecipe(key);
    if ((tab === 'wild' && !wild) || (tab === 'ready' && !available)) continue;
    const entry = element('section','bs-recipe-entry');
    entry.dataset.recipe = key;
    const actions = element('div','bs-recipe-choice');
    const cook = button('做'+spec.name,()=>start(key,false),available?'on':'');
    cook.classList.add('bs-ingredient-button');
    cook.setAttribute('aria-label','做'+spec.name);
    cook.replaceChildren(makeItemIcon(key),document.createTextNode(spec.name));
    const delegate = button('请阿粟做',()=>start(key,true));
    delegate.setAttribute('aria-label','请阿粟做'+spec.name);
    delegate.replaceChildren(document.createTextNode('请阿粟做'));
    cook.disabled = delegate.disabled = !available;
    actions.append(cook,delegate);
    const needs = element('div','bs-recipe-needs');
    needs.id = 'needs-' + key;
    const sources = new Set();
    for (const [item,amount] of materials) {
      const missing = inventory[item] < amount;
      const part = element('span',missing ? 'bs-recipe-short' : '');
      const icon = makeItemIcon(item,{size:22});
      icon.dataset.ingredient = item;
      const count = missing ? '缺' + (amount - inventory[item]) : '×' + amount;
      part.append(icon,document.createTextNode(ITEM_INFO[item].label + count));
      needs.append(part);
      if (missing) sources.add(sourceOf(item));
    }
    const gain = available ? '最多回 ' + spec.recovery[2] + ' 点精力' : [...sources].join('、');
    const info = element('small','bs-recipe-note',gain);
    if (available) info.title = '自己掌好火候可恢复的精力';
    needs.append(info);
    if (choice===key) needs.append(element('small','bs-mastered','饭单上选的'));
    if (mastered.includes(key)) needs.append(element('small','bs-mastered','拿手菜'));
    cook.setAttribute('aria-describedby',needs.id);
    delegate.setAttribute('aria-describedby',needs.id);
    entry.append(actions,needs);
    list.append(entry);
  }
  if (!list.childElementCount) list.append(element('p','bs-recipe-empty','手头的料还不够。翻翻全部食谱，看看缺什么。'));
  book.append(list);
  row.append(book);
}

// 锅里冒泡、收汁或水快干时再调火。选错火候也能吃到这一锅。
export const HEAT_STEPS = Object.freeze({
  '炖煮': ['汤滚了，锅盖被顶得直响。', '小火', '汤面只冒小泡，食材慢慢炖透了。', '汤滚得太急，收掉了大半。'],
  '焖饭': ['水快干了，锅里噼啪响，已经闻得到米香。', '余火', '抽出柴，灶里的余温把米焖透了。', '火旺了些，锅底的饭有点硬。'],
  '熬酱': ['果汁开始冒大泡，锅边有点黏了。', '小火', '果汁慢慢变稠，勺子划过能看见锅底。', '果汁收得太快，果酱有些发硬。'],
  '煮汤': ['水开了，嫩叶一下锅，水又静了下来。', '大火', '水一滚就起锅，菜叶还嫩。', '煮久了，叶子有点黄。'],
  '熬粥': ['米粒开了花，粥沫快漫到锅沿了。', '小火', '粥沫落了下去，南瓜也煮软了。', '米粒有些粘底，粥还可以吃。'],
});

export function fillHeatStep({row, p, recipe, button, choose}) {
  const [cue,target] = HEAT_STEPS[recipe.cookingStep];
  p.textContent = cue;
  const options = element('div','bs-heat-options');
  const choices = target === '余火' ? [['大火','添柴烧旺'],['余火','抽柴焖饭']] : [['小火','转小火'],['大火','用大火']];
  for (const [heat,label] of choices) {
    const action = button(label,()=>choose(heat === target));
    action.dataset.heat = heat;
    options.append(action);
  }
  row.append(options);
}
