import { findPath } from './world.js';

export const DOG_WANDER_MIN_PER_M = .765;
const DAY=1440;
const STARTS=[474,727,938];
const id = (day, slot) => day+':'+slot;
const rand=(seed,salt)=>{
  let n=(seed^Math.imul(salt,0x9e3779b9))>>>0;
  n=Math.imul(n^(n>>>16),0x7feb352d);n=Math.imul(n^(n>>>15),0x846ca68b);
  return ((n^(n>>>16))>>>0)/4294967296;
};
export function validDogSeed(value) {
  return Number.isInteger(value) && value>=1 && value<=0xffffffff;
}
const finite=p=>Number.isFinite(p?.x)&&Number.isFinite(p?.z);
const dist=(a,b)=>Math.hypot(b.x-a.x,b.z-a.z,(b.y??0)-(a.y??0));

function nearby(grid,p) {
  const [i,j]=grid.cellOf(p.x,p.z);
  const c=grid.nearestWalkable(i,j,4);
  return c ? grid.center(...c) : null;
}
export function lineOnGrid(grid, start, end, { exactStart=false, height=()=>0 }={}) {
  if (!grid || !finite(start) || !finite(end)) return null;
  const walkable=(x,z)=>grid.walkable(...grid.cellOf(x,z));
  const a=exactStart&&walkable(start.x,start.z)?start:nearby(grid,start);
  const b=nearby(grid,end);
  if (!a || !b || (exactStart&&a!==start)) return null;
  const r=findPath(grid,a,b);
  if (!r.reached) return null;
  const line=[a,...r.cells.map(c=>grid.center(...c)),b];
  // 与游戏的可走格使用同一个规则，连相邻斜格也逐段检查。
  for(let i=1;i<line.length;i++){
    const p=line[i-1],q=line[i];
    const n=Math.max(1,Math.ceil(dist(p,q)/.045));
    for(let j=0;j<=n;j++) if(!walkable(p.x+(q.x-p.x)*j/n,p.z+(q.z-p.z)*j/n))return null;
  }
  return line.map(({x,z})=>({x,z,y:height(x,z)}));
}
function path(points) {
  let total=0;
  const cleaned=[];
  for(const p of points) {
    if(!finite(p))return null;
    const prev=cleaned.at(-1);
    const step=prev?dist(prev.p,p):0;
    if(prev&&step<1e-5)continue;
    cleaned.push({p,m:total+=step});
  }
  return {length:total,points:cleaned};
}
function at(path, m) {
  const list=path.points;
  if(list.length===1)return {...list[0].p, yaw:-Math.PI/2};
  let l=1,r=list.length-1;
  while(l<r) {const mid=(l+r)>>1;if(list[mid].m<m)l=mid+1;else r=mid;}
  const a=list[l-1],b=list[l];
  const q=Math.max(0,Math.min(1,(m-a.m)/(b.m-a.m)));
  return {x:a.p.x+(b.p.x-a.p.x)*q,z:a.p.z+(b.p.z-a.p.z)*q,y:(a.p.y??0)+((b.p.y??0)-(a.p.y??0))*q,
    yaw:Math.atan2(b.p.x-a.p.x,b.p.z-a.p.z)};
}

