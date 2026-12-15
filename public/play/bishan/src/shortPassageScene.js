import { attachIndoorDoorFinish } from './indoorDoorFinish.js';

const mid = (a,b) => (a+b)/2;
const NORMAL = ['#9c8267','#a68a6c','#b19371','#a88a6a'];
const CLAY = ['#716e60','#77766a','#646960','#7b796c'];
const FLAGS = ['#a59982','#9b907b','#b0a28a','#a19781'];

export function makeShortPassageScene(THREE, plan, {preview=false}={}) {
  const root=new THREE.Group();
  root.name=preview?'short-passage:preview':'short-passage:committed';
  const cut=[], fittings=[];
  root.userData.cut=cut;
  root.userData.fittings=fittings;
  if (!plan) return root;
  const {bounds,solids=[]}=plan;
  const {x0,x1,z0,z1}=bounds;
  const center={x:mid(x0,x1),z:mid(z0,z1)};
  root.userData.center=center;
  const stock=new Map();
  const mat=color=>{
    if (!stock.has(color)) stock.set(color,new THREE.MeshStandardMaterial({color,roughness:.94}));
    return stock.get(color);
  };
  function box(parent,name,x,y,z,w,h,d,color,shadow=true) {
    if (![x,y,z,w,h,d].every(Number.isFinite) || Math.min(w,h,d)<=0) return null;
    const mesh=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),typeof color==='string'?mat(color):color);
    mesh.name=name;
    mesh.position.set(x,y,z);
    mesh.castShadow=shadow; mesh.receiveShadow=true;
    mesh.raycast=()=>{};
    parent.add(mesh);
    return mesh;
  }
  function track(node,kind,x,z,base=0,top=0) {
    cut.push({mesh:node,kind,x,z,base,top,y:node.position.y});
  }
  function boxFor(r,base,top,color) {
    return box(root,r.id||r.kind,mid(r.x0,r.x1),mid(base,top),mid(r.z0,r.z1),
      r.x1-r.x0,top-base,r.z1-r.z0,color);
  }
  function boardSkin(parent,span,thickness,h,alongX) {
    const count=Math.ceil(span/.177);
    for(let i=0;i<count;i++){
      const a=(i+.5)*span/count-span/2;
      box(parent,'侧板',alongX?a:0,h/2,alongX?0:a,
        alongX?span/count-.009:thickness,h,alongX?thickness:span/count-.009,NORMAL[i%NORMAL.length]);
    }
  }
  function side(r,kind,base,top) {
    const x=mid(r.x0,r.x1),z=mid(r.z0,r.z1);
    const w=r.x1-r.x0,d=r.z1-r.z0, alongX=w>d;
    const span=Math.max(w,d),thickness=Math.min(w,d);
    const split=Math.min(top-.015,base+.26);
    const plinth=boxFor({...r,id:'石脚'},base,split,'#928674');
    if (plinth) track(plinth,'foot',x,z,base,split);
    const skin=new THREE.Group();
    skin.name=r.id||kind; skin.position.set(x,split,z); root.add(skin);
    const height=top-split;
    if (kind!=='window'||height<.55) boardSkin(skin,span,thickness,height,alongX);
    else {
      const sill=height*.49, head=height-.10, lightHeight=head-sill;
      boardSkin(skin,span,thickness,sill,alongX);
      const layer=(n,u,y,l,h,d,color,shadow=true)=>
        box(skin,n,alongX?u:0,y,alongX?0:u,alongX?l:d,h,alongX?d:l,color,shadow);
      layer('窗台',0,sill+.024,span,.05,thickness+.05,'#968572');
      layer('窗楣',0,head+.05,span,.10,thickness,'#765743');
      const bars=Math.max(3,Math.round(span/.19)+1);
      for(let i=0;i<bars;i++){
        const a=(i/(bars-1)-.5)*(span-.048);
        layer('木格',a,sill+lightHeight/2,.028,lightHeight,thickness*.60,'#694f3d');
      }
      layer('格窗横挡',0,sill+.56*lightHeight,span,.027,thickness*.60,'#694f3d');
    }
    track(skin,'wall-top',x,z,split,top);
  }

  // 石板只铺在廊内，门槛外的步行与停车位置仍用院地。
  const aisleX=(x1-x0)>(z1-z0), length=aisleX?x1-x0:z1-z0, width=aisleX?z1-z0:x1-x0;
  const rows=Math.max(2,Math.ceil(length/.48)), cols=Math.max(2,Math.round(width/.50));
  for(let row=0;row<rows;row++) for(let col=0;col<cols;col++){
    const a=(row+.5)*length/rows-length/2,b=(col+.5)*width/cols-width/2;
    const l=length/rows-.016,w=width/cols-.017;
    box(root,'旧铺石',center.x+(aisleX?a:b),.009,center.z+(aisleX?b:a),aisleX?l:w,.012,aisleX?w:l,
      FLAGS[(row+col*3)%FLAGS.length],false);
  }
  for (const r of solids) {
    const kind=r.kind??r.id;
    const base=r.base??0, top=r.top??(kind==='threshold' ? .034 : 2.10);
    const x=mid(r.x0,r.x1),z=mid(r.z0,r.z1);
    if ((kind==='wall'||kind==='window'||kind==='side') && top-base>.045) {side(r,kind,base,top);continue;}
    const wood=kind==='leaf'?'#887051':kind==='lintel'||kind==='beam'?'#72523c':'#805d45';
    const color=kind==='threshold'||kind==='stone'?'#756b5c':wood;
    const m=boxFor(r,base,top,color);
    if(!m)continue;
    if(kind==='leaf') attachIndoorDoorFinish(THREE,m,{
      freeEdge:r.freeEdge ?? (r.dir?.x || r.dir?.z || plan.door?.dir?.x || plan.door?.dir?.z)
    });
    track(m,kind,x,z,base,top);
  }

  if(plan.threshold && !solids.some(r=>(r.kind??r.id)==='threshold')) {
    const r=plan.threshold, base=r.base??.012, top=r.top??.034;
    const stone=boxFor({...r,id:'原式石门槛'},base,top,'#817564');
    if(stone)track(stone,'threshold',mid(r.x0,r.x1),mid(r.z0,r.z1),base,top);
  }
  if(plan.door && !solids.some(r=>(r.kind??r.id)==='lintel')) {
    const {x,z,dir={},clearW=1,clearH=2.07}=plan.door;
    const alongX=dir.z!==0;
    const base=clearH+(plan.threshold?.top??.03), top=base+.096;
    const frame=clearW+.16;
    const cap=box(root,'门楣',x,(base+top)/2,z,alongX?frame:.13,top-base,alongX?.13:frame,'#72523c');
    if(cap)track(cap,'lintel',x,z,base,top);
  }

  if (plan.roof) {
    const roof=typeof plan.roof==='object'?plan.roof:{};
    const sloping=roof.axis??(aisleX?'z':'x');
    const slope=(roof.rise??.28)/(sloping==='x'?x1-x0:z1-z0);
    const along=sloping==='x';
    const overhang=roof.overhang??.16, acrossOverhang=roof.endOverhang??.16;
    const rx0=x0-(along?overhang:acrossOverhang), rx1=x1+(along?overhang:acrossOverhang);
    const rz0=z0-(along?acrossOverhang:overhang), rz1=Math.min(roof.clipAtZ??Infinity,z1+(along?acrossOverhang:overhang));
    const course=along?rx1-rx0:rz1-rz0;
    const run=along?rz1-rz0:rx1-rx0;
    const lift=roof.y??Math.max(2.18,...solids.map(r=>(r.top??0)+.09)), tilt=Math.atan(slope);
    const rafters=new THREE.Group(); rafters.name='短廊瓦顶';
    rafters.position.set(mid(rx0,rx1),lift,mid(rz0,rz1));
    rafters.rotation[along?'z':'x']=along?tilt:-tilt;
    root.add(rafters);
    const slopeCourse=course*Math.hypot(1,slope);
    box(rafters,'屋面木板',0,0,0,along?slopeCourse:run,.07,along?run:slopeCourse,'#514e42');
    // 斜木口补齐瓦底和两侧围板之间的缝，完整外观下板与屋面能看出相接。
    const heightAt=(x,z)=>lift+slope*(along ? x-rafters.position.x : z-rafters.position.z)-.032;
    for (const wall of solids.filter(r=>['wall','window'].includes(r.kind))) {
      const xa=wall.x0+.005, xb=wall.x1-.005, za=wall.z0, zb=Math.min(wall.z1,rz1);
      const floor=wall.top-.025;
      if (za>=zb || Math.min(xb-xa,heightAt(xb,zb)-floor)<=.012) continue;
      const points=[[xa,floor,za],[xb,floor,za],[xb,floor,zb],[xa,floor,zb],
        [xa,Math.max(floor+.01,heightAt(xa,za)),za],[xb,Math.max(floor+.01,heightAt(xb,za)),za],
        [xb,Math.max(floor+.01,heightAt(xb,zb)),zb],[xa,Math.max(floor+.01,heightAt(xa,zb)),zb]];
      const faces=[0,1,2,0,2,3,4,7,6,4,6,5,0,4,5,0,5,1,1,5,6,1,6,2,2,6,7,2,7,3,3,7,4,3,4,0];
      const geo=new THREE.BufferGeometry();
      geo.setAttribute('position',new THREE.Float32BufferAttribute(faces.flatMap(i=>points[i]),3));
      geo.computeVertexNormals();
      const gap=new THREE.Mesh(geo,mat('#765841'));
      gap.name='斜木口';gap.castShadow=true;gap.receiveShadow=true;gap.raycast=()=>{};
      root.add(gap);track(gap,'roof',center.x,center.z);
    }
    const rows=Math.max(4,Math.ceil(slopeCourse/.22)), cols=Math.ceil(run/.18);
    const rowW=slopeCourse/rows,colW=run/cols;
    const tiles=new THREE.InstancedMesh(new THREE.CylinderGeometry(.5,.5,1,8,1,false,0,Math.PI),mat('#ffffff'),rows*cols);
    tiles.name='短廊筒瓦';
    const t=new THREE.Object3D();
    const up=new THREE.Vector3(0,1,0), direction=new THREE.Vector3(along?1:0,0,along?0:1);
    t.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(up,direction,up.clone().cross(direction)));
    for(let i=0;i<rows;i++)for(let j=0;j<cols;j++){
      const a=(i+.5)*rowW-slopeCourse/2,b=(j+.5)*colW-run/2;
      t.position.set(along?a:b,(i%2)*.008+.049,along?b:a);
      t.scale.set(.086,rowW*1.15,colW*.94);
      t.updateMatrix();
      const index=i*cols+j;
      tiles.setMatrixAt(index,t.matrix);
      tiles.setColorAt(index,new THREE.Color(CLAY[(i*7+j*3)%CLAY.length]));
    }
    tiles.instanceMatrix.needsUpdate=true;
    tiles.castShadow=true;tiles.receiveShadow=true;tiles.raycast=()=>{};
    rafters.add(tiles);
    const end=slopeCourse/2;
    for(const sign of [-1,1]) box(rafters,'瓦口木边',along?end*sign:0,-.03,along?0:end*sign,along ? .06 : run,.105,along ? run : .06,'#6f5b47');
    track(rafters,'roof',center.x,center.z,0,0);
  }

  if(plan.lamp && !preview){
    const {x,z,y=1.89,dirX=-1,dirZ=0}=plan.lamp;
    const sconce = new THREE.Group();sconce.name='短廊小壁灯';sconce.position.set(x,y,z);
    root.add(sconce);
    const lantern=new THREE.Mesh(new THREE.CylinderGeometry(.063,.117,.061,10),mat('#71634d'));
    lantern.position.y=.036; lantern.raycast=()=>{}; sconce.add(lantern);
    const bulb=new THREE.MeshStandardMaterial({color:'#e4c898',emissive:'#e4aa62',emissiveIntensity:0,roughness:.84});
    const glass=new THREE.Mesh(new THREE.SphereGeometry(.048,10,6),bulb);
    glass.scale.y=.7; glass.raycast=()=>{}; sconce.add(glass);
    if(dirX||dirZ){
      box(sconce,'壁灯底座',-dirX*.052,.045,-dirZ*.052,dirX ? .036 : .115,.19,dirZ ? .036 : .115,'#6b513d');
      box(sconce,'灯臂',-dirX*.025,.047,-dirZ*.025,dirX ? .11 : .032,.036,dirZ ? .11 : .032,'#71634d',false);
    }
    const light=new THREE.SpotLight('#ffdaaa',0,2.28,.76,.62,2);
    light.position.set(0,-.032,0); // SpotLight 默认 y=1；发光点放在灯罩下而不是瓦上。
    light.target.position.set(dirX*.20,-1.8,dirZ*.20);
    sconce.add(light,light.target);
    track(sconce,'lamp',x,z,y,y);
    fittings.push({light,bulb,mesh:sconce});
  }

  if(preview){
    const p=[[x0,z0],[x1,z0],[x1,z1],[x0,z1],[x0,z0]].map(([x,z])=>new THREE.Vector3(x,.045,z));
    const outline=new THREE.Line(new THREE.BufferGeometry().setFromPoints(p),new THREE.LineBasicMaterial({color:'#f6cf86'}));
    outline.name='短廊落地范围';outline.raycast=()=>{};root.add(outline);
    const route=[plan.entry??plan.path?.entry,plan.gate??plan.path?.gate,plan.exit??plan.path?.exit].filter(Boolean);
    if(route.length>1){
      const points=route.map(({x,z})=>new THREE.Vector3(x,.052,z));
      const line=new THREE.Line(new THREE.BufferGeometry().setFromPoints(points),new THREE.LineBasicMaterial({color:'#ffd898'}));
      line.name='短廊走线';line.raycast=()=>{};root.add(line);
    }
    updateShortPassageScene(root,{mode:'cutaway'});
  }
  return root;
}

