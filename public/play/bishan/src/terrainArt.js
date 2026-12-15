const options = new URLSearchParams(globalThis.location?.search || '');
export const terrainArtEnabled = options.get('terrainArt') !== '0';
export function terrainLayerEnabled(flag) {
  const value = options.get(flag);
  return value === null ? terrainArtEnabled : value === '1';
}
const weather = options.get('terrainWeather');
export const terrainWeather = terrainArtEnabled && ['rain','after'].includes(weather) ? weather : 'clear';

export const limit = (n, a = 0, b = 1) => Math.max(a, Math.min(b, n));
export const mixTerrain = (a, b, t) => a + (b - a) * t;
export const easeTerrain = n => { const t = limit(n); return t * t * (3 - 2 * t); };
export const noise = (x, z) => {
  const wave = Math.sin(x * 13.123 + z * 78.233) * 43758.546;
  return wave - Math.floor(wave);
};
export const landGrain = (x, z) => .95 + .09 * noise(x, z) + .073 * Math.sin(x*1.73+z*.96)*Math.sin(z*2.92-x*.35);

let gravelMap;
function neutralGravel(T) {
  if (gravelMap) return gravelMap;
  const size=96, data=new Uint8Array(size*size*4);
  for(let z=0;z<size;z++)for(let x=0;x<size;x++){
    const i=(z*size+x)*4,n=noise(x,z);
    const v=Math.round(243+7*n+(n<.07?-18:0)+4*noise(Math.floor(x/3),Math.floor(z/3)));
    data.set([v,v,v,255],i);
  }
  gravelMap=new T.DataTexture(data,size,size,T.RGBAFormat);
  gravelMap.colorSpace=T.SRGBColorSpace;
  gravelMap.wrapS=gravelMap.wrapT=T.RepeatWrapping;
  gravelMap.magFilter=T.LinearFilter;
  gravelMap.minFilter=T.LinearMipmapLinearFilter;
  gravelMap.generateMipmaps=true;
  gravelMap.needsUpdate=true;
  return gravelMap;
}

export function landStrip(T, parent, name, material, rows, columns, sample) {
  const positions = [], colors = [], uvs = [], faces = [];
  for (let i = 0; i <= rows; i++) {
    for (let j = 0; j < columns; j++) {
      const [x,y,z,color,alpha=1] = sample(i, j, i / rows);
      positions.push(x,y,z);
      colors.push(color.r,color.g,color.b,alpha);
      uvs.push(x * .23,z * .23);
      if (i && j) {
        const a = i * columns + j;
        faces.push(a-columns-1,a-1,a-columns,a-columns,a-1,a);
      }
    }
  }
  const geometry = new T.BufferGeometry();
  geometry.setAttribute('position', new T.Float32BufferAttribute(positions,3));
  geometry.setAttribute('color', new T.Float32BufferAttribute(colors,4));
  geometry.setAttribute('uv', new T.Float32BufferAttribute(uvs,2));
  const [a,b,c]=faces.slice(0,3).map(i=>i*3);
  const up=(positions[b+2]-positions[a+2])*(positions[c]-positions[a])
    -(positions[b]-positions[a])*(positions[c+2]-positions[a+2]);
  if(up<-.000001) for(let i=0;i<faces.length;i+=3) [faces[i+1],faces[i+2]]=[faces[i+2],faces[i+1]];
  geometry.setIndex(faces);
  geometry.computeVertexNormals();
  const mesh = new T.Mesh(geometry,material);
  mesh.name = name;
  mesh.receiveShadow = true;
  mesh.raycast = () => {};
  parent.add(mesh);
  return mesh;
}

