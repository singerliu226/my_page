import { MAP_PATHS } from './worldMapData.js';
import { marketAt } from './marketLife.js';
import { shopHours, SODA } from './sodaShop.js';
import { fishLampHours } from './fishLantern.js';
import { setLinePhase } from './fishingLife.js';

export const ANNEX = {'07a':'07','10a':'10'};
export const CORRIDOR = [
  [-8.65,'05'],[3.3,'22'],[8.25,'11'],[18.1,'12'],[31.35,'13'],[43.45,'25'],[51.65,'26'],
  [60.4,'27'],[71.75,'28'],[79.3,'29'],[88.4,'30'],[95.2,'35'],[104.35,'34'],[112.9,'33'],[119.35,'32'],
];
export const BY_FRAME = {alley:'05',bridge:'22',field:'11',dike:'12',gate:'13',bamboo:'25',footbridge:'26',
 forest:'27',fallen:'28',clearing:'29',hollow:'30',pass:'35',lookout:'34',bend:'33',descent:'32'};
export const SHORT = {
  '01':'阿公家','02':'四畦菜','03':'鸡窝','04':'院门','05':'老墙巷','06':'碎石院','07':'樟树晒场','07a':'小卖部',
  '08':'鱼灯铺','09':'看田敞廊','10':'镇路边','10a':'旧候车棚',
  '14':'旱地瓜棚','15':'田尾出水沟','16':'远田石肩','17':'田头避雨棚','18':'林脚泉湾',
  '19':'石堰分水口','20':'洗菜埠','23':'村南苇滩','24':'溪尾回水湾',
  '11':'田口','12':'大埂','13':'分水口','21':'溪边钓位','22':'老石拱桥','25':'竹篱口','26':'林脚便桥',
  '27':'竹林转弯','28':'倒木旁','29':'林间空地','30':'红土坳','31':'后屋坡口','32':'石坎长凳',
  '33':'红土弯','34':'望田坡','35':'坡肩分路石','36':'第二道山',
};

// 院门外两条近路与 HOME_ROADS 对应。只有从这条路出门，回程才有同一个入口。
export const DIRECT_ROADS = {
  '04–07':'M1259 579 Q1189 647 1215 732',
  '04–21':'M1259 579 Q1184 539 1071 562',
};
const roads = [
  ...Object.keys(DIRECT_ROADS), ...Object.keys(MAP_PATHS),
  ...Object.entries(ANNEX).map(([child,parent])=>parent+'–'+child),
].map(key => key.split('–'));
const fieldStops = new Set(CORRIDOR.slice(0,-1).map(([,id])=>id));
const yard = new Set(['01','02','03','04']);

export function areaOf(id) {
  if (yard.has(id)) return 'yard';
  if (fieldStops.has(id)) return 'field';
  if (id==='07'||id==='07a') return 'market';
  if (id==='21') return 'stream';
  if (id==='31'||id==='32') return 'mountain';
  return 'backroads';
}

// 图上的人可以在路段中央，寻路则从所在场景的实际路口出发。
export function anchorFor(position, point) {
  if (position.location==='field') {
    if (position.trail) return position.trail[0];
    if (point.id==='32') return '33';
  }
  if (position.location==='yard' && point.id==='31') return '04';
  return point.id;
}

export function planTrip(position, point, target) {
  const start=anchorFor(position,point);
  if (!SHORT[start] || !SHORT[target] || target==='36' ||
      (target==='07a' && !position.shopEnabled)) return [];
  const queue=[[start]], seen=new Set([start]);
  for (const path of queue) {
    const here=path.at(-1);
    if (here===target) return path;
    for (const [a,b] of roads) {
      const next=here===a ? b : here===b ? a : null;
      if (!next || seen.has(next)) continue;
      if (Object.hasOwn(DIRECT_ROADS,a+'–'+b)) {
        if (here===a && position.location!=='yard') continue;
        if (here===b && position.homeRoadReturn!==areaOf(b)) continue;
      }
      // 从屋里出门先走院门。已经在西侧菜地时，才取菜畦小门。
      if (here==='02' && next==='05' && start!=='02') continue;
      if (here==='05' && next==='02' && target!=='02') continue;
      seen.add(next);
      queue.push([...path,next]);
    }
  }
  return [];
}