// 截显示时只改几何外观，门洞形状和格网由原 plan 负责。
export function updateShortPassageScene(group,{mode='exterior',night=false,camFwdX=.707,camFwdZ=.707}={}) {
  if(!group?.userData.center)return;
  const {x,z}=group.userData.center;
  const keepFull=mode==='exterior';
  const allLow=mode==='overview';
  for(const item of group.userData.cut) {
    const {mesh,kind}=item;
    mesh.visible=true;
    mesh.scale.y=1;
    mesh.position.y=item.y;
    if(keepFull || kind==='threshold' || kind==='foot' || kind==='stone')continue;
    const near=(item.x-x)*camFwdX+(item.z-z)*camFwdZ<.04;
    if(kind==='roof'||kind==='beam'||kind==='lintel'){mesh.visible=false;continue;}
    if(near||allLow){
      if(kind==='leaf'||kind==='wall-top'||kind==='lamp'){mesh.visible=false;continue;}
      const visibleHeight=Math.min(item.top-item.base,allLow ? .60 : .24);
      if(visibleHeight<=0){mesh.visible=false;continue;}
      mesh.scale.y=visibleHeight/(item.top-item.base);
      mesh.position.y=item.base+visibleHeight/2;
    }
  }
  for(const {mesh,light,bulb} of group.userData.fittings){
    light.intensity=mesh.visible&&night?2.15:0;
    bulb.emissiveIntensity=mesh.visible&&night ? .42 : 0;
  }
}
