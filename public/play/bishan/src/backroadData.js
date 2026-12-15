// 二期支路的地面尺寸。地图用地点编号，碰撞用各场景自己的米制坐标。
const pt = ([x,z]) => ({x,z});
const road = (from,to,via=[],half=.71) => ({from,to,via,half});
const GARDEN_EXIT = [-3.625,-5.625];
export const GARDEN_MOUTH = { x:GARDEN_EXIT[0], z:-5, half:.75 };
export const gardenFences = fences => fences.flatMap(seg => {
  const [x0,z0,x1,z1]=seg, {x,z,half}=GARDEN_MOUTH;
  if (z0!==z || z1!==z || Math.min(x0,x1)>x-half || Math.max(x0,x1)<x+half) return [seg];
  return [[Math.min(x0,x1),z,x-half,z],[x+half,z,Math.max(x0,x1),z]];
});
export const GARDEN_LANE = {
  id:'garden', title:'菜畦小门', edge:['05','02'], to:'yard',
  fork:-2.50, via:[[-2.52,-1.43],[-2.61,-3.02],[-2.31,-4.58],[-1.84,-6.02]],
  entry:pt([-3.625,-4.125]), exit:pt(GARDEN_EXIT), approach:[[-3.625,-5.9],[-3.625,-4.20],[-2.625,-2.55],[-2.625,-.75]],
};