// 把跨场景的部分交给现有的路口。连续的田埂和长坡只下一次移动指令。
export function tripLegs(path) {
  const legs=[];
  for (let i=1;i<path.length;i++) {
    const from=path[i-1], to=path[i];
    const source=areaOf(from), destination=areaOf(to);
    if (source!==destination) legs.push({from,to,source,destination});
  }
  return legs;
}

export const formatTime = time =>
  String(Math.floor(time%1440/60)).padStart(2,'0')+':'+String(Math.floor(time%60)).padStart(2,'0');

function when(now,time) {
  const day=Math.floor(time/1440), delta=day-Math.floor(now/1440);
  return (delta===0?'今天':delta===1?'明天':'第'+(day+1)+'天')+formatTime(time);
}

export const isSluiceMorning=time=>time%1440>=540 && time%1440<660;

export function noticeBoard(state,shopEnabled=true) {
  const {gameTime:now, timeOfDay, fishing, fishLantern:lamp, sodaShop, fieldPlay}=state;
  const market=marketAt(now), shop=shopHours(now), table=fishLampHours(now);
  const line=setLinePhase(fishing,now), night=timeOfDay==='night';
  const bottle=sodaShop.bottle?.state;
  const notes=[];
  const note=(id,title,text,priority=1)=>notes.push({id,title,text,priority});
  if (lamp.holder==='bag') note('01','回家挂鱼灯','小鱼灯装在行囊里了，去檐下挑个挂钩。',6);
  if (line==='ready') note('21','去溪边收竿','上回架的竿可以收了。',6);
  else if (line==='setting') note('21','溪边的鱼竿',when(now,fishing.dueAt)+' 再来收竿。',2);
  else note('21',night?'去溪边夜钓':'去溪边钓鱼','等浮漂沉下去再提竿。钓到的溪鱼能带回家清炖。',3);
  if (night) {
    note('22','上桥看月亮','站在老石拱桥上，往水里看。',4);
    note('29','去林子里看萤火虫','绕过倒木，前面有块空地。',4);
  } else if (fieldPlay.stones) {
    note('22','去桥上丢小石','兜里有 '+fieldPlay.stones+' 块扁石，试试能丢多远。',3);
  } else {
    note('05','捡几块扁石','老墙巷的石槽里有扁石，带去桥上丢着玩。',2);
  }
  if (!fieldPlay.sluiceSecured && isSluiceMorning(now)) {
    note('13','帮周姨扶分水板','她在田里的分水口，上午十一点前能碰见。',4);
  }
  if (lamp.phase!=='claimed') {
    const started=lamp.phase!=='none';
    note('08',started?'接着做鱼灯':'跟俞伯做鱼灯',
      table.open?'铺子开着。灯做好了，能挂到阿公家檐下。':when(now,table.next)+' 开台。'+
      (table.sameDay?'可以到铺里等。':'明早再来吧。'),started?5:table.open?4:1);
  }
  if (shopEnabled) {
    const hint=bottle==='empty'?'空瓶还给许婶，拿回 '+SODA.deposit+' 钱押金。'
      :bottle==='full'?'汽水在行囊里，喝完别扔瓶子。':'橘子汽水 '+SODA.price+' 钱，瓶子另押 '+SODA.deposit+' 钱。';
    note('07a',bottle==='empty'?'去小卖部退瓶':'晒场小卖部',
      (shop.open?'':'许婶'+when(now,shop.nextOpen)+' 开窗。')+hint,shop.open?(bottle==='empty'?6:3):1);
  }
  note('07','樟树下赶集',market.open?'今天有集，'+formatTime(market.closesAt)+' 收摊。'
    :when(now,market.nextOpenAt)+' 开集。每隔三天一场，下午五点收摊。',market.open?5:1);
  note('09','坐下看田','敞廊的长凳空着。坐一会儿，想走了再起身。',night?1:2);
  note('34','上望田坡','到坡顶往回看，能找到阿公家的屋顶。自行车停在山脚。');
  return notes.sort((a,b)=>b.priority-a.priority);
}
