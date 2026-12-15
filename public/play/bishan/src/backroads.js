import { Grid } from './world.js';
import { GALLERY_OBSTACLES } from './galleryView.js';
import { BACKROAD_PLACES, BACKROAD_PORTS, BACKROAD_REGIONS, roadsIn } from './backroadData.js';
export const distance = (a,b) => Math.hypot(a.x-b.x,a.z-b.z);

function prepare(path) {
  let length=0;
  const segments=[];
  for(let i=1;i<path.length;i++){
    const [x,z]=path[i-1], [b,c]=path[i], dx=b-x, dz=c-z, span=Math.hypot(dx,dz);
    segments.push({x,z,dx,dz,span,at:length});
    length+=span;
  }
  return {length,segments};
}
export function nearestRoad(x,z,line) {
  let best;
  for(const {x:a,z:b,dx,dz,span,at} of line.segments){
    const t=Math.max(0,Math.min(1,((x-a)*dx+(z-b)*dz)/(span*span)));
    const d=Math.hypot(x-a-t*dx,z-b-t*dz);
    if(!best||d<best.d) best={d,progress:(at+t*span)/line.length};
  }
  return best;
}

export function createBackroadNetwork() {
  const regions = Object.fromEntries(Object.entries(BACKROAD_REGIONS).map(([id,{bounds}])=>{
    const grid=new Grid(bounds);
    const lines=roadsIn(id).map(r=>({...r,...prepare(r.path)}));
    const places=Object.entries(BACKROAD_PLACES).filter(([,p])=>p.region===id)
      .map(([key,p])=>({...p,id:key,x:p.xy[0],z:p.xy[1]}));
    const ports=Object.values(BACKROAD_PORTS).filter(p=>p.region===id);
    for(let j=0;j<grid.h;j++)for(let i=0;i<grid.w;i++){
      const {x,z}=grid.center(i,j);
      const dry=places.some(p=>Math.hypot(x-p.x,z-p.z)<(p.id==='06'?1.12:.83))
        || lines.some(r=>nearestRoad(x,z,r).d<r.half-.18);
      grid.block[j*grid.w+i]=dry?0:1;
    }
    // 低木案在两道铺门外的走线之间，不允许从桌腿下穿过去。
    if(id==='village')grid.blockRect({x0:7.61,z0:.66,x1:9.31,z1:1.36});
    if(id==='village')for(const obstacle of GALLERY_OBSTACLES)grid.blockRect(obstacle);
    return [id,{id,grid,lines,places,ports}];
  }));
  function position(region,p) {
    const info=regions[region];
    if(!info)return null;
    let near=info.places[0];
    for(const other of info.places)if(distance(other,p)<distance(near,p)) near=other;
    if(distance(near,p)<.88) return {spot:near.id,label:near.name};
    let active,best;
    for(const line of info.lines){
      const hit=nearestRoad(p.x,p.z,line);
      if(!best||hit.d<best.d){best=hit;active=line;}
    }
    const [from,to]=active.edge;
    const part=best.progress*(active.port?.52:1);
    return {spot:active.port||part<.5?from:to,trail:active.edge,progress:part,
      label:BACKROAD_PLACES[part<.5||active.port?from:to].name+'一带'};
  }
  function restore(region,player) {
    const info=Object.hasOwn(regions,region)?regions[region]:null;
    if(!info)return null;
    const {grid,places}=info;
    if(Number.isFinite(player?.x)&&Number.isFinite(player?.z)){
      const cell=grid.cellOf(player.x,player.z);
      if(grid.walkable(...cell))return {x:player.x,z:player.z};
      const safe=grid.nearestWalkable(...cell,5);
      if(safe)return grid.center(...safe);
    }
    return {x:places[0].x,z:places[0].z};
  }
  function options(region,p) {
    const {spot,trail}=position(region,p);
    const near=new Set(trail?.filter(id=>BACKROAD_PLACES[id]?.region===region)||[spot]);
    const choices=[];
    const addPlace=id=>{
      if (choices.some(choice=>choice.id===id)) return;
      const place=BACKROAD_PLACES[id];
      if (!place || place.region!==region) return;
      const [x,z]=place.xy;
      if (distance(p,{x,z})>.88) choices.push({id,label:'去'+place.name});
    };
    // 刚跨过接缝时离牌上写的地方还有一段，继续显示通往它的按钮。
    if (trail) for (const id of near) addPlace(id);
    for (const line of regions[region].lines) {
      const [a,b]=line.edge;
      if (line.port) {
        if(near.has(a)) choices.push({port:line.port,label:'往'+BACKROAD_PORTS[line.port].label});
      } else {
        if(near.has(a)&&a!==b) addPlace(b);
        if(near.has(b)&&a!==b) addPlace(a);
      }
    }
    return choices;
  }
  return {regions,position,restore,options};
}
