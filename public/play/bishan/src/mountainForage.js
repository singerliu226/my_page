import { mountainGroundY } from './mountainTrail.js';

// 点位在近侧路肩，人物可以站在土路上伸手采到。
export const FORAGE_SPOTS = Object.freeze([
  { id:'forage-fruit', key:'wildFruit', x:-4.05, z:1.23, reach:.85, amount:2, verb:'摘野果' },
  { id:'forage-greens', key:'wildGreens', x:-3.15, z:.07, reach:.85, amount:2, verb:'采野菜' },
  { id:'forage-wood', key:'firewood', x:-1.50, z:-.36, reach:.85, amount:2, verb:'捡枯柴' },
  { id:'forage-shoot', key:'bambooShoot', x:-.10, z:-1.23, reach:.85, amount:1, verb:'挖山笋' },
  { id:'forage-mushroom', key:'mountainMushroom', x:2, z:-1.45, reach:.85, amount:1, verb:'采山菇' },
].map(Object.freeze));

function fruitBush({ batch, segment, pole, stone }, base, harvest) {
  const branches = [], leaves = [], fruit = [];
  for (const [x,y,z] of [[-.29,.39,.04],[.02,.56,-.05],[.28,.36,-.02]]) {
    segment(branches, [0,-.06,0], [x,y,z], .035, '#735038');
    leaves.push([x,y,z,.22,.17,.19,x,'#55703b'], [x-.05,y+.09,z,.16,.12,.16,x,'#87a043']);
    for (const [dx,dy,dz] of [[-.08,.03,.15],[.07,-.02,.16],[.02,.13,.12]]) {
      fruit.push([x+dx,y+dy,z+dz,.079,.082,.078,0,dy>0?'#ef5930':'#c73020']);
      fruit.push([x+dx-.02,y+dy+.045,z+dz+.055,.023,.016,.02,0,'#ffbf70']);
    }
  }
  batch(base,'山果枝',pole,branches);
  batch(base,'山果丛',stone,leaves,{shadows:true});
  batch(harvest,'红野果',stone,fruit);
  return .73;
}

function greens({ THREE, batch, stone, segment, pole }, base, harvest) {
  const leaves = [], veins = [], roots = [];
  for (const [x,z,s] of [[-.2,-.05,.9],[.18,-.03,1],[0,.16,.68]]) {
    roots.push([x,.025,z,.113,.066,.09,0,'#829740']);
    for (let i=0; i<7; i++) {
      const a = i * Math.PI * 2 / 7;
      const tip = new THREE.Vector3(.28*s*Math.cos(a),(.31+.10*(i%2))*s,.23*s*Math.sin(a));
      const rotation = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0,1,0),tip.clone().normalize());
      leaves.push([x+tip.x*.58,tip.y*.58,z+tip.z*.58,.108*s,tip.length()*.49,.065*s,
        rotation,['#59923a','#83b537','#aad049'][i%3]]);
      segment(veins,[x,0,z],[x+tip.x*.78,tip.y*.78,z+tip.z*.78+.06*s],.016*s,'#e1e297');
    }
  }
  batch(base,'野菜根',stone,roots);
  batch(harvest,'嫩菜叶',stone,leaves,{shadows:true});
  batch(harvest,'菜梗',pole,veins);
  return .45;
}

function firewood({ batch, segment, pole }, base, harvest) {
  const twigs = [], sticks = [];
  segment(twigs,[-.32,.036,.13],[.08,.05,-.19],.025,'#776045');
  segment(twigs,[.03,.03,.1],[.28,.045,.17],.024,'#8b6947');
  for (const [a,b] of [
    [[-.44,.07,-.18],[.35,.12,.18]], [[-.39,.08,.17],[.44,.16,-.15]],
    [[-.28,.15,.16],[.36,.2,-.03]], [[-.45,.18,-.03],[.22,.21,.12]],
  ]) {
    segment(sticks,a,b,.064,'#895331');
    for (const end of [a,b]) {
      const sign = end===a ? -1 : 1;
      segment(sticks,end,[end[0]+sign*.026,end[1],end[2]],.054,'#ecc489');
    }
  }
  segment(sticks,[-.25,.17,0],[-.38,.32,.09],.036,'#98633d');
  segment(sticks,[.05,.2,.09],[.24,.37,.05],.033,'#98633d');
  batch(base,'落枝',pole,twigs);
  batch(harvest,'枯柴',pole,sticks,{shadows:true});
  return .36;
}

