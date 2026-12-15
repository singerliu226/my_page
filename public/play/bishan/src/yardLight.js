// 进屋、去别处或打开布置时，由原场景接回日照。院子只在换光时更新材质。
const lights = {
  day:   { pos:[-8,13,-3], key:'#fff2d5', sun:2.45, sky:'#d8f0ff', soil:'#e4d3b8', ambient:1.49,
    fill:'#d7f6ff', side:.33, grass:'#e7f9f4', porch:'#fff7dc', bounce:2.65, sill:0, step:0, tint:'#fffaf1' },
  dusk:  { pos:[-12,5.6,-6], key:'#ffb469', sun:2.12, sky:'#d9dfff', soil:'#ffc48d', ambient:1.08,
    fill:'#b5d7ff', side:.29, grass:'#f5fff4', porch:'#ffd599', bounce:2.4, sill:.64, step:1.15, tint:'#ffe4c6' },
  night: { pos:[-8,13,-6], key:'#b6ceff', sun:.72, sky:'#99bbee', soil:'#77759d', ambient:.75,
    fill:'#819bd5', side:.19, grass:'#abcbfd', porch:'#ffb671', bounce:1.04, sill:1.88, step:3.4, tint:'#d2d7ed' },
};

export function createYardLight(T, parent, ground, sun, hemi) {
  plantEdges(T, parent);
  const grass = ground.material.color.clone();
  const {radius, normalBias} = sun.shadow;
  const group = new T.Group();
  group.name = '院中天光与窗下反光';
  group.visible = false;
  parent.add(group);
  const fill = new T.DirectionalLight();
  fill.position.set(6,7,-9);
  group.add(fill);
  function bounce(color, distance) {
    const lamp = new T.PointLight(color, 0, distance, 1.7);
    group.add(lamp);
    return lamp;
  }
  const porch = bounce('#fff7dc', 4.6);
  porch.position.set(4.9,1.85,-1.78);
  const sill = bounce('#ffc579', 2.85);
  const step = bounce('#ffc67e', 4.5);
  let current = null;
  const tint = new T.Color();
  function apply(time, base, force) {
    if (time===current && !force) return false;
    const leaving = current && !time;
    current = time;
    group.visible = !!time;
    if (!time) {
      if (leaving) {
        sun.shadow.radius = radius;
        sun.shadow.normalBias = normalBias;
        ground.material.color.copy(grass);
        sun.intensity = base.sun;
        sun.color.set(base.sunColor);
        hemi.intensity = base.hemi;
      }
      return !!leaving;
    }
    const light = lights[time];
    sun.position.set(...light.pos);
    sun.intensity = light.sun;
    sun.color.set(light.key);
    sun.shadow.radius = 2.6;
    sun.shadow.normalBias = .002;
    hemi.color.set(light.sky);
    hemi.groundColor.set(light.soil);
    hemi.intensity = light.ambient;
    fill.color.set(light.fill);
    fill.intensity = light.side;
    ground.material.color.set(light.grass).multiply(grass);
    porch.color.set(light.porch);
    porch.intensity = light.bounce;
    tint.set(light.tint);
    return false;
  }

  function windows(panes, outside, lampRoom, entrance) {
    const light = lights[current];
    const warm = outside && lampRoom && light && current!=='day';
    sill.intensity = step.intensity = 0;
    for (const {pane,room} of panes) {
      const m = pane.material;
      const on = warm && (room===lampRoom || (room==='kitchen' && lampRoom==='hall'));
      const night = outside && current==='night';
      m.color.setHex(on ? 0xffd792 : night ? 0x394f5b : 0xcfe6ee);
      m.emissive.setHex(night ? 0xffbf70 : 0xffb86b);
      m.emissiveIntensity = on ? (night ? 1.13 : .5) : 0;
      if (on && room==='kitchen') {
        sill.position.copy(pane.position);
        sill.position.x -= .46;
        sill.intensity = light.sill;
      }
    }
    if (warm && entrance) {
      step.position.copy(entrance);
      step.position.y = 1.39;
      step.position.z -= 1.58;
      step.intensity = light.step;
    }
  }

  // 脚边的软阴影跟着行走和转身。上车及特写由各自的角色画面接管。
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 64;
  const ctx = canvas.getContext('2d'), shade = ctx.createRadialGradient(32,32,0,32,32,32);
  shade.addColorStop(0,'rgba(37,29,28,.49)');
  shade.addColorStop(.42,'rgba(37,29,28,.25)');
  shade.addColorStop(1,'rgba(37,29,28,0)');
  ctx.fillStyle = shade;
  ctx.fillRect(0,0,64,64);
  const contact = new T.Mesh(new T.PlaneGeometry(.84,.58), new T.MeshBasicMaterial({
    map:new T.CanvasTexture(canvas), transparent:true, depthWrite:false, toneMapped:false,
  }));
  contact.rotation.x = -Math.PI/2;
  group.add(contact);
  let tinted = false;
  function follow(actor, show, baseTint) {
    contact.visible = !!current && show;
    if (!actor || (!current && !tinted)) return;
    tinted = !!current;
    if (contact.visible) contact.position.set(actor.position.x,.028,actor.position.z);
    const paint = model => {
      if (!model) return;
      const {sprite,edge} = model.userData;
      if (current) sprite.material.color.copy(tint);
      else sprite.material.color.setScalar(baseTint);
      if (edge) edge.material.color.copy(sprite.material.color);
    };
    paint(actor);
    paint(actor.userData.idleArtTrial?.model);
  }
  return { apply, windows, follow };
}

