import { ANNEX, CORRIDOR, BY_FRAME, SHORT, DIRECT_ROADS, planTrip, noticeBoard } from './villageGuide.js';
import { applyActionIcon } from './actionIcons.js';
import { MAP_POINTS, MAP_PATHS } from './worldMapData.js';
import { PLACE_STORIES, installWorldStoryStyles } from './worldStories.js';

const NS = 'http://www.w3.org/2000/svg';
const CHART = [42,129,1416,824];
const MAP = new Map(MAP_POINTS.map(p => [p.id, p]));
const OPEN = new Set([...Object.keys(MAP_PATHS).flatMap(edge=>edge.split('–')),'10a']);
const GUIDE = {
  '01':"出门走檐下到院门。要上山，绕到屋后走坡口。",
  '02':"从菜畦外的小篱笆门出去，沿土路到老墙巷。回家就沿菜地边走到檐下。",
  '03':"出檐往东走，到鸡窝口的干地停。",
  '04':"跨门槛是老墙巷；去山上得从屋后绕。",
  '05':"过桥去田里。墙边的岔路分别去菜畦、碎石院、钓位和晒场。",
  '06':"穿过巷口的低石脚进院，顺着扫过的碎石走，到鱼灯铺后门。",
  '07':"找樟树就找到了摊位。晒场边上分三条路：去鱼灯铺、敞廊和镇路。",
  '07a':"晒场边写着“小卖部”的木窗就是柜台。开门时到窗下买汽水。",
  '08':"晒场那头是前门，碎石院那头是后门。开台的时候，到俞伯的桌边做鱼灯。",
  '09':"晒场和镇路都能走过来。想看田，坐旧车边的长凳；下廊外石阶是苇滩。",
  '10':"从晒场或敞廊走到路肩。去候车棚贴着白线在砂石地上走，别上车道。",
  '10a':"沿镇路边的砂石地去棚下，石凳旁能停。回晒场或敞廊，仍走来时的路肩。",
  '11':"过石拱桥，在西边下桥。干土路一头沿田走，转身就能回桥。",
  '12':"走水田中间这条埂，去避雨棚在田头拐。湿田和小渠都过不去。",
  '13':"分水板边有两条干路，一条去瓜棚，一条去避雨棚。沿大埂直走去竹篱口。",
  '14':"走高一点的土坎。原路回分水口，往前可去田尾沟，也可去远田石肩。",
  '15':"踩沟上沿的干地。顺着旧棚柱的方向走，能回避雨棚。",
  '16':"脚下的路到石肩就断了。沿高土坎折回，就到瓜棚。",
  '17':"棚外干路回大埂或分水口。去田尾沟，从棚后绕。",
  '18':"从便桥北头走过来。要进竹林，找贴着湾绕过去的那段干路。",
  '19':"从便桥北头沿岸走，到干台停下看水。别踩石堰。",
  '20':"从钓位沿岸往上游走，停在石阶上一级。来回都走干地。",
  '21':"过桥前从东边岔出去，贴着溪走到钓位。再往上游走是洗菜埠。",
  '22':"出了老墙巷上桥。一直走到对岸是田口；去溪边要走桥东的岔路。",
  '23':"从敞廊下石阶。沿苇丛外的干沙地走，还能到溪尾。",
  '24':"走到回水湾边的干台就停。原路回苇滩，别往水里走。",
  '25':"沿田埂到竹篱尽头，再顺溪去便桥。",
  '26':"过桥到北岸，正前方去竹林；沿岸两条路，一个去泉湾，一个去石堰。",
  '27':"去泉湾钻竹间小路。想回便桥，顺宽一点的干路走。",
  '28':"贴着树根外的干土绕过去，前面就是空地。",
  '29':"转身走能回倒木旁。从干石另一头走，可以出林。",
  '30':"出了竹林，踩红土往上走，到坡肩那块分路石。",
  '31':"上山从后院沿屋边走。下坡回家，过屋角回院。",
  '32':"石坎边能坐下歇脚。再往下走就是阿公家后院。",
  '33':"从望田坡顺红土下坡，转过弯就能到石坎长凳。",
  '34':"想回家，从坡顶沿红土往下走，过了石坎到后院。",
  '35':"顺红土走到青石边，往上是望田坡，转身能回竹林。",
  '36':"在望田坡上能看见。村里的路走不到那儿。",
};

