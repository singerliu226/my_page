import { lightAt } from './restClock.js';
import { marketAt } from './marketLife.js';

const track = (id, title, file) => Object.freeze({ id, title,
  url: new URL(`../assets/audio/music/${file}.m4a`, import.meta.url).href });
export const MUSIC_TRACKS = Object.freeze({
  chooser: track('01', '走进碧山', '01-chooser'),
  title: track('01-title', '饭还热着', '17-arrival-chime'),
  home: track('02', '清晨开窗', '02-home'),
  homeMorningMemory: track('15', '空窗晨院', '15-home-eaves'),
  dusk: track('09', '老屋亮灯', '09-dusk'),
  night: track('12', '夜屋涟漪', '12-night'),
  hall: track('p1-hall', '晚窗余温', 'p1-hall'),
  veranda: track('16', '午后坐在檐下', '16-home-hall'),
  garden: track('03', '蹲在菜畦边', '03-garden'),
  kitchen: track('04', '灶上的早饭', '04-kitchen'),
  storage: track('05', '修好一张矮凳', '05-workshop'),
  bedroom: track('08', '今晚就在这儿睡', '08-bedroom'),
  shed: track('p1-shed', '棚下旧木箱', 'p1-shed'),
  hen: track('p1-hen', '墙脚三两步', 'p1-hen'),
  dog: track('p1-dog', '檐荫里打盹', 'p1-dog'),
  stream: track('10', '沿溪回家', '10-stream'),
  fishing: track('06', '等浮漂动一下', '06-fishing'),
  market: track('07', '村口开集', '07-market'),
  closed: track('p1-closed', '收摊以后', 'p1-closed'),
  mountain: track('p1-mountain', '后屋石阶', 'p1-mountain'),
  rest: track('p1-rest', '凳边一阵风', 'p1-rest'),
});

export function musicSceneKey({ location = 'yard', gameTime = 420, musicZone } = {}) {
  if (location === 'market') return marketAt(gameTime).open ? 'market' : 'closed';
  if (location === 'stream') return musicZone === 'fishing' ? 'fishing' : 'stream';
  if (location === 'mountain') return musicZone === 'rest' ? 'rest' : 'mountain';
  if (['hall','kitchen','bedroom','storage','veranda','shed','hen','dog','garden'].includes(musicZone)) return musicZone;
  const light = lightAt(gameTime);
  return light === 'day' ? 'home' : light === 'dusk' ? 'dusk' : 'night';
}

export function selectMusic(scene, round = 0) {
  const key = musicSceneKey(scene);
  return key === 'home' && round % 2 ? MUSIC_TRACKS.homeMorningMemory : MUSIC_TRACKS[key];
}
