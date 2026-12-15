/* 碧山片头的活动道具。锚点沿用对应插画的坐标。 */
const smooth = x => {
  const p = Math.min(1, Math.max(0, x));
  return p * p * (3 - 2 * p);
};
const bundled = new Map();
const cleanChime = new WeakMap();

function source(key, image) {
  if (image?.complete && image.naturalWidth) return image;
  if (!bundled.has(key)) {
    const im = new Image();
    im.src = new URL(`../assets/arrival/${key}.webp`, import.meta.url).href;
    bundled.set(key, im);
  }
  const im = bundled.get(key);
  return im.complete && im.naturalWidth ? im : null;
}

export function arrivalObjectsReady() {
  return Promise.all(['yard-day', 'yard-memory', 'yard-night', 'threshold', 'window'].map(key => {
    source(key);
    const im = bundled.get(key);
    return im.decode().catch(() => {});
  }));
}

function polygon(ctx, points) {
  ctx.beginPath();
  ctx.moveTo(...points[0]);
  for (const point of points.slice(1)) ctx.lineTo(...point);
  ctx.closePath();
}

function crop(ctx, image, w, h, sx, sy, sw, sh, x, y, dw = sw, dh = sh) {
  ctx.drawImage(image,
    sx * image.naturalWidth / w, sy * image.naturalHeight / h,
    sw * image.naturalWidth / w, sh * image.naturalHeight / h, x, y, dw, dh);
}

function chimeHead(ctx) {
  ctx.beginPath();
  ctx.moveTo(323.1, 31.5);
  ctx.lineTo(327.8, 31.5);
  ctx.bezierCurveTo(326.6, 41, 328.2, 50, 328.4, 56);
  ctx.bezierCurveTo(335, 58, 336, 67, 338.9, 74.2);
  ctx.bezierCurveTo(338.4, 80.2, 319.1, 80.7, 314, 76.2);
  ctx.bezierCurveTo(317.3, 70.7, 316.8, 59.9, 323, 56.4);
  ctx.closePath();
}

function chimeTail(ctx) {
  ctx.beginPath();
  ctx.moveTo(323.3, 76.2);
  ctx.bezierCurveTo(329.7, 77.6, 324.4, 86.5, 330, 90.5);
  ctx.bezierCurveTo(327.8, 102, 336.6, 109.6, 336.8, 116.8);
  ctx.bezierCurveTo(331.9, 118.1, 326.2, 110.1, 325.3, 103.1);
  ctx.bezierCurveTo(324, 98.4, 326.6, 95.6, 324.3, 91.8);
  ctx.bezierCurveTo(320.6, 84.9, 325, 81, 323.3, 76.2);
  ctx.closePath();
}

function smoothWall(image, shift) {
  if (cleanChime.has(image)) return cleanChime.get(image);
  const w = 92, h = 184;
  const patch = document.createElement('canvas');
  patch.width = w;
  patch.height = h;
  const dst = patch.getContext('2d', { willReadFrequently: true });
  crop(dst, image, 960, 540, 345 + shift, 30, 15, 92, 0, 0, w, h);
  const data = dst.getImageData(0, 0, w, h);
  // 扩出一圈过渡带，把旧玻璃外沿和纸签末端一起盖住。
  const zones = [[30, 323, 328], [38, 322, 330], [53, 321, 331], [58, 316, 338],
    [72, 311, 343], [81, 311, 343], [86, 321, 334], [98, 320, 334], [113, 327, 342], [119, 327, 342]];
  for (let j = 0; j < h; j++) {
    const y = 30 + j / 2;
    const next = zones.findIndex(p => p[0] > y);
    const low = zones[Math.max(0, (next < 0 ? zones.length : next) - 1)];
    const high = zones[next < 0 ? zones.length - 1 : next];
    const a = high[0] > low[0] ? (y - low[0]) / (high[0] - low[0]) : 0;
    const left = low[1] + (high[1] - low[1]) * a;
    const right = low[2] + (high[2] - low[2]) * a;
    const vertical = smooth((y - 30) / 3) * smooth((122 - y) / 3);
    for (let i = 0; i < w; i++) {
      const x = 304 + i / 2;
      data.data[(j * w + i) * 4 + 3] = 255 * vertical * smooth((x - left + 2.5) / 2.5)
        * smooth((right + 2.5 - x) / 2.5);
    }
  }
  dst.putImageData(data, 0, 0);
  cleanChime.set(image, patch);
  return patch;
}

