import { HOME_ROADS } from './homeRoads.js';
import { makeVillageTreeLayer, treeArtEnabled } from './villageTreeArt.js';
// 室外装饰层：共用几何与材质，不注册交互或碰撞，不写存档。
import { addCreekLandingTexture, terrainArtEnabled } from './terrainArt.js';

export const RURAL = Object.freeze({
  grass: '#899b70', earth: '#baaa8a', worn: '#c8b99a', damp: '#8a8c72',
  stone: '#999b8b', chalk: '#d6d1be', tile: '#596663', wood: '#88704f',
  bamboo: '#a89a66', water: '#628e88', deep: '#4d7976',
});
const noPick = () => {};

// 岸线始终在既有禁行水域 x>=1.5 内；钓位与玩家脚底仍是原来的平地。
export const creekEdgeX = z => 1.56 + .32 * (1 + Math.sin(z * .83 + .6)) + .14 * (1 + Math.sin(z * 1.63 - 1));
const farEdgeX = z => 6.15 + .47 * Math.sin(z * .48 - .7) + .19 * Math.sin(z * 1.17);

export function makeOutdoorKit(THREE) {
  const box = new THREE.BoxGeometry(1, 1, 1);
  const stone = new THREE.IcosahedronGeometry(1, 1);
  const crown = new THREE.IcosahedronGeometry(1, 2);
  const pole = new THREE.CylinderGeometry(.78, 1, 1, 7);
  const leaf = new THREE.BufferGeometry();
  leaf.setAttribute('position', new THREE.Float32BufferAttribute([
    -.4, 0, 0, .4, 0, 0, -.12, .58, .06, .20, .62, .12, .46, 1, .28,
  ], 3));
  leaf.setIndex([0,1,2, 2,1,3, 2,3,4]); leaf.computeVertexNormals();
  const roof = new THREE.BufferGeometry();
  roof.setAttribute('position', new THREE.Float32BufferAttribute([
    -.5,0,-.5, -.5,1,0, .5,0,-.5, .5,0,-.5, -.5,1,0, .5,1,0,
    -.5,1,0, -.5,0,.5, .5,1,0, .5,1,0, -.5,0,.5, .5,0,.5,
    -.5,0,-.5, -.5,0,.5, -.5,1,0, .5,0,.5, .5,0,-.5, .5,1,0,
  ],3)); roof.computeVertexNormals();
  const solid = new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: .96 });
  const foliage = solid.clone(); foliage.side = THREE.DoubleSide;
  const paint = new THREE.MeshStandardMaterial({ color: '#ffffff', vertexColors: true,
    transparent: true, depthWrite: false, side: THREE.DoubleSide, roughness: 1 });
  const temp = new THREE.Object3D(), tint = new THREE.Color(), up = new THREE.Vector3(0,1,0);
  function batch(parent, name, geometry, rows, { shadows = false, material = solid } = {}) {
    if (!rows.length) return;
    const mesh = new THREE.InstancedMesh(geometry, material, rows.length);
    rows.forEach(([x,y,z,w,h,d,turn,color], i) => {
      temp.position.set(x,y,z); temp.scale.set(w,h,d);
      if (typeof turn === 'number') temp.rotation.set(0,turn,0); else temp.quaternion.copy(turn);
      temp.updateMatrix(); mesh.setMatrixAt(i,temp.matrix); mesh.setColorAt(i,tint.set(color));
    });
    mesh.name = name; mesh.raycast = noPick; mesh.receiveShadow = true; mesh.castShadow = shadows;
    mesh.computeBoundingSphere(); parent.add(mesh); return mesh;
  }
  function segment(rows, a, b, radius, color = RURAL.bamboo) {
    const v = new THREE.Vector3(...a), end = new THREE.Vector3(...b), delta=end.clone().sub(v);
    const q = new THREE.Quaternion().setFromUnitVectors(up,delta.clone().normalize());
    v.lerp(end,.5); rows.push([v.x,v.y,v.z,radius,delta.length(),radius,q,color]);
  }
  function painter(parent, name) {
    const positions=[],colors=[];
    function vertex(p,tone,alpha=1) {
      tint.set(tone); positions.push(...p); colors.push(tint.r,tint.g,tint.b,alpha);
    }
    function tri(a,b,c,tone,alpha=[1,1,1]) { [a,b,c].forEach((p,i)=>vertex(p,tone,alpha[i])); }
    function patch(x,z,w,d,tone,opacity=1,y=.005,angle=0) {
      const ring=(i,k)=>{
        const t=i/32*Math.PI*2, r=1+.055*Math.sin(t*5+x)+.035*Math.sin(t*9+z);
        const u=w*Math.cos(t)*k*r,v=d*Math.sin(t)*k*r;
        return [x+u*Math.cos(angle)-v*Math.sin(angle),y,z+u*Math.sin(angle)+v*Math.cos(angle)];
      };
      for(let i=0;i<32;i++){
        const a=ring(i,.78),b=ring(i+1,.78),c=ring(i,1),d0=ring(i+1,1);
        tri([x,y,z],b,a,tone,[opacity,opacity,opacity]);
        tri(a,b,c,tone,[opacity,opacity,0]);tri(c,b,d0,tone,[0,opacity,0]);
      }
    }
    function trail(points,width,tone=RURAL.earth,y=.006,alpha=1,steps=32) {
      const curve = new THREE.CatmullRomCurve3(points.map(([x,z])=>new THREE.Vector3(x,y,z)));
      const rows=[];
      for(let i=0;i<=steps;i++){
        const t=i/steps,p=curve.getPoint(t),v=curve.getTangent(t),s=width*(1+.12*Math.sin(i*1.73)+.07*Math.sin(i*.61));
        rows.push([-1,-.53,.53,1].map(k=>[p.x-v.z*s*k,y,p.z+v.x*s*k]));
      }
      for(let i=1;i<rows.length;i++)for(let j=0;j<3;j++){
        const a=rows[i-1][j],b=rows[i][j],c=rows[i-1][j+1],d0=rows[i][j+1];
        const l=j===0?0:alpha,r=j===2?0:alpha;
        tri(a,b,c,tone,[l,l,r]);tri(c,b,d0,tone,[r,l,r]);
      }
    }
    function finish(){
      const geo=new THREE.BufferGeometry();geo.setAttribute('position',new THREE.Float32BufferAttribute(positions,3));
      geo.setAttribute('color',new THREE.Float32BufferAttribute(colors,4));geo.computeVertexNormals();
      const mesh=new THREE.Mesh(geo,paint);mesh.name=name;mesh.receiveShadow=true;mesh.raycast=noPick;
      parent.add(mesh);return mesh;
    }
    return {tri,patch,trail,finish};
  }
  function grass(rows,x,z,size=.22,n=4) {
    for(let i=0;i<n;i++){
      const a=i*2.4+x*3+z, h=size*(.7+(i%3)*.22);
      rows.push([x+.07*Math.cos(a),.008,z+.07*Math.sin(a),size*.48,h,size*.6,a,
        ['#697e52','#85945c','#74885a','#9ba472'][i%4]]);
    }
  }
  function tree(parent,x,z,size=1) {
    if(treeArtEnabled()){
      const form = parent.name==='rural-creek-banks'?'bank':parent.name==='mountain-trail'?'grove':'field';
      const layer=makeVillageTreeLayer(THREE,[{x,y:0,z,h:3.80*size,crown:1.28*size,form,
        detail:size<.36?'far':size<.70?'mid':'near'}],{name:'树木-院边与溪岸',shadow:size>.43});
      parent.add(layer);
      return;
    }
    const limbs=[],leaves=[];
    const p=(a,b,c)=>[x+a*size,b*size,z+c*size];
    segment(limbs,p(0,0,0),p(.06,2.3,0),.16*size,'#75634b');
    for(const [dx,dz,h] of [[-.7,.2,2.7],[.65,.3,2.9],[.1,-.65,3.0]]){
      segment(limbs,p(.03,1.7,0),p(dx,h,dz),.075*size,'#806e50');
      leaves.push([x+dx*size,(h+.3)*size,z+dz*size,.84*size,.55*size,.76*size,dx,
        dx<0?'#7c9062':'#8e9e6c']);
    }
    leaves.push([x,3.35*size,z,1.0*size,.62*size,.89*size,.4,'#94a775']);
    batch(parent,'field-tree-branches',pole,limbs,{shadows:true});
    batch(parent,'field-tree-crown',crown,leaves,{shadows:true});
  }
  return {THREE,box,stone,crown,pole,leaf,roof,solid,foliage,batch,segment,painter,grass,tree};
}

