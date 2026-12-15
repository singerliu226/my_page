const clamp = n => Math.max(0, Math.min(1, n));
const ease = n => { const t = clamp(n); return t * t * (3 - 2 * t); };
const material = (T, color, side) => new T.MeshStandardMaterial({color, roughness:.86,side});
const quietMesh = (T, g, geo, mat, x=0,y=0,z=0) => {
  const m = new T.Mesh(geo,mat); m.position.set(x,y,z); m.raycast = () => {}; g.add(m); return m;
};

export function makePorchFan(T, f, root) {
  const iron = material(T, '#465653'), frame = material(T, '#82968c'), ivory = material(T, '#dad5b8');
  const base = quietMesh(T,root,new T.CylinderGeometry(.16,.20,.066,20),iron,0,.033);
  const stand = quietMesh(T,root,new T.CylinderGeometry(.025,.035,f.h-.27,12),frame,0,(f.h-.27)/2);
  const head = new T.Group(); head.position.set(0,f.h-.17,.03); root.add(head);
  const rotor = new T.Group(); rotor.position.z=.04; head.add(rotor);
  quietMesh(T,head,new T.SphereGeometry(.125,16,12),frame,0,0,-.085).scale.z=.64;
  quietMesh(T,head,new T.CylinderGeometry(.058,.058,.028,16),ivory,0,0,.078).rotation.x=Math.PI/2;
  for(let k=0;k<3;k++){
    const blade = new T.Group();blade.rotation.z=k*2*Math.PI/3;rotor.add(blade);
    quietMesh(T,blade,new T.SphereGeometry(1,12,8),ivory,.019,.108,0).scale.set(.056,.107,.013);
  }
  for (const z of [-.05,.10]) quietMesh(T,head,new T.TorusGeometry(.237,.008,6,36),frame,0,0,z);
  for (let i=0;i<12;i++){
    const a=i*Math.PI/6;
    const spokes=quietMesh(T,head,new T.CylinderGeometry(.0028,.0028,.218,5),frame,Math.sin(a)*.126,Math.cos(a)*.126,.106);
    spokes.rotation.z=-a;
  }
  const lampMat = material(T,'#665648');
  const lamp = quietMesh(T,root,new T.SphereGeometry(.031,10,6),lampMat,0,.067,.11);lamp.scale.y=.38;
  // 命中罩、底座和立杆；栅条间不要求手指精确点中一根。
  for(const part of [base,stand]) part.raycast=T.Mesh.prototype.raycast;
  const hit=new T.Mesh(new T.BoxGeometry(.51,.48,.22),new T.MeshBasicMaterial({visible:false}));
  hit.position.set(0,head.position.y,.065);root.add(hit);
  let on=false, speed=0,phase=0,angle=0;
  const actions=[{id:'power',get label(){return on?'关风扇':'开风扇';}}];
  const sync=()=>{lampMat.color.set(on?'#b88046':'#665648');lampMat.emissive.set(on?'#d89a56':'#000000');lampMat.emissiveIntensity=on?.24:0;};
  return {actions, trigger(id){if(id!=='power')return false;on=!on;sync();return true;}, update(dt,reduced){
    if(reduced){speed=on?1:0;head.rotation.y=on?.15:0;rotor.rotation.z=on?.38:0;return;}
    if(dt<=0)return;
    const t=Math.min(dt,.08);speed+=(Number(on)-speed)*(1-Math.exp(-6*t)); if(!on&&speed<.007)speed=0;
    phase+=t*speed;angle=(angle+t*speed*13)%(2*Math.PI);rotor.rotation.z=angle;
    head.rotation.y=Math.sin(phase*1.3)*.34*speed;
  }, save(){return on;},restore(value){on=value===true;sync();},describe(){return {on,speed,angle:rotor.rotation.z,yaw:head.rotation.y};}};
}

export function makeCurtainPlay(group) {
  const cloth=group.children.filter(o=>o.geometry?.type==='BufferGeometry');
  const ties=group.children.filter(o=>o.geometry?.type==='BoxGeometry');
  if(cloth.length!==2)return null;
  const base=cloth.map(o=>o.geometry.attributes.position.array.slice());
  let covered=false, mix=0;
  return {actions:[{id:'draw',get label(){return covered?'拉开窗帘':'拉上窗帘';}}],
    trigger(id){if(id!=='draw')return false;covered=!covered;return true;},
    save(){return covered;},restore(x){covered=x===true;},
    update(dt,reduced){
      const goal=Number(covered),next=reduced?goal:mix+(goal-mix)*Math.min(1,dt*7);
      const a=Math.abs(goal-next)<.003?goal:next;if(a===mix)return;mix=a;
      cloth.forEach((o,i)=>{const att=o.geometry.attributes.position,s=i?1:-1;
        for(let n=0;n<att.count;n++){
          const j=n*3,dist=.448-Math.abs(base[i][j]);
          att.setXYZ(n,s*(.448-dist*(1+mix*1.14)),base[i][j+1],base[i][j+2]+mix*.016);
        }
        att.needsUpdate=true;o.geometry.computeBoundingSphere();o.geometry.computeVertexNormals();
      });
      for(const o of ties)o.visible=mix<.30;
    },describe(){return {covered,mix};}};
}

