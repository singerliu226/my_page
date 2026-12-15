import { MEAL_TIERS, RECIPES } from './kitchenLife.js';
import { makeItemIcon, ITEM_INFO } from './itemIcons.js';
import { restRequired } from './restClock.js';
import { SHORT, formatTime } from './villageGuide.js';
import { planSupper, recipeFor } from './supper.js';

function element(tag,cls,text) {
  const n=document.createElement(tag);
  if (cls) n.className=cls;
  if (text) n.textContent=text;
  return n;
}
function control(text,fn,cls) {
  const b=element('button',cls,text);
  b.type='button';
  b.addEventListener('click',fn);
  return b;
}
const date=t=>'第'+(Math.floor(t/1440)+1)+'天 '+formatTime(t);
const dishes=['friedRice','stewedFish','tomatoEgg','greensEgg',...Object.keys(RECIPES)
  .filter(key=>!['friedRice','stewedFish','tomatoEgg','greensEgg'].includes(key))];
const phases={cook:'食材齐了',busy:'灶上有菜',pot:'在锅里',carry:'正上桌',eat:'已上桌',cold:'在冰箱',warm:'等加热',boxed:'在饭盒里'};
const picnicStops=[['09','敞廊看田'],['21','溪边钓位'],['32','石坎长凳'],['34','望田坡'],['22','老石拱桥']];
export function createSupperBook({state,spots,choose,go,eat,position,locked,maxEnergy}) {
  const style=element('link');
  style.rel='stylesheet';
  style.href=new URL('./supperBook.css',import.meta.url).href;
  document.head.append(style);
  let book,body,tabs,back,chosen,page;
  function close() {
    if (!book?.open) return;
    book.close();
    if (back?.isConnected) back.focus({preventScroll:true});
  }
  function open(section,dish) {
    if (book?.open) return;
    if (!book) {
      book=element('dialog','bs-supper');
      book.setAttribute('aria-labelledby','supper-title');
      const header=element('header'), title=element('h2','','回家吃饭');
      title.id='supper-title';
      tabs=element('nav');
      tabs.setAttribute('aria-label','翻饭单');
      for (const [tab,name] of [['menu','选道菜'],['box','饭盒'],['notes','吃过的菜']]) {
        const b=control(name,()=>render(tab));
        b.dataset.tab=tab;
        tabs.append(b);
      }
      const exit=control('合上',close,'sb-close');
      exit.setAttribute('aria-label','合上饭单');
      header.append(title,tabs,exit);
      body=element('div','sb-body');
      book.append(header,body);
      book.addEventListener('cancel',e=>{e.preventDefault();close();});
      window.addEventListener('keydown',e=>{
        if (!book.open || e.key!=='Escape') return;
        e.preventDefault();
        e.stopImmediatePropagation();
        close();
      },true);
      document.body.append(book);
    }
    back=document.activeElement;
    chosen=dish || state().supper.choice || dishes[0];
    book.showModal();
    render(section || (state().supper.box?'box':'menu'));
    tabs.querySelector('[aria-pressed=true]').focus({preventScroll:true});
  }
  function trip(id,object) {
    if (locked()) return;
    close();
    go(id,object);
  }
  function menu(s) {
    const list=element('div','sb-list'), details=element('article','sb-recipe');
    list.setAttribute('role','group');list.setAttribute('aria-label','家常菜');
    details.setAttribute('aria-live','polite');
    const entries=new Map();
    for (const id of dishes) {
      const b=control('',()=>{chosen=id;detail();},'sb-entry');
      b.dataset.dish=id;
      b.append(makeItemIcon(id,{size:39}),element('span','',RECIPES[id].name),element('small'));
      entries.set(id,b);
      list.append(b);
    }
    function detail() {
      for (const [id,b] of entries) {
        b.setAttribute('aria-pressed',String(id===chosen));
        const phase=planSupper(s,id,spots).phase;
        b.lastChild.textContent=s.supper.choice===id?'已选':phases[phase]||'';
      }
      const plan=planSupper(s,chosen,spots), spec=RECIPES[chosen];
      const title=element('div','sb-focus');
      title.append(makeItemIcon(chosen,{size:66}),element('h3','',spec.name));
      const pinned=chosen===s.supper.choice;
      if (plan.phase!=='boxed') {
        const mark=control(pinned?'取消选菜':'记下这道',()=>{
          choose(pinned?null:chosen);
          detail();
          details.querySelector('.sb-mark')?.focus({preventScroll:true});
        },'sb-mark');
        mark.setAttribute('aria-pressed',String(pinned));
        title.append(mark);
      }
      details.replaceChildren(title);
      const needs=element('ul','sb-needs');
      if (['gather','cook','busy'].includes(plan.phase)) {
        for (const [key,count] of Object.entries(spec.ingredients)) {
          const held=s.inventory[key]||0, info=ITEM_INFO[key];
          const item=element('li',held<count?'short':'');
          item.append(makeItemIcon(key,{size:32}),element('span','',info.label),
            element('b','',held<count?'缺 '+(count-held)+' '+info.unit:'够了'));
          needs.append(item);
        }
        details.append(needs);
      }
      if (plan.phase==='boxed') {
        details.append(element('p','','这份已经装好了。'),control('打开饭盒',()=>render('box'),'sb-go'));
      }
      for (const [index,step] of plan.steps.entries()) {
        const action=control(step.label,()=>{
          if (locked()) return;
          if(!pinned) choose(chosen);
          trip(step.place,step.object);
        },index===0?'sb-go':'sb-alt');
        action.disabled=locked();
        const row=element('div','sb-step');
        row.append(action,element('p','',step.detail));
        details.append(row);
      }
      if (locked()) details.append(element('p','sb-caution','先把手上的事做完，再出发。'));
      else if (plan.phase!=='boxed') details.append(element('small','sb-tip',pinned?
        '已经记在饭单上了，随时能换。':'出发就记下这道菜。再点饭单，看下一步。'));
      details.scrollTop=0;
    }
    detail();
    body.append(list,details);
    entries.get(chosen).scrollIntoView({block:'nearest'});
  }
  function lunch(s) {
    const box=s.supper.box;
    const info=element('article','sb-lunch');
    const places=element('div','sb-outings');
    if (box) {
      const meal=MEAL_TIERS[box.output];
      info.append(makeItemIcon(meal.icon,{size:84}),element('h3','',meal.name),
        element('p','','能回 '+meal.recovery+' 点精力。第'+Math.floor(box.until/1440)+'天结束前吃。'));
      let first=true;
      const use=control('在这儿吃',()=>{
        if (first) {
          first=false;
          use.textContent=s.energy>=maxEnergy()?'精力已满，还是要吃':'确定吃掉这一份';
          return;
        }
        if (eat(box)) close();
        else {
          use.disabled=true;
          info.append(element('p','sb-caution','这一份还没吃。合上饭单看看，存档是否需要重试。'));
        }
      },'sb-go');
      use.disabled=s.bike.riding || restRequired(s.gameTime) || locked();
      if(use.disabled)info.append(element('p','sb-caution',s.bike.riding?'先下车再吃。':restRequired(s.gameTime)?'睡醒再吃吧。':'先忙完手上的事。'));
      info.append(use,element('small','sb-tip','吃完可以在「吃过的菜」里翻看这里的景色。'));
    } else {
      info.append(makeItemIcon('friedRice',{size:86}),element('h3','','饭盒还是空的'),
        element('p','','在饭桌上挑一份菜，装好就能带着出门。'));
      const first=Object.keys(MEAL_TIERS).find(key=>s.inventory[key]>0);
      const action=first?control('去饭桌装饭',()=>trip('01','table'),'sb-go'):control('先选道菜',()=>render('menu'),'sb-go');
      action.disabled=!!first && locked();
      info.append(action);
    }
    places.append(element('h3','',box?'带去哪儿吃？':'村里歇脚的地方'));
    for (const [id,name] of picnicStops) {
      const b=control(name,()=>trip(id,box?'picnic':null),'sb-place');
      b.disabled=locked();
      if(position()===id)b.append(element('small','','就在附近'));
      places.append(b);
    }
    body.append(info,places);
  }
  function memories(s) {
    const notes=element('div','sb-notes');
    if (!s.supper.notes.length) {
      notes.append(element('h3','','第一顿吃点什么？'),element('p','','吃过一顿，这儿就会记下在哪儿吃的、吃了什么。'),
        control('翻翻饭单',()=>render('menu'),'sb-go'));
    }
    for (const note of [...s.supper.notes].reverse()) {
      const data=MEAL_TIERS[note.output], row=element('div','sb-memory');
      const line=element('div');
      line.append(element('b','',data.name),element('small','',date(note.at)+' · '+(note.picnic?SHORT[note.place]:'阿公家')+(note.picnic?' · 带饭出门':'')));
      if (note.view) {
        const photo=element('img','sb-photo');
        photo.src=note.view;
        photo.alt=SHORT[note.place]+'的景色';
        photo.addEventListener('error',()=>photo.replaceWith(makeItemIcon(data.icon,{size:46})),{once:true});
        row.append(photo);
      } else row.append(makeItemIcon(data.icon,{size:46}));
      const buttons=element('div','sb-return');
      const revisit=control('再去这里',()=>trip(note.place));
      revisit.disabled=locked();
      buttons.append(control('再做这道',()=>{
        chosen=recipeFor(note.output);render('menu');
        body.querySelector('.sb-entry[aria-pressed=true]')?.focus({preventScroll:true});
      }));
      if(note.picnic) buttons.append(revisit);
      row.append(line,buttons);
      notes.append(row);
    }
    body.append(notes);
  }
  function render(tab) {
    page=tab;
    for (const b of tabs.children) b.setAttribute('aria-pressed',String(b.dataset.tab===page));
    body.dataset.section=page;
    body.replaceChildren();
    ({menu,box:lunch,notes:memories})[page](state());
  }
  return {open,close,isOpen:()=>!!book?.open};
}