export function makeYardLandscape(kit, { huizhou = false } = {}) {
  const {THREE,box,stone,pole,leaf,batch,segment,painter,grass,tree,foliage}=kit;
  const group=new THREE.Group();group.name='rural-yard-decoration';
  const earth=painter(group,'trodden-yard-and-garden-paths');
  // 院心止于檐廊外，鸡窝、喂食点和狗的廊下通道不加立体摆件。
  earth.patch(4.25,-3.15,4.45,1.32,RURAL.earth,.98,.004);
  earth.patch(4.3,-3.05,3.5,.9,RURAL.worn,.45,.005);
  earth.trail([[2.625,-5.875],[2.5,-5],[2.5,-3.4],[2.5,-1.82]],.59,RURAL.earth,.007);
  earth.trail([[2.5,-4.9],[2.5,-3.3],[2.5,-1.84]],.30,RURAL.worn,.008,.65);
  earth.trail([[2.5,-3.1],[.3,-2.8],[-2.5,-2.5],[-4.45,-2.35],[-5.5,-2.9]],.49,RURAL.earth,.009);
  earth.patch(-2.6,1.12,2.05,2.27,RURAL.damp,.39,.003);
  earth.trail([[-2.55,-2.5],[-2.55,-.9],[-2.55,1.3],[-2.55,3.5]],.38,RURAL.earth,.010);
  earth.trail([[-4.6,1.25],[-2.6,1.25],[-.4,1.25]],.34,RURAL.earth,.011);
  earth.trail([[-.45,-1.8],[-.45,.9],[-.45,3.2]],.28,RURAL.earth,.012,.75);
  // 路面不再伸到可走地图外：每条都在真实出口接入相应地点。
  for(const road of Object.values(HOME_ROADS))earth.trail(road.path.map(p=>[p.x,p.z]),road.half,RURAL.earth,.009);
  for(let i=0;i<18;i++){
    const x=-4.6+(i%9)*1.72,z=i<9?-4.64:8.6;
    earth.patch(x,z,.33,.18,i%2?'#6e8055':'#a6a77b',.27,.013,i);
  }
  for(const [cx,cz,rx,rz] of [[-3.8,3.3,1.2,.54],[-3.1,2.6,.91,.6],[9.5,-5.7,1.25,.65]]){
    earth.patch(cx,cz,rx,rz,'#53674c',.19,.014,-.4);
    for(let n=0;n<7;n++)earth.patch(cx+Math.sin(n*2.4)*rx*.8,cz+Math.cos(n*2.4)*rz*.9,
      .16+n%3*.07,.10+n%2*.06,'#53674c',.17,.015+n*.00002,n);
  }
  earth.finish();
  const slabs=[],pebbles=[],weeds=[],trellis=[],tools=[],heads=[];
  for(let i=0;i<7;i++){
    const z=-1.98-(i%3)*.38,x=1.95+Math.floor(i/3)*.52;
    slabs.push([x,.009,z,.45,.016,.29,.05*Math.sin(i*3),i%2?'#a6aa9b':'#b1b1a0']);
  }
  for(let i=0;i<38;i++){
    const side=i%2?-1:1, t=Math.floor(i/2)/18;
    pebbles.push([-.4-4*t,.014,-2.5+side*(.44+.13*Math.sin(i*2)),.034+(i%3)*.011,.02,.032,i,'#9c9c86']);
  }
  batch(group,'worn-stones-at-the-door',stone,slabs);
  batch(group,'yard-track-gravel',stone,pebbles);
  for(const [x,z] of [[-4.7,-4.6],[-3.8,-4.7],[-1.5,-4.65],[.7,-4.7],[4.0,-4.69],[6.9,-4.6],[8.5,-4.65],[10.7,-3.2],
    [-4.7,-.8],[-4.7,1.2],[-4.7,3.35],[-3.9,3.4],[-1.6,3.4],[-.8,3.45]])grass(weeds,x,z,.19);
  batch(group,'yard-verge-weeds',leaf,weeds,{material:foliage});
  // 竹架脚均在原菜畦的禁行占地内，横杆在畦后，点选仍落到原菜畦。
  for(const x of [-3.7,-1.4]){
    for(const dx of [-.56,.56]){
      segment(trellis,[x+dx,.07,2.78],[x+dx*.96,1.02,2.70],.026);
      segment(trellis,[x+dx,.07,2.12],[x+dx*.96,1.02,2.70],.024);
    }
    segment(trellis,[x-.68,1.02,2.70],[x+.68,1.02,2.70],.027);
    for(const dx of [-.29,0,.29])segment(trellis,[x+dx,.09,2.72],[x+dx,1.02,2.70],.006,'#b9aa7f');
  }
  batch(group,'garden-bamboo-supports',pole,trellis,{shadows:true});
  const gardenTree=new THREE.Group();gardenTree.name='菜地外的树';group.add(gardenTree);
  tree(gardenTree,-5.85,4.45,.92);
  const canopy=[];
  gardenTree.traverse(mesh=>{
    if(!mesh.isMesh || !/叶簇|crown/.test(mesh.name))return;
    mesh.material=mesh.material.clone();
    canopy.push({mesh,opacity:mesh.material.opacity,alphaTest:mesh.material.alphaTest,transparent:mesh.material.transparent,depthWrite:mesh.material.depthWrite});
  });
  let cut=false;
  group.userData.setGardenView=on=>{
    if(cut===on)return;cut=on;
    for(const part of canopy){
      const m=part.mesh.material;m.opacity=on?.16:part.opacity;m.alphaTest=on?.01:part.alphaTest;
      m.transparent=on||part.transparent;m.depthWrite=on?false:part.depthWrite;m.needsUpdate=true;
    }
  };
  group.userData.gardenCanopyCut=()=>cut;
  tree(group,9.5,-6.2,1.05);
  addYardVillageEdge(kit,group,huizhou);
  return group;
}

