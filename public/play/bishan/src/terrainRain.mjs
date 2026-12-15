export const RAIN_MOUNTS = Object.freeze({
  shed: { source:[.86,1.724,.81], target:[.86,.188,.81], radius:.074 },
  forest: { cloud:[-.185,1.88,.08], strike:[-.185,.867,.08], lip:[.27,.648,.17], ground:[.27,.018,.17] },
});
const mix=(a,b,u)=>a+(b-a)*u;
const noHit=()=>{};
const at=(a,b,t)=>a.map((x,i)=>mix(x,b[i],t));

export function createLocalRain(T,where,mount=RAIN_MOUNTS[where]) {
  if(!Object.hasOwn(RAIN_MOUNTS,where))throw new TypeError('未知短雨接点');
  const root=new T.Group();root.name='BS2-Rain-'+where;
  let mode='clear';
  function line(name,color,opacity){
    const g=new T.BufferGeometry();
    g.setAttribute('position',new T.Float32BufferAttribute(new Float32Array(6),3));
    const m=new T.LineBasicMaterial({color,transparent:true,opacity,depthWrite:false});
    const o=new T.Line(g,m);o.name=name;o.frustumCulled=false;o.raycast=noHit;o.renderOrder=5;root.add(o);
    return o;
  }
  function vertices(o,a,b){
    const v=o.geometry.attributes.position;v.setXYZ(0,...a);v.setXYZ(1,...b);v.needsUpdate=true;
  }
  const springs=Array.from({length:18},(_,i)=>line('檐外自然落雨-'+i,'#c4d8cf',.28+i%3*.035));
  const contact=line('沿固定接点落下的滴','#e8ede0',.83);
  const ringGeo=new T.RingGeometry(.87,1,27);ringGeo.rotateX(-Math.PI/2);
  const ring=new T.Mesh(ringGeo,new T.MeshBasicMaterial({
    color:where==='shed'?'#dceee3':'#c3d0a7',transparent:true,opacity:0,depthWrite:false,side:T.DoubleSide,
  }));
  ring.raycast=noHit;ring.renderOrder=6;ring.name='到点以后才起的水圈';root.add(ring);
  const wetPatches=[];
  const wetGeo=new T.CircleGeometry(1,18);wetGeo.rotateX(-Math.PI/2);
  for(const [x,z,a,b] of (where==='shed'?[[1.09,1.05,.31,.13],[1.30,.84,.20,.089],[-.89,.92,.32,.11]]:
    [[-.17,.13,.52,.24],[.37,.22,.38,.19],[-.52,.43,.24,.12]])){
    const p=new T.Mesh(wetGeo,new T.MeshBasicMaterial({color:'#596b53',transparent:true,opacity:.37,depthWrite:false}));
    p.position.set(x,where==='shed'?.008:.013,z);p.scale.set(a,1,b);p.raycast=noHit;
    p.name='雨后停在低处的水痕';wetPatches.push(p);root.add(p);
  }
  let stage='干地';
  function setWeather(next) {
    if(!['clear','rain','after'].includes(next))throw new TypeError('未知天气');
    mode=next;
  }
  function sample(seconds){
    const t=Math.max(0,seconds||0), rainy=mode==='rain', wet=mode!=='clear';
    wetPatches.forEach(o=>{o.visible=wet;});
    springs.forEach((o,i)=>{
      o.visible=rainy;
      if(!rainy)return;
      const r=(t*1.33+i*.337)%1;
      const x=-1.48+(i*.384)%2.93,z=where==='shed'?.90+(i*.437)%.70:-.19+(i*.45)%1.48;
      const y=2.18-(r*2.09);
      vertices(o,[x+.12*r,y,z],[x+.12*r+.021,y-.118-(i%3)*.021,z+.023]);
    });
    const phase=t%(where==='shed'?1.22:1.84);
    const show=rainy||(mode==='after'&&where==='forest'&&phase>.88);
    contact.visible=false;ring.visible=false;stage=wet?'留湿痕':'干地';
    if(!show)return;
    if(where==='shed'){
      if(phase<.47){
        const u=(phase/.47)**1.66, lead=Math.max(0,u-.10);
        contact.visible=true;vertices(contact,at(mount.source,mount.target,lead),at(mount.source,mount.target,u));
        stage='檐口滴向桶';
      }else if(phase<.98){
        const u=(phase-.47)/.51, k=.009+mount.radius*u*.83;
        ring.visible=true;ring.position.set(mount.target[0],mount.target[1]+.003,mount.target[2]);
        ring.scale.set(k,1,k);ring.material.opacity=(1-u)*.81;
        stage='已落进桶';
      }
    }else {
      if(phase<.41){
        const u=phase/.41;
        contact.visible=true;vertices(contact,at(mount.cloud,mount.strike,Math.max(0,u-.09)),at(mount.cloud,mount.strike,u));
        stage='先落到叶背';
      }else if(phase<.77){
        const u=(phase-.41)/.36;
        contact.visible=true;vertices(contact,at(mount.strike,mount.lip,Math.max(0,u-.085)),at(mount.strike,mount.lip,u));
        stage='沿叶滑到叶尖';
      }else if(phase<1.19){
        const u=((phase-.77)/.42)**1.67;
        contact.visible=true;vertices(contact,at(mount.lip,mount.ground,Math.max(0,u-.08)),at(mount.lip,mount.ground,u));
        stage='由叶尖滴下';
      }else if(phase<1.64){
        const u=(phase-1.19)/.45,k=.015+u*.11;
        ring.visible=true;ring.position.set(mount.ground[0],mount.ground[1]+.004,mount.ground[2]);
        ring.scale.set(k,1,k);ring.material.opacity=(1-u)*.66;
        stage='落到湿叶下面';
      }
    }
  }
  const audit=()=>({mode,stage,ring:ring.visible?ring.position.toArray():null,
    activeRain:springs.filter(o=>o.visible).length, wetPatches:wetPatches.filter(o=>o.visible).length});
  sample(0);
  return {root,setWeather,sample,audit,mount};
}