export const BACKROAD_PLACES = {
  '06':{name:'碎石院', region:'village', xy:[.125,.125]},
  '08':{name:'鱼灯铺', region:'village', xy:[8.125,.125]},
  '09':{name:'看田敞廊', region:'village', xy:[1.125,10.125]},
  '10':{name:'镇路边', region:'village', xy:[11.125,14.125]},
  '10a':{name:'旧候车棚', region:'village', xy:[13.875,14.125]},
  '14':{name:'旱地瓜棚', region:'farms', xy:[-8.125,2.875]},
  '15':{name:'田尾出水沟', region:'farms', xy:[-4.125,10.125]},
  '16':{name:'远田石肩', region:'farms', xy:[-16.875,5.875]},
  '17':{name:'田头避雨棚', region:'farms', xy:[.125,.125]},
  '18':{name:'林脚泉湾', region:'springs', xy:[-5.125,-1.125]},
  '19':{name:'石堰分水口', region:'springs', xy:[5.875,2.375]},
  '20':{name:'洗菜埠', region:'wash', xy:[-.875,.875]},
  '23':{name:'村南苇滩', region:'village', xy:[-3.875,17.125]},
  '24':{name:'溪尾回水湾', region:'village', xy:[.125,24.875]},
};
export const BACKROAD_REGIONS = {
  village:{bounds:{x0:-8,z0:-8,x1:18,z1:28}, roads:[
    road('06','08',[[2,-.25],[5.6,-.13]],.73),
    road('09','10',[[3.5,10.35],[5.8,12.05],[8.6,13.58]],.72),
    road('10','10a',[],.83),
    road('09','23',[[.25,12.1],[-2.3,13.5],[-3.65,15.5]],.66),
    road('23','24',[[-3.9,19.0],[-2.65,21.35],[-.9,23.05]],.69),
  ]},
  farms:{bounds:{x0:-20,z0:-8,x1:10,z1:14}, roads:[
    road('14','15',[[-8.17,5.3],[-5.62,8.28]],.68),
    road('14','16',[[-10.7,2.88],[-13.4,3.75],[-15.0,5.22]],.76),
    road('15','17',[[-2.6,8.9],[-1.3,6.55],[.7,4.6],[.95,1.9]],.68),
  ]},
  springs:{bounds:{x0:-12,z0:-8,x1:10,z1:8}, roads:[]},
  wash:{bounds:{x0:-8,z0:-5,x1:7,z1:9}, roads:[]},
};
const field = (fork,via) => ({location:'field',fork,via});
const hub = (location,exit,entry,approach) => ({location,exit:pt(exit),entry:pt(entry),approach});
const port = (from,to,label,source,gate,inside,via) => ({
  id:from+'-'+to, edge:[from,to], to, label, source, region:BACKROAD_PLACES[to].region,
  gate:pt(gate), inside:pt(inside), path:[BACKROAD_PLACES[to].xy,...via,inside,gate],
});
export const BACKROAD_PORTS = Object.fromEntries([
  port('05','06','老墙巷', field(-1.17,[[-1.02,.89],[-.99,2.40],[-1.17,4.45]]),
    [-5.125,-2.875],[-4.125,-2.375],[[-1.8,-1.2]]),
  port('07','08','樟树晒场', hub('market',[5.875,-2.625],[4.625,-2.625],[[.1,-1.42],[2.65,-2.08],[4.6,-2.625],[6.0,-2.625]]),
    [8.125,-5.625],[8.125,-4.375],[[8.23,-2.28]]),
  port('07','09','樟树晒场', hub('market',[-3.625,5.875],[-3.625,4.625],[[-3.9,-.4],[-3.81,2.25],[-3.625,4.55],[-3.625,6.0]]),
    [-4.875,8.125],[-3.625,8.125],[[-1.0,9.2]]),
  port('07','10','樟树晒场', hub('market',[2.125,5.875],[2.125,4.625],[[.65,1.42],[1.66,3.09],[2.125,4.63],[2.125,6.0]]),
    [14.375,8.375],[13.625,9.375],[[11.9,12.35]]),
  port('12','17','横田大埂', field(18.10,[[18.22,-.08],[18.53,2.22],[19.04,4.72]]),
    [6.125,-1.875],[4.875,-1.625],[[2.7,-.72]]),
  port('13','14','田心分水口', field(31.35,[[31.40,1.30],[32.07,3.38],[32.85,5.16]]),
    [-8.125,-4.875],[-8.125,-3.625],[[-8.46,-.7]]),
  port('13','17','田心分水口', field(29.05,[[28.94,1.20],[28.21,3.32],[27.86,5.05]]),
    [-1.375,-5.625],[-1.125,-4.375],[[-.9,-1.9]]),
  port('26','18','林脚便桥北头', field(54.10,[[54.48,-7.46],[55.02,-9.38],[55.20,-11.03]]),
    [-.375,-3.875],[-1.625,-3.625],[[-3.35,-2.6]]),
  port('27','18','竹林转弯', field(60.31,[[59.86,-6.15],[59.05,-4.71],[58.48,-2.8]]),
    [-9.625,-5.375],[-8.625,-4.625],[[-7.0,-2.45]]),
  port('26','19','林脚便桥北头', field(54.43,[[54.39,-4.53],[54.92,-2.65],[55.12,-.90]]),
    [3.875,-4.625],[4.125,-3.375],[[4.56,-1.0],[5.36,.8]]),
  port('21','20','溪边钓位', hub('stream',[-.875,-5.875],[-.875,-4.625],[[-.37,.32],[-.63,-2.15],[-.875,-4.67],[-.875,-6.0]]),
    [-2.125,6.375],[-2.125,5.125],[[-1.71,3.31]]),
].map(p=>[p.id,p]));
export const BACKROAD_EDGES = [
  GARDEN_LANE.edge,
  ...Object.values(BACKROAD_PORTS).map(p=>p.edge),
  ...Object.values(BACKROAD_REGIONS).flatMap(r=>r.roads.filter(p=>p.to!=='10a').map(p=>[p.from,p.to])),
];
export function roadsIn(region) {
  const local = BACKROAD_REGIONS[region].roads.map(({from,to,via,half}) => ({
    edge:[from,to], path:[BACKROAD_PLACES[from].xy,...via,BACKROAD_PLACES[to].xy], half,
  }));
  const entrances = Object.values(BACKROAD_PORTS).filter(p=>p.region===region).map(p=>({
    edge:[p.to,p.edge[0]], half:.70, path:p.path, port:p.id,
  }));
  return [...local,...entrances];
}
export function backroadY(region,x,z) {
  if (region==='farms') return .09+.16*Math.max(0,Math.min(2,-x/8))-.012*Math.max(0,z);
  if (region==='village') return .08-.021*Math.max(0,Math.min(12,z-11));
  if (region==='wash') return .06+.024*Math.max(0,z-1);
  return .11+.012*Math.max(0,-z);
}
