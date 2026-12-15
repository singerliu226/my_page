import { countrySeed } from './countryGround.js';

const tau=2*Math.PI;
const shapes=new WeakMap();
const clamp=(x,a,b)=>Math.max(a,Math.min(x,b));
function leaves(T,params){
  const positions=[],colors=[],indices=[];
  const add=(x,y,z,r,g,b)=>{positions.push(x,y,z);colors.push(r,g,b);};
  for(const [angle,span,height,w,bend,steps] of params){
    const x=Math.cos(angle),z=Math.sin(angle), base=positions.length/3;
    const shape=[.24,.85,1,.82,.53,.028];
    const levels=steps===1?[0,.61,1]:Array.from({length:steps+1},(_,i)=>i/steps);
    const folded=steps>1;
    for(let j=0;j<levels.length;j++){
      const t=levels[j], k=t*5, w0=w*T.MathUtils.lerp(shape[Math.floor(k)],shape[Math.min(5,Math.ceil(k))],k%1);
      const h=height*(Math.sin(t*Math.PI*.66)+.16*t-bend*t*t*t);
      const reach=span*(.045+.22*t+.76*t*t);
      const light=.65+.34*t;
      for(const s of folded?[-1,0,1]:[-1,1]){
        const r=s===0?1.11:s<0?.94:1.02;
        add(x*reach-z*s*w0,h+Math.abs(s)*-.008,z*reach+x*s*w0,light*.98*r,light*r,light*.88*r);
      }
      const n=folded?3:2;
      if(j)for(let k=0;k<n-1;k++){
        const i=base+(j-1)*n+k;
        indices.push(i,i+n,i+1);
        if(folded||j<levels.length-1)indices.push(i+1,i+n,i+n+1);
      }
    }
  }
  const g=new T.BufferGeometry();
  g.setAttribute('position',new T.Float32BufferAttribute(positions,3));
  g.setAttribute('color',new T.Float32BufferAttribute(colors,3));
  g.setIndex(indices);g.computeVertexNormals();
  return g;
}
function tuft(T,kind){
  const pool=shapes.get(T)??new Map();
  shapes.set(T,pool);
  if(pool.has(kind))return pool.get(kind);
  const rand=countrySeed(({upright:519,arch:675,splay:809,far:431,grass:217,sedge:539,broadleaf:957,reed:331,straw:955})[kind]??369);
  const specs = {
    upright:[7,.14,.28,.52,.74,.023,.038,.16,.38,5],
    arch:[8,.20,.32,.45,.67,.027,.050,.42,.79,5],
    splay:[7,.25,.36,.38,.63,.029,.044,.56,.96,5],
    far:[4,.17,.27,.40,.60,.047,.074,.14,.32,1],
    grass:[6,.10,.22,.16,.28,.016,.034,.38,.70,4],
    sedge:[6,.08,.22,.22,.43,.012,.028,.09,.33,4],
    broadleaf:[5,.09,.24,.12,.29,.040,.087,.36,.68,5],
    reed:[5,.15,.24,.53,.98,.021,.035,.08,.20,4],
    straw:[5,.08,.17,.14,.29,.012,.022,.26,.66,3],
  };
  const [n,minSpan,maxSpan,minH,maxH,minW,maxW,minB,maxB,steps]=specs[kind];
  const g=leaves(T,Array.from({length:n},(_,i)=>[
    i*tau/n+(rand()-.5)*.57,minSpan+(maxSpan-minSpan)*rand(),minH+(maxH-minH)*rand(),
    minW+(maxW-minW)*rand(),minB+(maxB-minB)*rand(),steps,
  ]));
  pool.set(kind,g);return g;
}
export function countryPlants(T,{ wind=true }={}){
  const clock={value:0};
  const material=new T.MeshLambertMaterial({color:'#fff',vertexColors:true,side:T.DoubleSide});
  material.onBeforeCompile=shader=>{
    shader.uniforms.bishanLeafTime=clock;
    shader.vertexShader='uniform float bishanLeafTime;\n'+shader.vertexShader.replace('#include <begin_vertex>',`
      #include <begin_vertex>
      #ifdef USE_INSTANCING
        vec2 seedAt=instanceMatrix[3].xz;
        float crown=clamp(position.y,0.,1.);
        float billow=sin(bishanLeafTime*1.55 + seedAt.x*.77 + seedAt.y*.48);
        float tremor=.26*sin(bishanLeafTime*2.7 - seedAt.x*.38 + seedAt.y*.81);
        float sway=crown*crown*(.057*billow+.022*tremor);
        transformed.x+=sway;
        transformed.z+=sway*.46;
      #endif
    `);
  };
  material.customProgramCacheKey=()=> 'bishan-leaf-v1';
  const m=new T.Object3D(), tint=new T.Color(), records=[];
  function add(parent,name,kind,items){
    if(!items.length)return null;
    const g=tuft(T,kind), mesh=new T.InstancedMesh(g,material,items.length);
    mesh.name=name;
    items.forEach(([x,y,z,ry,w,h,color],i)=>{
      m.position.set(x,y,z);m.scale.set(w,h,w);m.rotation.set(0,ry,0);
      m.updateMatrix();mesh.setMatrixAt(i,m.matrix);mesh.setColorAt(i,tint.set(color));
    });
    mesh.computeBoundingSphere();mesh.raycast=()=>{};
    parent.add(mesh);records.push({kind,mesh,items,matrix:mesh.instanceMatrix});
    return mesh;
  }
  function hideDistant(hide,test){
    for(const r of records)if(['far','splay','upright','arch'].includes(r.kind)){
      if(hide&&!r.masked){
        r.masked=r.matrix.clone();
        r.items.forEach(([x,,z],i)=>{if(test(x,z))r.masked.array[i*16+13]-=4;});
      }
      r.mesh.instanceMatrix=hide?r.masked:r.matrix;
    }
  }
  return {add,hideDistant,material,tick(t,run){clock.value=wind&&run?t:0;},
    get triangles(){return records.reduce((n,{mesh})=>n+mesh.count*mesh.geometry.index.count/3,0);}};
}
export const riceColours=['#698854','#759048','#7c9b51','#899a53','#95aa57','#9ba662','#69804b'];
export function addRiceRows(T,plant,parent,plots,{blocked=()=>false,detail=()=>true,seed=5118}={}) {
  const random=countrySeed(seed), rows={upright:[],arch:[],splay:[],far:[]};
  function put(plot,i,j,x,z,a,b){
    const near=detail(x,z), r=random(), spread=.11+.17*random();
    if(blocked(x,z,spread))return;
    const moisture=(Math.sin(x*1.27+z*.42)*.53+Math.cos(z*1.18-x*.39)*.39);
    const drift=Math.sin(.31*x-.55*z)*.12;
    const strength=(plot.growth??1)+moisture*.16+drift+(r-.5)*.30;
    const shape=near?(a<.31?'splay':a<.71?'arch':'upright'):'far';
    const hue=(plot.tint??2)+(moisture>.27?1:moisture<-.20?-1:0)+(b<.14?-1:b>.87?1:0);
    rows[shape].push([x,typeof plot.y==='function'?plot.y(x,z):plot.y,z,tau*(b+.07*Math.sin(i+j)),clamp(strength*.93,.55,1.3),
      clamp(strength,.60,1.31),riceColours[clamp(hue,0,riceColours.length-1)]]);
  }
  for(const plot of plots){
    const {x0,x1,z0,z1,dx=.48,dz=.45}=plot;
    const j0=Math.ceil((z0+.16)/dz), j1=Math.floor((z1-.15)/dz);
    for(let j=j0;j<=j1;j++){
      const offset=.035*Math.sin(j*1.63)+(j%2)*.02;
      const iz0=Math.ceil((x0+.14)/dx),iz1=Math.floor((x1-.14)/dx);
      for(let i=iz0;i<=iz1;i++){
        const a=random(), b=random(), c=random(), f=random();
        const x=i*dx+offset+(a-.5)*.14,z=j*dz+(b-.5)*.14;
        // 按行栽，田块有各自的长势和零星的空株。
        const missed=.046+.07*Math.max(0,Math.sin(x*.69-z*1.23)*Math.cos(x*1.38+z*.2));
        if(f<missed || x<x0+.06 || x>x1-.06 || z<z0+.08 || z>z1-.07)continue;
        put(plot,i,j,x,z,c,f);
      }
    }
  }
  for(const [kind,list] of Object.entries(rows)){
    const patches=new Map();
    for(const item of list){
      const key=Math.floor(item[0]/12)+'/'+Math.floor(item[2]/12);
      if(!patches.has(key))patches.set(key,[]);
      patches.get(key).push(item);
    }
    for(const [key,items] of patches)plant.add(parent,'稻秧/'+kind+'/'+key,kind,items);
  }
  return Object.fromEntries(Object.entries(rows).map(([name,rows])=>[name,rows.length]));
}
