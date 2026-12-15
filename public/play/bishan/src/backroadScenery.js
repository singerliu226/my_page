import { backroadY } from './backroadData.js';
import { nearestRoad } from './backroads.js';
import { createSceneryTextures } from './fieldScenery.js';
import { countryGround } from './countryGround.js';
import { addRiceRows, countryPlants } from './countryPlants.js';
import { GALLERY_CREEK, makeGallery } from './galleryView.js';
import { createLocalRain } from './terrainRain.mjs';
import { easeTerrain, landGrain, terrainArtEnabled, terrainWeather } from './terrainArt.js';

// 高水沿现有土坡展开，路心与地点坐标沿用步行版。
const PROFILE = {
  ditch:{id:'15',rise:.044,spread:.061,rate:.64,silt:'#928967'},
  spring:{id:'18',rise:.039,spread:.144,rate:.56,silt:'#8a9076'},
  weir:{id:'19',rise:.047,spread:.072,rate:1.1,silt:'#7d8772'},
  wash:{id:'20',rise:.071,spread:.160,rate:.51,silt:'#999079'},
  reeds:{id:'23/24',rise:.042,spread:.109,rate:.24,silt:'#8e8b73'},
};
const WASH_STAIRS = Object.freeze({apron:.145,upper:.135,lower:.0875});

const COLORS={
  village:{soil:'#eadcc1',edge:'#a7a182',turf:'#8d9a71'},
  farms:{soil:'#efddae',edge:'#a29b6b',turf:'#939e68'},
  springs:{soil:'#ddd0b4',edge:'#858461',turf:'#869870'},
  wash:{soil:'#e6dbc8',edge:'#a19880',turf:'#94a27e'},
};
const clamp=(t,lo,hi)=>Math.max(lo,Math.min(hi,t));
const hash=(x,z)=>.5+.5*Math.sin(x*13.513+z*8.937);

// 两边的门口都用同样的低石脚，告别上一段时能看见来路。
export function pathSign(T,kit,parent,{id,title,x,y=0,z,yaw=0,seam=false,scale=1}) {
  const {box,stone,batch}=kit;
  const pole=[x,y+.49*scale,z,.097*scale,.98*scale,.10*scale,yaw,'#5e4e39'];
  batch(parent,'旧路牌木柱',box,[pole]);
  if(seam)batch(parent,'接缝青石脚',stone,[
    [x,y+.075,z,.38,.17,.34,yaw,'#878b78'],
    [x-.17,y+.04,z+.08,.19,.09,.17,yaw,'#a49c82'],
  ]);
  const c=document.createElement('canvas');c.width=352;c.height=100;
  const ctx=c.getContext('2d');
  ctx.fillStyle='#c7b38b';ctx.fillRect(0,0,352,100);
  for(let i=0;i<45;i++){
    ctx.fillStyle=i%3?'#74634226':'#ece2c030';
    const xx=(i*79)%352,yy=(i*53)%100;
    ctx.fillRect(xx,yy,24+(i*13)%92,1+(i%2));
  }
  ctx.strokeStyle='#7a684a';ctx.lineWidth=4;ctx.strokeRect(5,5,342,90);
  ctx.fillStyle='#37362a';ctx.font='600 42px "PingFang SC", sans-serif';
  ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(title,176,52,320);
  const tex=new T.CanvasTexture(c);tex.colorSpace=T.SRGBColorSpace;
  const face=new T.MeshBasicMaterial({map:tex});
  const edge=new T.MeshStandardMaterial({color:'#6f5b3f',roughness:1});
  const plaque=new T.Mesh(new T.BoxGeometry(1.08*scale,.31*scale,.072*scale),[edge,edge,edge,edge,face,face]);
  plaque.position.set(x,y+.88*scale,z);plaque.rotation.y=yaw;
  plaque.userData.pickId=id;parent.add(plaque);
  return plaque;
}
export function approachMark(T,kit,parent,path,id,label,{height=()=>0,color='#e4d2af',width=.76}={}) {
  const ground=kit.painter(parent,'沿门口压实的土和碎石');
  roadBand(ground,path,width,color,'#a29979',height);
  const cover=ground.finish();
  cover.material=countryGround(T).surface('road',{vertexColors:true,feather:true,depthWrite:false});
  const [a,b]=path.slice(-2), dx=b[0]-a[0], dz=b[1]-a[1], d=Math.hypot(dx,dz);
  const x=b[0]-dx/d*.55-dz/d*.80,z=b[1]-dz/d*.55+dx/d*.80;
  return pathSign(T,kit,parent,{id,title:label,x,z,y:height(x,z),yaw:.50,seam:true});
}

