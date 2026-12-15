// 院门外三条土路：地表、点选、步行和骑车出口共用这些坐标。单位为米。
const point = ([x,z]) => Object.freeze({x,z});
function road(id,to,label,path,sign) {
  const points=path.map(point), exit=points.at(-1), previous=points.at(-2);
  const dx=previous.x-exit.x,dz=previous.z-exit.z,length=Math.hypot(dx,dz);
  return Object.freeze({id,to,label,half:.58,path:Object.freeze(points),exit,
    entry:point([exit.x+dx/length*.95,exit.z+dz/length*.95]),
    sign:Object.freeze({id:'home-road:'+id,...point(sign),name:label})});
}
export const HOME_ROADS=Object.freeze({
  stream:road('stream','stream','溪边',[[2.625,-5.875],[.125,-6.475],[-3.375,-7.125],[-6.125,-7.125]],[-5.30,-6.12]),
  market:road('market','market','集市',[[2.625,-5.875],[5.125,-6.575],[8.625,-7.125],[11.625,-7.125]],[10.80,-6.12]),
  field:road('field','field','老墙巷',[[2.625,-5.875],[2.625,-6.50],[2.625,-7.125]],[3.82,-7.125]),
});
export function projectHomeRoad(road,x,z) {
  let best=null,walked=0;
  for(let i=1;i<road.path.length;i++){
    const a=road.path[i-1],b=road.path[i],dx=b.x-a.x,dz=b.z-a.z,length=Math.hypot(dx,dz);
    const t=Math.max(0,Math.min(1,((x-a.x)*dx+(z-a.z)*dz)/(length*length)));
    const distance=Math.hypot(x-a.x-dx*t,z-a.z-dz*t);
    if(!best||distance<best.distance)best={distance,meters:walked+length*t};
    walked+=length;
  }
  return {...best,length:walked};
}
export function homeRoadAt(x,z) {
  if(!Number.isFinite(x)||!Number.isFinite(z))return null;
  let best=null;
  for(const road of Object.values(HOME_ROADS)){
    const at=projectHomeRoad(road,x,z);
    if(at.meters<.55||at.distance>road.half+.34)continue;
    if(!best||at.distance<best.distance)best={road,...at};
  }
  return best?.road??null;
}
export const homeRoadExit = p => Object.values(HOME_ROADS).find(road=>Math.hypot(p.x-road.exit.x,p.z-road.exit.z)<.28)??null;
export function homeRoadRect(road,pad=.21) {
  return {x0:road.sign.x-pad,x1:road.sign.x+pad,z0:road.sign.z-pad,z1:road.sign.z+pad};
}
