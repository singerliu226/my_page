import { Grid } from './world.js';
import { RURAL } from './ruralOutdoor.js';
import { RIDGE_BENCH_GATE, RIDGE_MOUNTAIN_EXIT } from './fieldRidge.js';

// 路面、点击投射、脚底和摆件共用同一套采样高度；可走范围沿用第一版。
export const MOUNTAIN = Object.freeze({
  bounds: Object.freeze({x0:-7,z0:-5,x1:7,z1:5}),
  points: Object.freeze([[-5.2,2.8],[-4.6,2.15],[-3.4,1.85],[-2.5,.55],[-.7,.35],[.65,-.75],[2.25,-.65],[3.75,-1.55]].map(Object.freeze)),
  halfWidth: .70,
  spawn: Object.freeze({x:-4.625,z:2.125}),
  rest: Object.freeze({id:'mountain-rest',x:3.75,z:-1.55,reach:.72}),
  home: Object.freeze({id:'mountain-home',x:-5.30,z:3.0,reach:.95}),
  bench: Object.freeze({x:4.25,z:-1.05,w:1.10,d:.40}),
  frame: Object.freeze({viewH:7.6,target:[-.1,.35],targetY:.42,label:'山路'}),
});
const points = [
  [-6.16,3.02], [RIDGE_MOUNTAIN_EXIT.x,RIDGE_MOUNTAIN_EXIT.z], [-5.55,2.69], ...MOUNTAIN.points,
  [4.29,-2.10], [RIDGE_BENCH_GATE.x,RIDGE_BENCH_GATE.z],[5.43,-2.78],
];

function segmentDistance(x,z,a,b) {
  const dx=b[0]-a[0],dz=b[1]-a[1];
  const t=Math.max(0,Math.min(1,((x-a[0])*dx+(z-a[1])*dz)/(dx*dx+dz*dz)));
  return Math.hypot(x-a[0]-t*dx,z-a[1]-t*dz);
}
export function distanceToMountainRoad(x,z) {
  return Math.min(...points.slice(1).map((p,i)=>segmentDistance(x,z,points[i],p)));
}
export const MOUNTAIN_SURFACE_STEP = .5;
export function mountainRoadHeight(x) {
  const t=Math.max(0,Math.min(1,(x+4.4)/7.6));
  return .90*t*t*(3-2*t);
}
function terrainHeight(x,z) {
  const d=Math.min(distanceToMountainRoad(x,z),Math.hypot(x-MOUNTAIN.rest.x,z-MOUNTAIN.rest.z)*.75);
  const blend=Math.max(0,Math.min(1,(d-.83)/1.65));
  return mountainRoadHeight(x)+Math.max(-.55,Math.min(2.25,(z+.2)*.35+.16*Math.sin(x*.53))) * blend*blend*(3-2*blend);
}
// 与实际编码地形的三角形完全相同，避免角色在网格面上悬空或穿地。
export function mountainGroundY(x,z) {
  const step=MOUNTAIN_SURFACE_STEP,ax=Math.floor(x/step)*step,az=Math.floor(z/step)*step;
  const u=(x-ax)/step,v=(z-az)/step;
  const a=terrainHeight(ax,az),b=terrainHeight(ax+step,az),c=terrainHeight(ax,az+step);
  if(u+v<=1)return a+(b-a)*u+(c-a)*v;
  const d=terrainHeight(ax+step,az+step);
  return d+(c-d)*(1-u)+(b-d)*(1-v);
}
export function mountainGroundNormal(x,z) {
  const e=.035;
  const dx=(mountainGroundY(x+e,z)-mountainGroundY(x-e,z))/(2*e);
  const dz=(mountainGroundY(x,z+e)-mountainGroundY(x,z-e))/(2*e);
  const length=Math.hypot(dx,1,dz);
  return {x:-dx/length,y:1/length,z:-dz/length};
}
export function mountainGroundHit(origin,direction) {
  if(direction.y>=-1e-5)return null;
  let near=Math.max(0,(3.3-origin.y)/direction.y),far=( -.7-origin.y)/direction.y;
  if(far<near)return null;
  for(let i=0;i<28;i++){
    const t=(near+far)/2,x=origin.x+direction.x*t,z=origin.z+direction.z*t;
    if(origin.y+direction.y*t>mountainGroundY(x,z))near=t;else far=t;
  }
  const t=(near+far)/2,x=origin.x+direction.x*t,z=origin.z+direction.z*t;
  return {x,y:mountainGroundY(x,z),z};
}
export function buildMountainGrid() {
  const grid=new Grid(MOUNTAIN.bounds);
  for(let j=0;j<grid.h;j++)for(let i=0;i<grid.w;i++){
    const {x,z}=grid.center(i,j);
    const allowed=distanceToMountainRoad(x,z)<=MOUNTAIN.halfWidth
      || Math.hypot(x-MOUNTAIN.rest.x,z-MOUNTAIN.rest.z)<=.93;
    grid.block[j*grid.w+i]=Number(!allowed);
  }
  const b=MOUNTAIN.bench,s=MOUNTAIN.home;
  grid.blockRect({x0:b.x-b.w/2-.06,z0:b.z-b.d/2-.06,x1:b.x+b.w/2+.06,z1:b.z+b.d/2+.06});
  grid.blockRect({x0:s.x-.17,z0:s.z-.17,x1:s.x+.17,z1:s.z+.17});
  return grid;
}

