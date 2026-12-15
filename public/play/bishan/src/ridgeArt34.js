import { VILLAGE_H04 } from './fieldVistaH04.js';
import { terrainLayerEnabled } from './terrainArt.js';

const clamp=(x,min,max)=>Math.min(max,Math.max(min,x));
const lerp=(a,b,t)=>a+(b-a)*t;
const noPick=()=>{};
function randomFrom(seed){
  return ()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
}
function makeMap(T,w,h,name,render){
  const canvas=document.createElement('canvas');canvas.width=w;canvas.height=h;
  render(canvas.getContext('2d'),w,h);
  const tex=new T.CanvasTexture(canvas);
  tex.colorSpace=T.SRGBColorSpace;tex.name=name;tex.anisotropy=4;
  return tex;
}
export function ridgeArtEnabled(){
  return terrainLayerEnabled('ridgeArt');
}
export function ridgePaint(T,mat){
  const tread=makeMap(T,256,128,'HI-晒过的中间路带',(c,w,h)=>{
    const r=randomFrom(301235);
    c.fillStyle='#a48161';c.fillRect(0,0,w,h);
    const mid=c.createLinearGradient(0,0,0,h);
    mid.addColorStop(0,'#9d785a');mid.addColorStop(.17,'#ac8b68');mid.addColorStop(.44,'#baa07e');
    mid.addColorStop(.65,'#b7a080');mid.addColorStop(.86,'#ae8b66');mid.addColorStop(1,'#9e795b');
    c.fillStyle=mid;c.fillRect(0,0,w,h);
    for(let i=0;i<5550;i++){
      const x=r()*w,y=r()*h,a=.31+r()*1.7,b=.24+r()*.76;
      c.fillStyle=i%3?'rgba(102,74,48,.16)':'rgba(225,203,161,.39)';
      c.fillRect(x,y,a,b);if(x+a>w)c.fillRect(x-w,y,a,b);
    }
  });
  tread.wrapS=T.RepeatWrapping;tread.repeat.set(5,1);
  const rock=makeMap(T,128,128,'HI-石坎与扁石',(c,w,h)=>{
    const r=randomFrom(343332);
    c.fillStyle='#acab98';c.fillRect(0,0,w,h);
    for(let i=0;i<1450;i++){
      const x=r()*w,y=r()*h;c.fillStyle=i%3?'rgba(85,93,80,.20)':'rgba(224,218,193,.33)';
      c.fillRect(x,y,.55+r()*3.1,.36+r()*1.65);
    }
    for(let i=0;i<7;i++){
      const y=r()*h;c.strokeStyle=i%2?'rgba(103,113,102,.18)':'rgba(228,222,190,.24)';c.lineWidth=1.3;
      c.beginPath();c.moveTo(0,y);c.bezierCurveTo(49,y-11,96,y+10,128,y+4);c.stroke();
    }
  });
  return {
    dirt:mat('#e5d4ba',{map:tread,emissive:'#605342',emissiveIntensity:.075}),
    grazed:mat('#e6dec0',{map:tread,emissive:'#615641',emissiveIntensity:.085}),
    dampEdge:mat('#966f50'),
    stone:['#bec6b3','#c8c2aa','#b7bbab'].map(c=>mat(c,{map:rock,roughness:.96})),
  };
}

function bladeGeo(T){
  const pos=[];
  for(let i=0;i<5;i++){
    const a=i*2.399+.45, reach=.17+.026*(i%3), h=.12+.026*(i%4),c=Math.cos(a),s=Math.sin(a);
    const baseL=[-.012*s,0,.012*c],baseR=[.012*s,0,-.012*c];
    const midL=[c*reach*.49-.018*s,h,.49*s*reach+.018*c],midR=[c*reach*.49+.018*s,h,.49*s*reach-.018*c];
    const tip=[reach*c,h*.68,reach*s];
    pos.push(...baseL,...baseR,...midL,...baseR,...midR,...midL,...midL,...midR,...tip);
  }
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.computeVertexNormals();return g;
}