export function makeCreekLandscape(kit) {
  const {THREE,stone,leaf,pole,batch,painter,grass,segment,tree,foliage}=kit;
  const group=new THREE.Group();group.name='rural-creek-banks';
  const ground=painter(group,'bank-path-and-fishing-landing');
  ground.trail([[-6,-5],[-3.4,-2.9],[-1.4,-1.65],[.55,-.93]],.57,RURAL.earth,.006);
  ground.patch(.35,-.7,1.13,1.1,RURAL.worn,.91,.007);
  ground.patch(-1.9,-.25,1.4,.7,'#a3a67b',.33,.008,.5);
  ground.finish();
  const water=painter(group,'meandering-water-and-sloped-banks');
  const band=(a,b,c,d,tone)=>{water.tri(a,c,b,tone);water.tri(b,c,d,tone);};
  for(let i=0;i<160;i++){
    const za=-24+i*.3,zb=za+.3;
    const a=creekEdgeX(za),b=creekEdgeX(zb),c=farEdgeX(za),d=farEdgeX(zb);
    // 从草岸到湿土、浅滩、深水，再到对岸。近岸全部在原禁行水域内。
    water.tri([a-.63,.003,za],[b-.63,.003,zb],[a-.13,.055,za],RURAL.earth,[0,0,1]);
    water.tri([a-.13,.055,za],[b-.63,.003,zb],[b-.13,.055,zb],RURAL.earth,[1,0,1]);
    band([a-.13,.055,za],[a+.09,.024,za],[b-.13,.055,zb],[b+.09,.024,zb],'#92967d');
    band([a+.09,.024,za],[a+.57,.022,za],[b+.09,.024,zb],[b+.57,.022,zb],'#87a99b');
    band([a+.57,.022,za],[c-.55,.022,za],[b+.57,.022,zb],[d-.55,.022,zb],RURAL.water);
    band([c-.55,.022,za],[c,.024,za],[d-.55,.022,zb],[d,.024,zb],'#83a494');
    band([c,.024,za],[c+.45,.16,za],[d,.024,zb],[d+.45,.16,zb],RURAL.damp);
    band([c+.45,.16,za],[c+1.0,.003,za],[d+.45,.16,zb],[d+1.0,.003,zb],RURAL.grass);
  }
  water.finish();
  const glints=painter(group,'short-current-glints');
  for(let n=0;n<24;n++){
    const z=-12+n*1.08, edge=creekEdgeX(z), x=edge+.65+(n%3)*.65;
    glints.trail([[x,z],[x+.05,z+.23],[x-.06,z+.5]],.013,'#b5cbbb',.026,.34,6);
  }
  glints.finish();
  const rocks=[],weeds=[],reeds=[],tips=[];
  for(let i=0;i<72;i++){
    const z=-13+i*.38+.08*Math.sin(i*2.7),edge=creekEdgeX(z),offset=.08+.21*Math.sin(i*2.7);
    rocks.push([edge+offset,.026,z,.055+(i%5)*.018,.028+(i%3)*.013,.04+(i%4)*.015,i,
      ['#a5a692','#929887','#b2ad95','#8e9787'][i%4]]);
    if(i%8===0){
      rocks.push([edge-.16,.052,z,.25,.075,.18,i,'#a3a18b']);
      grass(weeds,edge-.34,z,.20);
    }
  }
  for(const z of [-7.2,-4.1,1.8,3.7,6.4,9.1]){
    const x=creekEdgeX(z)+.11;
    for(let n=0;n<5;n++){
      const px=x+.06*Math.sin(n*3),pz=z+(n-2)*.095,h=.48+(n%3)*.13;
      segment(reeds,[px,.025,pz],[px-.08,h,pz+.04],.013,'#71865e');
      segment(reeds,[px-.04,h*.55,pz],[px-.20,h*.81,pz+.05],.013,'#7e9167');
      tips.push([px-.08,h+.045,pz+.04,.023,.10,.022,0,'#958658']);
    }
  }
  for(const [x,z] of [[-2.8,-.8],[-1.7,-2.6],[-.8,-.1],[-4,-1.9],[-2,2.2]])grass(weeds,x,z,.19);
  if(terrainArtEnabled)addCreekLandingTexture(kit,group,creekEdgeX);
  batch(group,'waterline-gravel',stone,rocks);
  batch(group,'bank-shallow-grass',leaf,weeds,{material:foliage});
  batch(group,'waterline-reeds',pole,reeds);batch(group,'reed-seed-heads',pole,tips);
  tree(group,8.1,-4.6,.85);tree(group,8.6,4.5,1.0);
  addCreekFieldEdge(kit,group);
  return group;
}