// 可走带取原折线。砂砾向草缝过渡，水侧低处才有潮土与湿青石。
export function addEastBankTrail(kit, parent, link, walkAt) {
  const {painter,batch,stone,grass,leaf,foliage} = kit;
  const bed = painter(parent,'东桥头走实的砂和岸边潮土');
  const points = link.stations.map(p => [p.x,p.z]);
  bed.trail(points,.65,'#a48e66',.013,.98,52);
  bed.trail(points,.405,'#c3ad84',.017,.94,52);
  bed.trail(points.slice(1).map(([x,z])=>[x-.65,z]),.43,'#7f8458',.009,.85,44);
  const stones = [], greens = [];
  for (let i = 1; i < 76; i++) {
    const d = .47 + (link.length-.88) * i / 76, p = walkAt(link,d);
    const n = noise(i,46), q = noise(17,i);
    const side = i % 3 ? -1 : 1;
    const off = side * (.23 + n * (side < 0 ? .56 : .22));
    const s = .012 + q * (side < 0 ? .071 : .042);
    stones.push([p.x+off,.012+s*.17,p.z+(q-.5)*.27,s*1.4,s*.49,s,i*.39,
      ['#aaa289','#8d8f77','#b8af95','#7b806b'][i%4]]);
    if (side < 0 && n > .62 && i % 4 !== 0) grass(greens,p.x-.68-n*.21,p.z,.14+.12*q,3);
    if (i%7 === 1) bed.patch(p.x-.25,p.z,.30+n*.32,.12+q*.23,'#8d805d',.25,.019,.2+q);
  }
  bed.finish();
  batch(parent,'东桥头扇开的碎石',stone,stones);
  batch(parent,'东桥头干岸草缝',leaf,greens,{material:foliage});
}

export const EAST_BANK_CUT = Object.freeze({from:-9.32,to:-1.13,landward:-.74});
export function addEastBankCut(T, kit, parent) {
  const {from,to,landward} = EAST_BANK_CUT;
  const material = new T.MeshStandardMaterial({map:neutralGravel(T),vertexColors:true,side:T.DoubleSide,roughness:.96});
  const tones = ['#8e9c6a','#9c986e','#a29a77','#858a75','#74887a','#719688'];
  const color = new T.Color();
  const at = (z,j) => {
    const wave = .084*Math.sin(z*2.41)+.056*Math.sin(z*4.87);
    const fade = easeTerrain(Math.min(z-from,to-z)/.98);
    const x = [landward-.04,-.46,-.26,-.045,.16,.39][j] + wave * [0,.42,1,1,1,.5][j];
    const height = [-.129,-.036,-.106,-.233,-.351,-.453][j];
    const end = j < 4 ? -.129 : j === 4 ? -.285 : -.45;
    return [x,mixTerrain(end,height,fade),z,color.set(tones[j]).multiplyScalar(landGrain(x,z))];
  };
  landStrip(T,parent,'东桥头草肩、露土和浸水石脚',material,69,6,(_i,j,t)=>at(mixTerrain(from,to,t),j));
  const moss = [], wet = [], reeds = [];
  for (let i = 0; i < 63; i++) {
    const z = mixTerrain(from+.31,to-.24,(i+noise(i,12))/63);
    const n = noise(i,8), side = n > .32 ? 3 : 4;
    const [x,y] = at(z,side);
    const s = .029+n*(i%11===0?.24:.089);
    wet.push([x+(noise(i,39)-.5)*.13,y+s*.04,z,s*1.36,s*.52,s,i*2.1,
      ['#828974','#999e8a','#677769','#a2a28b'][i%4]]);
    if (i%5===2 && n>.36) kit.grass(reeds,x+.02,z,.17+n*.16,3);
    if (i%6===0) {
      const [a,b] = at(z,1);
      moss.push([a-.02,b+.012,z,.18+n*.15,.034,.10+n*.063,i*.63,'#7b855c']);
    }
  }
  for (const row of reeds) row[1] = at(row[2],3)[1] - .014;
  kit.batch(parent,'水面下缘的乱青石',kit.stone,wet);
  kit.batch(parent,'岸肩石根和苔',kit.stone,moss);
  kit.batch(parent,'岸石缝生的短草',kit.leaf,reeds,{material:kit.foliage});
}

