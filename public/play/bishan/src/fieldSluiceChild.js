// 从当前人物原立绘取布料、鞋和双手。脸和头发沿用整块原画，不跟手脚拉伸。
const ART = {
  boy:{
    file:'assets/runtime/char_boy_trial.webp', head:150, sole:890, originX:402.75,
    neck:[407,424], hips:[397,646], knees:[[327,752],[437,726]], feet:[[329,885],[457,833]],
    arm:[
      {points:[[286,558],[272,603],[277,649]], cut:[[235,524],[251,545],[273,560],[297,568],[315,566],[319,573],[311,609],[315,647],[306,674],[243,683],[230,646]]},
      {points:[[502,523],[506,559],[506,594]], cut:[[496,536],[510,517],[529,500],[546,616],[515,637],[484,625],[485,606],[494,577],[493,558]]},
    ],
  },
  girl:{
    file:'assets/trial-girl-cat/girl-idle.webp', head:145, sole:932, originX:410.75,
    neck:[410,421], hips:[399,665], knees:[[334,763],[437,758]], feet:[[346,930],[476,874]],
    arm:[
      {points:[[282,572],[267,615],[274,661]], cut:[[228,530],[252,557],[275,570],[299,576],[318,573],[323,578],[313,607],[309,638],[315,658],[306,688],[240,697],[228,646]]},
      {points:[[511,522],[516,563],[516,607]], cut:[[505,536],[517,519],[531,508],[546,639],[501,653],[497,626],[504,604],[502,574]]},
    ],
  },
};
const W=768,H=1024, CX=30.98,CZ=-1.83;
const clamp=(t,a=0,b=1)=>Math.min(b,Math.max(a,t));
const mix=(a,b,t)=>a+(b-a)*t;
function smooth(a,b,t){const q=clamp((t-a)/(b-a));return q*q*(3-2*q);}
const length=p=>Math.hypot(...p);
const move=(a,b,t)=>a.map((x,i)=>mix(x,b[i],t));
const sum=(a,b)=>a.map((x,i)=>x+b[i]);
const delta=(a,b)=>a.map((x,i)=>x-b[i]);
const mul=(a,k)=>a.map(x=>x*k);

// 站姿保留原图；按袖口分成三张透明图时用同一条边，清掉本体上旧手。
function cutArm(ctx,outline) {
  ctx.beginPath();
  outline.forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y));
  ctx.closePath();
}
function paint(T,img,mask,core=false) {
  const c=document.createElement('canvas');c.width=W;c.height=H;
  const g=c.getContext('2d');
  if(core) {
    g.drawImage(img,0,0);
    g.globalCompositeOperation='destination-out';
    for(const outline of mask){cutArm(g,outline);g.fill();}
  } else {
    if(mask){cutArm(g,mask);g.clip();}
    g.drawImage(img,0,0);
  }
  const tex=new T.CanvasTexture(c);
  tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=4;
  return tex;
}
function limbInk(T,isHand) {
  const c=document.createElement('canvas');c.width=64;c.height=96;
  const g=c.getContext('2d');
  const fill=g.createLinearGradient(1,0,63,0);
  fill.addColorStop(0,'#ad7447');fill.addColorStop(.11,'#db9d66');
  fill.addColorStop(.36,'#efc28c');fill.addColorStop(.79,'#edbd85');fill.addColorStop(1,'#a97146');
  g.fillStyle=fill;
  if(isHand){
    g.beginPath();
    g.moveTo(21,10);g.quadraticCurveTo(35,8,47,16);g.quadraticCurveTo(56,27,53,48);
    g.quadraticCurveTo(61,61,51,75);g.quadraticCurveTo(41,88,22,85);
    g.quadraticCurveTo(8,86,7,70);g.quadraticCurveTo(6,60,12,52);
    g.quadraticCurveTo(6,45,12,33);g.quadraticCurveTo(16,22,21,10);g.closePath();g.fill();
    g.strokeStyle='#8b593d';g.lineWidth=2;g.stroke();
    g.beginPath();g.moveTo(13,53);g.quadraticCurveTo(19,49,23,56);
    g.moveTo(34,82);g.quadraticCurveTo(37,76,33,70);
    g.moveTo(43,78);g.quadraticCurveTo(47,70,43,66);g.strokeStyle='#af794e';g.stroke();
  } else {
    g.fillRect(0,0,64,96);
    g.fillStyle='#9d6845';g.fillRect(0,0,2,96);g.fillRect(62,0,2,96);
    // Muted dots read like the original pencil grain at close range.
    for(let i=0;i<730;i++){
      g.fillStyle=i%2?'#f7d8a626':'#9a684321';
      g.fillRect((i*107)%64,(i*173)%96,i%3+1,1);
    }
  }
  const tex=new T.CanvasTexture(c);tex.colorSpace=T.SRGBColorSpace;
  return tex;
}

