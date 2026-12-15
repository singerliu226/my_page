import { lineOnGrid } from './dogWander.js';
import { DOG_REST, preferredDogRest } from './dogLife.js';
import { routeForDog } from './dogRoutes.js';
import { FIELD_START, FIELD_END, FIELD_YARD_APPROACH, fieldZ, fieldY } from './fieldRoute.js';
import { FIELD_LOOKOUT_X, FIELD_MOUNTAIN_LANDING, RIDGE_YARD_OUT } from './fieldRidge.js';
import { REAR_MOUNTAIN_LANDING } from './yardRidgeApproach.js';
import { mountainGroundY } from './mountainTrail.js';
import { WALK_LINKS, linkPoint, linkY } from './worldWalkLinks.js';
import { BACKROAD_PORTS, BACKROAD_PLACES, backroadY } from './backroadData.js';

export const DOG_VILLAGE_DESTINATIONS = ['field','stream','market','mountain','village','farms','springs','wash'];
const fieldStops = [-3.05, 3.3, 17.5, 31.35, 43.4, 51.7, 60.4, 71.75, 79.3, FIELD_LOOKOUT_X, FIELD_MOUNTAIN_LANDING, FIELD_END-.2];
const stops = {
  stream: [{x:-.875,z:-.625},{x:-.875,z:2.125},{x:.125,z:-3.125}],
  market: [{x:-1.625,z:-.875},{x:-1.125,z:1.375},{x:-.875,z:-2.625}],
  mountain: [{x:-2.375,z:.625},{x:.625,z:-.625},{x:3.625,z:-1.375}],
};
// 采样使用地图本来的路中线和标高；跨场只发生在玩家也能经过的入口。
function sample(a,b,point) {
  const count=Math.max(2,Math.ceil(Math.abs(b-a)/.13));
  return Array.from({length:count+1},(_,i)=>point(a+(b-a)*i/count));
}
const mainPath = to => sample(FIELD_START,to,x=>({x,z:fieldZ(x),y:fieldY(x)}));
const spurPath = link => sample(0,link.length,m=>({...linkPoint(link,m),y:linkY(link,m)}));
const choose = (list,n) => list[Math.min(list.length-1,Math.floor(n*list.length))];
const hubStart = loc => WALK_LINKS[loc]?.entry ?? REAR_MOUNTAIN_LANDING;
const hubHeight = loc => loc==='mountain'?mountainGroundY:()=>0;

export function createDogVillageRoute({loc,stop,dwell,start},{habitat,world,zone,grids,backroads}) {
  if(!habitat) return null;
  const restFor = t => habitat.sites[preferredDogRest(t)] ?? habitat.sites[DOG_REST.veranda] ?? habitat.sites[DOG_REST.bed];
  const from=restFor(start), to=restFor(start+70);
  if(!from || !to) return null;
  const gate=loc==='mountain'?RIDGE_YARD_OUT:FIELD_YARD_APPROACH;
  const yardY=(x,z)=>zone(x,z)==='veranda'?.012:0;
  const leave=lineOnGrid(habitat.grid,from,gate,{exactStart:true,height:yardY});
  const back=lineOnGrid(habitat.grid,gate,to,{height:yardY});
  if(!leave||!back) return null;
  const last=back.at(-1);
  if(Math.hypot(last.x-to.x,last.z-to.z)>.025) {
    const tail=routeForDog(habitat.grid,world,last,to);
    if(!tail) return null;
    back.push(...tail.map(({x,z})=>({x,z,y:yardY(x,z)})));
  }
  const outward=[];
  const add=(name,points,area=null)=>{
    if(!points?.length) return false;
    outward.push({loc:name,points,area});
    return true;
  };
  function alleySpur(link) {
    add('field',[...mainPath(link.fork),...spurPath(link).slice(1)]);
  }
  if(loc==='field') add('field',mainPath(choose(fieldStops,stop)));
  else if(stops[loc]) {
    if(loc!=='mountain') alleySpur(WALK_LINKS[loc]);
    const index=Math.floor(stop*stops[loc].length);
    const road=stops[loc].map((_,i)=>lineOnGrid(grids[loc],hubStart(loc),stops[loc][(index+i)%stops[loc].length],
      {height:hubHeight(loc)})).find(path=>path?.length>2);
    if(!add(loc,road)) return null;
  } else {
    const target=choose({
      village:[['05-06','06'],['07-08','08'],['07-09','09'],['07-09','24'],['07-10','10a']],
      farms:[['12-17','17'],['13-14','14'],['13-14','15'],['13-14','16']],
      springs:[['26-18','18'],['26-19','19'],['27-18','18']],
      wash:[['21-20','20']],
    }[loc],stop);
    const [key,id]=target, port=BACKROAD_PORTS[key], local=backroads[port.region].grid;
    if(port.source.location==='field') alleySpur(WALK_LINKS[key]);
    else {
      const hub=port.source.location;
      alleySpur(WALK_LINKS[hub]);
      if(!add(hub,lineOnGrid(grids[hub],hubStart(hub),port.source.exit,{height:hubHeight(hub)})))return null;
    }
    const [x,z]=BACKROAD_PLACES[id].xy;
    // 返程也走同一处门口。长支路沿网格会经过中间的地点和岔口。
    if(!add('backroads',lineOnGrid(local,port.inside,{x,z},{height:(a,b)=>backroadY(port.region,a,b)}),port.region))return null;
  }
  const dest=outward.at(-1);
  return [{loc:'yard',points:leave},...outward,{loc:dest.loc,area:dest.area,points:[dest.points.at(-1)],wait:dwell},
    ...outward.slice().reverse().map(leg=>({...leg,points:leg.points.slice().reverse()})),
    {loc:'yard',points:back}];
}
