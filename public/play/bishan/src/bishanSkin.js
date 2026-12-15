import { actionIconForLabel, makeActionIcon } from './actionIcons.js';
import { makeItemIcon, ITEM_INFO } from './itemIcons.js';
import { Variables } from './onsolo.js';

const asset = name => new URL(`../assets/game-ui/${name}.webp`, import.meta.url).href;
const image = (name, cls = '') => {
  const img = document.createElement('img'); img.src = asset(name); img.alt = ''; img.draggable = false;
  img.className = cls; return img;
};
const painted = {map:'map',basket:'bag',house:'home',porch:'home',shop:'market',fishing:'fishing',fish:'fishing',stream:'fishing',hill:'mountain',hammer:'build',cat:'cat',sound:'audio',music:'audio',pause:'pause',leaf:'garden',field:'garden',pot:'stove',bed:'bed',panel:'notice'};
const iconKey = text => text === '采山货' ? 'bag' : /^(开始游戏|继续游戏)$/.test(text) ? 'home' : /更多/.test(text) ? 'more' : /自行车|上车|下车/.test(text) ? 'bike' : /告示/.test(text) ? 'notice' : painted[actionIconForLabel(text)];
const labelOf = node => node.getAttribute('aria-label') || node.textContent.trim();
const playerLabel = text => text.replace(/^机位[：:]\s*/, '看看').replace(/^新游戏（清空存档）$/, '重新开始');
let uiStateSource;
export function publishBishanUIState(state, controls) { uiStateSource = { state, controls }; }

const art = {};
export const skinAssetsReady = Promise.all(['panel','sign','garden','stove','bed','cat','home','market','fishing','mountain','notice'].map(name => new Promise(resolve => {
  const img = new Image(); img.onload = () => { art[name] = img; resolve(); }; img.onerror = resolve; img.src = asset(name);
})));

export function drawLandmark(text, { color = '#2b2118', bg, font = 44 } = {}) {
  const c = document.createElement('canvas'), g = c.getContext('2d');
  const directional = /[→←]|去田|老墙巷|村口|山路|溪边|望田坡|便桥/.test(text);
  const key = /菜|畦|田|埂|水口/.test(text) ? 'garden' : /溪|钓/.test(text) ? 'fishing' : /山|坡/.test(text) ? 'mountain' : /市|晒场|卖部/.test(text) ? 'market' : /灶|锅/.test(text) ? 'stove' : /床/.test(text) ? 'bed' : /猫/.test(text) ? 'cat' : directional ? 'home' : null;
  const plain = color !== '#2b2118';
  g.font = `500 ${font}px "BishanTitle", "Songti SC", serif`;
  const bodyWidth = Math.ceil(g.measureText(text).width), pad = plain ? 14 : 25;
  c.width = bodyWidth + pad * 2 + (key ? 48 : 0); c.height = font + 28;
  g.font = `500 ${font}px "BishanTitle", "Songti SC", serif`;
  if (!plain && art[directional ? 'sign' : 'panel']) {
    const source = art[directional ? 'sign' : 'panel'];
    const edge = Math.min(24, c.height / 3), sx = source.width * .1, sy = source.height * .16;
    const xs=[0,sx,source.width-sx,source.width], ys=[0,sy,source.height-sy,source.height];
    const dx=[0,edge,c.width-edge,c.width], dy=[0,edge,c.height-edge,c.height];
    g.save();if(directional&&text.includes('←')){g.translate(c.width,0);g.scale(-1,1);}
    for(let y=0;y<3;y++)for(let x=0;x<3;x++)g.drawImage(source,xs[x],ys[y],xs[x+1]-xs[x],ys[y+1]-ys[y],dx[x],dy[y],dx[x+1]-dx[x],dy[y+1]-dy[y]);
    g.restore();
  } else { g.fillStyle = bg || '#f2e4c4'; g.beginPath(); g.roundRect(0,0,c.width,c.height,8); g.fill(); }
  if (key && art[key]) g.drawImage(art[key],12,7,50,c.height-14);
  g.fillStyle = color; g.textBaseline='middle'; g.textAlign='center';
  g.fillText(text,(c.width+(key?40:0))/2,c.height/2+1);
  return c;
}

