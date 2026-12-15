import { easeTerrain, landStrip, noise } from './terrainArt.js';

const marks = {
  arch:[3.30,.26,-.77],
  footbridge:[51.90,.26,-6.10],
};

export function makeLookoutLandmarks(T, kit, {market, marketLink, eye, archBottom, routeY, footbridge}) {
  const group = new T.Group();
  group.name = '望田坡辨村的地标';
  // 近景晒场和远景使用同一株樟树。折景沿原晒场支路转接。
  const tree = new T.Group();
  tree.name = '樟树晒场';
  const marketEnd = marketLink.stations.at(-1);
  tree.position.set(marketEnd.x+marketLink.exit.z,-.132,marketEnd.z-marketLink.exit.x);
  tree.rotation.y = -Math.PI / 2;
  for (const name of ['树木-晒场老樟树','camphor-trunk-and-roots','camphor-crown']) {
    const source = market.getObjectByName(name);
    if (!source) continue;
    const copy = source.clone();
    copy.traverse(obj=>{obj.castShadow=false;});
    tree.add(copy);
  }
  group.add(tree);
  const square = kit.painter(tree,'樟树下晒干的石地');
  square.patch(3.9,2.95,2.74,2.48,'#aaa384',.93,.019,.23);
  square.patch(3.9,2.95,1.92,1.86,'#b2a689',.62,.022,.23);
  square.finish();
  const camphor = tree.localToWorld(new T.Vector3(3.9,2.56,3.09)).toArray();
  const archColor = new T.Color();
  const paleStone = new T.MeshStandardMaterial({vertexColors:true,roughness:.95,side:T.DoubleSide});
  // 拱券贴原桥腹外缘，桥心下方还是原来的水。
  for (const side of [-1,1]) {
    landStrip(T,group,'石拱桥贴原桥腹的拱券',paleStone,62,3,(_i,j,t)=>{
      const x=.64+t*5.32, bottom=Math.min(routeY(x)-.067,archBottom(x));
      const y=bottom+(j===0?.008:j===1?.079:.146);
      return [x,Math.min(routeY(x)-.018,y),side*(j===1?.804:.785),
        archColor.set(['#a09e8d','#d3cdbb','#b7b9a9'][j]).multiplyScalar(.93+.15*noise(Math.floor(x*6),side))];
    });
  }
  // 便桥保留原石板与两段低护边。浅溪反光把平板的底边托出来。
  const slab = new T.Mesh(new T.BoxGeometry(footbridge.span,.082,footbridge.width),
    new T.MeshStandardMaterial({color:'#b9bbae',roughness:.93}));
  slab.name = '林脚便桥原桥板边';
  slab.position.set(footbridge.mid,footbridge.y-.049,footbridge.z);
  group.add(slab);
  const anchors = {...marks,camphor};
  function inSight(x,z,base,height) {
    // 仅削开为望田机位另铺的树群，让真实路线的树留在原脚点。
    return Object.entries(anchors).some(([key,point])=>{
      const f=(eye[0]-x)/(eye[0]-point[0]);
      if (f<.1 || f>1.035) return false;
      const sightZ=eye[2]+f*(point[2]-eye[2]);
      const sightY=eye[1]+f*(point[1]-eye[1]);
      const clearance=key==='camphor'?2.8:key==='arch'?1.63:1.86;
      return Math.abs(sightZ-z)<clearance+height*.51 && base+height*1.42>sightY-.59;
    });
  }
  function footbridgeSight(leaf,spread) {
    // 两个桥头之间留一条窄视线。只筛过线的叶簇，树根和枝干照旧。
    const d=(eye[0]-leaf.x)/(eye[0]-footbridge.mid);
    if(d<.18 || d>1.10)return false;
    const z=eye[2]+d*(footbridge.z-eye[2]);
    const y=eye[1]+d*(footbridge.y-.055-eye[1]);
    return Math.abs(z-leaf.z)<.88+spread*.82 && Math.abs(y-leaf.y)<.37+spread*.59;
  }
  return {group, anchors, inSight, footbridgeSight};
}

export function valleyCreekCut(x,z) {
  const across=easeTerrain((x-49.22)/.93)*easeTerrain((54.34-x)/.67);
  const along=easeTerrain((z+16)/3.7)*easeTerrain((11.25-z)/4.2);
  return .29*across*along;
}
