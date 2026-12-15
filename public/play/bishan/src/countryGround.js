const palettes = {
  dry: { light:'#beaa83', dark:'#8d795c', fleck:'#ded1ab' },
  wet: { light:'#a29a76', dark:'#69664e', fleck:'#c6bba0' },
};
const cache=new WeakMap();
export function countrySeed(seed) {
  return ()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
}
function makeTile(T,name,seed) {
  const size=512, canvas=document.createElement('canvas');
  canvas.width=canvas.height=size;
  const g=canvas.getContext('2d'), p=palettes[name], rand=countrySeed(seed);
  const light=new T.Color(p.light),dark=new T.Color(p.dark),color=new T.Color(), base=g.createImageData(size,size);
  const tau=Math.PI*2;
  const coordinates = Float64Array.from({length:size}, (_, i) => i/size*tau);
  const waves = Array.from({length:12}, (_, i) => {
    const frequencyX = 1+Math.floor(rand()*17), frequencyY = 1+Math.floor(rand()*17);
    const phaseX = rand()*tau, phaseY = rand()*tau;
    return {
      x: coordinates.map(value => Math.sin(value*frequencyX+phaseX)),
      y: coordinates.map(value => Math.cos(value*frequencyY+phaseY)),
      strength: i<5 ? .034 : .022,
    };
  });
  for(let y=0;y<size;y++)for(let x=0;x<size;x++){
    const u=coordinates[x],v=coordinates[y];
    const wash=Math.sin(2*u+v+.6*Math.cos(3*v))*.19+Math.sin(3*u-5*v+Math.sin(v))*.10;
    let crumb=0;
    for(const wave of waves)crumb+=wave.x[x]*wave.y[y]*wave.strength;
    color.copy(dark).lerp(light,T.MathUtils.clamp(.55+wash+crumb+(rand()-.5)*.21,0,1)).convertLinearToSRGB();
    const i=(y*size+x)*4;
    base.data[i] = color.r*255;
    base.data[i+1] = color.g*255;
    base.data[i+2] = color.b*255;
    base.data[i+3] = 255;
  }
  g.putImageData(base,0,0);
  for(let i=0;i<4800;i++){
    const x=rand()*size,y=rand()*size,c=rand(),r=.27+rand()*1.95;
    g.fillStyle=c>.55?p.fleck:p.dark;
    g.globalAlpha=.065+rand()*.23;
    g.beginPath();g.ellipse(x,y,r,r*(.34+rand()*.66),rand()*Math.PI,0,tau);g.fill();
  }
  for(let i=0;i<240;i++){
    const x=rand()*size,y=rand()*size,r=1+rand()*2.5;
    g.globalAlpha=.2+rand()*.29;g.fillStyle=i%4?p.dark:p.fleck;
    g.beginPath();g.moveTo(x-r,y);g.lineTo(x-.2*r,y-.62*r);g.lineTo(x+r,y-.35*r);
    g.lineTo(x+.6*r,y+.6*r);g.lineTo(x-.65*r,y+.38*r);g.closePath();g.fill();
  }
  const t=new T.CanvasTexture(canvas);
  t.name='碧山:'+name;t.colorSpace=T.SRGBColorSpace;t.wrapS=t.wrapT=T.RepeatWrapping;t.anisotropy=4;
  return t;
}
export function countryGround(T){
  if(cache.has(T))return cache.get(T);
  let dry, wet;
  const fetchTexture=(file,fallback,onReady)=>{
    new T.TextureLoader().load(new URL('../assets/runtime/paddy-finish/'+file,import.meta.url).href,texture=>{
      texture.colorSpace=T.SRGBColorSpace;texture.wrapS=texture.wrapT=T.RepeatWrapping;texture.anisotropy=4;
      onReady(texture);
    },undefined,()=>onReady(fallback));
  };
  const off={
    water:{file:'S0_P02_shallow_silt.webp',texture:null,list:new Set()},
    loam:{file:'S0_P04_paddy_ground.webp',texture:null,list:new Set()},
    bank:{file:'S0_P03_dike_shoulder.webp',texture:null,list:new Set()},
  };
  function surface(kind,{color='#fff',vertexColors=false,feather=false,depthWrite=true,side=T.DoubleSide}={}){
    const slot=off[kind];
    const fallback = kind === 'water' || kind === 'bank'
      ? (wet ??= makeTile(T,'wet',3892)) : (dry ??= makeTile(T,'dry',29149));
    const material=new T.MeshStandardMaterial({
      color,map:slot?.texture??fallback,vertexColors,side,depthWrite,
      transparent:feather,alphaTest:feather?.035:0,roughness:kind==='water'?.79:1,
    });
    if (slot && !slot.texture) {
      const first = slot.list.size === 0;
      slot.list.add(material);
      if (first) fetchTexture(slot.file, fallback, texture => {
        slot.texture=texture;
        for (const m of slot.list) { m.map=texture; m.needsUpdate=true; }
        slot.list.clear();
      });
    }
    material.name='碧山乡土/'+kind;
    material.customProgramCacheKey=()=> 'bishan-country-world-' + kind;
    material.onBeforeCompile=shader=>{
      const vary='varying vec3 vCountryWorld;\n';
      shader.vertexShader=vary+shader.vertexShader.replace('#include <project_vertex>',
        'vCountryWorld = (modelMatrix * vec4(transformed, 1.0)).xyz;\n#include <project_vertex>');
      const tuning=kind==='water'? `
        vec2 p=vCountryWorld.xz;
        float shallows=.54+.17*sin(p.x*1.63+p.y*.91)+.12*cos(p.y*1.22+p.x*.43);
        float eye=1.-clamp(normalize(cameraPosition-vCountryWorld).y,0.,1.);
        float width=cos(p.y*17.+p.x*.43+1.8*sin(p.x*2.4));
        float patches=smoothstep(.23,.89,.65+.21*sin(p.x*4.2+p.y*.65)+.22*cos(p.x*1.69-p.y*2.4));
        diffuseColor.rgb *= mix(vec3(.84,.79,.65),vec3(1.02,1.02,.99),shallows);
        diffuseColor.rgb += vec3(.034,.056,.054)*eye*patches*smoothstep(.86,1.,width);
      ` : kind==='road'? `
        vec2 p=vCountryWorld.xz;
        float wash=.6*sin(p.x*.66+p.y*.78)+.4*cos(p.x*1.24-p.y*.51);
        diffuseColor.rgb *= 1.+.09*wash;
      ` : `
        vec2 p=vCountryWorld.xz;
        float patchTone=.52+.21*sin(p.x*1.76+p.y*.78)+.20*cos(p.y*1.44-p.x*.63);
        diffuseColor.rgb *= mix(.84,1.12,patchTone);
      `;
      shader.fragmentShader=vary+shader.fragmentShader.replace('#include <map_fragment>',`
        diffuseColor *= texture2D(map,vCountryWorld.xz * ${kind==='road'?'.42':kind==='water'?'.34':'.56'});
        ${tuning}
      `);
    };
    return material;
  }
  const kit={surface};
  cache.set(T,kit);return kit;
}