function bamboo({ batch, pole, leaf, foliage }, base, harvest) {
  batch(base,'竹叶',leaf,[
    [-.16,0,-.09,.48,.39,.22,3.1,'#758239'], [.14,0,-.04,.36,.36,.27,-.35,'#788e3b'],
    [.14,0,.06,.22,.15,.14,.6,'#a0ac54'],
  ],{material:foliage});
  const sheaths = [];
  for (const [x,z,s] of [[-.16,.04,1],[.16,-.01,.68]]) {
    for (const [i,color] of ['#734336','#a46239','#cb8f46','#e5b94e','#a9b642'].entries()) {
      const r = (.192-i*.036)*s;
      sheaths.push([x+i*.009,(.04+i*.134)*s,z,r,.17*s,r,i*.5,color]);
    }
  }
  batch(harvest,'出土山笋',pole,sheaths,{shadows:true});
  return .69;
}

function mushrooms({ batch, stone, pole }, base, harvest) {
  const caps = [], stems = [], stumps = [];
  for (const [x,z,s] of [[-.21,.06,.73],[.03,-.1,1],[.24,.12,.62]]) {
    stems.push([x,.14*s,z,.076*s,.32*s,.075*s,0,'#f6dfac']);
    caps.push([x,.27*s,z,.202*s,.066*s,.202*s,0,'#efd096'],
      [x,.33*s,z,.217*s,.144*s,.218*s,0,'#b45c27'],
      [x-.04,.452*s,z+.03,.078*s,.021*s,.06*s,0,'#dc8b44']);
    stumps.push([x,.012,z,.066*s,.038*s,.066*s,0,'#d4bc8b']);
  }
  batch(base,'菇脚',stone,stumps);
  batch(harvest,'菇柄',pole,stems);
  batch(harvest,'山菇',stone,caps,{shadows:true});
  return .49;
}

const drawSpot = { wildFruit:fruitBush, wildGreens:greens, firewood, bambooShoot:bamboo, mountainMushroom:mushrooms };

export function makeMountainForage(kit) {
  const { THREE, box } = kit;
  const group = new THREE.Group();
  group.name = '山路边的山货';
  const hitMaterial = new THREE.MeshBasicMaterial({visible:false});
  const glint = new THREE.BufferGeometry();
  glint.setAttribute('position',new THREE.Float32BufferAttribute([
    0,.12,0, -.024,.025,0, -.095,0,0, -.024,-.025,0,
    0,-.12,0, .024,-.025,0, .095,0,0, .024,.025,0,
  ],3));
  glint.setIndex([0,1,7, 1,2,3, 3,4,5, 5,6,7, 1,3,5, 1,5,7]);
  const glintMaterial = new THREE.MeshBasicMaterial({color:'#fff3ae',side:THREE.DoubleSide});
  const pickTargets = FORAGE_SPOTS.map(spot => {
    const base = new THREE.Group(), harvest = new THREE.Group();
    base.position.set(spot.x,mountainGroundY(spot.x,spot.z),spot.z);
    base.rotation.y = -Math.PI*.75;
    base.name = spot.verb;
    group.add(base);
    base.add(harvest);
    harvest.userData.pickId = spot.id;
    const height = drawSpot[spot.key](kit,base,harvest);
    const shine = new THREE.Mesh(glint,glintMaterial);
    shine.position.set(.19,height+.13,.06);
    shine.rotation.x = -.44;
    shine.raycast = () => {};
    harvest.add(shine);
    const hit = new THREE.Mesh(box,hitMaterial);
    hit.scale.set(1.02,height+.28,.62);
    hit.position.y = height*.5;
    harvest.add(hit);
    return harvest;
  });
  function update(isPicked) {
    for (const target of pickTargets) target.visible = !isPicked(target.userData.pickId);
  }
  return { group, pickTargets, update };
}
