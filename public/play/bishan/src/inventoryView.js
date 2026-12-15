import { ITEM_INFO, makeItemIcon } from './itemIcons.js';
import { applyActionIcon } from './actionIcons.js';
import { LANTERN_ITEM, LANTERN_PAPERS } from './fishLantern.js';
import { CROPS } from './cropLife.js';
import { MEAL_TIERS } from './kitchenLife.js';
import { MOUNTAIN_GOODS } from './marketLife.js';
const groups = [
  ['山货', ...Object.keys(MOUNTAIN_GOODS)],
  ["食材",'rice','egg',...Object.values(CROPS).map(c=>c.produceKey),'streamFish','smallFish'],
  ['饭菜', ...Object.keys(MEAL_TIERS)],
  ['种子',...Object.values(CROPS).map(c=>c.seedKey)],
  ["随身物件",'wood','rope','stones','sodaFull','sodaEmpty','fishLantern','choreStraw','choreBamboo','choreTwine'],
];
function el(tag, className, text) {
  const node=document.createElement(tag);
  if(className)node.className=className;
  if(text!=null)node.textContent=text;
  return node;
}
export function inventorySnapshot(state) {
  const lamp=state.fishLantern;
  const carried=lamp?.itemId===LANTERN_ITEM&&lamp.holder==='bag';
  return {
    ...state.inventory, money:state.money,
    choreStraw:state.farmChores?.carried.straw??0,choreBamboo:state.farmChores?.carried.bamboo??0,choreTwine:state.farmChores?.carried.twine??0,
    fishLantern:carried?1:0, lanternPaper:carried?lamp.paper:null,
    stones:state.fieldPlay?.stones ?? 0,
    sodaFull:state.sodaShop?.bottle?.state==='full' ? 1 : 0,
    sodaEmpty:state.sodaShop?.bottle?.state==='empty' ? 1 : 0,
  };
}

export function gainItemChip(key, quantity, paper = null) {
  const chip=el('span','bs-gain-chip');
  chip.dataset.gainItem=key;
  chip.setAttribute('aria-hidden','true');
  chip.append(makeItemIcon(key,{size:25,paper}),el('span','bs-gain-count','+'+quantity));
  return chip;
}

export function createInventoryView(getState, onClose, onLunch) {
  let dialog, contents, purse, previous;
  let last='';
  function ensure() {
    if(dialog)return;
    dialog=el('dialog','bs-bag');
    dialog.setAttribute('aria-labelledby','bs-bag-title');
    const bar=el('header','bs-bag-header'),title=el('h2',null,'行囊');
    title.id='bs-bag-title';
    purse=el('div','bs-bag-purse');
    const closeButton=el('button','bs-btn','收起行囊');
    closeButton.type='button';applyActionIcon(closeButton);
    closeButton.onclick=close;
    bar.append(title,purse,closeButton);
    contents=el('div','bs-bag-contents');
    dialog.append(bar,contents);
    dialog.addEventListener('cancel',e=>{e.preventDefault();close();});
    document.body.append(dialog);
    window.addEventListener('keydown',e=>{
      if(!dialog.open||e.key!=='Escape')return;
      e.preventDefault();e.stopImmediatePropagation();close();
    },true);
  }
  function update() {
    if(!dialog?.open)return;
    const inv=inventorySnapshot(getState());
    const boxed=getState().supper?.box;
    const stamp=JSON.stringify([inv,boxed]);
    if(last===stamp)return;
    last=stamp;
    const coin=makeItemIcon('money',{size:25});
    purse.replaceChildren(coin,el('span',null,(inv.money??0)+' 钱'));
    purse.dataset.bagItem='money';
    contents.replaceChildren();
    let count=0;
    if (boxed && onLunch) {
      const dish=MEAL_TIERS[boxed.output];
      const lunch=el('button','bs-btn bs-bag-box');
      lunch.type='button';
      lunch.append(makeItemIcon(dish.icon),el('span','', '饭盒 · '+dish.name));
      lunch.addEventListener('click',()=>{close();onLunch();});
      contents.append(lunch);
      count++;
    }
    const mapped=new Set(groups.flatMap(g=>g.slice(1)));
    const extras=Object.keys(inv).filter(k=>!mapped.has(k)&&k!=='money'&&inv[k]>0&&ITEM_INFO[k]);
    for(const [name,...keys] of [...groups,['其他',...extras]]){
      const items=keys.filter(key=>inv[key]>0);
      if(!items.length)continue;
      count+=items.length;
      const section=el('section','bs-bag-section');
      const list=el('ul','bs-bag-items');
      for(const key of items){
        const item=el('li','bs-bag-entry');
        item.dataset.bagItem=key;
        const info=ITEM_INFO[key]||{};
        const paper=key==='fishLantern'?LANTERN_PAPERS[inv.lanternPaper]:null;
        const label=(paper?.name??'')+(info.label||info.name||key);
        const tray=el('span','bs-bag-icon-tray');
        tray.append(makeItemIcon(key,{size:42,paper:inv.lanternPaper}));
        item.append(tray,el('span','bs-bag-name',label),el('b','bs-bag-quantity',String(inv[key])));
        list.append(item);
      }
      section.append(el('h3',null,name),list);
      contents.append(section);
    }
    if(!count)contents.append(el('p','bs-bag-empty',"行囊是空的。"));
  }
  function open(){
    ensure();
    if(dialog.open)return;
    previous=document.activeElement;
    dialog.showModal();
    last='';
    update();
    dialog.querySelector('button')?.focus({preventScroll:true});
  }
  function close(){
    if(!dialog?.open)return;
    dialog.close();
    if(previous?.isConnected)previous.focus({preventScroll:true});
    else onClose?.();
  }
  return { open, close, update, isOpen:()=>!!dialog?.open };
}
