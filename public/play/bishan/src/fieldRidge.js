import { makeVillageTreeLayer, treeArtEnabled } from './villageTreeArt.js';
import { deriveRuralHouseSpec } from './ruralHouse.js';
import { wallSegments } from './world.js';
import { valleyCreekCut } from './terrainLookout.js';
import { ridgeArtEnabled, ridgePaint, addRidgeEdgeArt, dressLookoutNeighbours } from './ridgeArt34.js';

export const FIELD_HOLLOW_X = 88.40;
export const FIELD_PASS_X = 95.20;
export const FIELD_LOOKOUT_X = 104.35;
export const FIELD_BEND_X = 112.90;
export const FIELD_MOUNTAIN_X = 119.35;
export const FIELD_MOUNTAIN_LANDING = 118.30;
export const RIDGE_STOPS = [
  { x:FIELD_HOLLOW_X, label:'林口红土坳', forward:'出林口', back:'回红土坳' },
  { x:FIELD_PASS_X, label:'坡肩分路石', forward:'去坡肩', back:'回分路石' },
  { x:FIELD_LOOKOUT_X, label:'望田坡', forward:'上望田坡', back:'回望田坡' },
  { x:FIELD_BEND_X, label:'半坡红土弯', forward:'沿坡下山', back:'回半坡' },
  { x:FIELD_MOUNTAIN_X, label:'下山石坎', forward:'去石坎长凳' },
];

export const RIDGE_BASE = 80.02;
export const RIDGE_PATH = [
  [82.15, -12.91], [84.35, -13.97], [86.65, -15.17], [FIELD_HOLLOW_X, -15.42],
  [90.88, -15.84], [93.20, -16.95], [FIELD_PASS_X, -18.10], [97.8, -19.06],
  [100.33, -20.70], [102.54, -21.35], [FIELD_LOOKOUT_X, -21.55],
  [107.11, -21.86], [110.35, -22.62], [FIELD_BEND_X, -22.05],
  [115.20, -20.93], [117.40, -20.01], [FIELD_MOUNTAIN_X, -19.78],
];
const levels = [[RIDGE_BASE,.486], [FIELD_HOLLOW_X,1.34], [FIELD_PASS_X,2.94],
  [103.4,5.93], [105.05,5.96], [FIELD_BEND_X,3.33], [FIELD_MOUNTAIN_LANDING,1.04], [FIELD_MOUNTAIN_X,.90]];

export const RIDGE_CUTS = Object.freeze({ hollow: 81.35, pass: 90.65, lookout: 98.65, bend: 107.3, descent: 114.5 });
export const RIDGE_VIEWS = {
  hollow: { eye:[81.1,9.1,-6.5], focus:[85.2,1.0,-14.0], span:7.5 },
  pass: { eye:[88.5,10.0,-10.0], focus:[94.7,2.7,-17.3], span:7.55 },
  lookout: { eye:[97.0,13.5,-13.35], focus:[102.8,5.3,-20.4], span:7.5 },
  bend: { eye:[106.0,13.5,-12.8], focus:[111.35,3.6,-21.8], span:8.1 },
  descent: { eye:[111.3,10.2,-11.9], focus:[117.5,1.5,-19.75], span:7.4 },
};

const clamp = (value) => Math.max(0, Math.min(1, value));
const smooth = (value) => { const t = clamp(value); return t*t*(3-2*t); };
export function ridgeHeight(x) {
  for (let i=1; i<levels.length; i++) {
    const [a, lower] = levels[i-1], [b, upper] = levels[i];
    if (x <= b) return lower + (upper-lower)*smooth((x-a)/(b-a));
  }
  return levels.at(-1)[1];
}
export function ridgeHalfWidth(x) {
  return .87 - .245 * smooth((x-RIDGE_BASE)/2.4)
    + .61 * smooth((x-101.6)/1.8) * (1-smooth((x-104.94)/2.5))
    + .22 * smooth((x-117.55)/1.8);
}

