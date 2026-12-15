import { countryGround, countrySeed } from './countryGround.js';

const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
const mix=(a,b,t)=>a+(b-a)*t;
const smooth=(a,b,x)=>{const t=clamp((x-a)/(b-a),0,1);return t*t*(3-2*t);};

// 一张地形同时跨过大埂和岔口。行走的中心线、脚高仍由已有的 walk guide 负责。
export function addPaddyShoulders(T,land,plants,{center,width,routeY,spurs,from=6.62,to=50.40}){
  const kit=countryGround(T), rand=countrySeed(347817), material=kit.surface('road',{vertexColors:true,feather:true,depthWrite:true});
  const lines=spurs.map(({points,half=.67})=>({
    half,
    minX:Math.min(...points.map(p=>p.x)),maxX:Math.max(...points.map(p=>p.x)),
    minZ:Math.min(...points.map(p=>p.z)),maxZ:Math.max(...points.map(p=>p.z)),
    spans:points.slice(1).map((b,i)=>[points[i],b]),
  }));
  const wave=(x,z)=>.047*Math.sin(x*4.25+z*3.2)+.024*Math.sin(x*8.4-z*5.2);
  function sample(x,z) {
    const cx=clamp(x,from,to), c=center(cx), real=width(cx), end=Math.abs(cx-x);
    let signed=Math.hypot(z-c,end*1.4)-real, y=routeY(cx);
    const edge=.023+wave(x,z)*.65;
    for(const l of lines){
      if(x<l.minX-1.32||x>l.maxX+1.32||z<l.minZ-1.32||z>l.maxZ+1.32)continue;
      for(const [a,b] of l.spans){
        const dx=b.x-a.x,dz=b.z-a.z,t=clamp(((x-a.x)*dx+(z-a.z)*dz)/(dx*dx+dz*dz),0,1);
        const d=Math.hypot(x-a.x-dx*t,z-a.z-dz*t)-l.half;
        const by=mix(a.y,b.y,t);
        if(d<signed){
          y=signed<-.16?Math.max(by,y):by;
          signed=d;
        }else if(d<-.16&&signed<-.16)y=Math.max(y,by);
      }
    }
    const d=signed+edge;
    const shoulder=.32+wave(x+.8,z)*1.13;
    // 渠的出入口别被岸肩盖住。这里保留贴着实走边的一段硬土。
    const sluiceGap=(1-smooth(.28,.56,Math.abs(x-30.98)))*smooth(.55,1.28,center(x)-z);
    const w=mix(shoulder,.09,sluiceGap);
    const skirt=smooth(-.04,w,d);
    const alpha=1-smooth(w*.79,w+.055,d);
    const floor=Math.min(y-.036,-.100);
    let h=mix(y+.010,floor,skirt);
    h+=.004*Math.sin(x*14.1+z*8.2)*smooth(.025,.29,d);
    // 西岸和便桥脚对齐上一块原路，不铺到桥板上。
    const finish=smooth(from-.04,from+.24,x)*(1-smooth(to-.3,to+.06,x));
    return {d,y:h,alpha:alpha*finish,skirt};
  }
  const positions=[],colors=[],indices=[];
  const mild=new T.Color('#f5eed7'), verge=new T.Color('#b8a77d'),root=new T.Color('#82785b'), shade=new T.Color();
  const stride=.134,startX=from-.14,startZ=-9.15,cols=Math.ceil((to+.24-startX)/stride)+1,rows=Math.ceil((6.60-startZ)/stride)+1;
  const alpha=[];
  for(let j=0;j<rows;j++)for(let i=0;i<cols;i++){
    const x=startX+i*stride,z=startZ+j*stride, h=sample(x,z);
    positions.push(x,h.y,z);alpha.push(h.alpha);
    const grain=Math.sin(x*3.8+z*7.2)*Math.cos(z*5.6-x*6.1);
    const trampling=(1-smooth(-.44,-.09,h.d))*(.4+.6*Math.sin(x*.54+z*.82)**2);
    shade.copy(mild).lerp(verge,smooth(-.29,.15,h.d)).lerp(root,h.skirt*.56);
    shade.multiplyScalar(.93+.09*trampling+.041*grain);
    colors.push(shade.r,shade.g,shade.b,h.alpha);
    if(i&&j){
      const b=j*cols+i,a=b-cols-1,c=b-cols,d=b-1;
      if(Math.max(alpha[a],alpha[b],alpha[c],alpha[d])>.015)indices.push(a,d,c,c,d,b);
    }
  }
  const g=new T.BufferGeometry();
  g.setAttribute('position',new T.Float32BufferAttribute(positions,3));
  g.setAttribute('color',new T.Float32BufferAttribute(colors,4));g.setIndex(indices);g.computeVertexNormals();
  const mesh=new T.Mesh(g,material);
  mesh.name='田埂和岔路的共用干土与泥肩';mesh.raycast=()=>{};mesh.receiveShadow=true;land.add(mesh);
  const stones=[], greens={grass:[],sedge:[],broadleaf:[],straw:[]};
  const stoneTint=['#a69880','#817961','#aaa18b','#8d856c','#beb29d'];
  for(let i=0;i<1120;i++){
    const x=from+.22+(to-from-.5)*rand(),side=rand()>.5?1:-1;
    const z=center(x)+side*(.35+rand()*1.12), s=sample(x,z);
    if(s.alpha<.44||x>48.9)continue;
    if(Math.abs(x-30.98)<.60&&z<center(x)-.53)continue;
    const r=rand(), small=.012+rand()*.037, shoulder=s.d>.028, scatter=.5+.5*Math.sin(x*1.53+z*3.39);
    if(r<.45||!shoulder){
      if(!shoulder&&rand()>.22)continue;
      stones.push([x,s.y+.005,z,small*1.70,small*(shoulder?.52:.31),small*1.33,rand()*6.28,stoneTint[i%stoneTint.length]]);
    }else if(scatter>.32&&r>.58){
      const type=r>.91?'broadleaf':r>.84?'sedge':r>.73?'grass':'straw';
      const k=.27+rand()*.44;
      greens[type].push([x,s.y-.012,z,rand()*6.28,k,k,['#75854c','#858c55','#637044','#99975e'][i%4]]);
    }
  }
  for(const [name,items] of Object.entries(greens))plants.add(land,'埂边草籽和小草/'+name,name,items);
  const sizes=new T.IcosahedronGeometry(1,0), materialStone=new T.MeshLambertMaterial({color:'#fff'});
  const points=new T.InstancedMesh(sizes,materialStone,stones.length), dummy=new T.Object3D(), stoneColor=new T.Color();
  stones.forEach(([x,y,z,w,h,d,rot,c],i)=>{
    dummy.position.set(x,y,z);dummy.scale.set(w,h,d);dummy.rotation.y=rot;dummy.updateMatrix();
    points.setMatrixAt(i,dummy.matrix);points.setColorAt(i,stoneColor.set(c));
  });
  points.raycast=()=>{};points.name='路肩碎泥砾和压着的砂石';points.receiveShadow=true;points.computeBoundingSphere();land.add(points);
  return {triangles:g.index.count/3+stones.length*sizes.attributes.position.count/3,edgePlants:Object.fromEntries(Object.entries(greens).map(([k,l])=>[k,l.length]))};
}
