import { CROPS } from './cropLife.js';
import { CROP_ICON_ART } from './cropIconArt.js';
import { MEAL_TIERS } from './kitchenLife.js';
import { MOUNTAIN_GOODS } from './marketLife.js';
// 碧山物件图标。线宽、配色和取景尺寸在行囊、摊位和拾取提示之间共用。
const NS = 'http://www.w3.org/2000/svg';
const info = (name, category, unit) => Object.freeze({ label: name, name, category, unit });

export const ITEM_INFO = Object.freeze({
  rice: info('米', '食材', '份'),
  egg: info('鸡蛋', '食材', '枚'),
  greens: info('空心菜', '食材', '份'),
  tomato: info('番茄', '食材', '份'),
  streamFish: info('溪鱼', '食材', '条'),
  smallFish: info('小鱼', '食材', '条'),
  ...Object.fromEntries(Object.entries(MOUNTAIN_GOODS).map(([key, good]) => [key, info(good.label, '山货', good.unit)])),
  ...Object.fromEntries(Object.entries(MEAL_TIERS).map(([key, dish]) => [key, info(dish.name, '料理', '份')])),
  sodaFull: info('橘子汽水', '随身', '瓶'),
  sodaEmpty: info("汽水瓶（空）", '随身', '瓶'),
  greensSeed: info('空心菜种子', '种子', '份'),
  tomatoSeed: info('番茄种子', '种子', '份'),
  ...Object.fromEntries(Object.values(CROPS).flatMap(c=>[[c.produceKey,info(c.label,'食材',c.unit??'份')],[c.seedKey,info(c.label+'种子','种子','份')]])),
  wood: info('木料', '随身', '份'),
  rope: info('麻绳', '随身', '卷'),
  stones: info('扁石', '随身', '颗'),
  money: info('零钱', '随身', '钱'),
  fishLantern: info('小鱼灯', '随身', '盏'),
  choreStraw:info('长稻草','随身','束'),choreBamboo:info('旧竹片','随身','条'),choreTwine:info('麻绳头','随身','束'),
  strawShoes: info('亲手编的草鞋','随身','双'),
  driedEggplant: info('晒好的茄子干','食材','袋'),
});

const aliases = Object.freeze({
  stone: 'stones', flatStone: 'stones', coin: 'money', coins: 'money',
  soda: 'sodaFull', bottleFull: 'sodaFull', emptyBottle: 'sodaEmpty', bottleEmpty: 'sodaEmpty',
  fullBottle: 'sodaFull', sodaBottleFull: 'sodaFull', sodaBottleEmpty: 'sodaEmpty',
});

export function itemIconKey(key) {
  if (Object.hasOwn(ITEM_INFO, key)) return key;
  return Object.hasOwn(aliases, key) ? aliases[key] : 'unknown';
}

const ink = '#594434';
const paper = '#f6e6bf';
const darkLeaf = '#5c7750';
const lightLeaf = '#a2ac64';
const red = '#c45d47';

const path = (d, fill = 'none', more = '') => `<path d="${d}" fill="${fill}" ${more}/>`;
const oval = (cx, cy, rx, ry, fill, more = '') => `<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" fill="${fill}" ${more}/>`;
const mark = (d, color = ink) => path(d, 'none', `stroke="${color}" stroke-width="1.15"`);
const noStroke = 'stroke="none"';
const glint = (d, fill = '#fff2ce') => path(d, fill, noStroke);

const grains = (color, places) => places.map(([x,y,angle])=>
  oval(x,y,1.65,.79,color,`transform="rotate(${angle} ${x} ${y})" ${noStroke}`)
).join('');

