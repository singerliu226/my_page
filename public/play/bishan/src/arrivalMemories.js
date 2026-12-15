/* 老屋回忆中的道具特写；画面接点由片头共用时间轴安排。 */
const assets = new URL('../assets/arrival/', import.meta.url);
export const ARRIVAL_MEMORY_PLATES = Object.freeze({
  'memory-fan': new URL('memory-fan.webp', assets).href,
  'memory-stove': new URL('memory-stove.webp', assets).href,
});

const TAU = 2 * Math.PI;
const bound = (v) => Math.max(0, Math.min(1, v));
const smooth = (v) => {
  const p = bound(v);
  return p * p * (3 - 2 * p);
};
const pixelSpace = (ctx, w, h) => ctx.scale(1 / w, 1 / h);

function drawFan(ctx, t, image) {
  pixelSpace(ctx, 760, 598);
  // 原来的外圈、支架、开关仍在底图上，更新只限于罩内。
  ctx.save();
  ctx.beginPath();
  ctx.ellipse(328.5, 185, 74.5, 76.5, -.092, 0, TAU);
  ctx.clip();
  const back = ctx.createLinearGradient(277, 115, 380, 249);
  back.addColorStop(0, '#bdd0bb');
  back.addColorStop(.52, '#a9c8b2');
  back.addColorStop(1, '#c2ceab');
  ctx.fillStyle = back;
  ctx.fillRect(249, 103, 162, 165);
  const wallLight = ctx.createRadialGradient(349, 154, 0, 349, 154, 86);
  wallLight.addColorStop(0, 'rgba(239,238,198,.37)');
  wallLight.addColorStop(1, 'rgba(239,238,198,0)');
  ctx.fillStyle = wallLight;
  ctx.fillRect(249, 103, 162, 165);

  withMotorPlane(ctx, () => {
    const spin = 9.6 * t + .15 * (1 - Math.exp(-t * 6));
    for (const [delay, opacity] of [[-.25, .13], [-.125, .23], [0, .77]]) {
      for (let i = 0; i < 4; i++) {
        ctx.save();
        ctx.rotate(spin + delay + i * TAU / 4);
        ctx.globalAlpha *= opacity;
        const blade = ctx.createLinearGradient(10, -2, 62, 18);
        blade.addColorStop(0, '#709b86');
        blade.addColorStop(.7, '#94bea3');
        blade.addColorStop(1, '#a2c6a5');
        ctx.fillStyle = blade;
        ctx.strokeStyle = '#789d85';
        ctx.lineWidth = 1.0;
        ctx.beginPath();
        ctx.moveTo(8, -5);
        ctx.bezierCurveTo(24, -18, 52, -32, 64, -21);
        ctx.bezierCurveTo(70, -12, 63, 13, 51, 19);
        ctx.bezierCurveTo(34, 21, 23, 11, 8, 8);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        ctx.restore();
      }
    }
  });

  // 金属丝在扇叶前面；弯度和椭圆边缘跟原来的一致。
  for (let i = 0; i < 17; i++) {
    const a = i * TAU / 17 + .11;
    const endX = 328.5 + Math.cos(a) * 75;
    const endY = 185 + Math.sin(a) * 77;
    const startX = 317.5 + Math.cos(a) * 15;
    const startY = 192 + Math.sin(a) * 17;
    ctx.beginPath();
    ctx.moveTo(startX, startY);
    ctx.quadraticCurveTo(321 + Math.cos(a + .07) * 44, 186 + Math.sin(a + .07) * 46, endX, endY);
    ctx.lineWidth = 1;
    ctx.strokeStyle = i % 3 === 0 ? 'rgba(89,110,83,.73)' : 'rgba(99,116,88,.53)';
    ctx.stroke();
  }
  for (const [rx, ry, opacity] of [[64.2, 66.5, .56], [71, 73.5, .73]]) {
    ctx.strokeStyle = `rgba(94,113,88,${opacity})`;
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.ellipse(328, 185, rx, ry, -.09, 0, TAU);
    ctx.stroke();
  }
  // 把底图上有笔纹的中心盖画回转轴前方。
  if (image?.naturalWidth) {
    ctx.save();
    ctx.beginPath();
    ctx.ellipse(317.2, 192.7, 20.6, 22, -.12, 0, TAU);
    ctx.clip();
    ctx.drawImage(image, 0, 0, 760, 598);
    ctx.restore();
  }
  ctx.restore();

  if (image?.naturalWidth) {
    // 扇罩边原有的短绳先取掉，再从同一个挂点顺着风摆动。
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(383, 243); ctx.bezierCurveTo(380, 262, 374, 278, 380, 285);
    ctx.lineTo(386, 285); ctx.bezierCurveTo(382, 274, 389, 253, 387, 242);
    ctx.closePath();
    ctx.clip();
    const sw = image.naturalWidth / 760, sh = image.naturalHeight / 598;
    ctx.drawImage(image, 407 * sw, 242 * sh, 11 * sw, 45 * sh, 376, 242, 15, 45);
    ctx.restore();
    const sway = 3.5 + 5.8 * Math.sin(t * 4.6) + 1.6 * Math.sin(t * 11.2);
    ctx.lineCap = 'round';
    ctx.strokeStyle = 'rgba(101,111,83,.72)';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(385, 244);
    ctx.bezierCurveTo(383 + sway * .35, 257, 378 + sway * .68, 274, 381 + sway, 282);
    ctx.stroke();
  }
}

