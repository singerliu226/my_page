// 这些物件附在房间和墙面上；门、家具占地和游戏状态仍由原布局负责。
const roomColors = {
  hall: ['#b99973', '#c3a481', '#bfa17e', '#b29a7c', '#c8ad88'],
  bedroom: ['#bd9d7c', '#c6aa88', '#b99d83', '#c2a484', '#cbb090'],
  storage: ['#a78b67', '#b39776', '#b29879', '#a88e71', '#b99d7d'],
};

export function dressFloor(THREE, room, floor) {
  const [x0, z0, x1, z1] = room.rect, width = x1 - x0, length = z1 - z0;
  if (typeof document === 'undefined') return;
  const canvas = document.createElement('canvas');
  canvas.width = Math.ceil(width * 108); canvas.height = Math.ceil(length * 108);
  const g = canvas.getContext('2d');
  const w = canvas.width, h = canvas.height;
  let seed = room.id.length * 7531 + w;
  const rnd = () => ((seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296);
  if (room.id === 'kitchen') {
    g.fillStyle = '#c9b398'; g.fillRect(0, 0, w, h);
    for (let i = 0; i < w*h/30; i++) {
      g.fillStyle = rnd() < .52 ? 'rgba(104,79,56,.08)' : 'rgba(255,241,202,.22)';
      const size = rnd() < .94 ? 1 : 2;
      g.fillRect(Math.floor(rnd() * w), Math.floor(rnd() * h), size, size);
    }
    // 两排宽砖只在灶脚下，其余是好扫的灰浆地。
    for (let row = 0; row < 3; row++) for (let n = 0; n < 6; n++) {
      const x = 20 + n * 33 + (row % 2) * 8, y = 8 + row * 19;
      g.fillStyle = ['#c4a384','#be9d80','#ccab8b'][Math.floor(rnd()*3)];
      g.fillRect(x, y, 32, 18);
    }
  } else {
    const palette = roomColors[room.id] || roomColors.hall;
    g.fillStyle = '#a79077'; g.fillRect(0, 0, w, h);
    for (let y = 0; y < h; y += 30) {
      let x = -(20 + rnd() * 150);
      while (x < w) {
        const len = 113 + rnd()*107;
        g.fillStyle = palette[Math.floor(rnd()*palette.length)];
        g.fillRect(x + 1, y + 1, len - 1.5, 29.3);
        g.strokeStyle = 'rgba(105,72,48,.15)'; g.lineWidth = .65;
        for (let k = 0; k < 4; k++) {
          const ax = x + 4 + rnd() * len * .54, yy = y + 3 + rnd() * 23, dx = Math.min(x + len - 4 - ax, 14 + rnd()*41);
          g.beginPath(); g.moveTo(ax, yy); g.quadraticCurveTo(ax + dx*.55, yy + (rnd()-.5)*2, ax + dx, yy); g.stroke();
        }
        x += len;
      }
    }
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 4;
  floor.material.color.set('#ffffff');
  floor.material.map = tex; floor.material.needsUpdate = true;
}

export function dressWall(THREE, mesh, seg, world, texture, trialSegmentId) {
  if (!texture?.image || seg.id === trialSegmentId) return;
  const along = seg.axis === 'x', x = (seg.x0 + seg.x1) / 2, z = (seg.z0 + seg.z1) / 2;
  const dims = mesh.geometry.parameters;
  for (const sign of [-1, 1]) {
    const r = world.house.rooms.find(({rect:[x0,z0,x1,z1]}) => {
      const px = x + (along ? 0 : sign*.15), pz = z + (along ? sign*.15 : 0);
      return px >= x0 && px < x1 && pz >= z0 && pz < z1;
    });
    if (!r) continue;
    const map = texture.clone();
    // 用不同取样位置，白墙纹理不沿着相邻一米一一对齐。
    const seed = (Math.round(x*2 + z*3) % 4 + 4) % 4;
    map.repeat.set(.52, 1); map.offset.set(.13 * seed, 0); map.needsUpdate = true;
    const face = new THREE.Mesh(new THREE.PlaneGeometry(along ? dims.width : dims.depth, dims.height),
      new THREE.MeshStandardMaterial({ map, color: r.id === 'kitchen' ? '#efebe3' : '#eee8de', roughness: .95 }));
    face.rotation.y = along ? (sign < 0 ? Math.PI : 0) : sign * Math.PI / 2;
    const delta = sign * ((along ? dims.depth : dims.width) / 2 + .001);
    face.position.set(along ? 0 : delta, 0, along ? delta : 0);
    face.receiveShadow = true; face.userData.interiorWallFace = true;
    mesh.add(face);
  }
}

export function makeCurtain(THREE, seg, world, wallThickness) {
  if (!['w_hall_n', 'w_bed_s'].includes(seg.windowId)) return null;
  const group = new THREE.Group(), along = seg.axis === 'x';
  const x = (seg.x0 + seg.x1) / 2, z = (seg.z0 + seg.z1) / 2;
  const r = world.house.rooms.find(q => q.id === (seg.windowId === 'w_hall_n' ? 'hall' : 'bedroom'));
  if (!r) return null;
  const side = Math.sign(along ? (r.rect[1]+r.rect[3])/2-z : (r.rect[0]+r.rect[2])/2-x);
  group.name = `${seg.windowId}-cotton-curtain`;
  group.position.set(x + (along ? 0 : side*(wallThickness/2+.045)), 2.09,
    z + (along ? side*(wallThickness/2+.045) : 0));
  group.rotation.y = along ? (side > 0 ? 0 : Math.PI) : (side > 0 ? Math.PI/2 : -Math.PI/2);
  const wood = new THREE.MeshStandardMaterial({ color: '#92734f', roughness: .89 });
  const rod = new THREE.Mesh(new THREE.CylinderGeometry(.012, .012, .92, 12), wood);
  rod.rotation.z = Math.PI / 2; group.add(rod);
  for (const sx of [-1,1]) {
    const knob = new THREE.Mesh(new THREE.SphereGeometry(.026, 12, 8),wood);
    knob.position.x = sx*.465; group.add(knob);
    const positions=[], indices=[];
    const across=15, down=7;
    for(let j=0;j<=down;j++) for(let i=0;i<=across;i++) {
      const v=j/down, u=i/across;
      const gather = .23 - .075*Math.sin(Math.PI*v);
      const fold = Math.sin(u*Math.PI*5+.22*v);
      positions.push(sx*(.448-u*gather), -.035 - v*.77 -.018*fold*v, .034+.033*fold);
    }
    for(let j=0;j<down;j++) for(let i=0;i<across;i++) {
      const k=j*(across+1)+i; indices.push(k,k+1,k+across+1,k+1,k+across+2,k+across+1);
    }
    const geometry=new THREE.BufferGeometry();
    geometry.setAttribute('position',new THREE.Float32BufferAttribute(positions,3)); geometry.setIndex(indices); geometry.computeVertexNormals();
    const colors=[];
    const cream=new THREE.Color(seg.windowId==='w_hall_n'?'#ead9af':'#e6d9bb'), stripe=new THREE.Color(seg.windowId==='w_hall_n'?'#9a9b7a':'#9c9487');
    for(let j=0;j<=down;j++) for(let i=0;i<=across;i++) colors.push(...(j===down || i===3 || i===11 ? stripe : cream).toArray());
    geometry.setAttribute('color',new THREE.Float32BufferAttribute(colors,3));
    const curtain=new THREE.Mesh(geometry,new THREE.MeshStandardMaterial({vertexColors:true,side:THREE.DoubleSide,roughness:1}));
    curtain.receiveShadow = true; group.add(curtain);
    const tie = new THREE.Mesh(new THREE.BoxGeometry(.157,.025,.034),new THREE.MeshStandardMaterial({color:'#9c855f',roughness:.9}));
    tie.position.set(sx*.365,-.42,.059); tie.rotation.z=sx*.22; group.add(tie);
  }
  return group;
}

export function makeBambooSieve(THREE, seg, wallThickness) {
  if (seg.id !== 'h_2_4' || seg.kind !== 'wall' || !seg.sides.includes('hall')) return null;
  const root = new THREE.Group();
  root.name = 'hall-bamboo-sieve';
  root.position.set((seg.x0+seg.x1)/2, 1.46, seg.z0 - wallThickness/2 - .026);
  root.rotation.z = -.13;
  const radius = .216;
  const straw = new THREE.MeshStandardMaterial({color:'#ad8857',roughness:.91});
  const rim = new THREE.Mesh(new THREE.TorusGeometry(radius,.017,8,36),straw);
  const rimInside = new THREE.Mesh(new THREE.TorusGeometry(radius-.029,.006,6,36),straw);
  rimInside.position.z = -.014; root.add(rim,rimInside);
  const strandMaterial = new THREE.MeshStandardMaterial({color:'#c3a477',roughness:1});
  const n = 17, strands = new THREE.InstancedMesh(new THREE.BoxGeometry(1, .008, .007),strandMaterial,n*2);
  const shape = new THREE.Object3D();
  for (let axis = 0; axis < 2; axis++) for (let i = 0;i<n;i++) {
    const offset = (i-(n-1)/2)*.023;
    const span = 2 * Math.sqrt((radius-.01)**2-offset**2);
    if (axis) shape.position.set(offset,0,-.012);
    else shape.position.set(0,offset,-.006);
    shape.scale.set(span,1,1); shape.rotation.z = axis ? Math.PI/2 : 0; shape.updateMatrix();
    strands.setMatrixAt(axis*n+i,shape.matrix);
  }
  strands.instanceMatrix.needsUpdate = true;
  root.add(strands);
  const string = new THREE.Mesh(new THREE.TorusGeometry(.034,.004,6,15),straw);
  string.position.set(-.015,.235,0); root.add(string);
  return root;
}

export function makeStovePatina(THREE) {
  if (typeof document === 'undefined') return null;
  const source = document.createElement('canvas'); source.width = source.height = 160;
  const g = source.getContext('2d');
  g.save(); g.translate(88,81); g.scale(.84,1.32);
  const wash = g.createRadialGradient(0,4,4,-5,0,50);
  wash.addColorStop(0,'rgba(84,66,48,.28)'); wash.addColorStop(.64,'rgba(95,76,60,.13)'); wash.addColorStop(1,'rgba(102,89,70,0)');
  g.fillStyle = wash; g.fillRect(-65,-59,130,120); g.restore();
  const map = new THREE.CanvasTexture(source); map.colorSpace = THREE.SRGBColorSpace;
  const stain = new THREE.Mesh(new THREE.PlaneGeometry(.74,.93),new THREE.MeshBasicMaterial({ map, transparent:true, depthWrite:false }));
  stain.rotation.y = Math.PI; stain.position.set(-.24,1.34,-.0015);
  stain.name = 'stove-wall-soot';
  return stain;
}

export function makeKitchenLamp(THREE) {
  const group=new THREE.Group();
  group.name='kitchen-wall-lamp';
  group.position.set(.03,2.14,-.17);
  const metal=new THREE.MeshStandardMaterial({color:'#80715d',roughness:.78});
  const glass=new THREE.MeshStandardMaterial({color:'#f1e0bc',emissive:'#e2a255',emissiveIntensity:0,roughness:.67});
  const arm=new THREE.Mesh(new THREE.BoxGeometry(.027,.035,.15),metal);
  arm.position.set(0,.059,.095);
  const plate=new THREE.Mesh(new THREE.BoxGeometry(.092,.117,.02),metal);
  plate.position.set(0,.037,.161);
  const shade=new THREE.Mesh(new THREE.CylinderGeometry(.052,.121,.084,20),metal);
  shade.position.y=.047;
  const bulb=new THREE.Mesh(new THREE.SphereGeometry(.043,16,8),glass);
  bulb.scale.y=.72; bulb.position.y=-.011;
  group.add(arm,plate,shade,bulb);
  return {group,bulb};
}

// 内景的辅光只在看这间屋时开，亮区落在室内，不改变全场太阳或天气。
const lights = {
  kitchen: { x: 1.43, z: 7.75, y: 2.14, targetZ: 6.65, color: '#ffdbad', night: 17.2, dusk: 6.8, day: 2.4 },
  hall: { x: 3.25, z: 1.72, y: 2.27, color: '#ffe3b8', night: 8.5, dusk: 3.4, day: 3 },
  bedroom: { x: 5.06, z: 6.72, y: 2.19, color: '#ffdfb1', night: 9.5, dusk: 4.5, day: 2.4 },
  storage: { x: 7.76, z: 5.66, y: 2.21, color: '#ffe4bf', night: 10, dusk: 4.3, day: 2.2 },
};

export function makeRoomLight(THREE) {
  const group = new THREE.Group();
  group.name = 'interior-reading-light';
  const light = new THREE.SpotLight('#ffe1b6', 0, 4.35, .98, .72, 2);
  group.add(light,light.target); group.visible = false;
  let key = '';
  function update(room, time, hallLampOn) {
    const next = `${room}:${time}:${hallLampOn}`;
    if (next === key) return;
    key = next;
    const p = lights[room];
    group.visible = !!p && (room !== 'hall' || hallLampOn || time === 'day');
    if (!group.visible) { light.intensity = 0; return; }
    light.color.set(p.color);
    light.position.set(p.x,p.y,p.z); light.target.position.set(p.x,.05,p.targetZ ?? p.z);
    light.intensity = p[time] ?? 0;
  }
  return {group,update,describe:()=>({active:group.visible,position:light.position.toArray(), intensity:light.intensity})};
}