export function worldMapPoint(position = {}) {
  const { location,x,z,frame,spot } = position;
  if (Array.isArray(position.trail) && position.trail.length===2 && position.trail.every(id=>MAP.has(id)) && Number.isFinite(position.progress)) {
    const part=Math.max(0,Math.min(1,position.progress));
    const [from,to]=position.trail;
    return {id:MAP.has(spot)?spot:part<.5?from:to,between:position.trail,part};
  }
  if (MAP.has(spot)) return { id:spot };
  if (location === 'field') {
    if (Number.isFinite(x)) {
      for(let i=1;i<CORRIDOR.length;i++) {
        const [a,from]=CORRIDOR[i-1], [b,to]=CORRIDOR[i];
        if (x<b) return {id:BY_FRAME[frame] || (x<(a+b)/2 ? from:to), between:[from,to], part:Math.max(0,Math.min(1,(x-a)/(b-a)))};
      }
      return {id:'32'};
    }
    return {id:BY_FRAME[frame] || '05'};
  }
  if (location === 'stream') return {id:'21'};
  if (location === 'market') return {id:position.shopEnabled && Math.hypot(x+.375,z-3.125)<.92?'07a':'07'};
  if (location === 'mountain') {
    // 后屋坡口到石坎长凳，跟随实走位置投到原图这段路上。
    const part = Math.max(0,Math.min(1,((x+5.875)*9.625-(z-2.875)*4.425)/(9.625**2+4.425**2)));
    return {id:part>.52?'32':'31',between:['31','32'],part};
  }
  if (location === 'yard') {
    if (typeof x === 'number' && typeof z === 'number') {
      if (z<=-4.45 && Math.abs(x-2.5)<1.3) return {id:'04'};
      if (x>8.95 && z>4.2) return {id:'31',between:['04','31'],part:Math.max(.18,Math.min(1,(z-2.2)/8.55))};
      if (z<-.8 && Math.hypot(x-8.8,z+3.5)<1.45) return {id:'03'};
      if (position.zone==null && x<0 && z>-.3 && z<3.2) return {id:'02'};
    }
    return {id:'01'};
  }
  return {id:'01'};
}
const node=(tag,cls,label)=>{
  const n=document.createElement(tag);
  if (cls) n.className=cls;
  if (label) n.textContent=label;
  return n;
};
const svg=(tag,attrs={})=>{
  const n=document.createElementNS(NS,tag);
  for (const [k,v] of Object.entries(attrs)) n.setAttribute(k,v);
  return n;
};
const button=(label,fn,cls='')=>{
  const b=node('button',cls,label);
  b.type='button';
  if(label && !['wm-neighbor','wm-toggle'].includes(cls)) applyActionIcon(b);
  b.addEventListener('click',fn);
  return b;
};

