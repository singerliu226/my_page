import { GARDEN_BEDS } from './cropLayout.js';
import { CROPS } from './cropLife.js';
export { GARDEN_BEDS } from './cropLayout.js';

const SOIL_Y = 0.096;
const ROWS = [-0.24, 0.24];
const SPOTS = ROWS.flatMap(z => [-0.44, 0, 0.44].map(x => [x, z]));
const ignoreRaycast = () => {};

// 扁薄叶片有小弧度，主脉略高于两侧。用实例颜色变化叶色，避免为每片叶子建材质。
function leafGeometry(THREE) {
  const strips = [
    [0, .04, 0], [.18, .31, .21], [.42, .49, .33], [.66, .43, .31], [.86, .23, .22], [1, .005, .15],
  ];
  const vertices = strips.flatMap(([z, width, curve]) => [
    -width, curve, z, 0, curve + Math.min(.16, width * .42), z, width * .92, curve * .92, z,
  ]);
  const indices = [];
  for (let i = 0; i < strips.length - 1; i++) {
    const j = i * 3;
    indices.push(j, j + 3, j + 1, j + 1, j + 3, j + 4, j + 1, j + 4, j + 2, j + 2, j + 4, j + 5);
  }
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(vertices, 3));
  geometry.setIndex(indices);
  geometry.computeVertexNormals();
  return geometry;
}

