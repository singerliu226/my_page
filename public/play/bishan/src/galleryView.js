import { backroadY } from './backroadData.js';

export const GALLERY = Object.freeze({
  id:'porch-seat', stand:Object.freeze({x:1.125,z:9.375}), reach:.29,
  // 长凳 .39 m 高。镜头从凳前站高落到坐着的眼高，脚点仍留在凳前。
  eye:Object.freeze([1.63,1.025,9.28]), target:Object.freeze([-15,.25,-5.5]),
});
export const GALLERY_OBSTACLES=Object.freeze([
  {x0:1.39,x1:1.82,z0:8.49,z1:9.80},
  {x0:.44,x1:.72,z0:9.42,z1:9.72},
  {x0:.44,x1:.72,z0:8.63,z1:8.92},
]);
export function galleryFloorY(x,z,y=backroadY('village',x,z)){
  const width=Math.min(1,Math.max(0,Math.min((x-.44)/.15,(1.96-x)/.15)));
  const rise=Math.min(1,Math.max(0,(10.25-z)/.56));
  return z>6.76 ? y+.044*width*rise : y;
}
export const GALLERY_CREEK = [[-9.65,-42],[-10.5,-22],[-8.85,-8],[-8.82,0],[-9.24,4.9],[-8.6,10]];
const seed=(from)=>()=>((from=(Math.imul(from,1664525)+1013904223)>>>0)/4294967296);

