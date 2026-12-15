import { LANTERN_PAPERS, FISH_TABLE, EAVE_LAMP, fishLampHours } from './fishLantern.js';

const TAU=Math.PI*2;
const PROFILE=[
  [-.49,.031,.034],[-.43,.090,.080],[-.31,.166,.132],[-.11,.184,.147],
  [.10,.157,.134],[.25,.106,.093],[.38,.063,.057],[.46,.028,.027],
];
const BODY_CUT=4;
const SMALL_LAMP_SCALE=.282; // 桌上和檐下都是同一盏，含尾约 0.34 米。
const tween=(a,b,t)=>a+(b-a)*t;
const clamp=n=>Math.min(1,Math.max(0,n));

export function makeFishLanternKit(T,kit) {
  const {box,stone,roof,crown,batch,segment,pole,painter}=kit;
  const materials=new Map();
  function mat(color){
    if(!materials.has(color))materials.set(color,new T.MeshStandardMaterial({color,roughness:.91}));
    return materials.get(color);
  }
  const silk=new T.MeshStandardMaterial({color:'#caaa79',roughness:.94});
  const linen=mat('#a7967a'), bamboo=mat('#a88651'), fine=mat('#7f603f'), metal=mat('#5c6057');
  const round=new T.SphereGeometry(1,12,8);
  const plank=new T.CylinderGeometry(1,1,1,16);
  const v=(x,y,z)=>new T.Vector3(x,y,z);
  function piece(parent,geo,material,x,y,z,a=1,b=1,c=1,yaw=0){
    const o=new T.Mesh(geo,material);
    o.position.set(x,y,z);o.scale.set(a,b,c);o.rotation.y=yaw;o.receiveShadow=true;
    parent.add(o);return o;
  }
  const cube=(parent,ma,x,y,z,a,b,c,yaw=0)=>piece(parent,box,ma,x,y,z,a,b,c,yaw);
  const ell=(parent,ma,x,y,z,a,b,c)=>piece(parent,round,ma,x,y,z,a,b,c);
  function tube(parent,points,r,ma=bamboo,closed=false){
    const curve=new T.CatmullRomCurve3(points.map(p=>v(...p)),closed);
    return piece(parent,new T.TubeGeometry(curve,Math.max(4,points.length*2),r,5,closed),ma,0,0,0);
  }
  function paintedPaper(paper) {
    const c=document.createElement('canvas');c.width=512;c.height=256;
    const ctx=c.getContext('2d');
    ctx.fillStyle=paper.color;ctx.fillRect(0,0,512,256);
    let seed=572;
    const rand=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
    for(let i=0;i<1500;i++){
      ctx.fillStyle=i%2?'#f0d4ac25':'#63544121';
      ctx.fillRect(rand()*512,rand()*256,1+rand()*8,.55+rand()*1.5);
    }
    ctx.strokeStyle=paper.ink;ctx.globalAlpha=.82;ctx.lineWidth=3;
    if(paper.pattern==='鱼鳞边'){
      for(let r=0;r<8;r++)for(let k=0;k<9;k++){
        const x=23+k*54+(r%2?20:0),y=5+r*38;
        ctx.beginPath();ctx.ellipse(x,y,19,16,0,-Math.PI/2,Math.PI/2);ctx.stroke();
      }
    }else{
      for(let i=0;i<8;i++)for(let j=0;j<2;j++){
        ctx.beginPath();
        for(let x=0;x<=512;x+=8){
          const y=i*35+3+j*6+4.2*Math.sin(x*Math.PI/38+i*.48);
          if(!x)ctx.moveTo(x,y);else ctx.lineTo(x,y);
        }
        ctx.stroke();
      }
    }
    ctx.globalAlpha=.76;ctx.fillStyle=paper.ink;ctx.fillRect(44,0,5,256);ctx.fillRect(428,0,4,256);
    const texture=new T.CanvasTexture(c);texture.colorSpace=T.SRGBColorSpace;texture.anisotropy=4;
    return texture;
  }
  const paperTextures=Object.fromEntries(Object.entries(LANTERN_PAPERS).map(([k,o])=>[k,paintedPaper(o)]));
  const paperPoint=([x,y,z],a)=>[x,Math.cos(a)*y,Math.sin(a)*z];
  function skin(first,last){
    const verts=[],uv=[],indices=[],around=24;
    for(let i=first;i<=last;i++)for(let j=0;j<=around;j++){
      verts.push(...paperPoint(PROFILE[i],TAU*j/around));
      uv.push((PROFILE[i][0]+.49)/.95,j/around);
      if(i!==first&&j){
        const a=(i-first)*(around+1)+j,b=a-around-1;
        indices.push(b-1,a-1,b,b,a-1,a);
      }
    }
    const g=new T.BufferGeometry();g.setIndex(indices);
    g.setAttribute('position',new T.Float32BufferAttribute(verts,3));
    g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.computeVertexNormals();return g;
  }
  const frontSkin=skin(0,BODY_CUT), rearSkin=skin(BODY_CUT,PROFILE.length-1);
  const tailStations=[[0,0], [.11,.057], [.26,.150], [.23,.054], [.19,.003], [.24,-.055], [.25,-.122], [.095,-.052]];
  const taiShape=new T.Shape();
  tailStations.forEach(([x,y],i)=>i?taiShape.lineTo(x,y):taiShape.moveTo(x,y));
  taiShape.closePath();
  const tailSkin=new T.ShapeGeometry(taiShape);
  const finShape=new T.Shape();
  finShape.moveTo(-.17,.127);finShape.quadraticCurveTo(-.13,.22,-.015,.253);finShape.quadraticCurveTo(.04,.197,.13,.109);
  finShape.lineTo(-.17,.127);
  const finSkin=new T.ShapeGeometry(finShape);
  function model({display=false}={}) {
    const group=new T.Group(), cage=new T.Group(), front=new T.Group(), rear=new T.Group(), tail=new T.Group();
    group.add(cage,front,rear,tail);
    const rib=display?fine:silk;
    const material=new T.MeshStandardMaterial({map:paperTextures.red,side:T.DoubleSide,roughness:.89});
    const finMaterial=new T.MeshStandardMaterial({color:'#bc714f',side:T.DoubleSide,roughness:.9});
    for(const index of [1,2,3,4,5,6,7]){
      const ring=Array.from({length:20},(_,i)=>paperPoint(PROFILE[index],TAU*i/20));
      tube(cage,ring,.0059,rib,true);
    }
    for(let i=0;i<6;i++)tube(cage,PROFILE.map(p=>paperPoint(p,TAU*i/6)),.0046,rib);
    const z=0.006;
    piece(front,frontSkin,material,0,0,0);
    piece(rear,rearSkin,material,0,0,0);
    piece(front,finSkin,finMaterial,0,.007,-.012);
    for(const side of [-1,1]){
      const zz=side*.116;
      const eye=ell(front,mat('#e5bd7a'),-.352,.044,zz,.048,.053,.013);
      eye.rotation.y=side*-.42;
      const iris=ell(front,mat('#433d2f'),-.363,.046,zz+side*.011,.027,.028,.011);
      iris.rotation.y=side*-.42;
      ell(front,mat('#f5db9b'),-.370,.056,zz+side*.021,.008,.009,.005);
    }
    const mouth=Array.from({length:18},(_,i)=>[-.493,Math.cos(TAU*i/18)*.033,Math.sin(TAU*i/18)*.035]);
    tube(front,mouth,.009,mat('#cd8e59'),true);
    piece(tail,tailSkin,finMaterial,0,0,z);
    tube(tail,tailStations.map(([x,y])=>[x,y,z]),.006,rib,true);
    for(const sign of [-1,1])tube(tail,[[0,0,z],[.075,sign*.028,z+.003],[.240,sign*.068,z+.005]],.0044,rib);
    const tab=cube(tail,metal,.015,-.042,.041,.080,.038,.071);
    let view;
    function set({paper='red',cover=0,locked=true,glow=0, tailShift=0, showClip=false}={}){
      const textures=paperTextures[paper]??paperTextures.red;
      const ink=LANTERN_PAPERS[paper]??LANTERN_PAPERS.red;
      if(material.map!==textures){
        material.map=textures;material.emissiveMap=textures;material.needsUpdate=true;
      }else if(!material.emissiveMap){
        material.emissiveMap=textures;material.needsUpdate=true;
      }
      material.emissive.set('#ffc67e');material.emissiveIntensity=glow*1.56;
      finMaterial.color.set(ink.color);finMaterial.emissive.set(ink.light);finMaterial.emissiveIntensity=glow*.51;
      front.visible=cover>=1;rear.visible=cover>=2;
      tail.children[0].visible=cover>=2;
      tab.visible=showClip&&locked;
      tail.position.set(PROFILE.at(-1)[0]+tailShift*.17,locked?0:-.042*tailShift,.121*tailShift);
      tail.rotation.set(0,-.28*tailShift,-.22*tailShift);
      if(display)tab.visible=false;
      view={paper,cover,locked,glow:Math.round(glow*100)/100,tailShift};
    }
    set();
    return {group,set,read:()=>view};
  }
  function smallProps(g,x,y,z){
    // 搪瓷浸篾盆、带套的剪子、线板。轮廓都在桌面的实物上。
    const bowl=new T.CylinderGeometry(.106,.071,.058,20,1,true);
    const inner=new T.MeshStandardMaterial({color:'#9da699',side:T.DoubleSide,roughness:.72});
    piece(g,bowl,inner,x,y+.028,z);
    const water=new T.CircleGeometry(.092,20).rotateX(-Math.PI/2);
    piece(g,water,mat('#617f77'),x,y+.039,z);
    const rim=new T.TorusGeometry(.107,.0045,5,22).rotateX(-Math.PI/2);
    piece(g,rim,mat('#68766e'),x,y+.059,z);
    for(let i=0;i<7;i++){
      const a=i*.009;
      tube(g,[[x-.18,y+.015,z+.08+a],[x+.014,y+.047,z+a],[x+.17,y+.006,z-.059+a]],.0022,bamboo);
    }
  }
  function makeShop(parent,Y,plasterTexture,roofTexture) {
    const shop=new T.Group();
    shop.name='鱼灯铺｜前门与碎石院小门通同一低案';
    parent.add(shop);
    const by=Y(8,0), top=by+.678, tableX=8.45, tableZ=.96;
    const plaster=new T.MeshStandardMaterial({color:'#dad2b9',map:plasterTexture,roughness:1});
    const oldTile=new T.MeshStandardMaterial({color:'#a0aaa0',map:roofTexture,roughness:.94,side:T.DoubleSide});
    const dark=mat('#61503d'), end=mat('#785c43'), rail=mat('#9c8461'), lime=mat('#ccc3a9'), darkStone=mat('#777d70');
    const woodRows=[];
    const slab=kit.painter(shop,'石槛内旧方砖');
    slab.patch(8.07,-.54,1.56,1.48,'#8f8d7a',.89,by+.008,0);slab.finish();
    for(let i=0;i<7;i++)for(let j=0;j<7;j++){
      const x=6.86+i*.392,z=-1.50+j*.405;
      const tone=['#a5a190','#92917f','#aaa18e','#9b9b89'][(i*7+j*5)%4];
      woodRows.push([x,by+.008,z,.380,.014,.393,(i%3-1)*.026,tone]);
    }
    batch(shop,'踩亮的砖',box,woodRows);
    for(const [x,z,w,h,d] of [[7.06,-1.47,.55,1.9,.15],[9.07,-1.47,.87,1.9,.15],[8.12,-1.47,1.44,.33,.15],
      [6.62,-1.07,.16,1.68,.66],[6.62,.66,.16,1.68,.48],[9.58,-.64,.16,.74,1.65]]){
      cube(shop,plaster,x,by+(w===1.44?1.72:h/2),z,w,h,d);
      if(w!==1.44)cube(shop,darkStone,x,by+.13,z,w+.018,.26,d+.02);
    }
    for(const x of [7.52,8.75]) {
      cube(shop,dark,x,by+.75,-1.472,.084,1.49,.13);
      cube(shop,mat('#aa634d'),x,by+1.03,-1.555,.096,.62,.018);
    }
    cube(shop,dark,8.13,by+1.49,-1.475,1.32,.11,.17);
    cube(shop,dark,6.62,by+1.48,-.08,.17,.11,1.16);
    // 后门对着碎石院；门框不把公共脚路收窄。
    for(const z of [-.66,.54])cube(shop,dark,6.62,by+.74,z,.12,1.48,.080);
    const miniRoof=piece(shop,roof,oldTile,8.12,by+1.91,-1.60,3.15,.48,1.34);
    miniRoof.castShadow=true;
    for(const [qx,len,h] of [[6.67,1.45,.22],[6.67,1.03,.40],[6.67,.51,.56],[9.61,1.34,.17],[9.61,.86,.33],[9.61,.36,.50]]){
      cube(shop,lime,qx,by+1.86+h*.50,-1.65,.16,h,len);
      cube(shop,mat('#5b6560'),qx,by+1.90+h,-1.65,.24,.075,len+.06);
    }
    for(let i=0;i<15;i++){
      const x=6.65+i*.208;
      tube(shop,[[x,by+2.39,-1.61],[x,by+2.09,-1.91],[x,by+1.94,-2.24]],.027,mat(i%3?'#5a655c':'#6b7163'));
    }
    cube(shop,end,8.13,by+1.89,-2.19,3.02,.10,.10);
    for(let i=0;i<7;i++){
      const x=7.64+i*.166;
      cube(shop,mat(i%2?'#898977':'#9a9a85'),x,by+.028,-1.49,.16,.045,.32,(i%3-1)*.047);
    }
    const bench=new T.Group();bench.name='磨平的低木案';bench.userData.pickId=FISH_TABLE.id;shop.add(bench);
    cube(bench,end,tableX,top-.05,tableZ,1.60,.09,.64);
    for(let i=0;i<4;i++)cube(bench,mat(['#8a6d4f','#967b5c','#877256','#80664e'][i]),tableX,top+.003,tableZ-.24+i*.16,1.59,.013,.155);
    for(const dx of [-.676,.676])for(const dz of [-.245,.245])cube(bench,dark,tableX+dx,by+.29,tableZ+dz,.089,.61,.088,dz*.11);
    cube(bench,rail,tableX,by+.27,tableZ+.24,1.39,.09,.075);
    cube(bench,rail,tableX-.66,by+.18,tableZ,.074,.07,.56);
    for(let i=0;i<18;i++){
      const x=tableX-.70+(i*17%41)*.035,z=tableZ-.25+(i*29%37)*.014;
      cube(bench,mat(i%2?'#b49470':'#74583f'),x,top+.011,z,.18+(i%4)*.077,.003,.004,(i%4-1.5)*.045);
    }
    smallProps(bench,tableX-.59,top,tableZ-.15);
    cube(bench,dark,tableX+.67,top+.018,tableZ+.19,.115,.025,.063,-.22);
    cube(bench,mat('#ae9162'),tableX+.67,top+.033,tableZ+.19,.078,.024,.048,-.22);
    for(const d of [-.028,.024]){
      const ring=new T.TorusGeometry(.021,.006,5,14).rotateX(Math.PI/2);
      piece(bench,ring,mat('#805a4d'),tableX-.49+d,top+.021,tableZ+.21,1,1,1,.22);
      tube(bench,[[tableX-.49+d,top+.017,tableZ+.20],[tableX-.45,top+.016,tableZ+.147],[tableX-.39+d,top+.011,tableZ+.067]],.004,metal);
    }
    const fish=model(), cradle=model({display:true});
    fish.group.position.set(tableX-.08,top+.058,tableZ+.035);fish.group.scale.setScalar(SMALL_LAMP_SCALE);
    shop.add(fish.group);
    cradle.group.position.set(9.07,by+1.71,-2.145);
    cradle.group.rotation.y=.49;
    cradle.group.scale.setScalar(.79);
    shop.add(cradle.group);
    tube(shop,[[8.99,by+1.95,-2.155],[9.06,by+1.88,-2.149],[9.12,by+1.84,-2.149]],.006,fine);
    const master=new T.Group();
    // 操作时用近台视角，俞伯在低案侧坐着；不占来客的路。
    master.position.set(9.03,by,1.59);master.rotation.y=-2.41;shop.add(master);
    const chair=mat('#716049');
    cube(master,chair,0,.30,.035,.32,.081,.36);
    for(const x of [-.13,.13])for(const z of [-.10,.16])cube(master,chair,x,.14,z,.043,.28,.04);
    ell(master,mat('#546576'),0,.67,.026,.192,.284,.147);
    ell(master,mat('#c0a787'),-.04,.98,.015,.116,.135,.107);
    ell(master,mat('#716e60'),-.02,1.057,.015,.116,.060,.104);
    ell(master,mat('#474a45'),.105,.37,.13,.097,.17,.099);
    ell(master,mat('#494d4c'),-.098,.37,.13,.102,.17,.10);
    const portraitMat=mat('#536272'), fingers=mat('#c4a389');
    const assistArm=new T.Group();shop.add(assistArm);
    const sleeve=ell(assistArm,portraitMat,0,0,0,.047,.12,.048);
    const lowerArm=ell(assistArm,fingers,0,0,0,.026,.108,.029);
    const hand=ell(assistArm,fingers,0,0,0,.038,.020,.027);
    const thumb=ell(assistArm,fingers,0,0,0,.022,.016,.017);
    const up=v(0,1,0), shoulder=v(8.928,by+.755,1.57), elbow=v(8.85,by+.70,1.38);
    const contact=v(0,0,0), aim=v(0,0,0);
    function span(mesh,a,b){
      aim.copy(b).sub(a);
      mesh.scale.y=aim.length()*.5+.026;
      mesh.position.copy(a).lerp(b,.5);
      mesh.quaternion.setFromUnitVectors(up,aim.normalize());
    }
    const closedCloth=new T.Group();
    cube(closedCloth,linen,tableX-.34,top+.013,tableZ-.082,.48,.019,.30,-.045);
    cube(closedCloth,mat('#baaa89'),tableX-.34,top+.022,tableZ+.024,.42,.012,.041,-.045);
    shop.add(closedCloth);
    const sample=model({display:true});
    sample.group.position.set(7.18,by+1.31,-1.325);sample.group.scale.setScalar(.58);
    sample.group.rotation.y=.12; shop.add(sample.group);
    const taskGlow=new T.PointLight('#fbc28a',0,1.3,2);
    taskGlow.position.copy(fish.group.position);taskGlow.position.y+=.024;shop.add(taskGlow);
    const displayGlow=new T.PointLight('#edb271',0,1.6,2);displayGlow.position.copy(cradle.group.position);shop.add(displayGlow);
    const fold=new T.Group();shop.add(fold);
    const sheets=[];
    for(const [index,k] of ['red','blue'].entries()){
      const mesh=cube(fold,mat(LANTERN_PAPERS[k].color),tableX-.16+index*.14,top+.017,tableZ+.19,.112,.009,.20,-.20+index*.12);
      sheets.push(mesh);
    }
    const fx=fish.group.position.x, fy=fish.group.position.y,fz=fish.group.position.z;
    const surface=(x,y,z)=>[fx+x*SMALL_LAMP_SCALE,fy+y*SMALL_LAMP_SCALE,fz+z*SMALL_LAMP_SCALE];
    const touchPoints={
      tail:surface(.69,-.028,.120),slot:surface(.466,.005,.010),
      front:surface(-.19,.127,.098),rear:surface(.20,.078,.081),
    };
    let last;
    function update(state,{time=420,preview=null,changing=false,cue=null,atTable=false,reduced=false}={}){
      const hours=fishLampHours(time),rate=cue?.rate||0;
      const phase=state.phase, show=cue?.type==='start'||phase!=='none'&&phase!=='claimed'||atTable&&changing&&phase==='claimed'&&state.holder==='bag';
      const cover=phase==='pasteB'?1:['test','ready','claimed'].includes(phase)?2:0;
      const tug=cue?.type==='bend' ? 1-rate : cue?.type==='drag-tail'?1-rate:phase==='frame'||cue?.type==='start'?1:0;
      const press=cue?.type==='paste-a'&&rate>.57&&!cue.lifts ? 1 : cue?.type==='paste-b'&&rate>.57 ? 2 : cover;
      const glow=cue?.type==='light' ? clamp((rate-.15)/.52) : phase==='ready'&&atTable?.95:0;
      fish.group.visible=show;
      closedCloth.visible=!hours.open;
      fish.set({paper:preview??state.paper??'red',cover:Math.max(cover,press),locked:tug<.06,showClip:phase!=='frame'||tug<.06,tailShift:tug,glow});
      taskGlow.intensity=glow*1.4;
      fold.visible=atTable&&(phase==='paper'||changing);
      if(fold.visible)for(const [i,p] of sheets.entries())p.rotation.z=preview===['red','blue'][i]?.13:0;
      master.visible=hours.open;
      assistArm.visible=hours.open;
      if(assistArm.visible){
        const helping=atTable&&!!cue&&['start','bend','paste-a','paste-b'].includes(cue.type)&&!reduced;
        const part=cue?.type==='paste-a'?'front':cue?.type==='paste-b'?'rear':'slot';
        const point=touchPoints[part];
        const reach=helping?clamp(rate/.64):0;
        contact.set(tween(8.97,point[0]+.025,reach),
          tween(by+.51,point[1]+.020,reach),tween(1.38,point[2]+.016,reach));
        elbow.set(tween(8.87,8.69,reach),tween(by+.63,by+.82,reach),tween(1.51,1.31,reach));
        span(sleeve,shoulder,elbow);span(lowerArm,elbow,contact);
        hand.position.copy(contact);hand.rotation.z=.22*reach;
        thumb.position.copy(contact);thumb.position.x-=.021;thumb.position.z+=.014;
      }
      const largeGlow=hours.neighborLight?.95:0;
      const key=hours.open+':'+largeGlow;
      if(key!==last){
        last=key;cradle.set({paper:'red',cover:2,glow:largeGlow});
        sample.set({cover:0}); displayGlow.intensity=largeGlow*1.3;
      }
    }
    return {bench,shop,update,touchPoints,focus:[fx,fy+.03,fz-.087],read:()=>({...fish.read(),visible:fish.group.visible,master:master.visible,displayLight:displayGlow.intensity>0})};
  }
  function makeHanger(parent) {
    const group=new T.Group();group.name='檐梁下的小鱼灯';group.userData.pickId=EAVE_LAMP;parent.add(group);
    const fish=model(), light=new T.PointLight('#efb87e',0,1.78,2);
    fish.group.position.y=-.23;
    fish.group.scale.setScalar(SMALL_LAMP_SCALE);
    fish.group.rotation.y=-.16;
    light.position.y=-.25;
    group.add(light,fish.group);
    const mount=tube(group,[[0,0,0],[0,-.065,0],[.026,-.095,.006],[.053,-.077,.007]],.011,metal);
    const cords=new T.Group();group.add(cords);
    for(const dx of [-.076,.064])tube(cords,[[.028,-.087,0],[dx*.46,-.126,.009],[dx,-.184,dx*.16]],.0034,linen);
    const hit=cube(group,new T.MeshBasicMaterial({visible:false}),.013,-.277,0,.62,.61,.30);
    function update(anchor,state,time,preview=false){
      const hung=anchor&&state.holder===anchor.id, drawFish=hung||preview;
      group.visible=!!anchor&&state.phase==='claimed';
      if(anchor)group.position.set(anchor.x,anchor.y,anchor.z);
      fish.group.visible=cords.visible=!!drawFish;
      hit.position.y=drawFish?-.267:-.086;
      hit.scale.set(drawFish?.45:.28,drawFish?.39:.24,.20);
      mount.material=metal;
      const night=time==='night', dusk=time==='dusk';
      const glow=hung&&state.lightOn&&(night||dusk) ? (night?1:.52):0;
      fish.set({paper:state.paper??'red',cover:2,glow});
      light.intensity=glow*2.1;
      return {visible:group.visible,displayed:!!drawFish,glow,anchor:anchor?.id??null,preview};
    }
    return {group,hit,update};
  }
  return {model,makeHanger,makeShop};
}