const rice = `
  ${path('M8.1 17.2l.6-7.7 2.3-3.4 15-.4 4.9 3 .9 8.8 2.3 6.2-1.6 6.1-5.8 3.1-14.5-.2-5.2-3.8-1.1-5.6z','#c69d72')}
  ${path('M8.6 13.8c4.7-4.3 8.3-5.7 13-5.5 3.7.2 7.1 1.9 9.2 5.4l-2.3 5.1-17.8-.1z','#ecd6a2')}
  ${path('M11 15c2.3-2 5.3-3.8 8.2-4.2 4.2-.6 7.2 1.3 10 4.6l-2.3 2.8-14.3.4z','#fff2d6')}
  ${mark('M8.6 17.8c5.4 3.4 16.5 3.7 22.4-.1m-20 6.8c1.5.7 2.9 1 4.6 1m13.8.2-2.4 3.1','#98704e')}
  ${path('M17 23.4c2.4-2 4.1-1.9 6.6 0l-.6 4.6-4.7.3z','#ebd1a4','stroke-width="1.15"')}
  ${grains('#a47a56',[[17,15,12],[22,13.5,-25],[24.6,16.2,18],[20.4,16.6,-20],[14.2,16.5,-24]])}
`;
const egg = `
  ${path('M19.9 4.3c5.8 0 11 8.6 11 15.5 0 7-4.6 11.5-11.2 11.3S8.8 26.8 8.9 20.4C9 13.8 14.1 4.4 19.9 4.3z','#dcad7f')}
  ${path('M19.9 4.3c4 0 7.5 5.9 8.6 10.5 1.3 5.3 0 11.6-5.5 13.4-6.7 2.1-12.2-2.3-12.1-8.4.1-6.7 4.8-15.4 9-15.5z','#f5d4a0',noStroke)}
  ${glint('M13.1 17.2c.8-4 3-7.8 5.2-9.1-1.6 2.8-2.8 6.3-3.1 10.3-.9.6-2.4-.1-2.1-1.2z')}
  ${mark('M25.5 25.2c-1.7 1.4-3.5 2.1-5.6 2','#b78360')}
`;

const tomatoMotif = `
  ${path('M19 11.1c-4.4-4.1-13.3-1.3-13.7 6.6-.5 8.3 6.4 12.7 13.5 11.4 5.6 1.5 13.1-3 13.2-10.1.1-7.5-7-11.4-13-7.9z',red)}
  ${path('M8.1 21.2c1.2 4.4 5.9 7.2 10.9 5.8 4.3 1.6 8.5-1.1 10.6-4.2-1.5 5.3-6.9 7.6-10.9 6.3-5.9 1.4-10.4-2.4-10.6-7.9z','#ad493a',noStroke)}
  ${glint('M9.9 17.3c.6-2.3 2.6-4.1 4.5-3.9.8.1.8 1 .4 1.4-1 1-2.7 2.2-3.1 3.4-.5 1.1-2.2.2-1.8-.9z','#ee9a71')}
  ${path('M19.5 10.4l-6.3-.2 4.2-2.1 1.4-3.3 2 4.1 5.1.4-3.6 2-2.2 3.4-1.2-3.1-3.2.8z',darkLeaf,'stroke-width="1.3"')}
`;
const leafy = `
  ${path('M25.4 33c-5.5-6.7-10-12.5-11.5-25.1m10.4 25.9c-.3-12.1 2.4-20.9 7-25.9m-6.2 25.7C19.5 27 13 22.2 7.4 21m17.4 12.4c2.2-6.8 5.5-12.1 10.8-15','#d1cb84','stroke="#697451" stroke-width="1.9"')}
  ${path('M15.3 17C8.8 15.4 6.3 10.1 5.8 6.2c5.7 2.4 9 6.9 9.5 10.8z',darkLeaf)}
  ${path('M20.6 22.1C15.3 16 18 10.3 19.6 4.2c2.1 5 4 11.6 1 17.9z',lightLeaf)}
  ${path('M25.7 18.4c0-6.6 2.3-11.9 7.4-15.8.5 6.9-1.4 12.7-7.4 15.8z',darkLeaf)}
  ${path('M22.1 27.4c-7.4 1.3-13.9-2.3-17.8-8.3 7.6.9 14.3 3.3 17.8 8.3z','#82994d')}
  ${path('M27.2 25.3c1.4-6.3 3.9-9.3 9.9-11.5-.8 5.5-4.6 9.1-9.9 11.5z','#8ca75b')}
  ${mark('M20.8 30.8l6.3-2.5m-5.6 4.2 5.9-2.3','#aa7e4c')}
`;