export function createLeafRest(T, mount=RAIN_MOUNTS.forest) {
  const g=new T.Group();g.name='倒木旁承雨的宽叶';
  const spine=[[-.57,.26,-.036],[-.49,.699,.008],[-.34,.831,.043],mount.strike,
    [.024,.838,.103],[.166,.748,.13],mount.lip];
  const thickness=[.012,.083,.124,.154,.143,.072,.009];
  const pos=[],ind=[],col=[],c=new T.Color();
  for(const [i,[x,y,z]] of spine.entries()){
    for(const k of [-1,0,1]){
      const half=thickness[i];
      pos.push(x+(k*.035*(i<2?0:1)),y-Math.abs(k)*half*.40,z+k*half);
      c.set(k===0?'#a9b97c':k===-1?'#708652':'#87995e').multiplyScalar(.96+i*.016);
      col.push(c.r,c.g,c.b);
    }
    if(i)for(let j=0;j<2;j++){const a=(i-1)*3+j;ind.push(a,a+1,a+3,a+1,a+4,a+3);}
  }
  const geo=new T.BufferGeometry();
  geo.setAttribute('position',new T.Float32BufferAttribute(pos,3));
  geo.setAttribute('color',new T.Float32BufferAttribute(col,3));geo.setIndex(ind);geo.computeVertexNormals();
  const m=new T.Mesh(geo,new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,roughness:.75}));
  m.name='正面接水的叶身';m.raycast=noHit;g.add(m);
  const spineCurve=new T.CatmullRomCurve3(spine.map(([x,y,z])=>new T.Vector3(x,y+.004,z)));
  const ribbon=new T.Mesh(new T.TubeGeometry(spineCurve,18,.006,5,false),
    new T.MeshStandardMaterial({color:'#acaf75',roughness:.94}));
  ribbon.name='叶中脉';ribbon.raycast=noHit;g.add(ribbon);
  const rootCurve=new T.CatmullRomCurve3([[-.72,-.012,-.051],[-.64,.16,-.05],spine[0],spine[1]].map(p=>new T.Vector3(...p)));
  const supported=new T.Mesh(new T.TubeGeometry(rootCurve,12,.013,6,false),
    new T.MeshStandardMaterial({color:'#7e8e54',roughness:.95}));
  supported.name='扎进湿土的叶柄';supported.raycast=noHit;g.add(supported);
  return g;
}