export const RIDGE_YARD_MOUTH = Object.freeze({ x:9.875, z:10.75, halfWidth:.56 });
export const RIDGE_YARD_OUT = Object.freeze({ x:9.875, z:11.625 });
export const RIDGE_YARD_INSIDE = Object.freeze({ x:9.875, z:-2.125 });
export const RIDGE_BENCH_ENTRY = Object.freeze({ x:4.375, z:-2.125 });
export const RIDGE_BENCH_GATE = Object.freeze({ x:5.125, z:-2.625, reach:.16 });
export const RIDGE_MOUNTAIN_EXIT = Object.freeze({ x:-5.875, z:2.875, reach:.16 });

export function buildRidgeScenery(T, {center, y, width, ribbon, rect, mat, textures, land, collision, blockers, bench}) {
  const art = ridgeArtEnabled() ? ridgePaint(T,mat) : null;
  const dirt = art?.dirt ?? mat('#c9a280',{map:textures.path});
  const grazed = art?.grazed ?? mat('#c8b485',{map:textures.path});
  const dampEdge = art?.dampEdge ?? mat('#a98564');
  const group = new T.Group();
  group.name = '坡路与下山石坎';
  land.add(group);

  const segs = [[RIDGE_BASE,90.05,dirt],[90.05,98.4,grazed],[98.4,107.3,grazed],[107.3,FIELD_MOUNTAIN_X,dirt]];
  for (const [a,b,paint] of segs) {
    collision.push(ribbon(a,b,x=>[-width(x),width(x)],paint,'干土坡',group));
  }
  const rock = new T.DodecahedronGeometry(1,0);
  const grass = new T.IcosahedronGeometry(1,0);
  const box = new T.BoxGeometry();
  const green = [mat('#747d53'),mat('#898c61'),mat('#9c9964')];
  const stone = art?.stone ?? [mat('#8d9787',{map:textures.stone}),mat('#a6a08b',{map:textures.stone}),mat('#7f887c')];
  function piece(g,m,x,h,z,a,b,c,turn=0) {
    const obj=new T.Mesh(g,m);
    obj.position.set(x,h,z); obj.scale.set(a,b,c); obj.rotation.y=turn;
    group.add(obj); return obj;
  }
  const shoulderTop = (x,off) => Math.max(-.06, y(x) - Math.max(0,Math.abs(off)-width(x))*.62);
  for (const side of [-1,1]) {
    // 窄处内侧露红土，外沿再接长草。土坡追随实际脚底高度。
    ribbon(RIDGE_BASE,FIELD_MOUNTAIN_X,x=>{
      const lip=.16+.045*Math.sin(x*4.7)+.027*Math.sin(x*12);
      const seam=art ? .033 : 0;
      return side>0?[width(x)-seam,width(x)+lip]:[-width(x)-lip,-width(x)+seam];
    },
      dampEdge,'干埂边的红泥',group,x=>y(x)-(art?.009:.024));
    const points=[], faces=[], colors=[], color=new T.Color();
    for(let i=0;i<=155;i++) {
      const x=RIDGE_BASE+(FIELD_MOUNTAIN_X-RIDGE_BASE)*i/155, edge=width(x)+.33, c=center(x);
      for (const [off,dy,k] of [[edge-.23,-.03,'#998c5d'],[edge+1.15,-.07,'#85915c'],[edge+3.25,-.12,'#788553'],[edge+6.8,-.20,'#7e8c5b']]) {
        points.push(x,Math.max(-.09,shoulderTop(x,off)+dy),c+side*off);
        color.set(k).multiplyScalar(.975+.032*Math.sin(i*.52+off));
        colors.push(color.r,color.g,color.b);
      }
      if(i) for(let j=0;j<3;j++){
        const n=(i-1)*4+j;
        if(side>0) faces.push(n,n+1,n+4,n+1,n+5,n+4);
        else faces.push(n,n+4,n+1,n+1,n+4,n+5);
      }
    }
    const geometry=new T.BufferGeometry();
    geometry.setAttribute('position',new T.Float32BufferAttribute(points,3));
    geometry.setAttribute('color',new T.Float32BufferAttribute(colors,3));
    geometry.setIndex(faces); geometry.computeVertexNormals();
    group.add(new T.Mesh(geometry,mat('#ffffff',{vertexColors:true,side:T.DoubleSide})));
  }
  rect(RIDGE_BASE,121,-38,-4,-.11,paletteGround(),group);
  function paletteGround(){return mat('#7b885b');}
  const scatter = new T.InstancedMesh(grass,mat('#ffffff',{flatShading:true}),108);
  const dummy=new T.Object3D(), tint=new T.Color();
  for(let i=0;i<108;i++){
    const x=80.3+(i%54)*.711, side=i<54?-1:1,
      off=side*(width(x)+.69+(i%4)*.32), z=center(x)+off, h=shoulderTop(x,off);
    const s=.13+(i%5)*.044;
    dummy.position.set(x,h+.06,z); dummy.scale.set(s*1.56,s*.9,s*1.05); dummy.rotation.y=i*1.31;
    dummy.updateMatrix(); scatter.setMatrixAt(i,dummy.matrix);
    scatter.setColorAt(i,tint.set(i%7<3?'#75844b':i%5?'#a0a365':'#7c9056'));
  }
  group.add(scatter);
  if(art) addRidgeEdgeArt(T,{group,center,y,width,start:RIDGE_BASE,end:FIELD_MOUNTAIN_X,shoulderTop,mat});
  const forkStone = piece(rock,stone[0],94.3,y(94.3)+.18,center(94.3)-1.08,.65,.43,.46,.31);
  forkStone.name='分路的青石';blockers.push(forkStone);
  const lookRock = piece(rock,stone[1],104.4,y(104.4)+.15,center(104.4)+1.47,.88,.24,.53,.45);
  lookRock.name='望田坡的扁石';blockers.push(lookRock);
  // 下坡最后一截能先看到石坎，换到旧山路后仍沿靠石的那一侧走。
  for(let i=0;i<20;i++){
    const x=112.7+i*.33, off=-(width(x)+.33), z=center(x)+off;
    const one=piece(box,stone[i%3],x,y(x)+.01,z,.31,.37+(i%3)*.075,.42,(i%3)*.14-.09);
    blockers.push(one);
    if(i%4!==2) blockers.push(piece(rock,stone[(i+1)%3],x,y(x)+.25,z,.21,.17,.21,i*.2));
  }
  // 过石坎前先认到原山路的宽座板与两块石脚，长凳本身在旧机位可用。
  const bx=119.22, bz=center(bx)+1.49, bh=y(bx)-.15, timber=mat('#8b7859');
  piece(box,timber,bx,bh+.39,bz,bench.w,.09,bench.d,-.13).name='石坎长凳的座板';
  for(const dx of [-.36,.36]) piece(rock,stone[0],bx+dx,bh+.16,bz,.16,.17,.18,.2);
  const trunk = new T.CylinderGeometry(.082,.109,1,8), revisedTrees=[];
  const treeArt=treeArtEnabled();
  // 两棵近树框住出林口，坡顶南侧不种高树。
  for (const [i,[x,off,height]] of [[81.8,-1.6,2.9],[83.4,-1.49,3.4],[85.3,2.1,2.7],[88.2,-2.3,2.45],
    [91.3,-2.55,1.92],[94.2,-2.45,2.4],[97.15,-2.22,2.7],[110.2,2.6,1.85],[115.0,-2.1,2.85],[117.1,2.2,2.4]].entries()) {
    const z=center(x)+off, h=shoulderTop(x,off);
    revisedTrees.push({x,y:h,z,h:height*1.10,crown:.79,form:'grove',clearanceSide:off>0?-1:1,detail:'mid'});
    const stem=piece(trunk,mat('#716348'),x,h+height*.42,z,1,height*.91,1,i*.37);
    blockers.push(stem);
    stem.visible=!treeArt;
    for(let j=0;j<4;j++){
      const leaf=piece(grass,green[(i+j)%3],x+(j-1.5)*.32,h+height*(.76+j*.052),z+(j%3-1)*.38,
        .56+.06*j,.48+.04*j,.56,i*.7+j);
      blockers.push(leaf);leaf.visible=!treeArt;
    }
  }
  if(treeArt)group.add(makeVillageTreeLayer(T,revisedTrees,{name:'树木-坡肩与出林口'}));
}

