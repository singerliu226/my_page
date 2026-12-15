// 院角鸡舍。屋内原草窝仍在原点；喂食、产蛋与孵化继续由原规则维护。
const baseSpec = Object.freeze({
  id:'rural-coop-east-v2',
  bounds:{x0:-.77,x1:.77,z0:-.62,z1:.52},
  roofBounds:{x0:-.91,x1:.91,z0:-.76,z1:.65},
  door:{x0:-.61,x1:.26,z:-.55,height:.64},
  solids:Object.freeze([
    {x0:-.78,x1:-.68,z0:-.57,z1:-.27},
    {x0:-.78,x1:-.68,z0:.18,z1:.53},
    {x0:.68,x1:.78,z0:-.57,z1:.53},
    {x0:-.78,x1:.78,z0:.43,z1:.54},
    {x0:.27,x1:.78,z0:-.61,z1:-.49},
  ]),
});
export const COOP_SCALE=.88;
const scaledRect=r=>Object.fromEntries(Object.entries(r).map(([k,v])=>[k,v*COOP_SCALE]));
export const COOP_SPEC=Object.freeze({...baseSpec,bounds:scaledRect(baseSpec.bounds),roofBounds:scaledRect(baseSpec.roofBounds),
  door:Object.fromEntries(Object.entries(baseSpec.door).map(([k,v])=>[k,v*COOP_SCALE])),
  solids:Object.freeze(baseSpec.solids.map(scaledRect))});

