const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const ease = (a,b,x) => { const t = clamp((x-a)/(b-a)); return t*t*(3-2*t); };
const noHit = () => {};
const fallback = { seat:[0,.76,-.23],
  grips:[[-.23,1.018,.225],[.23,1.018,.225]], pedals:[[-.13,.53,-.06],[.13,.33,-.06]] };

// 骑手坐标跟车架走。把位和脚踏位置由自行车传入，四肢每帧跟上接触点。
export function makeVillageBikeRider(T, {gender='boy'}={}) {
  const girl = gender === 'girl';
  const group = new T.Group();
  group.name = `village-bike-rider:${girl ? 'girl' : 'boy'}`;
  const V = (x=0,y=0,z=0) => new T.Vector3(x,y,z);
  const up = V(0,1,0);
  const mat = color => new T.MeshStandardMaterial({ color, roughness:.87 });
  const skin = mat('#f6ce9d'), pink = mat('#dfa77f'), ear = mat('#eab686');
  const top = mat(girl?'#ebbd87':'#f3e8d0'), collar = mat(girl?'#d5a374':'#d9c9a8');
  const shorts = mat(girl?'#547c8d':'#64a29b'), hem = mat(girl?'#6b8e9c':'#78aca2');
  const hair = mat(girl?'#513525':'#4c3427'), hairTint = mat(girl?'#58402e':'#624635');
  const eye = mat('#422c20'), glint = mat('#fff0d2'), lips = mat('#975e49');
  const sock = mat('#f3e3bc'), shoe = mat('#b7783e'), sole = mat('#73513a');
  const metal = mat('#dec18c');
  const sph = new T.SphereGeometry(1,16,11);
  const jointGeo = new T.SphereGeometry(1,12,8);
  const tubeGeo = new T.CylinderGeometry(1,1,1,10,1,true);
  const oval = (parent,name,material,p,r,s = false,geo = sph) => {
    const m = new T.Mesh(geo,material);
    m.name = name;
    m.position.set(...p);
    m.scale.set(...r);
    m.raycast = noHit;
    m.castShadow = s;
    m.receiveShadow = true;
    parent.add(m);
    return m;
  };
  const part = (parent,name,material,shadow=false) => {
    const m=new T.Mesh(tubeGeo,material); m.name=name; m.raycast=noHit;
    m.castShadow=shadow; m.receiveShadow=true; parent.add(m);
    return m;
  };
  const line = (parent,name,coords,material,r=.005) => {
    const curve = new T.CatmullRomCurve3(coords.map(p=>V(...p)));
    const m = new T.Mesh(new T.TubeGeometry(curve,9,r,6,false),material);
    m.name=name; m.raycast=noHit; parent.add(m); return m;
  };

  const chest = new T.Group(); chest.name = 'leaning-shirt'; group.add(chest);
  const pelvis = oval(group,'shorts-waist',shorts,[0,0,0],[.133,.076,.092],true);
  const shirt = oval(chest,'shirt',top,[0,.143,0],[.131,.169,.084],true);
  oval(chest,'collar',collar,[0,.288,.018],[.066,.019,.048]);
  oval(chest,'neck',skin,[0,.306,.019],[.046,.056,.045]);
  if (girl) {
    oval(chest,'denim-bib',shorts,[0,.119,.071],[.104,.105,.023]);
    oval(chest,'bib-pocket',hem,[0,.098,.093],[.044,.037,.006]);
    for(const s of [-1,1]) {
      const strap=oval(chest,'denim-strap',shorts,[s*.062,.211,.063],[.025,.081,.018]);
      strap.rotation.z=s*.16;
      oval(chest,'bib-button',metal,[s*.063,.166,.086],[.010,.012,.004]);
    }
  }

  const face = new T.Group(); face.name = 'head'; chest.add(face);
  face.position.set(0,.406,.032);
  oval(face,'face',skin,[0,0,.013],[.162,.142,.134],true);
  oval(face,'chin',skin,[0,-.071,.045],[.128,.070,.107]);
  for (const s of [-1,1]) {
    oval(face,'ear',skin,[s*.149,-.033,.012],[.033,.050,.029]);
    oval(face,'inner-ear',ear,[s*.164,-.029,.029],[.015,.023,.012]);
    oval(face,'eye',eye,[s*.058,.005,.134],[.012,.018,.008]);
    oval(face,'eye-light',glint,[s*.058-.003,.011,.141],[.0034,.0045,.0026]);
    const brow=oval(face,'brow',hair,[s*.058,.038,.132],[.019,.0055,.006]);
    brow.rotation.z=s*.14;
    oval(face,'cheek',pink,[s*.088,-.043,.129],[.015,.010,.004]);
  }
  oval(face,'nose',ear,[0,-.027,.145],[.016,.011,.015]);
  line(face,'short-smile',[[-.024,-.067,.140],[0,-.072,.150],[.021,-.067,.142]],lips,.0030);

  // 一顶连起来的短发，后脑勺长一些，额前发梢不排成直线。
  const cap = [];
  const normals = [];
  const triangles = [];
  const around=32, down=11;
  for(let j=0;j<=down;j++) for(let i=0;i<=around;i++){
    const a=i/around*Math.PI*2;
    const front=(Math.cos(a)+1)/2;
    const fringe=Math.cos(a*6+.3)*.11+Math.sin(a*9)*.042;
    const bottom=(girl?2.28:2.08)-front*(girl ? .98 : .90)+fringe;
    const d=(.001+(bottom-.001)*j/down);
    const xx=Math.sin(a)*Math.sin(d), yy=Math.cos(d), zz=Math.cos(a)*Math.sin(d);
    cap.push(xx*.175, yy*.150+.030, zz*.151-.003);
    normals.push(xx,yy,zz);
    if (i<around && j<down) {
      const k=j*(around+1)+i;
      triangles.push(k,k+around+1,k+1,k+1,k+around+1,k+around+2);
    }
  }
  const capGeo=new T.BufferGeometry();
  capGeo.setAttribute('position',new T.Float32BufferAttribute(cap,3));
  capGeo.setAttribute('normal',new T.Float32BufferAttribute(normals,3));
  capGeo.setIndex(triangles);
  // 三角片按从头顶向下排；从外面可见，里面不另画一层。
  const hairCap=new T.Mesh(capGeo,hair); hairCap.name='rounded-hair'; hairCap.raycast=noHit;
  hairCap.castShadow=true; face.add(hairCap);
  for(let i=0;i<4;i++){
    const x=-.081+i*.049;
    const fringe=oval(face,'swept-fringe',i===1?hairTint:hair,
      [x,.079-i*.010,.114],[.042,.060,.036],false,jointGeo);
    fringe.rotation.z=-(girl ? .38 : .51)+i*.06;
  }
  if (girl) {
    for(const s of [-1,1]){
      const ends=oval(face,'bob-tip',hair,[s*.130,-.072,-.044],[.052,.074,.076]);
      ends.rotation.z=s*.43;
    }
    const clip=oval(face,'ochre-hairclip',metal,[-.124,.049,.106],[.034,.010,.010]);
    clip.rotation.z=-.40;
  } else {
    const cowlick=oval(face,'cowlick',hairTint,[-.067,.158,-.048],[.018,.044,.018]);
    cowlick.rotation.z=.43;
  }

  const limbs = [-1,1].map(s=>{
    const boot = new T.Group(); boot.name=`shoe:${s}`; group.add(boot);
    oval(boot,'shoe-sole',sole,[0,.009,.025],[.048,.009,.077],false,jointGeo);
    oval(boot,'shoe-upper',shoe,[0,.030,.027],[.046,.027,.074],false,jointGeo);
    oval(boot,'shoe-seam',sole,[0,.041,.054],[.038,.006,.010],false,jointGeo);
    const fist = oval(group,'hand',skin,[0,0,0],[.026,.029,.039],false,jointGeo);
    return {
      s, boot, fist,
      thigh:part(group,'trouser-leg',shorts,true),
      aboveKnee:part(group,'bare-knee',skin),
      cuff:oval(group,'trouser-cuff',hem,[0,0,0],[.057,.022,.057],false,jointGeo),
      knee:oval(group,'knee',skin,[0,0,0],[.039,.040,.040],false,jointGeo),
      shin:part(group,'shin',skin),
      sock:part(group,'sock',sock),
      sleeve:part(group,'sleeve',top,true),
      arm:part(group,'upper-arm',skin),
      elbow:oval(group,'elbow',skin,[0,0,0],[.026,.026,.026],false,jointGeo),
      forearm:part(group,'forearm',skin),
      hip:V(), ankle:V(), kneeAt:V(), wrist:V(), shoulder:V(), elbowAt:V(), contact:V(),
    };
  });
  const a=V(), b=V(), c=V(), d=V(), e=V(), f=V();
  const axis=V(), bend=V(), lineDir=V();
  const legAim=V(0,.02,1), armAim=V(0,-1,-.01);
  const armRef=V(0,-.73,.68).normalize(), legRef=V(0,-1,0);
  const turn=new T.Quaternion();
  const lastAxis=V(), nextAxis=V(), hipTemp=V(), footTemp=V(), legPole=V();
  function hips(out, seat, t, sign, offset, plant=0) {
    const brace=ease(.24,.67,t), over=ease(.25,.76,t), sit=ease(.63,1,t);
    const pending=1-ease(0,.54,t);
    return out.set(sign*.40*(1-over)+seat[0]*over+offset[0]*pending+sign*.204*plant,
      .511+(.78-.511)*brace+(seat[1]+.048-.78)*sit+.009*Math.sin(Math.PI*over)-.281*plant,
      seat[2]+.006*Math.sin(t*Math.PI)+.031*sit+offset[1]*pending-.016*plant);
  }
  function footing(out, seat, pedal, t, sign, s, offset, plant=0) {
    const near=s===sign;
    const phase=near ? ease(.12,.49,t) : ease(.32,.78,t);
    out.set(sign*.40+s*.089+offset[0],0,seat[2]+s*.021+offset[1]);
    out.x+=(pedal[0]-out.x)*phase; out.y=pedal[1]*phase; out.z+=(pedal[2]-out.z)*phase;
    if (near) {
      const lift=Math.sin(Math.PI*phase);
      out.y+=.068*lift; out.z-=.043*lift;
      out.x+=(seat[0]+sign*.342-out.x)*plant; out.y*=1-plant;
      out.z+=(seat[2]-.035-out.z)*plant;
    } else {
      const rising=ease(.22,.52,t), lowering=ease(.62,.91,t);
      out.y=.875*rising*(1-lowering)+pedal[1]*lowering;
      const travel=ease(.23,.40,t)*(1-ease(.59,.93,t));
      out.z-=.224*travel;
      // 跨过去后先从车架外侧落下，再收回踏板，膝盖不用在鞍边突然拐向。
      out.x+=s*.128*ease(.60,.70,t)*(1-ease(.75,.90,t));
    }
    return out;
  }
  function legAxis(out,seat,pedal,t,sign,s,offset,plant){
    hips(hipTemp,seat,t,sign,offset,plant); hipTemp.x+=s*.077; hipTemp.y-=.016;
    footing(footTemp,seat,pedal,t,sign,s,offset,plant); footTemp.y+=.040; footTemp.z-=.010;
    return out.subVectors(footTemp,hipTemp).normalize();
  }
  function mountPole(seat,pedal,t,sign,s,offset,plant){
    legAxis(lastAxis,seat,pedal,1,sign,s,offset,plant);
    legPole.copy(legAim); legPole.x+=s*.22;
    legPole.addScaledVector(legRef,-legPole.dot(legRef)).normalize();
    legPole.applyQuaternion(turn.setFromUnitVectors(legRef,lastAxis));
    // 从骑稳那一帧沿着已知的跨腿轨迹，逐段转回当前时刻。膝盖不会在踏过车架时翻面。
    for(let i=1;1-i/48>t;i++){
      legAxis(nextAxis,seat,pedal,1-i/48,sign,s,offset,0);
      legPole.applyQuaternion(turn.setFromUnitVectors(lastAxis,nextAxis));
      lastAxis.copy(nextAxis);
    }
    if(t<1){
      legAxis(nextAxis,seat,pedal,t,sign,s,offset,0);
      legPole.applyQuaternion(turn.setFromUnitVectors(lastAxis,nextAxis));
    }
    return legPole;
  }

  function bone(mesh,start,end,width){
    lineDir.subVectors(end,start);
    const dist=Math.max(.0001,lineDir.length());
    mesh.position.copy(start).lerp(end,.5);
    mesh.quaternion.setFromUnitVectors(up,lineDir.divideScalar(dist));
    mesh.scale.set(width,dist,width);
  }

  // 弯曲轴跟着整条肢体转。跨车时大腿会抬高，不能每帧重新猜膝盖往哪边弯。
  function solve(out,start,end,first,second,reference,aim,side){
    axis.subVectors(end,start);
    const dist=Math.max(.00001,axis.length()); axis.divideScalar(dist);
    const stretch=Math.max(1,dist/(first+second-.002));
    const r=first*stretch, s=second*stretch;
    const along=(r*r-s*s+dist*dist)/(2*dist);
    bend.copy(aim);
    if(reference){
      bend.x+=side;
      bend.addScaledVector(reference,-bend.dot(reference)).normalize();
      bend.applyQuaternion(turn.setFromUnitVectors(reference,axis));
    } else {
      bend.addScaledVector(axis,-bend.dot(axis)).normalize();
    }
    out.copy(start).addScaledVector(axis,along).addScaledVector(bend,Math.sqrt(Math.max(0,r*r-along*along)));
    return stretch;
  }

  const pelvisAt=V(), shoulderAt=V();
  let lastPose=null;
  function pose({contacts=fallback,mount=1,style='ride',side=1,standOffset=[0,0],footdown=style==='footdown'?1:0}={}) {
    const sign=side<0?-1:1;
    const t=clamp(mount);
    const seat=contacts.seat;
    const brace=ease(.24,.67,t), over=ease(.25,.76,t);
    const plant=clamp(footdown)*ease(.97,1,t);
    hips(pelvisAt,seat,t,sign,standOffset,plant);
    // 二八车的把手后掠，肩不必撵着把手往前趴。撑脚时才略微前探。
    const lean=.33*ease(.08,.64,t)+plant*.25;
    const gripYaw=Math.atan2(contacts.grips[1][2]-contacts.grips[0][2],contacts.grips[1][0]-contacts.grips[0][0]);
    chest.position.copy(pelvisAt); chest.rotation.set(lean,-gripYaw*.45*brace,-sign*.10*(brace-over)+sign*.10*plant);
    face.rotation.x=-lean*.86;
    pelvis.position.copy(pelvisAt); pelvis.rotation.copy(chest.rotation);
    chest.updateMatrix();
    let legStretch=1, armStretch=1;
    for(let i=0;i<limbs.length;i++){
      const limb=limbs[i], s=limb.s;
      const pedal=contacts.pedals[i], grip=contacts.grips[i];
      const near=s===sign;
      // 外脚先靠住踏板，里脚再从鞍座后方跨到另一侧。
      footing(limb.contact,seat,pedal,t,sign,s,standOffset,plant);
      limb.boot.position.copy(limb.contact);
      limb.ankle.copy(limb.contact).add(e.set(0,.040,-.010));
      limb.hip.copy(pelvisAt); limb.hip.x+=s*.077; limb.hip.y-=.016;
      legStretch=Math.max(legStretch,solve(limb.kneeAt,limb.hip,limb.ankle,.250,.228,null,mountPole(seat,pedal,t,sign,s,standOffset,plant),0));
      a.copy(limb.hip).lerp(limb.kneeAt,.76); b.copy(limb.hip).lerp(limb.kneeAt,.85);
      bone(limb.thigh,limb.hip,b,.057);
      limb.cuff.position.copy(a);
      lineDir.subVectors(limb.kneeAt,limb.hip).normalize();
      limb.cuff.quaternion.setFromUnitVectors(up,lineDir);
      bone(limb.aboveKnee,a,limb.kneeAt,.041);
      limb.knee.position.copy(limb.kneeAt);
      c.copy(limb.kneeAt).lerp(limb.ankle,.58);
      bone(limb.shin,limb.kneeAt,c,.037);
      d.copy(limb.kneeAt).lerp(limb.ankle,.52);
      f.copy(limb.ankle); f.y-=.016;
      bone(limb.sock,d,f,.034);

      shoulderAt.set(s*.113,.245,.024).applyMatrix4(chest.matrix);
      limb.shoulder.copy(shoulderAt);
      a.set(sign*.40+s*.143+standOffset[0],.548,seat[2]+.033+standOffset[1]);
      b.set(...grip);
      limb.wrist.copy(a).lerp(b,near ? ease(.01,.58,t) : ease(.30,.91,t));
      if (!near && plant) limb.wrist.lerp(c.set(seat[0]+sign*.034,seat[1]+.024,seat[2]+.095),plant);
      limb.fist.position.copy(limb.wrist);
      if (t>0) limb.fist.position.y+=.012*ease(.3,.88,t);
      armStretch=Math.max(armStretch,solve(limb.elbowAt,limb.shoulder,limb.wrist,.217,.203,armRef,armAim,s*.32));
      c.copy(limb.shoulder).lerp(limb.elbowAt,.49);
      bone(limb.sleeve,limb.shoulder,c,.048);
      d.copy(limb.shoulder).lerp(limb.elbowAt,.40);
      bone(limb.arm,d,limb.elbowAt,.028);
      limb.elbow.position.copy(limb.elbowAt);
      bone(limb.forearm,limb.elbowAt,limb.wrist,.024);
    }
    lastPose = { mount:t, style, side:sign, planted:plant, lean, legStretch, armStretch };
  }
  function report(){
    return { ...lastPose,pelvis:pelvisAt.toArray(),
      feet:limbs.map(l=>l.contact.toArray()), hands:limbs.map(l=>l.wrist.toArray()),
      knees:limbs.map(l=>l.kneeAt.toArray()), elbows:limbs.map(l=>l.elbowAt.toArray()) };
  }
  pose();
  let paint = null;
  function setPaintedLook(active, tint = 1) {
    face.visible = !active;
    if (girl) return;
    if (active && !paint) {
      // 取普通男孩图集的布、皮肤与鞋色；和同一张脸一起变暗，避免夜里只剩脸亮。
      const palette = new Map([
        [top, '#f0e3cc'], [collar, '#d7c39c'], [shorts, '#73ad90'], [hem, '#83b598'],
        [skin, '#f1d0a3'], [sock, '#eee2c7'], [shoe, '#ce863e'], [sole, '#805339'],
      ]);
      const painted = new Map(), meshes = [];
      for (const [original, color] of palette) {
        const material = new T.MeshBasicMaterial({color, toneMapped:false});
        material.onBeforeCompile = shader => {
          shader.vertexShader = 'varying vec3 vPaintNormal;\n' + shader.vertexShader.replace(
            '#include <begin_vertex>', '#include <begin_vertex>\nvPaintNormal = normalize(normalMatrix * normal);');
          shader.fragmentShader = 'varying vec3 vPaintNormal;\n' + shader.fragmentShader.replace(
            '#include <color_fragment>', '#include <color_fragment>\n'
            + 'float shade = clamp(dot(normalize(vPaintNormal), normalize(vec3(-0.35, 0.68, 1.0))), 0.0, 1.0);\n'
            + 'diffuseColor.rgb *= mix(0.70, 1.04, smoothstep(0.12, 0.85, shade));');
        };
        painted.set(original, {material, base:new T.Color(color)});
      }
      group.traverse(o => {
        const replacement = painted.get(o.material);
        if (replacement) meshes.push({object:o, original:o.material, replacement});
      });
      paint = {painted, meshes, active:false};
    }
    if (!paint) return;
    if (paint.active !== active) {
      for (const {object,original,replacement} of paint.meshes) object.material = active ? replacement.material : original;
      shirt.scale.x = active ? .147 : .131;
      paint.active = active;
    }
    if (active) for (const {base,material} of paint.painted.values()) material.color.copy(base).multiplyScalar(tint);
  }
  return {group,pose,report,
    setPaintedLook,
    neckBase(out) { return out.set(0,.308,.044).applyMatrix4(chest.matrix); },
  };
}