function drawChime(ctx, image, t, key) {
  const shift = key === 'yard-night' ? 1.7 : key === 'yard-memory' ? .3 : 0;
  const angle = .125 * Math.sin(t * 4.5) + .028 * Math.sin(t * 8.25 - .6);
  const tailWave = .16 * Math.sin((t - .085) * 4.5) + .075 * Math.sin(t * 7.8 + .8);
  ctx.save();
  ctx.translate(shift, 0);
  ctx.drawImage(smoothWall(image, shift), 304, 30, 46, 92);

  ctx.translate(325.4, 31.6);
  ctx.rotate(angle);
  ctx.translate(-325.4, -31.6);
  ctx.save();
  chimeHead(ctx);
  ctx.clip();
  crop(ctx, image, 960, 540, 312 + shift, 30, 30, 51, 312, 30);
  ctx.restore();

  ctx.translate(326.1, 77.8);
  ctx.rotate(tailWave);
  ctx.translate(-326.1, -77.8);
  chimeTail(ctx);
  ctx.clip();
  crop(ctx, image, 960, 540, 320 + shift, 74, 20, 45, 320, 74);
  ctx.restore();
}

// 门叶保留原来的木纹，右边那根合页轴位置不变。
const DOOR = [[145.2, 0], [223.7, 0], [223.8, 117.9], [214.4, 116.6], [151.2, 80.9], [146.7, 76.2], [145.9, 65.2]];
function openDoor(ctx, image, t, cue) {
  const age = t - cue;
  if (age <= 0) return;
  const turn = smooth(age / 1.58);
  const flutter = age > .8 ? Math.sin((age - .8) * 7) * .027 * Math.exp(-(age - .8) * 2.9) : 0;
  const open = Math.min(1, Math.max(0, turn + flutter));
  const pivot = 223.75;
  ctx.save();
  polygon(ctx, DOOR);
  ctx.clip();
  const room = ctx.createLinearGradient(143, 10, 220, 85);
  room.addColorStop(0, '#60766d');
  room.addColorStop(.64, '#536960');
  room.addColorStop(1, '#3c544f');
  ctx.fillStyle = room;
  ctx.fillRect(140, 0, 86, 120);
  // 延展门左侧原有的地板纹理，按可见接缝推算纵深。
  ctx.save();
  ctx.translate(145, 0);
  ctx.transform(-2.20, -.53 * 3.20, 0, 1, 0, 0);
  ctx.translate(-145, 0);
  crop(ctx, image, 332, 309, 107.5, 0, 37.5, 146, 107.5, 0);
  ctx.restore();
  ctx.restore();

  ctx.save();
  polygon(ctx, [[101, 173], [116, 142], [154, 128], [212, 105], [250, 126], [283, 157], [324, 213], [274, 248], [181, 227], [130, 203]]);
  ctx.clip();
  const spill = ctx.createLinearGradient(172, 144, 247, 227);
  spill.addColorStop(0, `rgba(255,237,178,${.34 * open})`);
  spill.addColorStop(.24, `rgba(255,222,150,${.27 * open})`);
  spill.addColorStop(1, 'rgba(255,225,153,0)');
  polygon(ctx, [[137, 148], [204 + 19 * open, 124], [227 + 78 * open, 139 + 49 * open],
    [207 + 48 * open, 168 + 61 * open], [161 - 25 * open, 175 + 28 * open]]);
  ctx.fillStyle = spill;
  ctx.fill();
  ctx.restore();

  ctx.save();
  ctx.translate(pivot, 0);
  ctx.transform(1 - .70 * open, .16 * open, 0, 1, 0, 0);
  ctx.translate(-pivot, 0);
  polygon(ctx, DOOR);
  ctx.clip();
  crop(ctx, image, 332, 309, 144, 0, 82, 121, 144, 0);
  if (open > .05) {
    ctx.fillStyle = `rgba(46,38,26,${open * .19})`;
    ctx.fillRect(144, 0, 82, 121);
  }
  ctx.restore();
}

