const sites = {
  pump: [
    { x: .96, z: -2.30, yaw: Math.PI, width:.72, depth:.78 },
    // 统一版的原车位在 (4.125,-2.875)。第二井位移到东边空地，不占停车净空。
    { x: 7.3, z: -2.55, yaw: Math.PI, width:.72, depth:.78 },
  ],
  drying: [
    { x: .72, z: -.55, yaw: Math.PI, width:.78, depth:.50 },
    { x: 5.2, z: -.55, yaw: Math.PI, width:.78, depth:.50 },
  ],
};
const inside = ({x0,z0,x1,z1}, [a,b,c,d]) => x0>=a && z0>=b && x1<=c && z1<=d;
export const householdOverlap = (a,b) => a.x0<b.x1 && a.x1>b.x0 && a.z0<b.z1 && a.z1>b.z0;

function asRect({x,z,width,depth}) {
  return {x0:x-width/2,x1:x+width/2,z0:z-depth/2,z1:z+depth/2};
}

// 旧档里若已经摆了其他家具，给日用物件换到备选位，两个位置都不合适就不摆。
export function ruralHouseholdSites(world, reserved) {
  const veranda=world.house.veranda?.rect;
  if (!veranda) return [];
  const result=[];
  for (const [id,choices] of Object.entries(sites)) {
    const maybe=choices.map(item=>({...item,id,rect:asRect(item)})).find(({rect,x,z})=>
      inside(rect,[world.bounds.x0+.3,world.bounds.z0+.3,world.bounds.x1-.3,world.bounds.z1-.3])
      && (id==='pump' ? rect.z1<veranda[1] && x>veranda[0] && x<veranda[2] : inside(rect,veranda))
      && !reserved.some(other=>householdOverlap(rect,other))
      && !result.some(other=>householdOverlap(rect,other.rect)));
    if (maybe) result.push(maybe);
  }
  return result;
}