export function addMarketVillageEdge(kit,group,closedGoods) {
  const {box,stone,pole,batch,painter,segment}=kit;
  const paint=painter(group,'market-lane-wear');
  paint.trail([[-7,-4.2],[-4,-2.6],[-2,-1.7],[.7,-.9]],.48,RURAL.earth,.014,.80);
  paint.patch(-1.15,.15,2.25,1.47,RURAL.earth,.86,.016,.15);
  paint.patch(-1.15,.15,1.68,.95,RURAL.worn,.35,.017,.15);
  paint.finish();
  addMarketOldHouse(kit,group);
  const steps=[],base=[],wall=[],cap=[],bundles=[];
  // 石阶在摊桌原禁行占地内，村墙在地图边界外，玩家通路不变。
  for(let i=0;i<3;i++)steps.push([1.28+i*.13,.018+i*.026,.03,.22,.035+i*.05,.75,.018,'#a5a593']);
  for(let i=0;i<12;i++)base.push([-.9+i*.71,.15,6.65,.68,.3,.43,.025*Math.sin(i),'#969989']);
  wall.push([3.0,.76,6.67,8.9,1.22,.31,0,RURAL.chalk]);
  for(let i=0;i<31;i++)cap.push([-1.5+i*.3,1.41,6.67,.31,.09,.51,0,i%3?RURAL.tile:'#67736a']);
  batch(group,'market-stone-steps',box,steps);
  batch(group,'village-wall-rubble-footing',stone,base);
  batch(group,'village-lime-wall',box,wall);batch(group,'village-grey-wall-cap',box,cap);
  // 收摊后桌下叠板、捆竹与卷起的麻布可见；不新增操作。
  for(let i=0;i<4;i++)bundles.push([3.43,.06+i*.045,1.19,.94,.043,.25,i*.01,'#8d795b']);
  batch(closedGoods,'closed-market-stacked-boards',box,bundles);
  const bamboo=[];
  for(let i=0;i<5;i++)segment(bamboo,[2.76+i*.043,.13,1.10],[3.90,.13+(i%2)*.04,1.24+i*.025],.024);
  batch(closedGoods,'closed-market-tied-bamboo',pole,bamboo);
  batch(closedGoods,'closed-market-rolled-hessian',pole,[[1.89,.72,.06,.11,.74,.11,
    new kit.THREE.Quaternion().setFromAxisAngle(new kit.THREE.Vector3(0,0,1),Math.PI/2),'#baa780']]);
}