export function installBishanSkin({ app, stage, getMode }) {
  document.documentElement.classList.add('bishan-game');
  document.documentElement.dataset.bishanStage = stage;
  const decorated = new WeakMap(), titles = new WeakSet(), ownedAria = new WeakSet(), observedBars = new WeakSet();
  let root, hud, persistentSave, lastStateKey = '', scanQueued = false;
  const getReport = () => uiStateSource ? { ...uiStateSource.state, ...uiStateSource.controls, state:getMode() } : window.__game_state;
  const sourceButton = label => root && [...root.querySelectorAll('.bs-btns button,.vu-tools button')].find(b=>labelOf(b)===label);
  const closeMore = () => {
    root?.querySelectorAll('.bgs-more-panel').forEach(p=>p.hidden=true);
    root?.querySelectorAll('.bgs-more-toggle').forEach(b=>b.setAttribute('aria-expanded','false'));
  };
  const activate = label => { closeMore(); const b=sourceButton(label); if(b&&!b.disabled) b.click(); };
  const uiButton = (label, fn, cls='') => {
    const b=document.createElement('button');b.type='button';b.className=cls;b.textContent=label;b.addEventListener('click',fn);return b;
  };
  function decorate(b) {
    if(b.closest('.bgs-hud,.bgs-role-picker,.bgs-local-board,.bs-tv-deck,.bs-tv-launch')||b.classList.contains('vu-dismiss')||b.classList.contains('bgs-more-toggle')||b.classList.contains('bgs-popover-close'))return;
    const label=playerLabel(ownedAria.has(b)?b.textContent.trim()||labelOf(b):labelOf(b));
    if(!label || decorated.get(b)===label && b.querySelector('.bgs-button-label')) return;
    if(!b.hasAttribute('aria-label'))ownedAria.add(b);
    decorated.set(b,label); b.setAttribute('aria-label',label); b.dataset.bgsAction = iconKey(label) || actionIconForLabel(label);
    b.classList.toggle('bgs-developer-action',/^(调试|保存检查|标尺|日夜[：:]|等待1小时|\+10分钟|模拟)/.test(label));
    const ownItem = b.querySelector(':scope > .bs-item-icon');
    if(ownItem)return;
    b.querySelectorAll(':scope > .bs-action-icon,:scope > .bgs-icon').forEach(n=>n.remove());
    const existingText = [...b.childNodes].filter(n=>n.nodeType===3).map(n=>n.textContent).join('').trim();
    if(!b.querySelector('.bgs-button-label')){
      const span=document.createElement('span');span.className='bgs-button-label';span.textContent=playerLabel(existingText || label);
      [...b.childNodes].filter(n=>n.nodeType===3).forEach(n=>n.remove());b.prepend(span);
    }else b.querySelector('.bgs-button-label').textContent=playerLabel(b.querySelector('.bgs-button-label').textContent);
    const key=iconKey(label);
    b.prepend(key ? image(key,'bgs-icon') : makeActionIcon(actionIconForLabel(label)));
    if (/地图|行囊/.test(label) && b.parentElement?.classList.contains('bs-btns')) b.classList.add('bgs-hud-source');
  }
  function enhanceTitle(menu) {
    if(titles.has(menu))return;
    const actions=menu.querySelector('.kit-items'), copy=menu.querySelector('.arrival-title-copy');
    if(!actions || !copy)return;
    titles.add(menu);menu.classList.add('bgs-title');
    const h=menu.querySelector('h1'); if(h){h.classList.add('bgs-logo');h.replaceChildren(image('logo'));h.setAttribute('aria-label','碧山');}
    const buttons=[...actions.querySelectorAll('button')],toggle=buttons.find(b=>labelOf(b).startsWith('切换角色'));
    if(toggle){
      toggle.hidden=true;toggle.classList.add('bgs-native-gender');
      const picker=document.createElement('div');picker.className='bgs-role-picker';picker.setAttribute('role','group');picker.setAttribute('aria-label','选择角色');
      const current=toggle.textContent.includes('女孩')?'girl':'boy';
      for(const [gender,name] of [['boy','男孩'],['girl','女孩']]){
        const b=uiButton(name,()=>{
          const liveGender=toggle.textContent.includes('女孩')?'girl':'boy';
          if(liveGender!==gender)toggle.click();
          const nextGender=toggle.textContent.includes('女孩')?'girl':'boy';
          for(const role of picker.querySelectorAll('button'))role.setAttribute('aria-pressed',String(role.dataset.gender===nextGender));
        },'bgs-role');b.dataset.gender=gender;b.prepend(image('portrait-'+gender));
        b.setAttribute('aria-pressed',String(current===gender));b.setAttribute('aria-label','选择'+name);picker.append(b);
      }
      picker.style.order='-1';actions.append(picker);
    }
    const play=buttons.find(b=>labelOf(b)==='开始游戏');
    if(play){play.classList.add('bgs-start');if(copy.querySelector('.arrival-title-resume')){play.textContent='继续游戏';play.setAttribute('aria-label','继续游戏');}}
    const resume=copy.querySelector('.arrival-title-resume');
    const reset=buttons.find(b=>labelOf(b).startsWith('新游戏'));
    if(reset){
      reset.classList.add('bgs-new-game');
      reset.hidden=!resume;
      if(stage==='phase2')reset.addEventListener('click',e=>{
        if(!window.confirm("要删掉这台设备上的存档，从第一天重来吗？")){e.preventDefault();e.stopImmediatePropagation();}
      },true);
    }
    menu.querySelector('.arrival-title-feedback')?.setAttribute('aria-live','polite');
  }
  function enhanceToolbar(bar) {
    bar.classList.add('bgs-dock');
    if(!observedBars.has(bar)){
      observedBars.add(bar);
      new ResizeObserver(()=>root.style.setProperty('--bgs-dock-height',bar.getBoundingClientRect().height+'px')).observe(bar);
    }
    if(bar.querySelector('[data-toolbar-control="more"]') || bar.querySelector('.bgs-more-toggle'))return;
    const direct=[...bar.children];
    if(direct.some(b=>b.tagName==='BUTTON' && /^(确认|取消)$/.test(labelOf(b)))){bar.classList.add('bgs-build-dock');return;}
    bar.classList.remove('bgs-build-dock');
    const audio=direct.filter(n=>n.matches('.bs-music-volume,.bs-music-status')
      || n.tagName==='BUTTON' && /^(?:(?:音乐|环境(?:声)?|动作)[：:]|重试音乐$)/.test(labelOf(n)));
    if(audio.length){
      const panel=document.createElement('section');panel.className='bgs-audio-panel';panel.setAttribute('aria-label','音频设置');
      panel.append(...audio);bar.append(panel);
    }
    // 场景操作随地点变化，留在底栏；院内的菜畦小门仍放进「更多」。
    const sceneAction=b=>(b.hasAttribute('data-road-dest')&&b.dataset.roadDest!=='garden')
      || /^(?:看石槽|看月影|看萤火|丢小石|取消丢石|近处水面|远处水面|上望田坡|出林口|看看山下|起身)$/.test(labelOf(b));
    const secondary=direct.filter(b=>b.tagName==='BUTTON'&&!audio.includes(b)&&!sceneAction(b)
      && !/^(?:去|回|往|沿|过|进|返回|骑自行车|取消上车|下车|看摊|看分水口|钓鱼|采山货|歇脚处|继续走|岔路|音频|睡一觉|重试保存|地图|行囊|饭单|告示|打开饭盒)/.test(labelOf(b)));
    if(bar.hasAttribute('data-yard-walk')){
      const trips=direct.filter(b=>b.tagName==='BUTTON' && /^(去溪边(?:夜钓)?|去田里|去集市|去山路)$/.test(labelOf(b)));
      if(trips.length) addDrawer(bar,trips,'出门','去哪儿？','mountain',trips[0]);
    }
    if(secondary.length)addDrawer(bar,secondary,'更多','更多操作','more');
  }
  function addDrawer(bar,buttons,label,heading,icon,before=null){
    const pop=document.createElement('section');pop.className='bgs-more-panel';pop.hidden=true;pop.setAttribute('aria-label',heading);
    const head=document.createElement('header'), title=document.createElement('h3');title.textContent=heading;
    const more=uiButton(label,()=>{
      const opening=pop.hidden;
      closeMore();
      pop.hidden=!opening;more.setAttribute('aria-expanded',String(opening));
      if(!pop.hidden){
        root.querySelector('.vu-sheet:not([hidden]) header button')?.click();
        close.focus({preventScroll:true});
      }
    },'bs-btn bgs-more-toggle');
    more.prepend(image(icon,'bgs-icon'));more.setAttribute('aria-expanded','false');
    pop.id='bgs-drawer-'+icon;
    more.setAttribute('aria-controls',pop.id);
    bar.insertBefore(more,before);
    const close=uiButton('关闭'+label,()=>{pop.hidden=true;more.setAttribute('aria-expanded','false');more.focus({preventScroll:true});},'bs-btn bgs-popover-close');
    head.append(title,close);const body=document.createElement('div');body.className='bgs-more-body';body.append(...buttons);pop.append(head,body);
    body.addEventListener('click',e=>{if(e.target.closest('button')){pop.hidden=true;more.setAttribute('aria-expanded','false');}},true);
    pop.addEventListener('keydown',e=>{if(e.key==='Escape'){e.preventDefault();e.stopPropagation();close.click();}});
    bar.append(pop);
  }
  function mountHud() {
    document.addEventListener('pointerdown', event=>{
      if(!event.target.closest('.bgs-more-panel,.bgs-more-toggle')) closeMore();
    },true);
    hud=document.createElement('div');hud.className='bgs-hud';
    hud.innerHTML=`<div class="bgs-person"><img class="bgs-portrait" src="${asset('portrait-boy')}" alt=""><div><strong data-bgs-place></strong><span data-bgs-clock></span></div></div><div class="bgs-resources"><div class="bgs-purse"><img src="${asset('painted-props/money')}" alt=""><span>钱袋</span><output></output></div><div class="bgs-energy"><span>精力</span><b></b><div role="meter" aria-label="精力" aria-valuemin="0"><i></i><em></em></div><small></small></div><nav aria-label="随身功能"></nav></div>`;
    const nav=hud.querySelector('nav');
    for(const [label,key] of (stage==='phase2'?[['地图','map'],['饭单','painted-props/friedRice'],['行囊','bag'],['告示','notice']]:[['告示','notice'],['行囊','bag']])){
      const b=uiButton(label,()=>activate(label),'bgs-hud-action');b.prepend(image(key));b.setAttribute('aria-label',label);
      b.setAttribute('aria-haspopup','dialog');
      if(key==='map'){
        b.classList.add('bgs-hud-map');
      }
      nav.append(b);
    }
    hud.addEventListener('pointerdown',e=>e.stopPropagation());root.append(hud);
    root.addEventListener('keydown',e=>{
      if(e.code==='Space'&&e.target.closest('.bgs-hud-action,.bgs-more-toggle'))e.stopPropagation();
    });
  }
  function scan() {
    scanQueued=false;
    app.querySelectorAll('.kit-menu.arrival-title').forEach(enhanceTitle);
    root=app.querySelector('.bs-ui');if(root&&!hud)mountHud();
    const panel=root?.querySelector('.bs-panel'), heading=panel?.querySelector('h3');
    const stove=!!heading?.textContent.startsWith('灶台');
    panel?.classList.toggle('bgs-stove-panel',stove);
    if(stove&&!panel.querySelector('.bs-stove-heading,.bgs-stove-heading,.bs-cooking-heading')){
      const close=[...panel.querySelectorAll('button')].find(b=>labelOf(b)==='关闭');
      if(close){
        const head=document.createElement('header');head.className='bgs-stove-heading';head.append(heading,close);
        const body=document.createElement('div');body.className='bgs-stove-body';body.append(...panel.childNodes);panel.append(head,body);
      }
    }
    app.querySelectorAll('.bs-btn,.vu-button,.kit-menu button,.bs-inventory button,.bs-map button').forEach(decorate);
    root?.querySelectorAll('.bs-btns').forEach(enhanceToolbar);
    if(stage==='phase1')root?.querySelectorAll('.vu-inventory dt').forEach(dt=>{
      if(dt.querySelector('.bs-item-icon'))return;const name=dt.textContent,key=Object.keys(ITEM_INFO).find(k=>ITEM_INFO[k].label===name||k==='friedRiceOk'&&name==='猫做的蛋炒饭');
      if(key)dt.prepend(makeItemIcon(key,{size:36}));
    });
  }
  const observer=new MutationObserver(records=>{
    const relevant=records.some(r=>!(r.target instanceof Element&&r.target.closest('.bgs-hud,.bgs-role-picker,.bs-top')));
    if(relevant&&!scanQueued){scanQueued=true;requestAnimationFrame(scan);}
  });observer.observe(app,{childList:true,subtree:true,characterData:true});scan();
  setInterval(()=>{
    const s=getReport();if(!s||!root||!hud)return;
    root.classList.toggle('bgs-stove-open',s.panel==='stove');
    if(stage==='phase2'&&s.saveError&&!persistentSave){
      persistentSave=document.createElement('div');persistentSave.className='bs-msg bad bgs-save-error';persistentSave.setAttribute('role','alert');
      const text=document.createElement('p');text.textContent="存档失败，先别刷新。点「重试保存」。";
      const retry=uiButton('重试保存',()=>{
        const b=[...root.querySelectorAll('.bs-btns button')].find(b=>labelOf(b).startsWith('重试保存'));b?.click();
      },'bs-btn');
      persistentSave.append(text,retry);persistentSave.addEventListener('pointerdown',e=>e.stopPropagation());root.append(persistentSave);
    }
    if(persistentSave&&!s.saveError){persistentSave.remove();persistentSave=null;}
    hud.hidden=s.state!=='playing';
    const place=s.place || root.querySelector('.vu-place strong')?.textContent?.replace(' · 布置中','') || ({yard:'小屋与院子',stream:'溪边',market:'村口集市',mountain:'村旁山路'}[s.location]||'碧山');
    const maxEnergy=Variables.get('energy_max',100);
    const key=JSON.stringify([s.state,s.gender,place,Math.floor(s.gameTime),s.money,Math.round(s.energy),s.energy<25,maxEnergy,s.buildMode,s.panel,sourceButton('行囊')?.disabled,sourceButton('告示')?.disabled,sourceButton('行囊')?.getAttribute('aria-expanded'),sourceButton('告示')?.getAttribute('aria-expanded'),s.supper?.choice,s.supper?.box?.output,s.timeOfDay,s.supperHint]);
    if(key===lastStateKey)return;lastStateKey=key;
    const t=s.gameTime, day=Math.floor(t/1440)+1, hh=String(Math.floor(t%1440/60)).padStart(2,'0'),mm=String(Math.floor(t%60)).padStart(2,'0');
    hud.querySelector('[data-bgs-place]').textContent=place+(s.buildMode?' · 布置中':'');
    hud.querySelector('[data-bgs-clock]').textContent=`第${day}天 ${hh}:${mm} · ${{day:'白天',dusk:'傍晚',night:'夜'}[s.timeOfDay]||''}`;
    hud.querySelector('.bgs-portrait').src=asset('portrait-'+(s.gender||'boy'));
    hud.querySelector('output').textContent=String(s.money);
    const energy=hud.querySelector('.bgs-energy');energy.dataset.low=String(s.energy<25);energy.querySelector('b').textContent=`${Math.round(s.energy)} / ${maxEnergy}`;
    energy.querySelector('small').textContent=s.energy<25?"累了，走得慢":'';
    const meter=energy.querySelector('[role=meter]');meter.setAttribute('aria-valuemax',String(maxEnergy));meter.setAttribute('aria-valuenow',String(Math.round(s.energy)));meter.setAttribute('aria-valuetext',`${Math.round(s.energy)} / ${maxEnergy}${s.energy<25?'，疲倦，走慢了':''}`);meter.querySelector('i').style.width=Math.max(0,Math.min(100,s.energy/maxEnergy*100))+'%';
    for(const b of hud.querySelectorAll('button')){
      const label=labelOf(b),source=sourceButton(label);b.disabled=!source||source.disabled;
      if(label==='饭单') {
        b.classList.toggle('bgs-chosen',!!(s.supper?.choice || s.supper?.box));
        b.title=s.supperHint || '回家吃饭 (B)';
      }
      if (!b.hasAttribute('aria-haspopup')) b.setAttribute('aria-expanded',String(source?.getAttribute('aria-expanded')==='true'));
    }
  },160);
}
