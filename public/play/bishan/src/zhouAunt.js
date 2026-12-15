// OnSolo 原画的透明立绘贴在世界脚点上。工作手跟随原有扶板动作的楔石世界坐标。
const dir=new URL('../assets/runtime/zhou-aunt/',import.meta.url);
const clamp=x=>Math.min(1,Math.max(0,x));
const mix=(a,b,t)=>a+(b-a)*t;
const smooth=(a,b,x)=>{const t=clamp((x-a)/(b-a));return t*t*(3-2*t);};

export function makeZhouAunt(T,parent) {
  const node=new T.Group();
  node.name='周姨的手绘人物';
  node.visible=false;
  parent.add(node);
  const paper=new T.MeshBasicMaterial({side:T.DoubleSide,alphaTest:.17,color:'#fff'});
  const contact=new T.Mesh(new T.CircleGeometry(1,27),new T.MeshBasicMaterial({
    color:'#4b432b',transparent:true,opacity:.20,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2}));
  contact.rotation.x=-Math.PI/2;contact.scale.set(.19,.15,1);
  contact.visible=false;parent.add(contact);
  const right=new T.Vector3(), normal=new T.Vector3(), temp=new T.Vector3(), gripWorld=new T.Vector3();
  const sourceMeshes={};
  let pose, ready=false, stopLoad=false, lastFrame='', diagnosis={ready:false,shown:false,pose:null};

  function artMesh(name,tex,info){
    tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=4;
    const mpp=(name==='stand'?1.52:1.42)/(info.foot[1]-info.headY);
    const pxToUnits=([x,y])=>[(x-info.foot[0])*mpp,(info.foot[1]-y)*mpp];
    const strips=name==='stand'?1:42, vertical=name==='stand'?1:70;
    const g=new T.PlaneGeometry(1,1,strips,vertical);
    const uv=g.attributes.uv,a=g.attributes.position, skin=[];
    const pivot=name==='work'?Object.fromEntries(['hand','elbow','shoulder','hip','head','knee'].map(k=>[k,pxToUnits(info[k])])):null;
    for(let i=0;i<uv.count;i++){
      const u=uv.getX(i)*info.width,v=(1-uv.getY(i))*info.height;
      const [x,y]=pxToUnits([u,v]);
      a.setXYZ(i,x,y,0);
      if(!pivot)continue;
      // 工作臂把前倾的肩、弯肘和合拢的手连接起来。其余像素只随身体微弯。
      const shoulderV=info.shoulder[1], elbowV=info.elbow[1], handV=info.hand[1];
      const sleeveEdge=v<elbowV?mix(info.shoulder[0]+23,info.elbow[0]+28,smooth(shoulderV,elbowV,v))
        :mix(info.elbow[0]+28,info.hand[0]+34,smooth(elbowV,handV,v));
      const w=smooth(shoulderV-15,shoulderV+37,v)*(1-smooth(sleeveEdge-6,sleeveEdge+3,u));
      const armT=v<elbowV?.49*smooth(shoulderV,elbowV,v):.49+.51*smooth(elbowV,handV-10,v);
      skin.push([x,y,w,armT]);
    }
    a.needsUpdate=true;g.computeBoundingSphere();
    const m=new T.Mesh(g,paper.clone());
    m.material.map=tex;m.frustumCulled=false;m.visible=false;
    m.name='周姨/'+name;node.add(m);
    sourceMeshes[name]={m,a,skin,pivot};
  }
  const loadTexture=(name)=>new Promise((resolve,reject)=>new T.TextureLoader().load(new URL(name,dir).href,resolve,undefined,reject));
  let art;
  function prepareArt() {
    art ??= fetch(new URL('anchors.json',dir)).then(r=>{
      if(!r.ok)throw new Error('周姨原画锚点未找到');
      return r.json();
    }).then(async meta=>{
      const [stand,work]=await Promise.all([loadTexture(meta.stand.file),loadTexture(meta.work.file)]);
      artMesh('stand',stand,meta.stand);artMesh('work',work,meta.work);
      ready=true;
    }).catch(()=>{stopLoad=true;});
    return art;
  }
  function set(source){pose=source;}
  function face(camera,tod) {
    const shown=!!pose?.visible&&ready;
    diagnosis={ready,shown,pose:null,missing:stopLoad};
    node.visible=contact.visible=shown;
    if(!shown)return false;
    const {feet,lean,reach,stone,progress,holding}=pose;
    const active=Number.isFinite(progress)&&progress>.20&&progress<.93;
    const name=active?'work':'stand';
    const tint=tod==='night'?'#9ca9b9':tod==='dusk'?'#edc8a2':'#ffffff';
    const model=sourceMeshes[name];
    for(const [id,m] of Object.entries(sourceMeshes))m.m.visible=name===id;
    model.m.material.color.set(tint);
    const [a,b]=feet;
    node.position.set((a[0]+b[0])*.5,Math.min(a[1],b[1])+.005,(a[2]+b[2])*.5);
    contact.position.copy(node.position);contact.position.y-=.002;
    contact.scale.set(.173,.142,1);
    right.setFromMatrixColumn(camera.matrixWorld,0);right.y=0;right.normalize();
    normal.set(-right.z,0,right.x);
    node.rotation.y=Math.atan2(-right.z,right.x);
    // 看向水沟。在正面近看和原来的斜侧镜头里，伸手都朝木板一边。
    const sign=right.x*(30.98-node.position.x)+right.z*(-1.83-node.position.z)>0?-1:1;
    node.scale.x=sign;
    let attached=null;
    if(active){
      const frame=[progress,sign,right.x.toFixed(4),right.z.toFixed(4)].join('/');
      const {pivot:p,a,skin}=model;
      const {shoulder:s,elbow:e,hand:h}=p;
      gripWorld.set(...stone);
      if(!holding)gripWorld.set(...reach);
      else gripWorld.y+=.024;
      temp.copy(gripWorld).sub(node.position);
      const reachIn=normal.dot(temp), reachSide=right.dot(temp)*sign;
      const step=smooth(.32,.512,progress)*(1-smooth(.74,.89,progress));
      // 身体压低，脚底不挪；前臂沿深度伸到水口，手不会在平面上拖到鞋底。
      const body=(x,y)=>{
        const waist=smooth(.18,.89,y), upper=smooth(.85,1.20,y);
        const weight=lean*waist;
        return [(-.035+.090*step+reachSide*.31*step)*weight-.016*lean*upper,
          -.241*weight-.065*lean*upper,
          (.14+.44*step)*weight*reachIn];
      };
      const ds=body(...s),de0=body(...e),dh0=body(...h);
      const S=[s[0]+ds[0],s[1]+ds[1],ds[2]];
      const dest=[mix(h[0]+dh0[0],right.dot(temp)*sign,step),mix(h[1]+dh0[1],temp.y,step),
        mix(dh0[2],reachIn,step)];
      const elbow=[mix(e[0]+de0[0],S[0]*.47+dest[0]*.53-.031,step),
        mix(e[1]+de0[1],S[1]*.46+dest[1]*.54-.056,step),
        mix(de0[2],S[2]*.58+dest[2]*.42,step)];
      if(lastFrame!==frame){
        lastFrame=frame;
        for(let i=0;i<skin.length;i++){
          const [x,y,w,t]=skin[i], [dx,dy,dz]=body(x,y);
          const n=t<=.49?t/.49:(t-.49)/.51, q=t<=.49?s:e,r=t<=.49?e:h, u=t<=.49?S:elbow,v=t<=.49?elbow:dest;
          const ax=mix(u[0]-q[0],v[0]-r[0],n),ay=mix(u[1]-q[1],v[1]-r[1],n);
          a.setXYZ(i,x+mix(dx,ax,w),y+mix(dy,ay,w),mix(dz,mix(u[2],v[2],n),w));
        }
        a.needsUpdate=true;
      }
      if(holding){
        const at=gripWorld.clone().copy(node.position).addScaledVector(right,dest[0]*sign).addScaledVector(normal,dest[2]);
        at.y+=dest[1];
        attached={point:at.toArray(),rock:gripWorld.toArray(),error:at.distanceTo(gripWorld)};
      }
    }else lastFrame='';
    diagnosis={ready,shown,pose:name,feet:node.position.toArray(),turned:sign<0,grip:attached};
    return true;
  }
  return {set,face,prepareArt,get diagnostic(){return diagnosis;}};
}
