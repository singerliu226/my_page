// 本机左向动作试装。世界位置仍由母鸡原寻路提供。
const TWO_PI=2*Math.PI;
const STEP=.105, STANCE=.044, STRIDE_LIFT=.033;
const clamp=(x,lo=0,hi=1)=>Math.min(hi,Math.max(lo,x));
const ease=t=>t*t*(3-2*t);
const shortest=(a,b)=>Math.atan2(Math.sin(b-a),Math.cos(b-a));
const lerp=(a,b,t)=>a+(b-a)*t;
export function makeHenProgramTrial(T,root,shadowGeometry,shadowMaterial,{peckEnabled=false}={}){
  const rig=new T.Group(), body=new T.Group(), geometry=new T.SphereGeometry(1,14,10);
  rig.name='hen-program-trial';
  root.add(rig);rig.add(body);
  const palette=new Map();
  function color(tone){
    if(!palette.has(tone)){
      const m=new T.MeshBasicMaterial({color:tone,toneMapped:false});
      palette.set(tone,{m,base:m.color.clone()});
    }
    return palette.get(tone).m;
  }
  function shape(parent,tone,xyz,sizes,rx=0){
    const m=new T.Mesh(geometry,color(tone));
    m.position.set(...xyz);m.scale.set(...sizes);m.rotation.x=rx;
    m.raycast=()=>{};parent.add(m);return m;
  }
  shape(body,'#cfc2a9',[0,.210,-.028],[.109,.100,.156],-.1);
  shape(body,'#f5eddb',[0,.250,-.052],[.112,.114,.168],-.08);
  shape(body,'#fff5e6',[0,.272,.042],[.100,.090,.109],.26);
  const neckLower=shape(body,'#eee0c5',[0,.324,.100],peckEnabled?[.052,.075,.050]:[.075,.099,.071],-.19);
  const neckUpper=peckEnabled?shape(body,'#f5ead6',[0,.350,.116],[.046,.060,.045],-.19):null;
  for (const side of [-1,1]){
    for (let i=0;i<4;i++) shape(body,i%2?'#ebdec5':'#f9efdb',
      [side*(.071+i*.008),.286-i*.013,-.100-i*.014],[.044,.039,.103],.18);
  }
  const tail=new T.Group();
  tail.position.set(0,.296,-.137);body.add(tail);
  for(let i=0;i<5;i++){
    const t=shape(tail,i%2?'#d9c9a9':'#eee0c6',[(i-2)*.029,.048,-.087],[.023,.029,.111],.43+i*.017);
    t.rotation.y=(i-2)*.17;
  }
  const head=new T.Group();head.position.set(0,.393,.133);body.add(head);
  shape(head,'#f5ead6',[0,-.007,0],[.058,.056,.058]);
  shape(head,'#e7d8bb',[0,-.034,.012],[.046,.027,.044]);
  shape(head,'#bc3e32',[0,-.051,.055],[.021,.029,.018],.18);
  for(let i=0;i<4;i++) shape(head,i%2?'#c94a3d':'#dc5f4c',[0,.049+Math.sin((i+.5)/4*Math.PI)*.014,-.035+i*.020],
    [.016,.028-(i===3?.008:0),.016],.15);
  const beakG=new T.ConeGeometry(.020,.060,8);
  const beak=new T.Mesh(beakG,color('#d7a355'));beak.rotation.x=Math.PI/2;
  beak.position.set(0,-.011,.072);beak.raycast=()=>{};head.add(beak);
  const eyes=[-1,1].map(side=>{
    const open=[shape(head,'#5f422d',[side*.048,.013,.028],[.012,.013,.010]),
      shape(head,'#251d17',[side*.054,.013,.030],[.007,.009,.007]),
      shape(head,'#fff5de',[side*.059,.017,.031],[.0027,.0032,.002])];
    const shut=shape(head,'#5f422d',[side*.055,.010,.030],[.002,.0025,.011]);shut.visible=false;
    return {open,shut};
  });

  // 腿在世界落脚点与身体关节间解算；脚掌不是跟着身体平移的贴图。
  const up=new T.Vector3(0,1,0), delta=new T.Vector3(), a=new T.Vector3(), knee=new T.Vector3(), tip=new T.Vector3();
  function segment(mesh,from,to,r){
    delta.subVectors(to,from);const len=delta.length();
    mesh.position.copy(from).addScaledVector(delta,.5);
    mesh.scale.set(r,len*.51,r);
    if(len>1e-6)mesh.quaternion.setFromUnitVectors(up,delta.normalize());
  }
  const legs=[-1,1].map((side,i)=>{
    const upper=shape(rig,'#cdb88e',[0,0,0],[.01,.01,.01]);
    const hock=shape(rig,'#b6864f',[0,0,0],[.01,.01,.01]);
    const foot=new T.Group();rig.add(foot);
    for(const toe of [-1,0,1]){
      const length=toe===0?.071:.049;
      const digit=shape(foot,i?'#c69250':'#a97940',[toe*.017,.007,length*.40],[.006,.006,length*.52]);
      digit.rotation.y=toe*.42;
    }
    shape(foot,i?'#c69250':'#a97940',[0,.009,-.014],[.009,.008,.022]);
    const shadow=new T.Mesh(shadowGeometry,shadowMaterial);
    shadow.raycast=()=>{};shadow.rotation.x=-Math.PI/2;shadow.scale.set(.091,.066,1);root.add(shadow);
    return {side,upper,hock,foot,shadow,x:0,z:0,h:0,contact:true,footYaw:0};
  });
  let yaw=.8, phase=0, next=.025, moving=false, swing=null, nextLeg=0, valid=false;
  let px=Infinity,pz=Infinity, stepCount=0, total=0, latched=false, state='standing', oldDelta=0;
  const tmp={x:0,z:0};
  const peckTip=new T.Vector3(0,-.011,.102), peckWorld=new T.Vector3();
  let feedRead={active:false,bend:0,touching:false,target:null};
  let sleepBlend=0,breath=0;
  let noticeBlend=0,noticeYaw=0;
  function around(leg,lead=0,tx=root.position.x,tz=root.position.z){
    const sx=Math.cos(yaw),sz=-Math.sin(yaw),fx=Math.sin(yaw),fz=Math.cos(yaw);
    return {x:tx+sx*STANCE*leg.side+fx*lead,z:tz+sz*STANCE*leg.side+fz*lead};
  }
  function lay(leg,p,h){
    leg.x=p.x;leg.z=p.z;leg.h=h;leg.contact=h<1e-8;
  }
  function initialize(){
    legs.forEach((leg,i)=>{lay(leg,around(leg,i===0?.013:-.013),0);leg.footYaw=yaw;});
    valid=true;swing=null;next=.026;nextLeg=0;moving=false;
  }
  function start(leg,target,range,closing=false){
    swing={leg,from:{x:leg.x,z:leg.z,h:leg.h,yaw:leg.footYaw},target,range,clock:0,closing};
    leg.contact=false;
  }
  function advanceSwing(amount){
    swing.clock+=amount;
    const t=clamp(swing.clock/swing.range),s=ease(t),leg=swing.leg;
    tmp.x=lerp(swing.from.x,swing.target.x,s);tmp.z=lerp(swing.from.z,swing.target.z,s);
    const h=swing.closing
      ? swing.from.h*(1-s)+(swing.from.h<.008?.012*Math.sin(Math.PI*t):0)
      : Math.max(0,swing.from.h*(1-s)+STRIDE_LIFT*Math.sin(Math.PI*t)**1.25);
    lay(leg,tmp,t===1?0:h);
    leg.contact=t===1;
    leg.footYaw=swing.from.yaw+shortest(swing.from.yaw,yaw)*s;
    if(t===1){swing=null;stepCount+=1;}
  }
  function pose(){
    const sx=Math.cos(yaw),sz=-Math.sin(yaw),fx=Math.sin(yaw),fz=Math.cos(yaw);
    rig.rotation.y=yaw;
    for(const leg of legs){
      const dx=leg.x-root.position.x,dz=leg.z-root.position.z;
      const x=sx*dx+sz*dz,z=fx*dx+fz*dz;
      a.set(leg.side*.055,.226+body.position.y,-.035);
      knee.set((leg.side*.058+x)*.5,.107+body.position.y*.45+leg.h*.36,z*.42-.034);
      tip.set(x,leg.h+.015,z+.004);
      segment(leg.upper,a,knee,.012);segment(leg.hock,knee,tip,.008);
      leg.foot.position.set(x,.002+leg.h,z);
      leg.foot.rotation.y=shortest(yaw,leg.footYaw);
      leg.foot.rotation.x=-Math.min(.22,leg.h*5);
      leg.shadow.position.set(dx,.002,dz);
      leg.shadow.visible=rig.visible&&leg.contact;
    }
  }
  function update(motion){
    const distance=motion.active && Number.isFinite(motion.distanceM) ? Math.max(0,motion.distanceM):0;
    const dt=clamp(motion.dt||0,0,.05);
    const newYaw=distance>1e-7&&Math.hypot(motion.dx||0,motion.dz||0)>1e-7 ? Math.atan2(motion.dx,motion.dz) : null;
    const alone=Math.hypot(root.position.x-px,root.position.z-pz);
    const relocated=alone>Math.max(.09,distance+.035);
    px=root.position.x;pz=root.position.z;
    if(!motion.active){
      // 暂停时保住落脚；离院期间逻辑鸡仍会走，下次可见时在当前位置重新落脚。
      if(alone>1e-7) valid=false;
      latched=false;
      return;
    }
    if(!valid||relocated){
      if(newYaw!==null) yaw=newYaw;
      initialize();
    }
    if(newYaw!==null){
      const turn=shortest(yaw,newYaw);
      yaw+=clamp(turn,-dt*13,dt*13);
      // 到位后重新迈第一脚，不留上一轮的收脚相位。
      if(!moving){
        next=0;
        if(swing?.closing){nextLeg=legs.indexOf(swing.leg);swing=null;}
      }
      moving=true;latched=true;total+=distance;phase=(phase+distance/(2*STEP))%1;
      let left=distance;
      while(left>1e-9){
        if(!swing){
          if(next>left){next-=left;break;}
          left-=next;next=0;
          // 锐转时先松开离身体最远的脚；直走照常轮换。
          const hovering=legs.findIndex(leg=>!leg.contact);
          const i=hovering>=0?hovering:Math.abs(turn)>1.05 && !oldDelta ? Number(Math.hypot(legs[1].x-px,legs[1].z-pz)>Math.hypot(legs[0].x-px,legs[0].z-pz)) : nextLeg;
          const sx=Math.sin(newYaw),sz=Math.cos(newYaw);
          start(legs[i],around(legs[i],0,px+sx*.111,pz+sz*.111),STEP*.81);
          nextLeg=1-i;
        }
        const piece=Math.min(left,swing.range-swing.clock);
        advanceSwing(piece);left-=piece;
        if(!swing)next=STEP*.19;
      }
      oldDelta=Math.abs(turn)>1.05?1:0;
      state='walking';
    } else if(!motion.active){
      // 切离或暂停只冻结当前姿态；读档新位置由上方的定位检查重新摆脚。
      latched=false;
    } else {
      if(moving){
        const closing=swing?.leg;
        moving=false;swing=null;oldDelta=0;
        // 实际位置停住后，只将悬空脚落稳。原承重脚一直压在原坐标。
        if(closing && !closing.contact)start(closing,around(closing,.015),.18,true);
      }
      if(swing?.closing)advanceSwing(dt);
      state=swing?'settling':'standing';
    }
    const bob=moving?Math.sin(phase*TWO_PI*2)*.008:0;
    const headBob=moving?Math.sin(phase*TWO_PI*2-.70):0;
    body.position.y=lerp(body.position.y,bob,clamp(dt*12));
    head.position.y=lerp(head.position.y,.393+headBob*.009,clamp(dt*14));
    head.position.z=lerp(head.position.z,.133+headBob*.017,clamp(dt*14));
    const feeding=peckEnabled && motion.active && !moving && motion.feedPose?.active && !swing;
    const bend=feeding?motion.feedPose.bend:0;
    if(feeding){
      const target=motion.feedTarget;
      const goalYaw=Math.atan2(target.x-root.position.x,target.z-root.position.z);
      yaw+=clamp(shortest(yaw,goalYaw),-dt*10,dt*10);
      const dx=target.x-root.position.x,dz=target.z-root.position.z;
      const localX=Math.cos(yaw)*dx-Math.sin(yaw)*dz;
      const localZ=Math.sin(yaw)*dx+Math.cos(yaw)*dz;
      const angle=1.05*bend;
      head.rotation.x=angle;
      // 喙尖从头部关节解算到实际米粒，不下压整只母鸡。
      const tipY=-.011*Math.cos(angle)-.102*Math.sin(angle);
      const tipZ=-.011*Math.sin(angle)+.102*Math.cos(angle);
      head.position.set(lerp(0,localX,bend),lerp(.393,target.y-tipY-body.position.y,bend),lerp(.133,localZ-tipZ,bend));
      state=bend>0?'pecking':'feeding';
    }else{
      head.rotation.x=lerp(head.rotation.x,0,clamp(dt*18));
      head.position.x=lerp(head.position.x,0,clamp(dt*18));
    }
    const looking=motion.attention&&!moving&&!swing&&!feeding&&!motion.sleeping;
    noticeBlend=lerp(noticeBlend,looking?1:0,clamp(dt*12));
    if(looking){const desired=Math.atan2(motion.attention.x-root.position.x,motion.attention.z-root.position.z);
      noticeYaw=lerp(noticeYaw,clamp(shortest(yaw,desired),-.9,.9),clamp(dt*10));}
    else noticeYaw=lerp(noticeYaw,0,clamp(dt*10));
    head.rotation.y=noticeYaw*noticeBlend*(motion.reduceMotion ? .5 : 1);
    if(noticeBlend>.001&&!feeding){head.position.y=.393+headBob*.009+(motion.reduceMotion ? .025 : .055)*noticeBlend;head.rotation.x=lerp(head.rotation.x,-.12,noticeBlend);}
    if(looking)state='watching-player';
    const settleToSleep=motion.sleeping && !moving && !swing;
    sleepBlend=lerp(sleepBlend,settleToSleep?1:0,clamp(dt*6));
    breath+=dt;
    if(sleepBlend>.001){
      body.position.y=lerp(body.position.y,-.095+Math.sin(breath*2.4)*.0015,sleepBlend);
      head.position.y=lerp(head.position.y,.343,sleepBlend);
      head.position.z=lerp(head.position.z,.058,sleepBlend);
      head.rotation.x=lerp(head.rotation.x,.35,sleepBlend);
      if(!feeding)state=sleepBlend>.96?'sleeping':settleToSleep?'settling-to-sleep':'waking';
    }
    eyes.forEach(({open,shut})=>{open.forEach(e=>e.visible=sleepBlend<.7);shut.visible=sleepBlend>=.7;});
    if(peckEnabled){
      const neckMid=peckWorld.set(head.position.x*.4,lerp(.333,.235,bend),lerp(.105,.150,bend));
      a.set(0,.285,.060);segment(neckLower,a,neckMid,.050);
      tip.set(head.position.x,head.position.y-.025,head.position.z-.010);segment(neckUpper,neckMid,tip,.044);
    }
    tail.rotation.x=lerp(tail.rotation.x,moving?Math.sin(TWO_PI*phase)*.045:0,clamp(dt*14));
    pose();
    if (!peckEnabled) return;
    peckWorld.copy(peckTip);head.localToWorld(peckWorld);
    feedRead={active:!!feeding,bend,touching:!!feeding&&motion.feedPose.touching,
      contacts:motion.feedPose?.contacts||0,beak:{x:peckWorld.x,y:peckWorld.y,z:peckWorld.z},
      target:feeding?{...motion.feedTarget}:null};
  }
  return {update,tint(t){for(const {m,base} of palette.values())m.color.copy(base).multiplyScalar(t);},
    read(){return {visible:rig.visible,state,latched,yaw,heading:{x:Math.sin(yaw),z:Math.cos(yaw)},distanceM:total,stepCount,feeding:feedRead,
      sleepBlend,eyesClosed:sleepBlend>=.7,bodyHeight:body.position.y+.25,
      noticeBlend,headYaw:head.rotation.y,headHeight:head.position.y,
      feet:legs.map(l=>({side:l.side,x:l.x,y:l.h,z:l.z,support:l.contact}))};},
    dispose(){geometry.dispose();beakG.dispose();for(const {m} of palette.values())m.dispose();}};
}