export function makeMountainTrail(kit) {
  const {THREE,box,stone,leaf,batch,painter,grass,tree,foliage}=kit;
  const group=new THREE.Group();group.name='mountain-trail';
  const positions=[],colors=[],color=new THREE.Color();
  function vertex(x,z) {
    const y=mountainGroundY(x,z);positions.push(x,y,z);
    const ridge=z>2.3+.25*Math.sin(x*.7);
    color.set(ridge?'#939573':'#89966e').multiplyScalar(1+.025*Math.sin(x*.9+z*.5));
    colors.push(color.r,color.g,color.b);
  }
  const step=MOUNTAIN_SURFACE_STEP;
  for(let z=-26;z<26;z+=step)for(let x=-26;x<26;x+=step){
    [[x,z],[x,z+step],[x+step,z],[x+step,z],[x,z+step],[x+step,z+step]].forEach(p=>vertex(...p));
  }
  const geometry=new THREE.BufferGeometry();
  geometry.setAttribute('position',new THREE.Float32BufferAttribute(positions,3));
  geometry.setAttribute('color',new THREE.Float32BufferAttribute(colors,3));geometry.computeVertexNormals();
  const ground=new THREE.Mesh(geometry,new THREE.MeshStandardMaterial({vertexColors:true,roughness:1}));
  ground.name='mountain-cut-earth-slope';ground.receiveShadow=true;ground.raycast=()=>{};group.add(ground);
  const earth=painter(group,'mountain-worn-road-and-rest-pocket');
  earth.trail(points,.91,RURAL.earth,.007,.98,72);
  earth.trail(points,.50,RURAL.worn,.008,.46,57);
  earth.patch(MOUNTAIN.rest.x,MOUNTAIN.rest.z,.98,.80,RURAL.earth,.97,.009,.25);
  earth.patch(3.8,-1.55,.73,.58,'#65745a',.15,.011,.25);
  // 树影落在路面；低画质关闭阴影贴图时仍能读出歇脚处在树下。
  for(let i=0;i<9;i++)earth.patch(3.6+.6*Math.sin(i*2.3),-1.25+.5*Math.cos(i*2.3),.22,.14,'#53664d',.15,.012+i*.00002,i);
  const roadPaint=earth.finish(),paintPositions=roadPaint.geometry.getAttribute('position');
  for(let i=0;i<paintPositions.count;i++)paintPositions.setY(i,paintPositions.getY(i)+mountainGroundY(paintPositions.getX(i),paintPositions.getZ(i)));
  paintPositions.needsUpdate=true;roadPaint.geometry.computeVertexNormals();
  const stones=[],grassRows=[],fieldEdges=[],fieldStones=[];
  for(let k=1;k<MOUNTAIN.points.length;k++){
    const a=MOUNTAIN.points[k-1],b=MOUNTAIN.points[k],dx=b[0]-a[0],dz=b[1]-a[1],len=Math.hypot(dx,dz);
    const nx=-dz/len,nz=dx/len;
    for(let j=0;j<Math.ceil(len/.43);j++){
      const t=(j+.35)/Math.ceil(len/.43),x=a[0]+dx*t+nx*1.05,z=a[1]+dz*t+nz*1.05;
      const y=mountainGroundY(x,z);
      stones.push([x,y+.10,z,.25,.13,.21,j*.16,k%2?'#969b8b':'#a5a692']);
      if((j+k)%3!==0)stones.push([x+.018,y+.27,z+.025,.23,.09,.20,-j*.07,'#9ca08d']);
      if(j%3===0)grass(grassRows,x+nx*.38,z+nz*.38,.16+(k%3)*.025,3);
    }
  }
  // 旧田埂跟地势走，有缺口和露石，不围出公园式边框。
  for(const [x,z] of [[-4.2,3.8],[-3.6,3.7],[-2.9,3.6],[-1.6,3.7],[-.9,3.85],[.6,3.9],[1.3,3.9],[2.2,3.7],[3.0,3.6],[3.7,3.45]]){
    const y=mountainGroundY(x,z);
    fieldEdges.push([x,y+.035,z,.40,.07,.17,.08*Math.sin(x), x<0?'#9a9171':'#a19a79']);
    if(x<-.5||x>2.8)fieldStones.push([x,y+.06,z-.15,.11,.065,.085,x,'#999e8a']);
  }
  batch(group,'mountain-retaining-stones',stone,stones,{shadows:true});
  batch(group,'old-field-ridge',stone,fieldEdges);batch(group,'field-ridge-exposed-stone',stone,fieldStones);
  const jointStones=[];
  for(const [x,z,side] of [[4.56,-2.90,1],[4.9,-3.10,.85],[5.24,-3.27,1.10],[-5.82,3.48,.82],[-6.1,2.22,1]]) {
    jointStones.push([x,mountainGroundY(x,z)+.11*side,z,.23*side,.15*side,.19*side,-.22,'#8d9787']);
  }
  batch(group,'坡口青石',stone,jointStones);
  for(const [x,z] of [[-3.8,.1],[-1.7,1.5],[.1,.9],[2.4,.5],[4.7,-2.4]])grass(grassRows,x,z,.16,3);
  grassRows.forEach(p=>p[1]+=mountainGroundY(p[0],p[2]));
  batch(group,'mountain-grass-clumps',leaf,grassRows,{material:foliage});
  for(const [x,z,size] of [[5.25,-2.0,.90],[-1.6,2.8,.65]]){
    const planting=new THREE.Group();planting.position.y=mountainGroundY(x,z);group.add(planting);tree(planting,x,z,size);
  }
  const bench=new THREE.Group();bench.name='mountain-rest-stone-and-plank';bench.userData.pickId=MOUNTAIN.rest.id;group.add(bench);
  const b=MOUNTAIN.bench;
  bench.position.y=mountainGroundY(b.x,b.z);
  batch(bench,'rest-plank',box,[[b.x,.39,b.z,b.w,.09,b.d,.03,'#8b7859'],[b.x,.44,b.z-.14,b.w-.05,.012,.022,.03,'#b09b73']],{shadows:true});
  batch(bench,'rest-stone-feet',stone,[[b.x-.36,.16,b.z,.16,.17,.18,.2,'#9b9e8c'],[b.x+.36,.16,b.z,.17,.17,.18,-.1,'#8f9685']]);
  const proxy=new THREE.Mesh(box,new THREE.MeshBasicMaterial({visible:false}));
  proxy.name='mountain-rest-hit';proxy.position.set(b.x,.29,b.z);proxy.scale.set(b.w+.16,.64,b.d+.18);bench.add(proxy);
  const moon=new THREE.HemisphereLight('#b1bfd0','#66715b',0);moon.name='mountain-only-night-fill';group.add(moon);
  return {group,pickTarget:bench,night:(on)=>{moon.intensity=on ? .75 : 0;},describe:()=>({
    bounds:MOUNTAIN.bounds,road:points,halfWidth:MOUNTAIN.halfWidth,rest:MOUNTAIN.rest,
    terrain:'sampled gentle slope; 0.90 m rise; level rest pocket',nightFill:moon.intensity,
    rise:mountainRoadHeight(MOUNTAIN.rest.x)-mountainRoadHeight(MOUNTAIN.spawn.x),benchY:bench.position.y,
  })};
}
