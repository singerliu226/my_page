import { fieldY, fieldFrame, fieldZ } from './fieldRoute.js';
import { BACKROAD_PLACES, BACKROAD_PORTS, GARDEN_LANE } from './backroadData.js';
import { pathSign } from './backroadScenery.js';
import { countryGround } from './countryGround.js';
import { addEastBankTrail, terrainArtEnabled } from './terrainArt.js';

// 两条巷口支路各有独立的实体接缝。第一点与原巷土路重合。
function link(id,title,fork,turns,entry,exit,extra={}) {
  const points=[[fork,fieldZ(fork)],...turns];
  let meters=0;
  const stations=points.map(([x,z],i)=>{
    if(i)meters+=Math.hypot(x-points[i-1][0],z-points[i-1][1]);
    return {x,z,meters};
  });
  return Object.freeze({id,title,fork,stations,length:meters,entry,exit,to:id,...extra});
}
export const WALK_LINKS=Object.freeze({
  market:link('market','樟树晒场',-3.05,[[-3.08,1.25],[-3.10,3.85],[-2.62,4.92],[-1.79,6.44]],
    {x:-5.375,z:-3.375},{x:-5.875,z:-3.625},{edge:['05','07']}),
  stream:link('stream','溪边钓位',-.87,[[-.82,-1.46],[-.83,-3.42],[-.68,-5.30],[-.76,-6.95]],
    {x:-5.375,z:-4.375},{x:-5.875,z:-4.875},{edge:['05','21']}),
  garden:link('garden',GARDEN_LANE.title,GARDEN_LANE.fork,GARDEN_LANE.via,GARDEN_LANE.entry,GARDEN_LANE.exit,
    {edge:GARDEN_LANE.edge,to:'yard',added:true}),
  ...Object.fromEntries(Object.values(BACKROAD_PORTS).filter(p=>p.source.location==='field').map(p=>[
    p.id,link(p.id,BACKROAD_PLACES[p.to].name,p.source.fork,p.source.via,p.inside,p.gate,
      {edge:p.edge,to:'backroads',added:true}),
  ])),
});
const clamp=(t,a,b)=>Math.max(a,Math.min(b,t));
export const fieldLinksAt = x => Object.values(WALK_LINKS).filter(l=>fieldFrame(l.fork)===fieldFrame(x) && (!['26','27'].includes(l.edge[0]) || Math.abs(l.fork-x)<(l.edge[0]==='26'?2.45:3.1)));
export const linkY = (link,meters) => link.added ? fieldY(link.fork)+.012*clamp(meters,0,link.length) : 0;
const dressPaddyTogether=l=>['12','13'].includes(l.edge[0]);
export const paddySpurs=()=>Object.values(WALK_LINKS).filter(dressPaddyTogether).map(l=>({
  half:.67,points:l.stations.map(({x,z,meters})=>({x,z,y:linkY(l,meters)})),
}));
const spurBounds=Object.values(WALK_LINKS).filter(l=>l.added).map(l=>({
  l,x0:Math.min(...l.stations.map(s=>s.x))-1.25,x1:Math.max(...l.stations.map(s=>s.x))+1.25,
  z0:Math.min(...l.stations.map(s=>s.z))-1.25,z1:Math.max(...l.stations.map(s=>s.z))+1.25,
}));
export const onFieldSpur = (x,z,r=.79) => spurBounds.some(({l,x0,x1,z0,z1})=>
  x>=x0&&x<=x1&&z>=z0&&z<=z1&&projectLink(l,x,z).distance<r);
