import { makeVillageTreeLayer, treeArtEnabled } from './villageTreeArt.js';
// 27–29 的可换美术层。走面、高度和点地仍由 fieldRoute 管。
const clamp = (x, a, b) => Math.min(b, Math.max(a, x));
const lerp = (a, b, t) => a + (b - a) * t;
const smooth = (a, b, x) => {
  const t = clamp((x - a) / (b - a), 0, 1);
  return t * t * (3 - 2 * t);
};
function seeded(seed) {
  return () => {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return seed / 4294967296;
  };
}
const noHit = () => {};
const material = (T, extra = {}) => new T.MeshStandardMaterial({
  color: '#fff', roughness: 1, ...extra,
});

function painted(T, name, width, height, fn) {
  const canvas = document.createElement('canvas');
  canvas.width = width; canvas.height = height;
  const c = canvas.getContext('2d');
  fn(c, width, height);
  const t = new T.CanvasTexture(canvas);
  t.name = name; t.colorSpace = T.SRGBColorSpace;
  t.wrapS = t.wrapT = T.RepeatWrapping;
  t.anisotropy = 4;
  return t;
}

function barkMap(T) {
  return painted(T, 'WO-old-bark', 128, 256, (c, w, h) => {
    const r = seeded(10828);
    c.fillStyle = '#82725b'; c.fillRect(0, 0, w, h);
    for (let i = 0; i < 54; i++) {
      const x = r() * w, d = .7 + r() * 3.3, offset = 3 + r() * 4;
      for (const shift of [-w, 0, w]) {
        c.strokeStyle = i % 3 ? 'rgba(53,47,38,.32)' : 'rgba(199,181,145,.30)';
        c.lineWidth = d; c.beginPath();
        for (let y = 0; y <= h; y += 8) {
          const sx = x + shift + offset * Math.sin(y / h * 2 * Math.PI + i * .53)
            + 1.5 * Math.sin(y / h * 6 * Math.PI + i * .17);
          if (y === 0) c.moveTo(sx, y); else c.lineTo(sx, y);
        }
        c.stroke();
      }
    }
    for (let i = 0; i < 620; i++) {
      c.fillStyle = i % 3 ? 'rgba(51,43,33,.13)' : 'rgba(209,193,152,.16)';
      c.fillRect(r() * w, r() * h, .6 + r() * 1.4, 1 + r() * 4);
    }
  });
}

function severedMap(T) {
  return painted(T, 'WO-exposed-endgrain', 192, 192, (c, w, h) => {
    const m = w / 2, n = h / 2;
    c.fillStyle = '#b7a17b'; c.fillRect(0, 0, w, h);
    const trace = (radius, phase) => {
      c.beginPath();
      for (let j = 0; j <= 72; j++) {
        const a = j / 72 * Math.PI * 2;
        const q = radius * (1 + .032 * Math.sin(a * 3 + phase) + .03 * Math.sin(a * 5 - phase));
        const x = m - 6 + q * Math.cos(a), y = n + 4 + q * .94 * Math.sin(a);
        if (j) c.lineTo(x, y); else c.moveTo(x, y);
      }
      c.closePath();
    };
    for (let k = 0; k < 14; k++) {
      trace(9 + 6.05 * k, k * .31);
      c.strokeStyle = k % 4 ? 'rgba(98,73,47,.35)' : 'rgba(91,70,43,.59)';
      c.lineWidth = k % 3 ? 1.2 : 2.0; c.stroke();
    }
    const r = seeded(1828);
    for (let i = 0; i < 5; i++) {
      const a = .22 + i * 1.23 + r() * .32;
      c.beginPath();
      for (let j = 0; j < 4; j++) {
        const d = 95 - j * (8 + i % 3 * 1.9), turn = a + (j % 2) * .023;
        if (!j) c.moveTo(m + Math.cos(turn) * d, n + Math.sin(turn) * d);
        else c.lineTo(m + Math.cos(turn) * d, n + Math.sin(turn) * d);
      }
      c.lineWidth = 1.5; c.strokeStyle = 'rgba(91,70,47,.72)'; c.stroke();
    }
  });
}