const PANE = [[149.5, 134], [194.7, 120], [205.5, 245.1], [159.6, 262.6]];
const clothPath = (ctx, wind = 0) => {
  ctx.beginPath();
  ctx.moveTo(149.2, 133.5);
  ctx.bezierCurveTo(150.3 + wind * .52, 151, 158.7 + wind, 184, 173.5 + wind, 200);
  ctx.bezierCurveTo(181.6 + wind, 207, 188 + wind * .85, 211, 191 + wind * .88, 221);
  ctx.bezierCurveTo(194 + wind * .94, 232, 196 + wind, 240, 195.4 + wind, 248);
  ctx.lineTo(205.8, 245.2);
  ctx.lineTo(194.9, 119.6);
  ctx.closePath();
};
function drawCurtain(ctx, image, t) {
  const wind = 4.7 + 6.5 * Math.sin(t * 4.25 + .8) + 1.4 * Math.sin(t * 9);
  ctx.save();
  polygon(ctx, PANE);
  ctx.clip();
  ctx.save();
  clothPath(ctx);
  ctx.clip();
  // 还原帘子掀开时透出的玻璃底色；只在玻璃格内作画。
  const glass = ctx.createLinearGradient(159, 139, 192, 259);
  glass.addColorStop(0, '#586957');
  glass.addColorStop(.6, '#536b61');
  glass.addColorStop(1, '#79847a');
  ctx.fillStyle = glass;
  ctx.fillRect(145, 116, 63, 151);
  ctx.restore();
  clothPath(ctx, wind);
  const fabric = ctx.createLinearGradient(161, 177, 202, 186);
  fabric.addColorStop(0, '#caba96');
  fabric.addColorStop(.58, '#d1c39a');
  fabric.addColorStop(1, '#a89b79');
  ctx.fillStyle = fabric;
  ctx.fill();
  ctx.clip();
  ctx.strokeStyle = 'rgba(100,87,61,.37)';
  ctx.lineWidth = .72;
  for (let i = 0; i < 3; i++) {
    const x = 165 + i * 7;
    ctx.beginPath();
    ctx.moveTo(x, 127);
    ctx.bezierCurveTo(x + 1 + wind * .39, 158, x + 14 + wind * .87, 192, x + 19 + wind * .62, 218);
    ctx.bezierCurveTo(x + 22 + wind * .6, 231, x + 20 + wind * .7, 240, x + 21 + wind * .8, 252);
    ctx.stroke();
  }
  ctx.restore();
  // 特写顶边同一只风铃下露出的小纸签。
  ctx.save();
  polygon(ctx, [[309.5, 4.8], [317.1, 5], [318, 25.4], [326.5, 59.8], [326.5, 63.7],
    [321.3, 64.3], [313.1, 53.7], [311.3, 36.7], [312.3, 24]]);
  ctx.clip();
  crop(ctx, image, 446, 368, 336, 4, 23, 63, 307, 4, 23, 63);
  ctx.restore();
  ctx.save();
  ctx.translate(313.5, 5);
  ctx.rotate(Math.sin(t * 4.4) * .17);
  ctx.translate(-313.5, -5);
  polygon(ctx, [[309.5, 4.8], [317.1, 5], [318, 25.4], [326.5, 59.8], [326.5, 63.7],
    [321.3, 64.3], [313.1, 53.7], [311.3, 36.7], [312.3, 24]]);
  ctx.clip();
  crop(ctx, image, 446, 368, 307, 4, 23, 63, 307, 4);
  ctx.restore();
}

/** ctx 已经投影到 0–1 的画面空间；时间为当前镜头内的秒数。 */
export function drawArrivalObjects(ctx, time, dims = {}, shotKey, alpha = 1) {
  if (alpha < .015) return;
  const key = shotKey === 'present' ? 'yard-day' : shotKey;
  if (!['yard-day', 'yard-night', 'yard-memory', 'threshold', 'window'].includes(key)) return;
  const im = source(key, dims.image);
  if (!im) return;
  ctx.save();
  ctx.globalAlpha *= alpha;
  ctx.imageSmoothingEnabled = true;
  if (key === 'threshold') {
    ctx.scale(1 / 332, 1 / 309);
    openDoor(ctx, im, time, dims.cueTime ?? 2.803);
  } else if (key === 'window') {
    ctx.scale(1 / 446, 1 / 368);
    drawCurtain(ctx, im, time);
  } else {
    ctx.scale(1 / 960, 1 / 540);
    drawChime(ctx, im, time + (shotKey === 'present' ? .6 : 0), key);
  }
  ctx.restore();
}
