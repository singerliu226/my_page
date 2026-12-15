import { Grid, CELL } from './world.js';
import { FIELD_START, FIELD_END, fieldZ, fieldY, fieldHalfWidth } from './fieldRoute.js';
import { RIDGE_BASE } from './fieldRidge.js';
import { WALK_LINKS, projectLink, linkY } from './worldWalkLinks.js';
import { buildBikeGrid } from './villageBikeLife.js';

// 林口的平地作为山脚，坡上仍步行。主路、干支路共用已绘制的几何。
export const BIKE_FIELD_END = RIDGE_BASE - .40;
const clamp = (n,a,b) => Math.max(a,Math.min(b,n));
const links = Object.values(WALK_LINKS);

export function fieldBikeSurface(p) {
  let branch;
  for (const link of links) {
    const at=projectLink(link,p.x,p.z);
    if(at.meters>.25 && at.distance<.58 && (!branch || at.distance<branch.distance))
      branch={...at,link};
  }
  return branch ? { y:linkY(branch.link,branch.meters),walkLink:{id:branch.link.id,meters:branch.meters} }
    : { y:fieldY(clamp(p.x,FIELD_START,FIELD_END)),walkLink:null };
}

export function buildFieldWalkGrid() {
  const points=links.flatMap(l=>l.stations);
  for(let x=FIELD_START;x<FIELD_END;x+=.5)points.push({x,z:fieldZ(x)});
  const bounds={
    x0:Math.floor((Math.min(FIELD_START,...points.map(p=>p.x))-2)/CELL)*CELL,
    x1:Math.ceil((Math.max(FIELD_END,...points.map(p=>p.x))+2)/CELL)*CELL,
    z0:Math.floor((Math.min(...points.map(p=>p.z))-2)/CELL)*CELL,
    z1:Math.ceil((Math.max(...points.map(p=>p.z))+2)/CELL)*CELL,
  };
  const grid=new Grid(bounds);
  for(let j=0;j<grid.h;j++)for(let i=0;i<grid.w;i++){
    const p=grid.center(i,j), x=clamp(p.x,FIELD_START,FIELD_END);
    const main=Math.hypot(p.x-x,p.z-fieldZ(x))<fieldHalfWidth(x)-.10;
    const spur=links.some(l=>{
      const at=projectLink(l,p.x,p.z), half=l.added?.67:l.id==='market'?.50:.54;
      const end=l.stations.at(-1);
      return at.distance<half-.06 || Math.hypot(p.x-end.x,p.z-end.z)<.76;
    });
    grid.block[j*grid.w+i]=main||spur?0:1;
  }
  return grid;
}

export function buildFieldBikeGrid(walk) {
  const grid=buildBikeGrid(walk,null,{clearance:.12});
  for(let j=0;j<grid.h;j++)for(let i=0;i<grid.w;i++){
    if(grid.center(i,j).x>BIKE_FIELD_END)grid.block[j*grid.w+i]=1;
  }
  return grid;
}