export function makeCropScene(THREE) {
  const group = new THREE.Group();
  group.name = 'yard-garden';
  const beds = new Map();
  const scenes = new Map();
  const notPickable = (obj) => { obj.raycast = ignoreRaycast; return obj; };
  const cube = new THREE.BoxGeometry(1, 1, 1);
  const pebble = new THREE.IcosahedronGeometry(1, 0);
  const dome = new THREE.SphereGeometry(1, 12, 6);
  const stalk = new THREE.CylinderGeometry(0.62, 1, 1, 5);
  const blade = leafGeometry(THREE);
  const tapered = new THREE.CylinderGeometry(.85,.12,1,9);
  const color = new THREE.Color();
  const dummy = new THREE.Object3D();
  const material = new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: .92 });
  const plantMaterial = new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: .82, side: THREE.DoubleSide });
  const dirtMaterials = [
    new THREE.MeshStandardMaterial({ color: '#77513a', roughness: .98 }),
    new THREE.MeshStandardMaterial({ color: '#59432f', roughness: .95 }),
  ];
  const furrowMaterials = [
    new THREE.MeshStandardMaterial({ color: '#8c6043', roughness: .98 }),
    new THREE.MeshStandardMaterial({ color: '#6b4b34', roughness: .95 }),
  ];

  function instances(name, geo, instancesMaterial, placements, pickable = false) {
    const mesh = new THREE.InstancedMesh(geo, instancesMaterial, placements.length);
    mesh.name = name;
    for (let i = 0; i < placements.length; i++) {
      const { x, y, z, sx, sy, sz, tint, yaw = 0, pitch = 0, roll = 0 } = placements[i];
      dummy.position.set(x, y, z);
      dummy.rotation.set(pitch, yaw, roll, 'YXZ');
      dummy.scale.set(sx, sy, sz);
      dummy.updateMatrix();
      mesh.setMatrixAt(i, dummy.matrix);
      if (tint) mesh.setColorAt(i, color.set(tint));
    }
    mesh.instanceMatrix.needsUpdate = true;
    if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
    mesh.computeBoundingSphere();
    return pickable ? mesh : notPickable(mesh);
  }

  const onSoil = (x, y, z, sx, sy, sz, tint, extras = {}) => ({
    x, y: SOIL_Y + y, z, sx, sy, sz, tint, ...extras,
  });

  function seedStage() {
    return instances('seeds', pebble, material, SPOTS.flatMap(([x, z], n) => [
      onSoil(x - .035, .026, z + .009, .022, .012, .017, '#bd9562', { yaw: n }),
      onSoil(x + .023, .024, z - .015, .018, .011, .019, '#d9b784', { yaw: n + 2 }),
    ]));
  }

  function makePlant(crop, phase, bedNumber) {
    if(crop!=='greens'&&crop!=='tomato')return makeVariety(crop,phase,bedNumber);
    const greens = crop === 'greens';
    const sprout = phase === 'sprout';
    const ripe = phase === 'ready';
    const vegetative = new THREE.Group();
    vegetative.name = `${crop}-${phase}`;
    const stems = [], leaves = [], fruits = [], collars = [];
    const palette = greens ? ['#638642', '#547a39', '#759950', '#416033'] : ['#5d863b', '#426a38', '#789544', '#395d31'];
    SPOTS.forEach(([x, z], n) => {
      const yaw = n * 2.3 + bedNumber * .61;
      const base = .035;
      const height = sprout ? .070 + (n % 3) * .009 : greens ? (ripe ? .165 : .105) : (ripe ? .355 : .235);
      const length = sprout ? .106 : greens ? (ripe ? .242 : .169) : (ripe ? .207 : .16);
      stems.push(onSoil(x, base + height / 2, z, sprout ? .011 : .017, height, sprout ? .011 : .016, '#6d8b40'));
      const count = sprout ? 2 : greens && ripe ? 7 : 5;
      for (let j = 0; j < count; j++) {
        const upper = sprout || j % 2 === 0;
        const offset = upper ? .92 : .64;
        const turn = yaw + j * (sprout ? 2.75 : 2.37);
        const leafLength = length * (j % 3 === 0 ? .88 : 1);
        leaves.push(onSoil(x, base + height * offset, z, leafLength * (sprout ? .47 : greens ? .55 : .36), leafLength * .63, leafLength,
          palette[(j + n + Number(ripe)) % palette.length], { yaw: turn, pitch: upper ? -.23 : .15, roll: (j % 3 - 1) * .19 }));
      }
      if (!greens && !sprout) {
        leaves.push(onSoil(x, base + height, z, length * .31, length * .63, length * .62, '#7d984b', { yaw: yaw + 1.2, pitch: -.48 }));
      }
      if (!greens && ripe) {
        for (let j = 0; j < 2; j++) {
          const turn = yaw + j * 2.35;
          const fx = x + Math.cos(turn) * .109, fz = z + Math.sin(turn) * .109;
          const y = base + height * (j === 0 ? .69 : .56);
          fruits.push(onSoil(fx, y, fz, .054, .051, .054, n % 3 === 0 && j === 0 ? '#c17c3b' : j === 0 ? '#b64b32' : '#d56e42', { yaw: turn }));
          collars.push(onSoil(fx, y + .048, fz, .028, .012, .026, '#526d34'));
        }
      }
    });
    vegetative.add(instances('stems', stalk, material, stems), instances('leaves', blade, plantMaterial, leaves));
    if (fruits.length) vegetative.add(instances('tomatoes', dome, material, fruits), instances('calyx', pebble, material, collars));
    return vegetative;
  }

  function makeVariety(crop,phase,bedNumber){
    const root=new THREE.Group();root.name=`${crop}-${phase}`;
    const sprout=phase==='sprout',ripe=phase==='ready';
    const stems=[],leaves=[],fruit=[],tips=[],poles=[],flowers=[],kernels=[];
    const positions=crop==='pumpkin'?[[-.30,0],[.30,0]]:crop==='corn'?[[-.30,-.23],[.30,-.23],[-.30,.23],[.30,.23]]:SPOTS;
    const greens=['#4c753f','#6f8f49','#829b57','#40643c'];
    for(const [n,[x,z]]of positions.entries()){
      const turn=n*2.34+bedNumber*.37;
      let height=sprout? .075:crop==='corn'?(ripe? .79:.49):crop==='cucumber'?(ripe? .51:.34):crop==='pepper'?(ripe? .37:.25):crop==='eggplant'?(ripe? .34:.23):.11;
      stems.push(onSoil(x,.018+height/2,z,sprout? .010:crop==='corn'? .028:.016,height,sprout? .010:.016,'#7c9751'));
      const count=sprout?2:crop==='pumpkin'?7:crop==='radish'?6:crop==='corn'?5:5;
      for(let k=0;k<count;k++){
        const yaw=turn+k*2.399,low=crop==='pumpkin'||crop==='radish';
        let len=sprout? .085:crop==='corn'? .32:crop==='pumpkin'? .25:crop==='eggplant'? .205:crop==='cucumber'? .18:crop==='radish'? .19:.128;
        if(!ripe&&!sprout)len*=.77;
        const broad=crop==='corn'? .18:crop==='eggplant'? .65:crop==='pumpkin'? .82:crop==='cucumber'? .72:crop==='radish'? .34:.39;
        leaves.push(onSoil(x,.030+(sprout?height*.91:low? .055:height*(.40+.10*k)),z,len*broad,len*.5,len,
          greens[(k+n)%greens.length],{yaw,pitch:crop==='radish'?-.65:crop==='corn'?-.27:crop==='pumpkin'? .12:-.08,roll:(k%3-1)*.12}));
      }
      if(sprout)continue;
      if(crop==='radish'){
        if(ripe)fruit.push(onSoil(x,.057,z,.092,.172,.092,'#eadfc8',{yaw:turn,roll:.035*(n%2?1:-1)}));
        else tips.push(onSoil(x,.021,z,.044,.035,.044,'#b6c58d'));
      }else if(crop==='corn'){
        tips.push(onSoil(x,height+.044,z,.012,.104,.012,'#b7a56a'));
        if(ripe){
          const fx=x+.050,fz=z+.026,earY=height*.64;
          fruit.push(onSoil(fx,earY,fz,.059,.167,.056,'#c5a74c',{roll:-.21}));
          tips.push(onSoil(fx-.041,earY-.030,fz+.012,.036,.160,.035,'#77964b',{roll:.26}));
          for(let row=0;row<8;row++)for(let col=0;col<5;col++){
            const a=col*Math.PI*2/5;
            kernels.push(onSoil(fx+Math.sin(a)*.047,earY-.124+row*.034,fz+Math.cos(a)*.048,.014,.017,.014,row%3?'#e3c35d':'#cfaf46'));
          }
        }
      }else if(crop==='cucumber'){
        if(n===0||n===2||n===3||n===5)poles.push(onSoil(x,.334,z+.05,.018,.668,.018,'#a18b54'));
        if(n===1||n===4)poles.push(onSoil(0,.645,z+.05,1.05,.018,.018,'#a18b54'));
        if(ripe)for(let k=0;k<2;k++){
          fruit.push(onSoil(x+(k?-.07:.07),height*(k? .55:.72),z-.055,.036,.122,.031,k?'#497949':'#3d6740',{roll:k? .16:-.18}));
          tips.push(onSoil(x+(k?-.075:.075),height*(k? .55:.72)-.12,z-.055,.014,.014,.014,'#c2ad56'));
        }else flowers.push(onSoil(x+.07,height*.66,z,.025,.022,.025,'#d8c365'));
      }else if(crop==='eggplant'){
        if(ripe)for(let k=0;k<2;k++){
          const fx=x+(k?-.07:.075),fz=z+(k? .055:-.035),y=height*(k? .49:.72);
          fruit.push(onSoil(fx,y,fz,.050,.100,.045,k?'#6d4c6e':'#53415f',{roll:k? .16:-.20}));
          tips.push(onSoil(fx,y+.091,fz,.041,.024,.037,'#6d8751'));
        }else flowers.push(onSoil(x+.055,height*.75,z,.027,.016,.026,'#a48aab'));
      }else if(crop==='pepper'){
        for(let k=0;k<(ripe?5:2);k++){
          const a=turn+k*1.8,fx=x+Math.sin(a)*.074,fz=z+Math.cos(a)*.074,y=height*(.50+(k%3)*.13);
          fruit.push(onSoil(fx,y,fz,.027,ripe? .100:.059,.025,ripe?(k%4?'#ba5641':'#d27d4b'):'#60834a',{roll:(k%2?1:-1)*.24}));
          tips.push(onSoil(fx,y+(ripe? .047:.030),fz,.016,.026,.015,'#657d47'));
        }
      }else if(crop==='pumpkin'){
        for(let k=0;k<3;k++)stems.push(onSoil(x+(k-1)*.09,.027,z+(k%2)*.11,.20,.009,.011,'#789348',{yaw:turn+k*.55}));
        if(ripe){
          for(let k=0;k<7;k++){
            const a=k*Math.PI*2/7;
            fruit.push(onSoil(x+Math.sin(a)*.065,.102,z+.015+Math.cos(a)*.065,.077,.105,.078,k%3?'#c68b4c':'#d19a57'));
          }
          tips.push(onSoil(x,.231,z+.015,.024,.060,.024,'#6b7950',{roll:.20}));
        }else flowers.push(onSoil(x+.07,.075,z-.10,.033,.020,.031,'#d5b15e'));
      }
    }
    root.add(instances('stems',stalk,material,stems),instances('leaves',blade,plantMaterial,leaves));
    if(fruit.length)root.add(instances(crop+'-produce',crop==='radish'||crop==='pepper'?tapered:dome,material,fruit));
    if(tips.length)root.add(instances('tips-and-husks',pebble,material,tips));
    if(poles.length)root.add(instances('small-bamboo-trellis',cube,material,poles));
    if(flowers.length)root.add(instances('flowers',pebble,material,flowers));
    if(kernels.length)root.add(instances('corn-kernels',dome,material,kernels));
    return root;
  }

  GARDEN_BEDS.forEach((bed, i) => {
    const { id, x, z, w, d } = bed;
    const mesh = new THREE.Group();
    const cultivated = new THREE.Group();
    const wild = new THREE.Group();
    mesh.add(cultivated, wild);
    cultivated.visible = !bed.needsTilling; wild.visible = !!bed.needsTilling;
    const target = new THREE.Mesh(new THREE.BoxGeometry(w,.08,d),new THREE.MeshBasicMaterial({visible:false}));
    target.position.y=.03; mesh.add(target);
    const tufts = instances('unturned-grass', cube, material, Array.from({length:14},(_,n)=>({
      x:((n*17)%23-11)*.047, y:.044+(n%3)*.009, z:((n*13)%17-8)*.045,
      sx:.022,sy:.072+(n%3)*.014,sz:.028,tint:n%2?'#7d8850':'#8b945c',yaw:n*.91
    })));
    const markers = instances('old-bed-stakes',cube,material,[-1,1].map(k=>({x:k*(w/2-.04),y:.075,z:-d/2+.02,sx:.038,sy:.15,sz:.035,tint:'#a08c65'})));
    wild.add(tufts,markers);
    mesh.name = id;
    mesh.userData.pickId = id;
    mesh.position.set(x, 0, z);
    const soil = new THREE.Mesh(cube, dirtMaterials[0]);
    soil.scale.set(w - .09, SOIL_Y, d - .09);
    soil.position.y = SOIL_Y * .5;
    soil.receiveShadow = true;
    const trim = instances('timber edging', cube, material, [
      { x: 0, y: .048, z: d / 2 - .034, sx: w, sy: .10, sz: .068, tint: '#91704e' },
      { x: 0, y: .054, z: -d / 2 + .034, sx: w, sy: .108, sz: .068, tint: '#896546' },
      { x: -w / 2 + .034, y: .050, z: 0, sx: .068, sy: .10, sz: d - .08, tint: '#a17b50' },
      { x: w / 2 - .034, y: .046, z: 0, sx: .068, sy: .094, sz: d - .08, tint: '#846344' },
    ], true);
    trim.receiveShadow = true;
    const pegs = instances('corner pegs', cube, material, [-1, 1].flatMap(sx => [-1, 1].map(sz => ({
      x: sx * (w / 2 - .051), y: .053, z: sz * (d / 2 - .05), sx: .097, sy: .106, sz: .085, tint: '#6e5239',
    }))));
    // 圆脊对应两排作物，靠边的小土块使畦面不像整块木板。
    const furrows = instances('soil rows', dome, furrowMaterials[0], ROWS.map((z, j) =>
      onSoil(.015 * (j ? -1 : 1), -.008, z, .616, .036, .131, null, { yaw: j ? -.012 : .012 })));
    const crumbs = instances('crumbled earth', pebble, material, Array.from({ length: 11 }, (_, j) => {
      const k = j + 13 * i;
      return onSoil(((k * 17) % 29 - 14) * .039, .004, ((k * 31) % 23 - 11) * .04,
        .022 + (k % 5) * .004, .01, .023 + (k % 3) * .008, k % 3 ? '#a47750' : '#634631', { yaw: k * .64 });
    }));
    const seed = seedStage();
    seed.visible = false;
    const crops = new Map();
    for (const crop of Object.keys(CROPS)) {
      for (const phase of ['sprout', 'leaf', 'ready']) {
        const plant = makePlant(crop, phase, i);
        plant.visible = false;
        cultivated.add(plant);
        crops.set(`${crop}:${phase}`, plant);
      }
    }
    cultivated.add(soil, trim, pegs, furrows, crumbs, seed);
    group.add(mesh);
    beds.set(id, mesh);
    scenes.set(id, { soil, furrows, seed, crops, cultivated, wild, active: null, wet: false });
  });

  function update(id, { phase, crop, open = true, watered = false }) {
    const current = scenes.get(id);
    if (!current) return;
    current.cultivated.visible = open; current.wild.visible = !open;
    const next = phase === 'sown' ? current.seed : current.crops.get(`${crop}:${phase}`) ?? null;
    if (current.active !== next) {
      if (current.active) current.active.visible = false;
      if (next) next.visible = true;
      current.active = next;
    }
    const wet = !!watered && phase !== 'empty' && phase !== 'ready';
    if (wet === current.wet) return;
    current.wet = wet;
    current.soil.material = dirtMaterials[Number(wet)];
    current.furrows.material = furrowMaterials[Number(wet)];
  }

  return { group, beds, update };
}
