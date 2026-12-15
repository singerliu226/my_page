import { batchUntexturedParts } from './ruralMeshBatch.js';

// 地面为 y=0，车头朝 +z。轮轴、手把和脚踏各有自己的转轴。
export function makeVillageBikeModel(T) {
  const group = new T.Group();
  group.name = 'village-roadster-28';
  const paint = (color, metalness = 0, roughness = .86) => new T.MeshStandardMaterial({ color, metalness, roughness });
  const enamel = paint('#34484a', .22);
  const worn = paint('#566361', .24);
  const tire = paint('#2b2e2b');
  const tread = paint('#3a3c34');
  const steel = paint('#8d9285', .54, .55);
  const nickel = paint('#afb0a0', .40, .60);
  const black = paint('#393730', .24);
  const leather = paint('#654d3a', 0, .95);
  const canvas = paint('#887758', 0, .98);
  const pin = paint('#988157', .18);
  const reflector = paint('#99453b', .12);
  const ivory = paint('#d0c4a0', .08);
  const unitX = new T.Vector3(1, 0, 0), unitY = new T.Vector3(0, 1, 0);
  const noHit = () => {};
  const wheelR = .31, hubZ = .52;
  const crankRadius = .10, crankY = .43, crankZ = -.06;
  const saddle = [0, .76, -.23];
  const gripHeight = 1.018, gripZ = .225, gripX = .23;

  function part(parent, name, geometry, material, point = [0, 0, 0], casts = true) {
    const mesh = new T.Mesh(geometry, material);
    mesh.name = name;
    mesh.position.set(...point);
    mesh.castShadow = casts;
    mesh.receiveShadow = true;
    mesh.raycast = noHit;
    parent.add(mesh);
    return mesh;
  }

  function rod(parent, name, a, b, radius, material, tip = radius, segments = 8, casts = true) {
    const start = new T.Vector3(...a), end = new T.Vector3(...b), direction = end.clone().sub(start);
    const mesh = part(parent, name, new T.CylinderGeometry(tip, radius, direction.length(), segments), material,
      start.clone().lerp(end, .5).toArray(), casts);
    mesh.quaternion.setFromUnitVectors(unitY, direction.normalize());
    return mesh;
  }

  function curve(parent, name, points, radius, material, segments = 14) {
    const path = new T.CatmullRomCurve3(points.map(p => new T.Vector3(...p)));
    return part(parent, name, new T.TubeGeometry(path, segments, radius, 6, false), material);
  }

  function box(parent, name, dimensions, material, point, casts = true) {
    return part(parent, name, new T.BoxGeometry(...dimensions), material, point, casts);
  }

  function ring(parent, name, radius, thickness, material, x = 0) {
    const o = part(parent, name, new T.TorusGeometry(radius, thickness, 8, 40), material, [x, 0, 0]);
    o.rotation.y = Math.PI / 2;
    return o;
  }

  const steering = new T.Group();
  steering.name = 'steering-axis';
  steering.position.z = .425;
  group.add(steering);
  const front = new T.Group();
  front.name = 'steering-fork';
  front.position.z = hubZ - steering.position.z;
  steering.add(front);

  function wheel(parent, name, z) {
    const axle = new T.Group();
    axle.name = name;
    axle.position.set(0, wheelR, z);
    parent.add(axle);
    ring(axle, 'rubber-tire', .291, .019, tire);
    ring(axle, 'sidewall-bead-left', .2855, .0045, tread, -.017);
    ring(axle, 'sidewall-bead-right', .2855, .0045, tread, .017);
    ring(axle, 'nickel-rim-left', .273, .005, steel, -.015);
    ring(axle, 'nickel-rim-right', .273, .005, nickel, .015);
    rod(axle, 'axle-nut-and-hub', [-.073,0,0], [.073,0,0], .020, steel, .020, 12);
    for (const side of [-1, 1]) {
      rod(axle, 'spoke-flange', [side*.035,0,0], [side*.030,0,0], .029, nickel, .029, 12);
    }

    // 两侧交错辐条和一块老反光片能让远景看出轮子在转。
    const spokes = new T.InstancedMesh(new T.CylinderGeometry(.0019,.0021,1,5), nickel, 28);
    spokes.name = 'cross-laced-spokes';
    spokes.raycast = noHit;
    const dummy = new T.Object3D();
    for(let i=0;i<spokes.count;i++) {
      const side = i & 1 ? -1 : 1, a = i*Math.PI*2/spokes.count;
      const twist = a + (i % 4 < 2 ? .57 : -.57);
      const start = new T.Vector3(side*.032,.024*Math.cos(twist),.024*Math.sin(twist));
      const end = new T.Vector3(side*.012,.273*Math.cos(a),.273*Math.sin(a));
      const span = end.clone().sub(start);
      dummy.position.copy(start.clone().lerp(end,.5));
      dummy.quaternion.setFromUnitVectors(unitY,span.clone().normalize());
      dummy.scale.set(1,span.length(),1);
      dummy.updateMatrix();
      spokes.setMatrixAt(i,dummy.matrix);
    }
    spokes.instanceMatrix.needsUpdate = true;
    axle.add(spokes);
    const plate = box(axle,'spoke-reflector',[.012,.056,.024],pin,[.018,.173,.040],false);
    plate.rotation.x = .44;
    return axle;
  }

  const backWheel = wheel(group,'rear-wheel',-hubZ);
  const frontWheel = wheel(front,'front-wheel',0);

  function mudguard(parent, name, z, start, end) {
    const width = .070, rr = .329, curveSegments = 26;
    const positions = [], faces = [];
    for (let i=0;i<=curveSegments;i++) {
      const theta = start+(end-start)*i/curveSegments;
      // 挡泥板中央微凸，边缘向轮胎折下。
      for (let j=0;j<5;j++) {
        const u = (j-2)/2, r = rr - u*u*.009;
        positions.push(u*width/2,wheelR+r*Math.cos(theta),z+r*Math.sin(theta));
      }
      if(i<curveSegments) for(let j=0;j<4;j++) {
        const a=i*5+j, b=a+5;
        faces.push(a,b,a+1,a+1,b,b+1);
      }
    }
    const geometry = new T.BufferGeometry();
    geometry.setAttribute('position',new T.Float32BufferAttribute(positions,3));
    geometry.setIndex(faces);
    geometry.computeVertexNormals();
    const finish = enamel.clone();
    finish.side = T.DoubleSide;
    part(parent,name,geometry,finish);
    for (const side of [-1,1]) {
      const line = Array.from({length:12},(_,i)=>{
        const theta=start+(end-start)*i/11;
        return [side*.034,wheelR+.319*Math.cos(theta),z+.319*Math.sin(theta)];
      });
      curve(parent,'rolled-mudguard-edge',line,.0034,worn,26);
    }
  }
  mudguard(group,'rear-mudguard',-hubZ,-1.75,1.42);
  mudguard(front,'front-mudguard',0,-1.47,1.43);

  const b = [0,crankY,crankZ], seatTubeTop = [0,.705,-.265], upperHead = [0,.789,.390], lowerHead = [0,.642,.425];
  rod(group,'upper-top-tube',seatTubeTop,upperHead,.026,enamel);
  rod(group,'lower-top-tube',[0,.621,-.240],[0,.729,.407],.017,enamel);
  rod(group,'down-tube',b,lowerHead,.031,enamel);
  rod(group,'seat-tube',b,seatTubeTop,.027,enamel);
  rod(group,'head-tube',lowerHead,upperHead,.033,enamel);
  rod(group,'seatpost',[0,.689,-.269],[0,.749,-.236],.015,nickel);
  rod(group,'bottom-bracket',[-.066,crankY,crankZ],[.066,crankY,crankZ],.032,worn);
  for(const side of [-1,1]) {
    rod(group,'seat-stay',[side*.022,.684,-.276],[side*.058,wheelR,-hubZ],.0125,enamel,.010);
    rod(group,'chain-stay',[side*.048,.438,-.064],[side*.058,wheelR,-hubZ],.014,enamel,.011);
    rod(group,'rear-fender-brace',[side*.046,wheelR,-hubZ],[side*.033,.477,-.787],.0043,steel,.0043,6,false);
    curve(front,'curved-fork-blade',[[side*.027,.674,-.079],[side*.041,.534,-.063],
      [side*.059,.415,-.031],[side*.060,wheelR,0]],.0135,enamel,11);
    rod(front,'front-fender-brace',[side*.051,wheelR,0],[side*.034,.407,.305],.0047,worn,.0047,6,false);
    rod(group,'small-frame-pinstripe',[side*.020,.697,-.080],[side*.022,.738,.273],.0027,pin,.0027,5,false);
  }
  rod(front,'fork-crown',[-.063,.660,-.067],[.063,.660,-.067],.018,enamel);
  rod(front,'handlebar-stem',[0,.774,-.116],[0,.948,-.133],.016,steel);
  // 二八车把从立管向外抬，再向后弯，骑直身就能握住。
  const gripAt = gripZ - hubZ;
  const handleSide = [
    [.071,.951,-.136],[.134,.976,-.163],[.190,1.006,-.238],
    [gripX,gripHeight,gripAt],[gripX+.023,gripHeight+.006,gripAt-.032],
  ];
  curve(front,'swept-handlebar',[...handleSide.map(([x,y,z])=>[-x,y,z]).reverse(),
    [0,.946,-.133],...handleSide],.0115,nickel,24);

  const grips = [];
  for(const side of [-1,1]) {
    rod(front,'wrapped-rubber-grip',[side*(gripX-.023),gripHeight-.006,gripAt+.033],
      [side*(gripX+.023),gripHeight+.006,gripAt-.032],.017,black,.017,10);
    const hand = new T.Object3D();
    hand.position.set(side*gripX,gripHeight,gripAt);
    grips.push(hand); front.add(hand);
    rod(front,'hand-brake-lever',[side*.178,1.010,-.227],[side*.239,1.011,-.273],.0049,steel,.0049,6,false);
  }
  curve(front,'front-brake-cable',[[.18,1.006,-.226],[.122,.896,-.147],[.055,.813,-.025],[0,.654,-.103]],.0028,black,10);
  const bell = part(front,'handlebar-bell',new T.SphereGeometry(.026,12,6,0,Math.PI*2,0,Math.PI*.62),
    nickel,[-.131,.997,-.160],false);
  bell.scale.y = .65;

  const saddleMesh = part(group,'worn-leather-saddle',new T.SphereGeometry(1,16,9),leather,[0,.742,-.249]);
  saddleMesh.scale.set(.086,.028,.146);
  saddleMesh.rotation.x = -.07;
  for (const side of [-1,1]) {
    rod(group,'saddle-rail',[side*.033,.713,-.338],[side*.036,.722,-.169],.0052,steel,.0052,6,false);
    curve(group,'saddle-stitch',[[side*.047,.751,-.351],[side*.073,.756,-.300],[side*.064,.759,-.239],
      [side*.047,.765,-.169]],.0018,canvas,10);
  }

  // 链罩从大盘向后轴渐收，罩体在脚踏和车架之间。
  const sh = new T.Shape();
  sh.moveTo(-.565,.346); sh.bezierCurveTo(-.61,.340,-.61,.427,-.558,.429);
  sh.lineTo(-.146,.536); sh.bezierCurveTo(-.017,.579,.063,.526,.052,.421);
  sh.bezierCurveTo(.049,.348,-.000,.314,-.099,.325); sh.lineTo(-.565,.346);
  const guard = part(group,'pressed-steel-chaincase',new T.ExtrudeGeometry(sh,{
    depth:.022, bevelSize:.005, bevelThickness:.004, bevelSegments:2, steps:1, curveSegments:8,
  }),enamel,[.090,0,0]);
  guard.rotation.y = -Math.PI / 2;
  rod(group,'chaincase-trim',[.097,.390,-.533],[.097,.470,-.115],.0028,pin,.0028,5,false);
  rod(group,'front-chaincase-cap',[.090,crankY,crankZ],[.100,crankY,crankZ],.074,worn,.072,22);
  rod(group,'rear-chaincase-cap',[.090,.388,-.555],[.097,.388,-.555],.026,worn,.026,12);

  const crankPivot = new T.Group();
  crankPivot.name = 'bottom-bracket-cranks';
  crankPivot.position.set(...b);
  group.add(crankPivot);
  rod(crankPivot,'crank-axle',[-.108,0,0],[.109,0,0],.015,black);
  const pedalPivots = [];
  for(const side of [-1,1]) {
    const dy = -side*crankRadius;
    rod(crankPivot,'crank-arm',[side*.105,0,0],[side*.122,dy,0],.010,steel,.008);
    const pivot = new T.Group();
    pivot.name = side < 0 ? 'left-pedal' : 'right-pedal';
    pivot.position.set(side*.13,dy,0);
    pedalPivots.push(pivot); crankPivot.add(pivot);
    box(pivot,'pedal-rubber-tread',[.051,.017,.044],black,[0,-.008,0]);
    for(const z of [-.019,.019])
      box(pivot,'pedal-steel-edge',[.053,.009,.006],nickel,[0,-.003,z],false);
    box(pivot,'pedal-reflector',[.03,.008,.003],pin,[0,-.008,-.023],false);
  }

  // 后货架、夹板和红尾片；货架没有额外的互动点。
  for(const side of [-1,1]) {
    rod(group,'cargo-rack-rail',[side*.107,.653,-.352],[side*.107,.657,-.822],.009,black);
    rod(group,'cargo-rack-leg',[side*.056,wheelR,-hubZ],[side*.101,.649,-.749],.0095,enamel);
    rod(group,'cargo-rack-front-bracket',[side*.105,.651,-.386],[side*.034,.702,-.292],.0065,steel);
  }
  for(const z of [-.36,-.46,-.57,-.69,-.81])
    rod(group,'cargo-rack-slat',[-.105,.654,z],[.105,.654,z],.006,worn);
  curve(group,'cargo-spring-clip',[[-.069,.663,-.784],[-.061,.663,-.501],[0,.688,-.472],
    [.061,.663,-.501],[.069,.663,-.784]],.0046,steel,15);
  box(group,'roadster-tail-reflector',[.071,.042,.014],reflector,[0,.580,-.817]);
  box(group,'tail-reflector-metal-rim',[.080,.048,.010],black,[0,.579,-.809]);

  // 旧式车灯和挡泥板头的浅标记在缩小画面里能帮玩家看清车头。
  const headlight = new T.Group(); headlight.position.set(0,.710,-.061); front.add(headlight);
  rod(headlight,'dynamo-lamp-housing',[0,0,0],[0,0,.058],.035,black,.043,14);
  rod(headlight,'dynamo-lamp-rim',[0,0,.058],[0,0,.065],.043,steel,.042,16);
  rod(headlight,'dynamo-lamp-glass',[0,0,.065],[0,0,.067],.037,ivory,.037,16,false);

  const stand = new T.Group(); stand.name = 'parking-stand'; group.add(stand);
  rod(stand,'stand-arm',[-.078,.434,-.098],[-.230,.018,-.243],.0105,black,.008);
  box(stand,'stand-foot',[.058,.022,.031],black,[-.229,.011,-.24]);
  const frontPoint = hand => hand.position.clone().add(front.position)
    .applyAxisAngle(unitY,steering.rotation.y).add(steering.position).toArray();
  function pose({wheel=0,crank=0,steer=0,parked=false}={}) {
    backWheel.rotation.x = frontWheel.rotation.x = wheel;
    steering.rotation.y = steer;
    crankPivot.rotation.x = crank;
    for (const pedal of pedalPivots) pedal.rotation.x = -crank;
    stand.visible = parked;
  }
  function contacts() {
    return {
      seat: [...saddle],
      grips: grips.map(frontPoint),
      pedals: pedalPivots.map(pedal=>pedal.position.clone().applyAxisAngle(unitX,crankPivot.rotation.x)
        .add(crankPivot.position).toArray()),
    };
  }
  for (const partGroup of [group,front,backWheel,frontWheel,crankPivot,...pedalPivots,headlight,stand]) {
    batchUntexturedParts(T,partGroup);
  }
  pose({parked:true});
  return { group, pose, contacts };
}