function seedPacket(motif, color) {
  return `
    ${path('M9 5.7l19.7.3 3.2 3-2.4 23-4.1 2.5L8 31.5 6.4 10z','#d0a779')}
    ${path('M9.7 7.1l18.4.4 2.1 2.4-1.5 21-4 1.2-15.4-2.7L8.4 10z','#eed5a3','stroke-width="1"')}
    ${path('M9 5.7l19.7.3-2.5 4.9-13-.1z','#ab805d','stroke-width="1.2"')}
    ${oval(19.1,20.9,7.15,7.4,'#f5e5c4','stroke="#b79767" stroke-width="1"')}
    ${motif}
    ${mark('M11.1 28.8l3.2.6m10.9 1 1.7-.3','#a77c57')}
    ${oval(31.2,31.7,2.1,1.3,color,'stroke-width="1.05" transform="rotate(-30 31.2 31.7)"')}
    ${oval(34.5,28.6,1.75,1.05,color,'stroke-width="1.05" transform="rotate(28 34.5 28.6)"')}
  `;
}
const seedLeaves = `
  ${path('M18.9 24.9l.4-7.8m-.4 5.2-4.1-2.6m4.4 1.4 4.7-3.1','none','stroke="#596e49" stroke-width="1.1"')}
  ${path('M19.1 21.6c-3.9-1-4.3-3-5-5.1 3.5.1 5 2.1 5 5.1z',darkLeaf,'stroke-width=".9"')}
  ${path('M19.5 21.2c.5-3.6 2.4-4.6 5.5-5.2-.2 2.6-2.8 4.6-5.5 5.2z',lightLeaf,'stroke-width=".9"')}
`;
const seedTomato = `
  ${path('M19.1 17.5c-3.9-1.2-6.6 3.7-3.7 6.4 1.7 1.6 3.2.8 3.7.7 3.2 1.4 6.4-1.4 5.1-4.5-.8-2-2.9-3.5-5.1-2.6z',red,'stroke-width="1"')}
  ${mark('M17 17.8l2.3.5m-.1 0 2.3-1.1m-2.3 1.1-.5-2.6',darkLeaf)}
`;

function fish(small = false) {
  if (small) return `
    ${path('M5.8 20.1c4.4-5.2 12-6.7 19.3-3.5l5.7-4.8-.4 6.8 4.4 3.7-8.1-.5c-8.8 4.6-17.2 3.1-20.9-1.7z','#aaa986')}
    ${path('M7 20.9c5.4 2.1 12.1 3.1 20.4-.5l5.7 1.4-6.4 0c-8.8 4.6-16 3.1-19.7-.9z','#e6c990',noStroke)}
    ${path('M16.8 15.5l4-3.1 3.8 4.1z','#8d9c84','stroke-width="1.05"')}
    ${oval(10.6,19,1.05,1.05,ink,noStroke)}
    ${mark('M13.4 18.2c1.5 1.5 1.3 3.6.9 4.4','#94765a')}
    ${mark('M17.2 18.2c2.6.3 4.4.2 6.5.7','#ded6b3')}
  `;
  return `
    ${path('M4.1 21c3.1-6.7 13-9.2 23-5.9l6.6-5-.9 7.3 3.2 5.3-8.2-.4c-8.5 6.9-18.7 4-23.7-1.3z','#88a49a')}
    ${path('M4.3 21.1c4.3 2.5 12.9 5.3 23.5.5l6.1.6-6.1.1c-8.5 6.9-18.7 4-23.5-1.2z','#eed7a8',noStroke)}
    ${path('M14.4 14.5l4.8-5.3 5.7 5.2z','#607f79','stroke-width="1.2"')}
    ${path('M17.4 21.4l4 .6-4.1 2.1z','#8a9d8c','stroke-width="1.05"')}
    ${oval(9.15,19.3,1.17,1.17,'#594434',noStroke)}
    ${mark('M12.8 17.6c1.6 1.7 1.7 4.2.4 6.2','#59766d')}
    ${mark('M16.5 17.5c3.8-.2 6.4.1 8.8 1.3','#dae2c5')}
  `;
}

function riceDish(rough) {
  return `
    ${oval(20,26.3,15.9,6.4,'#688578')}
    ${oval(20,24.2,15.9,6.1,'#b4b099')}
    ${oval(20,23.8,12.1,4.42,'#ead8a9','stroke="#8e9a82" stroke-width="1.15"')}
    ${path(rough?'M10 24.1l2.8-5.4 1.7.1 2.5-4.1 4.7.9 4.3 1.5 2 4 1.1 3.5c-3.9 4-15.5 2.4-19.1-.5z':'M9.6 24.3c1.1-2.1 1.3-4.3 3.5-6.2 2.4-2.6 5.7-2.8 8.1-2.7 3.2.1 5.8 2.1 6.9 4.4.8 1.4 1.2 2.6 1.6 4.5-4.1 3.2-15.7 3.6-20.1 0z',rough?'#bb895b':'#e6bd6a','stroke-width="1.2"')}
    ${grains(rough?'#e8b985':'#fff0bb',[[13.1,22.6,-15],[16,19.4,11],[20,18.1,-30],[23.3,20.2,18],[20.6,23.5,-15],[17.1,24.6,32],[25.3,24,-22]])}
    ${grains(rough?'#664634':'#728846',rough?[[15.4,19.2,17],[24.5,22.6,-26],[22,17,-30]]:[[17,21.9,10],[24.8,22,-19],[21,20.6,25]])}
    ${rough?mark('M12.2 15.3c-.8-1.3-.6-2.3.3-3.1m10.7.5c1.1-1.3 1.3-2.3 1-3.6','#a38165'):mark('M17 12.4c1.5-1.2 1.6-2.4.9-3.9m6.4 4.4c1.3-1.4 1.7-2.8.9-4.2','#b2865c')}
  `;
}