export function makeGallery(T,kit,parent,textures) {
  const {box,stone,crown,pole,roof,leaf,batch,segment,painter}=kit;
  const g=new T.Group(), lands=new T.Group(), porch=new T.Group(), bench=new T.Group();
  g.name='看田敞廊';lands.name='隔溪的田与山';porch.name='旧砖台和木廊';bench.name='檐下长凳';
  g.add(lands,porch);porch.add(bench);parent.add(g);
  const ground=backroadY('village',1.2,9.1);
  const lampTone='#dec58b';
  const mat=(color,extra={})=>new T.MeshStandardMaterial({color,roughness:1,...extra});
  const piece=(group,geo,m,x,y,z,w,h,d,yaw=0)=>{
    const o=new T.Mesh(geo,m);o.position.set(x,y,z);o.rotation.y=yaw;o.scale.set(w,h,d);o.receiveShadow=true;
    group.add(o);return o;
  };
  const wood=mat('#75604a'), tile=mat('#747e76',{map:textures.roof,side:T.DoubleSide});
  const benchTop=piece(bench,box,wood,1.57,ground+.353,9.23,.325,.071,1.27);
  benchTop.userData.pickId=GALLERY.id;bench.userData.pickId=GALLERY.id;
  const brickColors=['#a59f8c','#b0a792','#979686','#a39f90','#b7ad98'];
  const bricks=[], beams=[], feet=[], wear=[];
  for(let xi=0;xi<4;xi++)for(let zi=0;zi<8;zi++){
    const z=6.94+zi*.40,x=.615+xi*.349;
    bricks.push([x,ground+.005,z,.341,.079,.393,(xi===0?(zi%3-1)*.022:0),brickColors[(xi*5+zi*3+zi%2)%5]]);
  }
  for(const z of [6.90,9.57])for(const x of [.58,1.91]){
    feet.push([x,ground+.11,z,.267,.23,.239,.04,'#929182']);
    beams.push([x,ground+1.075,z,.128,1.78,.139,(x-1)*.034,'#5d4e3c']);
    beams.push([x,ground+1.94,z,.147,.23,.153,0,'#76604a']);
  }
  // 午后常扶的木沿在廊内，不横过进出用的干石阶。
  feet.push([.58,ground+.108,8.78,.22,.216,.218,.02,'#8b8a77']);
  beams.push([.58,ground+.965,8.78,.116,1.76,.121,0,'#695641']);
  beams.push([.52,ground+.44,7.85,.20,.077,1.98,0,'#76634b']);
  beams.push([.51,ground+.221,7.963,.074,.39,.078,0,'#665741']);
  for(const x of [.55,1.91])beams.push([x,ground+1.94,8.42,.14,.183,3.25,0,'#5d4d3b']);
  for(let z=6.9;z<=9.98;z+=.306){
    const row=[1.24,ground+2.01,z,1.55,.088,.064,0,'#806951'];
    beams.push(row);
  }
  for(const z of [8.79,9.66]){
    beams.push([1.56,ground+.19,z,.19,.33,.122,0,'#6b5a45']);
  }
  beams.push([1.65,ground+.16,9.21,.078,.10,1.09,0,'#645643']);
  // 旧漆和刮痕只在常踩、常扶的一侧。
  for(let i=0;i<14;i++){
    wear.push([1.48+(i%3)*.046,ground+.390,8.68+i*.079,.011,.004,.093+(i%4)*.032,-.03,i%3?'#8d7559':'#9e8364']);
  }
  bricks.push([1.08,ground-.009,10.12,1.13,.051,.28,0,'#a69d8a']);
  batch(porch,'旧砖、低台阶',box,bricks);
  batch(porch,'木柱、梁和凳脚',box,beams,{shadows:true});
  batch(porch,'受潮的柱脚',box,feet);
  batch(bench,'凳板上磨亮的纹路',box,wear);
  const white=mat('#d2cbb8',{map:textures.wall});
  const wall=piece(porch,box,white,2.04,ground+.33,8.42,.13,.66,3.18);
  wall.castShadow=true;
  batch(porch,'灰墙下沿的旧石',box,[
    [1.966,ground+.082,8.42,.135,.16,3.18,0,'#888978'],
    [1.979,ground+.61,7.46,.15,.091,1.08,0,'#939380'],
  ]);
  const slab=piece(porch,roof,tile,1.235,ground+2.02,8.42,3.51,.36,1.84,Math.PI/2);
  slab.castShadow=true;
  const shafts=[];
  for(let i=0;i<25;i++){
    const z=6.69+i*.145;
    for(const side of [-1,1])segment(shafts,[1.235+side*.022,ground+2.367,z],[1.235+side*.944,ground+2.011,z],
      .016,i%5===0?'#6b7771':'#53605b');
  }
  segment(shafts,[1.235,ground+2.39,6.66],[1.235,ground+2.39,10.21],.046,'#4b574f');
  batch(porch,'瓦沟与一道瓦脊',pole,shafts);
  const frameWear=painter(g,'廊头常走的干脚面');
  frameWear.trail([[.93,10.53],[.93,10.04],[1.12,9.43]],.39,'#b0a38a',ground+.021,.82,12);
  frameWear.finish();

  // 旧车沿墙停，轮胎、脚撑都压在廊内砖面。
  const bike=new T.Group();bike.name='靠柱的旧自行车';bike.position.set(1.437,ground+.046,7.65);bike.rotation.y=-1.42;porch.add(bike);
  const W=[-.49,.315,0],H=[.33,.685,0],E=[.49,.315,0],C=[-.075,.33,0],S=[-.216,.649,0];
  const parts=[];
  const metal=mat('#a09980'), tire=mat('#3a4037');
  for(const [x,y,z] of [W,E]){
    piece(bike,new T.TorusGeometry(.296,.019,8,36),tire,x,y,z,1,1,1);
    piece(bike,new T.TorusGeometry(.274,.009,6,36),metal,x,y,z,1,1,1);
    for(let i=0;i<14;i++){
      const a=i*Math.PI/7;
      segment(parts,[x,y,z],[x+.273*Math.cos(a),y+.273*Math.sin(a),z],.0021,'#8b8776');
    }
  }
  for(const [a,b,r] of [[W,C,.016],[W,S,.014],[C,S,.020],[S,H,.018],[C,H,.021],[H,E,.016]])segment(parts,a,b,r,'#4b6360');
  const rod=(a,b,r,col='#8e8876')=>segment(parts,a,b,r,col);
  rod(H,[.335,.814,0],.014);rod(S,[-.23,.699,0],.018);rod([-.26,.379,.024],[-.35,.006,.174],.013);
  for(const s of [-1,1]){
    rod([.335,.814,0],[.285,.827,s*.188],.013);
    rod([.285,.827,s*.139],[.252,.826,s*.226],.019,'#544c3c');
    rod(W,[-.49,.66,s*.077],.009);rod([-.65,.667,s*.078],[-.27,.663,s*.08],.012);
    rod(C,[-.14+s*.071,.27,s*.082],.011);
  }
  batch(bike,'车架、轮辐、脚撑',pole,parts);
  piece(bike,crown,mat('#4e4535'),-.23,.70,0,.118,.043,.076);
  // 杯底留下的圆印和一盏老式檐灯跟着同一根柱。
  piece(porch,new T.TorusGeometry(.039,.005,5,20).rotateX(-Math.PI/2),mat('#9a8366'),.51,ground+.483,8.16,1,1,1);
  const warm=mat('#b4a688',{emissive:lampTone,emissiveIntensity:0});
  piece(porch,new T.CylinderGeometry(.047,.04,.119,10),warm,1.91,ground+1.71,9.67,1,1,1);
  piece(porch,new T.ConeGeometry(.114,.047,12),mat('#646555'),1.912,ground+1.79,9.67,1,1,1);
  const light=new T.PointLight('#efc694',0,4.2,2);
  light.position.set(1.86,ground+1.615,9.65);porch.add(light);

  const rand=seed(90271);
  const farMat=mat('#fff',{vertexColors:true,side:T.DoubleSide});
  const rgb=new T.Color();
  function surface(name, uCount,vCount, point, group=lands) {
    const positions=[], colors=[], indices=[];
    for(let j=0;j<=vCount;j++)for(let i=0;i<=uCount;i++){
      const [x,y,z,c,bright=1]=point(i/uCount,j/vCount);
      positions.push(x,y,z);rgb.set(c).multiplyScalar(bright);colors.push(rgb.r,rgb.g,rgb.b);
      if(i&&j){const d=j*(uCount+1)+i, b=d-uCount-1, a=b-1,c=d-1;indices.push(a,c,b,b,c,d);}
    }
    const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(positions,3));
    geo.setAttribute('color',new T.Float32BufferAttribute(colors,3));geo.setIndex(indices);geo.computeVertexNormals();
    const mesh=new T.Mesh(geo,farMat);mesh.name=name;mesh.receiveShadow=true;group.add(mesh);return mesh;
  }
  const level=(x,z)=> .086+Math.max(0,(-x-14)*.032)+.045*Math.sin(z*.15+x*.07);
  surface('西岸接出去的土坡',20,32,(u,v)=>{
    const x=-13.1-u*79,z=-56+v*114;
    return [x,level(x,z)-.029,z,'#7d8b62',.94+.095*rand()];
  });
  const colors=['#8f9e62','#869662','#9da56b','#82976b','#8b9c63','#9eaa74','#8e9f73'];
  const stalks=[], banks=[];
  for(let j=0;j<9;j++)for(let i=0;i<7;i++){
    const z=-38+j*8.45+(i%2?.9:0),x=-14.0-i*6.6;
    const deep=5.45+.61*rand(), wide=6.98+.73*rand();
    const color=colors[(i*3+j*2)%colors.length];
    surface('一块稻田',5,7,(u,v)=>{
      const xx=x-u*deep+Math.sin(v*Math.PI*2+i)*.22,zz=z+v*wide+u*.32;
      return [xx,level(xx,zz)+.012,zz,color,.88+.18*rand()];
    });
    banks.push([x-deep-.12,level(x-deep,z+wide/2)+.011,z+wide/2+.01,.25,.086,wide+.35,.032,'#94a06c']);
    banks.push([x-deep/2,level(x-deep/2,z)+.032,z+.025,deep+.36,.08,.23,-.042,'#a4a57a']);
    if(i>3)continue;
    for(let u=.42;u<deep-.2;u+=.52)for(let v=.4;v<wide-.24;v+=.52){
      const xx=x-u+.19*(rand()-.5),zz=z+v+.17*(rand()-.5);
      const h=.17+rand()*.22,t=.65+rand()*.40;
      stalks.push([xx,level(xx,zz)+.012,zz,.27*t,h,.27*t,rand()*6.28,
        rand()<.46?'#879950':i>1?'#94a36a':'#a1ad5d']);
    }
  }
  batch(lands,'稻行的起伏',leaf,stalks,{material:kit.foliage});
  batch(lands,'横田埂和分界',box,banks);
  const track=painter(lands,'西岸旧干埂');
  for(const [x,z,w,d] of [[-14.5,1,.75,9],[-24,9,10,.53],[-37,-2,16,.38],[-22,-15,5,.55]]){
    track.patch(x,z,w,d,'#a99d76',.85,level(x,z)+.064,.012);
  }
  track.finish();
  const homes=new T.Group(), farWindows=[];lands.add(homes);
  for(const [x,z,w,d,h] of [[-21.3,-15.1,2.9,2.0,1.51],[-24.1,-11.2,2.5,1.83,1.43],[-23.35,-17.44,2.7,1.8,1.18],
    [-37.1,-11.25,2.75,1.81,1.50],[-40.4,-10.05,2.37,1.81,1.30],[-49.90,10,3.04,2.32,1.67]]){
    const house=new T.Group(), wallY=level(x,z);
    house.position.set(x,wallY,z);house.rotation.y=-.35;homes.add(house);
    piece(house,box,white,0,h*.48,0,w,h,d);piece(house,box,mat('#908e7e'),0,.055,0,w+.06,.16,d+.05);
    piece(house,roof,tile,0,h,0,w+.22,d*.36,d+.19);
    for(const [rise,span] of [[.19,d+.09],[.36,d*.68],[.58,d*.28]]){
      piece(house,box,white,w/2-.052,h+rise*.46,0,.18,rise,span);
      piece(house,box,mat('#56645d'),w/2-.05,h+rise,.0,.24,.066,span+.052);
    }
    piece(house,box,wood,w*.5+.03,.77,d*.16,.055,.28,.43);
    if(x>-25&&z>-13){
      const glow=mat('#8d7352',{emissive:'#ecb779',emissiveIntensity:0});
      piece(house,box,glow,w*.5+.064,.77,d*.16,.016,.18,.30);
      farWindows.push(glow);
    }
  }
  const trees=[], branches=[];
  for(let i=0;i<96;i++){
    const x=-28-rand()*46,z=-45+rand()*95,y=level(x,z);
    if(i<30&&z>-9&&z<14)continue;
    const w=.65+rand()*1.1;
    trees.push([x,y+1.35*w,z,w,.78*w,w,i,['#607b58','#718758','#778a60','#69855d'][i%4]]);
    if(i%4!==1)branches.push([x,y+.48*w,z,.12*w,1.24*w,.11*w,i,'#74715a']);
  }
  batch(lands,'田背后成片的树冠',crown,trees);
  batch(lands,'田边树干',pole,branches);
  for(const [layer,base,tone,height] of [[0,-52,'#7a997b',10.5],[1,-66,'#87a69b',13.7],[2,-88,'#a1b4ae',16.5]]){
    surface('后山第 '+(layer+1)+' 道山线',18,82,(u,v)=>{
      const z=-87+v*173, x=base+14*(2*u-1)+3.65*Math.sin(z*.08+layer);
      const rise=.55+.16*Math.cos(z*.066+layer*.85)+.12*Math.sin(z*.151+1+layer*.34)+.10*Math.cos(z*.094+layer);
      return [x,.69+Math.pow(Math.sin(u*Math.PI),1.52)*rise*height,z,tone,.97+.075*rand()];
    });
  }
  // 下游看老石拱桥的侧面。桥圈以内没有封面，水能从桥肚下看过去。
  const archX=-8.89, archZ=-2.5, half=2.65, wallThick=1.45;
  const arch=[], mortar=[], top=[];
  for(let i=0;i<=26;i++){
    const u=(i-13)/13,x=archX+u*half,span=Math.sqrt(Math.max(0,1-u*u));
    const outer=.16+.77*span,inner=-.32+.93*span;
    for(const side of [-1,1])arch.push(x,inner,archZ+side*wallThick/2,x,outer,archZ+side*wallThick/2);
    if(i%2===0)for(const side of [-1,1]){
      mortar.push([x,(outer+inner)/2,archZ+side*(wallThick/2+.008),.026,outer-inner,.016,0,'#797c6c']);
    }
    if(i<26){
      const next=.16+.77*Math.sqrt(Math.max(0,1-((i-12)/13)**2));
      const ox=archX+(i-12.5)/13*half, avg=(outer+next)*.5;
      top.push([ox,avg+.025,archZ,.216,.092,wallThick+.14,0,i%3?'#a5a292':'#998f7e']);
      for(const s of [-1,1])top.push([ox,avg+.12,archZ+s*.76,.216,.16,.18,.00,'#9a9b8c']);
    }
  }
  const archIndices=[];
  for(let j=0;j<26;j++){
    const a=j*4,b=a+4;
    archIndices.push(a,b,a+1,a+1,b,b+1,a+2,a+3,b+2,a+3,b+3,b+2,a,a+2,b,a+2,b+2,b);
  }
  const archGeometry=new T.BufferGeometry();archGeometry.setAttribute('position',new T.Float32BufferAttribute(arch,3));
  archGeometry.setIndex(archIndices);archGeometry.computeVertexNormals();
  const archMesh=new T.Mesh(archGeometry,mat('#a9a596',{side:T.DoubleSide}));archMesh.name='老石桥拱圈';lands.add(archMesh);
  batch(lands,'桥背的石缝与护边',box,[...mortar,...top]);
  batch(lands,'两岸桥脚和浅滩',stone,[
    [-6.09,.2,-2.53,.53,.34,.79,.21,'#92917f'],[-11.62,.23,-2.58,.49,.40,.79,.44,'#908c7a'],
    [-6.43,-.11,.28,.55,.30,.46,.1,'#949688'],[-6.81,-.09,1.0,.32,.20,.41,.1,'#a3a494'],
  ]);
  const bankPaint=painter(g,'廊口到浅岸的旧石沿');
  bankPaint.trail([[-1.3,8.9],[-3.8,8.24],[-5.68,6.17],[-6.03,4.75]],.39,'#9a9676',.092,.59,20);
  bankPaint.finish();
  const fore=[];
  const reeds=[], heads=[];
  const grassClump=new T.BufferGeometry();
  const blades=[];
  for(const a of [.33,1.92,3.48,5.04]){
    const u=Math.cos(a),v=Math.sin(a),w=.044;
    const b1=[-v*w,0,u*w],b2=[v*w,0,-u*w];
    const p=[u*.23-v*w,.57,v*.23+u*w],q=[u*.23+v*w,.57,v*.23-u*w];
    const tip=[u*.57,1,v*.57];
    blades.push(...b1,...b2,...p,...p,...b2,...q,...p,...q,...tip);
  }
  grassClump.setAttribute('position',new T.Float32BufferAttribute(blades,3));grassClump.computeVertexNormals();
  for(let i=0;i<99;i++){
    const z=-8+rand()*21,x=-6.86+rand()*1.6,y=.09,h=.23+rand()*.63;
    if(x<-6.59&&z>-2.95&&z<-1.65)continue;
    reeds.push([x,y,z,h*.40,h,h*.54,i*.77,i%3?'#7c884d':'#a2a16c']);
    if(i%5===0)heads.push([x+.18,y+h*.83,z+.055,.055,.17,.07,.20,'#a49269']);
  }
  batch(g,'廊下看得见的几丛岸草',grassClump,reeds,{material:kit.foliage});
  batch(g,'溪岸旧穗',crown,heads);
  for(let i=0;i<145;i++){
    const x=-5.75+rand()*5.08,z=-3.8+rand()*14.2;
    const away=(x+1.2)**2/1.8+(z-8.9)**2;
    if(away<1.7||z>8.40&&x>-2.49||x>-3.8&&z>7.8&&z<9.5)continue;
    const h=.095+.24*rand();
    fore.push([x,backroadY('village',x,z),z,.21,h,.22,rand()*6.28,i%5?'#718454':'#849464']);
  }
  batch(g,'石沿边稀疏的野草',grassClump,fore,{material:kit.foliage});
  lands.visible=false;
  function lightAtSky(time) {
    light.intensity=time==='night'?6.6:time==='dusk'?2.8:0;
    warm.emissiveIntensity=time==='night'?.9:time==='dusk'?.47:0;
    for(const glow of farWindows)glow.emissiveIntensity=time==='night'?.95:time==='dusk'?.37:0;
  }
  let isLooking=false;
  return {group:g,bench,view(on){isLooking=on;lands.visible=on;},
    update(time){lightAtSky(time);},
    read(){return {visible:isLooking,bench:{x:1.57,y:ground+.389,z:9.23},eye:[...GALLERY.eye],bridge:archMesh.name,light:light.intensity};},
  };
}