export function makeDogWander(destinations, createRoute) {
  let cached = new Map(), resolved = new Map(), seedBefore=0, worldBefore=null;
  function schedule(seed,day,worldKey) {
    if (!validDogSeed(seed)||!Number.isInteger(day)||day<0)return [];
    if(seed!==seedBefore||worldBefore!==worldKey){seedBefore=seed;worldBefore=worldKey;cached=new Map();resolved=new Map();}
    if(cached.has(day)) return cached.get(day);
    const rotation=[...destinations].map((loc,i)=>({loc,r:rand(seed,i+81)})).sort((a,b)=>a.r-b.r).map(v=>v.loc);
    const list=[];
    for(const [slot,base] of STARTS.entries()) {
      const entropy=day*7+slot*71;
      const start=day*DAY+base+Math.floor(rand(seed,entropy+117)*27);
      const loc=rotation[(day*3+slot)%rotation.length];
      list.push({id:id(day,slot),start,loc,stop:rand(seed,entropy+353),bark:rand(seed,entropy+637)<.70,
        dwell:14+Math.floor(rand(seed,entropy+241)*14),route:undefined});
    }
    cached.set(day,list);if(cached.size>3)cached.delete(cached.keys().next().value);
    return list;
  }
  function load(item){
    if(item.route!==undefined)return item.route;
    const legs=createRoute(item);
    const route={stages:[],total:0,metres:0,dwellMoment:null};
    if(!Array.isArray(legs)||!legs.length)return item.route=null;
    for(const leg of legs){
      const shape=path(leg.points);
      if(!shape?.points.length)return item.route=null;
      const secondsAsMinutes=leg.wait??shape.length*DOG_WANDER_MIN_PER_M;
      if(secondsAsMinutes<.001)continue;
      route.stages.push({loc:leg.loc,area:leg.area??null,shape,begin:route.total,end:route.total+secondsAsMinutes,offset:route.metres,
        pause:!!leg.wait});
      if(leg.wait&&item.bark) route.dwellMoment=route.total+Math.min(4,leg.wait/2);
      route.metres+=shape.length;
      route.total+=secondsAsMinutes;
    }
    if(!route.stages.length)return item.route=null;
    const last=route.stages.at(-1);
    if(item.start+route.total>Math.floor(item.start/DAY)*DAY+1275 || last.loc!=='yard')return item.route=null;
    return item.route=route;
  }
  function observe(seed,t,worldKey,notBefore={}) {
    if(!Number.isFinite(t)||t<0)return null;
    const list=resolveDay(seed,Math.floor(t/DAY),worldKey,notBefore);
    for(const item of list){
      if(t<item.start)break;
      const r=item.route, d=t-item.start;
      if(!r||d>=r.total) continue;
      const stage=r.stages.find(s=>d<s.end);
      if(!stage)return null;
      const ratio=(d-stage.begin)/(stage.end-stage.begin);
      const along=stage.shape.length*ratio;
      return {...at(stage.shape,along),id:item.id,loc:stage.loc,area:stage.area,target:item.loc,walking:!stage.pause,
        distance:stage.offset+along,barkAt:r.dwellMoment===null?null:item.start+r.dwellMoment,
        startedAt:item.start,returnsAt:item.start+r.total};
    }
    return null;
  }
  function resolveDay(seed,day,worldKey,notBefore={}) {
    const all=schedule(seed,day,worldKey);
    const delays=all.map(item=>Number.isFinite(notBefore[item.id])?notBefore[item.id]:0);
    const signature=delays.join('/');
    if (resolved.get(day)?.signature===signature) return resolved.get(day).timeline;
    let available=day*DAY;
    const timeline=all.map((item,index)=>{
      const start=Math.max(item.start,available,delays[index]);
      // 推迟后按真正出门的时刻选起止歇脚点，后面的行程也顺延，不能重叠。
      const r=load(start===item.start?item:{...item,start,route:undefined});
      const entry={...item,start,route:r&&start+r.total<=day*DAY+1275?r:null};
      if(entry.route)available=start+r.total+12;
      return entry;
    });
    resolved.set(day,{signature,timeline});if(resolved.size>3)resolved.delete(resolved.keys().next().value);
    return timeline;
  }
  return {observe, timetable(seed, day, worldKey,notBefore={}) {
    return resolveDay(seed,day,worldKey,notBefore).map(item=>{
      const r=item.route;
      const stages=r?.stages.map(s=>({loc:s.loc,area:s.area,from:item.start+s.begin,to:item.start+s.end,metres:s.shape.length,walking:!s.pause,
        first:s.shape.points[0]?.p,last:s.shape.points.at(-1)?.p}));
      return {id:item.id,start:item.start,loc:item.loc,barkAt:r?.dwellMoment!=null?item.start+r.dwellMoment:null,returnsAt:r?item.start+r.total:null,stages:stages??[]};
    });
  }};
}

export function barkAtListener(sample,before,after,listener) {
  if(!sample||sample.barkAt===null||before>=sample.barkAt||after<sample.barkAt||after-before>.24
    ||listener.hidden||listener.loc!==sample.loc||(sample.area&&listener.area!==sample.area)||listener.indoor)return 0;
  const delta=Math.hypot(listener.x-sample.x,listener.z-sample.z);
  return delta>8?0:.18+.62*(1-delta/8)**2;
}