const tomatoEgg = `
  ${oval(20,26.5,15.7,6.3,'#698579')}
  ${oval(20,24.1,15.7,6.05,'#a9b49f')}
  ${oval(20,23.6,12.45,4.7,'#e7d5a6','stroke="#7e957f" stroke-width="1.15"')}
  ${path('M9.7 21.8l2.5-3.8 4.2.4 2.1 2.8-1.7 3.6-3.6 1.1z','#e4b55e','stroke-width="1.15"')}
  ${path('M20.3 20.5l2.5-3.1 4.5 1.1 2.8 3.6-1.9 3.3-4.8.2z','#e8b15b','stroke-width="1.15"')}
  ${path('M15.6 20.6c.8-5.4 6-7.6 10.5-4.6-2.7 2.1-6.4 3.7-10.5 4.6z','#c9654c','stroke-width="1.1"')}
  ${path('M17.3 24.6l4.7-4.4 3.5 5.1c-3.1 2-5.6.9-8.2-.7z','#d87252','stroke-width="1.1"')}
  ${grains('#f9dba0',[[12.9,21.6,10],[26.9,22.5,-19]])}
  ${mark('M16.8 12.5c1.7-1.3 1.8-2.4 1.1-4.2m6.7 4.1c.9-.9 1.4-2.4.6-3.6','#af835d')}
`;

const stewedFish = `
  ${path('M6.1 22.5c1.7 6 4.5 9 8.8 9.7h10.6c4.4-.8 7.4-4.3 8.4-9.8z','#a57750')}
  ${oval(20,21.9,14.85,6.05,'#8ea99a')}
  ${oval(20,22,11.3,4.7,'#dcb17b','stroke="#b5bc9d" stroke-width="1.25"')}
  ${path('M10.8 21.4c2.7-3 7.8-3.9 12.2-1.9l4.8-2.3-.7 3.3 2.8 1.6-5.9.5c-5.2 3-10.2 1.3-13.2-1.2z','#f1dfb3','stroke-width="1.25"')}
  ${oval(14,21.3,.82,.78,ink,noStroke)}
  ${mark('M16.6 20.4l.9 2m1.1-1.9.8 1.7','#8d8a66')}
  ${grains('#608756',[[22.2,24.5,-17],[25.6,22.7,26],[16,24.7,12]])}
  ${mark('M15.3 13.9c.6-1.5 2.4-2.3 1.1-4.1m4.6 3.4c.3-1.8 2.7-2.2 1.2-4.9m4.9 5.8c1-1.2 1.5-2.3.7-3.6','#a18160')}
`;

