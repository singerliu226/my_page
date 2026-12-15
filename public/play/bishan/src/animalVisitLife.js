// 动物来访独立于家养动物。时间单位：游戏分钟；没有库存、奖励或宠物引用。
export const VISITOR_ID = 'wild-rabbit-visitor';
export const RABBIT_ROUTE = Object.freeze({
  entry: Object.freeze({ x: 8, z: -20 }), stop: Object.freeze({ x: 7.2, z: -6.1 }),
});
export const HOP_SECONDS = .62;
export const HOP_METERS = .62;
export const WATCH_SECONDS = 28;
export const RESPONSE_SECONDS = 1.4;
export const VISIT_WINDOW_MINUTES = 60;
export const visitorDaylight = now => {const t=now%1440;return t>=540&&t<17*60;};
export function visitWindowOpen(event,now) {
  return !!event && now>=event.at && now<event.at+VISIT_WINDOW_MINUTES
    && Math.floor(now/1440)===event.day && visitorDaylight(now);
}
const mix = (a,b,t) => a+(b-a)*t;
const clamp = t => Math.max(0,Math.min(1,t));
const smooth = t => { const n=clamp(t);return n*n*(3-2*n); };

export function seededUnit(seed, day, salt=0) {
  let n=(seed ^ Math.imul(day+1,0x9e3779b1) ^ salt)>>>0;
  n=Math.imul(n^(n>>>16),0x7feb352d);n=Math.imul(n^(n>>>15),0x846ca68b);
  return ((n^(n>>>16))>>>0)/4294967296;
}
export function nextVisit(seed, after, lastDay=-1) {
  const first=Math.max(Math.floor(after/1440),lastDay+1);
  for(let day=first;day<first+30;day++) {
    if(seededUnit(seed,day,17)>.52)continue;
    const at=day*1440+540+Math.floor(seededUnit(seed,day,91)*360);
    if(at>after)return { at,day,id:`rabbit:${seed}:${day}` };
  }
  const day=first+30;return {at:day*1440+600,day,id:`rabbit:${seed}:${day}`};
}
export function newAnimalVisits(now=420, seed=2413) {
  const value=Number.isFinite(+seed)?(+seed>>>0):2413;
  return {version:1,seed:value,lastDay:-1,lastVisitId:null,next:nextVisit(value,now),pending:null};
}
export function restoreAnimalVisits(saved,now,seed=2413) {
  if(saved?.version!==1 || !Number.isInteger(saved.seed) || !Number.isInteger(saved.lastDay))return newAnimalVisits(now,seed);
  const state={version:1,seed:saved.seed>>>0,lastDay:Math.max(-1,saved.lastDay),
    lastVisitId:typeof saved.lastVisitId==='string'?saved.lastVisitId:null,next:null,pending:null};
  // 刷新只恢复计划。已消费的来访不重新入场，包括保存时正在入场或回应的情况。
  const n=saved.next;
  state.next=n&&Number.isFinite(n.at)&&Number.isInteger(n.day)&&n.day>state.lastDay
    && (n.at>now || visitWindowOpen(n,now))
    &&n.id===`rabbit:${state.seed}:${n.day}` ? {...n}:nextVisit(state.seed,now,state.lastDay);
  return state;
}
export function claimDueVisit(state,now) {
  if(!state.next || now<state.next.at)return null;
  const event={...state.next};state.lastDay=event.day;state.lastVisitId=event.id;
  state.next=nextVisit(state.seed,Math.max(now,event.at),event.day);
  state.pending={id:event.id,day:event.day,at:event.at};
  return event;
}

// 蹬地前和落地后水平位置固定；只在腾空段向前走，不用根节点匀速滑移代替跳步。
export function hopAt(seconds,from,to,{turn=false,reduceMotion=false}={}) {
  const dx=to.x-from.x,dz=to.z-from.z,length=Math.hypot(dx,dz);
  const hops=turn?1:Math.max(1,Math.ceil(length/HOP_METERS));
  const duration=hops*HOP_SECONDS,t=clamp(seconds/duration),cycle=t*hops;
  const index=Math.min(hops-1,Math.floor(cycle));
  const phase=t===1?1:cycle-index;
  const flight=clamp((phase-.18)/.62),fraction=smooth(flight);
  const progress=(index+fraction)/hops;
  const airborne=phase>.18&&phase<.80;
  return { x:mix(from.x,to.x,progress),z:mix(from.z,to.z,progress),
    lift:airborne?Math.sin(Math.PI*flight)*(reduceMotion?.085:.18):0,
    phase,flight,airborne,turnProgress:turn?fraction:0,duration,done:t===1 };
}
export function routeIsSafe(route,{bounds,walkable,blocked,animals=[]}) {
  const a=route.entry,b=route.stop,n=Math.ceil(Math.hypot(b.x-a.x,b.z-a.z)/.10);
  for(let i=0;i<=n;i++) {
    const t=i/n,x=mix(a.x,b.x,t),z=mix(a.z,b.z,t);
    if(![x,z].every(Number.isFinite)||blocked(x,z,.38))return false;
    // 地图外仅允许这条已明确划定的北侧野地，不借用院口或玩家导航吸附。
    for(const [ox,oz] of [[0,0],[.3,0],[-.3,0],[0,.3],[0,-.3]]) {
      const px=x+ox,pz=z+oz;
      if(pz<bounds.z0){if(px<6.6||px>8.7||pz< -20.5)return false;}
      else if(!walkable(px,pz))return false;
    }
    if(x<4.5&&z> -8)return false;
    if(animals.some(p=>Math.hypot(x-p.x,z-p.z)<1.2))return false;
  }
  return true;
}