// 远景只建立一层空间关系，不创建门、操作点或可进入的房屋。
function villageHouseFragment(kit,parent,{x,z,w=4.8,d=3.0,h=2.1,yaw=0,name='neighbour-house'}) {
  const {THREE,box,roof,batch}=kit;
  const group=new THREE.Group();group.name=name;group.position.set(x,0,z);group.rotation.y=yaw;parent.add(group);
  const plaster=[],footing=[],wood=[],tiles=[],patches=[];
  // 灰白墙、砖石脚和小木窗。以南方普通村屋的材料接现有主屋。
  plaster.push([0,h/2+.12,0,w,h,d,0,RURAL.chalk]);
  for(let i=0;i<Math.ceil(w/.65);i++){
    const px=-w/2+.32+i*.65;
    footing.push([px,.13,-d/2-.016,.62,.26,.20,.015*Math.sin(i),'#92978c']);
    footing.push([px,.13,d/2+.016,.62,.26,.20,.015*Math.sin(i+1),'#989c8c']);
  }
  for(const side of [-1,1]){
    footing.push([side*(w/2+.016),.13,0,.20,.26,d,0,'#969b8c']);
    wood.push([side*w*.27,1.15,-d/2-.035,.66,.78,.052,0,'#7c735e']);
    wood.push([side*w*.27,1.15,-d/2-.069,.51,.62,.024,0,'#a09a7b']);
    for(let i=0;i<3;i++)wood.push([side*w*.27-.17+i*.17,1.15,-d/2-.086,.019,.64,.024,0,'#6d6d58']);
  }
  // 瓦檐和屋脊只做远景尺度；少量露砖使旧屋的墙脚有使用痕迹。
  const eaveY=h+.20,rise=.72;
  batch(group,'village-grey-gable-roof',roof,[[0,eaveY,0,w+.48,rise,d+.50,0,RURAL.tile]],{shadows:true});
  tiles.push([0,eaveY+rise+.025,0,w+.53,.075,.12,0,'#4e5a58']);
  for(const side of [-1,1])tiles.push([0,eaveY+.012,side*(d+.5)/2,w+.52,.075,.09,0,'#69736a']);
  // 两坡各 4 道低对比瓦垄，避免在背景重复整屋的高密度瓦片。
  for(const side of [-1,1])for(let i=1;i<5;i++){
    const t=i/5;
    tiles.push([0,eaveY+rise*(1-t)+.012,side*(d+.5)*t/2,w+.48,.018,.034,0,'#737d72']);
  }
  for(const [px,pz] of [[-w*.34,-d/2-.025],[w*.37,-d/2-.026]]){
    patches.push([px,.32,pz,.42,.16,.012,0,'#aba58d']);
    for(let i=0;i<3;i++)patches.push([px-.12+i*.12,.29+(i%2)*.08,pz-.009,.10,.065,.013,0,i%2?'#938474':'#a2957d']);
  }
  batch(group,'neighbour-plaster',box,plaster,{shadows:true});
  batch(group,'neighbour-stone-foot',box,footing);
  batch(group,'neighbour-wood-window',box,wood);
  batch(group,'neighbour-roof-ridge',box,tiles);
  batch(group,'old-plaster-and-brick',box,patches);
  return group;
}