const wood = `
  ${path('M6.1 16.2l13.7-7.8 12.9 6.7v10.6l-14.7 8L6.1 26.8z','#bd8951')}
  ${path('M6.1 16.2l13.7-7.8 12.9 6.7-14.7 8z','#e2b477')}
  ${path('M18 23.1l14.7-8v10.6l-14.7 8z','#bf9259')}
  ${mark('M10.1 14l12.4 6.9m-8.4-9.3 12.9 7.1M6.3 21.5l11.7 6.6 14.7-8m-22 4.9v3m4.5-.1V31m8-8.3v7.6m5.2-10.7v7','#8c653e')}
  ${path('M13.1 12.2l12.7 6.6v10.6l-3.6 2v-10.8L9.3 14.3z','#dcaf69','stroke-width="1.15"')}
  ${path('M13 12.1l-.3-2.9 2.4-2.7 3.8.3 1.3 2-3.2 2.8-4 .5zm.6-.6 1.9.1 3.4 2.7-.3 1.7-3.1.2z','#ebc989','stroke-width="1.15"')}
`;
const rope = `
  ${path('M25 25c6 1 4 6 1 8-3 2-7 0-7-2','none','stroke="#6c5239" stroke-width="4.2"')}
  ${path('M25 25c6 1 4 6 1 8-3 2-7 0-7-2','none','stroke="#c49c64" stroke-width="2.3"')}
  ${oval(19,22,13,8.5,'#977146')}
  ${oval(19,19.6,13,8.2,'#b88e55')}
  ${oval(19,17.2,12.8,8.2,'#d1aa70')}
  ${oval(19,17.2,8.9,5.3,'none','stroke="#aa814e"')}
  ${oval(19,17.2,5.3,2.9,'#8b6743','stroke="#a67b4a"')}
  ${mark('M8.5 20c3.9 4.8 11.1 6.2 17.1 3.8m-13.8-11 2.4 2m10-3.6-1.8 2.1m6.2 5-3.3 1','#b68e56')}
`;
const stones = `
  ${path('M4.9 27.2c2.6-4.2 6.6-6.5 11.4-6.4 3.5-.4 8.9 1.2 9.8 4.3 1.1 3.6-4.3 6.2-10.6 6.5-5.1.5-10.2-.5-10.6-4.4z','#8f8d73')}
  ${path('M16.9 12.6c3.4-3.2 9-4.6 14.3-2.7 3.5 1.4 6.1 4 5.5 7-.5 3.4-5.5 5.2-11.6 5.4-5.9.1-11-2.1-10.5-5.6.2-1.8 1.2-3.2 2.3-4.1z','#a5aa91')}
  ${mark('M15.2 17.5c2.6 1.6 6.1 2.3 9.5 2.2 3.1-.1 6.6-1 9-2.8M6.9 27.4c2.6 1.6 7.1 1.6 11.5.9','#73765f')}
  ${glint('M18.3 14.8c3.4-3.1 7.6-3.7 11.2-2.9-2.3 1-6.9 2.5-11.2 2.9z','#d4cba2')}
  ${mark('M9.6 25.9c1.7-.9 3.8-1.1 5.9-1.1','#c4b691')}
`;
const money = `
  ${oval(14.5,24.7,10.55,5.1,'#97672f')}
  ${oval(14.3,22.1,10.55,5.1,'#b47e36')}
  ${path('M3.9 19.9l.7 5.2c2 4.8 16.1 4.7 19.3-.4l-.1-4.5z','#ae7836')}
  ${oval(14,19.4,10.4,5.1,'#e2ac50')}
  ${oval(14,19.3,7.55,3.62,'none','stroke="#af7732" stroke-width="1.15"')}
  ${path('M11.6 18.9l2.9-1.1 2.3 1.6-2.8 1.2z','#895c35','stroke-width="1.05"')}
  <g transform="rotate(27 27 20)">
  ${oval(27.9,20.8,7.9,10.6,'#9d6f37')}
  ${oval(26.5,19.7,7.9,10.6,'#d39d48')}
  ${oval(26.5,19.7,5.9,8.5,'none','stroke="#93662f" stroke-width="1.1"')}
  ${path('M24.6 17.3l3.8.1-.1 4.5-4-.1z','#f6e6bf','stroke-width="1.25"')}
  </g>
`;
function bottle(full) {
  return `
    ${path('M17 5.6h6.2l.1 8.1c0 2.2 1.6 4 3.5 6.1 1.3 1.4 1.7 3.6 1.7 5.5l-.2 6.7c-.1 2.2-1.7 3.8-3.8 3.9h-9c-2.2-.1-3.8-1.6-3.8-3.9l-.2-6.7c0-1.9.4-4.1 1.6-5.4 2.1-2.2 3.8-4.1 3.8-6.2z',full?'#8eac87':'#a9b9a2')}
    ${path('M13.4 22.7c0-2.3 2.6-4.2 3.6-6.2.9.5 1.9.7 3.2.7 1.5 0 2.5-.2 3.2-.7 1 1.9 3.2 4.3 3.2 6.2l-.2 9.3-1 1.4h-11L13 32z',full?'#db9045':'#d7dec4',noStroke)}
    ${path('M12.2 22.8c4.1 1.1 11.5 1.3 15.6 0v6.4c-3.6 1.1-11.4 1.1-15.4.1z',full?'#f3d29a':'#d5ceb5','stroke-width="1.3"')}
    ${full
      ? path('M18 27a2.4 2.4 0 1 1 4.8 0 2.4 2.4 0 0 1-4.8 0z',red,'stroke="none"') + mark('M20.2 25.8l1.8-1.1',darkLeaf)
      : mark('M17.5 27.1c1.8.3 3.9.3 5.8-.1','#8a8c71')}
    ${mark('M16 31.1v1.1m0-10.7c.5-1.1 1.3-1.9 1.8-2.8m.6-9.4v3.5','#f1e3bb')}
    ${path('M16.1 4.6l1.1-1.2h5.7l1.1 1.2v2.3h-7.9z',full?'#9d8259':'#b2c1ac','stroke-width="1.55"')}
    ${mark('M17.8 5.1h4.4','#e8c992')}
  `;
}
const fishPaperLamp = (blue) => `
  ${mark('M19.4 12.1 20 7.5m0 0c-4.2 0-4.3-4.9.4-4.9 4.3 0 4.2 5 0 5')}
  ${path('M4.9 21.3c.8-4.2 5.6-8.5 12.3-8.5 5.6 0 8.9 3.4 11.8 6.4l6.5-3.8-1.4 6 1.2 6.4-6.6-3.4c-3.7 3.2-7.9 5.8-13.8 5.2-4.6-.5-8.5-2.3-10-4.8l-2.3-1.6z',blue?'#597987':'#b65a46')}
  ${path('M15.2 29.9 13.7 34.1l4.4-1.5 2.5-2.3',blue?'#7b9391':'#d68b6c','stroke-width="1"')}
  ${mark('M11.8 14.2c3.6 3.4 4.1 10.1.6 14.8m6.2-16.2c3.9 4 4 12.2 1.5 16.4m5.6-12.1c1.7 3.5 1.3 6.9.4 9.3m3.5-4.7 4.4-.6','#e5c695')}
  ${blue?mark('M15.7 22.1q2.1-2 4.2-.2l3.1.8 2.7-.4','#f0d7a6'):mark('M14.5 22.4c1.3-.9 2.4-.6 3 .5 1.5-1.5 2.8-1.4 4 .2 1.4-1.4 2.8-1.1 4.2.3','#f0d7a6')}
  ${oval(9.6,20.5,1.65,1.61,'#f4dea5','stroke-width="1"')}
  ${oval(9.35,20.55,.68,.8,ink,noStroke)}
`;
const unknown = `
  ${path('M14.7 9.4c-2.5-1.7-3.2-4.1-2.8-5.7l5.8 2.7 3.9-.8 6-1.5c.3 2.4-1.5 3.8-3.1 5.6 5.4 3.1 9.9 11.1 9.8 17.1-.1 6.2-6.4 7.7-14.3 7.8-8 .1-14.6-1.7-14.5-8.5.2-6 4.3-13.1 9.2-16.7z','#d6b687')}
  ${mark('M12.6 11.5c4.7 1.7 9.5 1.7 14.4-.2m-1.1 5.4c2.4 2.7 4.3 6.9 4.5 10','#9c7951')}
  ${path('M18.7 18.4l6.8 2.7 1.1 5.4-6.6 1.6-3-5.1z',paper,'stroke-width="1.2"')}
`;