export function makeForestMaterials(T) {
  const soil = painted(T, 'WO-dry-path-grain', 256, 128, (c,w,h) => {
    const r=seeded(270029);
    c.fillStyle='#b3a381'; c.fillRect(0,0,w,h);
    for(let i=0;i<4600;i++){
      const x=r()*w,y=r()*h,a=.32+r()*1.83,b=.24+r()*.76;
      c.fillStyle=i%3?'rgba(99,84,61,.16)':'rgba(233,217,174,.35)';
      for(const dx of [0,-w])for(const dy of [0,-h])c.fillRect(x+dx,y+dy,a,b);
    }
  });
  soil.repeat.set(3,1);
  const shale=painted(T,'WO-dry-stone-grain',128,128,(c,w,h)=>{
    const r=seeded(2790);
    c.fillStyle='#a7a795';c.fillRect(0,0,w,h);
    for(let i=0;i<1180;i++){
      const x=r()*w,y=r()*h;
      c.fillStyle=i%4?'rgba(76,81,67,.17)':'rgba(238,230,201,.29)';
      c.fillRect(x,y,.6+r()*2.5,.5+r()*1.6);
    }
    for(let i=0;i<4;i++){
      const x=r()*w,y=r()*h;
      c.strokeStyle='rgba(212,210,185,.24)';c.lineWidth=.7+r()*1.1;
      c.beginPath();c.moveTo(x,y);c.lineTo(x+18,y-4);c.lineTo(x+33,y-11);c.stroke();
    }
  });
  const wood=barkMap(T);
  return {
    road: material(T, { color: '#e6d6b6', map: soil, emissive: '#58513d', emissiveIntensity: .085 }),
    shoulder: material(T, { color: '#9b895e', side: T.DoubleSide }),
    floor: material(T, { color: '#89916b' }),
    bark: material(T, { color: '#d3c9b3', map: wood }),
    end: material(T, { map: severedMap(T) }),
    root: material(T, { color: '#bcae91', map: wood }),
    rock: material(T, { color: '#e5e6d8', map: shale, roughness: .97 }),
  };
}

function leaves(T) {
  const pos = [];
  // 成束竹叶向外下弯，侧面仍能看出细长叶尖。
  for (const [i, [x, y, z, a, length, breadth]] of [
    [-.31,.01,-.15,-2.58,.52,.064], [-.17,.04,.10,2.25,.64,.073], [-.07,.10,-.23,-1.72,.54,.058],
    [0,.08,.06,1.21,.68,.083], [.15,.14,-.12,-.99,.59,.069], [.25,.07,.09,.40,.71,.082],
    [.34,.03,-.06,-.43,.54,.060], [.25,.12,.13,.95,.46,.055],
  ].entries()) {
    const dx = Math.cos(a) * length, dz = Math.sin(a) * length;
    const u = Math.sin(a) * breadth, v = -Math.cos(a) * breadth;
    const lift = .10 + i % 3 * .031;
    const b = [x, y, z], s = [x + dx * .43, y + lift, z + dz * .43], e = [x + dx, y - .08, z + dz];
    const l = [s[0] - u, s[1] - .024, s[2] - v], r = [s[0] + u, s[1] - .02, s[2] + v];
    pos.push(...b, ...l, ...s, ...b, ...s, ...r, ...s, ...l, ...e, ...s, ...e, ...r);
  }
  const g = new T.BufferGeometry();
  g.setAttribute('position', new T.Float32BufferAttribute(pos, 3));
  g.computeVertexNormals();
  return g;
}