const ARM_ROWS=15;
function makeArm(T,h,i,skinTex,handTex){
  const mat=map=>new T.MeshBasicMaterial({map,side:T.DoubleSide,alphaTest:.32,toneMapped:false});
  const g=new T.BufferGeometry(),p=new T.Float32BufferAttribute(ARM_ROWS*2*3,3),
    uv=[],idx=[];
  for(let j=0;j<ARM_ROWS;j++){
    uv.push(0,j/(ARM_ROWS-1),1,j/(ARM_ROWS-1));
    if(j){const a=(j-1)*2;idx.push(a,a+1,a+2,a+2,a+1,a+3);}
  }
  g.setAttribute('position',p);
  g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
  g.setIndex(idx);
  const skin=new T.Mesh(g,mat(skinTex));
  const hand=new T.Mesh(new T.PlaneGeometry(.083,.101),mat(handTex));
  skin.name=i?'远侧手臂':'近侧手臂';hand.name=i?'远侧手掌':'近侧手掌';
  skin.frustumCulled=hand.frustumCulled=false;
  h.add(skin,hand);
  return {skin,hand,p};
}
function bezier(a,b,c,d,t){
  const u=1-t;
  return a.map((x,i)=>u*u*u*x+3*u*u*t*b[i]+3*u*t*t*c[i]+t*t*t*d[i]);
}
function renderArm(r,c,e,p,rayY,depthChange,side) {
  const step=mul(delta(p,c),.18), wrist=move(e,p,.956);
  const a0=move(c,e,.42), a1=delta(e,step);
  const b0=sum(e,step), b1=move(wrist,e,.32);
  const path=t=>t<.5?bezier(c,a0,a1,e,t*2):bezier(e,b0,b1,wrist,(t-.5)*2);
  const rayPlane=v=>[v[0],v[1]*depthChange-v[2]*rayY];
  for(let i=0;i<ARM_ROWS;i++){
    const t=i/(ARM_ROWS-1), v=path(t);
    const tangent=rayPlane(delta(path(clamp(t+.018)),path(clamp(t-.018))));
    const l=Math.max(Math.hypot(...tangent),.000001);
    const w=mix(.047,.025,t), perpendicular=[-tangent[1]*w/l,tangent[0]*w/l/depthChange];
    for(const k of [-1,1])r.p.setXYZ(i*2+(k+1)/2,v[0]+k*perpendicular[0],v[1]+k*perpendicular[1],v[2]+side);
  }
  r.p.needsUpdate=true;
  const [x,y]=rayPlane(delta(p,e));
  r.hand.position.set(p[0],p[1],p[2]+side+.006);
  r.hand.rotation.z=Math.atan2(y,x)+Math.PI/2;
}