export function addCreekLandingTexture(kit, group, edgeAt) {
  const {painter,stone,batch,grass,foliage,leaf} = kit;
  const wear = painter(group,'钓位脚边的干砂、碎页岩和湿泥');
  wear.trail([[-1.36,-3.96],[-.86,-2.24],[-.41,-1.17],[.47,-.80]],.51,'#b8a481',.009,.74,42);
  wear.patch(.46,-.64,1.03,.94,'#b5a584',.68,.010,-.31);
  for (let i=0;i<35;i++) {
    const z = -5.55+i*.237,n = noise(i,24),x = edgeAt(z)-.34-n*.38;
    wear.patch(x,z,.21+n*.38,.12+n*.20,i%3===0?'#817b5c':'#9d966e',.43,.012,n-.36);
  }
  wear.finish();
  const gravel = [], tufts = [];
  for (let i=0;i<51;i++) {
    const z=-6.5+noise(2,i)*11.5,n=noise(i,5),x=edgeAt(z)-.50+n*.43;
    const s=.02+n*.082;
    gravel.push([x,.023+s*.18,z,s*1.47,s*.64,s,i*1.25,['#a1a18d','#828a77','#b7ad96'][i%3]]);
    if (i%6===0 && Math.abs(z+.65)>.9) grass(tufts,x-.34,z,.19+n*.13,3);
  }
  batch(group,'钓位岸边砂石',stone,gravel);
  batch(group,'钓位岸线矮草',leaf,tufts,{material:foliage});
}

export function addRearYardTerrain(kit, yard, mouthX, mouthZ) {
  const {THREE:T,painter,batch,stone,grass,leaf,foliage} = kit;
  const ground = painter(yard,'屋后压实土、石粉和草肩');
  const path=[[9.86,-1.35],[9.96,2.72],[9.88,6.42],[9.875,9.29],[mouthX,mouthZ+.47]];
  ground.trail(path,.68,'#9c8c66',.011,.85,71);
  ground.trail(path,.431,'#c0af88',.018,.94,71);
  ground.trail([[.18,8.74],[2.6,9.0],[5.3,9.14],[8.68,9.03],[9.83,9.33]],.59,'#b0a07a',.017,.9,53);
  ground.patch(mouthX,10.02,.70,1.04,'#b5a37f',.81,.020,.05);
  const gravel = [], turf = [];
  for (let i=0;i<107;i++){
    const n=noise(i,8),q=noise(31,i);
    const z=-.75+12.01*q,x=9.88+(i%3===0?-1:1)*(.22+n*.42);
    const s=.016+.064*noise(13,i);
    gravel.push([x,.019,z,s*1.4,s*.53,s,i*.91,['#9c9786','#a49c81','#bdb099','#898c77'][i%4]]);
    if(i%5===0&&z>7.0&&z<mouthZ-.4) grass(turf,10.6+.53*n,z,.18+n*.11,3);
    if(i%8===0&&z>3.5) ground.patch(10.55+.65*n,z,.35+n*.3,.30+n*.45,'#7d895b',.62,.013,.2+n);
  }
  for(let i=0;i<44;i++){
    const x=2.7+i*.21,z=mouthZ-.31+noise(i,93)*.23,n=noise(76,i);
    if(Math.abs(x-mouthX)<.69) continue;
    gravel.push([x,.035+n*.032,z,.048+n*.113,.025+n*.045,.054+n*.101,i*.56,n>.55?'#919581':'#a69f87']);
    if(n>.49)grass(turf,x,z-.14,.15+n*.12,3);
  }
  ground.finish();
  const c=new T.Color();
  const bankMat=new T.MeshStandardMaterial({map:neutralGravel(T),vertexColors:true,side:T.DoubleSide,roughness:1,
    transparent:true,depthWrite:false});
  for (const side of [-1,1]) {
    landStrip(T,yard,'坡口外的矮草坎',bankMat,side<0?82:14,5,(_i,j,t)=>{
      const x=mouthX+side*(.64+t*(side<0?14.0:2.9));
      const wz=.12*Math.sin(x*2.7)+.05*Math.sin(x*6.8);
      const z=mouthZ+[.075,.22,.47,1.10,2.34][j]+wz*(j<2?.41:1);
      const top=[.007,.055,.143,.085,.004][j]*(.73+.27*Math.sin(x*2.48)**2);
      const fade=easeTerrain(t*(side<0?26:8))*easeTerrain((1-t)*(side<0?19:7));
      return [x,top,z,c.set(['#8e9368','#83876b','#8d976f','#8f9b6c','#8e9c6a'][j]).multiplyScalar(landGrain(x,z)),
        [0,.72,.88,.64,0][j]*fade];
    });
  }
  batch(yard,'坡口路石边的细砂和崩角',stone,gravel);
  batch(yard,'坡口青石脚长出的矮草',leaf,turf,{material:foliage});
}