function roadBand(painter,path,half,soil,edge,y) {
  // 碰撞也用这条折线；边上的碎石比可走宽度多出约半只鞋。
  const at=(x,z)=>[x,y(x,z)+.014,z];
  for(let n=1;n<path.length;n++){
    const [ax,az]=path[n-1],[bx,bz]=path[n],dx=bx-ax,dz=bz-az,l=Math.hypot(dx,dz);
    if(l<.001)continue;
    const u=dz/l,v=-dx/l, pieces=Math.ceil(l/.22);
    const row=i=>{
      const t=i/pieces,x=ax+dx*t,z=az+dz*t,w=half*(1+.086*Math.sin(x*2.75+z*1.75)+.045*Math.cos(x*5.2-z*4.31));
      return [-1,-.66,.66,1].map(s=>at(x+u*w*s,z+v*w*s));
    };
    for(let i=0;i<pieces;i++){
      const s=row(i),t=row(i+1);
      for(let j=0;j<3;j++){
        const col=j===1?soil:edge;
        const left=j===0?0:1,right=j===2?0:1;
        painter.tri(s[j],t[j],s[j+1],col,[left,left,right]);
        painter.tri(s[j+1],t[j],t[j+1],col,[right,left,right]);
      }
    }
  }
  for(const [x,z] of path) {
    painter.patch(x,z,half*.90,half*.89,soil,.85,y(x,z)+.015);
  }
}

