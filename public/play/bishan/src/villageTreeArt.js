import { terrainLayerEnabled } from './terrainArt.js';

// 本地树件。树根锚点由场景传入，树网格不参加通行与点选。
const TAU=Math.PI*2;
const saturate=x=>Math.max(0,Math.min(x,1));
const mix=(a,b,t)=>a+(b-a)*t;
const noPick=()=>{};
const cache=new WeakMap();
export const TREE_FORMS=Object.freeze({
  camphor:Object.freeze({id:'樟树',branches:6,spread:1.12,crownBase:.45,leaf:.95,lean:.12}),
  field:Object.freeze({id:'田边树',branches:5,spread:.91,crownBase:.48,leaf:.83,lean:.19}),
  grove:Object.freeze({id:'林缘阔叶',branches:5,spread:.83,crownBase:.53,leaf:.89,lean:.14}),
  bank:Object.freeze({id:'溪岸树',branches:5,spread:1.02,crownBase:.48,leaf:.86,lean:.18}),
});
export const treeArtEnabled=()=>terrainLayerEnabled('treeArt');

function seedFrom(value){
  let u=value>>>0;
  return ()=>((u=(Math.imul(u,1664525)+1013904223)>>>0)/4294967296);
}
function webmap(T,name,w,h,paint){
  const c=document.createElement('canvas');c.width=w;c.height=h;
  paint(c.getContext('2d'),w,h);
  const t=new T.CanvasTexture(c);t.name=name;t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;
  return t;
}
function bark(T){
  const t=webmap(T,'乡树-斑驳的树皮',128,256,(g,w,h)=>{
    const r=seedFrom(874109);
    g.fillStyle='#ada091';g.fillRect(0,0,w,h);
    for(let i=0;i<44;i++){
      const x=r()*w, p=r()*TAU, span=1.32+r()*4.6, phase=r()*TAU;
      g.strokeStyle=i%5===0?'rgba(91,80,65,.51)':i%3?'rgba(131,118,97,.44)':'rgba(226,214,183,.48)';
      g.lineWidth=.7+r()*3.5;
      for(const offset of [-w,0,w]){
        g.beginPath();
        for(let y=0;y<=h;y+=6){
          const u=x+offset+span*Math.sin(p+y*TAU/h)+1.09*Math.sin(phase+y*4*TAU/h);
          if(!y)g.moveTo(u,y);else g.lineTo(u,y);
        }
        g.stroke();
      }
    }
    for(let i=0;i<980;i++){
      const x=r()*w,y=r()*h,k=.8+r()*2.53;
      g.fillStyle=i%6===0?'rgba(90,115,73,.36)':i%2?'rgba(202,191,162,.24)':'rgba(111,99,83,.23)';
      g.fillRect(x,y,k,k*.86);
    }
  });
  t.wrapS=t.wrapT=T.RepeatWrapping;
  return t;
}
function leafAtlas(T){
  return webmap(T,'乡树-四种叶簇',512,512,(g)=>{
    const pale=['#778f50','#7d9657','#8da266','#8b9b57','#96aa6e','#829254'];
    const deep=['#4c6945','#586f40','#607a46','#657e48','#66804b','#516b41'];
    for(let tile=0;tile<4;tile++){
      const ox=tile%2*256,oy=(tile>>1)*256,r=seedFrom(68749+tile*483);
      g.save();
      g.beginPath();g.rect(ox+3,oy+3,250,250);g.clip();
      const hubs=[];
      for(let j=0;j<8;j++){
        const a=tile*.37+j*2.399, radius=.28+(j%3)*.12+r()*.33;
        hubs.push([Math.cos(a)*84*radius,Math.sin(a)*89*radius,18+r()*24]);
      }
      for(const [i,[hx,hy,span]] of hubs.entries()){
        for(let j=0;j<32;j++){
          const a=r()*TAU,d=Math.sqrt(r()), x=128+hx+Math.cos(a)*span*d,
            y=128+hy+Math.sin(a)*span*d*.77, theta=a*.63+d*3.37+i+tile*.78;
          const size=6.3+r()*7.7+(j%5===0?3.3:0), wide=size*(.30+r()*.29);
          const thin=tile===3?.78:1;
          const lee=j%3===0||i<2, tint=(j+i*3)%pale.length;
          g.save();g.translate(ox+x,oy+y);g.rotate(theta);
          g.fillStyle=lee?deep[tint]:pale[tint];
          g.beginPath();g.moveTo(-size*.62,.2);
          g.bezierCurveTo(-size*.34,-wide*.81,size*.24,-wide*.75,size*.69,-.4);
          g.bezierCurveTo(size*.28,wide*thin,-size*.30,wide*.64,-size*.62,.2);
          g.fill();
          if(j%2===0){
            g.lineWidth=.58;g.strokeStyle=lee?'rgba(175,178,119,.31)':'rgba(210,211,147,.48)';
            g.beginPath();g.moveTo(-size*.51,.37);g.quadraticCurveTo(.4,.29,size*.58,-.25);g.stroke();
          }
          g.restore();
        }
      }
      g.restore();
    }
  });
}
function materials(T){
  let out=cache.get(T);
  if(!out){
    const atlas=leafAtlas(T);
    const leaves=new T.MeshStandardMaterial({
      map:atlas,vertexColors:true,side:T.DoubleSide,roughness:.94,alphaTest:.37,
    });
    // 叶片翻到背面时，继续用树冠朝上的受光方向。
    leaves.onBeforeCompile=shader=>{
      shader.fragmentShader=shader.fragmentShader.replace('#include <normal_fragment_begin>',
        '#include <normal_fragment_begin>\nnormal = normalize(vNormal);\nnonPerturbedNormal = normal;');
    };
    out={
      branches:new T.MeshStandardMaterial({map:bark(T),vertexColors:true,roughness:.95}),
      leaves,
      leafDepth:new T.MeshDepthMaterial({map:atlas,alphaTest:leaves.alphaTest,side:T.DoubleSide,depthPacking:T.RGBADepthPacking}),
    };
    cache.set(T,out);
  }
  return out;
}
function buffer(T,key,data,normal){
  const g=new T.BufferGeometry();
  g.setAttribute('position',new T.Float32BufferAttribute(data.p,3));
  g.setAttribute('uv',new T.Float32BufferAttribute(data.uv,2));
  g.setAttribute('color',new T.Float32BufferAttribute(data.c,3));
  if(normal)g.setAttribute('normal',new T.Float32BufferAttribute(normal,3));
  else g.setIndex(data.idx),g.computeVertexNormals();
  g.computeBoundingSphere();
  g.name=key;
  return g;
}
function geometryStats(g){
  return (g.index?.count??g.attributes.position.count)/3;
}
function dominantAngle(site,r){
  return Number.isFinite(site.turn)?site.turn:r()*TAU;
}