// 自己掌勺的盘子添了菜和葱，阿粟做的看起来更朴素。
const garnish = grains('#637f52',[[17.4,18,-18],[22.3,18.2,38],[24,20,-15],[14.5,21.5,26]]);
const handRice = riceDish(false) + oval(20,17.6,5.8,3.1,'#f1cf77',noStroke) + garnish;
const handTomato = tomatoEgg + oval(20.8,17,4.8,3.1,'#e59d54',noStroke) + garnish;
const handFish = stewedFish + path('M11.2 18.4c4.1-2.8 8.9-2.7 13.2-1.2l3.9-2.3-.4 3.7 2.4 1-5.8.8c-4.7 1.9-8.9 1-13.3-2z','#f4e1a4','stroke-width="1"') + garnish;
const catTomato = tomatoEgg.replaceAll('#e4b55e','#bc9368').replaceAll('#e8b15b','#c69559');
const catFish = stewedFish.replaceAll('#8ea99a','#a4977c').replaceAll('#608756','#946a54');

const wildFruit = path('M12 19Q14 8 26 5M19 11q8 1 8 10M18 12l2 15','none')
  + path('M22 9C24 3 30 3 35 5c-3 6-8 8-13 4Z',darkLeaf)
  + path('M19 11C14 5 10 5 5 8c3 5 9 6 14 3Z',lightLeaf)
  + oval(12,21,6.7,7,'#c4524b') + oval(27,21,6.9,7.3,'#994051')
  + oval(19.7,28,6.7,6.5,'#b34452')
  + mark('M9 19l2-1.6m13.4 1.5 1.8-1.7M17 26l2-1.5','#ffbf88');
const wildGreens = path('M18 28Q7 29 4 19l5 .4-4-7 7 2-1-6c8 4 10 11 7 20Z','#779153')
  + path('M18 27Q10 17 19 3l3 6 4-2-1 8 4-2q-1 8-11 14Z','#a1af59')
  + path('M19 28q3-10 13-14l-1 5 6-1-4 6 2 2q-5 6-16 2Z','#63834d')
  + path('M13 33l5-6 2-3 3 2-5 10Z','#d9c98b')
  + mark('M18 29 10 18m9 8 2-14m-1 16 10-6','#e0d993');
