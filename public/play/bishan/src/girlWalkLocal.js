// 只使用既有女孩原画。分肢用原画像素，落脚由游戏实际位移驱动。
const STEP_M = .31;
const EPS = 1e-5;
const mix = (a,b,t) => a + (b-a)*t;
const ease = t => t*t*(3-2*t);
const clamp = t => Math.max(0,Math.min(1,t));
const len = (a,b) => Math.hypot(b[0]-a[0],b[1]-a[1]);
const cross = (a,b,c) => (b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0]);
const shapes = [
  { hip:[340,747], knee:[325,801], ankle:[325,853], sole:[345.75,932.5],
    thigh:[[280,736],[389,736],[376,804],[360,812],[298,811],[281,789]],
    shin:[[290,796],[373,795],[360,827],[359,869],[284,869]],
    shoe:[[286,853],[317,846],[351,844],[371,855],[384,885],[390,941],[281,942],[278,883]] },
  { hip:[448,721], knee:[433,775], ankle:[428,821], sole:[475.75,877],
    thigh:[[401,711],[504,711],[487,752],[461,793],[408,792],[391,773]],
    shin:[[402,775],[464,775],[458,810],[462,838],[396,840]],
    shoe:[[398,820],[422,816],[441,806],[469,806],[507,812],[515,885],[395,887]] },
];
const upper = [[0,0],[768,0],[768,709],[502,710],[491,721],[470,732],[447,736],[413,735],
  [405,739],[395,751],[374,762],[349,767],[329,767],[307,763],[287,751],[276,738],[0,738]];
const sleeves = [
  { xs:[221,251,278,306,328,350], ys:[420,467,516,561,608,653,684,710], side:1 },
  { xs:[475,491,509,529,550], ys:[410,458,502,550,590,630,660], side:-1 },
];
function polygon(points) {
  const p=new Path2D();p.moveTo(...points[0]);
  for(const q of points.slice(1))p.lineTo(...q);
  p.closePath();return p;
}

function bone(a,b,c,d) {
  const px=b[0]-a[0],py=b[1]-a[1],qx=d[0]-c[0],qy=d[1]-c[1],den=px*px+py*py;
  const x=(qx*px+qy*py)/den,y=(qy*px-qx*py)/den;
  return ([u,v])=>[c[0]+x*(u-a[0])-y*(v-a[1]),c[1]+y*(u-a[0])+x*(v-a[1])];
}

function grid(xs,ys) {
  const mesh=[];
  for(let j=1;j<ys.length;j++)for(let i=1;i<xs.length;i++){
    const a=[xs[i-1],ys[j-1]],b=[xs[i],ys[j-1]],c=[xs[i],ys[j]],d=[xs[i-1],ys[j]];
    mesh.push([a,b,c],[a,c,d]);
  }
  return mesh;
}

