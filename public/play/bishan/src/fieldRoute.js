import { makeVillageTreeLayer, treeArtEnabled } from './villageTreeArt.js';
import { createSceneryTextures } from './fieldScenery.js';
import { countryGround } from './countryGround.js';
import { addRiceRows, countryPlants } from './countryPlants.js';
import { addPaddyShoulders } from './paddyShoulders.js';
import { createFieldCreekWater } from './fieldCreekWater.js';
import { makeAlleyLight, makeGroveMoon, makeLookoutMoon } from './nightSceneLighting.js';
import { makeForestArt, makeForestMaterials } from './forestArt27.js';
import { beyondH04PaddyEdge, makeH04Ridges, makeH04Village } from './fieldVistaH04.js';
import { MOUNTAIN } from './mountainTrail.js';
import { makeOutdoorKit } from './ruralOutdoor.js';
import { addEastBankCut, addForestRidgeFloor, EAST_BANK_CUT, easeTerrain, mixTerrain, terrainArtEnabled, terrainLayerEnabled, terrainWeather } from './terrainArt.js';
import { createLeafRest, createLocalRain, RAIN_MOUNTS } from './terrainRain.mjs';
import { makeLookoutLandmarks } from './terrainLookout.js';
import { RIDGE_BASE, RIDGE_PATH, RIDGE_CUTS, RIDGE_STOPS, RIDGE_VIEWS, FIELD_MOUNTAIN_X, LOOKOUT_CAMERA,
  ridgeHeight, ridgeHalfWidth, buildRidgeScenery, buildLookoutLand, makeLookoutVillage } from './fieldRidge.js';

// 田路沿用独立出巷样段的地形与可视机位。人物、游戏钟和存档由主游戏管理。
const TAU = Math.PI * 2;
const clamp = (n,lo,hi) => Math.max(lo,Math.min(hi,n));
const mix = (a,b,t) => a+(b-a)*t;
export const FIELD_SLUICE_STOP = 31.35;
export const FIELD_BAMBOO_CUT = 35.4;
export const FIELD_BAMBOO_X = 43.45;
export const FIELD_FOOTBRIDGE_CUT = 47.3;
export const FIELD_FOOTBRIDGE_BANK = 50.0;
export const FIELD_FOOTBRIDGE_START = 50.4;
export const FIELD_FOOTBRIDGE_X = 51.65;
export const FIELD_FOOTBRIDGE_NORTH = 54.2;
export const FIELD_FOREST_CUT = 56.10;
export const FIELD_FOREST_X = 60.40;
export const FIELD_FALLEN_CUT = 62.15;
export const FIELD_FALLEN_X = 71.75;
export const FIELD_CLEARING_CUT = 73.00;
export const FIELD_ROOT_X = 75.08;
export const FIELD_CLEARING_X = 79.30;
const forestVisualEnd = 61.10, fallenVisualEnd = 72.45, clearingVisualEnd = RIDGE_BASE;
const rootHalfSpan = .39, rootRise = .105;
const footbridgeNorth = 53.4, footbridgeZ = -6.10, footbridgeY = .248, halfBridge = .575;
const northLandingY = .16, northLandingEnd = 54.66;
const routeStart = -8.65, routeEnd = FIELD_MOUNTAIN_X;
const visualStart = -10.25, bambooVisualEnd = 44.0;
const station = [-8.65,-0.92,3.30,8.25,18.1,FIELD_SLUICE_STOP,FIELD_BAMBOO_X,FIELD_FOOTBRIDGE_BANK,FIELD_FOOTBRIDGE_X,FIELD_FOOTBRIDGE_NORTH,FIELD_FOREST_X,FIELD_FALLEN_X,FIELD_CLEARING_X,...RIDGE_STOPS.map(s=>s.x)];
const labels = ['老墙巷','东桥头','石拱桥','田口','横田大埂','看水口','竹篱干埂','竹篱口','便桥南头','便桥','便桥北头','林路口','竹林转弯','林间干路','倒木旁','树根边','空地干石'];
const pathSets = [
  [-10.3,-2.7],[-7.6,-2.65],[-5.6,-1.72],[-3.1,-.32],[0,0],[6.6,0],
  [8.5,-.21],[11,-.80],[15,-1.68],[18,-1.7],[23,-.98],[29,-.7],[32.5,-.36],
  [34.5,-.72],[36.4,-1.47],[38.9,-2.45],[41.2,-3.35],[43.45,-3.74],[44.1,-3.78],
  [45.4,-4.13],[46.8,-4.89],[48.45,-5.79],[49.96,footbridgeZ],[footbridgeNorth,footbridgeZ],
  [northLandingEnd,footbridgeZ],[55.46,-6.42],[56.64,-7.02],[58.36,-7.70],[60.40,-7.67],[forestVisualEnd,-7.62],
  [62.85,-7.92],[64.50,-8.64],[66.45,-9.36],[68.45,-9.77],[70.20,-10.03],[71.75,-10.35],[fallenVisualEnd,-10.46],
  [73.90,-10.89],[75.48,-11.65],[77.20,-12.29],[79.30,-12.52],[clearingVisualEnd,-12.51],
  ...RIDGE_PATH,
];
const guide = {
  alley: { eye:[3.7,5.27,1.7], focus:[-5.45,.17,-1.55], span:6.25 },
  bridge:{ eye:[-2.4,6.35,11.4], focus:[3.1,0,.15], span:7.3 },
  field: { eye:[-9,6.15,14.95], focus:[17.0,.91,-.65], span:10.45 },
  dike:  { eye:[9,11.8,13.6], focus:[20.0,.3,-.35], span:11.6 },
  gate:  { eye:[23,7.9,10.5], focus:[29.15,.13,-.7], span:8.0 },
  bamboo:{ eye:[35.7,8.3,8.6], focus:[39.4,.12,-2.65], span:8.1 },
  footbridge:{ eye:[43.5,7.35,4.2], focus:[50.25,.02,-5.65], span:7.5 },
  forest:{ eye:[51.45,8.10,1.66], focus:[57.45,.12,-6.92], span:6.95 },
  fallen:{ eye:[61.08,8.26,-.76], focus:[67.08,.28,-9.34], span:7.60 },
  clearing:{ eye:[69.65,8.28,-2.92], focus:[75.65,.30,-11.50], span:7.60 },
  ...RIDGE_VIEWS,
};
function atStation(x) {
  if (x < -2.65) return 0;
  if (x < .68) return 1;
  if (x < 7.43) return 2;
  if (x < 13.9) return 3;
  if (x < 28.4) return 4;
  if (x < FIELD_BAMBOO_CUT) return 5;
  if (x < 41.2) return 6;
  if (x < FIELD_FOOTBRIDGE_CUT) return 7;
  if (x < FIELD_FOOTBRIDGE_START) return 8;
  if (x < footbridgeNorth) return 9;
  if (x < FIELD_FOREST_CUT) return 10;
  if (x < 57.34) return 11;
  if (x < FIELD_FALLEN_CUT) return 12;
  if (x < 68.20) return 13;
  if (x < FIELD_CLEARING_CUT) return 14;
  if (x < 77.77) return 15;
  return 16;
}
function viewFor(x) {
  if (x < -.42) return 'alley';
  if (x < 7.43) return 'bridge';
  if (x < 14.35) return 'field';
  if (x < 27.3) return 'dike';
  if (x < FIELD_BAMBOO_CUT) return 'gate';
  if (x < FIELD_FOOTBRIDGE_CUT) return 'bamboo';
  if (x < FIELD_FOREST_CUT) return 'footbridge';
  if (x < FIELD_FALLEN_CUT) return 'forest';
  if (x < FIELD_CLEARING_CUT) return 'fallen';
  if (x < RIDGE_CUTS.hollow) return 'clearing';
  if (x < RIDGE_CUTS.pass) return 'hollow';
  if (x < RIDGE_CUTS.lookout) return 'pass';
  if (x < RIDGE_CUTS.bend) return 'lookout';
  if (x < RIDGE_CUTS.descent) return 'bend';
  return 'descent';
}
function center(x) {
  for (let ix=1; ix<pathSets.length; ix++) {
    const [a,za] = pathSets[ix-1], [b,zb] = pathSets[ix];
    if (x <= b) {
      const t = clamp((x-a)/(b-a),0,1);
      return mix(za,zb,t*t*(3-2*t));
    }
  }
  return pathSets.at(-1)[1];
}
function routeY(x) {
  if (x > RIDGE_BASE) return ridgeHeight(x);
  if (x < 0) return 0;
  if (x > fallenVisualEnd) {
    const t=clamp((x-fallenVisualEnd)/5.2,0,1);
    const rootOffset=clamp(Math.abs(x-FIELD_ROOT_X)/rootHalfSpan,0,1);
    const rise=rootRise*Math.cos(rootOffset*Math.PI*.5)**2;
    return .420 + .066*t*t*(3-2*t) + rise;
  }
  if (x > forestVisualEnd) {
    const t=clamp((x-forestVisualEnd)/8.5,0,1);
    return .315+.105*t*t*(3-2*t);
  }
  if (x > northLandingEnd) {
    const t=clamp((x-northLandingEnd)/4.58,0,1);
    return northLandingY+.155*t*t*(3-2*t);
  }
  if (x >= footbridgeNorth) {
    const t=clamp((x-footbridgeNorth)/.58,0,1);
    return mix(footbridgeY,northLandingY,t*t*(3-2*t));
  }
  if (x >= FIELD_FOOTBRIDGE_START) return footbridgeY;
  if (x > FIELD_BAMBOO_X) {
    const t=clamp((x-FIELD_BAMBOO_X)/(FIELD_FOOTBRIDGE_START-FIELD_BAMBOO_X),0,1);
    return .118 + (footbridgeY-.118)*t*t*(3-2*t);
  }
  if (x > 6.6) {
    const t=clamp((x-32.35)/7.8,0,1);
    return .018+.10*t*t*(3-2*t);
  }
  return .018*(x/6.6) + .373 * Math.pow(Math.max(0,Math.sin(Math.PI*x/6.6)),1.18);
}
function width(x) {
  if (x > RIDGE_BASE) return ridgeHalfWidth(x);
  if (x < -1.3) return .86;
  if (x <= 7.55) return .775;
  if (x <= 32.35) return x > 28.4 ? .81 : .63;
  if (x > fallenVisualEnd) {
    return .74-.10*clamp((x-fallenVisualEnd)/1.6,0,1)+.23*clamp((x-76.95)/1.8,0,1);
  }
  if (x > forestVisualEnd) {
    const narrow=.24*clamp((x-forestVisualEnd)/2.25,0,1)+.06*clamp((x-67.45)/1.0,0,1);
    return .88-narrow+.16*clamp((x-70.90)/.85,0,1);
  }
  if (x > northLandingEnd) {
    const tight=clamp((x-northLandingEnd)/1.6,0,1);
    const turn=clamp((x-58.86)/1.54,0,1);
    return .81-.17*tight+.24*turn;
  }
  if (x >= footbridgeNorth) return halfBridge-.075+.31*clamp((x-footbridgeNorth)/.52,0,1);
  if (x >= FIELD_FOOTBRIDGE_START) return halfBridge-.075;
  if (x > FIELD_BAMBOO_X) {
    if (x > FIELD_FOOTBRIDGE_BANK) return halfBridge-.075 + .25*(FIELD_FOOTBRIDGE_START-x)/.4;
    return .72 + .16*Math.max(0,1-(x-FIELD_BAMBOO_X)/1.1);
  }
  return .81-.17*clamp((x-32.35)/1.5,0,1)+.24*clamp((x-41)/2.45,0,1);
}
function seeded(seed) {
  return () => {seed = (Math.imul(seed,1664525) + 1013904223)>>>0; return seed / 4294967296;};
}