export const LOOKOUT_CAMERA = Object.freeze({
  eye: [104.95,8.9,-22.85],
  target: [18.0,-6.8,-8.5],
  fov: 37,
});

export function buildLookoutLand(T, mat, landmarks) {
  const group=new T.Group();
  group.name='望田坡下的田与林';
  let seed=93689;
  const rand=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
  const floor=(x,z)=>.03+.045*Math.sin(z*.11)+.066*Math.sin(x*.17+z*.062);
  const foothill=(x,z)=>Math.max(0,(x-75)/25)*(
    2.93*Math.exp(-((z+41)**2)/133)+2.23*Math.exp(-((z-2)**2)/440));
  const color = new T.Color();
  function surface(name, w, d, at, material) {
    const pos=[],rgb=[],uv=[],idx=[];
    for(let i=0;i<=w;i++) for(let j=0;j<=d;j++){
      const [x,y,z,tone]=at(i/w,j/d);
      pos.push(x,y,z);
      color.set(tone).multiplyScalar(.94+.12*rand());
      rgb.push(color.r,color.g,color.b);
      uv.push(i/w,j/d);
      if (i && j) {
        const v=i*(d+1)+j, a=v-d-2;
        idx.push(a,a+1,v-1,a+1,v,v-1);
      }
    }
    const g=new T.BufferGeometry();
    g.setAttribute('position',new T.Float32BufferAttribute(pos,3));
    g.setAttribute('color',new T.Float32BufferAttribute(rgb,3));
    g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
    g.setIndex(idx);g.computeVertexNormals();
    const mesh=new T.Mesh(g,material);mesh.name=name;group.add(mesh);
  }
  const earth=mat('#ffffff',{vertexColors:true,side:T.DoubleSide});
  surface('田与山脚之间的草地',landmarks?104:32,landmarks?103:45,(u,v)=>{
    const x=48+u*53,z=-73+v*115;
    return [x,floor(x,z)+foothill(x,z)-(landmarks?valleyCreekCut(x,z):0),z,(Math.sin(x*.21+z*.25)+Math.cos(z*.13))>.45?'#849365':'#7e8c60'];
  },earth);
  const shade = ['#87935a','#98a067','#819678','#a6a576','#748d83','#89955b'];
  const ground=mat('#ffffff',{vertexColors:true,side:T.DoubleSide});
  const furrow=mat('#aab080');
  const cube=new T.BoxGeometry();
  const plots=[];
  for (let i=0;i<4;i++) for(let j=0;j<5;j++){
    const a=47.7+i*6.48,b=-64+j*9.55+(i%2)*.82,w=5.98+rand()*.40,d=8.98+rand()*.32;
    const tone=shade[(i*13+j*7)%shade.length];
    surface('坡脚的稻方',5,4,(u,v)=>{
      const x=a+u*w+v*.28*Math.sin(j),z=b+v*d+(u-.5)*.46;
      return [x,floor(x,z)+.100+.006*Math.sin(u*17),z,tone];
    },ground);
    const rows=(i+j)%3===1?4:8;
    for(let q=0;q<rows;q++){
      const x=a+.36+(q+.35)*w/(rows+.25),z=b+d/2;
      plots.push([x,floor(x,z)+.125,z,.050+rand()*.044,.022,d*.89,.04*Math.sin(j)]);
    }
  }
  const m=new T.InstancedMesh(cube,furrow,plots.length), o=new T.Object3D();
  plots.forEach(([x,y,z,w,h,d,yaw],i)=> {
    o.position.set(x,y,z);o.scale.set(w,h,d);o.rotation.set(0,yaw,0);o.updateMatrix();m.setMatrixAt(i,o.matrix);
  });
  group.add(m);
  const crowns=[],stems=[];
  for (const [cx,cz,rx,rz,count] of [[69,0,13,15,38],[74,11,17,13,42],[83,-9,12,6,23],
    [76,-39,8,10,16],[92,-42,11,9,28],[94,-6,11,8,20],[59,13,9,8,17],
    [-11,28,11,10,18]]) {
    for(let j=0;j<count;j++){
      const a=rand()*Math.PI*2,t=Math.sqrt(rand()),x=cx+Math.cos(a)*rx*t,z=cz+Math.sin(a)*rz*t;
      if(x>50 && Math.abs(z-(.0-(x-50)*.25))<2.8)continue;
      const base=floor(x,z)+foothill(x,z);
      const h=1.05+rand()*1.68;
      const inSight=landmarks?.inSight(x,z,base,h);
      if(!inSight)stems.push([x,base+h*.46,z,h]);
      for(let k=0;k<3;k++) {
        const b=a+k*2.41,s=(.45+rand()*.27)*h;
        const cy=base+h*(.89+.13*rand());
        if(!inSight)crowns.push([x+.24*h*Math.sin(b),cy,z+.24*h*Math.cos(b),s,a+k]);
      }
    }
  }
  const leaf=new T.IcosahedronGeometry(1,1);
  const canopy=new T.InstancedMesh(leaf,mat('#ffffff'),crowns.length);
  crowns.forEach(([x,y,z,s,a],i)=>{
    o.position.set(x,y,z);o.scale.set(s*1.12,s*.60,s);o.rotation.y=a;o.updateMatrix();canopy.setMatrixAt(i,o.matrix);
    canopy.setColorAt(i,color.set(['#687b58','#748563','#788b60','#828d68','#8b9168'][i%5]));
  });
  const treeTrunks=new T.InstancedMesh(new T.CylinderGeometry(.059,.104,1,6),mat('#76664e'),stems.length);
  stems.forEach(([x,y,z,h],i)=>{
    o.position.set(x,y,z);o.scale.set(h*.85,h,h*.85);o.rotation.y=i;o.updateMatrix();treeTrunks.setMatrixAt(i,o.matrix);
  });
  if(treeArtEnabled()){
    const _sites=stems.map(([x,y,z,h],i)=>({x,y:y-h*.46,z,h:h*1.23,crown:h*(.52+(i%5)*.018),
      form:i%4===0?'bank':'grove',detail:'far',tint:['#d8e0c4','#c6d5b9','#dce4ca','#e9e7c5'][i%4]}));
    group.add(makeVillageTreeLayer(T,_sites,{name:'树木-望田坡远处林带',cutLeaf:landmarks?.footbridgeSight}));
  }else group.add(canopy,treeTrunks);
  // 山脚-山顶-山后是一片相接的地面，三层共用天空与夜色。
  const peaks=[
    {x:-47,w:24,h:11.3,c:'#779177',s:0.23},
    {x:-74,w:29,h:15.4,c:'#8aa395',s:1.56},
    {x:-114,w:33,h:21.5,c:'#9aafa8',s:2.93},
  ];
  for(const [i,{x,w,h,c,s}] of peaks.entries()){
    surface('第'+(i+1)+'重山',12,112,(u,v)=>{
      const z=-150+314*v;
      const roll=.64+.17*Math.sin(z*.074+s)+.12*Math.sin(z*.126+s*.75)+.10*Math.sin(z*.026+2.2*s);
      const cx=x+9*Math.sin(z*.041+s)+4*Math.cos(z*.103);
      return [cx+(1-2*u)*w, -.59+h*roll*Math.sin(Math.PI*u)**1.46,z,c];
    },earth);
  }
  return group;
}