// 低邻屋只换外观分件，中心和墙沿沿用原院后景；门窗不接交互或寻路。
function huizhouLaneHouse(kit,parent,{x,z,w,d,h,name}) {
  const {THREE,box,roof,pole,batch,segment}=kit;
  const group=new THREE.Group();group.name=name;group.position.set(x,0,z);parent.add(group);
  const wall='#e0dbce', west='#d8d3c3', timber='#77614b', aged='#a6a08f';
  const plaster=[], footing=[], wood=[], caps=[], channels=[];
  const westX=-w/2, frontZ=-d/2, eaveY=h+.12, rise=.69, foundation=.28;
  const wallBox=(x,y,z,sx,sy,sz,color=wall)=>plaster.push([x,y,z,sx,sy,sz,0,color]);
  const longWall=(left,right,lo,hi,centerZ=frontZ+.095,tone=wall)=>
    wallBox((left+right)/2,(lo+hi)/2,centerZ,right-left,hi-lo,.19,tone);
  const westWall=(near,far,lo,hi)=>wallBox(westX+.09,(lo+hi)/2,(near+far)/2,.18,hi-lo,far-near,west);
  // 窗洞各有半掌深的木套和暗内侧，用分段墙把洞真正留出来。
  const frontWindows=[-1.48,.84];
  const opening=.49, bottom=1.03, top=1.62;
  longWall(-w/2,w/2,foundation,bottom);
  longWall(-w/2,w/2,top,eaveY);
  let last=-w/2;
  for(const center of frontWindows){
    longWall(last,center-opening/2,bottom,top);
    last=center+opening/2;
  }
  longWall(last,w/2,bottom,top);
  longWall(-w/2,w/2,foundation,eaveY,d/2-.095,'#d5cfc0');
  wallBox(w/2-.095,(eaveY+foundation)/2,0,.19,eaveY-foundation,d-.38,'#dcd7ca');
  const westWindow=.25;
  westWall(-d/2+.19,d/2-.19,foundation,bottom+.15);
  westWall(-d/2+.19,d/2-.19,top+.15,eaveY);
  westWall(-d/2+.19,westWindow-opening/2,bottom+.15,top+.15);
  westWall(westWindow+opening/2,d/2-.19,bottom+.15,top+.15);
  function frame(place,cx,lo,hi){
    const put=(u,y,v,a,b,c,color)=>wood.push(place(cx+u,y,v,a,b,c,color));
    const mid=(lo+hi)/2;
    put(0,mid,-.108,opening,hi-lo,.022,'#3d3d36');
    for(const sign of [-1,1]){
      put(sign*(opening/2-.027),mid,-.017,.054,hi-lo,.073,timber);
      put(0,sign<0?lo+.035:hi-.029,-.016,opening,.066,.078,timber);
    }
    for(const u of [-.125,0,.125])put(u,mid,-.038,.026,hi-lo-.10,.035,'#685744');
    put(0,mid-.03,-.025,opening-.08,.027,.04,'#695745');
    put(0,lo-.029,.007,opening+.12,.063,.20,aged);
  }
  for(const cx of frontWindows)frame((u,y,v,a,b,c,color)=>[u,y,frontZ-v,a,b,c,0,color],cx,bottom,top);
  frame((u,y,v,a,b,c,color)=>[westX-v,y,u,c,b,a,0,color],westWindow,bottom+.15,top+.15);
  for(const side of [-1,1]){
    footing.push([0,.14,side*d/2,w,.28,.18,0,'#88877b']);
    footing.push([side*w/2,.14,0,.17,.28,d-.04,0,'#88877b']);
    for(let row=0;row<2;row++){
      for(let i=0;i<12;i++){
        const cell=w/12, offset=row ? .105 : 0, left=-w/2+i*cell+offset;
        const width=Math.min(cell-.026,w/2-left-.008);
        if(width>0)footing.push([left+width/2,.067+row*.132,side*(d/2+.019),width,.113,.153,0,
          ['#999789','#a5a394','#898a7e'][(i+row*2+(side>0?1:0))%3]]);
      }
      for(let i=0;i<7;i++){
        const cell=d/7,left=-d/2+i*cell+(row ? .09 : 0), depth=Math.min(cell-.027,d/2-left-.024);
        if(depth>0)footing.push([side*(w/2+.014),.068+row*.132,left+depth/2,.153,.113,depth,0,
          ['#939081','#a19e91','#858779'][(i+row+(side>0?1:0))%3]]);
      }
    }
  }
  // 西端每个水平墙肩都超过相应坡瓦，主坡从墙内缘起，东端保留普通短檐。
  const roofWest=westX+.07, roofEast=w/2+.21, endDepth=d/2+.21;
  const roofWidth=roofEast-roofWest, roofCenter=(roofEast+roofWest)/2;
  batch(group,'lane-neighbour-slate-roof',roof,
    [[roofCenter,eaveY,0,roofWidth,rise,endDepth*2,0,'#535a59']],{shadows:true});
  caps.push([roofCenter,eaveY+rise+.028,0,roofWidth+.04,.065,.123,0,'#424b4b']);
  for(const side of [-1,1]){
    caps.push([roofCenter,eaveY+.01,side*endDepth,roofWidth,.05,.075,0,'#535a56']);
    for(let i=0;i<27;i++){
      const x=roofWest+.1+i*(roofWidth-.2)/26;
      segment(channels,[x,eaveY+rise+.019,side*.07],[x,eaveY+.024,side*endDepth],.022,
        ['#5d6460','#626964','#575e5b','#606763'][i%4]);
    }
  }
  const breaks=[-1,-.32,.32,1].map(v=>v*d/2);
  for(let i=0;i<3;i++){
    const lo=breaks[i],hi=breaks[i+1],mid=(lo+hi)/2;
    const nearest=Math.max(lo,Math.min(hi,0));
    const top=eaveY+rise*(1-Math.abs(nearest)/endDepth)+(i===1?.21:.13);
    wallBox(westX,(eaveY+top)/2,mid,.174,top-eaveY,hi-lo,west);
    caps.push([westX,top+.033,mid,.241,.064,hi-lo+.058,0,'#555b55']);
    const n=Math.ceil((hi-lo)/.16);
    for(let tile=0;tile<n;tile++){
      const z=lo+(hi-lo)*(tile+.5)/n;
      segment(channels,[westX-.12,top+.06,z],[westX+.12,top+.06,z],.033,
        ['#454c49','#535b56','#4d5651'][(tile+i)%3]);
    }
  }
  batch(group,'lane-neighbour-slow-aged-lime',box,plaster,{shadows:true});
  batch(group,'lane-neighbour-two-stone-courses',box,footing);
  batch(group,'lane-neighbour-recessed-timber-windows',box,wood);
  batch(group,'lane-neighbour-ridge-and-endwall-caps',box,caps);
  batch(group,'lane-neighbour-roof-watercourses-and-cap-tiles',pole,channels);
  return group;
}