const firewood = path('M4 22 23 9l1-5 3 1-1 5 5-1 1 3L8 28Z','#9b6946')
  + path('M8 27 31 12l4 4L11 33Z','#bb8456')
  + path('M14 31 28 20l2-6 3 2-1 3 4-1 1 4-19 13Z','#936043')
  + oval(7,25,2.8,3.1,'#efc58c') + oval(11.4,30.6,2.7,3.2,'#f2cd94')
  + oval(16.8,33.3,2.6,2.8,'#e4b578')
  + path('M14 15l4-3q7 4 10 16l-4 3q-3-11-10-16Z','#e0bd77')
  + mark('M17 14q6 5 9 15','#896344');
const bambooShoot = path('M9 28Q12 14 26 4q5 12 3 24-7 10-20 0Z','#c99551')
  + path('M13 20 14 12l7 4q5-3 9-10v15l-13 6Z','#908b49')
  + path('M9 27 9 15q9 8 20 8l-2 7Z','#d6a660')
  + path('M8 29q13-5 23-15l-2 16q-10 7-21-1Z','#ae7a46')
  + oval(18,30,10.6,4.8,'#f4d59a')
  + mark('M12 30q6 4 13 0M14 22l3 1m7-11 2-3','#ae824a');
const mountainMushroom = path('M12 16Q14 22 9 28c-1 8 14 7 13 0l-4-12Z','#ecd5a0')
  + path('M4 18C3 8 14 3 21 7q8 4 7 11-13 5-24 0Z','#985a3f')
  + mark('M9 13q2-4 7-4m-3 16-1 4','#eebd7c')
  + path('M26 24 23 32q5 4 10 0l-3-9Z','#f0daa7')
  + path('M19 24c1-9 12-12 17-3q3 6-7 6l-8-1Z','#ba774a')
  + mark('M24 21q2-3 5-2','#ffdaa3');

// 同样的盘碗，配菜和汤色随菜谱变化。
const steam = mark('M16 12q3-2 1-5m6 5q3-3 1-6','#a57750');
const plate = oval(20,25,16,7.5,'#658476') + oval(20,23,16,7.2,'#b1c3a7')
  + oval(20,23,12,5.2,'#eddfb8','stroke="#799586" stroke-width="1"') + steam;
const bowl = broth => path('M5 20q3 14 15 14t15-14Z','#799783')
  + oval(20,20,15.2,7.7,'#dbe0bc') + oval(20,20.8,12.2,5.4,broth,'stroke="#998659" stroke-width="1"') + steam;
const friedEgg = path('M10 22l3-6 6 1 1 7-6 2Zm11-3 4-4 6 5-2 5-6-1Z','#f0be55','stroke-width="1.1"')
  + grains('#fff1ac',[[14,19,-25],[25,19,30],[27,22,-10]]);
const leafTips = path('M18 24q-9 0-11-7 7-2 11 7Zm1-3q-5-6-1-10 5 4 1 10Zm1 4q3-8 11-7-1 7-11 7Z','#668949','stroke-width="1.1"')
  + mark('M12 20l5 3m6 0 5-3','#c2d076');
const slicedShoot = path('M10 20l6-7 4 9-8 2Zm11-3 9-3-3 10-6-2Z','#f9db91','stroke-width="1.1"')
  + mark('M13 19l5-2m6 3 4-2','#c49451');
const mushroomCaps = path('M8 17q4-11 12-2l-4 4Zm13 6q4-10 11-2l-4 4Z','#a26140','stroke-width="1.15"')
  + mark('M12 15l3-1m10 7 2-1','#f6ce8a');
const fruitJam = path('M10 13h20v4q5 5 2 15-12 6-24 0-3-10 2-15Z','#cc975f')
  + path('M9 22q10-3 22 0l-1 9q-10 4-20 0Z','#ad4251','stroke-width="1"')
  + path('M9 10q11-6 22 0l3 7-7-1-3 3-6-3-6 2-6-2Z','#f5d89b')
  + oval(20,10,10.7,3.4,'#b2484c') + mark('M13 23v5m2-19h4','#ffe7af');