export const FIELD_GATE = Object.freeze({ x:2.5, z:-5, halfWidth:.88 });
export const FIELD_YARD_APPROACH = Object.freeze({ x:2.625, z:-5.625 });
export const FIELD_YARD_LANDING = Object.freeze({ x:2.625, z:-4.375 });
export const FIELD_START = routeStart;
export const FIELD_END = routeEnd;
export const fieldZ = center;
export const fieldY = routeY;
export const fieldHalfWidth = width;
export const fieldFrame = viewFor;
export const fieldLabel = x => x < RIDGE_CUTS.hollow ? labels[atStation(x)]
  : RIDGE_STOPS[Object.keys(RIDGE_CUTS).indexOf(viewFor(x))].label;
export function nextFieldStop(x, direction) {
  const eps=.075;
  return direction>0 ? station.find(s=>s>x+eps) : station.findLast(s=>s<x-eps);
}
export function cleanFieldPos(p) {
  const x=Number.isFinite(p?.x) ? clamp(p.x,routeStart,routeEnd) : routeStart;
  return {x,z:center(x)};
}
export const fieldCamera = x => guide[viewFor(x)];
export function fieldStep(x, goal, metres) {
  const next=x+Math.sign(goal-x)*Math.min(Math.abs(goal-x),metres);
  const dx=next-x;
  const walked=Math.hypot(dx,routeY(next)-routeY(x),center(next)-center(x));
  return walked ? x+dx*Math.min(1,metres/walked) : next;
}