export function createSluiceChild(T,parent) {
  const group=new T.Group();
  group.name='扶板时的原立绘';group.visible=false;parent.add(group);
  const right=new T.Vector3(),front=new T.Vector3(),ray=new T.Vector3();
  const poses=new Map();
  const skin=limbInk(T,false),palm=limbInk(T,true);
  const failures=new Set();
  const dot=(a,p)=>a.x*p[0]+a.y*p[1]+a.z*p[2];
  function local(p){return [dot(right,p),p[1],dot(front,p)];}
  const world=(p,root)=>[root[0]+right.x*p[0]+front.x*p[2],root[1]+p[1],root[2]+right.z*p[0]+front.z*p[2]];
  function bitmap(file) {
    return new Promise((resolve,reject)=>{
      const img=new Image();img.onload=()=>resolve(img);img.onerror=reject;img.src=file;
    });
  }
  function model(gender,s,img){
    if(img.naturalWidth!==W||img.naturalHeight!==H)throw new Error('人物原画尺寸变化');
    const meters=1.2/(s.sole-s.head);
    const art=(x,y)=>[(x-s.originX)*meters,(s.sole-y)*meters,0];
    const h=new T.Group();h.name=gender==='boy'?'扶板男孩':'扶板女孩';group.add(h);h.visible=false;
    const parts=[];
    function add(name,bounds,steps,map) {
      const [x0,y0,x1,y1]=bounds;
      const g=new T.PlaneGeometry(1,1,...steps),pos=g.attributes.position,uv=g.attributes.uv;
      const mesh=new T.Mesh(g,new T.MeshBasicMaterial({
        map,side:T.DoubleSide,alphaTest:.31,toneMapped:false,
      }));
      mesh.name=name;mesh.frustumCulled=false;h.add(mesh);
      const bind=[];
      for(let i=0;i<pos.count;i++){
        const px=mix(x0,x1,uv.getX(i)),py=mix(y1,y0,uv.getY(i)),origin=art(px,py);
        uv.setXY(i,px/W,1-py/H);pos.setXYZ(i,...origin);
        bind.push({px,py,p:origin});
      }
      uv.needsUpdate=true;
      const part={mesh,pos,bind};parts.push(part);return part;
    }
    const rest=add('全身站姿',[172,136,586,946],[1,1],paint(T,img));
    const core=add('头身、裤脚和鞋',[172,136,586,946],[46,80],paint(T,img,s.arm.map(a=>a.cut),true));
    const arms=s.arm.map((_,i)=>makeArm(T,h,i,skin,palm));
    return {h,parts,rest,core,arms,s,meters,art};
  }
  let art;
  function prepareArt() {
    art ??= Promise.allSettled(Object.entries(ART).map(async([key,s])=>{
      try {poses.set(key,model(key,s,await bitmap(s.file)));} catch{failures.add(key);}
    }));
    return art;
  }
  const contact=document.createElement('canvas');contact.width=contact.height=48;
  const g=contact.getContext('2d'), ink=g.createRadialGradient(24,24,3,24,24,24);
  ink.addColorStop(0,'#35292150');ink.addColorStop(.57,'#3529212c');ink.addColorStop(1,'#35292100');
  g.fillStyle=ink;g.fillRect(0,0,48,48);
  const shadowTex=new T.CanvasTexture(contact);
  const marks=[0,1].map(()=>{
    const mark=new T.Mesh(new T.PlaneGeometry(.25,.17),new T.MeshBasicMaterial({
      map:shadowTex,transparent:true,depthWrite:false,toneMapped:false,polygonOffset:true,polygonOffsetFactor:-1,
    }));
    mark.rotation.x=-Math.PI/2;group.add(mark);return mark;
  });
  let diagnosis={shown:false,ready:false};
  function hide() {
    group.visible=false;
    diagnosis={shown:false,ready:poses.size>0};
    return false;
  }
  function draw(camera,lighting,action) {
    const {gender,t,close,anchor,boardOffset,reduced}=action;
    if(!close||!poses.has(gender)){hide();diagnosis.missing=failures.has(gender);return false;}
    const m=poses.get(gender), {h,s,arms,art,core,rest,meters}=m;
    group.visible=true;for(const entry of poses.values())entry.h.visible=entry===m;
    right.setFromMatrixColumn(camera.matrixWorld,0);right.y=0;right.normalize();
    front.set(-right.z,0,right.x);
    camera.getWorldDirection(ray);
    h.position.set(...anchor);h.rotation.y=Math.atan2(-right.z,right.x);
    const tint=lighting==='night'?'#8694a7':lighting==='dusk'?'#edc3a0':'#ffffff';
    for(const p of m.parts)p.mesh.material.color.set(tint);
    const run=Number.isFinite(t),time=run?t:0;
    const crouch=smooth(.168,.356,time)*(1-smooth(.746,.881,time));
    const hold=smooth(.269,.40,time)*(1-smooth(.765,.851,time));
    const liftAmount=reduced?.024:.050;
    const b=s.feet.map(p=>art(...p));
    const rayLocal=local(ray.toArray());
    const footPath=b.map((p,i)=>{
      const shadow=sum(p,mul(rayLocal,-p[1]/rayLocal[1]));
      const landing=local([31.22-anchor[0],0,-1.228-anchor[2]]);
      landing[0]+=p[0]*.86;
      landing[2]+=(i===0?.028:-.016);
      const phases=i===0
        ? [[.081,.145],[.217,.277],[.822,.862],[.912,.953]]
        : [[.018,.077],[.150,.212],[.866,.908],[.957,.998]];
      const f=phases.map(([a,b])=>smooth(a,b,time));
      const travelled=.5*(f[0]+f[1]-f[2]-f[3]);
      const change=mul(delta(landing,shadow),travelled);
      change[1]=liftAmount*Math.max(...f.map(a=>Math.sin(Math.PI*a)));
      return {shadow,change,p};
    });
    const toBoard=local([CX-31.22,0,CZ+.09+1.228]);
    const centre=mul(sum(footPath[0].change,footPath[1].change),.5);
    centre[1]=Math.min(footPath[0].change[1],footPath[1].change[1]);
    const toward=mul(toBoard,1/Math.max(.001,length(toBoard)));
    const neck=art(...s.neck);
    const dHip=sum(centre,[toward[0]*.052*crouch,-.151*crouch,toward[2]*.087*crouch]);
    const dNeck=sum(centre,[toward[0]*.297*crouch,-.214*crouch,toward[2]*.302*crouch]);
    const angle=-.31*crouch, cs=Math.cos(angle),sn=Math.sin(angle);
    function body(p,px,py){
      if(py<=s.neck[1]+11){
        const x=p[0]-neck[0],y=p[1]-neck[1];
        const rot=[x*(cs-1)-y*sn,x*sn+y*(cs-1),0];
        return sum(p,sum(dNeck,mul(rot,1-smooth(s.neck[1]-18,s.neck[1]+11,py))));
      }
      if(py<=s.hips[1]+37){
        return sum(p,move(dNeck,dHip,smooth(s.neck[1],s.hips[1]+40,py)));
      }
      // Between shorts and ankles the two legs are separate; above the seam the whole garment follows the hips.
      const weight=smooth(s.hips[1]+11,s.hips[1]+95,py);
      const spread=smooth(378,426,px);
      const leg=(f,i)=>{
        const knee=s.knees[i][1], curve=smooth(s.hips[1]+15,knee+6,py);
        const tip=smooth(knee+3,s.feet[i][1]-45,py);
        const kn=sum(move(dHip,f.change,.46),[toward[0]*.071*crouch,0,toward[2]*.082*crouch]);
        return move(move(dHip,kn,curve),f.change,tip);
      };
      return sum(p,move(dHip,move(leg(footPath[0],0),leg(footPath[1],1),spread),weight));
    }
    const resting=!run||time<.001||time>.999;
    rest.mesh.visible=resting;
    core.mesh.visible=!resting;
    const depthChange=Math.max(.40,Math.sqrt(1-ray.y*ray.y));
    const grips=[];
    if(!resting){
      for(const [i,p] of core.bind.entries())core.pos.setXYZ(i,...body(p.p,p.px,p.py));
      core.pos.needsUpdate=true;
      for(const [i,a] of arms.entries()){
        const pixel=s.arm[i].points;
        const [c,e,p]=pixel.map(([x,y])=>body(art(x,y),x,y));
        const contactX=CX+(i===0?.133:-.036);
        const target=local([contactX-anchor[0],.242+boardOffset-anchor[1],CZ+.062-anchor[2]]);
        const hand=move(p,target,hold);
        const bow=(i===0?-1:1)*.065;
        const bend=move(e,[mix(c[0],hand[0],.54)+bow,mix(c[1],hand[1],.53)-.048,mix(c[2],hand[2],.46)],hold);
        const join=sum(c,[0,.027,i===0?.010:-.009]);
        renderArm(a,join,bend,hand,Math.abs(ray.y),depthChange,i===0?.010:-.008);
        a.skin.material.color.set(tint);a.hand.material.color.set(tint);
        grips.push({hand:world(hand,anchor),board:world(target,anchor),error:length(delta(hand,target))});
      }
    }
    arms.forEach(p=>{p.skin.visible=p.hand.visible=!resting;});
    const feet=footPath.map(({shadow,change},i)=>{
      const f=world(sum(shadow,change),anchor);
      marks[i].position.set(f[0],anchor[1]+.010,f[2]);
      marks[i].material.opacity=1-change[1]*6;
      return f;
    });
    diagnosis={shown:true,ready:true,gender,phase:resting?'standing':hold>.99?'holding':crouch>.17?'crouching':'stepping',feet,grips};
    return true;
  }
  return {draw,prepareArt,get diagnostic(){return diagnosis;}};
}