export function makeGirlWalkLocal(THREE, visual) {
  const u=visual.userData, original=u.sprite.material.map, source=original.image;
  const {mpp,slot}=u;
  if (source?.width!==768||source?.height!==1024) return null;
  const canvas=document.createElement('canvas');canvas.width=384;canvas.height=512;
  const g=canvas.getContext('2d');if(!g)return null;
  const texture=new THREE.CanvasTexture(canvas);texture.colorSpace=THREE.SRGBColorSpace;
  texture.minFilter=THREE.LinearMipmapLinearFilter;
  function plate(mask,window) {
    const [x,y,w,h]=window, c=document.createElement('canvas');
    c.width=w;c.height=h;
    const ctx=c.getContext('2d');
    ctx.translate(-x,-y);ctx.clip(mask);ctx.drawImage(source,0,0);
    return {image:c,x,y};
  }
  const parts=shapes.map(s=>{
    const mask=polygon(s.thigh);
    mask.addPath(polygon(s.shin));
    const all=[...s.thigh,...s.shin], xs=all.map(p=>p[0]),ys=all.map(p=>p[1]);
    const x=Math.min(...xs)-2,y=Math.min(...ys)-2,w=Math.max(...xs)-x+3,h=Math.max(...ys)-y+3;
    const [,knee]=s.knee,[,ankle]=s.ankle;
    return {...s,shoePath:polygon(s.shoe),surface:plate(mask,[x,y,w,h]),
      mesh:grid([x,x+w/2,x+w],[y,knee-16,knee,knee+15,ankle-11,ankle,y+h].sort((a,b)=>a-b))};
  });
  const upperPath=polygon(upper);
  const shoulderBase=new Path2D(upperPath);
  const arms=sleeves.map(s=>{
    const x=s.xs[0],y=s.ys[0],w=s.xs.at(-1)-x,h=s.ys.at(-1)-y;
    shoulderBase.rect(x,y,w,h);
    return {...s,x,y,w,h,mesh:grid(s.xs,s.ys),surface:plate(upperPath,[x,y,w,h])};
  });
  const paint=(path)=>{g.clip(path);g.drawImage(source,0,0);};
  function drawWarp(triangles, transform, patch) {
    for(const tri of triangles){
      const [a,b,c]=tri, [u,v,w]=tri.map(transform);
      const bx=b[0]-a[0],by=b[1]-a[1],cx=c[0]-a[0],cy=c[1]-a[1],inv=1/(bx*cy-by*cx);
      if(!Number.isFinite(inv))continue;
      const vx=v[0]-u[0],vy=v[1]-u[1],wx=w[0]-u[0],wy=w[1]-u[1];
      const aa=(vx*cy-wx*by)*inv,bb=(vy*cy-wy*by)*inv,cc=(wx*bx-vx*cx)*inv,dd=(wy*bx-vy*cx)*inv;
      const mid=[(u[0]+v[0]+w[0])/3,(u[1]+v[1]+w[1])/3];
      // Adjacent triangles share vertices. Extend their masks microscopically to avoid a transparent seam.
      const bleed=p=>{const h=Math.hypot(p[0]-mid[0],p[1]-mid[1])||1;return [p[0]+.85*(p[0]-mid[0])/h,p[1]+.85*(p[1]-mid[1])/h];};
      g.save();g.clip(polygon([u,v,w].map(bleed)));
      g.transform(aa,bb,cc,dd,u[0]-aa*a[0]-cc*a[1],u[1]-bb*a[0]-dd*a[1]);
      g.drawImage(patch.image,patch.x,patch.y);g.restore();
    }
  };
  const point=(foot,x,z,sy,nx,nz,ray)=>{
    const offX=foot.x-x,offZ=foot.z-z;
    const t=-(offX*nx+offZ*nz)/(ray.x*nx+ray.z*nz);
    const xx=offX+t*ray.x,zz=offZ+t*ray.z;
    return [slot.footX+(xx*nz-zz*nx)/(mpp*u.sprite.scale.x),slot.footY-(foot.y-sy+t*ray.y)/mpp];
  };
  const ground=(px,x,z,sy,nx,nz,ray,floor)=>{
    const a=(px[0]-slot.footX)*mpp*u.sprite.scale.x,y=sy+(slot.footY-px[1])*mpp;
    const t=(floor-y)/ray.y;
    return {x:x+a*nz+t*ray.x,y:floor,z:z-a*nx+t*ray.z};
  };
  const A=(a,b,u,lift)=>({x:mix(a.x,b.x,u),y:mix(a.y,b.y,u)+lift,z:mix(a.z,b.z,u)});
  let previous,feet,step=null,settle=null,stance=0,phase='idle',movement=0,rendering=false,direction='off',frameDistance=0;
  let armDrive=0, runDistance=0, swingFoot=null, bob=0;
  function map(show) {
    if (show===rendering)return;
    rendering=show;
    u.sprite.material.map=show?texture:original;
    u.sprite.material.needsUpdate=true;
    if(u.edge){u.edge.material.map=u.sprite.material.map;u.edge.material.needsUpdate=true;}
    if(!show)for(const shadow of u.shadows)shadow.material.opacity=1;
  }
  function draw(project,hipBob,armsAt){
    g.setTransform(1,0,0,1,0,0);g.clearRect(0,0,384,512);g.setTransform(.5,0,0,.5,0,0);
    const targets=feet.map(project);
    // 先画远脚再画近脚。膝关节沿原画弯曲方向，不交换两只鞋。
    for (const i of [1,0]) {
      const p=parts[i],goal=targets[i],swing=swingFoot===i;
      const dx=goal[0]-p.sole[0],dy=goal[1]-p.sole[1];
      const ankle=[p.ankle[0]+dx,p.ankle[1]+dy];
      const hip=[p.hip[0],p.hip[1]+hipBob];
      const h=len(p.hip,p.knee),l=len(p.knee,p.ankle),d=len(hip,ankle);
      const x=(ankle[0]-hip[0])/(d||1),y=(ankle[1]-hip[1])/(d||1);
      const q=Math.max(.01,Math.min(h+l-.1,d));
      const d1=Math.max(2,Math.min(q-2,(h*h-l*l+q*q)/(2*q)));
      const d2=Math.sqrt(Math.max(0,h*h-d1*d1))*Math.sign(-cross(p.hip,p.ankle,p.knee)||1);
      const knee=[hip[0]+x*d1+y*d2,hip[1]+y*d1-x*d2];
      const top=bone(p.hip,p.knee,hip,knee), low=bone(p.knee,p.ankle,knee,ankle);
      drawWarp(p.mesh,pt=>{
        const t=ease(clamp((pt[1]-p.knee[1]+17)/34));
        const f=ease(clamp((pt[1]-p.ankle[1]+15)/25));
        const a=top(pt),b=low(pt);
        return [mix(mix(a[0],b[0],t),pt[0]+dx,f),mix(mix(a[1],b[1],t),pt[1]+dy,f)];
      },p.surface);
      g.save();g.translate(dx,dy);paint(p.shoePath);g.restore();
      feet[i].pixel=goal;
      feet[i].support=!swing;
    }
    g.save();g.translate(0,hipBob);
    if(Math.abs(armsAt)<.015)paint(upperPath);
    else {
      g.save();g.clip(shoulderBase,'evenodd');g.drawImage(source,0,0);g.restore();
      for(const a of arms)drawWarp(a.mesh,([x,y])=>{
        const inner=a.side>0? ease(clamp((a.x+a.w-x)/53)):ease(clamp((x-a.x)/35));
        const edge=a.side>0? ease(clamp((x-a.x)/19)):ease(clamp((a.x+a.w-x)/13));
        const attached=ease(clamp((y-a.y-24)/141))*ease(clamp((a.y+a.h-y)/23));
        const w=inner*edge*attached*armsAt*a.side;
        return [x+w*(a.side>0?21:14), y-w*4];
      },a.surface);
    }
    g.restore();
    texture.needsUpdate=true;
  }
  function update(args) {
    const {x,z,yaw,ray,floor,dt,active,location,reduced,floorAt,mirrored}=args;
    const prev=previous;previous={x,z,location};
    const dx=prev?x-prev.x:0,dz=prev?z-prev.z:0,dist=Math.hypot(dx,dz);
    frameDistance=dist;
    const heading=dist>EPS?[dx/dist,dz/dist]:null;
    direction=mirrored?'image_front_left':'image_front_right';
    if (!active||reduced||prev?.location!==location||dist>.22) {
      feet=null;step=null;settle=null;phase='idle';armDrive=runDistance=bob=0;swingFoot=null;map(false);return false;
    }
    const nx=Math.sin(yaw),nz=Math.cos(yaw);
    const sy=floor+Math.max(-.02,Math.min(.12,(slot.visibleSoleY[0]-slot.footY)*mpp+.005));
    const neutral=(i,px=x,pz=z)=>ground(parts[i].sole,px,pz,sy+floorAt(px,pz)-floor,nx,nz,ray,floorAt(px,pz));
    const project=foot=>point(foot,x,z,sy,nx,nz,ray);
    if (heading) {
      if(!feet){feet=[neutral(0,prev.x,prev.z),neutral(1,prev.x,prev.z)];stance=0;runDistance=0;}
      phase='walk';settle=null;
      let remaining=dist;
      while(remaining>EPS){
        const i=1-stance;
        if(!step){
          const beforeX=x-heading[0]*remaining,beforeZ=z-heading[1]*remaining;
          const goal=neutral(i,beforeX+heading[0]*(STEP_M+.095),beforeZ+heading[1]*(STEP_M+.095));
          step={start:{...feet[i]},goal,sum:0};
        }
        const moved=Math.min(remaining,STEP_M-step.sum);
        step.sum+=moved;remaining-=moved;
        const u=clamp((step.sum/STEP_M-.085)/.82);
        feet[i]=A(step.start,step.goal,ease(u),.048*Math.sin(Math.PI*u));
        swingFoot=u>0&&u<1?i:null;
        if(step.sum>=STEP_M-EPS){stance=i;step=null;}
      }
      movement+=dist;runDistance+=dist;
      const gait=(step?.sum??0)/STEP_M, lead=ease(clamp(runDistance/(STEP_M*.75)));
      armDrive=(stance?1:-1)*Math.cos(Math.PI*gait)*lead;
      bob=-3*Math.sin(Math.PI*gait)*lead;
      map(true);draw(project,bob,armDrive);return true;
    }
    if(!feet){map(false);return false;}
    if(phase==='walk'){
      phase='settle';const i=1-stance;
      settle={index:i,start:{...feet[i]},goal:neutral(i),t:0,second:false,oldArm:armDrive,oldBob:bob};
      step=null;
    }
    if(!settle){phase='idle';feet=null;map(false);return false;}
    settle.t+=Math.min(.05,dt)/(settle.second?.145:.165);
    const u=Math.min(1,settle.t);
    swingFoot=settle.index;
    feet[settle.index]=A(settle.start,settle.goal,ease(u),(settle.second ? .018 : 0)*Math.sin(Math.PI*u));
    armDrive=(settle.oldArm||0)*(1-ease(u));bob=(settle.oldBob||0)*(1-ease(u));
    if(u>=1){
      if(settle.second){phase='idle';feet=null;settle=null;armDrive=bob=runDistance=0;swingFoot=null;map(false);return false;}
      const i=stance;settle={index:i,start:{...feet[i]},goal:neutral(i),t:0,second:true};
    }
    map(true);draw(project,bob,armDrive);return true;
  }
  function placeShadows(x,z,floorAt){
    if(!rendering||!feet)return;
    for(let i=0;i<2;i++){
      const s=u.shadows[i],a=feet[i],floor=floorAt(a.x,a.z);
      s.position.set(a.x-x,floor+.003,a.z-z);
      s.material.opacity=Math.max(.16,1-(a.y-floor)*11);
    }
  }
  const status=()=>({phase,direction,rendering,distanceM:movement,lastDistanceM:frameDistance,stance,
    feet:feet?.map(a=>({...a}))??null,armDrive,swingFoot,stepM:STEP_M,mode:'illustrated-walk'});
  return {update,placeShadows,status,dispose:()=>{map(false);texture.dispose();}};
}
