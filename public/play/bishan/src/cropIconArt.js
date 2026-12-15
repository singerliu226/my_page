// 新作物沿用现有行囊图标的墨线、纸袋与乡村配色。
const p=(d,c)=>`<path d="${d}" fill="${c}"/>`;
const e=(x,y,rx,ry,c)=>`<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${c}"/>`;
const line=(d,c='#879259')=>`<path d="${d}" fill="none" stroke="${c}" stroke-width="1.1"/>`;
const radish=p('M14 17c1-5 12-6 14 0 2 7-5 13-9 18l-2-2c-4-7-6-12-3-16z','#eee2c6')
  +p('M14 18c2-4 9-4 13-1-4-7-12-6-13 1z','#b8c49a')
  +p('M19 15C10 15 6 11 7 5c7 1 12 5 12 10zm2 0c-4-7-3-10 1-13 4 5 4 8-1 13zm2 0c2-7 6-10 12-9-1 6-6 10-12 9z','#6b8a52')
  +line('M14 23l4 1m-3 3 4 1m3-7 3-1','#baaf8e');
const cucumber=p('M9 28C2 24 21 5 28 7c10 1 2 12-1 16-7 10-13 13-18 5z','#68864e')
  +p('M11 28C6 25 22 10 26 9c5 0-2 9-4 12-6 7-8 9-11 7z','#a2af6a')
  +line('M11 25l12-12m-8 14 12-13','#68864e')+e(16,17,.7,.7,'#d6c995')+e(22,20,.7,.7,'#d6c995')
  +p('M28 8c2-4 4-4 7-4l-1 3-4 3z','#576f48');
const eggplant=p('M18 10c-9 1-15 15-8 21 7 7 21-2 20-11-1-6-7-11-12-10z','#68506f')
  +p('M12 20c-3 4-3 8 0 9 2 0 2-3 2-5 1-3 0-5-2-4z','#aa8a9e')
  +p('M20 5l-5 7 1 5 6-3 6 3-1-7-4-3 1-4z','#728451');
const corn=p('M14 11c2-7 9-8 13-1 5 8 0 21-6 23-6-1-11-15-7-22z','#d9b253')
  +p('M18 32C5 26 7 18 5 13c10 2 14 9 16 18l-3 1zm3 1c1-11 7-16 14-19-1 10-7 17-14 19z','#789353')
  +line('M16 11l10 1m-11 3 12 1m-11 3 11 1m-10 3 9 1m-9-14 1 16m4-16 1 15','#aa8544')
  +line('M17 7l1-3m3 2 1-3m2 4 2-2','#9b8157');
const pumpkin=e(20,23,15,11,'#c18b4f')+e(14,23,6,10,'#dda661')+e(25,23,6,10,'#d49b56')+e(20,23,5,11,'#e1b16b')
  +p('M18 12l-1-6 4-3 3 2-2 5 2 3z','#74804d')
  +line('M10 18c-3 3-3 6-1 9m23-7 1 5','#a47643');
const pepper=p('M25 10C14 4 10 14 14 20c3 4 2 8-5 11 13 2 24-12 21-18l-5-3z','#bf5b44')
  +p('M23 13c-4 0-6 3-4 5l3 1 4-6z','#e39c72')
  +p('M24 9l-7 2 2 4 6-3 5 2-1-5-3-2 1-5-3 1z','#6a7c4d');
const packet=motif=>p('M8 6l21 1 3 4-3 24-22-3-2-22z','#d8b181')
  +p('M9 9l19 1 1 3-2 19-18-2-2-17z','#efe0b7')
  +p('M8 6l21 1-3 5-14-1z','#b58b5b')
  +`<g transform="translate(9 12) scale(.49)" stroke-width="1.8">${motif}</g>`
  +e(32,31,2.5,1.4,'#b4a071');
export const CROP_ICON_ART=Object.freeze({radish,cucumber,eggplant,corn,pumpkin,pepper,
  radishSeed:packet(radish),cucumberSeed:packet(cucumber),eggplantSeed:packet(eggplant),cornSeed:packet(corn),pumpkinSeed:packet(pumpkin),pepperSeed:packet(pepper)});
