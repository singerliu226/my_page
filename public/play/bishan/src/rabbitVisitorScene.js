// 这是一只独立程序小兔。外形、关节、脚掌和接触影均为本文件创建，未引用家养动物素材。
export function makeRabbitVisitor(THREE) {
  const group=new THREE.Group();group.name='wild-rabbit-procedural';group.visible=false;
  const model=new THREE.Group();group.add(model);
  const sphere=new THREE.SphereGeometry(1,14,10);
  const finish=color=>new THREE.MeshStandardMaterial({color,roughness:.92});
  const fur=finish('#d1c3a9'),belly=finish('#eee0c4'),earPink=finish('#c49588'),ink=finish('#332f29'),noseMat=finish('#85675f');
  const geometries=[sphere],materials=[fur,belly,earPink,ink,noseMat];
  const ball=(parent,mat,x,y,z,sx,sy,sz)=>{const m=new THREE.Mesh(sphere,mat);m.position.set(x,y,z);m.scale.set(sx,sy,sz);m.castShadow=true;m.receiveShadow=true;parent.add(m);return m;};
  const torso=new THREE.Group();model.add(torso);
  ball(torso,fur,0,0,-.09,.19,.19,.27);
  ball(torso,belly,0,-.035,.11,.147,.15,.16);
  ball(torso,fur,0,.015,-.205,.194,.207,.18);
  ball(torso,belly,0,.04,-.385,.084,.085,.08);
  const head=new THREE.Group();head.position.set(0,.37,.205);model.add(head);
  ball(head,fur,0,0,0,.145,.145,.16);
  ball(head,belly,-.052,-.055,.127,.065,.06,.062);ball(head,belly,.052,-.055,.127,.065,.06,.062);
  const nose=ball(head,noseMat,0,-.028,.184,.025,.018,.018);
  for(const side of [-1,1]){
    ball(head,ink,side*.111,.025,.095,.021,.027,.015);
    ball(head,belly,side*.115,.033,.109,.006,.007,.004);
  }
  const ears=[-1,1].map(side=>{const hinge=new THREE.Group();hinge.position.set(side*.07,.1,-.02);head.add(hinge);
    ball(hinge,fur,side*.022,.162,-.006,.052,.194,.042);
    ball(hinge,earPink,side*.022,.167,.031,.029,.143,.011);return hinge;});
  const paws=[];
  for(const side of [-1,1])for(const front of [true,false]){
    const upper=ball(model,fur,0,0,0,1,1,1),lower=ball(model,fur,0,0,0,1,1,1);
    const paw=ball(model,belly,0,0,0,front?.044:.068,.028,front?.075:.12);
    paws.push({side,front,upper,lower,paw});
  }
  const pickTarget=new THREE.Group();pickTarget.userData.pickId='wild-rabbit-visitor';group.add(pickTarget);
  const hitGeo=new THREE.BoxGeometry(.48,.75,.73);geometries.push(hitGeo);
  const hitMat=new THREE.MeshBasicMaterial({visible:false});materials.push(hitMat);
  const proxy=new THREE.Mesh(hitGeo,hitMat);proxy.position.set(0,.375,0);pickTarget.add(proxy);
  const shadowGeo=new THREE.CircleGeometry(1,18);geometries.push(shadowGeo);
  const shadowMat=new THREE.MeshBasicMaterial({color:'#514633',transparent:true,opacity:.16,depthWrite:false});materials.push(shadowMat);
  const footShadows=paws.map(()=>{const m=new THREE.Mesh(shadowGeo,shadowMat);m.rotation.x=-Math.PI/2;group.add(m);m.raycast=()=>{};return m;});
  const bodyShadow=new THREE.Mesh(shadowGeo,shadowMat);bodyShadow.rotation.x=-Math.PI/2;bodyShadow.scale.set(.22,.31,1);group.add(bodyShadow);bodyShadow.raycast=()=>{};
  const up=new THREE.Vector3(0,1,0),axis=new THREE.Vector3(),a=new THREE.Vector3(),b=new THREE.Vector3(),knee=new THREE.Vector3();
  let last={source:'procedural-rabbit',feet:[]};
  function bone(mesh,start,end,width){axis.subVectors(end,start);const n=axis.length();mesh.position.copy(start).add(end).multiplyScalar(.5);mesh.quaternion.setFromUnitVectors(up,axis.normalize());mesh.scale.set(width,n/2+.012,width);}
  function update({visible=false,x=0,z=0,yaw=0,lift=0,phase=0,flight=0,airborne=false,response=0,turning=false,reduceMotion=false}={}){
    group.visible=visible;if(!visible)return;
    group.position.set(x,0,z);group.rotation.y=yaw;model.position.y=lift;
    const crouch=phase<.18?Math.sin(Math.PI*phase/.18)*.065:phase>.80?Math.sin(Math.PI*(phase-.80)/.20)*.045:0;
    const tuck=airborne?Math.sin(Math.PI*flight):0;
    const sniff=response>0?Math.sin(Math.PI/2*Math.min(1,response/.25))*Math.sin(Math.PI/2*Math.min(1,(1-response)/.3)):0;
    const nosePulse=response>0?Math.sin(response*Math.PI*12):0;
    torso.position.y=.245-crouch;torso.rotation.x=airborne?-.20*Math.sin(Math.PI*flight):0;
    head.position.set(0,.385-crouch+.012*sniff,.205+.035*sniff);
    head.rotation.x=.42*sniff+(reduceMotion?0:.055*nosePulse*sniff);
    nose.position.z=.184+(reduceMotion?.005:.014)*nosePulse*sniff;
    for(const [i,ear]of ears.entries()){
      ear.rotation.x=-.12+(i===0?1.25:1.05)*sniff+(airborne?.28*tuck:0);
      ear.rotation.z=(i===0?-1:1)*(.10+.17*sniff);
    }
    const feet=[];
    for(const [i,leg]of paws.entries()){
      const hipX=leg.side*(leg.front?.105:.14),hipZ=leg.front?.12:-.19;
      a.set(hipX,.245-crouch+(leg.front?-.025:0),hipZ);
      const footX=leg.side*(leg.front?.105:.16),restZ=leg.front?.245:-.16;
      const footY=.028+(airborne?(leg.front?.09:.12)*tuck:0);
      b.set(footX,footY,restZ+(airborne?(leg.front?-.12:.09)*tuck:0));
      // 两段定长肢体的膝点；蹲身时改变关节角，支撑脚不跟着身体滑动。
      const l1=leg.front?.15:.19,l2=leg.front?.14:.18;
      const line=new THREE.Vector3().subVectors(b,a),distance=line.length();line.normalize();
      const along=(l1*l1-l2*l2+distance*distance)/(2*distance);
      const height=Math.sqrt(Math.max(0,l1*l1-along*along));
      const bend=new THREE.Vector3(0,0,leg.front?-1:1).addScaledVector(line,-line.z*(leg.front?-1:1)).normalize();
      knee.copy(a).addScaledVector(line,along).addScaledVector(bend,height);
      bone(leg.upper,a,knee,leg.front?.035:.056);bone(leg.lower,knee,b,leg.front?.026:.034);
      leg.paw.position.copy(b);leg.paw.rotation.x=airborne?-.65*tuck:0;
      const sh=footShadows[i];sh.position.set(footX,.003,restZ);sh.scale.set(leg.front?.05:.07,leg.front?.08:.115,1);sh.visible=!airborne;
      const foot=new THREE.Vector3(footX,footY-.028+lift,b.z).applyAxisAngle(up,yaw);foot.x+=x;foot.z+=z;
      feet.push({side:leg.side,front:leg.front,x:foot.x,y:foot.y,z:foot.z,support:!airborne});
    }
    bodyShadow.position.set(0,.002,-.04);bodyShadow.scale.set(.22+lift*.2,.31+lift*.2,1);
    last={source:'procedural-rabbit',x,z,yaw,lift,phase,flight,airborne,turning,response,
      headPitch:head.rotation.x,earPitch:ears.map(e=>e.rotation.x),noseZ:nose.position.z,feet,
      contactShadowCount:footShadows.filter(s=>s.visible).length,reducedMotion:reduceMotion};
  }
  function dispose(){group.removeFromParent();geometries.forEach(g=>g.dispose());materials.forEach(m=>m.dispose());}
  return {group,pickTarget,update,describe:()=>structuredClone(last),dispose};
}