function plantEdges(T, parent){
  let seed=43;
  const random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
  const bladeGeo=new T.BufferGeometry(),xyz=[],colors=[];
  const leaf=(origin,tip,w,angle,c)=>{
    const px=w*Math.cos(angle),pz=w*Math.sin(angle),[x,y,z]=origin,[ex,ey,ez]=tip;
    const mid=[.32*x+.68*ex,.34*y+.66*ey+.024,.32*z+.68*ez];
    xyz.push(x,y,z,mid[0]+px,mid[1],mid[2]+pz,ex,ey,ez,x,y,z,ex,ey,ez,mid[0]-px,mid[1],mid[2]-pz);
    for(const v of [.53,.92,1,.53,1,.85])colors.push(c.r*v,c.g*v,c.b*v);
  };
  const hues=['#739458','#879545','#63835b','#9caa55','#95b06b','#506b42'].map(h=>new T.Color(h));
  const spots=[];
  // 每簇按中心、横纵半径、株数摆放，避开前门和菜畦。
  const shrubs=[[-.26,.51,.17,.58,24],
    [-.29,3.4,.17,.86,26],
    [-.28,5.79,.18,.46,24],
    [-.59,7.45,.56,.89,38],
    [-4.6,.8,.47,1.37,39],
    [8.4,-4.77,.73,.12,24],
    [6.1,-4.29,.77,.24,35],
    [.2,-4.28,.72,.27,33],
    [-2.4,-4.3,1,.34,49],
    [10.62,-2.65,.19,.52,26],
    [-5,4.9,.64,1.28,54],
    [7.4,8.5,1.48,.32,32]];
  for(const [cx,cz,sx,sz,count] of shrubs){
    for(let i=0;i<count;i++){
      const r=Math.sqrt(random()),a=random()*6.283,x=cx+Math.cos(a)*r*sx,z=cz+Math.sin(a)*r*sz;
      const h=(.17+random()*.23)*(1-r*.5);
      for(let j=0;j<7;j++){
        const u=random()*6.283,rad=h*(.28+random()*.6);
        leaf([x,.013,z],[x+Math.cos(u)*rad,.025+h*(.51+random()*.6),z+Math.sin(u)*rad],h*(.067+.091*random()),u+1.57,hues[Math.floor(random()*hues.length)]);
      }
      if(random()<.16)spots.push([x,h*.87,z]);
    }
  }
  bladeGeo.setAttribute('position',new T.Float32BufferAttribute(xyz,3));bladeGeo.setAttribute('color',new T.Float32BufferAttribute(colors,3));bladeGeo.computeVertexNormals();
  const foliage=new T.Mesh(bladeGeo,new T.MeshStandardMaterial({side:T.DoubleSide,vertexColors:true,roughness:1}));
  foliage.receiveShadow=true;parent.add(foliage);
  const flowers=new T.InstancedMesh(new T.DodecahedronGeometry(.04),new T.MeshStandardMaterial({roughness:1,emissive:'#ffdf87',emissiveIntensity:.045}),spots.length);
  spots.forEach(([x,y,z],i)=>{
    flowers.setMatrixAt(i,new T.Matrix4().makeTranslation(x,y,z));flowers.setColorAt(i,new T.Color(i%3?'#fff6d5':'#ffd456'));
  });
  parent.add(flowers);
}