const mountainMeals = {
  fruitJam,
  greensEgg: plate + friedEgg + leafTips,
  shootSoup: bowl('#e5ba73') + slicedShoot + mushroomCaps,
  bambooRice: riceDish(false) + slicedShoot + garnish,
  greensSoup: bowl('#b5bb70') + leafTips,
  mushroomFish: stewedFish + mushroomCaps,
  pepperEggplant: plate + path('M8 19q4-5 10 3l-4 4Zm9-3 9-2 4 4-9 4Zm3 7 10-2-1 4-8 2Z','#7d5976','stroke-width="1.1"')
    + path('M12 15q7 0 11 9l-5-2Zm10 4 7-6 1 4Z','#82a04b','stroke-width="1.1"'),
  pumpkinCorn: bowl('#e5a847') + grains('#fff1a0',[[13,19,-10],[16,23,20],[22,18,15],[26,22,-12],[20,24,-35]])
    + path('M15 16l3-3 4 3-3 5Zm8 4 5-4 2 5-6 2Z','#da7c34','stroke-width="1.1"'),
  radishFish: stewedFish + oval(14,17,4.6,2.7,'#fff0c9','stroke-width="1"')
    + oval(25,24,4,2.6,'#f7e3b4','stroke-width="1"'),
  gardenGreens: plate + path('M9 23q2-7 16-9l-2 9-6 3Z','#95a958') + leafTips,
  cucumberEgg: plate + friedEgg + [13,20,26].map((x,i) =>
    oval(x, i===1 ? 17 : 23, 3.7, 2.5, '#d1da84', 'stroke="#496c41" stroke-width="1.5"')).join(''),
};

const art = Object.freeze({
  ...CROP_ICON_ART,
  wildFruit, wildGreens, firewood, bambooShoot, mountainMushroom,
  ...mountainMeals,
  rice, egg, greens: leafy, tomato: tomatoMotif, streamFish: fish(), smallFish: fish(true),
  friedRice: riceDish(false), friedRiceOk: riceDish(true), tomatoEgg, stewedFish,
  handFriedRice:handRice, handTomatoEgg:handTomato, handStewedFish:handFish, catTomatoEgg:catTomato, catStewedFish:catFish,
  sodaFull: bottle(true), sodaEmpty: bottle(false), greensSeed: seedPacket(seedLeaves,'#a99a6b'),
  choreStraw:wood,choreBamboo:wood,choreTwine:rope,
  strawShoes: '<ellipse cx="13" cy="21" rx="6" ry="13" fill="#c3a06a"/><ellipse cx="28" cy="21" rx="6" ry="13" fill="#c3a06a"/><path d="M8 13l10 10m-10 0l10-10m5 0l10 10m-10 0l10-10M8 28h10m5 0h10" fill="none" stroke="#77613e" stroke-width="2"/>',
  driedEggplant: '<path d="M12 8h18l-2 8 6 14-5 6H11l-5-6 8-14z" fill="#c3ac7c" stroke="#776144"/><path d="M12 17h17M12 23q7-5 16 0M12 28q7-5 16 0" stroke="#6c5c51" fill="none" stroke-width="3"/>',
  tomatoSeed: seedPacket(seedTomato,'#af754d'), wood, rope, stones, money, unknown,
});


// 彩绘分件按实物轮廓裁切；矢量版作为资源不可用时的备用图。
const PAINTED = new Set([
  'egg','friedRice','friedRiceOk','greens','greensSeed','money','rice','smallFish','sodaEmpty',
  'sodaFull','stewedFish','stones','streamFish','tomato','tomatoEgg','tomatoSeed','wood',
]);
export function makeItemIcon(key, { className = '', size = 32, paper = null } = {}) {
  const kind = itemIconKey(key);
  const icon = document.createElementNS(NS, 'svg');
  icon.setAttribute('class', `bs-item-icon${className ? ' '+className : ''}`);
  icon.setAttribute('viewBox', '0 0 40 40');
  icon.setAttribute('width', size);
  icon.setAttribute('height', size);
  icon.setAttribute('aria-hidden', 'true');
  icon.setAttribute('focusable', 'false');
  icon.dataset.itemIcon = kind;

  const shape = document.createElementNS(NS, 'g');
  shape.setAttribute('stroke', ink);
  shape.setAttribute('stroke-width', '1.55');
  shape.setAttribute('stroke-linecap', 'round');
  shape.setAttribute('stroke-linejoin', 'round');
  // 所有图形来自本模块的常量，不把存档或界面文字写进 SVG。
  const artwork = art[kind] ?? art[MEAL_TIERS[kind]?.icon];
  shape.innerHTML = kind==='fishLantern' ? fishPaperLamp(paper==='blue') : artwork ?? unknown;
  icon.append(shape);
  if(PAINTED.has(kind)){
    const image=document.createElementNS(NS,'image');
    image.setAttribute('width','40');image.setAttribute('height','40');
    image.setAttribute('href',new URL('../assets/runtime/painted-props/'+kind+'.webp',import.meta.url).href);
    image.addEventListener('load',()=>{shape.setAttribute('display','none');}, {once:true});
    image.addEventListener('error',()=>image.remove(), {once:true});
    icon.dataset.art='painted';
    icon.append(image);
  }
  return icon;
}