export function createFieldRoute(T, { world, huizhou, onSpur=()=>false, farmSpurs=[], outdoorKit, market, marketLink }) {
  const group=new T.Group(), land=new T.Group();
  group.name='bishan-field-route-trial';
  group.add(land);
  const rand = seeded(83);
  const detail = seeded(8943);
  const mat = (color,extra = {}) => new T.MeshStandardMaterial({color,roughness:1,...extra});
  const textures = createSceneryTextures(T);
  const soilKit=countryGround(T), plants=countryPlants(T);
  const palette = {
    dirt: mat('#e8dcb5',{map:textures.path}), alley: mat('#e9e4d6',{map:textures.path}),
    deck: mat('#f1f0ea',{map:textures.deck}), bank:soilKit.surface('bank',{color:'#a6a477'}),
    meadow:mat('#8e9c6a'), dryField:mat('#929d59'), wetField:mat('#819889'),
    creek:mat('#e6f0e1',{map:textures.water,roughness:.82}), bankRock:mat('#757e6b'),
    plaster:mat('#f4f0e4',{map:textures.wall}), plasterShade:mat('#dad7ca',{map:textures.wall}),
    slate:mat('#545e5c'), tiledRoof:mat('#e9eee3',{map:textures.roof}),
    stoneBase:mat('#e7e5d6',{map:textures.stone}), wood:mat('#574c37'),
    canal: soilKit.surface('water',{color:'#b9d5c5'}), reed:mat('#758b5c'),
    distantWalls:mat('#cbd0bf'), distantStone:mat('#888c78'),
  };
  const unitBox = new T.BoxGeometry(1,1,1);
  function box(x,y,z,a,b,c,material,parent=land) {
    const mesh = new T.Mesh(unitBox,material);
    mesh.position.set(x,y,z); mesh.scale.set(a,b,c); parent.add(mesh);
    return mesh;
  }
  function rect(x0,x1,z0,z1,y,material,parent=land) {
    return box((x0+x1)/2,y-.009,(z0+z1)/2,x1-x0,.018,z1-z0,material,parent);
  }
  function ribbon(from,to,sides,material,zside=null,parent=land,top=routeY) {
    const ps=[], uv=[], is=[];
    const n=Math.ceil((to-from)/.15);
    for (let i=0;i<=n;i++) {
      const x=mix(from,to,i/n), z=center(x), y=top(x);
      const [l,r]=sides(x);
      ps.push(x,y,z+l, x,y,z+r);
      uv.push(i/n,0, i/n,1);
      if(i) {
        const b=(i-1)*2;
        is.push(b,b+1,b+2,b+1,b+3,b+2);
      }
    }
    const g = new T.BufferGeometry();
    g.setAttribute('position',new T.Float32BufferAttribute(ps,3));
    g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
    g.setIndex(is); g.computeVertexNormals();
    const mesh=new T.Mesh(g,material);
    if (zside) mesh.name=zside;
    parent.add(mesh); return mesh;
  }
  const collision=[];
  const blockers=[];
  const ghost = new T.MeshBasicMaterial({visible:false,side:T.DoubleSide});
  const roadSurface = [[visualStart,0,palette.alley],[0,6.6,palette.deck],[6.6,6.83,palette.dirt],
    [6.83,FIELD_FOOTBRIDGE_START,ghost]];
  for (const [from,to,m] of roadSurface) collision.push(ribbon(from,to,x=>[-width(x),width(x)],m,'walkable ground'));
  const shoulder=addPaddyShoulders(T,land,plants,{center,width,routeY,spurs:farmSpurs});
  const walkGuide = ribbon(routeStart,routeEnd,x=>[-width(x),width(x)],ghost,'walk hit');
  if (terrainArtEnabled) {
    const {from,to,landward}=EAST_BANK_CUT;
    rect(-23,.18,-65,from,-.135,palette.meadow);
    rect(-23,landward,from,to,-.135,palette.meadow);
    rect(-23,.18,to,20,-.135,palette.meadow);
    addEastBankCut(T,outdoorKit || makeOutdoorKit(T),land);
  } else rect(-23,.18,-65,20,-.135,palette.meadow);
  rect(6.43,49,-65,20,-.13,palette.meadow);
  const creekWater = createFieldCreekWater(T);
  land.add(creekWater.mesh);
  const creekBanks = [
    rect(-.37,.09,-56,18,-.29,palette.bankRock),
    rect(6.52,7.16,-56,18,-.29,palette.bankRock),
  ];
  const field = new T.Group(); land.add(field);
  const rowsL=[[7.25,14.55],[14.78,22.08],[22.34,30.86],[31.14,42.9],[43.2,52.2]];
  const strips=[[-53,-39],[-38.55,-27.4],[-26.92,-17],[-16.67,-10.1],[-9.78,-2.58],[-.08,7.02],[7.34,17.94],[18.25,31.5]];
  const fieldColors=['#a0a56f','#a9ab78','#939e66','#a0a47b','#a2ab68'].map(color=>soilKit.surface('loam',{color}));
  const wetColors=['#c1cbb4','#d2d3ac','#bbc9b6'].map(color=>soilKit.surface('water',{color}));
  const paddyPlots=[];
  const clearForCrop=(x,z,r)=>{
    const edge=Math.abs(z-center(x))-width(x);
    return edge<.33+r || onSpur(x,z,.90+r*.28)
      || Math.abs(x-30.98)<.405+r*.56&&z>-8.83&&z<-1.11
      || x>49.57 || (x>44.1&&edge<.69);
  };
  for (let j=0;j<strips.length;j++) for(let i=0;i<rowsL.length;i++) {
    const [x0,end]=rowsL[i], [z0,z1]=strips[j], x1=Math.min(end,49.9);
    const wet=(j+i)%3!==1, depth=-.104-(i%2)*.008;
    const m=wet?wetColors[(i+j*2)%wetColors.length]:fieldColors[(j*7+i)%5];
    const ground=rect(x0,x1,z0,z1,depth,m,field);
    ground.userData.isField=true;

    rect(x0-.104,x0+.09,z0,z1,-.072,palette.bank,field);
    rect(x0,x1,z1-.09,z1+.10,-.072,palette.bank,field);
    paddyPlots.push({x0,x1,z0,z1,y:depth-.014,dx:i>=3?.48:.43,dz:j<3?.62:.44,
      tint:1+(i+j*2)%4,growth:.85+((i*13+j*7)%5)*.064});
  }
  const nearBanks = new T.Group();land.add(nearBanks);
  for(const side of [-1,1]){
    const plot=ribbon(7.57,43.78,x=>side>0?[width(x)+.21,width(x)+1.29]:[-width(x)-1.22,-width(x)-.21],
      palette.wetField,'田埂旁稻根下的浅水',nearBanks,()=>-.097);
    plot.userData.isField=true;
  }
  // 原块的接边近处能见到两行错开的青稻，分水渠和干埂外围仍露湿土。
  paddyPlots.push({x0:7.73,x1:30.85,z0:-2.55,z1:-.085,y:-.107,dx:.405,dz:.435,tint:2,growth:1.04});
  const riceGroup=new T.Group();field.add(riceGroup);
  const riceCounts=addRiceRows(T,plants,riceGroup,paddyPlots,{blocked:clearForCrop,
    detail:(x,z)=>(x>25&&x<35.2&&Math.abs(z-center(x))<4.6)
        ||(x<21&&Math.abs(z-center(x))<2.9)||x>=35.2&&Math.abs(z-center(x))<2.2,
  });
  const bladeGeom = new T.BufferGeometry(), bladeVertices=[], bladeColors=[];
  for(const [angle, reach, high] of [[0,.13,.32],[1.75,.15,.29],[3.6,.11,.40],[5.1,.17,.25]]) {
    const u = Math.cos(angle), v = Math.sin(angle), base=.022, middle=reach*.48;
    const lowLeft=[v*base,0,-u*base], lowRight=[-v*base,0,u*base];
    const midLeft=[u*middle+v*.019,high*.76,v*middle-u*.019];
    const midRight=[u*middle-v*.019,high*.76,v*middle+u*.019];
    const tip=[u*reach,high,v*reach];
    bladeVertices.push(...lowLeft,...lowRight,...midLeft, ...lowRight,...midRight,...midLeft, ...midLeft,...midRight,...tip);
    for(const light of [.53,.53,.90,.53,.90,.90,.90,.90,1.08]) bladeColors.push(light,light,light);
  }
  bladeGeom.setAttribute('position', new T.Float32BufferAttribute(bladeVertices,3));
  bladeGeom.setAttribute('color', new T.Float32BufferAttribute(bladeColors,3));
  bladeGeom.computeVertexNormals();
  const dummy = new T.Object3D(), color = new T.Color();
  const channel = box(30.98,-.078,-4.65,.61,.05,8.2,palette.canal);
  channel.name='田心侧沟';
  box(18.3,.18,-2.62,.032,.55,.037,palette.wood);
  box(18.3,.48,-2.62,.045,.115,.047,mat('#9e6247'));

  // A longitudinal walkway and an open arch. The lower opening is not a plane over the water.
  function archBottom(x) {
    const u=clamp((x-3.3)/2.68,-1,1);
    return Math.sqrt(Math.max(0,1-u*u))*.84-.62;
  }
  const archMaterial = mat('#e3e5de',{map:textures.dampStone,side:T.DoubleSide});
  const vaultMaterial = mat('#737e76',{side:T.DoubleSide});
  const vaultVertices=[], vaultIndices=[];
  for (const side of [-1,1]) {
    const v=[], uv=[], ind=[];
    const seg=56;
    for(let i=0;i<=seg;i++) {
      const x=i/seg*6.6,y=routeY(x);
      // A thin structural top keeps the arch skin below the stone walking surface.
      const low=Math.min(y-.065,archBottom(x));
      v.push(x,y-.015,side*.767,x,low,side*.767);
      uv.push(i/seg,(y+.605)/.99, i/seg,(low+.62)/.99);
      if (side===1) {
        vaultVertices.push(x,low,-.767,x,low,.767);
        if (i) { const a=(i-1)*2; vaultIndices.push(a,a+1,a+2,a+1,a+3,a+2); }
      }
      if(i) {const a=(i-1)*2;ind.push(a,a+2,a+1,a+1,a+2,a+3);}
    }
    const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(v,3));
    g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(ind);g.computeVertexNormals();
    const face=new T.Mesh(g,archMaterial);face.name='桥腹旧石灰缝';land.add(face);
  }
  const vault=new T.BufferGeometry();vault.setAttribute('position',new T.Float32BufferAttribute(vaultVertices,3));
  vault.setIndex(vaultIndices);vault.computeVertexNormals();
  land.add(new T.Mesh(vault,vaultMaterial));
  const bridgeStoneColors=['#f4f2e4','#dedfd6','#d3dcc9','#efebdd','#e9e5d1'];
  const bridgeMats=bridgeStoneColors.map(c=>mat(c,{map:textures.stone}));
  for(let i=0;i<22;i++) for(const s of [-1,1]) {
    const x=i*.3+.15, z=s*.72,y=routeY(x)+.045;
    const cap=box(x,y,z,.275,.12,.16,bridgeMats[(i*5+s+8)%bridgeMats.length]);
    blockers.push(cap);
    const slope=(routeY(x+.065)-routeY(x-.065))/.13; cap.rotation.z=Math.atan(slope);
  }
  for(const x of [-.53,6.92]) for(const z of [-.68,.68]) {
    const stone=box(x,.126,z,.30,.245,.23,bridgeMats[z>0?1:2]);
    stone.rotation.y = z > 0 ? -.05:.09;
  }

  const thinMarks=new T.Group();land.add(thinMarks);
  const lineBatches = {};
  function line(points, colorHex) {
    const batch=lineBatches[colorHex] ||= [];
    for(let i=1;i<points.length;i++) batch.push(...points[i-1],...points[i]);
  }
  for(let i=0;i<75;i++){
    const x=7.85+rand()*24,z=center(x)+(rand()-.5)*1.01,l=.022+rand()*.10;
    if(x>bambooVisualEnd-l) continue;
    line([[x,.024,z],[x+l,.024,z+.015]],'#96835f');
  }
  // 水纹改由水面材质绘制；留出旧的随机步数，岸石与远景仍落在同一位置。
  for(let i=0;i<64*3;i++) rand();
  for(const [colorHex,points] of Object.entries(lineBatches)) {
    const geom=new T.BufferGeometry();
    geom.setAttribute('position',new T.Float32BufferAttribute(points,3));
    thinMarks.add(new T.LineSegments(geom,new T.LineBasicMaterial({color:colorHex})));
  }
  const bankStone = new T.IcosahedronGeometry(1,0);
  const banks = new T.InstancedMesh(bankStone,mat('#fff'),105);
  for(let i=0;i<105;i++){
    const x=i%2===0?.05+rand()*.38:6.46+rand()*.39,z=-27+rand()*52;
    dummy.position.set(x,-.22,z);dummy.rotation.set(.1,rand()*TAU,.2);dummy.scale.set(.13+rand()*.22,.06+rand()*.18,.11+rand()*.34); dummy.updateMatrix(); banks.setMatrixAt(i,dummy.matrix);
    banks.setColorAt(i,color.set(i%3?'#848978':'#aaa695'));
  }land.add(banks);

  function house(x,z,w,d,h,steps,parent=land) {
    const near = parent === land;
    const walls=box(x,h/2-.065,z,w,h,d,near?palette.plaster:palette.distantWalls,parent);
    if(parent===land) blockers.push(walls);
    box(x,.115,z,w+.04,.32,d+.04,near?palette.stoneBase:palette.distantStone,parent);
    const height=.39*d, slope=Math.atan(height/(d/2));
    for(const q of [-1,1]){
      const roof=box(x,h+height*.50-.03,z+q*d*.25,w+.22,.102,Math.hypot(height,d*.5)+.17,near?palette.tiledRoof:palette.slate,parent);
      roof.rotation.x=q*slope;
      if(parent===land) blockers.push(roof);
    }
    if (near) box(x,h+height+.04,z,w+.13,.085,.13,palette.slate,parent);
    if(steps) {
      const side=x-w/2+.027;
      for(const [len,high] of [[d+.045,.36],[d*.69,.63],[d*.37,.92]]) {
        box(side,h+high*.5-.052,z,.18,high,len,near?palette.plasterShade:palette.distantWalls,parent);
        for(const q of [-1,1]) box(side,h+high-.034,z+q*(len/2-.06),.243,.081,.19,palette.slate,parent);
        if(len<d*.40) box(side,h+high-.024,z,.244,.068,len+.045,palette.slate,parent);
      }
    }
    if(z>-.4&&x<0) {
      box(x-.42,.75,z-d*.5-.006,.81,1.58,.012,palette.stoneBase,parent);
      box(x-.42,.72,z-d*.5-.008,.72,1.53,.017,palette.wood,parent);
      box(x+.56,1.23,z-d*.5-.012,.43,.40,.02,palette.wood,parent);
    }
  }
  // Alley built to reveal the route rather than block its main path.
  house(-8.25,.20,3.32,3.15,1.79,true);
  house(-5.2,2.10,3.05,3.08,1.80,true);
  house(-2.13,1.27,1.10,1.20,1.42,false);
  house(-8.82,-5.15,3.02,2.3,1.44,true);
  house(-5.2,-4.66,3.2,2.5,1.78,true);
  // 距地的木门和木窗让人看得出墙高；门槛和窗沿都在原本可走的巷路之外。
  const alleyOak=mat('#5b4c38'),alleyDark=mat('#454536'),alleyGrain=mat('#685641'),alleyFitting=mat('#7b7153');
  function laneDoor(x,z,high) {
    const y=high*.5;
    box(x,y,z,.81,high,.045,palette.stoneBase);
    box(x,y-.055,z+.029,.65,high-.11,.026,alleyOak);
    for(const delta of [-.187,-.058,.072,.202]){
      box(x+delta,y-.06,z+.043,.011,high-.14,.003,alleyDark);
    }
    for(const beam of [-.245,.21]){
      box(x,y+beam,z+.052,.66,.050,.024,alleyGrain);
    }
    box(x+.19,y-.026,z+.068,.048,.062,.021,alleyFitting);
    box(x,.030,z+.111,.91,.075,.23,palette.stoneBase);
  }
  function gableShutter(x,z,y,w,h) {
    box(x,y,z,.064,h+.106,w+.118,palette.stoneBase);
    box(x+.041,y,z,.035,h,w,alleyDark);
    for(const side of [-1,1]){
      box(x+.063,y,z+side*w*.245,.030,h*.89,w*.46,alleyOak);
    }
    for(const dy of [-.12,.11]){
      box(x+.091,y+h*dy,z,.025,.031,w*.92,alleyGrain);
    }
    box(x+.067,y-h*.53,z,.16,.048,w+.11,palette.stoneBase);
  }
  laneDoor(-5.86,-3.392,1.59);
  const nightAlley=makeAlleyLight(T), groveMoon=makeGroveMoon(T), lookoutMoon=makeLookoutMoon(T);
  land.add(nightAlley,groveMoon.group);
  gableShutter(-3.59,-4.80,1.00,.39,.38);
  gableShutter(-3.66,2.08,1.05,.51,.43);
  gableShutter(-6.58,.19,1.11,.44,.34);
  box(-6.4,.44,.05,4.35,.91,.21,palette.plasterShade);
  box(-6.4,.90,.05,4.34,.07,.27,palette.slate);
  box(-7.03,.19,-3.55,3.43,.397,.235,palette.stoneBase);
  box(-3.14,.14,-1.66,.26,.26,.31,palette.stoneBase);
  box(-1.73,.14,-1.83,.23,.25,.35,palette.stoneBase);
  for(let k=0;k<8;k++) {
   const q=rect(-3.8+k*.31,-3.49+k*.31,-1.06,-.96,-.03,palette.bankRock);q.rotation.y=(rand()-.5)*.07;
  }
  const remote=new T.Group();group.add(remote);
  const originalHills=new T.Group(), originalHomes=new T.Group();
  remote.add(originalHills,originalHomes);
  const hill=new T.SphereGeometry(1,19,11);
  function mound(x,y,z,a,b,c,matr,parent=remote) {
   const mesh=new T.Mesh(hill,matr);mesh.position.set(x,y,z);mesh.scale.set(a,b,c);parent.add(mesh);
  }
  for(const [x,y,z,a,b,c,k] of [
   [69,-4,-22,13,10.8,15,'#729583'],[65,-5,-42,12,12,20,'#6e947e'],
   [91,-5,-39,22,14,24,'#83a998'],[76,-5,-62,17,11,20,'#80a298'],
   [76,-5,8,17,10.2,26,'#83a891'],[24,-3,-58,17,9,23,'#819e80'],
   [40,-3,-66,17,12,19,'#91aea1'],[-18,-4,-28,17,8,16,'#8c9f80'],
   [77,-5,26,19,9.5,18,'#8ea991']
  ]) mound(x,y+1.5,z,a,b*.76,c,mat(k,{flatShading:true}),originalHills);
  for(let i=0;i<11;i++){
   const x=42+rand()*8,z=-17+rand()*22;
   const w=.85+rand()*.56,d=.68+rand()*.43,h=.51+rand()*.31;
   // 低屋仍在田边，让开新桥头的溪与干路。
   const shoreZ = x>=48.3 && z>-11 && z<4 ? (z<-.4?-11.9-(z+11)*.35:4.8+z*.25)
     : x>44.1 && Math.abs(z-center(x))<1.7 ? center(x)+(z>=center(x)?2.1:-2.1) : z;
   house(x,shoreZ,w,d,h,i%3===0,originalHomes);
  }
  const edgeTrees=[],useTreeArt=treeArtEnabled();
  for(let i=0;i<14;i++){
    const x=-14+rand()*9,z=i<7?-11+rand()*5:4.8+rand()*4.5;
    const h=.45+rand()*.88, a=.47+rand()*.16,b=.41+rand()*.21,c=.57+rand()*.13;
    if(useTreeArt)edgeTrees.push({x,y:0,z,h:h*1.37+b,crown:(a+c)/2,form:'field',detail:'mid'});
    else {
      box(x,h*.58,z,.13,h*1.16,.15,palette.wood);
      mound(x,h*1.37,z,a,b,c,mat(i%2?'#617951':'#72844f',{flatShading:true}));
    }
  }
  if(useTreeArt)remote.add(makeVillageTreeLayer(T,edgeTrees,{name:'树木-桥外树桩'}));
  const ivyGeo=new T.IcosahedronGeometry(1,0);
  for(const x of [6.1,6.39]) for(let i=0;i<10;i++){
    const sprig=new T.Mesh(ivyGeo,palette.reed);
    sprig.position.set(x-.11*(i/9),routeY(x)-.037-i*.049,.802+rand()*.05);
    sprig.scale.set(.056,.045,.048);land.add(sprig);
  }


  const entryGaps=[-7.9,-7.55,-7.2,-6.85,-6.5,-6.15];
  for (const x of entryGaps) rect(x,x+.16,center(x)+.64,center(x)+.76,.016,palette.stoneBase);
  // 在原水板后接干埂，沿用取景和点地系统。这里的浅田是布景，不是走面。
  const wetEdge=soilKit.surface('water',{color:'#acbe9d'});
  const wornBamboo=mat('#9c975e');
  const shadedBamboo=mat('#716e45');
  const rope=mat('#574837');
  const paddyEdge=ribbon(33.1,43.85,()=>[1.05,1.83],wetEdge,'竹篱干埂旁的浅田',land,()=>-.077);
  blockers.push(paddyEdge);

  const rod = new T.CylinderGeometry(.029,.034,1,6);
  function bamboo(from,to,material=wornBamboo) {
    const a=new T.Vector3(...from), b=new T.Vector3(...to), delta=b.clone().sub(a);
    const mesh=new T.Mesh(rod,material);
    mesh.position.copy(a).lerp(b,.5);
    mesh.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),delta.clone().normalize());
    mesh.scale.y=delta.length();
    land.add(mesh);
    blockers.push(mesh);
    return mesh;
  }
  const fencePosts=[35.12,36.31,37.56,38.8,40.04,41.24,42.47,43.32];
  const postZ=x=>center(x)-width(x)-.35;
  function fenceY(x,y){ return routeY(x)-.05+y; }
  for(let i=0;i<fencePosts.length;i++){
    const x=fencePosts[i],z=postZ(x),next=fencePosts[i+1];
    bamboo([x,fenceY(x,0),z],[x+.022,fenceY(x,.77),z+.014],i%3===0?shadedBamboo:wornBamboo);
    for(const y of [.27,.53]){
      box(x,fenceY(x,y),z,.079,.031,.085,rope);
      if(next) bamboo([x-.045,fenceY(x,y),z+.034],[next+.033,fenceY(next,y),postZ(next)+.034],i%2?shadedBamboo:wornBamboo);
    }
  }
  const braceX=35.12, braceFoot=34.68;
  bamboo([braceFoot,fenceY(braceFoot,.015),postZ(braceFoot)-.17],
    [braceX,fenceY(braceX,.62),postZ(braceX)+.015],shadedBamboo);
  const endPost=43.32;
  bamboo([42.78,fenceY(42.78,.015),postZ(42.78)-.22],
    [endPost,fenceY(endPost,.61),postZ(endPost)+.022],shadedBamboo);
  // 岸边两丛矮叶标出尽头，右边留足一人掉头的干面。
  const boundaryLeaf=new T.IcosahedronGeometry(1,0);
  const boundaryGreen=[mat('#6d8254',{flatShading:true}),mat('#829457',{flatShading:true})];
  for(const [i,x] of [41.55,42.02,42.81,43.60,44.12,44.44].entries()){
    const z=postZ(Math.min(x,43.45))-.47-(i%3)*.27;
    const b=new T.Mesh(boundaryLeaf,boundaryGreen[i%2]);
    b.position.set(x,.30+(i%3)*.07,z);
    b.scale.set(.42+(i%2)*.19,.37+(i%3)*.07,.43);
    land.add(b);
    blockers.push(b);
  }
  // 便桥沿原桥板走到北头土肩，尽头仍在同一处水边。
  const upstreamWater = rect(50.04,53.73,-22,13,-.108,palette.creek);
  upstreamWater.name='便桥下的浅溪';
  blockers.push(upstreamWater);
  rect(48.7,50.15,-17,8,-.060,palette.bank);
  rect(53.62,64,-20,13,-.008,palette.meadow);
  rect(49.22,50.40,footbridgeZ-1.06,footbridgeZ+1.06,.117,palette.bankRock);
  rect(53.50,northLandingEnd,footbridgeZ-.86,footbridgeZ+.86,northLandingY-.045,palette.bank);
  ribbon(footbridgeNorth,northLandingEnd,x=>[-width(x)-.05,width(x)+.05],palette.dirt,'北桥头干土');
  for(const side of [-1,1]) {
    const ps=[], faces=[];
    for(let i=0;i<=14;i++){
      const x=mix(footbridgeNorth,northLandingEnd,i/14);
      const z=footbridgeZ+side*(width(x)+.05);
      ps.push(x,routeY(x)-.002,z,x,-.008,z+side*.09);
      if(i){const a=(i-1)*2; faces.push(a,a+1,a+2,a+1,a+3,a+2);}
    }
    const edge=new T.BufferGeometry();
    edge.setAttribute('position',new T.Float32BufferAttribute(ps,3));
    edge.setIndex(faces);edge.computeVertexNormals();
    land.add(new T.Mesh(edge,mat('#a49a62',{side:T.DoubleSide})));
  }
  const slab = mat('#a8ac9d'), curb = mat('#83897e'), oldAccent=mat('#b5b8ab');
  const span=footbridgeNorth-FIELD_FOOTBRIDGE_START;
  const mid=(FIELD_FOOTBRIDGE_START+footbridgeNorth)/2;
  box(mid,footbridgeY-.097,footbridgeZ,span,.194,halfBridge*2,slab);
  // walkGuide 已覆盖桥板和北岸可落脚的内侧，土肩尽头不加入点地面。
  // 桥面点选只取中间的干面。护边或水面挡在前面时，不把点击转到背后的路上。
  for(const side of [-1,1]){
    const rail=box(mid,footbridgeY+.029,footbridgeZ+side*(halfBridge-.034),span,.064,.068,curb);
    blockers.push(rail);
  }
  for (const x of [FIELD_FOOTBRIDGE_START+.06,51.43,52.41]){
    box(x,footbridgeY+.001,footbridgeZ,.018,.003,halfBridge*2-.136,oldAccent);
  }
  for(const x of [50.42,53.38]) {
    box(x,.028,footbridgeZ,.31,.25,1.18,palette.bankRock);
    for(const side of [-1,1]) box(x-.035,.135,footbridgeZ+side*.55,.18,.114,.24,palette.stoneBase);
  }
  const bridgeRandom=seeded(14026);
  const shallowReeds = new T.InstancedMesh(bladeGeom,mat('#829563',{side:T.DoubleSide}),36);
  for(let i=0;i<36;i++){
    const bankX=i%2===0?49.97+bridgeRandom()*.15:53.64+bridgeRandom()*.37;
    const z=footbridgeZ+(i%4<2?-1:1)*(1.25+bridgeRandom()*3.8);
    dummy.position.set(bankX,-.045,z);
    dummy.scale.set(.8,.78+bridgeRandom()*.49,.85);
    dummy.rotation.set(0,bridgeRandom()*TAU,0);
    dummy.updateMatrix(); shallowReeds.setMatrixAt(i,dummy.matrix);
  }
  land.add(shallowReeds);

  const forestProps=[], forestHide=[], forestSurfaces=[];
  const markForest = (mesh, kind) => { forestSurfaces.push([mesh,kind,mesh.material]); return mesh; };
  // 北桥头原土肩保留。新路只在现有草地接到 27 的第一处干转弯。
  // 远端虽有一点露土，不进 walkGuide，也不作为可点击的路面。
  rect(63.98,69,-15.5,1.8,-.009,palette.meadow);
  markForest(ribbon(northLandingEnd,forestVisualEnd,x=>[-width(x)-.05,width(x)+.05],palette.dirt,'竹林转弯的露土'),'road');
  const forestEarth=mat('#91855d',{side:T.DoubleSide});
  for(const sign of [-1,1]){
    const pos=[], faces=[];
    for(let i=0;i<=46;i++){
      const x=mix(northLandingEnd,forestVisualEnd,i/46);
      const z=center(x)+sign*(width(x)+.05);
      const spread=.40+.07*Math.sin(i*.7);
      pos.push(x,routeY(x)-.002,z, x,-.009,z+sign*spread);
      if(i){const a=(i-1)*2; faces.push(a,a+1,a+2,a+1,a+3,a+2);}
    }
    const cheek=new T.BufferGeometry();
    cheek.setAttribute('position',new T.Float32BufferAttribute(pos,3));
    cheek.setIndex(faces);cheek.computeVertexNormals();
    land.add(markForest(new T.Mesh(cheek,forestEarth),'shoulder'));
  }

  const stalk = new T.CylinderGeometry(.033,.041,1,7);
  const dullBamboo = mat('#727e46');
  const fernGreen = mat('#68794a');
  const bambooTip = new T.IcosahedronGeometry(1,0);
  const bind = mat('#493b2a');
  function stem(x,z,h,lean=0,bound=false) {
    forestProps.push({kind:'bamboo', x,z,h,bound});
    const bottom=new T.Vector3(x,.007,z), top=new T.Vector3(x+lean,h,z+.024);
    const axis=top.clone().sub(bottom), length=axis.length();
    const m=new T.Mesh(stalk,dullBamboo);
    m.position.copy(bottom).lerp(top,.5);
    m.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),axis.normalize());
    m.scale.y=length;
    land.add(m);blockers.push(m);forestHide.push(m);
    for(const t of [.23,.44,.67,.84]){
      const ring=new T.Mesh(stalk,bound&&t===.44?bind:fernGreen);
      ring.position.copy(bottom).lerp(top,t);
      ring.quaternion.copy(m.quaternion);
      ring.scale.setScalar(bound&&t===.44?1.26:1.09);
      ring.scale.y=bound&&t===.44?.067:.018;
      land.add(ring);forestHide.push(ring);
    }
  }
  const forestRandom=seeded(27026);
  for(const [x,off,h,bound] of [
    [55.82,-1.34,1.85,true],[56.04,-1.66,1.66,false],[56.22,-1.87,2.19,false],
    [57.51,-1.60,2.25,false],[57.83,-1.96,2.00,false],[58.07,-2.19,2.52,false],
    [59.2,-1.84,2.17,false],[59.39,-1.57,2.35,false],[59.54,-2.22,2.06,false],
    [60.09,-1.93,2.33,false],[60.30,-1.72,2.16,false],[60.58,-2.28,2.54,false],
    [58.08,2.56,.86,false],[58.32,2.71,1.27,false],[60.54,1.93,1.42,false],
  ]){
    const lean=(forestRandom()-.25)*.16;
    if(onSpur(x,center(x)+off))continue;
    stem(x,center(x)+off,h,lean,bound);
    const z=center(x)+off;
    for(let i=0;i<2;i++){
      const leaf=new T.Mesh(bambooTip,fernGreen);
      leaf.position.set(x+.13+forestRandom()*.15,h*.83+i*.21,z+(forestRandom()-.5)*.51);
      leaf.scale.set(.24,.070,.21);
      leaf.rotation.z=.28*(i?1:-1);
      land.add(leaf);forestHide.push(leaf);
    }
  }
  const understory = new T.InstancedMesh(bladeGeom,mat('#78864d',{side:T.DoubleSide}),34);
  for(let i=0;i<34;i++){
    const x=55.4+forestRandom()*5.5;
    const sign=i%3===0?1:-1;
    dummy.position.set(x,.014,center(x)+sign*(1.08+forestRandom()*.98));
    const scale=onSpur(dummy.position.x,dummy.position.z)?0:.48+forestRandom()*.46;
    dummy.scale.set(scale,scale,scale);
    dummy.rotation.set(0,forestRandom()*TAU,0);
    dummy.updateMatrix();understory.setMatrixAt(i,dummy.matrix);
  }
  land.add(understory);forestHide.push(understory);
  // 撤掉 27 原来的临时横竹，保留转弯和原落脚。延续 28 的露土，倒木放在路右侧。
  const forestGround=rect(62.0,81.5,-24.8,3.0,-.012,palette.meadow);
  forestGround.name='28 路外林地';
  markForest(ribbon(forestVisualEnd,fallenVisualEnd,x=>[-width(x)-.025,width(x)+.025],palette.dirt,'倒木左边的露土'),'road');
  for(const side of [-1,1]) {
    const vertices=[], faces=[];
    for(let i=0;i<=56;i++){
      const x=mix(forestVisualEnd,fallenVisualEnd,i/56);
      const z=center(x)+side*(width(x)+.024);
      vertices.push(x,routeY(x)-.002,z, x,-.009,z+side*(.40+.07*Math.sin(i*.51)));
      if(i){const a=(i-1)*2;faces.push(a,a+1,a+2,a+1,a+3,a+2);}
    }
    const edge=new T.BufferGeometry();
    edge.setAttribute('position',new T.Float32BufferAttribute(vertices,3));
    edge.setIndex(faces);edge.computeVertexNormals();
    land.add(markForest(new T.Mesh(edge,forestEarth),'shoulder'));
  }

  // 倒木是几何占位，不绑定拾取或任何动作；干窄路的最小整宽为 1.12 m。
  const bark=mat('#6c5c46',{flatShading:true}), rootBark=mat('#695846',{flatShading:true}), endGrain=mat('#ab9471');
  const dampWood=mat('#827355');
  function woodBetween(a,b,r0,r1,material,parent=land){
    const p=new T.Vector3(...a), q=new T.Vector3(...b);
    const v=q.clone().sub(p);
    const m=new T.Mesh(new T.CylinderGeometry(r1,r0,v.length(),9),material);
    m.position.copy(p).lerp(q,.5);
    m.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),v.normalize());
    parent.add(m);return m;
  }
  const a=[68.56,.244,center(68.56)+.97], b=[70.95,.263,center(70.95)+1.15];
  blockers.push(markForest(woodBetween(a,b,.21,.26,bark),'bark'));
  const front=[a[0]-.015,a[1]+.004,a[2]-.001];
  blockers.push(markForest(woodBetween(front,a,.195,.197,endGrain),'cut'));
  forestHide.push(woodBetween([front[0]-.006,front[1],front[2]],front,.107,.109,dampWood));
  for(const [x,y,z] of [[71.23,.125,center(71.23)+.99],[71.30,.091,center(71.30)+1.49],[70.91,.10,center(70.91)+1.87]]){
    blockers.push(markForest(woodBetween(b,[x,y,z],.084,.030,rootBark),'bark'));
  }
  blockers.push(markForest(woodBetween([69.52,.27,center(69.52)+1.05],[69.57,.476,center(69.57)+1.37],.080,.025,rootBark),'bark'));

  const groveLeaf=[mat('#657751',{flatShading:true}),mat('#718050',{flatShading:true})];
  for(const [i,[x,off,h]] of [[63.4,-2.03,1.45],[66.0,-2.04,1.72],[67.25,-2.01,1.50],[69.73,-2.22,1.55],[71.86,-1.63,1.23],[72.24,1.95,.88]].entries()){
    const z=center(x)+off;
    const treeStem=woodBetween([x,-.009,z],[x+.061,h-.24,z],.080,.045,rootBark);
    blockers.push(treeStem);forestHide.push(treeStem);forestProps.push({kind:'grove',x,z,h});
    for(let k=0;k<3;k++){
      const leaf=new T.Mesh(bambooTip,groveLeaf[(i+k)%2]);
      leaf.position.set(x+(k-1)*.37,h+.06*(k%2),z-.13+k*.16);
      leaf.scale.set(.53,.37,.49);land.add(leaf);forestHide.push(leaf);
    }
  }
  const leafGround=new T.InstancedMesh(new T.BoxGeometry(1,1,1),mat('#fff'),46);
  const leafRng=seeded(28027);
  for(let i=0;i<46;i++){
    const x=61.6+leafRng()*10.15, side=i%2?1:-1;
    dummy.position.set(x,.005,center(x)+side*(width(x)+.46+leafRng()*.63));
    dummy.scale.set(.09+leafRng()*.10,.013,.056+leafRng()*.042);
    dummy.rotation.set(0,leafRng()*TAU,0);dummy.updateMatrix();leafGround.setMatrixAt(i,dummy.matrix);
    leafGround.setColorAt(i,color.set(i%5<3?'#938653':'#a39662'));
  }
  land.add(leafGround);forestHide.push(leafGround);
  // 从 28 原干土续到空地边；旧临时枝条退出路线，不挪原停点或倒木。
  rect(81.48,90,-24.8,-2.4,-.013,palette.meadow);
  markForest(ribbon(fallenVisualEnd,clearingVisualEnd,x=>[-width(x)-.025,width(x)+.025],palette.dirt,'根边到空地的干土'),'road');
  for (const side of [-1,1]) {
    const vertices=[], faces=[];
    for(let i=0;i<=38;i++){
      const x=mix(fallenVisualEnd,clearingVisualEnd,i/38);
      const z=center(x)+side*(width(x)+.024);
      vertices.push(x,routeY(x)-.004,z, x,-.010,z+side*(.36+.04*Math.sin(i*.67)));
      if(i){const a=(i-1)*2;faces.push(a,a+1,a+2,a+1,a+3,a+2);}
    }
    const cheek=new T.BufferGeometry();
    cheek.setAttribute('position',new T.Float32BufferAttribute(vertices,3));
    cheek.setIndex(faces);cheek.computeVertexNormals();
    land.add(markForest(new T.Mesh(cheek,forestEarth),'shoulder'));
  }
  // 横根的顶面参与脚底高度；根在路中的露木和干土一样可点，只有两端伸出路外。
  markForest(ribbon(FIELD_ROOT_X-.165,FIELD_ROOT_X+.17,x=>[-width(x),width(x)],rootBark,
    '贴地横根露出的一截',land,x=>routeY(x)+.004),'root');
  for(const side of [-1,1]){
    const x=FIELD_ROOT_X;
    const z=center(x), w=width(x);
    blockers.push(markForest(woodBetween([x-.025,routeY(x)-.09,z+side*(w+.011)],
      [x-.33,.09,z+side*(w+.71)],.072,.029,rootBark),'bark'));
  }
  const dryRock=new T.Mesh(new T.CylinderGeometry(.37,.48,.27,7),mat('#a9a79a',{flatShading:true}));
  dryRock.position.set(79.0,.572,center(79.0)+1.45);
  dryRock.scale.set(1.14,.78,1.02);
  dryRock.rotation.y=.23;
  dryRock.name='空地边的干石';
  markForest(dryRock,'rock');
  // 岩石脚下的土坡延伸到坡肩，石头不悬在路外草面上。
  const rockFoot=new T.Mesh(new T.CylinderGeometry(.43,.61,.47,7),forestEarth);
  rockFoot.position.set(dryRock.position.x,.231,dryRock.position.z);
  rockFoot.scale.x=1.15;
  markForest(rockFoot,'shoulder');
  land.add(rockFoot,dryRock);blockers.push(rockFoot,dryRock);
  for(const [i,[x,offset,h]] of [[73.62,-1.78,1.85],[74.84,-1.86,2.05],[76.26,2.45,1.25],[77.45,-2.87,1.52],[79.75,-2.28,1.84],[79.56,2.66,1.18]].entries()){
    const z=center(x)+offset;
    const treeStem=woodBetween([x,-.008,z],[x+.055,h-.26,z],.076,.037,rootBark);
    blockers.push(treeStem);forestHide.push(treeStem);forestProps.push({kind:'grove',x,z,h});
    for(let j=0;j<3;j++){
      const leaves=new T.Mesh(bambooTip,groveLeaf[(i+j)%2]);
      leaves.position.set(x+(j-1)*.36,h+(j%2)*.11,z-.23+j*.23);
      leaves.scale.set(.58,.36,.47);land.add(leaves);forestHide.push(leaves);
    }
  }
  const shoulderEnd=98.1;
  buildRidgeScenery(T,{center,y:routeY,width,ribbon,rect,mat,textures,land,collision,blockers,
    bench:MOUNTAIN.bench});
  let forestRain;
  if(terrainArtEnabled) {
    const kit=outdoorKit || makeOutdoorKit(T);
    const groundY=(x,off)=>{
      const dist=Math.max(0,Math.abs(off)-width(x));
      const cut=Math.max(-.09,routeY(x)-dist*.62-.027-dist*.026)+.019;
      const slope=x<90 ? Math.max(-.006,cut) : cut;
      return mixTerrain(-.006,slope,easeTerrain((x-76.6)/3.4));
    };
    addForestRidgeFloor(T,kit,land,{center,width,start:74.1,end:shoulderEnd,groundY});
    const leafX=70.35, leafZ=center(leafX)+width(leafX)+.99;
    forestRain=createLocalRain(T,'forest');
    const catchLeaf=createLeafRest(T,RAIN_MOUNTS.forest);
    forestRain.root.add(catchLeaf);
    forestRain.root.position.set(leafX,.005,leafZ);
    forestRain.root.rotation.y=.13;
    forestRain.root.scale.set(.64,.72,.64);
    forestRain.setWeather(terrainWeather);
    forestRain.sample(0);
    land.add(forestRain.root);
  }
  // 望田时才显示坡下的阿公家与更远的两道山；沿路仍看原来的干土和旧桥。
  const outlook=makeLookoutVillage(T,world,textures,huizhou);
  group.add(outlook.group);
  const landmarks=terrainArtEnabled&&market&&marketLink?makeLookoutLandmarks(T,outdoorKit,{
    market,marketLink,eye:LOOKOUT_CAMERA.eye,archBottom,routeY,footbridge:{span,mid,y:footbridgeY,z:footbridgeZ,width:halfBridge*2+.023},
  }):null;
  const vistaGroup=buildLookoutLand(T,mat,landmarks);
  if(landmarks)vistaGroup.add(landmarks.group);
  rect(-147,102,-135,105,-.59,mat('#819077'),vistaGroup);
  const ridgeMoon = new T.HemisphereLight('#a9c1e0','#71766b',0);
  group.add(vistaGroup,ridgeMoon);
  vistaGroup.add(lookoutMoon);
  outlook.group.visible=vistaGroup.visible=false;
  let lookoutLamp=false;
  let forestLayer, forestPaint, forestOn=false;
  function setForestArt(on) {
    if (!!on===forestOn) return;
    if (on && !forestLayer) {
      forestPaint=makeForestMaterials(T);
      forestLayer=makeForestArt(T,{center,width,routeY,props:forestProps,palette:forestPaint,cutLeaf:landmarks?.footbridgeSight});
      land.add(forestLayer);
    }
    forestOn=!!on;
    forestLayer.visible=forestOn;
    forestHide.forEach(mesh=>{mesh.visible=!forestOn;});
    forestSurfaces.forEach(([mesh,kind,base])=>{
      mesh.material=!forestOn?base:kind==='cut'
        ? [forestPaint.bark,forestPaint.end,forestPaint.end] : forestPaint[kind];
    });
  }
  setForestArt(terrainLayerEnabled('forestArt'));
  let chosenVista = new URLSearchParams(globalThis.location?.search || '').get('h04Vista') === '1';
  let currentView, skyColor, village, ridges;
  function updateFieldVista() {
    const active = chosenVista && currentView === 'field';
    if (active && !village) {
      village = makeH04Village(T, textures);
      ridges = makeH04Ridges(T);
      remote.add(village, ridges.group);
    }
    originalHills.visible = originalHomes.visible = !active;
    plants.hideDistant(active,beyondH04PaddyEdge);
    if (village) {
      village.visible = ridges.group.visible = active;
      if (active && skyColor) ridges.setSky(skyColor);
    }
  }
  function setVistaView(key, sky) {
    if (key === currentView && skyColor?.equals(sky)) return;
    currentView = key;
    skyColor = sky?.clone();
    updateFieldVista();
  }
  function setVistaEnabled(on) {
    chosenVista = !!on;
    updateFieldVista();
  }
  // 田埂保留干土色。湿田和水渠夜里接天光，冷暖仍能分清水田和走面。
  const nightMaterials=[
    [palette.wetField,'#a5c5c0'],[palette.dryField,'#879465'],[palette.canal,'#a9c9cc'],
    ...wetColors.map(m=>[m,'#adc7b5']),
    [fieldColors[0],'#7a9073'],[fieldColors[1],'#809777'],[fieldColors[2],'#748a6f'],
    [fieldColors[3],'#75918c'],[fieldColors[4],'#858e6e'],
  ].map(([m,night])=>[m,m.color.clone(),new T.Color(night)]);
  let previousNight;
  function setNightLook(on) {
    if (previousNight===on) return;
    previousNight=on;
    nightAlley.visible=on;
    lookoutMoon.visible=on;
    groveMoon.set(on,currentView);
    for(const [m,day,night] of nightMaterials) m.color.copy(on?night:day);
  }
  return {group, setVistaView, setVistaEnabled, setForestArt, setNightLook, showFarHills(show) { remote.visible=show; },
    updateCreek: creekWater.update, splashCreek: creekWater.splash,
    tickPlants(t,run){plants.tick(t,run);},
    fieldFinish: {riceCounts,shoulder,vegetationTriangles:plants.triangles},
    hitCreek(ray) {
      const wet = creekWater.hit(ray);
      if (!wet) return null;
      const occluder = ray.intersectObjects([walkGuide,...collision,...blockers,...creekBanks,banks],false)[0];
      return occluder && occluder.distance < wet.distance-.012 ? null : wet;
    },
    setRidgeView(show) { outlook.group.visible=vistaGroup.visible=show; },
    setNightFrame(key) { groveMoon.set(previousNight,key); },
    setRidgeLight(night, on) { lookoutLamp=outlook.setLamp(night, terrainArtEnabled ? night&&on : night); },
    setRidgeNightFill(on) { ridgeMoon.intensity=on ? .34 : 0; },
    describeRidge() {
      return {visible:outlook.group.visible,lamp:lookoutLamp,window:outlook.windowPoint()?.toArray(),landmarks:landmarks?.anchors};
    },
    updateRain(seconds,enabled) {
      if(!forestRain)return;
      forestRain.root.visible=enabled;
      if(enabled)forestRain.sample(seconds);
    },
    describeForestRain:()=>forestRain?.audit(),
    hit(ray) {
    const on=ray.intersectObjects([walkGuide,...collision],false)[0];
    if (!on || ray.intersectObjects(blockers,false)[0]?.distance < on.distance-.015) return null;
    return cleanFieldPos(on.point);
  }};
}