export function createWorldMap({ getPosition, getState, onTravel, onStop, onClose } = {}) {
  const style=node('link');
  style.rel='stylesheet';
  style.href=new URL('./worldMap.css',import.meta.url).href;
  document.head.append(style);
  const reduceMotion=window.matchMedia('(prefers-reduced-motion: reduce)');
  let dialog, select, currentLabel, marker, markerVisual, playerTag, pulses, markerPoint, map, zoomButton, closeButton, title, detail, story, badges, graph, viewport, fallback, routeNames;
  let guide, finder, details, board, boardToggle, heading, route, depart, tip, itinerary, stops, notes=[];
  let paths, pins, currentPoint='01', selectedPoint='01', previousFocus, lastRead=-Infinity, zoom=false, retainName='';
  const opened=()=>!!dialog?.open;
  const status = (id, data) => id==='36'?'view':id==='07a' ? (data?.shopEnabled?'open':'soon') : OPEN.has(id)?'open':'soon';

  function changeZoom() {
    zoom=!zoom;
    viewport.classList.toggle('is-zoomed',zoom);
    zoomButton.textContent=zoom?'看全图':'放大';applyActionIcon(zoomButton);
    zoomButton.setAttribute('aria-pressed',String(zoom));
    if (zoom) requestAnimationFrame(() => scrollToMapPoint(selectedPoint));
    else viewport.scrollTo(0,0);
  }

  function scrollToMapPoint(id) {
    if (!zoom||!pins.get(id)) return;
    const mark=pins.get(id).getBoundingClientRect();
    centerMapAt(mark.left+mark.width/2,mark.top+mark.height/2);
  }

  function centerMapAt(x,y) {
    const view=viewport.getBoundingClientRect();
    viewport.scrollBy({left:x-(view.left+view.width/2),top:y-(view.top+view.height/2),behavior:'instant'});
  }

  function sizeMarker() {
    if(!opened()||!markerPoint)return;
    const scale=map.getScreenCTM()?.a;
    if(!scale)return;
    markerVisual.setAttribute('transform',`scale(${1/scale})`);
    // Keep the label inside the drawn map, even beside the edge on a narrow phone.
    const [left,top,width]=CHART;
    const {x,y}=markerPoint;
    const min=(left-x)*scale+41, max=(left+width-x)*scale-41;
    const tagX=Math.max(min,Math.min(max,0));
    playerTag.setAttribute('transform',`translate(${tagX} ${(y-top)*scale<55?20:-39})`);
  }

  function stopPlayerPulse() {
    for (const ring of pulses) for (const animation of ring.getAnimations()) animation.cancel();
  }

  function highlightPlayer() {
    stopPlayerPulse();
    if(reduceMotion.matches||document.hidden)return;
    pulses.forEach((ring,index)=>ring.animate([
      {transform:'scale(1)',opacity:.95},
      {transform:'scale(3.2)',opacity:0}
    ],{duration:900,delay:index*310,easing:'cubic-bezier(.16,.7,.35,1)'}));
  }

  function locatePlayer() {
    lastRead=-Infinity;
    sync();
    selectPoint(currentPoint);
    if(zoom){
      const at=marker.getScreenCTM();
      if(at)centerMapAt(at.e,at.f);
    }
    highlightPlayer();
  }

  function showBoard(show) {
    board.hidden=!show;
    closeButton.textContent=show?'关闭告示':'关闭地图';
    applyActionIcon(closeButton);
    details.hidden=finder.hidden=show;
    heading.textContent=show?'村口告示':'碧山地图';
    boardToggle.textContent=show?'查地点':'看告示';
    boardToggle.setAttribute('aria-pressed',String(show));
    guide.scrollTop=0;
    if (!show) return;
    drawPath([]);
    board.replaceChildren();
    const state=getState();
    const now=document.createElement('h3');
    now.textContent='第'+(Math.floor(state.gameTime/1440)+1)+'天 · '+({day:'白天',dusk:'傍晚',night:'夜里'}[state.timeOfDay]||'今天');
    board.append(now);
    for (const entry of notes) {
      const item=button('',()=>{
        selectPoint(entry.id,{center:true});
        if (!depart.hidden) depart.focus({preventScroll:true});
        else select.focus({preventScroll:true});
      },'wm-notice');
      item.dataset.destination=entry.id;
      item.append(node('b','',entry.title),node('span','',entry.text));
      board.append(item);
    }
  }

  function drawPath(ids) {
    for (const [key,path] of paths) {
      const [a,b]=key.split('–');
      const i=ids.indexOf(a);
      const active=i!==-1 && (ids[i+1]===b||ids[i-1]===b);
      path.classList.toggle('wm-on-route',active);
      if (Object.hasOwn(DIRECT_ROADS,key)) path.toggleAttribute('hidden',!active);
    }
    for (const [id,pin] of pins) pin.classList.toggle('wm-on-route',ids.includes(id));
  }

  function showRoute(id,data,mode) {
    const ids=mode==='open' ? planTrip(data,worldMapPoint(data),id) : [];
    drawPath(ids);
    const note=notes.find(n=>n.id===id);
    tip.hidden=!note;
    tip.textContent=note?.text||'';
    const stop=data.destination===id;
    depart.hidden=!ids.length || !onTravel;
    depart.disabled=!!data.wait && !stop;
    depart.textContent=stop?'停下脚步':data.wait?'等一下再出发':(data.riding?'骑到':'走到')+SHORT[id];
    if (data.riding && ids.some(p=>['31','32','33','34','35','30'].includes(p))) {
      depart.textContent=stop?'停下脚步':'骑到山脚再走';
    }
    depart.classList.toggle('wm-stop',stop);
    itinerary.hidden=ids.length<2;
    stops.replaceChildren();
    if (ids.length>1) {
      const summary=ids.length===2?'直达'+SHORT[id]:'先往'+SHORT[ids[1]]+'走';
      itinerary.querySelector('summary').textContent=summary;
      for (const step of ids) stops.append(node('li','',SHORT[step]));
    }
    itinerary.open=false;
    route.hidden=depart.hidden && !note;
  }

  function selectPoint(id,{center=false}={}) {
    if (!MAP.has(id)) return;
    showBoard(false);
    selectedPoint=id;
    select.value=id;
    for(const [pid,pin] of pins) pin.classList.toggle('is-selected',pid===id);
    const place=MAP.get(id);
    const data=getPosition();
    const mode=status(id,data);
    showRoute(id,data,mode);
    title.textContent=SHORT[id]||place.name;
    const here = id===currentPoint;
    badges.textContent=here?'你在这里':mode==='open'?'可步行到达':mode==='view'?'远景':'暂未开放';
    badges.dataset.status=here?'here':mode;
    detail.textContent=GUIDE[id]||(mode==='view'?"从村里能看见；没有路过去。":"这处有标记，暂时还走不过去。");
    story.textContent=PLACE_STORIES[id]||'';
    const near=[];
    for(const k of paths.keys()){
      const [a,b]=k.split('–');
      if(Object.hasOwn(ANNEX,b) || Object.hasOwn(DIRECT_ROADS,k))continue;
      if(a===id)near.push(b);
      else if(b===id)near.push(a);
    }
    for(const [child,parent] of Object.entries(ANNEX)){
      if(status(child,getPosition?.())!=='open')continue;
      if(id===parent)near.push(child);
      if(id===child)near.push(parent);
    }
    routeNames.replaceChildren();
    if(near.length){
      routeNames.append(node('p','wm-next-title',"从这儿能去哪"));
      const links=node('div','wm-neighbors');
      for(const next of new Set(near)) links.append(button(SHORT[next]||MAP.get(next).name,()=>selectPoint(next,{center:true}),'wm-neighbor'));
      routeNames.append(links);
    }
    if(center)scrollToMapPoint(id);
  }

  function make() {
    if (dialog) return;
    installWorldStoryStyles();

    dialog=node('dialog','world-map');
    dialog.setAttribute('aria-labelledby','wm-heading');
    dialog.addEventListener('cancel',event=>{event.preventDefault();close();});
    dialog.addEventListener('close',()=>{
      if(opened())return;
      window.removeEventListener('keydown',quickClose,true);
      stopPlayerPulse();
      if(previousFocus?.isConnected)previousFocus.focus({preventScroll:true});
      onClose?.();
    });

    const wrap=node('div','wm-wrap'), header=node('header','wm-header');
    const head=node('div','wm-heading');
    heading=node('h2','','碧山地图');heading.id='wm-heading';
    currentLabel=node('span','wm-location');
    currentLabel.setAttribute('aria-live','polite');
    head.append(heading,currentLabel);
    const tools=node('div','wm-controls');
    zoomButton=button('放大',changeZoom);zoomButton.setAttribute('aria-pressed','false');
    boardToggle=button('看告示',()=>{
      if(board.hidden)showBoard(true);else selectPoint(selectedPoint);
    },'wm-toggle');
    tools.append(boardToggle,button('我的位置',locatePlayer,'wm-locate'),zoomButton);
    closeButton=button('关闭地图',close,'wm-close');
    tools.append(closeButton);
    header.append(head,tools);

    const body=node('div','wm-body');
    viewport=node('div','wm-viewport');
    viewport.setAttribute('aria-label',"碧山地图");
    map=svg('svg',{viewBox:CHART.join(' '), class:'wm-chart',role:'group','aria-label':"上方是北。实线是能走的路"});
    const Art=svg('image',{x:42,y:129,width:1416,height:824,href:new URL('../assets/world-map.svg',import.meta.url).href,'aria-hidden':'true'});
    map.append(Art);
    fallback=node('p','wm-error',"地图没打开。还可以在「查地点」里看走法。");
    fallback.hidden=true;
    Art.addEventListener('error',()=>{fallback.hidden=false;});
    graph=svg('g',{'aria-hidden':'true'});
    map.append(graph);
    paths=new Map();
    for (const [key,d] of Object.entries(DIRECT_ROADS)) {
      const path=svg('path',{d,class:'wm-road wm-shortcut','data-edge':key,hidden:''});
      graph.append(path);
      paths.set(key,path);
    }
    for(const [key,d] of Object.entries(MAP_PATHS)) {
      graph.append(svg('path',{d,class:'wm-road-rim'}));
      const path=svg('path',{d,class:'wm-road','data-edge':key});
      graph.append(path);
      paths.set(key,path);
    }
    dialog.annexes=new Map();
    for(const [child,parent] of Object.entries(ANNEX)){
      const a=MAP.get(parent),b=MAP.get(child);
      const line=svg('path',{d:`M ${a.x},${a.y} L ${b.x},${b.y}`,class:'wm-road wm-counter'});
      graph.append(line);paths.set(parent+'–'+child,line);dialog.annexes.set(child,line);
    }
    pins=new Map();
    for(const p of MAP_POINTS){
      const pin=svg('g',{class:'wm-pin',transform:`translate(${p.x} ${p.y})`,role:'button',tabindex:'0','data-point':p.id,'aria-label':p.name});
      const hit=svg('circle',{r:'23',class:'wm-pin-hit'});
      const disk=svg('circle',{r:'13',class:'wm-pin-disk'});
      const label=svg('text',{x:'0',y:'1',class:'wm-pin-number'});
      label.textContent=p.id.replace(/^0/,'');
      pin.append(hit,disk,label);
      pin.addEventListener('click',()=>selectPoint(p.id));
      pin.addEventListener('keydown',event=>{
        if (event.key!=='Enter' && event.key!==' ') return;
        event.preventDefault();selectPoint(p.id);
      });
      pins.set(p.id,pin);
      map.append(pin);
    }
    marker=svg('g',{class:'wm-player','aria-hidden':'true'});
    markerVisual=svg('g',{class:'wm-player-visual'});
    pulses=Array.from({length:2},()=> {
      const ring=svg('g',{class:'wm-player-pulse'});
      ring.append(svg('circle',{r:11,class:'wm-pulse-rim'}),svg('circle',{r:11,class:'wm-pulse-ink'}));
      return ring;
    });
    playerTag=svg('g',{class:'wm-player-tag'});
    const caption=svg('text',{x:0,y:0});
    caption.textContent='你在这里';
    playerTag.append(svg('rect',{x:-36,y:-12,width:72,height:24,rx:4}),caption);
    markerVisual.append(...pulses,
      svg('path',{class:'wm-player-pin',d:'M0 0C-2-2-11-9-11-15a11 11 0 0 1 22 0C11-9 2-2 0 0Z'}),
      svg('circle',{class:'wm-player-dot',cy:-15,r:3.6}),playerTag);
    marker.append(markerVisual);
    map.append(marker);
    new ResizeObserver(sizeMarker).observe(map);
    const stopIfHidden=()=>{if(document.hidden)stopPlayerPulse();};
    document.addEventListener('visibilitychange',stopIfHidden);
    reduceMotion.addEventListener('change',()=>{if(reduceMotion.matches)stopPlayerPulse();});
    viewport.append(map,fallback);

    guide=node('aside','wm-guide');
    board=node('div','wm-bulletin');
    finder=node('label','wm-finder');
    finder.append(node('span','','查地点'));
    select=node('select');
    select.addEventListener('change',()=>selectPoint(select.value,{center:true}));
    finder.append(select);
    details=node('section','wm-detail');
    const top=node('div','wm-detail-top');
    title=node('h3');
    badges=node('span','wm-badge');
    detail=node('p','wm-directions');
    story=node('p','wm-story');
    top.append(title,badges);
    routeNames=node('div','wm-related');
    route=node('div','wm-trip');
    depart=button('',()=>{
      const data=getPosition();
      if(data.destination===selectedPoint) {
        close();
        onStop();
        return;
      }
      const path=planTrip(data,worldMapPoint(data),selectedPoint);
      if (!path.length || data.wait) return;
      close();
      onTravel(path);
    },'wm-depart');
    tip=node('p','wm-suggestion');
    itinerary=node('details','wm-itinerary');
    stops=node('ol','wm-stops');
    itinerary.append(node('summary'),stops);
    route.append(depart,tip,itinerary);
    details.append(top,route,story,detail,routeNames);
    guide.append(board,finder,details);
    body.append(viewport,guide);
    wrap.append(header,body);
    dialog.append(wrap);
    document.body.append(dialog);
  }

  function rebuildList(data) {
    select.replaceChildren();
    const groupLabels={open:'可走到',soon:'暂未开放',view:'远景'};
    for(const mode of ['open','soon','view']){
      const list=node('optgroup');list.label=groupLabels[mode];
      for(const p of MAP_POINTS){
        if(status(p.id,data)!==mode)continue;
        const n=node('option','',SHORT[p.id]||p.name);n.value=p.id;
        list.append(n);
      }
      if(list.children.length)select.append(list);
    }
    for(const [id,pin] of pins){
      const mode=status(id,data);
      pin.dataset.status=mode;
      pin.setAttribute('aria-label',MAP.get(id).name+'，'+groupLabels[mode]);
    }
    for(const [id,line] of dialog.annexes)line.toggleAttribute('hidden',status(id,data)!=='open');
  }

  function sync(now=performance.now()) {
    if (!opened()||now-lastRead<60) return;
    lastRead=now;
    const data=getPosition?.()||{};
    const spot=worldMapPoint(data), changed=spot.id!==currentPoint;
    currentPoint=spot.id;
    const name=data.label || SHORT[spot.id] || MAP.get(spot.id).name;
    if(name!==retainName){currentLabel.textContent='你在：'+name;retainName=name;}
    let xy=MAP.get(spot.id);
    if(spot.between){
      const [a,b]=spot.between;
      const forward=paths.get(a+'–'+b), path=forward||paths.get(b+'–'+a);
      if(path){
        const f=forward ? spot.part : 1-spot.part;
        xy=path.getPointAtLength(path.getTotalLength()*f);
      }
    }
    if(markerPoint?.x!==xy.x||markerPoint?.y!==xy.y){
      markerPoint=xy;
      marker.setAttribute('transform',`translate(${xy.x} ${xy.y})`);
      sizeMarker();
    }
    if(changed && board.hidden && (selectedPoint===currentPoint||badges.dataset.status==='here'))selectPoint(selectedPoint);
  }

  function quickClose(event){
    if(!opened()||event.key!=='Escape')return;
    event.preventDefault();
    event.stopImmediatePropagation();
    close();
  }
  function open(notices=false){
    if(opened())return;
    make();
    previousFocus=document.activeElement;
    zoom=false;
    viewport.classList.remove('is-zoomed');
    zoomButton.textContent='放大';applyActionIcon(zoomButton);zoomButton.setAttribute('aria-pressed','false');
    dialog.showModal();
    window.addEventListener('keydown',quickClose,true);
    const data=getPosition();
    notes=noticeBoard(getState(),data.shopEnabled);
    rebuildList(data);
    locatePlayer();
    if (data.destination) selectPoint(data.destination);
    if (notices) showBoard(true);
    sizeMarker();
    closeButton.focus({preventScroll:true});
  }
  function close(){
    if(!opened())return;
    window.removeEventListener('keydown',quickClose,true);
    stopPlayerPulse();
    dialog.close();
  }
  function travelTo(id,action) {
    const data=getPosition();
    if (data.wait) return false;
    const path=planTrip(data,worldMapPoint(data),id);
    if (!path.length) return false;
    onTravel(path,action);
    return true;
  }
  return { open, close, isOpen:opened, sync, travelTo, current:()=>worldMapPoint(getPosition()).id };
}