function withMotorPlane(ctx, body) {
  ctx.save();
  ctx.translate(318.4, 192);
  ctx.rotate(-.08);
  ctx.scale(1.08, .91);
  body();
  ctx.restore();
}

function fire(ctx, t) {
  const pulse = .58 + .25 * Math.sin(t * 15.7) + .11 * Math.sin(t * 28.6);
  const glow = ctx.createRadialGradient(542, 290, 1, 542, 290, 26);
  glow.addColorStop(0, `rgba(243,162,78,${.5 + pulse * .25})`);
  glow.addColorStop(.46, 'rgba(221,113,47,.19)');
  glow.addColorStop(1, 'rgba(221,113,47,0)');
  ctx.fillStyle = glow;
  ctx.fillRect(519, 264, 36, 53);
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(535, 280);
  ctx.lineTo(552, 284.5);
  ctx.lineTo(552, 307);
  ctx.lineTo(534.3, 302);
  ctx.closePath();
  ctx.clip();
  ctx.fillStyle = '#673a23';
  ctx.fillRect(533, 283, 21, 27);
  const spread = ctx.createLinearGradient(543, 283, 544, 304);
  spread.addColorStop(0, '#7f4120');
  spread.addColorStop(.68, '#d37836');
  spread.addColorStop(1, '#f0aa58');
  ctx.fillStyle = spread;
  ctx.fillRect(535, 284, 18, 22);
  for (let i = 0; i < 3; i++) {
    const x = 538 + i * 4.3;
    const lift = 9 + 7 * (.5 + .5 * Math.sin(t * (8.9 + i * 1.38) + i * 1.4));
    const tilt = Math.sin(t * 11 + i) * 2;
    ctx.fillStyle = i === 1 ? '#ffcf74' : '#e79a43';
    ctx.beginPath();
    ctx.moveTo(x - 2.8, 304);
    ctx.bezierCurveTo(x - 4.3, 296, x + tilt - 2, 306 - lift, x + tilt, 302 - lift);
    ctx.bezierCurveTo(x + tilt + .4, 309 - lift, x + 6, 295, x + 3.5, 305);
    ctx.closePath();
    ctx.fill();
  }
  // 靠近炭堆的两颗亮点，在灶口内升起后熄掉。
  for (let i = 0; i < 2; i++) {
    const life = (t * 1.8 + i * .47) % 1;
    ctx.fillStyle = `rgba(255,226,154,${.85 * Math.sin(Math.PI * life)})`;
    ctx.beginPath();
    ctx.arc(540 + i * 4 + life * 1.6, 302 - life * 17, 1 - life * .62, 0, TAU);
    ctx.fill();
  }
  ctx.restore();
}