// 屋在原石拱桥的村侧；用原屋尺寸、马头墙阶肩和西窗位置做远处的轮廓。
export function makeLookoutVillage(T, world, textures, huizhou) {
  const group=new T.Group();
  group.name='望田坡下的阿公家';
  const home=new T.Group();
  home.name='阿公家';
  home.position.set(-12.65,-.13,22.4);
  home.rotation.y=-2.56;
  group.add(home);
  const spec=deriveRuralHouseSpec(world,{huizhou});
  const cube=new T.BoxGeometry(), wall=new T.MeshStandardMaterial({color:'#ecebdc',map:textures.wall,roughness:1});
  const tile=new T.MeshStandardMaterial({color:'#778482',map:textures.roof,roughness:1,side:T.DoubleSide});
  const verge=new T.MeshStandardMaterial({color:'#4c5551',roughness:1});
  const wood=new T.MeshStandardMaterial({color:'#78613e',roughness:1});
  const courtyard=new T.MeshStandardMaterial({color:'#a5a07a',roughness:1});
  function piece(name,parent,material,w,h,d,x,y,z) {
    const obj=new T.Mesh(cube,material);
    obj.name=name;obj.scale.set(w,h,d);obj.position.set(x,y,z);parent.add(obj);
    return obj;
  }
  for (const m of spec.masses) {
    const [a,b,c,d]=m.roomRect;
    piece(m.id,home,wall,c-a,spec.wallHeight,d-b,(a+c)/2,spec.wallHeight/2,(b+d)/2);
    piece(m.id+'-stone',home,verge,c-a+.04,.19,d-b+.04,(a+c)/2,.08,(b+d)/2);
  }
  for(const r of spec.surfaces){
    const [x0,z0,x1,z1]=r.rect, height=z=>r.upY-Math.abs(z-r.upZ)*r.slope;
    const shape=new T.BufferGeometry();
    shape.setAttribute('position',new T.Float32BufferAttribute([x0,height(z0),z0,x1,height(z0),z0,x1,height(z1),z1,x0,height(z1),z1],3));
    shape.setAttribute('uv',new T.Float32BufferAttribute([0,0,1,0,1,1,0,1],2));
    shape.setIndex([0,2,1,0,3,2]);shape.computeVertexNormals();
    const roof=new T.Mesh(shape,tile);roof.name=r.id;home.add(roof);
  }
  for(const m of spec.masses)piece(m.id+'-ridge',home,verge,m.x1-m.x0,.11,.13,(m.x1+m.x0)/2,m.ridgeY+.047,m.ridgeZ);
  if (spec.huizhou) {
    const m=spec.masses[0], half=(m.roomRect[3]-m.roomRect[1])/2;
    const edges=[-1,-.62,-.27,.27,.62,1].map(f=>m.ridgeZ+f*half);
    for(let i=0;i<5;i++) {
      const a=edges[i], b=edges[i+1], y=m.ridgeY-Math.abs(m.ridgeZ-Math.max(a,Math.min(m.ridgeZ,b)))*m.slope+(i===2?.40:.22);
      piece('西端阶墙',home,wall,.23,y-spec.wallHeight,b-a+.013,m.roomRect[0],(y+spec.wallHeight)/2,(a+b)/2);
      piece('压瓦',home,verge,.32,.11,b-a+.045,m.roomRect[0],y+.048,(a+b)/2);
    }
  }
  for(const p of spec.supportPosts) {
    piece('檐廊柱',home,wood,p.width,p.shaftTopY,p.width,p.x,p.shaftTopY/2,p.z);
  }
  piece('门前石地',home,courtyard,10.6,.08,3.35,4.2,.012,-1.25);
  const front=wallSegments(world.house).find(s=>s.doorId==='d_front'&&s.axis==='x');
  if(front)piece('木门',home,wood,.74,1.82,.035,(front.x0+front.x1)/2,.90,front.z0-.022);
  const placed=[[-18.6,32.1,5.4,1.82,3.75],[-24.0,21.1,4.6,1.59,3.65],
    [-17.0,36.4,3.75,1.49,3.1],[-25.1,34.2,4.75,1.65,3.3],[-22.9,14.7,4.4,1.49,2.7]];
  const optionalNeighbourArt=ridgeArtEnabled();
  const distantWindows=[];
  const litWindow=new T.MeshBasicMaterial({color:'#d59865',fog:true});
  if(optionalNeighbourArt){
    dressLookoutNeighbours(T,group,placed,(color)=>new T.MeshStandardMaterial({color,roughness:1}),
      {wall,tile,base:verge},piece);
    // 低屋材质版复用已建的木窗，只让两户亮灯。
    const neighbours=group.children.filter(n=>n.name.startsWith('坡脚低屋-'));
    for (const [i,sill] of [[0,'暗侧窗'],[3,'小木窗']]){
      const n=neighbours[i];
      const window=n?.getObjectByName(sill) || n?.getObjectByName('小木窗');
      if(!window)continue;
      const glow=window.clone();
      glow.name='邻屋透光的窗纸';
      glow.scale.multiplyScalar(.76);
      if(window.scale.z < window.scale.x) glow.position.z += .024;
      else glow.position.x -= .024;
      glow.material=litWindow;
      glow.visible=false;
      window.parent.add(glow);
      distantWindows.push(glow);
    }
  } else for (const [i,[x,z,w,t,d]] of placed.entries()) {
    const n=new T.Group();
    n.position.set(x,-.19,z);n.rotation.y=.11+.11*Math.sin(z);group.add(n);
    piece('旧墙',n,wall,w,t,d,0,t/2,0);
    piece('灰石墙脚',n,verge,w+.035,.14,d+.035,0,.05,0);
    for(const side of [-1,1]) {
      const slope=piece('灰瓦',n,tile,w+.28,.072,d*.58,0,t+d*.092,side*d*.247);
      slope.rotation.x=side*.36;
    }
    piece('瓦脊',n,verge,w+.32,.094,.13,0,t+d*.186,0);
    piece('暗木门',n,wood,.016,1.25,.57,w*.50,.625,-.23);
    if(i===0||i===3){
      const frame=piece('邻屋木窗',n,wood,.016,.44,.55,w*.50+.008,t*.64,d*.23);
      const glow=piece('邻屋透光的窗纸',n,litWindow,.019,.33,.44,w*.50+.023,t*.64,d*.23);
      frame.visible=glow.visible=false;
      distantWindows.push(frame,glow);
    }
  }

  const sw=wallSegments(world.house).find(s=>s.windowId==='w_kitchen_w'&&s.axis==='z');
  let windowMat, windowFace;
  if(sw) {
    windowMat=new T.MeshStandardMaterial({color:'#566160',emissive:'#e7a45b',emissiveIntensity:0,roughness:.8,fog:false});
    piece('灶窗',home,wood,.07,.88,.91,sw.x0-.04,1.56,(sw.z0+sw.z1)/2);
    windowFace=piece('灶窗灯色',home,windowMat,.025,.71,.74,sw.x0-.084,1.56,(sw.z0+sw.z1)/2);
  }
  return { group, windowPoint: () => windowFace?.getWorldPosition(new T.Vector3()), setLamp(night, on=night) {
    for(const item of distantWindows)item.visible=!!night;
    if(!windowMat)return false;
    windowMat.color.set(on ? '#ebc08a' : '#566160');
    windowMat.emissiveIntensity=on ? .78 : 0;
    return !!on;
  }};
}