export function makeBackroadScenery(T,kit,network,lanternKit,{deferRegions=false}={}) {
  const root=new T.Group(), groups={}, pickables=[], waters=[];
  let shedRain;
  const farmColors={wet:new T.Color('#839785'),crop:new T.Color('#94a470'),bare:new T.Color('#a29c74')};
  let gallery;
  root.name='bìshān-side-roads';
  const {painter,box,stone,crown,pole,leaf,roof,foliage,batch,segment,tree}=kit;
  const wood='#63523d', tile='#525c58', plaster='#d5cfb7';
  const painted=createSceneryTextures(T);
  const wallFinish=new T.MeshStandardMaterial({map:painted.wall,roughness:1});
  const roofFinish=new T.MeshStandardMaterial({map:painted.roof,color:'#a3a99b',emissive:'#52695c',emissiveIntensity:.12,roughness:.96,side:T.DoubleSide});
  const finish=countryGround(T), plants=countryPlants(T);
  const skin=finish.surface('loam',{vertexColors:true});
  const waterGeo=new T.PlaneGeometry(1,1).rotateX(-Math.PI*.5);
  const sphere=new T.SphereGeometry(1,20,10);
  const mats=new Map();
  const mat=(color,extra)=>{
    if(extra)return new T.MeshStandardMaterial({color,roughness:.88,...extra});
    if(!mats.has(color))mats.set(color,new T.MeshStandardMaterial({color,roughness:.96}));
    return mats.get(color);
  };
  function piece(group,geo,color,x,y,z,w,h,d,yaw=0,extra){
    const m=new T.Mesh(geo,mat(color,extra));
    m.position.set(x,y,z);m.scale.set(w,h,d);m.rotation.y=yaw; m.receiveShadow=true;
    group.add(m);return m;
  }
  function terrain(group,info,colors,Y){
    const box=info.grid.b;
    const x0=box.x0-32,z0=box.z0-32,w=box.x1-box.x0+64,d=box.z1-box.z0+64;
    const pools=waters.filter(r=>r.group===group);
    const g=new T.PlaneGeometry(w,d,Math.ceil(w/.60),Math.ceil(d/.60)).rotateX(-Math.PI/2);
    g.translate(x0+w/2,0,z0+d/2);
    const a=g.attributes.position, c=[], color=new T.Color(colors.turf), tint=new T.Color();
    for(let i=0;i<a.count;i++){
      const x=a.getX(i),z=a.getZ(i);
      let h=Y(x,z)-.018, shoreline, farmTone;
      if(info.id==='farms'&&x>-32.3&&x<11.95&&z>-13.6&&z<14.5){
        const fx=Math.round((x+30)/4.66)*4.66-30,fz=Math.round((z+12)/3.24)*3.24-12;
        const margin=Math.min(2.08-Math.abs(x-fx),1.38-Math.abs(z-fz));
        const path=info.lines.some(r=>nearestRoad(x,z,r).d<r.half+.18);
        if(margin>-.16&&!path){
          const wet=hash(fx,fz)<.56, bare=hash(fz,fx)>.91;
          farmTone={color:bare?farmColors.bare:wet?farmColors.wet:farmColors.crop,
            share:.81*easeTerrain((margin+.13)/.44)};
          if(wet)h-=.022*farmTone.share;
        }
      }
      for(const {bounds,samples,width,baseY:y,profile} of pools){
        if(x<bounds.x0||x>bounds.x1||z<bounds.z0||z>bounds.z1)continue;
        let nearest=Infinity;
        for(const p of samples)nearest=Math.min(nearest,(x-p.x)**2+(z-p.z)**2);
        const bank=Math.sqrt(nearest)-width;
        if(bank<(profile?profile.spread+.28:.18)&&!info.lines.some(r=>nearestRoad(x,z,r).d<r.half+(profile ? .11 : .12))) {
          if(profile){
            h=Math.min(h,y-.106+.22*clamp((bank+.29)/.57,0,1));
            shoreline={amount:easeTerrain((.58-bank)/.44),color:profile.silt};
          } else h=Math.min(h,y-.10+.28*clamp((bank+.23)/.41,0,1));
        }
      }
      a.setY(i,h);
      const v=.91+.08*hash(x,z)+.08*hash(x*.13,z*.18);
      tint.copy(color).multiplyScalar(v);
      if(farmTone)tint.lerp(farmTone.color,farmTone.share);
      if(shoreline)tint.lerp(new T.Color(shoreline.color).multiplyScalar(landGrain(x,z)),shoreline.amount*.87);
      c.push(tint.r,tint.g,tint.b);
    }
    g.setAttribute('color',new T.Float32BufferAttribute(c,3));g.computeVertexNormals();
    const m=new T.Mesh(g,skin);m.receiveShadow=true;group.add(m);
  }
  function water(group,name,path,width,baseY,col,kind){
    const profile=terrainArtEnabled?PROFILE[kind]:null;
    const wetWeather=!!profile&&terrainWeather!=='clear';
    const y=baseY+(wetWeather?profile.rise:0);
    const river=new T.Group();river.name=name;group.add(river);
    const lines=network.regions[group.name].lines;
    const point=(t,s)=>{
      const p=path.getPoint(t),v=path.getTangent(t);
      const spread=(wetWeather?profile.spread:0)+(profile ? .045*Math.sin(t*42) : 0);
      const x=p.x-v.z*(width+spread)*s,z=p.z+v.x*(width+spread)*s;
      // 水面在干路前收掉，近岸反光和寻路网仍分开。
      let level=y;
      if(profile)for(const r of lines){
        const d=nearestRoad(x,z,r).d-r.half;
        if(d>.31)continue;
        level=Math.min(level,y-(1-easeTerrain((d+.013)/.30))*Math.max(0,y-backroadY(group.name,x,z)+.035));
      }
      return [x,level,z];
    };
    const pos=[],shade=[], color=new T.Color();
    for(let i=0;i<60;i++)for(let j=0;j<4;j++){
      const t=i/60,u=(i+1)/60,s=-1+j*.5,n=s+.5;
      for(const q of [[t,s],[u,s],[t,n],[t,n],[u,s],[u,n]]){
        pos.push(...point(...q));
        color.set(col).multiplyScalar(.82+.13*hash(q[0]*18,q[1])+.10*Math.abs(q[1]));
        if(profile)color.lerp(new T.Color(wetWeather?'#839f8e':'#a2ac93'),Math.pow(Math.abs(q[1]),2.8)*.44);
        shade.push(color.r,color.g,color.b);
      }
    }
    const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('color',new T.Float32BufferAttribute(shade,3));g.computeVertexNormals();
    const skinWater=new T.MeshStandardMaterial({color:'#fff',vertexColors:true,emissive:'#2d4b4b',emissiveIntensity:.25,side:T.DoubleSide,roughness:.5,depthTest:true,depthWrite:false});
    const wet=new T.Mesh(g,skinWater);wet.renderOrder=2;river.add(wet);
    const ripples=[];
    for(let i=0;i<24;i++){
      const t=(i+.6)/24, s=(hash(i,31)-.5)*1.65, p=point(t,s);
      const m=new T.Mesh(waterGeo,new T.MeshBasicMaterial({color:'#b4cbc0',transparent:true,opacity:.27,depthWrite:false}));
      m.position.set(p[0],p[1]+.004,p[2]);m.scale.set(.38+.46*hash(i,19),1,.020+.013*hash(i,7));
      m.rotation.y=.27; m.renderOrder=3;
      river.add(m);ripples.push({m,p,i});
    }
    const samples=path.getPoints(80), pad=width+(profile?profile.spread+.60:.25);
    const bounds={x0:Math.min(...samples.map(p=>p.x))-pad,x1:Math.max(...samples.map(p=>p.x))+pad,
      z0:Math.min(...samples.map(p=>p.z))-pad,z1:Math.max(...samples.map(p=>p.z))+pad};
    waters.push({group,ripples,samples,bounds,width,y,baseY,profile});
    if(profile){
      const gravel=[], green=[];
      for(let i=0;i<92;i++){
        const t=(i+.3)/93,n=hash(i,6),side=i%2?1:-1;
        const [x,h,z]=point(t,side*(.87+.27*n));
        if(infoWalk(x,z))continue;
        const s=.029+n*(i%7===0?.16:.051);
        gravel.push([x,h-.020+s*.21,z,s*1.49,s*.62,s,i*.59,
          [profile.silt,'#a0a28f','#7a8675','#979b85'][i%4]]);
        if(i%6===0&&n>.64&&kind!=='wash'){
          const [a,b,c]=point(t,side*(1.1+n*.13));
          if(infoWalk(a,c))continue;
          const start=green.length;
          kit.grass(green,a,c,.11+n*.13,3);
          for(const row of green.slice(start))row[1]=b-.011;
        }
      }
      batch(group,'水岸石粒与露泥',stone,gravel);
      batch(group,'高水边的矮草',leaf,green,{material:foliage});
      function infoWalk(x,z){return lines.some(r=>nearestRoad(x,z,r).d<r.half+.11);}
    }
  }
  function nearWet(group,x,z,margin=.1) {
    return waters.some(({group:g,bounds,samples,width})=>g===group&&x>=bounds.x0&&x<=bounds.x1
      && z>=bounds.z0&&z<=bounds.z1&&samples.some(p=>(x-p.x)**2+(z-p.z)**2<(width+margin)**2));
  }
  const curve=(...pairs)=>new T.CatmullRomCurve3(pairs.map(([x,z])=>new T.Vector3(x,0,z)));
  function hills(g,x,z,seed) {
    for(let i=0;i<7;i++){
      const a=x+(i-3)*7.2,b=z-(i%3)*7;
      piece(g,sphere,['#789180','#78968c','#869b94'][i%3],a,-2.6,b,
        9.7+hash(i,seed)*5,4.7+hash(i,3)*5.3,6.8+i%3,.27*i);
    }
  }
  function shelter(g,x,z,y,{kind='shed',w=2.45,d=1.7,h=1.79}={}){
    const stoneTone=kind==='bus'?'#8f9486':'#99917d';
    const rows=[];
    for(const a of [-1,1])for(const b of [-1,1]) rows.push([x+a*w*.44,y+h*.5,z+b*d*.40,.13,h,.13,0,kind==='bus'?stoneTone:wood]);
    rows.push([x,y+.045,z,w,.08,d,0,stoneTone],[x,y+.34,z-d*.25,w*.76,.10,.26,0,wood]);
    for(const a of [-.29,.29])rows.push([x+w*a,y+.19,z-d*.25,.12,.29,.21,0,stoneTone]);
    const roofH=kind==='bus'?.20:.48;
    batch(g,'旧廊木柱和条凳',box,rows);
    piece(g,roof,kind==='shed'?'#7d7360':tile,x,y+h,z,w+.47,roofH,d+.41);
    batch(g,'檐沿',box,[[x,y+h,z+d*.59,w+.48,.085,.085,0,kind==='bus'?'#9a9987':'#676251']]);
    if(kind==='bus')pathSign(T,kit,g,{title:'碧山',x:x+.93,z:z+d*.44,y:y+.32,yaw:.1});
  }
  function limeHouse(g,x,z,y,w,d,h,{stall=false}={}) {
    const rows=[
      [x,y+.12,z,w+.076,.24,d+.08,0,'#8d8b77'],
      [x,y+h*.53,z,w,h,d,0,plaster],
      [x-w*.24,y+.63,z+d*.5+.02,.64,1.26,.046,0,'#514835'],
      [x+w*.22,y+.92,z+d*.5+.02,.62,.43,.055,0,'#5d5541'],
    ];
    for(const side of [-1,1]){
      const px=x+side*(w*.5-.08);
      for (const [span,raise] of [[d+.12,.22],[d*.69,.42],[d*.34,.64]]){
        rows.push([px,y+h+raise*.78,z,.23,raise,span,0,'#cdc8b2']);
        rows.push([px,y+h+raise*1.28,z,.33,.072,span+.09,0,tile]);
      }
    }
    for(let i=0;i<9;i++){
      const xx=x-w*.47+i*w*.113;
      rows.push([xx,y+.23+.08*hash(i,9),z+d*.5+.025,.10+.08*hash(i,7),.07,.013,0,i%2?'#97927a':'#a8a18b']);
    }
    const lowRoof=piece(g,roof,tile,x,y+h-.02,z,w+.23,.61,d+.24);
    lowRoof.material=roofFinish;
    batch(g,stall?'鱼灯铺旧灰墙':'邻屋灰墙',box,[rows.splice(1,1)[0]],{material:wallFinish,shadows:true});
    batch(g,'旧石脚和马头墙',box,rows);
  }
  function basket(g,x,z,y,t='#87754c'){
    const p=new T.CylinderGeometry(.27,.21,.18,12,1,true);
    piece(g,p,t,x,y+.108,z,1,1,1,0,{side:T.DoubleSide});
    const rim=new T.TorusGeometry(.27,.018,6,14).rotateX(Math.PI/2);
    piece(g,rim,'#a18b61',x,y+.20,z,1,1,1);
  }
  function rowsOfGrass(g,info,Y,{reed=false,filter=()=>true}={}){
    const bank=[],heads=[], flowers=[],b=info.grid.b;
    const bunch={grass:[],sedge:[],broadleaf:[],straw:[],reed:[]};
    const taken=(x,z)=>info.lines.some(r=>nearestRoad(x,z,r).d<r.half+.19)
      || info.places.some(p=>Math.hypot(p.x-x,p.z-z)<1.1);
    for(let z=b.z0+.45;z<b.z1-.1;z+=.53)for(let x=b.x0+.52;x<b.x1-.1;x+=.66){
      const q=hash(z*1.89,x*.862),xx=x+.42*hash(x,z),zz=z+.42*hash(z,x),v=hash(x*2.17,z*1.35);
      if(v<.32+.53*hash(xx*.071,zz*.071)||taken(xx,zz)||!filter(xx,zz))continue;
      const outer=nearWet(g,xx,zz,.24),inner=nearWet(g,xx,zz,reed?-.32:-.08);
      if(inner)continue;
      const kind=reed&&outer&&v>.62?'reed':outer?'sedge':q>.78?'broadleaf':q>.22?'grass':'straw';
      const k=kind==='reed'?.55+.40*v:.43+.38*v, y=Y(xx,zz)-.013;
      bunch[kind].push([xx,y,zz,z*1.18,q>.64?k*1.28:k,k,kind==='reed'?'#8b9259':['#6d824c','#879251','#939863'][Math.floor(q*3)]]);
      if(kind==='reed'&&v>.78){
        const h=.52+.28*q;
        segment(bank,[xx,y,zz],[xx+.106,y+h,zz-.06],.009,'#8c9162');
        heads.push([xx+.11,y+h,zz-.06,.025,.095,.019,q,'#928462']);
      }else if(kind==='broadleaf'&&q>.969){
        segment(bank,[xx,y,zz],[xx+.024,y+.22,zz],.006,'#7b8655');
        flowers.push([xx+.024,y+.22,zz,.05,.024,.05,z,'#d4c8a4']);
      }
    }
    for(const [kind,rows] of Object.entries(bunch))plants.add(g,'岸草/'+kind,kind,rows);
    batch(g,'芦苇穗与野草花茎',pole,bank);batch(g,'芦苇穗',stone,heads);batch(g,'浅色野草花',crown,flowers);
  }
  function ridgeStones(g,info,Y){
    const gravel=[];
    for(const l of info.lines) for(const {x,z,dx,dz,span} of l.segments)for(let i=1;i<span*5.8;i++){
      const t=i/(span*5.8),a=x+dx*t,b=z+dz*t,s=hash(a,b),side=i%2?-1:1;
      if(s<.30&&i%3)continue;
      const offset=side*(s>.46?l.half*(.68+s*.47):l.half*.41);
      const px=a-dz/span*offset,pz=b+dx/span*offset;
      const flat=.018+s*.032;
      gravel.push([px,Y(px,pz)+.016,pz,flat*2.6,flat,flat*1.9,t*17,s<.4?'#a6a08e':'#868575']);
    }
    batch(g,'磨圆的路边碎石',stone,gravel);
  }
  let lantern=null, tableForeground=null;
  function dressVillage(g,info,Y) {
    hills(g,-5,-35,7);
    tableForeground=new T.Group();g.add(tableForeground);
    for(const [x,z,w,d,h] of [[-2.8,-4.63,4.2,2.2,1.88],[1.2,-3.85,3.2,1.9,1.69],[4.1,3.85,2.45,2.1,1.66],
      [10.85,4.42,3.3,1.68,1.92],[10.95,-.36,2.55,2.25,1.8],[-6.10,-6.10,2.7,2.1,1.55]]){
      limeHouse(z>3&&x>=4?tableForeground:g,x,z,Y(x,z),w,d,h,{stall:x===10.95});
    }
    const p=painter(g,'扫过的院角');
    p.patch(.125,.125,1.63,1.21,'#a69b84',.88,Y(.125,.125)+.009,.35);p.finish();
    const c=Y(.4,1.22);
    batch(g,'碎石院木凳',box,[
      [.66,c+.23,1.23,1.25,.095,.29,0,wood],[.26,c+.10,1.23,.11,.26,.17,0,wood],[1.02,c+.10,1.23,.11,.26,.17,0,wood],
    ]);
    const broom=[];
    segment(broom,[-.32,c+.05,1.47],[.08,c+.91,1.38],.022,'#8c7a53');
    batch(g,'扫帚柄',pole,broom);
    lantern=lanternKit.makeShop(g,Y,painted.wall,painted.roof);
    gallery=makeGallery(T,kit,g,painted);
    const asphalt=painter(g,'柏油路和褪色的路肩白线');
    for(let i=0;i<45;i++){
      const a=6.5+i*.28,b=a+.28;
      const point=(x,c,h)=>{const z=17.62+.044*(x-11.6)**2+c;return [x,Y(x,z)+h,z];};
      const lane=(c,d,tone,h)=>{
        asphalt.tri(point(a,c,h),point(b,c,h),point(a,d,h),tone);
        asphalt.tri(point(a,d,h),point(b,c,h),point(b,d,h),tone);
      };
      lane(-1.48,1.75,i%9?'#606763':'#666b66',.012);
      if(i%11!==0)lane(-1.28,-1.23,'#a39f8c',.017);
      if(i%4===0) {
        const [x,y,z]=point(a,-1.52,.09);
        piece(g,stone,'#9a957c',x,y,z,.29,.15,.24,i*.07);
      }
    }
    asphalt.finish();
    shelter(g,14.27,13.05,Y(14.27,13.05),{kind:'bus',w:2.3,d:1.55,h:1.75});
    const bank=curve(...GALLERY_CREEK,[-7.5,17],[-6.45,21],[-2.9,25],[-.1,29],[4,31]);
    water(g,'苇滩和溪尾的静水',bank,2.06,-.162,'#6b8c83','reeds');
    // 退水痕画在露土上，水蒙层仅覆低洼面。
    const shelves=painter(g,'苇滩的砂和溪尾水痕');
    shelves.patch(-4.65,18.2,1.73,2.2,'#968971',.7,Y(-4.65,18.2)+.007,.2);
    shelves.patch(-.57,25.3,1.68,1.28,'#a5987b',.75,Y(-.57,25.3)+.006,.3);shelves.finish();
    rowsOfGrass(g,info,Y,{reed:true,filter:(x,z)=>z>14&&x<-1.1+(z-20)*.54});
    for(const [x,z,s] of [[-6.25,6.84,.79],[-6.6,11.45,1.08],[4.95,6.75,.9],[3.7,21.55,1.04],[6,24.82,.8],[14.0,5.4,1.0]])tree(g,x,z,s);
    batch(g,'廊下干阶、外侧石墩',stone,[
      [.53,Y(.53,11.25)-.03,11.25,.94,.095,.41,.34,'#a49c86'],
      [.08,Y(.08,12.28)-.02,12.28,.99,.075,.38,.38,'#9a947e'],
      [-4.7,Y(-4.7,16.8)+.14,16.8,.49,.27,.69,.19,'#9e9b84'],
      [.84,Y(.84,25.0)+.13,25.0,.43,.24,.55,.3,'#8e927b'],
    ]);
  }
  function dressFarms(g,info,Y) {
    hills(g,-31,-35,15);
    const swales=painter(g,'瓜棚外不积水的土垄');
    const rice=[], fieldStakes=[];
    water(g,'田尾流出的小沟',curve([-10.0,11.6],[-5.2,11.25],[-2.1,11.88],[2.21,13.99],[7.0,14.95]),.40,-.13,'#76938a','ditch');
    const nearPath=(a,b,r)=>info.lines.some(l=>nearestRoad(a,b,l).d<l.half+.30+r*.24)
      || info.places.some(p=>Math.hypot(a-p.x,b-p.z)<1.3);
    const shadeNear=(a,b)=>a>-10&&a<-5&&b>-.35&&b<2.73 || a>-.9&&a<1.8&&b>-2.24&&b<-.12;
    const gourdsAt=(x,z)=>x>-10.90&&x<-6.66&&z>3.64&&z<6.38;
    for(let j=0,z=-12;z<14;z+=3.24,j++)for(let h=0,x=-30;x<12;x+=4.66,h++){
      const wet=hash(x,z)<.56, gap=hash(z,x)>.91;
      if(!gap)rice.push({x0:x-2.18,x1:x+2.19,z0:z-1.40,z1:z+1.39,dx:.43+(h%3)*.03,dz:.37+(j%3)*.028,
        tint:1+(h+j*2)%5,growth:.78+hash(j,h)*.24,y:(x,z)=>Y(x,z)-(wet?.035:.022)});
    }
    addRiceRows(T,plants,g,rice,{blocked:(x,z,r)=>nearPath(x,z,r)||nearWet(g,x,z,.18)||shadeNear(x,z)||gourdsAt(x,z),
      detail:(x,z)=>info.lines.some(l=>nearestRoad(x,z,l).d<2.38),seed:8271});
    const vines=[];
    for(let i=0;i<5;i++){
      const x=-10.86+i*.61,band=[];
      for(let j=0;j<11;j++){
        const z=3.84+j*.236;
        if(nearPath(x,z,.22)||nearWet(g,x,z,.25)||shadeNear(x,z))continue;
        band.push([x,z]);
        if((i+j)%3!==0)vines.push([x+.12*Math.sin(j),Y(x,z)+.022,z,.7*i+j,.84,.71,'#77944f']);
      }
      if(band.length>1)roadBand(swales,band,.23,'#c2a779','#908263',(a,b)=>Y(a,b)-.008);
    }
    const furrows=swales.finish();furrows.material=finish.surface('road',{vertexColors:true,feather:true,depthWrite:false});
    plants.add(g,'瓜棚边的宽叶藤','broadleaf',vines);
    shelter(g,-7.90,1.50,Y(-7.9,1.5),{w:2.6,d:1.74,h:1.78});
    const shedGround=Y(.67,-1.38);
    shelter(g,.67,-1.38,shedGround,{w:2.48,d:1.66,h:1.75});
    basket(g,1.59,-.68,Y(1.59,-.68));
    if(terrainArtEnabled){
      // 檐水经过一截短竹槽落入桶里，桶在路沿外。
      const x=-1.30,z=-.33,ground=Y(x,z);
      const gutterEnd=shedGround+1.63,gutter=[];
      segment(gutter,[-.75,shedGround+1.744,z],[x,gutterEnd,z],.039,'#8c835f');
      batch(g,'棚檐接水的短竹槽',pole,gutter);
      const bucket=new T.CylinderGeometry(.153,.118,.189,12,1,true);
      piece(g,bucket,'#817a62',x,ground+.0945,z,1,1,1,0,{side:T.DoubleSide});
      piece(g,new T.TorusGeometry(.153,.013,7,18).rotateX(Math.PI/2),'#a29b80',x,ground+.189,z,1,1,1);
      piece(g,new T.CircleGeometry(.139,18).rotateX(-Math.PI/2),terrainWeather==='clear'?'#69604e':'#768c7f',
        x,ground+.143,z,1,1,1);
      shedRain=createLocalRain(T,'shed',{
        source:[0,gutterEnd-ground-.020,0],target:[0,.143,0],radius:.132,
      });
      shedRain.root.position.set(x,ground,z);
      shedRain.root.rotation.y=-Math.PI*.5;
      shedRain.setWeather(terrainWeather);shedRain.sample(0);
      g.add(shedRain.root);
    }
    for(let i=0;i<4;i++){
      const x=-8.71+i*.33,z=1.89+.10*Math.sin(i*2);
      piece(g,crown,'#6d824f',x,Y(x,z)+.075,z,.16,.10,.11,.21*i);
      fieldStakes.push([x,Y(x,z)+.019,z,.30,.037,.24,.3*i,'#8d7452']);
    }
    batch(g,'瓜棚里垫瓜的旧木片',box,fieldStakes);
    const stones=[];
    for(let i=0;i<6;i++){
      const x=-16.90-(i%2)*.14,z=5.21+i*.25;
      stones.push([x-.73,Y(x-.73,z)+.13,z,.38,.25,.34,.47*i,'#929280']);
    }
    stones.push([-4.21,Y(-4.21,10.08)+.022,10.08,.56,.058,.37,-.3,'#9a9c87']);
    batch(g,'石肩和田尾踏石',stone,stones);
    // 田外的塔有基座，轮廓越过最远的稻田；路只到这边的石肩。
    const tx=-27.8,tz=-1.75,base=Y(tx,tz);
    piece(g,box,'#969b85',tx,base+.37,tz,1.35,.74,1.27);
    for(let i=0;i<5;i++){
      const w=1.02-i*.133,y=base+.92+i*.45;
      piece(g,box,i%2?'#9da08a':'#a8ab92',tx,y,tz,w,.42,w);
      piece(g,roof,'#626f64',tx,y+.21,tz,w+.34,.14,w+.31);
    }
    tree(g,4.4,2.35,.95);tree(g,-11.3,-1.2,.78);
  }
  function dressSprings(g,info,Y) {
    hills(g,-.8,-34,4);
    water(g,'泉湾的横水和窄出水',curve([-9.65,4.5],[-6.0,2.10],[-3.64,2.55],[-.43,3.65],[2.1,3.4],[1.8,10.4]),1.70,.066,'#688c7e','spring');
    water(g,'石堰上游',curve([1.7,-10.5],[1.60,-4.4],[1.60,-.67],[2.52,2.85],[2.0,7.0]),.93,.072,'#69958b','weir');
    const rocks=[],stems=[],crowns=[];
    for(let i=0;i<11;i++){
      const x=.91+i*.25,z=1.36+.17*Math.sin(i*.40);
      rocks.push([x,.13+(i%3)*.014,z,.27,.22,.46,.08*i,i%2?'#959c8e':'#7c8a7b']);
    }
    for(const [x,z,s] of [[-5.1,.16,.53],[-5.85,.31,.37],[-4.18,.50,.34],[6.84,2.7,.48],[5.2,3.35,.36]]){
      rocks.push([x,Y(x,z)+.064,z,s,.21,s*.76,x,s>.4?'#adad92':'#8a9182']);
    }
    for(const [cx,cz] of [[-9.65,-1.9],[-5.5,-4.35],[-3.75,-5.2],[6.6,-3.4],[6.4,1.11],[2.8,-7.2]]){
      for(let j=0;j<8;j++){
        const x=cx+(hash(j,cx)-.5)*1.06,z=cz+(hash(j,cz)-.5)*1.28,h=1.53+hash(j,5)*1.43,y=Y(x,z);
        if(info.lines.some(r=>nearestRoad(x,z,r).d<r.half+.32))continue;
        segment(stems,[x,y,z],[x+.11,y+h,z-.09],.032,j%2?'#75834b':'#869051');
        crowns.push([x+.27,y+h*.92,z-.055,.39,.16,.38,j,'#667c52']);
      }
    }
    batch(g,'泉边白石和堰石',stone,rocks);batch(g,'林脚竹竿',pole,stems);batch(g,'林脚竹叶',crown,crowns);
    rowsOfGrass(g,info,Y,{filter:(x,z)=>x<-.3||x>3.5});
  }
  function dressWash(g,info,Y) {
    water(g,'洗菜埠旁的溪',curve([2.63,-8],[2.43,-.4],[2.88,4.0],[3.1,8.2],[3.13,14]),1.75,.034,'#769b91','wash');
    const slabs=[];
    for(let j=0;j<5;j++){
      const z=-.22+j*.37;
      if(!terrainArtEnabled){
        slabs.push([-.31,Y(-.3,z)+.035,z,.92,.115,.38,-.057*j,'#999b8b'],
          [.29,.075,z,.40,.12,.37,0,'#929785'],[.61,.047,z,.32,.081,.37,0,'#7e8a81']);
        continue;
      }
      const offset=(hash(j,7)-.5)*.061;
      const palette=['#a4a492','#9b9e8e','#afa995','#969b8b','#a7a18c'];
      slabs.push([-.31,WASH_STAIRS.apron-.0575,z,.92,.115,.38,-.057*j,palette[j]],
        [.37+offset,WASH_STAIRS.upper-.060,z,.58,.120,.365,(j-2)*.035,'#989c8c'],
        [.84+offset,WASH_STAIRS.lower-.0405,z,.43,.081,.365,(j-2)*-.046,terrainWeather==='clear'?'#818f86':'#626f66']);
    }
    if(terrainArtEnabled){
      const mud=painter(g,'洗菜埠的踏脚和未淹的回程');
      mud.patch(-.94,.96,.91,1.12,'#b9a98b',.70,Y(-.94,.96)+.017,.09);
      mud.finish();
    }
    batch(g,'洗菜埠两级旧石',box,slabs);
    basket(g,-1.62,.42,Y(-1.62,.42));
    piece(g,crown,'#889857',-1.59,Y(-1.62,.42)+.20,.45,.21,.10,.16);
    piece(g,new T.CylinderGeometry(.16,.126,.11,12,1,true),'#bebaae',-.18,.193,-.24,1,1,1,0,{side:T.DoubleSide});
    rowsOfGrass(g,info,Y,{filter:(x,z)=>x<-.24||x>4.8});tree(g,-3.65,1.5,1);tree(g,5.1,-2.4,.8);
  }
  function prepareRegion(id) {
    const info = network.regions[id];
    if (!info || groups[id]) return;
    const g=new T.Group();g.name=id;g.visible=false;groups[id]=g;root.add(g);
    const Y=(x,z)=>backroadY(id,x,z);
    const colors=COLORS[id];
    const paint=painter(g,'可走的中心路和磨损路肩');
    for(const r of info.lines)roadBand(paint,r.path,r.half,colors.soil,colors.edge,Y);
    const track=paint.finish();track.material=finish.surface('road',{vertexColors:true,feather:true,depthWrite:false});
    ridgeStones(g,info,Y);
    ({village:dressVillage,farms:dressFarms,springs:dressSprings,wash:dressWash}[id])(g,info,Y);
    terrain(g,info,colors,Y);
    for(const p of info.ports){
      const {gate:a,inside:b}=p;
      const dx=a.x-b.x,dz=a.z-b.z,d=Math.hypot(dx,dz);
      const x=a.x-dx*.43-dz/d*.84,z=a.z-dz*.43+dx/d*.84;
      const id='road-gate:'+p.id;
      const obj=pathSign(T,kit,g,{id,title:p.label,x,z,y:Y(x,z),yaw:.52,seam:true});
      pickables.push({id,obj,region:p.region,...a});
    }
    for(const p of info.places){
      if(!['06','08','09','10','14','16','17','18','19','20','23','24'].includes(p.id))continue;
      const x=p.x-1.05,z=p.z-.45;
      if(info.lines.some(l=>nearestRoad(x,z,l).d<.54))continue;
      pathSign(T,kit,g,{title:p.name,x,z,y:Y(x,z),yaw:.47});
    }
    return g;
  }
  if (!deferRegions) Object.keys(network.regions).forEach(prepareRegion);
  const lamp=new T.HemisphereLight('#b0c9e4','#726b58',0);root.add(lamp);
  function update(region,time,t,animate=true){
    lamp.intensity=time==='night'?.47:time==='dusk'?.10:0;
    plants.tick(t,animate);
    if(region==='farms')shedRain?.sample(animate?t:.27);
    if(!animate)return;
    for(const {group,ripples,profile} of waters)if(group===groups[region])for(const {m,p,i} of ripples){
      const q=t*(profile?.rate??.78)+i*1.42;
      m.position.x=p[0]+Math.sin(q)*.07;
      m.material.opacity=.15+.095*Math.sin(q*.71);
    }
  }
  function describeBank(){
    return {waters:waters.filter(w=>w.profile).map(({profile,baseY,y})=>({id:profile.id,baseY,y})),
      wash:terrainArtEnabled?{stairs:WASH_STAIRS,water:waters.find(w=>w.profile?.id==='20')?.y}:null,
      shedRain:shedRain?.audit()};
  }
  return {
    root,pickables,prepareRegion,update,describeBank,
    get gallery() { return gallery; },
    get lantern() { return lantern; },
    setLanternView(active){tableForeground.visible=!active;},
    show(region){for(const [id,g] of Object.entries(groups))g.visible=id===region;},
  };
}