// site: {x,y,z,h,form, detail, crown, clearanceSide, seed}; h 为目标树高（米）。
// 左右控冠只压最外侧叶簇，树干及根脚仍在给定点。
export function makeVillageTreeLayer(T,sites,{name='BISHAN-自然树木',shadow=false,cutLeaf}={}){
  const group=new T.Group();group.name=name;
  const b={p:[],uv:[],c:[],idx:[]},f={p:[],uv:[],c:[]},normal=[];
  const baseUp=new T.Vector3(0,1,0),other=new T.Vector3(1,0,0),color=new T.Color();
  const P=(x,y,z)=>new T.Vector3(x,y,z);
  function tube(points,radii,c,n){
    const first=b.p.length/3,c0=new T.Color(c);
    let acc=0;
    for(let j=0;j<points.length;j++){
      const at=points[j];
      if(j)acc+=at.distanceTo(points[j-1]);
      const dir=points[Math.min(points.length-1,j+1)].clone().sub(points[Math.max(0,j-1)]).normalize();
      const s=(Math.abs(dir.dot(baseUp))>.88?other:baseUp).clone().cross(dir).normalize();
      const r=dir.clone().cross(s).normalize();
      for(let i=0;i<=n;i++){
        const a=i/n*TAU,v=radii[j]*(1+.09*Math.sin(a*5+j*.72));
        const q=at.clone().addScaledVector(s,Math.cos(a)*v).addScaledVector(r,Math.sin(a)*v);
        b.p.push(q.x,q.y,q.z);b.uv.push(i/n,acc*1.43);
        color.copy(c0).multiplyScalar((1-.11*Math.cos(a+1.04))*(.90+.1*saturate(acc)));
        b.c.push(color.r,color.g,color.b);
        if(i&&j){const u=first+j*(n+1)+i,k=u-n-2;b.idx.push(k,k+1,u-1,k+1,u,u-1);}
      }
    }
  }
  function leaf(center,outward,angle,size,slope,tile,tint,upright,shade){
    if(cutLeaf?.(center,size))return;
    const u=P(Math.cos(angle),0,Math.sin(angle)),w=P(-Math.sin(angle),0,Math.cos(angle));
    const v=w.multiplyScalar(1-upright).addScaledVector(baseUp,upright).normalize();
    const bend=u.clone().cross(v).normalize();
    const verts=[
      center.clone().addScaledVector(u,-size).addScaledVector(v,-size*slope),
      center.clone().addScaledVector(u,size*.96).addScaledVector(v,-size*slope*.89),
      center.clone().addScaledVector(u,size*.91).addScaledVector(v,size*slope),
      center.clone().addScaledVector(u,-size*.88).addScaledVector(v,size*slope*.95),
      center.clone().addScaledVector(bend,size*.16),
    ];
    const points=[[0,0],[1,0],[1,1],[0,1],[.512,.489]];
    const col=new T.Color(tint);
    // 叶簇朝枝尖抬一点，四折片的法线保持接近，弱化纸片感。
    const high=outward.clone().multiplyScalar(.49).addScaledVector(baseUp,.72).normalize();
    const hints=[.86,.93,1.06,1.02,.97];
    for(let i=0;i<4;i++)for(const j of [i,4,(i+1)%4]){
      const p=verts[j],[a,b]=points[j];
      f.p.push(p.x,p.y,p.z);
      f.uv.push((tile%2+mix(.014,.986,a))*.5,(1-(tile>>1)+mix(.014,.986,b))*.5);
      color.copy(col).multiplyScalar(hints[j]*shade);
      f.c.push(color.r,color.g,color.b);
      normal.push(high.x,high.y,high.z);
    }
  }
  for(const [i,site] of sites.entries()){
    const detail=site.detail??'near',far=detail==='far',mid=detail==='mid',form=TREE_FORMS[site.form]||TREE_FORMS.grove;
    const h=site.h, s=site.crown??h*.39, base=P(site.x,site.y,site.z);
    const crownShade=y=>mix(.77,1.03,saturate(((y-site.y)/h-.42)/.57));
    const r=seedFrom(site.seed??(Math.round(site.x*883+site.z*389+h*517)^81278));
    const angle=dominantAngle(site,r),spread=.84+r()*.26, radius=(site.trunkRadius??Math.max(.035,h*.040))*(.91+r()*.16);
    const top=base.clone().add(P(Math.cos(angle)*h*form.lean*.63,h*.93,Math.sin(angle)*h*form.lean*.54));
    const p1=base.clone().add(P(Math.cos(angle+.8)*h*.028,h*.26,Math.sin(angle+.8)*h*.028));
    const p2=base.clone().addScaledVector(top.clone().sub(base),.58).add(P(-h*.052,.02,h*.033));
    const p3=base.clone().lerp(top,.76).add(P(.025,h*.008,-h*.026));
    const baseV=base.clone().add(P(0,-.014,0));
    const barkColor=form===TREE_FORMS.camphor?'#ad997f':'#ac987d';
    tube([baseV,p1,p2,p3,top],[radius*1.43,radius,radius*.72,radius*.47,radius*.08],barkColor,far?5:mid?6:8);
    if(!far&&!mid){
      for(let k=0;k<4;k++){
        const a=angle+k*1.57+r()*.36;
        const p=base.clone().add(P(Math.cos(a)*radius*(1.68+r()*.66),-.020,Math.sin(a)*radius*(1.47+r()*.67)));
        tube([p,p.clone().lerp(base,.56).add(P(0,radius*.22,0)),base.clone().add(P(0,radius*.89,0))],
          [radius*.08,radius*.47,radius*.54],'#9e9279',5);
      }
    }
    const leafTints=['#eef0d2','#ffffff','#dbe6c2','#c1d2aa','#f2edc5'];
    const centerY=site.lowerCrown??form.crownBase;
    const nB=far?4:form.branches;
    for(let j=0;j<nB;j++){
      const a=angle+j*2.399+r()*.57;
      const cross=Math.sin(a);
      const inward=site.clearanceSide&&(Math.sign(cross)===Math.sign(site.clearanceSide));
      const outward=P(Math.cos(a),.05,Math.sin(a));
      const l=(.61+r()*.37)*s*spread*form.spread*(inward?.65:1);
      const level=centerY+(j/nB)*.265+(r()-.5)*.079;
      const from=base.clone().lerp(top,level).add(P(0,.019,0));
      const target=base.clone().add(P(outward.x*l,(level+.23+(r()-.5)*.20)*h,outward.z*l));
      const reach=from.clone().lerp(target,.51).add(P(-outward.z*.099,-h*.025,outward.x*.099));
      tube([from,reach,target],[radius*(.47-level*.33),radius*.18,radius*.045],'#b09f86',far?4:5);
      const cut=far?2:mid?3:4;
      for(let k=0;k<cut;k++){
        const b0=a+(k-1.45)*.57+(r()-.5)*.55, side=P(Math.cos(b0),.27+r()*.48,Math.sin(b0));
        if(inward)side.z*=.67;
        const take=.47+(k%3)*.17;
        const start=reach.clone().lerp(target,take);
        const end=start.clone().addScaledVector(side,l*(.37+r()*.23));
        if(!far)tube([start,start.clone().lerp(end,.51).add(P(0,.019,0)),end],
          [radius*.135,radius*.077,radius*.028],'#c5ae88',4);
        const count=far?2:mid?3:4;
        for(let q=0;q<count;q++){
          const jitter=P((r()-.5)*s*.37,(r()-.5)*s*.32,(r()-.5)*s*.41);
          if(inward)jitter.z*=.70;
          const p=end.clone().add(jitter).addScaledVector(side,s*(.11+.093*q));
          const size=s*form.leaf*(.65+r()*.44)*(inward?.85:1);
          const hu=(site.tint??leafTints[(j+k+i)%leafTints.length]);
          leaf(p,outward,b0+(q%2===0?-.78:1.19)+r()*.54,size,.71+r()*.27,
            (j+k+q+i)%4,hu,.35+r()*.46,crownShade(p.y));
        }
      }
    }
    const highC=far?5:mid?9:15;
    for(let j=0;j<highC;j++){
      const a=angle+j*2.399+r()*.32,d=.14+r()*.47,out=P(Math.cos(a),.14,Math.sin(a));
      const p=top.clone().addScaledVector(out,s*d).add(P(0,(r()-.64)*h*.17,0));
      leaf(p,out,a+r()*1.1,s*(.51+r()*.38),.70+r()*.26,(i+j)%4,site.tint??leafTints[(i+j)%5],
        .29+r()*.47,crownShade(p.y));
    }
  }
  const m=materials(T),stemGeo=buffer(T,'乡树-枝干',b),leafGeo=buffer(T,'乡树-叶簇',f,normal);
  const stems=new T.Mesh(stemGeo,m.branches),leaves=new T.Mesh(leafGeo,m.leaves);
  stems.name='不齐次弯枝与树皮';leaves.name='分层枝头叶簇';
  stems.raycast=leaves.raycast=noPick;
  stems.castShadow=leaves.castShadow=!!shadow;
  stems.receiveShadow=true;
  if(shadow)leaves.customDepthMaterial=m.leafDepth;
  group.add(stems,leaves);
  group.userData.treeArt={
    roots:sites.map(({x,y,z,form,detail})=>({x,y,z,form:form??'grove',detail:detail??'near'})),
    meshes:2,triangles:geometryStats(stemGeo)+geometryStats(leafGeo),
  };
  return group;
}
