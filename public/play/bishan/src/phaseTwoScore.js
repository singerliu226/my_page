import { MUSIC_TRACKS } from './sceneScore.js';
import { createZoneHold } from './sceneMusicZone.js';
import { lightAt } from './restClock.js';
import { marketAt } from './marketLife.js';

const track = (file, title) => Object.freeze({id:file,title,
  url:new URL('../assets/audio/music/'+file+'.m4a',import.meta.url).href});
// 同一素材在仓内有旧版片头和新版片头；8896 的画面仍保留自己的片头时轴。
export const FIELD_ENTRY = track('14-arrival-home','饭还热着');
export const HOME_RETURN = track('18-home-return','回家了');
export const FIELD_MUSIC = Object.freeze({
  alley:track('p2-alley','石缝里的回音'), bridge:track('p2-arch','过老石桥'),
  field:track('p2-paddy','田口天光'), dike:track('p2-dike','埂上一步一行'),
  gate:track('p2-sluice','分水板旁'), bamboo:track('p2-bamboo','篱口的风'),
  footbridge:track('p2-footbridge','过窄桥'), forest:track('p2-forest','竹影转弯'),
  fallen:track('p2-fallen','绕过倒木'), clearing:track('p2-clearing','石旁一片天'),
  shop:track('p2-shop','柜窗递汽水'),threshold:track('p2-threshold','门槛外两步'),
  hollow:track('p2-hollow','红土坳见光'),pass:track('p2-pass','分路石两边'),
  lookout:track('p2-ridge','坡顶望田'),bend:track('p2-bend','半坡回身'),
  descent:MUSIC_TRACKS.mountain,
  lantern:track('p2-lantern','篾骨里的灯'),shelter:track('p2-shelter','瓜棚借荫'),
  reeds:track('p2-reeds','苇花向晚'),
  gravel:track('p2-gravel','碎石院的木凳'),gallery:track('p2-gallery','柱间看田'),
  road:track('p2-road','路肩那道白线'),bus:track('p2-bus','旧牌下等一会'),
  ditch:track('p2-ditch','沟尾转个弯'),tower:track('p2-tower','田尽头的塔'),
  rain:track('p2-rain','雨落到棚外'),spring:track('p2-spring','白石边的泉'),
  weir:track('p2-weir','石堰分流'),wash:track('p2-wash','埠头青菜'),backwater:track('p2-backwater','回水不急'),
});
// 场景编号是地图场景，而不是按钮或镜头名称。尚未实装的地点可先在曲目册试听。
export const MAP_SCORE = Object.freeze({
  YD:HOME_RETURN,LN:FIELD_MUSIC.alley,MK:MUSIC_TRACKS.market,LT:FIELD_MUSIC.lantern,
  FB:MUSIC_TRACKS.stream,AR:FIELD_MUSIC.bridge,PD:FIELD_MUSIC.field,SF:FIELD_MUSIC.shelter,
  CR:FIELD_MUSIC.footbridge,WO:FIELD_MUSIC.forest,HI:FIELD_MUSIC.lookout,MT:MUSIC_TRACKS.mountain,BN:FIELD_MUSIC.reeds,
});
// 未建好的点先登记成曲。只有地图真正开放、路由明确传进该点时才取用；远山不建声源。
const f=FIELD_MUSIC,m=MUSIC_TRACKS;
export const POINT_SCORE = Object.freeze({
  '01':m.hall,'02':m.garden,'03':m.hen,'04':f.threshold,'05':f.alley,'06':f.gravel,
  '07':m.market,'07a':f.shop,'08':f.lantern,'09':f.gallery,'10':f.road,'10a':f.bus,
  '11':f.field,'12':f.dike,'13':f.gate,'14':f.shelter,'15':f.ditch,'16':f.tower,
  '17':f.rain,'18':f.spring,'19':f.weir,'20':f.wash,'21':m.fishing,'22':f.bridge,
  '23':f.reeds,'24':f.backwater,'25':f.bamboo,'26':f.footbridge,'27':f.forest,
  '28':f.fallen,'29':f.clearing,'30':f.hollow,'31':m.mountain,'32':m.rest,'33':f.bend,
  '34':f.lookout,'35':f.pass,'36':null,
});
const { home, dusk, night, hall, stream, market, closed, mountain } = MUSIC_TRACKS;
const OUTDOOR = { day: home, dusk, night };
const AREA_TRACKS = { indoor: hall, stream, mountain };

export function selectPhaseTwoMusic({ location, musicZone = 'outdoor', musicVariant = 'day' } = {}) {
  if (location === 'yard' && musicZone === 'outdoor' && musicVariant === 'day') return HOME_RETURN;
  if (musicZone === 'outdoor') return OUTDOOR[musicVariant] || home;
  if (musicZone === 'market') return musicVariant === 'closed' ? closed : market;
  if (musicZone === 'field') return musicVariant === 'night' ? FIELD_MUSIC.reeds : FIELD_MUSIC.field;
  return AREA_TRACKS[musicZone] || home;
}
export const phaseTwoMusicKey = ({ musicZone = 'outdoor', musicVariant = '' } = {}) =>
  musicVariant ? `${musicZone}:${musicVariant}` : musicZone;

export function createPhaseTwoMusicLocator({ roomAt }) {
  const hold = createZoneHold(550);
  let currentZone, variant, wasTitle = true;
  return (state, mode, now = performance.now()) => {
    const { location, gameTime, player, world, backroad } = state;
    let raw = location;
    if (location === 'yard') raw = roomAt(world.house, player.x, player.z) ? 'indoor' : 'outdoor';
    else if (location === 'backroads') raw = ['springs', 'wash'].includes(backroad) ? 'stream' : 'field';
    const musicZone = hold(location, raw, now);
    // 时段只在踏入新场景时取值。沿原路走、等天亮和等开市都不截断当前曲子。
    if (mode !== 'title' && (wasTitle || musicZone !== currentZone)) {
      currentZone = musicZone;
      variant = musicZone === 'market' ? (marketAt(gameTime).open ? 'open' : 'closed')
        : musicZone === 'outdoor' || musicZone === 'field' ? lightAt(gameTime) : '';
    }
    wasTitle = mode === 'title';
    return { location, gameTime, mode, musicZone, musicVariant: variant };
  };
}