function fernGeometry(T) {
  const p = [];
  for (let j = 0; j < 6; j++) {
    const a = j * Math.PI / 3 + (j % 2 ? .24 : 0), dx = Math.cos(a), dz = Math.sin(a);
    const length = .25 + (j % 3) * .047, height = .16 + (j % 2) * .08;
    const point = t => [length * t * dx, height * Math.sin(t * 2.12) + .016, length * t * dz];
    for (let i = 0; i < 5; i++) {
      const t = .14 + i * .145, b = point(t), c = point(t + .14);
      const w = .066 * Math.sin(Math.PI * t) + .022;
      for (const s of [-1, 1]) {
        const tip = [b[0] + .074 * dx - s * dz * w, b[1] - .015, b[2] + .074 * dz + s * dx * w];
        p.push(...b, ...c, ...tip);
      }
      p.push(b[0] - .007 * dz,b[1] - .002,b[2] + .007 * dx, ...c,
        b[0] + .007 * dz,b[1] - .002,b[2] - .007 * dx);
    }
    p.push(...point(.82), ...point(1), ...point(.92).map((v, i) => v + (i === 1 ? .012 : 0)));
  }
  const g = new T.BufferGeometry();
  g.setAttribute('position',new T.Float32BufferAttribute(p, 3));
  g.computeVertexNormals();
  return g;
}

const droughtPockets = [[59.0,-1.65,1.21,.65], [64.1,-1.62,1.57,.47], [67.45,1.91,1.47,.50],
  [70.4,1.55,1.25,.27], [74.0,-1.72,1.33,.44], [77.9,1.82,1.21,.57]];