export function makeRuralCoop(T) {
  const root=new T.Group();root.name='rural-brick-timber-coop';
  const materials={};
  const mat=(id,color)=>materials[id]??=(new T.MeshStandardMaterial({color,roughness:.92}));
  const oak=mat('oak','#8c7050'), edge=mat('edge','#6d5940'), pale=mat('pale','#baa17a');
  const brick=mat('brick','#88735e'), grey=mat('grey','#b1a38c'), inner=mat('inner','#796c55');
  const earth=mat('earth','#a58a5d'), straw=mat('straw','#ceb16f'), dark=mat('dark','#453f32');
  const piece=(name,geo,m,x,y,z)=>{
    const o=new T.Mesh(geo,m);o.name=name;o.position.set(x,y,z);o.castShadow=o.receiveShadow=true;
    root.add(o);return o;
  };
  const box=(name,w,h,d,x,y,z,m=oak)=>piece(name,new T.BoxGeometry(w,h,d),m,x,y,z);
  // 低砖脚与干燥的夯土地面，不垫高鸡的原行动平面。
  box('dry-earth-floor',1.36,.016,.91,0,.015,-.015,earth);
  for(const side of [-1,1]){
    const segments=side<0?[[-.56,-.27],[.18,.52]]:[[-.56,.52]];
    for(const [a,b]of segments){
      box('side-brick-plinth',.13,.17,b-a,side*.72,.085,(a+b)/2,brick);
      box('side-low-plaster',.071,.37,b-a,side*.727,.35,(a+b)/2,grey);
      for(let z=a+.10;z<b;z+=.21)box('side-mortar-joint',.134,.010,.013,side*.72,.077,z,grey);
    }
    for(let k=0;k<8;k++){
      const z=-.45+k*.126;
      const overOpening=side<0&&z>-.27&&z<.18;
      box('weathered-side-board',.050,overOpening ? .24 : .36,.117,side*.728,overOpening ? .75 : .69,z,k%3?oak:pale);
      box('vertical-grain',.002,overOpening ? .12 : .20,.006,side*.756,overOpening ? .75 : .67,z+.016,edge);
    }
    box('side-top-beam',.084,.070,1.10,side*.72,.916,-.012,edge);
    for(const[a,b]of segments)box('side-bottom-batten',.089,.040,b-a,side*.72,.51,(a+b)/2,edge);
    if(side<0){
      box('west-chicken-hole-lintel',.085,.053,.50,-.727,.60,-.045,edge);
      for(const z of[-.274,.182])box('west-hole-jamb',.081,.57,.04,-.724,.315,z,edge);
    }
  }
  box('back-brick-course',1.48,.17,.12,0,.085,.484,brick);
  box('back-plaster',1.44,.52,.065,0,.43,.485,grey);
  // 后墙上沿留通气缝，竖木条使棚内不会成为密闭箱。
  for(let k=0;k<12;k++)box('rear-vent-slat',.072,.21,.043,-.66+k*.12,.806,.485,k%3?oak:pale);
  box('rear-top-beam',1.58,.072,.087,0,.965,.49,edge);
  for(const x of [-.71,.71])for(const z of [-.525,.48])box('corner-post',.082,.86,.082,x,.49,z,edge);
  // 鸡进出的矩形矮门；旁边是一扇带横木的细板清扫门。
  box('front-threshold-right',.46,.17,.12,.51,.085,-.553,brick);
  box('front-left-door-jamb',.065,.65,.077,-.644,.40,-.55,edge);
  box('front-right-door-jamb',.067,.65,.077,.294,.40,-.55,edge);
  box('pop-hole-lintel',1.01,.075,.084,-.176,.71,-.55,edge);
  for(let k=0;k<4;k++)box('service-door-board',.095,.61,.047,.367+k*.101,.438,-.557,k%2?oak:pale);
  for(const y of [.241,.626])box('service-door-batten',.42,.051,.034,.52,y,-.590,edge);
  box('service-door-latch',.087,.024,.029,.397,.474,-.61,dark);
  const peg=piece('wood-latch-pin',new T.CylinderGeometry(.012,.012,.071,8),pale,.397,.475,-.629);
  peg.rotation.x=Math.PI/2;
  // 门上方是疏木栅，不画成狗屋的山形脸。
  for(let k=0;k<11;k++)box('front-vent-slat',.045,.10,.035,-.62+k*.123,.816,-.556,pale);
  box('front-vent-rail',1.48,.034,.047,0,.888,-.556,edge);
  // 产蛋窝在屋檐里。前沿低、稻草散开，保留原鸡蛋落点与可视空间。
  const bedding=piece('laying-recess',new T.CylinderGeometry(.272,.244,.027,20),inner,0,.071,0);
  const fill=piece('straw-bedding',new T.CylinderGeometry(.255,.233,.022,22),straw,0,.094,0);
  bedding.castShadow=false;fill.castShadow=false;
  for(let i=0;i<27;i++){
    const angle=i*2.399963, radius=.11+(i%5)*.027;
    const stalk=box('individual-straw',.11+(i%3)*.019,.004,.007,Math.cos(angle)*radius,.108+(i%2)*.003,Math.sin(angle)*radius,i%4?straw:pale);
    stalk.rotation.y=angle+.72;
    stalk.castShadow=false;
  }
  // 栖木靠后壁；这里只是鸡舍家什，不假称母鸡已会跳到栖木上。
  const perch=piece('night-perch',new T.CylinderGeometry(.024,.026,1.16,10),oak,0,.35,.285);
  perch.rotation.z=Math.PI/2;
  for(const x of [-.55,.55])box('perch-support',.042,.33,.045,x,.181,.284,edge);
  // 单坡灰瓦棚顶，前低后高，有出檐、搭接瓦、侧封边和压瓦木条。
  const slope=.126, length=1.428;
  const roof=new T.Group();roof.name='sloping-tile-roof';root.add(roof);
  roof.position.set(0,.996,-.052);roof.rotation.x=-slope;
  const panel=new T.Mesh(new T.BoxGeometry(1.78,.035,length),dark);panel.position.y=-.018;panel.castShadow=panel.receiveShadow=true;roof.add(panel);
  const tones=['#626968','#727975','#666e6b','#7d8176','#686d64'];
  const tileGeo=new T.CylinderGeometry(.060,.060,.348,8,1,true,-Math.PI/2,Math.PI);
  tileGeo.rotateX(-Math.PI/2);
  const roofTiles=new T.InstancedMesh(tileGeo,new T.MeshStandardMaterial({color:'#ffffff',side:T.DoubleSide,roughness:.94}),60);
  const mx=new T.Matrix4(),v=new T.Vector3(),q=new T.Quaternion(),sc=new T.Vector3(1,1,1),color=new T.Color();
  for(let row=0;row<4;row++)for(let col=0;col<15;col++){
    const i=row*15+col;
    v.set((col-7)*.118, .020+row*.004, -.53+row*.305);mx.compose(v,q,sc);
    roofTiles.setMatrixAt(i,mx);roofTiles.setColorAt(i,color.set(tones[(col*3+row)%tones.length]));
  }
  roofTiles.castShadow=roofTiles.receiveShadow=true;roof.add(roofTiles);roofTiles.name='individual-overlapping-grey-tiles';
  for(const x of [-.889,.889]){
    const m=new T.Mesh(new T.BoxGeometry(.045,.071,1.43),edge);m.position.set(x,-.01,0);m.castShadow=true;roof.add(m);
  }
  for(const z of [-.71,.71]){
    const m=new T.Mesh(new T.BoxGeometry(1.82,.054,.052),edge);m.position.set(0,-.014,z);m.castShadow=true;roof.add(m);
  }
  // 两块门前踏石，朝向原来鸡在院中活动的空地，门口不加闸门或围栏。
  for(const [i,x]of[-.33,-.09].entries()){
    const stone=box('pop-hole-flat-step',.23,.042,.27,x,.021,-.702-i*.03,brick);
    stone.rotation.y=i?.13:-.10;
  }
  root.userData.coopSpec=COOP_SPEC;
  root.scale.setScalar(COOP_SCALE);
  return root;
}