export function addForestRidgeFloor(T, kit, parent, {center,width,start,end,groundY}) {
  const soil = new T.MeshStandardMaterial({map:neutralGravel(T),vertexColors:true,side:T.DoubleSide,roughness:1,
    transparent:true,depthWrite:false});
  const ground = new T.Color(), loam=new T.Color(), edge=new T.Color(), outer=new T.Color();
  const gravel=[], leaves=[], plants=[];
  const surface = (x,off) => groundY(x,off);
  for(const side of [-1,1]){
    const distances=[.014,.124,.29,.51,.86,1.26,1.80,2.48,3.29,4.62,6.95];
    landStrip(T,parent,'林下湿土、红壤和坡肩青灰石',soil,Math.ceil((end-start)/.13),distances.length,(_i,j,t)=>{
      const x=mixTerrain(start,end,t);
      const w=width(x);
      const v=distances[j], spice=Math.sin(x*2.6+side)*.11 + Math.sin(x*4.9+v*6)*.056;
      const off=side*(w+Math.max(.009,v+Math.min(v*.41,.25)*Math.sin(x*1.13+side)));
      const z=center(x)+off;
      const red=easeTerrain((x-79.65+spice*5)/4.75) * (1-.66*easeTerrain((x-87.7)/6.95));
      const warm=limit(red-.25*Math.sin(x*1.03+off*4.0));
      loam.set('#817353').lerp(edge.set('#a47755'),warm);
      outer.set('#798557').lerp(edge.set('#8b9071'),easeTerrain((x-87.5)/9.0)*.71);
      const mix=limit(easeTerrain((v-.10+spice)/1.37)+.17*Math.sin(x*.62+v*1.79)*Math.sin(j*.62));
      ground.copy(loam).lerp(outer,mix).multiplyScalar(landGrain(x,z));
      const fade=easeTerrain((x-start)/1.52)*easeTerrain((end-x)/1.65)*(1-easeTerrain((v-1.95)/5.0));
      return [x,surface(x,off),z,ground,fade];
    });
    const count=Math.round((end-start)*10);
    for(let i=0;i<count;i++){
      const q=noise(i,14+side),a=noise(i,3-side);
      const x=mixTerrain(start+.2,end-.21,(i+q)/count),off=side*(width(x)+.22+2.23*a);
      const z=center(x)+off,h=surface(x,off);
      if(x<86.1+(q-.5)*4.3&&noise(i,30)<.74){
        const s=.022+q*.042;
        leaves.push([x,h+.013,z,s*1.45,.010+q*.008,s*.64,i*2.31,['#866441','#a37d4d','#72583e','#aa905d'][i%4]]);
      } else if(noise(i,98)<.67) {
        const s=.024+q*(i%13===0?.142:.067);
        gravel.push([x,h+.014+s*.23,z,s*1.36,s*.49,s,i*1.41,
          ['#9c9e83','#858c7f','#acaa95','#747f71'][i%4]]);
      }
      if(i%9===0&&a>.39){
        const before=plants.length;
        kit.grass(plants,x,z,.105+q*.165,3);
        for(const row of plants.slice(before)) row[1]=surface(row[0],row[2]-center(row[0]))-.015;
      }
    }
  }
  kit.batch(parent,'林外坡肩的碎青石',kit.stone,gravel);
  kit.batch(parent,'出林口的旧落叶',kit.stone,leaves);
  kit.batch(parent,'坡面矮草和石缝草',kit.leaf,plants,{material:kit.foliage});
}
