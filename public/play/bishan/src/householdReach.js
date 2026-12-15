// 家什动作不进存档。接触距离沿用一期，站位要在同一间屋、手边不能隔着另一件家具。
export function householdPosition(item) {
  const {x,z}=item.position?.() ?? item.group.position;
  return {x,z,loc:'yard'};
}

export function householdReach(item,{grid,zoneOf,cellSize,radius},x,z) {
  if(!item || !grid?.walkable(...grid.cellOf(x,z))) return false;
  const at=householdPosition(item), zone=zoneOf(x,z);
  if(zone!==item.room) return false;
  const d=Math.hypot(at.x-x,at.z-z);
  const max=item.curtain?1.46:radius;
  if(d>max) return false;
  for(let k=cellSize/3;k<d-(item.curtain ? .84 : cellSize*.95);k+=cellSize/3) {
    const a=x+(at.x-x)*k/d,b=z+(at.z-z)*k/d,r=item.bounds;
    if(r && a>=r.x0-.13 && a<=r.x1+.13 && b>=r.z0-.13 && b<=r.z1+.13) break;
    if(!grid.walkable(...grid.cellOf(a,b))) return false;
  }
  return true;
}

const stoolNames = {stool_a:'饭桌旁的矮凳',stool_b:'靠门的矮凳',stool_c:'靠里墙的矮凳',vstool:'檐下矮凳'};
export const householdName = furniture => stoolNames[furniture.id] ?? furniture.name;
