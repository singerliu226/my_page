import { GARDEN_BEDS } from './cropLayout.js';
import { creekEdgeX } from './ruralOutdoor.js';
import { MOUNTAIN, distanceToMountainRoad, mountainGroundY } from './mountainTrail.js';
import { loadEarthTexture } from './onsoloEarthTexture.js';

// 只画地表和地被；不注册碰撞、操作点，不读写游戏存档。
const noPick = () => {};
const COMMON = `
varying vec3 vVergeP;
float vergeHash(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float vergeNoise(vec2 p){
  vec2 a=floor(p),f=fract(p),u=f*f*(3.-2.*f);
  return mix(mix(vergeHash(a),vergeHash(a+vec2(1.,0.)),u.x),mix(vergeHash(a+vec2(0.,1.)),vergeHash(a+1.),u.x),u.y);
}
`;
const SURFACE = {
  yard: `
    float wet=smoothstep(-2.15,-.45,p.y)*(1.-smoothstep(-.70,.12,p.x));
    diffuseColor.rgb*=mix(vec3(.91,.86,.74),vec3(.65,.70,.53),wet*.52);
    diffuseColor.rgb*=1.+(broad-.5)*.27+(grain-.5)*.17;
  `,
  grass: `
    float roots=smoothstep(.43,.72,vergeNoise(p*2.8));
    diffuseColor.rgb*=mix(vec3(.87,.94,.80),vec3(1.08,1.025,.90),broad);
    diffuseColor.rgb*=1.+(grain-.5)*.065-roots*.065;
  `,
  creek: `
    float edge=1.56+.32*(1.+sin(p.y*.83+.6))+.14*(1.+sin(p.y*1.63-1.));
    float damp=1.-smoothstep(.15,1.4,edge-p.x);
    diffuseColor.rgb*=mix(vec3(.98,.95,.82),vec3(.64,.72,.61),damp*.72);
    diffuseColor.rgb*=1.+(broad-.5)*.22+(grain-.5)*.18;
  `,
  market: `
    diffuseColor.rgb*=vec3(.94,.89,.78)*(1.+(broad-.5)*.19+(grain-.5)*.12);
  `,
  mountain: `
    diffuseColor.rgb*=vec3(1.05,.80,.63)*(1.+(broad-.5)*.24+(grain-.5)*.19);
  `,
};

function finish(mesh, kind, status, texture, mean) {
  if (!mesh?.material?.isMeshStandardMaterial) return;
  const old=mesh.material, mat=old.clone(), key=old.customProgramCacheKey();
  mat.name=`roadside-${kind}-v1`;
  mat.onBeforeCompile=(shader,renderer)=>{
    old.onBeforeCompile(shader,renderer);
    shader.vertexShader='varying vec3 vVergeP;\n'+shader.vertexShader.replace('#include <begin_vertex>',
      '#include <begin_vertex>\nvVergeP=(modelMatrix*vec4(position,1.)).xyz;');
    if(texture){shader.uniforms.uVergeEarth={value:texture};shader.uniforms.uVergeMean={value:mean};}
    shader.fragmentShader=COMMON+(texture?'uniform sampler2D uVergeEarth;\nuniform float uVergeMean;\n':'')+shader.fragmentShader.replace('#include <roughnessmap_fragment>',`#include <roughnessmap_fragment>
      { vec2 p=vVergeP.xz;
        float broad=vergeNoise(p*1.85+17.);
        float grain=vergeNoise(p*23.);
        ${SURFACE[kind]}
        ${texture?`float ink=dot(texture2D(uVergeEarth,mat2(.932,.362,-.362,.932)*p/2.21).rgb,vec3(.25,.62,.13))-uVergeMean;
        diffuseColor.rgb*=clamp(1.+ink*1.7,.74,1.23);`:''}
      }`);
  };
  mat.customProgramCacheKey=()=>`${key}|roadside-${kind}-v1-${!!texture}`;
  mesh.material=mat;status.surfaces.push(mesh.name);
}