// 与高屋隔一条缝。正面分出门洞，侧墙只用随坡收起的普通山尖。
function lowLaneHouse(kit,parent,{x,z,w,d,h}) {
  const {THREE,box,roof,pole,batch,segment}=kit;
  const group=new THREE.Group();group.name='yard-neighbour-low-eaves';group.position.set(x,0,z);parent.add(group);
  const face=-d/2, wall='#d9d1c1', timber='#73604a', stone='#929085';
  const doorX=-.81, doorW=.71, head=1.57, foot=.23, rise=.52;
  const walls=[], stones=[], detail=[], tiles=[];
  const front=(from,to,lo,hi,color=wall)=>walls.push([(from+to)/2,(lo+hi)/2,face+.094,to-from,hi-lo,.188,0,color]);
  front(-w/2,doorX-doorW/2,foot,h);
  front(doorX+doorW/2,w/2,foot,h);
  front(doorX-doorW/2,doorX+doorW/2,head,h,'#d7cebc');
  walls.push([0,(h+foot)/2,d/2-.09,w,h-foot,.18,0,'#ccc3b1']);
  for(const side of [-1,1])walls.push([side*(w/2-.09),(h+foot)/2,0,.18,h-foot,d-.35,0,'#d1c8b8']);
  // 矮屋本身不让进入；隔着实门套能看见退进去的木板门，台阶压在石脚上。
  detail.push([doorX,(head+foot)/2,face+.103,doorW,head-foot,.07,0,'#665344']);
  for(let i=0;i<4;i++)detail.push([doorX+(i-1.5)*.135,(head+foot)/2,face+.064,.014,head-foot-.053,.018,0,'#7c6750']);
  for(const side of [-1,1])detail.push([doorX+side*(doorW/2+.046),(head+foot)/2,face-.022,.101,head-foot,.14,0,'#aaa294']);
  detail.push([doorX,head+.044,face-.032,doorW+.222,.10,.16,0,'#a59e90']);
  detail.push([doorX+.09,.89,face+.043,.047,.074,.031,0,'#a89069']);
  stones.push([doorX,.105,face-.16,doorW+.29,.21,.43,0,'#a3a094']);
  for(let i=0;i<13;i++){
    const width=w/13, px=-w/2+(i+.5)*width;
    stones.push([px,.111,face-.012,width-.014,.22,.2,0,i%3?stone:'#a29d8e']);
  }
  for(const side of [-1,1])stones.push([side*(w/2-.01),.115,0,.18,.23,d,0,stone]);
  // 门旁窄窗和一小块补过的露石保留使用痕迹；屋檐不加现代檐槽。
  detail.push([1.05,1.085,face-.018,.48,.54,.044,0,timber]);
  detail.push([1.05,1.085,face-.046,.38,.44,.02,0,'#625e4b']);
  for(const dx of [-.11,0,.11]) detail.push([1.05+dx,1.085,face-.059,.026,.44,.02,0,'#8a7659']);
  detail.push([1.05,.816,face-.059,.57,.068,.24,0,stone]);
  for(let i=0;i<5;i++) detail.push([.7+i*.134,.335+(i%2)*.058,face-.005,.12,.063,.018,0,['#b8aa94','#b2a791','#b9ab9a'][i%3]]);
  batch(group,'low-lane-aged-wall',box,walls,{shadows:true});
  batch(group,'low-lane-stone-and-threshold',box,stones);
  batch(group,'low-lane-wood-and-window',box,detail);
  const topWidth=w+.42, topDepth=d+.57;
  batch(group,'low-lane-grey-roof',roof,[[0,h,0,topWidth,rise,topDepth,0,'#535954']],{shadows:true});
  const gable=new THREE.BufferGeometry();
  gable.setAttribute('position',new THREE.Float32BufferAttribute([
    -w/2,h,-d/2,-w/2,h+rise,0,-w/2,h,d/2, w/2,h,d/2,w/2,h+rise,0,w/2,h,-d/2,
  ],3));gable.computeVertexNormals();
  batch(group,'low-lane-gable-under-roof',gable,[[0,0,0,1,1,1,0,'#cfc6b6']],{material:kit.foliage});
  for(const side of [-1,1])for(let i=0;i<23;i++){
    const px=-topWidth/2+.10+i*(topWidth-.2)/22;
    segment(tiles,[px,h+rise+.012,side*.07],[px,h+.018,side*topDepth/2],.022,i%7?'#626861':'#777a6d');
  }
  batch(group,'low-lane-spaced-tile-rolls',pole,tiles);
  batch(group,'low-lane-ridge-and-fascias',box,[[0,h+rise+.029,0,topWidth+.04,.065,.125,0,'#424944'],
    ...[-1,1].map(sign=>[0,h+.006,sign*topDepth/2,topWidth,.062,.08,0,'#5d5d50'])]);
  return group;
}