export function makeForestArt(T, { center, width, routeY, props, palette, cutLeaf }) {
  const group = new T.Group();
  group.name = 'WO-forest-art-27-29';
  const random = seeded(762829);
  const up = new T.Vector3(0, 1, 0);
  const scratch = new T.Object3D(), color = new T.Color();
  const trunk = new T.CylinderGeometry(.72, 1, 1, 7);
  const crown = new T.IcosahedronGeometry(1, 1);
  const stone = new T.IcosahedronGeometry(1, 0);
  const flat = material(T, { flatShading: true });
  const double = material(T, { side: T.DoubleSide });
  const bark = palette.bark;
  const boughs = [], bambooStems = [], nodes = [], bambooLeaves = [], crowns = [], plants = [], looseLeaves = [], pebbles = [];
  const xz = (x, off) => [x, center(x) + off];
  const floorY = (x, z) => {
    const edge = width(x) + .050, off = Math.abs(z - center(x));
    return lerp(Math.max(.15, routeY(x) - .008), -.007, smooth(edge, edge + .43, off));
  };
  function instance(name, geometry, mat, rows) {
    const meshes = new T.InstancedMesh(geometry, mat, rows.length);
    meshes.name = name; meshes.raycast = noHit;
    rows.forEach(([x, y, z, sx, sy, sz, turn, tint], i) => {
      scratch.position.set(x, y, z); scratch.scale.set(sx, sy, sz);
      if (typeof turn === 'number') scratch.rotation.set(0, turn, 0); else scratch.quaternion.copy(turn);
      scratch.updateMatrix(); meshes.setMatrixAt(i, scratch.matrix);
      meshes.setColorAt(i, color.set(tint));
    });
    meshes.computeBoundingSphere();
    group.add(meshes);
  }
  function segment(list, a, b, r, tint) {
    const x = new T.Vector3(...a), v = new T.Vector3(...b).sub(x);
    const mid = x.addScaledVector(v, .5), turn = new T.Quaternion().setFromUnitVectors(up, v.clone().normalize());
    list.push([mid.x, mid.y, mid.z, r, v.length(), r, turn, tint]);
  }
  const greens = ['#687e53', '#7c8c56', '#83965e', '#9aab70'];
  const broad = ['#576e53', '#647954', '#75845a', '#899a64'];
  for (const p of props.filter(p => p.kind === 'bamboo')) {
    const spread = Math.min(.51, Math.abs(p.z - center(p.x)) - width(p.x) - .45);
    for (let j = 0; j < 4; j++) {
      const a = j * 2.05 + random() * .40, q = .09 + random() * Math.max(.05, spread);
      const x = p.x + Math.cos(a) * q, z = p.z + Math.sin(a) * q;
      const base = floorY(x,z) - .052;
      const h = p.h * (.88 + random() * .67), lean = .16 + random() * .38;
      const tip = [x + Math.cos(a) * lean, base + h, z + Math.sin(a) * lean];
      const b = [x, base, z], s = .036 + random() * .024;
      segment(bambooStems, b, tip, s, ['#75834a','#879356','#637746','#a0a570'][j]);
      for (let k = 1; k <= 5; k++) {
        const t = .12 + k * .139, y = base + h * t;
        const tone = p.bound && j === 1 && k === 3 ? '#69543d' : '#596c42';
        nodes.push([lerp(x,tip[0],t),y,lerp(z,tip[2],t),s * 1.03,.025,s * 1.03,0,tone]);
      }
      for (let k = 0; k < 3; k++) {
        const t = .60 + k * .145, turn = a + (k % 2 ? 1.74 : -.53);
        const size = .53 + random() * .38;
        bambooLeaves.push([lerp(x,tip[0],t) + Math.cos(turn) * .16, base + h * t,
          lerp(z,tip[2],t) + Math.sin(turn) * .16, size, size, size, turn, greens[(j+k)%greens.length]]);
      }
    }
  }

  const existing = props.filter(p => p.kind === 'grove');
  const backTree = [[58.03,-4.80,2.95],[60.4,-4.25,3.3],[63.55,-4.08,3.22],
    [66.65,-4.87,3.8],[70.5,-4.05,3.28],[74.03,-4.78,3.15],[77.33,-4.34,2.90],
    [80.8,-3.9,3.16],[81.7,3.6,2.64],[69.64,4.22,2.59],[63.5,3.65,2.61]];
  const trunks = [...existing, ...backTree.map(([x,off,h]) => ({x,z:center(x)+off,h,back:true}))];
  const vettedTrees=[];
  for (const [i, {x,z,h,back}] of trunks.entries()) {
    const y = floorY(x,z) - .014, size = back ? h : h * 1.31;
    vettedTrees.push({x,y,z,h:size*1.18,crown:(back?.98:.82)*(1+.16*(i%3)),
      form:'grove',clearanceSide:z>center(x)?-1:1,detail:back?'mid':'near',seed:31270+i*753});
    const tag = i % broad.length, lean = (random() - .5) * .29, right = z > center(x);
    const top = [x + lean, y + size * .90, z + lean * .48];
    segment(boughs, [x, y, z], top, .091 + .026 * (i % 3), '#8a795f');
    for (let k = 0; k < 4; k++) {
      const a = k * 1.93 + i * 1.03, side = Math.sin(a);
      const away = right ? (side > 0 ? 1 : .58) : (side < 0 ? 1 : .58);
      const r = (.45 + random() * .31) * away * (back ? 1.26 : 1);
      const c = [x + Math.cos(a) * r + lean, y + size * (.86 + (k % 2) * .11), z + side * r];
      segment(boughs, [x + lean * .4, y + size * .57, z], c, .031 + .008 * (k % 2), '#8c806a');
      const t = .67 + random() * .37;
      crowns.push([c[0],c[1] + .17,c[2],t, .34 + random() * .27, t * .78,a,broad[(tag + (k % 3)) % broad.length]]);
    }
    crowns.push([top[0] - .11, y + size * 1.08, top[2], .96, .49, .83, i * .67, broad[(tag+1)%4]]);
  }

  const browns = ['#a08d5a','#897b50','#aa8b59','#84764b','#b09868','#766d47'];
  const leafGeom = new T.BufferGeometry();
  leafGeom.setAttribute('position',new T.Float32BufferAttribute([
    -.072,0,0,-.009,.013,-.027,.069,.001,0,-.072,0,0,.069,.001,0,-.009,.012,.028,
  ],3));
  leafGeom.computeVertexNormals();
  for (let i = 0; i < 270; i++) {
    const x = 55.7 + random() * 24.6, side = i % 2 ? -1 : 1;
    const edge = width(x), off = side * (edge - .027 + Math.pow(random(),1.26) * 2.20);
    const z = center(x) + off;
    const a = (i % 5) * 1.38 + random() * 2;
    const v = .60 + random() * .74;
    looseLeaves.push([x,floorY(x,z)+.015,z,v,v,v,a,browns[i % browns.length]]);
    if (i % 9 === 0 && Math.abs(off) > edge + .51) {
      pebbles.push([x,floorY(x,z)+.014,z,.037+random()*.07,.032+random()*.044,.052+random()*.062,a,
        ['#8f9680','#a19982','#777c65'][i%3]]);
    }
  }
  for (const [x, off, length, breadth] of droughtPockets) {
    for (let i=0;i<13;i++) {
      const u=x+(random()-.5)*length, s=off+(random()-.5)*breadth;
      const z=center(u)+s, size=.56+random()*.51;
      if(Math.abs(s)<width(u)+.53)continue;
      plants.push([u,floorY(u,z)+.011,z,size,size,size,random()*6.28,greens[(i+3)%greens.length]]);
    }
  }
  const fern = fernGeometry(T);
  instance('WO-竹秆',trunk,flat,bambooStems);
  instance('WO-竹节与旧绑痕',trunk,flat,nodes);
  instance('WO-竹叶',leaves(T),double,bambooLeaves);
  if(treeArtEnabled()) group.add(makeVillageTreeLayer(T,vettedTrees,{name:'树木-林路阔叶',cutLeaf}));
  else{
    instance('WO-阔叶枝干',trunk,bark,boughs);
    instance('WO-错落树冠',crown,flat,crowns);
  }
  instance('WO-林缘蕨',fern,double,plants);
  instance('WO-土肩落叶',leafGeom,double,looseLeaves);
  instance('WO-碎石',stone,flat,pebbles);

  // 林地斑块随真实土肩落下，中线不盖在走面上。到空地留出一小块浅色干地。
  const ps = [], cs = [];
  for (const sign of [-1, 1]) {
    const points = [], step = .36, start = 54.7;
    const columns = [.48,.69,.96,1.35,1.98,2.84,4.12,6.0,8.2];
    const tones = ['#717c54','#7c845c','#849268','#929466','#a19b71'];
    for (let i = 0; i < 74; i++) {
      const x = Math.min(81.35,start + step * i);
      points.push(columns.map((w,j) => {
        const off = width(x)+.065 + w + (j > 1 ? .09 * Math.sin(i * .48 + j * .61) : 0);
        const p = xz(x,sign*off);
        const y = -.002;
        const opening = Math.exp(-((x-78.4)*(x-78.4)/7.1 + (off-1.5)*(off-1.5)/1.9));
        const shade = clamp(.5 + .25*Math.sin(i*.265+j*.87) + .13*Math.cos(i*.53-j*.77) + opening*.61,0,1);
        const index = shade*(tones.length-1), k = Math.min(tones.length-2,Math.floor(index));
        const c = new T.Color(tones[k]).lerp(new T.Color(tones[k+1]),index-k);
        const opacity=[0,.45,.82,.92,.91,.85,.72,.47,0][j]
          * smooth(54.7,56.5,x) * (1-smooth(79.6,81.32,x));
        return {p:[x,y,p[1]],c,opacity};
      }));
    }
    for (let i=1;i<points.length;i++) for (let j=1;j<columns.length;j++) {
      const a=points[i-1][j-1],b=points[i][j-1],c=points[i-1][j],d=points[i][j];
      for(const v of [a,b,c,b,d,c]){ps.push(...v.p);cs.push(v.c.r,v.c.g,v.c.b,v.opacity);}
    }
  }
  const patch = new T.BufferGeometry();
  patch.setAttribute('position',new T.Float32BufferAttribute(ps,3));
  patch.setAttribute('color',new T.Float32BufferAttribute(cs,4));
  patch.computeVertexNormals();
  const ground = new T.Mesh(patch,material(T,{side:T.DoubleSide,vertexColors:true,transparent:true,depthWrite:false}));
  ground.name='WO-林床与空地'; ground.raycast=noHit; group.add(ground);
  return group;
}