function makeCover(kit, parent, area) {
  const {THREE,batch,stone}=kit;
  const root=new THREE.Group();root.name=`roadside-cover-${area}`;parent.add(root);
  let seed={yard:1901,stream:2803,market:3907,mountain:4801}[area];
  const random=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
  const pos=[],cols=[],rocks=[],shrubs=[],leaves=[];
  const color=new THREE.Color();
  const groundY=(x,z)=>area==='mountain'?mountainGroundY(x,z):.013;
  const stats={area,clusters:0,blades:0,shrubGroups:0,surfaces:[],extraDrawCalls:0};
  function tri(a,b,c,tone,shade=1){
    color.set(tone).multiplyScalar(shade);
    for(const p of [a,b,c]){pos.push(...p);cols.push(color.r,color.g,color.b);}
  }
  function allowed(x,z,pad=.12){
    if(area==='yard'){
      if(x>-.15 && x<9.2 && z>-1.95 && z<8.2)return false;
      if(GARDEN_BEDS.some(b=>Math.abs(x-b.x)<b.w/2+pad&&Math.abs(z-b.z)<b.d/2+pad))return false;
      if(Math.hypot(x+4.4,z+2.4)<.55 || Math.hypot(x-2.5,z+5)<.90)return false;
      // 院门和石前不长草；鸡窝、喂食点、打水点也避开。
      if(x>1.25&&x<3.5&&z>-4.7&&z<-1.8)return false;
      if(x>4.5&&x<10&&z>-4.1&&z<-1.8)return false;
    }
    if(area==='stream'&&Math.hypot(x-.4,z+.87)<.91)return false;
    if(area==='market'&&x>-.6&&x<4.7&&z>-1.5&&z<1.9)return false;
    if(area==='mountain'&&(distanceToMountainRoad(x,z)<.87||Math.hypot(x-3.75,z+1.55)<1.13||Math.hypot(x+5.3,z-3)<.75))return false;
    return true;
  }
  function clump(x,z,r=.22,h=.20,wet=false){
    if(!allowed(x,z,r*.35))return;
    stats.clusters++;
    const n=9+Math.floor(random()*9),palette=wet?['#536c43','#6c8050','#859059','#7b8956']:['#647748','#7c8950','#91945c','#a09d6a'];
    for(let i=0;i<n;i++){
      const a=random()*Math.PI*2,d=r*Math.sqrt(random()),xx=x+Math.cos(a)*d,zz=z+Math.sin(a)*d;
      if(!allowed(xx,zz,.035))continue;
      const angle=random()*Math.PI*2,ht=h*(.42+random()*.66),w=.011+random()*.014;
      const lean=.025+random()*.075,dx=Math.cos(angle),dz=Math.sin(angle),y=groundY(xx,zz);
      const a0=[xx-dz*w,y,zz+dx*w],b0=[xx+dz*w,y,zz-dx*w];
      const mid=[xx+dx*lean*.40,y+ht*.56,zz+dz*lean*.40],tip=[xx+dx*lean,y+ht,zz+dz*lean];
      const left=[mid[0]-dz*w*.62,mid[1],mid[2]+dx*w*.62];
      const right=[mid[0]+dz*w*.62,mid[1],mid[2]-dx*w*.62];
      const tone=palette[Math.floor(random()*palette.length)];
      tri(a0,b0,mid,tone,.92);tri(a0,mid,left,tone,1.03);tri(mid,b0,right,tone,.98);tri(left,mid,tip,tone,1.03);tri(mid,right,tip,tone,1.06);
      stats.blades++;
    }
    if(random()>.48)rocks.push([x+(random()-.5)*r,groundY(x,z)+.014,z+(random()-.5)*r,.025+random()*.04,.014+random()*.013,.025+random()*.03,random()*6.28,wet?'#7c8270':'#99947c']);
  }
  function bush(x,z,r=.42){
    if(!allowed(x,z,r))return;
    stats.shrubGroups++;
    for(let i=0;i<6;i++){
      const dx=(random()-.5)*r,dz=(random()-.5)*r,ht=.13+random()*.12;
      shrubs.push([x+dx,groundY(x+dx,z+dz)+ht*.65,z+dz,r*(.31+random()*.18),ht*.61,r*.29,random()*6.28,['#67784c','#7a8755','#8b925e'][i%3]]);
    }
    clump(x+r*.65,z+.10,.20,.22);
  }
  function border(points,width,spacing=.43,height=.20){
    const curve=new THREE.CatmullRomCurve3(points.map(([x,z])=>new THREE.Vector3(x,0,z)));
    const count=Math.ceil(curve.getLength()/spacing);
    for(let i=0;i<count;i++){
      const t=(i+.15+random()*.65)/count,p=curve.getPoint(t),v=curve.getTangent(t);
      for(const side of [-1,1]){
        if(random()<.31)continue;
        const off=width+.04+random()*.30;
        clump(p.x-v.z*off*side,p.z+v.x*off*side,.13+random()*.16,height*(.7+random()*.5),area==='stream'||(area==='yard'&&p.x<-.7));
      }
    }
  }
  if(area==='yard'){
    border([[2.5,-7.8],[2.5,-5],[2.5,-3.4],[2.5,-1.9]],.67,.35,.18);
    border([[2.5,-3.1],[.3,-2.8],[-2.5,-2.5],[-4.5,-2.35],[-5.5,-2.9]],.57,.33,.20);
    border([[-2.55,-2.5],[-2.55,-.9],[-2.55,1.3],[-2.55,3.5]],.43,.28,.16);
    border([[-4.6,1.25],[-2.6,1.25],[-.4,1.25]],.39,.30,.15);
    border([[-.45,-1.8],[-.45,.9],[-.45,3.2]],.36,.33,.16);
    border([[2.5,-6.25],[-.5,-6.55],[-5.8,-7.05]],.51,.47,.19);
    border([[2.5,-6.25],[5,-6.85],[9,-7.55],[13,-7.2]],.54,.46,.20);
    // 篱脚和房侧成片，中间仍有长短不一的缺口。
    for(const [x,z,r] of [[-4.65,-4.6,.28],[-3.8,-4.58,.31],[-1.7,-4.58,.26],[.2,-4.6,.23],[4.2,-4.64,.29],[10.65,-3,.25],[-4.67,3.5,.40],[-4.7,5.4,.37],[-4.7,7.2,.35],[10.6,8.8,.42],[-.35,4.3,.31],[-.38,6.4,.30]]){
      bush(x,z,r);clump(x+.18,z-.28,.24,.23);
    }
    for(const [x,z,r] of [[10.7,.9,.27],[10.62,3.4,.38],[10.7,6.3,.35],[-4.6,9.6,.38],[-1.1,9.4,.30],[2.0,9.8,.36],[5.4,9.7,.34],[8.7,9.6,.36]]){
      bush(x,z,r);clump(x-.24,z-.26,.26,.21);
    }
  }
  if(area==='stream'){
    border([[-6,-5],[-3.4,-2.9],[-1.4,-1.65],[.55,-.93]],.66,.38,.23);
    for(let z=-5.7;z<5.8;z+=.32+random()*.49){
      const x=creekEdgeX(z)-.40-random()*.40;
      clump(x,z,.20+random()*.14,.30+random()*.13,true);
      if(z>1.4||z<-3.4)bush(x-.28,z,.32);
    }
    bush(-4.8,1.0,.48);bush(-3.4,3.4,.40);bush(-5.3,-4.8,.36);
  }
  if(area==='market'){
    border([[-6,-3.4],[-4.5,-2.7],[-2.7,-2.2]],.88,.64,.14);
    for(const [x,z,r] of [[-4.7,-.5,.32],[-3.6,.65,.23],[-2.3,1.6,.30],[-.9,2.5,.34],[.6,3,.33],[2.3,4.1,.34],[4.8,4,.38],[5.5,2,.30],[5.2,-1.6,.26],[-2.8,6.2,.38],[.4,6.25,.33],[3.5,6.25,.43]]){
      clump(x,z,r,.17);clump(x+.23,z+.13,r*.7,.14);if(z>4)bush(x,z,r);
    }
  }
  if(area==='mountain'){
    border(MOUNTAIN.points,1.03,.36,.24);
    for(const [x,z,r] of [[-5.7,.65,.45],[-4.0,.55,.35],[-3.3,3.2,.40],[-1.7,1.9,.47],[.35,1.5,.45],[1.6,.7,.46],[3.1,.7,.42],[4.8,-3,.48],[5.5,-.45,.45]])bush(x,z,r);
    // 落叶偏在林下与坡肩，路心只见零星小叶。
    for(let i=0;i<190;i++){
      const x=-4.5+random()*10,z=-3.1+random()*6.6,d=distanceToMountainRoad(x,z);
      if(d<.32||d>2.1||Math.hypot(x+5.3,z-3)<.9)continue;
      const a=random()*6.28,w=.023+random()*.027,l=.045+random()*.035,y=groundY(x,z)+.009;
      const dx=Math.cos(a),dz=Math.sin(a),tone=['#887849','#a18a55','#726842','#9a7751'][i%4];
      tri([x-dx*l,y,z-dz*l],[x-dz*w,y+.007,z+dx*w],[x+dx*l,y,z+dz*l],tone);
      tri([x-dx*l,y,z-dz*l],[x+dx*l,y,z+dz*l],[x+dz*w,y+.003,z-dx*w],tone,.82);
      leaves.push(1);
    }
  }
  if(pos.length){
    const geo=new THREE.BufferGeometry();geo.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));geo.setAttribute('color',new THREE.Float32BufferAttribute(cols,3));geo.computeVertexNormals();
    const material=new THREE.MeshStandardMaterial({vertexColors:true,roughness:1,side:THREE.DoubleSide});
    material.onBeforeCompile=shader=>{shader.fragmentShader=shader.fragmentShader.replace('#include <opaque_fragment>', 'outgoingLight += diffuseColor.rgb * reflectedLight.indirectDiffuse * .48;\n#include <opaque_fragment>');};
    material.customProgramCacheKey=()=> 'roadside-grass-soft-light-v1';
    const mesh=new THREE.Mesh(geo,material);
    mesh.name=`${area}-clustered-grass-and-litter`;mesh.raycast=noPick;mesh.receiveShadow=true;root.add(mesh);stats.extraDrawCalls++;
  }
  if(rocks.length){batch(root,`${area}-verge-small-stones`,stone,rocks);stats.extraDrawCalls++;}
  if(shrubs.length){batch(root,`${area}-foot-of-bank-shrubs`,stone,shrubs);stats.extraDrawCalls++;}
  stats.smallStones=rocks.length;stats.leaves=leaves.length;
  return stats;
}

