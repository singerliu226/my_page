import { RIDGE_YARD_MOUTH } from './fieldRidge.js';
import { mountainGroundY } from './mountainTrail.js';
import { addRearYardTerrain, noise, terrainArtEnabled } from './terrainArt.js';

// 与原 31 号山路使用同一转接：院内和山脚各有一步缓冲，沿原干地可折返。
export const REAR_PATH_SIGN = Object.freeze({ id: 'rear-path-sign', x: 10.67, z: 8.75 });
export const REAR_YARD_LANDING = Object.freeze({ x: 9.875, z: 9.625 });
export const REAR_MOUNTAIN_LANDING = Object.freeze({ x: -5.625, z: 2.625 });

const { x: mouthX, z: mouthZ, halfWidth } = RIDGE_YARD_MOUTH;
const edge = mouthZ + .13;

export function pointsPastRearMouth(x, z) {
  return Math.abs(x-mouthX) < halfWidth && z >= mouthZ - .18;
}

export function restoreRearYardFooting(player) {
  // 有些旧档停在原本没有围挡的草地。读档时落在同一侧的石坎内。
  if (player.z < mouthZ || Math.abs(player.x-mouthX) < halfWidth) return player;
  return { ...player, z: REAR_YARD_LANDING.z };
}

export function constrainRearYard(grid) {
  // 把过去能走进去的大片草止于石坎；青石中间仍保留坡口和两步干地。
  const away = grid.b.z1 + .1;
  grid.blockRect({ x0:grid.b.x0-.1, x1:mouthX-halfWidth, z0:edge-.24, z1:away });
  grid.blockRect({ x0:mouthX+halfWidth, x1:grid.b.x1+.1, z0:edge-.24, z1:away });
  return grid;
}

export function makeRearYard(kit, yard, worldBounds) {
  const { painter, batch, stone, leaf, foliage, grass } = kit;
  const ground = painter(yard, '绕屋走到坡口的干路');
  ground.trail([[3.2,-3.0],[5.2,-2.68],[7.17,-2.47],[9.53,-2.15],[9.87,-1.34]], .48, '#b3a17c', .016, .86, 51);
  ground.trail([[5.2,-2.68],[7.17,-2.47],[9.53,-2.15],[9.87,-1.34]], .25, '#c5b48c', .017, .57, 51);
  // 菜地外一侧可以绕到屋背，在屋角接同一处坡口，不翻墙。
  ground.trail([[-.54,-1.4],[-.63,1.4],[-.67,4.8],[-.65,7.6],[.14,8.7],[4.61,9.12],[8.65,9.05],[9.87,9.33]], .47, '#a99976', .016, .82, 93);
  ground.patch(mouthX,mouthZ+.42,.72,.92,'#baab86',.75,.015,.2);
  ground.finish();
  if(terrainArtEnabled)addRearYardTerrain(kit,yard,mouthX,mouthZ);
  const rocks=[], turf=[], slabs=[];
  const blocks=(x0,x1)=>{
    for(let x=x0+.18,i=0;x<x1-.12;x+=.38,i++){
      const z=edge+.065*Math.sin(i*.8), w=.245+(i%4)*.031;
      const shape=terrainArtEnabled?noise(i,x):.5;
      const tone=terrainArtEnabled?['#969a84','#7a8575','#a39e8b','#8b917d'][Math.floor(shape*4)]:i%3?'#8a8b73':'#a2a184';
      const uneven=terrainArtEnabled?(shape-.5)*.19:0;
      rocks.push([x+uneven,.114+(i%4)*.016+uneven*.21,z+uneven*.53,w+uneven*.47,.13+(i%3)*.032,.21+(i%2)*.050,(i%5-2)*.11+uneven,tone]);
      if(i%3===0)rocks.push([x-.06,.225,z+.03,w*.62,.11,.19,.28,'#a5a087']);
      if(i%2===0)grass(turf,x,z+.27,.19+(i%3)*.02,3);
    }
  };
  blocks(worldBounds.x0,mouthX-halfWidth-.03);
  blocks(mouthX+halfWidth+.03,worldBounds.x1);
  for(const [x,z,gray] of [[9.70,-1.40,0],[9.96,.92,1],[9.71,3.70,0],[9.96,6.49,1],[9.69,8.88,1],
      [9.77,10.50,1],[9.94,10.98,0],[9.83,11.35,1]]){
    slabs.push([x,.016,z,.31,.025,.21,gray?-.16:.11,gray?'#ada692':'#9e9b86']);
  }
  batch(yard,'屋后草石坎（青石中间过人）',stone,rocks);
  batch(yard,'屋后踩实的路石',stone,slabs);
  batch(yard,'屋后石坎边的草',leaf,turf,{material:foliage});
}

export function makeRearMountainLandmark(kit, group) {
  const { batch, stone } = kit;
  const stones=[];
  for(const [x,z] of [[-5.83,2.99],[-5.58,2.76]]){
    stones.push([x,mountainGroundY(x,z)+.014,z,.32,.026,.22,-.22,'#a9a28c']);
  }
  batch(group,'山脚接院口的路石',stone,stones);
}