function vapor(ctx, t, x, y, size, intensity) {
  for (let i = 0; i < 5; i++) {
    const life = (((t + i * .259) * .76) % 1 + 1) % 1;
    const blend = Math.sin(Math.PI * life) * intensity;
    const px = x - (7 * life + Math.sin(life * 8.4 + i * .63) * life * 9) * size;
    const py = y - (9 + 71 * life) * size;
    const r = (3.8 + life * 9) * size;
    ctx.save();
    ctx.translate(px, py);
    ctx.rotate(.23 + life * .51);
    ctx.scale(.7 + life * .3, 1.35);
    const plume = ctx.createRadialGradient(0, 0, 0, 0, 0, r);
    plume.addColorStop(0, `rgba(255,253,239,${blend})`);
    plume.addColorStop(.44, `rgba(255,249,234,${blend * .67})`);
    plume.addColorStop(1, 'rgba(250,243,222,0)');
    ctx.fillStyle = plume;
    ctx.fillRect(-r, -r, r * 2, r * 2);
    ctx.restore();
  }
}

function drawStove(ctx, t) {
  pixelSpace(ctx, 840, 482);
  fire(ctx, t);
  ctx.save();
  // 蒸汽从露出的铁锅口起，挡板前不会另生一团白烟。
  ctx.beginPath();
  ctx.moveTo(511, 70);
  ctx.lineTo(583, 70);
  ctx.lineTo(582, 139);
  ctx.lineTo(555, 151);
  ctx.lineTo(555, 190);
  ctx.lineTo(533, 190);
  ctx.closePath();
  ctx.clip();
  vapor(ctx, t, 547, 188, 1.07, .75);
  ctx.restore();

  // 木桌上的饭碗只在瓷口内补出浅色饭粒。
  ctx.beginPath();
  ctx.ellipse(474.2, 121.7, 16.2, 5.2, .015, 0, TAU);
  ctx.fillStyle = '#ede2c5';
  ctx.fill();
  ctx.strokeStyle = 'rgba(136,114,80,.27)';
  ctx.lineWidth = .55;
  for (const [x, y, dx] of [[465,120,1.8],[470,123,2.6],[473,119,2.1],[477,121.3,1.7],[482,121,2.2],[481,125,2],[468,124.5,1.7]]) {
    ctx.beginPath();
    ctx.moveTo(x,y);
    ctx.quadraticCurveTo(x+.6,y-1,x+dx,y-.45);
    ctx.stroke();
  }
  vapor(ctx, t + .42, 475, 119, .46, .48);

  // 一只洗碗石槽。水纹只在水面内展开，不画到盆的砖沿上。
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(348, 392);
  ctx.lineTo(383, 376);
  ctx.lineTo(442, 391);
  ctx.lineTo(409, 406);
  ctx.closePath();
  ctx.clip();
  for(let i=0;i<2;i++){
    const p = (t * 1.42 + i * .31) % 1;
    ctx.strokeStyle = `rgba(221,239,224,${.39 * Math.sin(Math.PI*p)})`;
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.ellipse(392, 392, 2 + p * 24, 1 + p * 6.1, .14, 0, TAU);
    ctx.stroke();
  }
  ctx.restore();
}

function drawCutMelon(ctx, t) {
  pixelSpace(ctx, 363, 275);
  // 汁珠从切面沿低处滑下；整块西瓜、旁边的蒲扇和木桌不漂移。
  const progress = smooth((t - .12) / .82);
  const x = 194 + progress * 6.2;
  const y = 80 + progress * 21;
  const glint = Math.sin(Math.PI * progress);
  ctx.fillStyle = `rgba(140,61,37,${.35 * glint})`;
  ctx.beginPath();
  ctx.ellipse(x+.5, y+1.25, 1.62, 2.3, -.15, 0, TAU);
  ctx.fill();
  ctx.fillStyle = `rgba(255,227,172,${.83 * glint})`;
  ctx.beginPath();
  ctx.ellipse(x-.15, y-.3, .83, 1.33, -.15, 0, TAU);
  ctx.fill();
}

/** ctx 由主时间轴投影到 0–1 的底图坐标；phase 为镜头内秒数。 */
export function drawArrivalMemories(ctx, phase, dims, shotKey, alpha = 1) {
  if (!ctx || alpha <= 0 || !['memory-fan', 'memory-stove', 'table'].includes(shotKey)) return false;
  const t = Math.max(0, phase);
  ctx.save();
  ctx.globalAlpha *= alpha;
  if (shotKey === 'memory-fan') drawFan(ctx, t, dims?.image);
  else if (shotKey === 'memory-stove') drawStove(ctx, t);
  else drawCutMelon(ctx, t);
  ctx.restore();
  return true;
}