export function linkPoint(link,meters){
  const d=clamp(meters,0,link.length);
  if(d===link.length){const {x,z}=link.stations.at(-1);return {x,z};}
  const i=link.stations.findIndex((p,j)=>j>0&&p.meters>=d);
  const a=link.stations[Math.max(0,i-1)],b=link.stations[i<1?1:i];
  const t=clamp((d-a.meters)/(b.meters-a.meters),0,1);
  return {x:a.x+(b.x-a.x)*t,z:a.z+(b.z-a.z)*t};
}
export function projectLink(link,x,z){
  let best=null;
  for(let i=1;i<link.stations.length;i++){
    const a=link.stations[i-1],b=link.stations[i];
    const dx=b.x-a.x,dz=b.z-a.z, span=b.meters-a.meters;
    const t=clamp(((x-a.x)*dx+(z-a.z)*dz)/(span*span),0,1);
    const distance=Math.hypot(x-a.x-dx*t,z-a.z-dz*t);
    if(!best||distance<best.distance)best={distance,meters:a.meters+span*t};
  }
  return best;
}
export function restoreWalkLink(raw){
  const link=Object.hasOwn(WALK_LINKS,raw?.id)?WALK_LINKS[raw.id]:null;
  return link&&Number.isFinite(raw?.meters)?{id:link.id,meters:clamp(raw.meters,0,link.length)}:null;
}
export function makeWorldWalkLinks(T,kit){
  const booths=new T.Group(), pickables=[];
  const {painter,batch,stone}=kit;
  const target=new T.Vector3(), rayHits=new T.Vector3();
  const ground=new T.Plane(new T.Vector3(0,1,0),0), ramps=new Map();
  const pathMat=countryGround(T).surface('road',{vertexColors:true,feather:true});
  const hitOnly=new T.MeshBasicMaterial({visible:false,side:T.DoubleSide});
  const alleySoil=new T.MeshStandardMaterial({color:'#b6a57d',roughness:.98,side:T.DoubleSide,vertexColors:true,
    transparent:true,depthWrite:false});
  function ramp(link) {
    const positions=[],color=[],tri=[],tint=new T.Color();
    const feather=terrainArtEnabled&&['05-06','garden'].includes(link.id);
    const steps=Math.ceil(link.length/.19);
    for(let i=0;i<=steps;i++){
      const d=link.length*i/steps, a=linkPoint(link,d-.10), b=linkPoint(link,d+.10), p=linkPoint(link,d);
      const dx=b.x-a.x,dz=b.z-a.z,len=Math.hypot(dx,dz);
      for(const side of [-1,-.76,.76,1]){
        positions.push(p.x+side*.67*dz/len,linkY(link,d)+(Math.abs(side)===1?-.031:.013),p.z-side*.67*dx/len);
        tint.set(Math.abs(side)===1?'#ad9a72':feather?'#f4ebd3':'#fff5d6').multiplyScalar(.94+.06*Math.sin(i*2.3+side));
        color.push(tint.r,tint.g,tint.b,Math.abs(side)===1?(feather?0:.09):1);
      }
      if(i)for(let j=0;j<3;j++){const u=(i-1)*4+j;tri.push(u,u+4,u+1,u+1,u+4,u+5);}
    }
    const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(positions,3));
    geo.setAttribute('color',new T.Float32BufferAttribute(color,4));geo.setIndex(tri);geo.computeVertexNormals();
    const road=new T.Mesh(geo,dressPaddyTogether(link)?hitOnly:feather?alleySoil:pathMat);road.receiveShadow=true;road.name='新支路的干地';
    booths.add(road);ramps.set(link.id,road);
    for(const [meters,close] of [[1.52,false],[link.length-.2,true]]){
      const a=linkPoint(link,meters-.18),b=linkPoint(link,meters+.18),p=linkPoint(link,meters);
      const dx=b.x-a.x,dz=b.z-a.z,d=Math.hypot(dx,dz);
      // 两条相邻支路的牌尽量放在分叉的外侧。
      const side=['13-14','26-19','05-06'].includes(link.id)?-1:1;
      const id='walk-'+link.id;
      const obj=pathSign(T,kit,booths,{id,title:link.title,x:p.x+side*dz/d*.80,z:p.z-side*dx/d*.80,y:linkY(link,meters),yaw:.48,seam:close,scale:dressPaddyTogether(link)?.78:1});
      pickables.push({id,obj,link:link.id});
    }
  }
  function sign(group,id,label,x,z,turned=false){
    const pole=new T.Mesh(new T.BoxGeometry(.10,.97,.10),new T.MeshStandardMaterial({color:'#665440'}));
    pole.position.set(x,.49,z);
    const raw=document.createElement('canvas');raw.width=288;raw.height=88;
    const c=raw.getContext('2d');
    c.fillStyle='#ecdab5';c.fillRect(0,0,288,88);
    c.strokeStyle='#81684d';c.lineWidth=5;c.strokeRect(4,4,280,80);
    c.fillStyle='#3e3527';c.font='bold 36px "PingFang SC", sans-serif';
    c.textBaseline='middle';c.textAlign='center';c.fillText(label,144,44);
    const map=new T.CanvasTexture(raw);map.colorSpace=T.SRGBColorSpace;
    const signMat=new T.MeshStandardMaterial({map,emissive:'#a18859',emissiveIntensity:.18,side:T.DoubleSide});
    const p=new T.Mesh(new T.BoxGeometry(.88,.268,.07),signMat);
    p.position.set(x,.89,z);p.rotation.y=turned?.8:-.28;
    p.userData.pickId=id;
    group.add(pole,p);
    return p;
  }
  for(const link of Object.values(WALK_LINKS)){
    if(link.added){ramp(link);continue;}
    if(terrainArtEnabled&&link.id==='stream')addEastBankTrail(kit,booths,link,linkPoint);
    else {
      const color=link.id==='market'?'#ad976c':'#b5a57a';
      const walk=painter(booths,'dry-connector-'+link.id);
      walk.trail(link.stations.map(s=>[s.x,s.z]),link.id==='market'?.50:.54,color,.014,1,48);
      walk.finish();
      const stakes=[];
      for(const s of link.stations.slice(2))for(const side of [-1,1]){
        stakes.push([s.x+side*.62,.073,s.z,.15,.16,.30,0,'#777564']);
      }
      batch(booths,'edge-stones-'+link.id,stone,stakes);
    }
    const fork=linkPoint(link,1.16);
    const signX=link.id==='market'?fork.x+.55:fork.x-.56;
    pickables.push({id:'walk-'+link.id,link:link.id,obj:sign(booths,'walk-'+link.id,link.title,signX,fork.z-.08)});
    const end=link.stations.at(-1);
    pickables.push({id:'walk-'+link.id,link:link.id,obj:sign(booths,'walk-'+link.id,'往'+(link.id==='market'?'晒场':'溪边'),end.x+.64,end.z-.56)});
  }
  function destination(group,link){
    const p=painter(group,'alley-return-footpath');
    p.trail([[link.exit.x-.38,link.exit.z-.27],[link.exit.x,link.exit.z],[link.entry.x,link.entry.z],[-3.8,link.id==='stream'?-3.28:-2.67]],.52,'#b09e77',.022,.88,28);
    p.finish();
    return sign(group,'walk-alley','老墙巷',link.exit.x+.05,link.exit.z+.76,true);
  }
  return {group:booths,pickables,destination,hit(raycaster,id,x){
    const flat=raycaster.ray.intersectPlane(ground,rayHits);
    let best=null;
    const options=id?[WALK_LINKS[id]]:fieldLinksAt(x);
    for(const link of options){
      const hit=link.added?raycaster.intersectObject(ramps.get(link.id),false)[0]:null;
      if(link.added&&!hit || !link.added&&!flat)continue;
      const point=hit?.point??rayHits;
      const p=projectLink(link,point.x,point.z);
      if(p.meters>(id?-.001:.24)&&p.distance<.61&&(!best||p.distance<best.distance)){
        target.copy(point);
        best={...p,id:link.id,point:target.clone()};
      }
    }
    return best;
  }};
}
