// 本地程序试装：只画猫，不接管寻路、托管或存档。
import { makeCatCoat } from './catCoat.js';

const cycleMeters = .53;
const supportFraction = .57;
const footSeparation = .068;
const footHeight = .027;
const turnCycleMeters = .34;
const turnResponse = 12; // 只限制模型转身，不限制猫沿路径移动。
const shortTurnMeters = .33;
const wrapAngle = a => Math.atan2(Math.sin(a),Math.cos(a));
const clamp = (n,min,max) => Math.max(min,Math.min(max,n));
const smooth = (t) => t * t * (3 - 2 * t);
const noPick = () => {};

export function makeCatMotionTrial(THREE, { unified = false, duties = null } = {}) {
  const group = new THREE.Group();
  group.name = 'cat-motion-trial';
  group.visible = false;
  const body = new THREE.Group();
  group.add(body);
  const coat=unified?makeCatCoat(THREE):null;
  const mat = (color, roughness = .86) => new THREE.MeshStandardMaterial({ color, roughness });
  const color = (key,old,ink,roughness) => coat?coat.material(coat.palette[key],ink):mat(old,roughness);
  const orange = color('ginger','#e1a052'), ochre = color('amber','#c87c3a'), stripe = color('line','#b76330',.05);
  const cream = color('cream','#ffdda3'), earPink = color('ear','#cf7869'), noseMat = color('nose','#ae5a4c',.12,.69);
  const dark = color('eyes','#493025',.05,.64), glint = color('light','#fff0cd',.04,.63);
  const cloth = color('apron','#3b789c',.13), hem = color('hem','#285873',.13), pocket = color('pocket','#558bab',.12);
  const ball = new THREE.SphereGeometry(1, 16, 12);
  const paintedFur=coat?.material('#ffffff',.30,true);

  function mesh(parent, geometry, material, x = 0, y = 0, z = 0) {
    const obj = new THREE.Mesh(geometry, material);
    obj.position.set(x, y, z);
    obj.raycast = noPick;
    parent.add(obj);
    return obj;
  }
  function oval(parent, material, x, y, z, w, h, d, shape=ball) {
    const obj = mesh(parent, shape, material, x, y, z);
    obj.scale.set(w, h, d);
    return obj;
  }
  function roundedPath(w, h, r) {
    const p = new THREE.Shape(), a = w / 2, b = h / 2;
    p.moveTo(-a+r,-b); p.lineTo(a-r,-b); p.quadraticCurveTo(a,-b,a,-b+r);
    p.lineTo(a,b-r); p.quadraticCurveTo(a,b,a-r,b); p.lineTo(-a+r,b);
    p.quadraticCurveTo(-a,b,-a,b-r); p.lineTo(-a,-b+r); p.quadraticCurveTo(-a,-b,-a+r,-b);
    return p;
  }
  function panel(parent, material, w, h, x, y, z, radius) {
    const outline=roundedPath(w,h,radius);
    if(unified){
      const edge=outline.getPoints(7), rings=7, columns=edge.length-1;
      const positions=[0,0,0],indices=[];
      for(let j=1;j<=rings;j++)for(let k=0;k<columns;k++){
        const u=edge[k].x*j/rings,v=edge[k].y*j/rings;
        const gx=x+u;
        positions.push(u,v, (x*x-gx*gx)*2.15 + (y-.326)**2*.65 - (y+v-.326)**2*.65);
      }
      for(let k=0;k<columns;k++){
        const kn=(k+1)%columns;
        indices.push(0,1+k,1+kn);
        for(let j=1;j<rings;j++){
          const a=1+(j-1)*columns+k,b=1+(j-1)*columns+kn,c=a+columns,d=b+columns;
          indices.push(a,c,d,a,d,b);
        }
      }
      const g=new THREE.BufferGeometry();
      g.setAttribute('position',new THREE.Float32BufferAttribute(positions,3));
      g.setIndex(indices);g.computeVertexNormals();
      return mesh(parent,g,material,x,y,z);
    }
    return mesh(parent, new THREE.ExtrudeGeometry(outline, { depth:.004,
      bevelEnabled:true, bevelSize:.004, bevelThickness:.003, bevelSegments:2, curveSegments:4, steps:1 }), material,x,y,z);
  }
  function piping(parent, material, points, radius) {
    const path = new THREE.CatmullRomCurve3(points.map(point=>new THREE.Vector3(...point)));
    return mesh(parent, new THREE.TubeGeometry(path, 12, radius, 6, false), material);
  }

  const belly = unified
    ? oval(body,paintedFur,0,.328,0,.178,.186,.140,coat.paintBall('belly'))
    : oval(body, orange, 0,.337,0, .153,.174,.122);
  belly.castShadow = true;
  if(!unified)oval(body, cream, 0,.445,.076, .102,.092,.058);
  if(!unified)for (const side of [-1,1]) {
    const flank=oval(body, ochre, side*.132,.360,-.006,.025,.014,.081);
    flank.rotation.x=.23;
    oval(body, stripe, side*.134,.319,-.013,.020,.010,.073).rotation.x=-.12;
  }

  panel(body, hem, unified?.325:.251,unified?.244:.203,0,unified?.312:.331,unified?.147:.115,unified?.064:.05);
  panel(body, cloth, unified?.315:.235,unified?.235:.192,0,unified?.313:.335,unified?.150:.123,unified?.060:.047);
  const apronPocket=panel(body, pocket, unified?.125:.108,unified?.075:.068,.016,.303,unified?.154:.135,unified?.022:.015);
  if(!unified)apronPocket.rotation.z=-.07;
  piping(body, hem, unified?[[-.044,.339,.153],[.013,.337,.158],[.075,.339,.144]]:
    [[-.032,.333,.148],[.010,.331,.15],[.067,.328,.147]], unified?.0019:.003);
  for (const side of [-1,1]) {
    // 围裙的两根肩带各有前、肩顶和后段，转身时仍认得出。
    piping(body, cloth, unified?[[side*.093,.425,.135],[side*.103,.466,.095],[side*.102,.493,.024],
      [side*.092,.472,-.071],[side*.058,.424,-.122],[side*.036,.370,-.143]]:
      [[side*.076,.414,.115],[side*.089,.466,.084],[side*.090,.486,.012],
        [side*.077,.475,-.062],[side*.038,.420,-.104],[side*.017,.378,-.120]], unified?.014:.012);
    if(!unified)oval(body, glint, side*.082,.418,.132,.007,.007,.004);
  }
  piping(body, unified?cloth:hem, unified?[[-.163,.369,.052],[-.159,.369,-.059],[-.095,.368,-.117],[0,.367,-.143],
    [.095,.368,-.117],[.159,.369,-.059],[.163,.369,.052]]:
    [[-.148,.373,-.007],[-.13,.372,-.065],[0,.370,-.128],[.13,.372,-.065],[.148,.373,-.007]], unified?.013:.010);
  oval(body, cloth, -.021,.372,unified?-.148:-.131,.024,.010,.009).rotation.z=.5;
  oval(body, cloth, .026,.372,unified?-.150:-.134,.027,.010,.009).rotation.z=-.45;

  const head = new THREE.Group();
  head.position.set(0,.574,.012);
  body.add(head);
  if(unified)oval(head,paintedFur,0,.009,0,.206,.145,.148,coat.paintBall('head')).castShadow=true;
  else {
    oval(head, orange, 0,.009,0,.165,.128,.139).castShadow = true;
    oval(head, cream, 0,-.012,.071,.150,.098,.081);
  }
  function earShape(scale = 1) {
    const p = new THREE.Shape();
    p.moveTo(-.047*scale,-.008*scale);p.quadraticCurveTo(-.042*scale,.038*scale,-.017*scale,.082*scale);
    p.quadraticCurveTo(-.008*scale,.099*scale,.009*scale,.084*scale);p.quadraticCurveTo(.033*scale,.057*scale,.047*scale,-.005*scale);
    p.quadraticCurveTo(.004*scale,-.015*scale,-.047*scale,-.008*scale);
    const rounded=unified&&scale===1;
    const g=new THREE.ExtrudeGeometry(p,{depth:rounded?.023:.007,bevelEnabled:true,
      bevelSize:(rounded?.008:.005)*scale,bevelThickness:rounded?.012:.004,
      bevelSegments:rounded?4:2,curveSegments:rounded?7:5,steps:1});
    if(rounded)g.translate(0,0,-.010);
    return g;
  }
  const outsideEar=earShape(), insideEar=earShape(.64);
  const faceZ=(x,y,spare=.004)=>.148*Math.sqrt(Math.max(0,1-(x/.206)**2-((y-.009)/.145)**2))+spare;
  const faceLine=(material,xy,width)=>piping(head,material,xy.map(([x,y])=>[x,y,faceZ(x,y)]),width);
  const openEyes=[],shutEyes=[],ears=[];
  for (const side of [-1,1]) {
    const ear=new THREE.Group();ear.position.set(side*(unified?.129:.107),.099,-.015);ear.rotation.z=-side*.27;head.add(ear);
    ears.push({ear,side});
    mesh(ear,outsideEar,unified?orange:ochre);
    mesh(ear,insideEar,earPink,0,.011,unified?.020:.010);
    if(unified){
      const x=side*.077,y=.017;
      const eye=oval(head,dark,x,y,faceZ(x,y),.0185,.022,.0053);
      eye.rotation.y=side*.28;
      openEyes.push(eye,oval(head,glint,x-.004,y+.008,faceZ(x-.004,y+.008,.008),.0043,.0051,.002));
      shutEyes.push(faceLine(dark,[[x-.018,y+.003],[x,y-.003],[x+.018,y+.003]],.0026));
      faceLine(stripe,[[x-.020,.062],[x-.009,.070],[x+.004,.072],[x+.019,.067]],.002);
      faceLine(stripe,[[side*.025,-.068],[side*.015,-.072],[side*.006,-.069],[0,-.059]],.0023);
      for(const n of [-1,0,1]) {
        const start=side*.111, end=side*(.168+(n===0?.012:0));
        faceLine(stripe,[[start,-.037+n*.011],[side*.141,-.041+n*.016],[end,-.045+n*.024]],.00115);
      }
      continue;
    }
    openEyes.push(oval(head,dark,side*.058,.020,.144,.018,.023,.008),oval(head,glint,side*.058-.004,.028,.151,.005,.006,.003));
    shutEyes.push(oval(head,dark,side*.058,.020,.151,.019,.004,.005));
    oval(head, ochre, side*.132,-.020,.111,.027,.008,.009).rotation.z=side*.19;
    oval(head, ochre, side*.123,-.042,.122,.025,.007,.009).rotation.z=side*.33;
    oval(head, cream, side*.024,-.034,.139,.039,.026,.025);
    piping(head, ochre, [[side*.088,-.031,.147],[side*.121,-.029,.141],[side*.151,-.024,.123]], .0019);
    piping(head, ochre, [[side*.087,-.038,.148],[side*.118,-.041,.142],[side*.147,-.045,.124]], .0018);
    piping(head, dark, [[0,-.030,.163],[side*.004,-.043,.163],[side*.013,-.048,.162],[side*.024,-.044,.160]], .0023);
  }
  if(unified){
    oval(head,noseMat,0,-.031,faceZ(0,-.031),.014,.008,.004);
    faceLine(stripe,[[0,-.037],[0,-.049],[0,-.060]],.0018);
  }else{
    oval(head, noseMat, 0,-.022,.162,.015,.009,.008);
    oval(head, ochre, 0,.084,.103,.013,.040,.010).rotation.x=-.65;
    for (const side of [-1,1]) oval(head, ochre, side*.031,.087,.097,.009,.026,.008).rotation.x=-.60;
  }

  const armFur=coat?.paintBall('arm');
  const arms = [-1,1].map(side => {
    const arm = new THREE.Group();
    arm.position.set(side*(unified?.151:.133),.440,.014);
    arm.rotation.z=side*.18;
    body.add(arm);
    const upper=oval(arm,unified?paintedFur:orange,side*.021,unified?-.072:-.064,.004,.046,unified?.104:.083,.041,armFur??ball);
    upper.rotation.z=side*.14;
    if(!unified) {
      oval(arm, ochre, side*.041,-.074,.025,.028,.010,.030).rotation.z=side*.33;
      oval(arm, cream, side*.031,-.129,.009,.039,.041,.039);
    }
    return { arm, side };
  });
  const hands=duties?[-1,1].map(side=>({
    side, upper:oval(group,orange,0,0,0,.04,.08,.04),
    lower:oval(group,orange,0,0,0,.033,.08,.034),
    palm:oval(group,cream,0,0,0,.041,.036,.037),
  })):null;
  if(duties)group.add(duties.tools);
  shutEyes.forEach(e=>{e.visible=false;});

  const tail = new THREE.Group();
  tail.position.set(0,.254,-.109);body.add(tail);
  const tailPath=new THREE.CatmullRomCurve3([[0,0,0],[-.041,-.012,-.081],[-.101,.026,-.153],
    [-.129,.097,-.169],[-.117,.151,-.153]].map(v=>new THREE.Vector3(...v)));
  const tailTube = new THREE.TubeGeometry(tailPath,unified?36:24,unified?.030:.026,9,false);
  const tailIce = new THREE.Color(unified?coat.palette.cream:'#f0b969');
  const tailStripe = new THREE.Color(unified?coat.palette.ginger:'#bd6735');
  const along=tailTube.attributes.uv, colors = [];
  for(let i=0;i<along.count;i++) {
    const u=along.getX(i);
    const c=unified?tailIce.clone().lerp(tailStripe,u>.86?1:THREE.MathUtils.smoothstep(Math.sin(u*27),.33,.70)):
      (u>.81 || Math.sin(u*27)> .51)?tailStripe:tailIce;
    colors.push(c.r,c.g,c.b);
  }
  tailTube.setAttribute('color',new THREE.Float32BufferAttribute(colors,3));
  mesh(tail,tailTube,paintedFur??new THREE.MeshStandardMaterial({ vertexColors:true,roughness:.89 }));
  oval(tail,unified?orange:ochre,-.117,.151,-.153,unified?.030:.026,.027,unified?.030:.027);

  const floorInk = new THREE.MeshBasicMaterial({ color:'#352328', transparent:true, opacity:.24, depthWrite:false });
  const shadowShape=new THREE.CircleGeometry(1,16);
  const ankleFur=coat?coat.material('#e5c893',.18):orange;
  const legs = [-1,1].map((side,i) => {
    const upper = oval(group,orange,0,0,0,.050,.059,.049);
    const lower = oval(group,ankleFur,0,0,0,.040,.050,.041);
    const shoe = new THREE.Group(); group.add(shoe);
    oval(shoe,cream,0,footHeight,.024,.051,footHeight,.066);
    for (const toe of [-.020,.015]) oval(shoe,ochre,toe,.025,.082,.003,.009,.003);
    const shadow=mesh(group,shadowShape,floorInk);
    shadow.rotation.x=-Math.PI/2; shadow.scale.set(.051,.063,1);
    return {side,phaseOffset:i*.5+.11,upper,lower,shoe,shadow,
      x:0,z:0,lift:0,support:true};
  });
  const dir = new THREE.Vector3(), up = new THREE.Vector3(0,1,0);
  const hip = new THREE.Vector3(), knee = new THREE.Vector3(), ankle = new THREE.Vector3();
  const shoulder=new THREE.Vector3(),elbow=new THREE.Vector3(),wrist=new THREE.Vector3();
  const grip=new THREE.Vector3(),tip=new THREE.Vector3();
  let sleepBlend=0,sleepBreath=0,dutyTime=0,dutyKey=null,contact=null,idleTime=0;
  const placeLimb = (obj,a,b,w,d) => {
    dir.subVectors(b,a);const len=dir.length();
    obj.position.copy(a).lerp(b,.5);
    obj.scale.set(w,Math.max(.001,len*.60+.012),d);
    if (len>1e-8) obj.quaternion.setFromUnitVectors(up,dir.multiplyScalar(1/len));
  };
  let phase=0,total=0,yaw=.88,targetYaw=.88, previousTravelYaw=null, turnLeft=0;
  let turnSign=1, wasWalking=false, initialized=false, pose='idle', bob=0;
  let settlement=null, settleSteps=0, swing=null, lastFoot=null, sinceLaunch=Infinity;

  function shiftFoot(leg, x, z, max) {
    const dx=x-leg.x,dz=z-leg.z,d=Math.hypot(dx,dz);
    if(d<=max){leg.x=x;leg.z=z;}
    else if(d>0){leg.x+=dx*max/d;leg.z+=dz*max/d;}
  }

  function swingFeet(x,z,co,si,travelX,travelZ,d,dt,shortTurn,reducedMotion) {
    sinceLaunch+=d;
    const paceLimit=Math.min(.072,dt*(shortTurn?4.05:4.35));
    const home=l=>[x+co*l.side*footSeparation,z-si*l.side*footSeparation];
    const radius=l=>Math.hypot(l.x-x,l.z-z);
    const forecast=(l,meters)=>Math.hypot(l.x-x-travelX*meters,l.z-z-travelZ*meters);
    const launch=l=>{
      l.support=false;
      lastFoot=l;
      sinceLaunch=0;
      swing={l,x:l.x,z:l.z,startLift:l.lift,run:0,
        meters:shortTurn?.112:.198,catch:false};
    };
    if(!swing){
      const tall=legs.slice().sort((a,b)=>forecast(b,.105)-forecast(a,.105));
      const normal=legs.find(l=>l!==lastFoot)??tall[0];
      const kick=forecast(tall[0],.10)>(shortTurn?.188:.246)&&(radius(tall[0])>.140||shortTurn);
      const turnFoot=shortTurn&&forecast(tall[0],.12)>forecast(normal,.12)+.046&&forecast(tall[0],.12)>.175;
      if(sinceLaunch>=(shortTurn?.158:.255)||kick)launch(turnFoot?tall[0]:normal);
    }
    if(!swing)return;
    const q=swing,l=q.l,other=legs.find(o=>o!==l);
    // 另一只脚快被拖远时，先把空中的脚就近放下，再放开旧支撑脚。
    if(!q.catch&&forecast(other,.065)>(shortTurn?.184:.236)&&(shortTurn||radius(other)>.168)&&q.run<q.meters*.78){
      Object.assign(q,{x:l.x,z:l.z,startLift:l.lift,run:0,meters:.050,catch:true});
    }
    q.run=Math.min(q.meters,q.run+d);
    const u=q.run/q.meters,s=smooth(u),[hx,hz]=home(l);
    const lead=q.catch?.026:shortTurn?.073:.134;
    const ahead=lead+(1-u)*q.meters;
    const tx=hx+travelX*ahead,tz=hz+travelZ*ahead;
    const aimX=q.x+(tx-q.x)*s,aimZ=q.z+(tz-q.z)*s;
    // 抬脚可以缩回来；不为满足距离把按在地上的脚挪走。
    if(radius(l)>.162&&Math.hypot(aimX-x,aimZ-z)>radius(l)-.014)
      shiftFoot(l,tx,tz,paceLimit);
    else shiftFoot(l,aimX,aimZ,paceLimit);
    const high=reducedMotion?.040:.067;
    const lift=q.catch?q.startLift*(1-s)+.012*Math.sin(Math.PI*u)
      :q.startLift*(1-s)+high*Math.sin(Math.PI*u);
    l.lift=clamp(lift,0,high);
    if(u>=1){
      l.lift=0;l.support=true;
      swing=null;
    }
  }

  function settleFeet(x,z,co,si,dt) {
    if(!settlement&&settleSteps>0){
      const hanging=legs.find(l=>!l.support);
      const homes=legs.map(l=>{
        const tx=x+co*l.side*footSeparation,tz=z-si*l.side*footSeparation;
        return {l,tx,tz,delta:Math.hypot(tx-l.x,tz-l.z)};
      }).sort((a,b)=>b.delta-a.delta);
      const mark=hanging?homes.find(e=>e.l===hanging):homes[0];
      if(!hanging&&mark.delta<=.065){settleSteps=0;return;}
      const {l,tx,tz,delta}=mark;
      const length=Math.min(delta,.145);
      const scale=delta>1e-8?length/delta:0;
      settlement={l,x:l.x,z:l.z,startLift:l.lift,
        endX:l.x+(tx-l.x)*scale,endZ:l.z+(tz-l.z)*scale,
        elapsed:0,duration:clamp(Math.max(length/.92,l.lift/.47),.095,.173)};
      l.support=false;
      settleSteps--;
    }
    if(!settlement)return;
    const q=settlement;
    q.elapsed=Math.min(q.duration,q.elapsed+dt);
    const u=q.elapsed/q.duration,s=smooth(u),l=q.l;
    l.x=q.x+(q.endX-q.x)*s;
    l.z=q.z+(q.endZ-q.z)*s;
    l.lift=q.startLift*(1-s)+(q.startLift<.008?.022:0)*Math.sin(Math.PI*u);
    if(u>=1){
      l.lift=0;l.support=true;
      settlement=null;
    }
  }

  function update({visible=true,x=0,y=0,z=0,dx=0,dz=0,distanceM=0,dt=0,reducedMotion=false,tint=1,duty=null}={}) {
    const d = Number.isFinite(distanceM)?Math.max(0,distanceM):0;
    if(coat)coat.daylight.value=tint;
    dt=clamp(Number.isFinite(dt)?dt:0,0,1/15);
    const moving=visible && d>1e-6;
    const jump=!initialized || Math.hypot(group.position.x-x,group.position.z-z)>d+.14;
    group.visible=visible;
    if(!visible){
      initialized=false;wasWalking=false;settlement=null;swing=null;turnLeft=0;previousTravelYaw=null;pose='idle';
      sleepBlend=0;dutyKey=null;contact=null;
      return;
    }
    if(moving&&Math.hypot(dx,dz)>1e-7){
      const heading=Math.atan2(dx,dz);
      if(jump) yaw=heading;
      if(!jump&&(Math.abs(wrapAngle(heading-yaw))>1.02
          ||(previousTravelYaw!==null&&Math.abs(wrapAngle(heading-previousTravelYaw))>=.75))){
        turnLeft=shortTurnMeters;
      }
      previousTravelYaw=targetYaw=heading;
    }
    if(jump&&!moving)targetYaw=yaw;
    if(!moving&&duty?.target&&duty.kind!=='carry')targetYaw=Math.atan2(duty.target.x-x,duty.target.z-z);
    let delta=wrapAngle(targetYaw-yaw);
    if(Math.abs(Math.abs(delta)-Math.PI)<1e-7)delta=turnSign*Math.PI;
    else if(Math.abs(delta)>.09)turnSign=Math.sign(delta);
    yaw=wrapAngle(yaw+clamp(delta,-turnResponse*dt,turnResponse*dt));
    group.position.set(x,y,z);group.rotation.y=yaw;
    const co=Math.cos(yaw),si=Math.sin(yaw);
    if(jump) {
      for(const l of legs) {
        l.x=x+co*l.side*footSeparation;
        l.z=z-si*l.side*footSeparation;
        l.lift=0;l.support=true;
      }
      initialized=true;wasWalking=false;
      settlement=null;settleSteps=0;turnLeft=0;phase=0;
      swing=null;lastFoot=null;sinceLaunch=Infinity;
    }
    const shortTurn=moving&&(turnLeft>0||Math.abs(delta)>.66);
    if(moving&&!wasWalking){
      const lifted=legs.find(l=>!l.support);
      phase=lifted?(1+supportFraction+.09-lifted.phaseOffset)%1:0;
      if(lifted)swing={l:lifted,x:lifted.x,z:lifted.z,startLift:lifted.lift,run:0,meters:.078,catch:true};
      else sinceLaunch=Infinity;
      settlement=null;settleSteps=0;
    }
    if(moving) {
      phase=(phase+d/(shortTurn?turnCycleMeters:cycleMeters))%1;
      total+=d;
      turnLeft=Math.max(0,turnLeft-d);
      swingFeet(x,z,co,si,Math.sin(targetYaw),Math.cos(targetYaw),d,dt,shortTurn,reducedMotion);
    } else {
      if(wasWalking){settleSteps=2;settlement=null;swing=null;}
      settleFeet(x,z,co,si,dt);
    }
    const resting = !moving && !duty;
    if(resting)idleTime+=dt;
    const breath=resting && !reducedMotion ? .003*Math.sin(idleTime*2.3) : 0;
    const bounce=moving?(reducedMotion?.003:.010)*Math.cos(phase*4*Math.PI):breath;
    bob += (bounce-bob)*Math.min(1, Math.max(0, dt)*16 || 1);
    body.position.y=bob;
    body.rotation.z=moving?(reducedMotion?.012:.033)*Math.sin(phase*2*Math.PI):0;
    head.rotation.set(moving?.028*Math.sin(phase*4*Math.PI):resting&&!reducedMotion?.008*Math.sin(idleTime*1.2):0,0,-body.rotation.z*.65);
    tail.rotation.y=moving?(reducedMotion?.09:.22)*Math.sin(phase*2*Math.PI+.7):.18+(resting&&!reducedMotion?.05*Math.sin(idleTime*1.5):0);
    for(const {arm,side} of arms) {
      arm.rotation.x=moving?side*(reducedMotion?.18:.40)*Math.cos(phase*2*Math.PI):0;
    }
    const work = duty && (!moving || duty.kind==='carry') ? duty : null;
    if(work?.kind!==dutyKey){dutyTime=0;dutyKey=work?.kind??null;}
    dutyTime+=dt;
    sleepBlend+=(+(work?.kind==='sleep')-sleepBlend)*Math.min(1,dt*2.4);
    if(jump&&work?.kind==='sleep')sleepBlend=1;
    const curl=smooth(sleepBlend);
    sleepBreath=reducedMotion?0:Math.sin(dutyTime*1.85)*.008*curl;
    body.position.y-=.07*curl;
    body.position.y+=sleepBreath;
    body.scale.set(1+.024*curl,1-.25*curl+sleepBreath*.7,1+.08*curl);
    body.rotation.x=.38*curl;
    head.position.set(0,.574-.16*curl,.012+.10*curl);
    head.rotation.x+=.40*curl;
    head.rotation.z+=.12*curl;
    tail.position.y=.254-.09*curl;
    tail.rotation.x=-curl;
    tail.rotation.y=tail.rotation.y*(1-curl)+(-1.35+(reducedMotion?0:.025*Math.sin(dutyTime*.72)))*curl;
    for(const {ear,side} of ears){
      const twitch=!reducedMotion&&work?.kind==='sleep'&&dutyTime%9.7>9.36?.07*Math.sin((dutyTime%9.7-9.36)*19):0;
      ear.rotation.z=-side*(.27+.12*curl)+side*twitch;
    }
    for(const {arm,side} of arms){
      arm.position.y=.440-.15*curl;
      arm.position.z=.014+.07*curl;
      arm.rotation.x=arm.rotation.x*(1-curl)-1.05*curl;
      arm.rotation.z=side*(.18+.18*curl);
    }
    const blinking=resting&&!reducedMotion&&idleTime%5.2>5.02;
    openEyes.forEach(e=>{e.visible=sleepBlend<.65&&!blinking;});
    shutEyes.forEach(e=>{e.visible=sleepBlend>=.65||blinking;});
    contact=null;
    if(hands){
      const held=work&&['sweep','cook','water','setTable','serve','carry'].includes(work.kind);
      duties.tools.visible=!!held;
      if(held){
        const wave=Math.sin(dutyTime*(reducedMotion?4:7));
        const q=work.target, wx=q?q.x-x:0,wz=q?q.z-z:0;
        tip.set(co*wx-si*wz,(q?.y??y)-y,si*wx+co*wz);
        if(work.kind==='sweep'){
          tip.x+=wave*.19;
          grip.set(.14+wave*.12,.34+.022*wave,.18);
        }else if(work.kind==='cook'){
          tip.x+=wave*.096;tip.z+=.056*Math.cos(dutyTime*7);
          grip.set(.12+wave*.035,.79+.015*wave,.065);
        }else if(work.kind==='water'){
          grip.set(.13+wave*.035,.42,.21);
        }else{
          grip.set(0,.43,.255);
          if(work.kind!=='carry')grip.lerp(tip,THREE.MathUtils.smoothstep(work.progress??0,.22,.96));
        }
        duties.updateTools(work.kind,grip,tip,dutyTime,work.dish);
        contact={ hand:grip.clone().applyAxisAngle(up,yaw).add(group.position).toArray(),
          end:tip.clone().applyAxisAngle(up,yaw).add(group.position).toArray() };
      }
      for(const [i,h] of hands.entries()){
        const gripBoth=held&&['setTable','serve','carry'].includes(work.kind);
        const active=!!held&&(gripBoth||h.side===1);
        arms[i].arm.visible=!active;
        h.upper.visible=h.lower.visible=h.palm.visible=active;
        if(active){
          shoulder.set(h.side*(unified?.151:.133),.44+body.position.y,.014);
          wrist.copy(grip);if(gripBoth){wrist.x+=h.side*.145;wrist.y+=.019;}
          elbow.copy(shoulder).lerp(wrist,.48);
          elbow.x+=h.side*.032;elbow.y-=.034;
          placeLimb(h.upper,shoulder,elbow,.042,.042);
          placeLimb(h.lower,elbow,wrist,.033,.033);h.palm.position.copy(wrist);
        }
      }
    }
    for(const l of legs) {
      const xx=l.x-x,zz=l.z-z;
      const fx=co*xx-si*zz, fz=si*xx+co*zz;
      const foldedX=fx*(1-curl)+l.side*.078*curl;
      const foldedZ=fz*(1-curl)+.095*curl;
      hip.set(l.side*.072,.224+body.position.y-.055*curl,.010);
      ankle.set(foldedX,l.lift*(1-curl)+.042,foldedZ);
      knee.copy(hip).lerp(ankle,.49);
      knee.z+=.025+(l.support?0:.016)+.09*curl;
      placeLimb(l.upper,hip,knee,.047,.049);
      placeLimb(l.lower,knee,ankle,.037,.038);
      l.shoe.position.set(foldedX,l.lift*(1-curl),foldedZ);
      l.shoe.rotation.x=(l.support?0:l.lift*.9)*(1-curl);
      l.shadow.visible=l.support;
      l.shadow.position.set(foldedX,.002,foldedZ+.020);
    }
    pose=moving?'walk':work?.kind||(settlement||settleSteps>0||legs.some(l=>!l.support)?'settling':'idle');
    wasWalking=moving;
  }

  function describe() {
    const round = n => Number(n.toFixed(5));
    return { source:unified?'unified-blue-apron-rig':'local-biped-trial', visible:group.visible, pose, phase:round(phase), heading:round(yaw),
      targetHeading:round(targetYaw), root:{x:group.position.x,y:group.position.y,z:group.position.z},
      duty:dutyKey, contact, eyesClosed:sleepBlend>=.65, blinking:shutEyes.some(e=>e.visible)&&sleepBlend<.65,
      idleBreath:round(bob), idleTail:round(tail.rotation.y),
      sleepProgress:round(sleepBlend),sleepBreath:round(sleepBreath),sleepHeadY:round(head.position.y),
      cycleMeters, metersTraveled:round(total), feet:legs.map(l=>({ side:l.side<0?'left':'right',
        lift:round(l.lift), support:l.support, x:round(l.x), y:round(group.position.y+l.lift), z:round(l.z) })) };
  }

  update({visible:false});
  return {group,update,describe};
}