function addYardVillageEdge(kit,group,huizhou) {
  const {box,stone,batch,painter}=kit;
  // 邻屋在原地图 z=12 边界以外，村巷在其墙脚转弯。
  const house={x:1.8,z:15.1,w:5.4,d:3.15,h:2.15,name:'yard-neighbour-beyond-lane'};
  if(huizhou){
    huizhouLaneHouse(kit,group,house);
    lowLaneHouse(kit,group,{x:7.45,z:15.2,w:4.35,d:2.6,h:1.73});
  }
  else villageHouseFragment(kit,group,house);
  const bases=[],wall=[],caps=[];
  for(let i=0;i<13;i++)bases.push([-2.8+i*.68,.12,12.92,.64,.24,.32,0,i%3?'#979c8c':'#a6a592']);
  wall.push([1.35,.57,12.94,8.9,.88,.23,0,'#c9c8b5']);
  wall.push([-3.1,.47,14.4,.24,.7,2.8,0,'#c9c8b5']);
  for(let i=0;i<29;i++)caps.push([-2.94+i*.31,1.04,12.94,.32,.07,.35,0,RURAL.tile]);
  batch(group,'yard-village-lane-stone-foot',box,bases);
  batch(group,'yard-neighbour-low-wall',box,wall);
  batch(group,'yard-neighbour-wall-caps',box,caps);
  const lane=painter(group,'village-lane-beyond-yard');
  lane.trail([[-9,12.55],[-3.8,12.35],[2.4,12.45],[8,12.15],[15,11.8]],.55,RURAL.earth,.004,.90,24);
  lane.trail([[-3.8,12.35],[-3.85,15.5],[-3.7,20]],.43,RURAL.earth,.005,.85,12);
  if(huizhou){
    lane.trail([[11.0,12.17],[9.2,13.13],[7.1,13.4],[6.64,13.68]],.42,'#b2a18b',.006,.76,16);
    lane.patch(6.66,13.36,1.3,.56,'#92918b',.38,.007,-.04);
    const courtyard=[];
    for(let i=0;i<29;i++){
      const x=6.63+Math.sin(i*12.3)*(1+(i%3)*.13),z=13.45+Math.cos(i*5.1)*.31;
      courtyard.push([x,.019,z,.045+(i%4)*.028,.026,.037+(i%3)*.020,i*.44,i%2?'#99998d':'#ada897']);
    }
    batch(group,'lane-shaded-stone-courtyard',stone,courtyard);
  }
  lane.finish();
  // 屋外路基的几块石头成一组，不围着画面均匀排装饰。
  batch(group,'lane-corner-rubble',stone,[[-3.6,.055,12.7,.23,.08,.18,.3,'#9ea28e'],[-3.9,.04,12.78,.17,.06,.14,.7,'#a6a78f']]);
}

function addCreekFieldEdge(kit,group) {
  const {stone,pole,crown,batch,segment,painter}=kit;
  // 田埂在对岸 x>7.4，既有可操作范围止于 x=6。
  const field=painter(group,'far-bank-field-and-earth-ridge');
  field.patch(10.1,-2.2,3.05,4.1,'#9a9f77',.67,.004,-.12);
  field.trail([[8.25,-14],[8.1,-6],[8.65,-1],[8.18,5],[8.65,14]],.23,RURAL.earth,.028,.95,32);
  field.trail([[8.6,-1],[10.5,-.5],[14,.1]],.18,RURAL.earth,.029,.85,16);
  field.trail([[8.1,-6],[10.4,-5.6],[14,-5.9]],.15,'#818e63',.026,.8,16);
  field.finish();
  const rocks=[],leaves=[],stems=[];
  for(const [z,size] of [[-6.8,1.0],[-2.6,.85],[1.6,1.1],[5.8,.72]]){
    const edge=farEdgeX(z);
    for(let i=0;i<5;i++){
      const xx=edge+.20+(i%2)*.31,zz=z+(i-2)*.23;
      rocks.push([xx,.07+(i%3)*.025,zz,.17+(i%3)*.065,.08+(i%2)*.05,.16+(i%2)*.08,i,'#939b87']);
    }
    for(const [dx,dz,h] of [[.6,0,.7],[1,.25,.52],[.45,-.48,.42]]){
      segment(stems,[edge+dx,.04,z+dz],[edge+dx+.05,h*.85,z+dz],.028,'#7e7c5b');
      leaves.push([edge+dx,h*.78,z+dz,.48*size,.30*size,.44*size,dz,
        dx>.8?'#8b9c70':'#71896a']);
    }
  }
  batch(group,'far-bank-rock-clusters',stone,rocks);
  batch(group,'far-bank-shrub-stems',pole,stems);
  batch(group,'far-bank-shrub-groups',kit.crown,leaves,{shadows:true});
}

function addMarketOldHouse(kit,group) {
  // 旧屋的近侧墙也在 x=6 界外；镜头只读到一截墙、木窗和灰瓦檐。
  villageHouseFragment(kit,group,{x:8.95,z:2.35,w:4.2,d:3.2,h:1.95,yaw:-.07,name:'market-old-house-outside-map'});
  const {box,batch}=kit;
  batch(group,'market-old-yard-return-wall',box,[[6.65,.49,4.8,.24,.98,2.5,0,'#cac9b7'],[6.65,1.02,4.8,.39,.065,2.58,0,RURAL.tile]]);
}
