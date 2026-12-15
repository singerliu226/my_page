const NO_HIT = () => {};

// 和压杆在同一条铰轴上，保持这组坐标与取水动画一致。
export const PUMP_HINGE = Object.freeze({ center: [-.052, .877, -.215], axis: [-.36, 0, -.932952303] });
export const PUMP_SPOUT = Object.freeze([-.11,.563,.190]);

// 地面为 y=0，出水嘴朝 +z。石座、泵和接水槽做成一件可独立摆放的家什。
export function makeRuralHandPump(T) {
  const group = new T.Group();
  group.name = 'rural-hand-pump';
  const material = (color, roughness = .91, metalness = 0) =>
    new T.MeshStandardMaterial({ color, roughness, metalness });
  const stone = new T.MeshStandardMaterial({ vertexColors: true, roughness: .97 });
  const cast = material('#566951', .91, .13);
  const edge = material('#6a7960', .83, .16);
  const darkIron = material('#39483a', .88, .11);
  const rust = material('#765a44', .97, .08);
  const grip = material('#7a604a', .98);
  const mouth = material('#202d26', 1);

  function mount(name, geometry, surface, x = 0, y = 0, z = 0, casts = true) {
    const mesh = new T.Mesh(geometry, surface);
    mesh.name = name;
    mesh.position.set(x, y, z);
    mesh.raycast = NO_HIT;
    mesh.castShadow = casts;
    mesh.receiveShadow = true;
    group.add(mesh);
    return mesh;
  }
  function round(name, a, b, ra, rb, surface, segments = 12, casts = true) {
    const start = new T.Vector3(...a), end = new T.Vector3(...b);
    const delta = end.clone().sub(start);
    const mesh = mount(name, new T.CylinderGeometry(rb, ra, delta.length(), segments), surface, 0, 0, 0, casts);
    mesh.position.copy(start.clone().add(end).multiplyScalar(.5));
    mesh.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), delta.normalize());
    return mesh;
  }

  // 石槽有真实的内沿和槽底；石座与石槽各用一张网格。
  function stoneRings(rings, colors) {
    const points = rings.map(([y,w,d,c]) => [
      [-w / 2 + c, -d / 2], [w / 2 - c * 1.32, -d / 2], [w / 2, -d / 2 + c],
      [w / 2, d / 2 - c * .84], [w / 2 - c, d / 2], [-w / 2 + c * 1.12, d / 2],
      [-w / 2, d / 2 - c * .9], [-w / 2, -d / 2 + c * 1.1],
    ].map(([x,z]) => [x,y,z]));
    const vertices = [], shades = [];
    function emit(a, b, c, color, tone) {
      const rgb = new T.Color(color).multiplyScalar(tone).toArray();
      for (const point of [a,b,c]) { vertices.push(...point); shades.push(...rgb); }
    }
    for (let i = 0; i < points.length - 1; i++) {
      const low = points[i], high = points[i+1];
      for (let j = 0; j < 8; j++) {
        const k = (j+1)%8, tone = .92 + ((i*17+j*31)%7)*.022;
        emit(low[j],high[j],low[k],colors[i],tone);
        emit(low[k],high[j],high[k],colors[i],tone);
      }
    }
    const floor = points.at(-1), y = rings.at(-1)[0];
    for (let j = 0; j < 8; j++) emit([0,y,0],floor[(j+1)%8],floor[j],colors.at(-1),.99);
    const geometry = new T.BufferGeometry();
    geometry.setAttribute('position',new T.Float32BufferAttribute(vertices,3));
    geometry.setAttribute('color',new T.Float32BufferAttribute(shades,3));
    geometry.computeVertexNormals();
    return geometry;
  }
  mount('chipped-stone-pad', stoneRings([
    [.002,.70,.74,.052], [.030,.72,.78,.045], [.084,.71,.76,.043], [.110,.665,.713,.055],
  ], ['#776b57','#918571','#a59b84','#aaa088']), stone);
  mount('carved-collection-trough', stoneRings([
    [.108,.58,.465,.061], [.202,.57,.453,.060], [.222,.54,.426,.061],
    [.217,.429,.326,.057], [.133,.370,.270,.050],
  ], ['#878575','#aca690','#b2a894','#7a7969','#656e61']), stone, .014, 0, .132);
  mount('old-drain-slot', new T.BoxGeometry(.037,.005,.056), mouth, .063, .136, .197, false);

  const x = -.11, z = -.183;
  const vertical = (name, y0, y1, r0, r1, surface, segments) =>
    round(name,[x,y0,z],[x,y1,z],r0,r1,surface,segments);
  vertical('pump-seat', .100,.153,.113,.112,darkIron);
  vertical('raised-base-flange', .151,.184,.102,.077,edge);
  vertical('cast-iron-barrel', .181,.645,.067,.069,cast);
  vertical('cast-iron-lower-ring', .232,.264,.074,.077,edge);
  vertical('rounded-cast-shoulder', .642,.715,.076,.094,cast);
  vertical('head-flange', .706,.738,.100,.101,edge);
  vertical('dome-top', .735,.817,.086,.052,cast);
  vertical('top-packing-ring', .809,.832,.048,.047,darkIron);
  vertical('piston-rod', .825,.91,.012,.012,edge);
  for (const [dx,dz] of [[-.069,.054],[.061,.051],[.065,-.057]]) {
    round('oxide-stained-hex-bolt',[x+dx,.15,z+dz],[x+dx,.169,z+dz],.016,.015,rust,6,false);
  }

  const v = (x,y,z) => new T.Vector3(x,y,z);
  const pipe = new T.CubicBezierCurve3(v(x,.663,z+.046),v(x,.671,-.024),v(x,.654,.173),v(x,.566,.190));
  mount('downturned-water-spout', new T.TubeGeometry(pipe,12,.038,12,false), cast);
  const spoutEnd = PUMP_SPOUT;
  const ring = mount('spout-rim',new T.TorusGeometry(.036,.007,6,14),edge,...spoutEnd);
  ring.rotation.x = Math.PI/2;
  const opening = mount('dark-spout-opening',new T.CircleGeometry(.032,14),mouth,x,.567,.190,false);
  opening.rotation.x = Math.PI/2;

  // 压杆朝泵身的侧后方伸出，和弯嘴在斜视下各有一条清楚的轮廓。
  round('fulcrum-yoke',[x+.059,.761,z-.028],[x+.058,.878,z-.031],
    .026,.023,darkIron,10);
  const pin = (sign) => PUMP_HINGE.center.map((p, i) => p + sign * .036 * PUMP_HINGE.axis[i]);
  round('pivot-pin',pin(-1),pin(1),.015,.015,rust,10,false);
  const arm = new T.CatmullRomCurve3([
    v(x-.024,.895,z+.012),v(x+.057,.882,z-.032),v(.154,.903,-.316),v(.218,.902,-.34),
  ]);
  mount('hand-pressure-lever',new T.TubeGeometry(arm,12,.017,10,false),darkIron);
  round('worn-wood-grip',[.155,.903,-.315],[.275,.900,-.342],.028,.025,grip,10);
  return group;
}