export function applyRoadsideCover(kit, parent, area, ground) {
  const stats=makeCover(kit,parent,area);
  const names={yard:['trodden-yard-and-garden-paths'],stream:['bank-path-and-fishing-landing'],market:['market-road-and-worn-earth','market-lane-wear'],mountain:['mountain-worn-road-and-rest-pocket']}[area];
  const surfaceKind={yard:'yard',stream:'creek',market:'market',mountain:'mountain'}[area];
  const base=ground||parent.getObjectByName({market:'market-verge',mountain:'mountain-cut-earth-slope'}[area]);
  if(base)finish(base,'grass',stats);
  loadEarthTexture(kit.THREE).then(texture=>{
    const canvas=document.createElement('canvas');canvas.width=canvas.height=16;
    const ctx=canvas.getContext('2d');ctx.drawImage(texture.image,0,0,16,16);
    const px=ctx.getImageData(0,0,16,16).data;let mean=0;
    for(let i=0;i<px.length;i+=4)mean+=(px[i]*.25+px[i+1]*.62+px[i+2]*.13)/(255*256);
    for(const name of names)finish(parent.getObjectByName(name),surfaceKind,stats,texture,mean);
    stats.texture='onsolo_market_earth_v1.webp';stats.ready=true;
  }).catch(()=>{for(const name of names)finish(parent.getObjectByName(name),surfaceKind,stats);stats.ready=true;stats.texture='procedural-fallback';});
  return stats;
}