export function makeLittleTablePlay(T,f,root,palm,melon){
  const light=material(T,'#e1bc85'), rind=material(T,'#4f7242'), flesh=material(T,'#dc8279');
  const board=quietMesh(T,root,new T.BoxGeometry(.23,.020,.16),light,.24,f.h+.011,-.05);board.visible=false;
  const slices=new T.Group();slices.position.set(.16,f.h+.030,-.09);root.add(slices);slices.visible=false;
  for(let k=0;k<3;k++){
    const tri=new T.Group();tri.position.set((k-1)*.092,0,(k%2)*.045);tri.rotation.y=(k-1)*.3;slices.add(tri);
    const wedge=(size,depth,mat)=>{
      const shape=new T.Shape(); shape.moveTo(-size,0);shape.quadraticCurveTo(0,-size*.31,size,0);shape.lineTo(0,size*1.45); shape.closePath();
      const m=quietMesh(T,tri,new T.ExtrudeGeometry(shape,{steps:1,depth,bevelEnabled:false}),mat,0,0,-depth/2);m.rotation.x=-.29;
    };wedge(.076,.037,rind);wedge(.065,.040,flesh);
  }
  const knife=new T.Group();root.add(knife);knife.visible=false;
  quietMesh(T,knife,new T.BoxGeometry(.15,.053,.010),material(T,'#9a9f9a'),.025,0,0);
  quietMesh(T,knife,new T.BoxGeometry(.095,.024,.023),material(T,'#795b3e'),-.092,.012,0);
  let state='whole',t=0,sliceTime=0;const rest=palm.position.clone(),restRotation=palm.rotation.clone();
  return { menu:true, actions:[{id:'palm',label:"摇两下扇子"},{id:'melon',get label(){return state==='cut'?"收起西瓜盘":state==='away'?'摆个西瓜':"切块西瓜";}}],
    trigger(id){
      if(id==='palm'){t=1.35;return true;}
      if(id!=='melon'||sliceTime>0)return false;
      if(state==='whole'){state='cut';sliceTime=.64;}
      else state=state==='cut'?'away':'whole';
      return true;
    },
    save(){return state;},restore(x){state=['whole','cut','away'].includes(x)?x:'whole';sliceTime=0;},
    update(dt,reduced){
      if(reduced)sliceTime=0;
      else if(dt>0)sliceTime=Math.max(0,sliceTime-dt);
      const slicing=sliceTime>.267, progress=1-sliceTime/.64;
      knife.visible=sliceTime>0;
      knife.position.set(.16,f.h+.225-.103*Math.sin(Math.PI*progress),-.053);
      knife.rotation.set(0,-.29,.16*(1-progress));
      board.visible=state==='cut';slices.visible=state==='cut'&&!slicing;
      melon.visible=state==='whole'||slicing;
      if(t<=0)return;
      if(dt>0)t=Math.max(0,t-dt);
      const phase=1-t/1.35,amp=Math.sin(Math.PI*phase);
      palm.position.copy(rest);palm.rotation.copy(restRotation);
      if(!reduced){palm.position.y+=.18*amp;palm.rotation.x+=Math.sin(phase*Math.PI*5)*amp*.67;palm.rotation.z+=amp*.22;}
      else {palm.position.y+=.042*amp;}
    },describe(){return {cut:state==='cut',state,slicing:sliceTime>0,fanning:t>0};}};
}

export function makeSeatPadPlay(T,f,root){
  let ready=false,mix=0;
  const cover=material(T,f.room==='veranda'?'#ac8e59':'#9a705a');
  const seam=material(T,'#ddbd8d');
  const pad=new T.Group();pad.position.y=f.h;root.add(pad);
  quietMesh(T,pad,new T.SphereGeometry(1,16,10),cover,0,.030,0).scale.set(f.w*.48,.037,f.d*.47);
  for(let i=-1;i<=1;i++)quietMesh(T,pad,new T.CylinderGeometry(.0027,.0027,f.d*.58,5),seam,i*f.w*.15,.058,0).rotation.x=Math.PI/2;
  pad.visible=false;
  return {actions:[{id:'cushion',get label(){return ready?'收起坐垫':"摆上坐垫";}}],
    trigger(id){if(id!=='cushion')return false;ready=!ready;return true;},
    save(){return ready;},restore(v){ready=v===true;},
    update(dt,reduced){const goal=Number(ready);mix=reduced?goal:mix+(goal-mix)*Math.min(1,dt*9);
      pad.visible=mix>.04;pad.scale.set(1,.72+mix*.28,1);pad.position.y=f.h+(1-mix)*.045;},
    describe(){return {ready,mix};}};
}
