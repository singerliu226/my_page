import { makeZhouAunt } from './zhouAunt.js';
import { createSluiceChild } from './fieldSluiceChild.js';

// 与 fieldSluice 的世界坐标一致：沟往 −Z，两个角色都在原干埂上落脚。
const CX = 30.98, CZ = -1.83, GROUND = .018;
const ADULT_X = 30.48, ADULT_Z = -1.13;
const CHILD_X = 31.27, CHILD_Z = -1.080;
const STONE_START = [30.44, .040, -1.337];
const STONE_END = [30.831, .117, -1.742];
const GRASP_BOARD = .40, GRASP_STONE = .52, INSERT_STONE = .696, SETTLE = .73;
const clamp = (t) => Math.max(0, Math.min(1,t));
const ease = (t) => { const e = clamp(t); return e*e*(3-2*e); };
const segment = (t,from,to) => ease((t-from)/(to-from));
const mix = (a,b,t) => a + (b-a)*t;

export function createSluiceHelpScene(T) {
  const group = new T.Group();
  group.name = '周姨与孩子扶分水板';
  const V = (x=0,y=0,z=0) => new T.Vector3(x,y,z);
  const mat = (color) => new T.MeshStandardMaterial({ color, roughness: .91 });
  const ellipsoid = new T.SphereGeometry(1, 14, 10);
  const roundRod = new T.CylinderGeometry(1,1,1,10);
  const ellipseShadow = new T.CircleGeometry(1, 18);
  const shadowMat = new T.MeshBasicMaterial({ color:0x3e462d, transparent:true, opacity:.23, depthWrite:false, polygonOffset:true, polygonOffsetFactor:-2 });
  const shoeMat = mat('#4b5345'), childShoe = mat('#b57d48'), skin = mat('#d7ae83'), cheek = mat('#bf9273');
  const hair = mat('#44372f'), shorts = mat('#6e938d'), girlShorts = mat('#6d8191');
  const shirt = mat('#efe1bf'), girlShirt = mat('#c98979'), workCoat = mat('#607c84'), workCuff = mat('#a4ab8c'), pants = mat('#5b6255');
  const ink = mat('#463a35');
  const up = V(0,1,0);

  function oval(parent, name, material, dims) {
    const body = new T.Mesh(ellipsoid,material);
    body.name=name; body.scale.set(...dims); body.castShadow=true; parent.add(body);
    return body;
  }
  function rod(parent, name, material, radius) {
    const part = new T.Mesh(roundRod,material);
    part.name=name; part.castShadow=true; parent.add(part);
    return { part,radius };
  }
  function stretch(link, a,b) {
    const d=b.clone().sub(a);
    link.part.position.copy(a).lerp(b,.5);
    link.part.scale.set(link.radius, Math.max(d.length(),.001)*1.075, link.radius);
    link.part.quaternion.setFromUnitVectors(up,d.normalize());
  }
  function actor(adult) {
    const node = new T.Group(); node.name=adult?'周姨':'扶板的孩子'; group.add(node);
    const cloth=adult?workCoat:shirt, lower=adult?pants:shorts;
    const hips=oval(node,'髋部',lower,adult?[.157,.100,.101]:[.111,.080,.086]);
    const body=oval(node,'上衣',cloth,adult?[.173,.238,.115]:[.135,.167,.091]);
    const neckLink=rod(node,'脖颈',skin,adult?.050:.040);
    const collar=oval(node,'领口',adult?workCuff:shirt,adult?[.082,.055,.055]:[.062,.041,.046]);
    const head=new T.Group(); head.name='头与发'; node.add(head);
    const dims=adult?[.105,.129,.101]:[.105,.119,.100];
    const face=oval(head,'面部',skin,dims);
    face.position.z=.012;
    const cap=oval(head,'头发',hair,[dims[0]*1.02,dims[1]*.79,dims[2]*1.06]);
    cap.position.set(0,.047,-.029);
    for(const side of [-1,1]){
      const ear=oval(head,'耳朵',cheek,[.022,.035,.021]);
      ear.position.set(side*.099,-.008,.009);
      const eye=oval(head,'眼睛',ink,[.012,.014,.005]);
      eye.position.set(side*.039,.002,.104);
    }
    const nose=oval(head,'鼻梁',skin,[.018,.025,.025]); nose.position.set(0,-.021,.103);
    const mouth=oval(head,'嘴',cheek,[.028,.007,.004]); mouth.position.set(0,-.055,.099);
    if(adult){
      const bun=oval(head,'发髻',hair,[.057,.055,.049]); bun.position.set(0,.041,-.127);
      const tie=oval(head,'束发绳',workCuff,[.039,.035,.011]); tie.position.set(0,.042,-.11);
    }
    const tails=[];
    if(!adult){
      for(const side of [-1,1]){
        const tuft=oval(head,'额发',hair,[.037,.056,.035]); tuft.position.set(side*.049,.078,.045); tuft.rotation.z=side*.66; tuft.scale.y*=side>0?.89:1.06;
        const tail=oval(head,'扎发',hair,[.035,.074,.034]); tail.position.set(side*.102,-.04,-.013); tail.rotation.z=side*.31; tails.push(tail);
      }
    }
    const shoes = [0,1].map(()=>oval(node,'站在干埂的鞋',adult?shoeMat:childShoe,adult?[.065,.044,.111]:[.057,.034,.086]));
    const legs = [0,1].map(()=>({ upper:rod(node,'大腿',lower,adult?.063:.054), knee:oval(node,'膝',lower,adult?[.060,.061,.060]:[.049,.053,.049]),
      shin:rod(node,'小腿',adult?pants:skin,adult?.046:.041) }));
    const arms=[0,1].map(()=>({
      shoulder:oval(node,'袖山',cloth,adult?[.061,.068,.065]:[.049,.053,.049]),
      sleeve:rod(node,'袖',cloth,adult?.049:.041), forearm:rod(node,'小臂',skin,adult?.035:.029),
      cuff:oval(node,'袖口',adult?workCuff:cloth,adult?[.041,.040,.041]:[.033,.034,.033]),
      elbow:oval(node,'肘',skin,adult?[.037,.036,.037]:[.031,.030,.031]),
      hand:oval(node,'手掌',skin,adult?[.036,.040,.026]:[.032,.034,.023]),
      fingers:oval(node,'握住物件的手指',skin,adult?[.034,.014,.018]:[.029,.012,.016]),
      thumb:oval(node,'拇指',skin,adult?[.013,.022,.017]:[.011,.018,.014]),
    }));
    const shadow=new T.Mesh(ellipseShadow,shadowMat);
    shadow.rotation.x=-Math.PI/2; shadow.scale.set(adult?.202:.155,adult?.192:.144,1); node.add(shadow);
    return {adult,node,body,collar,neckLink,hips,head,shoes,legs,arms,tails,shadow};
  }

  const adult=actor(true), child=actor(false);
  const illustrated=makeZhouAunt(T,group);
  const paintedChild=createSluiceChild(T,group);
  let childLook;
  const wedgeShape=new T.Shape();
  wedgeShape.moveTo(-.045,-.032); wedgeShape.lineTo(.045,-.032); wedgeShape.lineTo(.030,.024);
  wedgeShape.lineTo(-.014,.041); wedgeShape.lineTo(-.04,.019); wedgeShape.closePath();
  const wedge = new T.Mesh(new T.ExtrudeGeometry(wedgeShape,{depth:.064,bevelEnabled:false,curveSegments:1}),mat('#a8b5a2'));
  wedge.geometry.translate(0,0,-.032);
  wedge.name='原地拾起的楔石'; wedge.castShadow=true; group.add(wedge);

  function foot(fx,fy,fz,x1,z1,t,first,second,third,fourth) {
    // 每只脚交替迈出，抬脚时另一只维持落点；返回也用逐步移位。
    const out=segment(t,first,second), back=segment(t,third,fourth), a=out*(1-back);
    const y=fy + .072*(Math.sin(Math.PI*out) + Math.sin(Math.PI*back));
    return V(mix(fx,x1,a),y,mix(fz,z1,a));
  }

  function elbow(shoulder, wrist, outward, upperLen, lowerLen) {
    const towards=wrist.clone().sub(shoulder);
    const distance=towards.length();
    towards.multiplyScalar(1/Math.max(distance,.001));
    // 保留弯肘的方向，避免穿过正面的手或突然反折。
    const d=Math.min(distance,upperLen+lowerLen-.005);
    const a=(upperLen*upperLen-lowerLen*lowerLen+d*d)/(2*d);
    const bend=Math.sqrt(Math.max(.00001,upperLen*upperLen-a*a));
    const side=V(outward,-.12,.73);
    side.addScaledVector(towards,-side.dot(towards)).normalize();
    return { point:shoulder.clone().addScaledVector(towards,a).addScaledVector(side,bend), limited:distance>upperLen+lowerLen };
  }

  function posed(rig, feet, kneeBend, lean, lookX, wrists) {
    const h=rig.adult ? {hip:.79,drop:.426,body:.42,head:.586,s:.132} : {hip:.55,drop:.28,body:.317,head:.467,s:.103};
    const origin=feet[0].clone().lerp(feet[1],.5);
    const ground=Math.min(feet[0].y,feet[1].y);
    const hip=V(origin.x,ground+h.hip-h.drop*kneeBend,origin.z+.06*kneeBend);
    const neck=hip.clone().add(V(lookX*.18*lean,h.body*(1-.62*lean),-(rig.adult?.34:.34)*lean));
    const spine=neck.clone().sub(hip);
    rig.shadow.position.set(origin.x,ground+.002,origin.z);
    rig.hips.position.copy(hip);
    rig.body.position.copy(hip).lerp(neck,.46);
    rig.body.quaternion.setFromUnitVectors(up,spine.clone().normalize());
    rig.collar.position.copy(neck);
    rig.head.position.copy(neck).add(V(lookX*.047*lean, h.head-h.body-.044*lean,-.058*lean));
    stretch(rig.neckLink,neck.clone().add(V(0,-.040,.010)),rig.head.position.clone().add(V(0,-.077,.023)));
    rig.head.rotation.set(.55*lean,Math.PI+lookX*.63,0,'YXZ');
    const hands=[], armLengths=[];
    for(let i=0;i<2;i++){
      const side=i===0?-1:1;
      const footPoint=feet[i], leg=rig.legs[i];
      const sock=footPoint.clone().add(V(0,rig.adult?.062:.055,.008));
      const legHip=hip.clone().add(V(side*(rig.adult?.087:.071),0,.006));
      const joint=legHip.clone().lerp(sock,.51).add(V(0,-.015,-.23*kneeBend));
      leg.knee.position.copy(joint);
      stretch(leg.upper,legHip,joint);
      stretch(leg.shin,joint,sock);
      const shoe=rig.shoes[i];
      shoe.position.copy(footPoint).add(V(.012*lookX,rig.adult?.044:.034,-.028));
      shoe.rotation.y=lookX*.3-.10*side;
      const shoulder=neck.clone().add(V(side*h.s,-.036,.014));
      const defaultWrist=shoulder.clone().add(V(side*(rig.adult?.057:.035),-(rig.adult?.414:.305),-.023));
      const order=wrists[i];
      const reach=order ? defaultWrist.clone().lerp(order.point,order.weight??1) : defaultWrist;
      const type=order?.type||'idle';
      const arm=rig.arms[i];
      arm.shoulder.position.copy(shoulder).lerp(rig.body.position,.22);
      const jointE=elbow(shoulder,reach,side*(rig.adult?.75:.65),rig.adult?.294:.259,rig.adult?.305:.271);
      stretch(arm.sleeve,shoulder,jointE.point);
      stretch(arm.forearm,jointE.point,reach);
      arm.elbow.position.copy(jointE.point);
      arm.cuff.position.copy(jointE.point).lerp(shoulder,.12);
      arm.hand.position.copy(reach);
      const slope=reach.clone().sub(jointE.point).normalize();
      arm.hand.quaternion.setFromUnitVectors(up,slope);
      arm.fingers.position.copy(reach).addScaledVector(slope,.016);
      arm.thumb.position.copy(reach).add(V(side*.027,0,0));
      if(type==='board'){
        arm.hand.rotation.set(.94,0,0);
        arm.fingers.position.copy(reach).add(V(0,.026,-.008));
        arm.fingers.rotation.set(.10,0,0);
      } else if(type==='stone'){
        arm.hand.rotation.set(.35,0,-.6);
        arm.fingers.position.copy(reach).add(V(0,-.026,-.008));
        arm.fingers.rotation.set(0,-.45,0);
      }
      hands.push(arm.hand.position.toArray());
      armLengths.push({ stretch:jointE.limited });
    }
    return { feet:feet.map(p=>p.toArray()), hips:hip.toArray(), hands, armLengths };
  }

  let diagnostic = {};
  let stamp = '';
  function update({ present=false, progress=null, completed=false, gender='boy', open=false,
    playerX=31.26, playerY=GROUND, playerZ=-.458, close=false, reduced=false }={}) {
    const active=Number.isFinite(progress), t=active?clamp(progress):0;
    const next=[present,active,t,completed,gender,open,playerX,playerY,playerZ,close,reduced].join('|');
    if(next===stamp)return;
    stamp=next;
    const visible=present||active;
    adult.node.visible=visible; child.node.visible=active;
    wedge.visible=visible||completed;
    const raised=open ? .114 : 0;
    const lift=active ? .018*segment(t,GRASP_BOARD,.50)*(1-segment(t,INSERT_STONE,SETTLE)) : 0;
    const seat=active?segment(t,INSERT_STONE,SETTLE):0;
    const boardOffsetY=raised*(1-seat)+lift;
    const squeezed=active?segment(t,SETTLE,.83):+(completed&&!open);

    const from=V(...STONE_START);
    // 楔石在手中先被举到木板侧面，再向下压入槽；贴石顶的右掌会一同移动。
    const raisedStone=V(30.604,.385,-1.543);
    const aboveSlot=V(30.831,.280+raised*(1-seat),-1.742);
    const to=V(...STONE_END).add(V(0,raised*(1-seat),0));
    const wedgePoint=completed&&!active ? V(...STONE_END) : !active || t<GRASP_STONE ? from
      : t<.598 ? from.clone().lerp(raisedStone,segment(t,GRASP_STONE,.598))
      : t<.646 ? raisedStone.clone().lerp(aboveSlot,segment(t,.598,.646))
      : aboveSlot.clone().lerp(to,segment(t,.646,INSERT_STONE));
    wedge.position.copy(wedgePoint);
    wedge.rotation.set(0,mix(-.16,.09,active?segment(t,GRASP_STONE,INSERT_STONE):+completed),0);

    const adultFeet=[V(ADULT_X-.092,GROUND,ADULT_Z+.019),V(ADULT_X+.10,GROUND,ADULT_Z-.025)];
    const adultBend=active ? segment(t,.18,.446)*(1-segment(t,.77,.95)) : 0;
    const rockTouch=wedgePoint.clone().add(V(-.007,.061,.009));
    const stoneReach=active ? segment(t,.385,GRASP_STONE)*(1-segment(t,SETTLE,.854)) : 0;
    const adultR=stoneReach>.001 ? {point:rockTouch,weight:stoneReach,type:stoneReach>.94?'stone':'reach'} : null;
    const actorA=posed(adult,adultFeet,adultBend,adultBend,.72,[null,adultR]);
    let actorB=null;
    if(active){
      child.body.material=child.collar.material=gender==='girl'?girlShirt:shirt;
      child.hips.material=gender==='girl'?girlShorts:shorts;
      child.tails.forEach(tail=>{tail.visible=gender==='girl';});
      child.legs.forEach(leg=>{leg.upper.part.material=leg.knee.material=child.hips.material;});
      child.arms.forEach(arm=>{arm.shoulder.material=arm.sleeve.part.material=arm.cuff.material=child.body.material;});
      const crouch=segment(t,.16,.335)*(1-segment(t,.766,.870));
      const feet=[
        foot(playerX-.070,playerY,playerZ-.019,CHILD_X-.073,CHILD_Z-.084,t,.02,.125,.871,.937),
        foot(playerX+.073,playerY,playerZ+.030,CHILD_X+.08,CHILD_Z+.071,t,.123,.233,.928,1),
      ];
      const latch=segment(t,.284,GRASP_BOARD)*(1-segment(t,.765,.851));
      const v=feet[0].clone().lerp(feet[1],.5);
      const wrists=[-.034,.104].map((dx,i)=>{
        const goal=V(CX+dx,.235+boardOffsetY,CZ+.062);
        const rest=V(v.x+(i===0?-.155:.154),playerY+.351-.042*crouch,v.z-.17);
        return latch>.001 ? {point:rest.lerp(goal,latch),type:latch>.92?'board':'reach'} : null;
      });
      actorB=posed(child,feet,crouch,crouch,-.30,wrists);
    }
    childLook={gender,t:progress,close,anchor:[playerX,playerY+.004,playerZ],boardOffset:boardOffsetY,reduced};
    illustrated.set({visible,feet:adultFeet.map(p=>p.toArray()),lean:adultBend,progress:active?t:null,
      stone:wedgePoint.toArray(),reach:actorA.hands[1],holding:active&&t>=GRASP_STONE&&t<=SETTLE});
    diagnostic={
      present:visible, active, progress:active?t:null, childVisible:active,
      boardOffsetY, waterProgress:squeezed, boardSettled:t>=SETTLE||completed,
      boardGrip:t>=GRASP_BOARD&&t<=.765&&active, wedgeSeated:t>=INSERT_STONE||completed,
      wedgeHeld:t>=GRASP_STONE&&t<=SETTLE&&active, wedge:wedge.position.toArray(),
      child:actorB, adult:actorA,
    };
  }
  update();
  return {group,update,prepareArt(){
    illustrated.prepareArt();
    paintedChild.prepareArt();
  },face(camera,tod){
    if(illustrated.face(camera,tod))adult.node.visible=false;
    else adult.node.visible=!!diagnostic.present;
    child.node.visible=!paintedChild.draw(camera,tod,childLook) && diagnostic.active;
  },get childIllustrated(){return paintedChild.diagnostic.shown;},
  get diagnostic(){return {...diagnostic,zhou:illustrated.diagnostic,paintedChild:paintedChild.diagnostic};}};
}
