export function makeKitchenFridge(T, {w,d,h}) {
  const group = new T.Group(), door = new T.Group(), dishes = [];
  group.name = 'kitchen-fridge';
  door.name = 'fridge-door';
  const surface = (color, roughness = .76) => new T.MeshStandardMaterial({ color, roughness });
  const enamel=surface('#bac5ac',.46), face=surface('#e5e3ca',.43), liner=surface('#dce5d9');
  const gasket=surface('#4a5549'), nickel=surface('#777d70',.35), footing=surface('#585345');
  const plate=surface('#e8e0c9'), lid=surface('#84958b'), stripe=surface('#426b66');
  const box=(parent,w,h,d,x,y,z,material)=>{
    const mesh=new T.Mesh(new T.BoxGeometry(w,h,d),material);
    mesh.position.set(x,y,z);mesh.castShadow=true;mesh.receiveShadow=true;
    parent.add(mesh);return mesh;
  };
  const edge=.045, base=.075, front=-d/2;
  box(group,w,.065,d,0,base+.032,0,enamel);
  box(group,w,edge,d,0,h-edge/2,0,enamel);
  box(group,w,h-base-edge,.05,0,(h+base-edge)/2,d/2-.025,enamel);
  for (const side of [-1,1]) {
    box(group,edge,h-base-edge,d-.035,side*(w-edge)/2,(h+base-edge)/2,.017,enamel);
    for (const end of [-1,1]) box(group,.10,base,.11,side*(w/2-.10),base/2,end*(d/2-.09),footing);
  }
  box(group,w-2*edge,h-base-2*edge,.024,0,(h+base)/2,d/2-.056,liner);
  for (const y of [.18,.52,.86,1.13]) box(group,w-.085,.023,d-.125,0,y,.015,liner);
  box(group,w-.092,.125,d-.132,0,1.205,.018,liner);
  box(group,w-.12,.035,.025,0,1.215,front+.055,nickel);
  door.position.set(-w/2+.016,0,front+.028);
  group.add(door);
  const doorW=w-.032, doorH=h-.126, R=.034, skin=.035;
  const s=new T.Shape();
  s.moveTo(R,0);s.lineTo(doorW-R,0);s.quadraticCurveTo(doorW,0,doorW,R);
  s.lineTo(doorW,doorH-R);s.quadraticCurveTo(doorW,doorH,doorW-R,doorH);
  s.lineTo(R,doorH);s.quadraticCurveTo(0,doorH,0,doorH-R);
  s.lineTo(0,R);s.quadraticCurveTo(0,0,R,0);
  const shell = new T.Mesh(new T.ExtrudeGeometry(s,{depth:skin,bevelEnabled:false,curveSegments:4}),face);
  shell.position.set(0,.104,-skin);shell.castShadow=true;shell.receiveShadow=true;door.add(shell);
  box(door,doorW-.032,doorH-.032,.031,doorW/2,.104+doorH/2,.008,gasket);
  box(door,doorW-.092,doorH-.09,.018,doorW/2,.104+doorH/2,.030,liner);
  box(door,.027,.159,.028,doorW-.073,.895,-.058,nickel);
  for (const y of [.820,.969]) box(door,.036,.027,.039,doorW-.073,y,-.041,nickel);
  box(door,.108,.023,.006,.115,1.24,-skin-.003,stripe);
  for (const y of [.20,.54,.88]) for (const x of [-.116,.116]) {
    const bowl=new T.Group(); bowl.position.set(x,y,-.04);group.add(bowl);
    const dish = new T.Mesh(new T.CylinderGeometry(.098,.071,.041,16),plate);
    dish.position.y=.021;bowl.add(dish);
    const cover=new T.Mesh(new T.CylinderGeometry(.094,.099,.024,16),lid);
    cover.position.y=.053;bowl.add(cover);
    box(bowl,.039,.017,.018,0,.071,0,nickel);
    dishes.push(bowl);
  }
  let count=-1, angle=0;
  return { group, update(open, portions, dt, reducedMotion) {
    if (count!==portions) {
      count=portions;
      dishes.forEach((dish,i)=>{ dish.visible=i<count; });
    }
    const target=open ? Math.PI*.47 : 0;
    angle = reducedMotion ? target : angle+(target-angle)*Math.min(1,dt*10);
    if (Math.abs(angle-target)<.001) angle=target;
    door.rotation.y=angle;
  }};
}