export function addRidgeEdgeArt(T,{group,center,y,width,start,end,shoulderTop,mat}){
  const layer=new T.Group();layer.name='HI-surface-fragments';group.add(layer);
  const r=randomFrom(293035);
  const obj=new T.Object3D(),ink=new T.Color();
  const gravel=[],grass=[],leaves=[];
  // 把草、碎石和散叶摆在埂外。出林仍以原来两株树为界。
  for(let i=0;i<230;i++){
    const x=lerp(start+.4,end-.29,r()),sign=r()<.47?-1:1,w=width(x);
    const off=w+.30+((r())**1.55)*1.52, z=center(x)+sign*off;
    const ground=shoulderTop(x,off)-.051;
    if(x<88.95&&i%3){
      leaves.push([x,ground+.018,z,.06+r()*.084,.016,.025+r()*.028,r()*6.28,
        ['#a28a59','#8e7754','#a49869'][i%3]]);
    }else if(i%4===0||x>110.42&&i%2===0){
      gravel.push([x,ground+.018,z,.028+r()*.079,.022+r()*.050,.031+r()*.062,r()*6.28,
        ['#9da491','#9e9a83','#7b8570'][i%3]]);
    }else{
      const s=.75+r()*.42;
      grass.push([x,ground+.026,z,s,s,s,r()*6.28,['#899762','#879061','#9da36a','#75895a'][i%4]]);
    }
  }
  const leafGeo=new T.BufferGeometry();
  leafGeo.setAttribute('position',new T.Float32BufferAttribute([
    -.58,0,0,0,.10,-.48,.57,.025,0,-.58,0,0,.57,.025,0,0,.086,.49,
  ],3));leafGeo.computeVertexNormals();
  for(const [name,rows,geo,material] of [
    ['林口干叶',leaves,leafGeo,mat('#ffffff',{side:T.DoubleSide})],
    ['坡肩细草',grass,bladeGeo(T),mat('#ffffff',{side:T.DoubleSide})],
    ['青灰碎石',gravel,new T.IcosahedronGeometry(1,0),mat('#ffffff',{flatShading:true})],
  ]){
    const mesh=new T.InstancedMesh(geo,material,rows.length);mesh.name=name;mesh.raycast=noPick;
    rows.forEach(([x,Y,z,X,Ys,Z,tone,c],i)=>{
      obj.position.set(x,Y,z);obj.scale.set(X,Ys,Z);obj.rotation.y=tone;obj.updateMatrix();
      mesh.setMatrixAt(i,obj.matrix);mesh.setColorAt(i,ink.set(c));
    });
    mesh.computeBoundingSphere();layer.add(mesh);
  }
  return layer;
}

export function dressLookoutNeighbours(T,group,placed,mat,{wall,tile,base},piece){
  // 复用 H04 的五种低屋比例和端墙组合，锚点仍取 15 样板。
  // 11 的贴景基底和挡远田的薄幕不能移到望田坡。
  const lip=mat('#58665f'),landmark=mat('#767b68');
  for(const [i, [x,z,w,eave,d]] of placed.entries()){
    const model=VILLAGE_H04[i],root=new T.Group();
    root.name='坡脚低屋-'+model.id;
    root.position.set(x,-.19,z);
    root.rotation.y=-2.67+(i%3)*.16;
    group.add(root);
    piece(root.name+'-基脚',root,base,w+.085,.18,d+.065,0,.07,0);
    const white=wall.clone();white.color.set(model.wall);
    piece(root.name+'-白墙',root,white,w,eave,d,0,eave/2,0);
    const rise=.21*d;
    const x0=-w/2+(model.steps?.14:-.16), x1=w/2+.18, span=x1-x0;
    for(const sign of [-1,1]){
      const roof=piece(root.name+'-灰瓦',root,tile,span,.078,Math.hypot(d*.54,rise),
        (x0+x1)/2,eave+rise*.51,sign*d*.25);
      roof.rotation.x=sign*Math.atan2(rise,d*.54);
    }
    piece(root.name+'-瓦脊',root,lip,span+.073,.084,.109,(x0+x1)/2,eave+rise+.029,0);
    if(model.steps){
      const edge=(model.steps===5?[-1,-.63,-.28,.28,.63,1]:[-1,-.34,.34,1]).map(v=>v*(d*.52));
      for(let j=1;j<edge.length;j++){
        const a=edge[j-1],b=edge[j],z=(a+b)/2,top=eave+rise*(1-Math.abs(clamp(0,a,b))/(d*.54))+.17;
        piece('阶墙',root,white,.199,top-eave+.04,b-a+.018,-w/2+.009,(top+eave)/2-.02,z);
        piece('短压瓦',root,lip,.27,.077,b-a+.047,-w/2+.009,top+.02,z);
      }
      piece('暗侧窗',root,landmark,.024,.325,.39,-w/2-.012,eave*.66,d*.14);
    }
    piece('小木窗',root,landmark,.40,.31,.022,w*.23,eave*.66,d*.50+.01);
  }
}
