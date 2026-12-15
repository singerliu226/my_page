// 夜里相见。门前无人物底片沿用同一幅夜景取景，人物动作各有自己的支点。
const plateUrl = new URL('../assets/arrival/night-welcome.webp', import.meta.url);
const actorUrl = new URL('../assets/runtime/boy_walk_front_right_trial_atlas.webp', import.meta.url);
const W = 768, H = 432, X = 667, Y = 307;
const scene = { plate: null, actor: null };
const clamp = (x, min = 0, max = 1) => Math.max(min, Math.min(max, x));
const ease = x => { x = clamp(x); return x * x * (3 - 2 * x); };
const nudge = (t, start, end) => Math.sin(Math.PI * clamp((t - start) / (end - start)));
const asset = (key, url) => {
  if (!scene[key]) {
    const i = new Image();
    i.decoding = 'async';
    i.fetchPriority = 'low';
    i.src = url;
    scene[key] = i;
  }
  return scene[key];
};

export function arrivalNightReady() {
  return Promise.allSettled([asset('plate', plateUrl).decode(), asset('actor', actorUrl).decode()]);
}

const contacts = [[258,430.8],[250.3,430.8],[248.3,430.2],[246.5,429.2],[244.6,428],[205.7,430.5],
  [204.6,439.1],[198.5,448.3],[193.5,448.6],[192.5,448.3],[191.2,447.4],[189.5,446.5],[185.5,443.7],[179.7,438.8]];
const step = [[0,4],[5,13],[0,4],[5,13]];
const walkAt = .93, stopAt = 2.74;
const boyFinal = [115, 367], boyScale = .64;
const approach = (phase) => {
  const u = clamp((phase - walkAt) / (stopAt - walkAt));
  if (u >= 1) return [14, boyFinal[0], boyFinal[1]];
  const i = Math.min(3, Math.floor(u * 4));
  const q = u * 4 - i;
  const [f0,f1] = step[i];
  const fa = Math.min(f1, f0 + Math.floor(q * (f1 - f0 + 1)));
  const fb = Math.min(f1, fa + 1);
  const m = (q * (f1 - f0 + 1)) % 1;
  let dx = 0;
  for (let j = i; j < 4; j++) {
    const [a,b] = step[j];
    const sx = j === i ? contacts[fa][0] * (1 - m) + contacts[fb][0] * m : contacts[a][0];
    dx += sx - contacts[b][0];
  }
  const stand = phase < walkAt;
  return [stand ? 14 : fa, boyFinal[0] - dx * boyScale, boyFinal[1] - 11 * (1-u) +
    (stand ? 0 : (contacts[f0][1] - contacts[fa][1]) * boyScale * .42)];
};

function drawBoy(ctx, image, phase) {
  if (!image?.complete || !image.naturalWidth) return;
  const [frame,x,y] = approach(phase);
  ctx.save();
  ctx.translate(x, y);
  // 暖光从左上来，脚下的影子随站立位置斜向右后。
  ctx.scale(1,.31);
  const shadow = ctx.createRadialGradient(14, 13, 2, 14, 13, 39);
  shadow.addColorStop(0,'rgba(19,65,74,.30)');
  shadow.addColorStop(.48,'rgba(28,91,102,.16)');
  shadow.addColorStop(1,'rgba(37,96,108,0)');
  ctx.transform(1,.4,0,1,0,0);
  ctx.fillStyle = shadow;
  ctx.fillRect(-31,-26,94,94);
  ctx.restore();
  ctx.save();
  ctx.filter = 'brightness(.93) saturate(.73)';
  ctx.drawImage(image, (frame % 4) * 384, Math.floor(frame / 4) * 512, 384,512,
    x - 201.375*boyScale, y - 442*boyScale, 384*boyScale, 512*boyScale);
  ctx.restore();
}

const path = (ctx, points) => {
  ctx.beginPath(); ctx.moveTo(...points[0]);
  for (const p of points.slice(1)) ctx.lineTo(...p);
  ctx.closePath();
};
const girlLeftArm = [[832.5,551.1],[837.8,554.7],[847.3,558.1],[843.9,574.6],[841.5,588.7],
  [838.7,593.8],[833,596.0],[827.9,594.2],[824.4,589.8],[823.9,584.0],[826.5,577.5],
  [827.8,568.5],[829.7,557.8]];
const girlClear = [[831.8,551.2],[838.6,554.5],[845.9,558.9],[842.6,573.4],[840.9,588.7],
  [838.3,595.3],[832.0,597.3],[826.0,595.5],[823.4,590.9],[822.4,584.4],[825.1,577],
  [826.7,567.9],[828.6,556.8]];
const tailShape = [[1154,646],[1168,647],[1175,645],[1182,638],[1188,634],[1194,636],
  [1198,644],[1197,651],[1188,660],[1176,666],[1164,669],[1150,669]];
const tailClear = [[1159,644],[1168,645],[1175,642],[1182,635],[1189,632],[1196,635],
  [1200,643],[1199,652],[1189,662],[1176,669],[1163,671],[1147.4,670],[1153.5,655]];
const girlContour = [[865,412],[894,408],[922,421],[936,435],[943,456],[945,479],[957,496],
  [942,503],[938,513],[913,518],[928,533],[939,560],[932,575],[936,603],[930,614],
  [922,616],[921,633],[916,644],[916,671],[908,693],[893,700],[883,696],[884,681],
  [888,667],[888,647],[875,642],[872,665],[862,679],[841,681],[833,675],[835,666],
  [850,655],[850,631],[838,627],[834,610],[838,593],[827,596],[823,590],[824,580],
  [829,550],[827,542],[832,532],[850,517],[831,510],[822,501],[824,492],[830,481],
  [830,459],[836,436],[852,422]];

const identical = (ctx, im) => ctx.drawImage(im, X, Y, W, H);
const crop = (ctx, im, sx, sy, sw, sh, x, y, w = sw, h = sh) => ctx.drawImage(im,
  (sx-X)*im.naturalWidth/W, (sy-Y)*im.naturalHeight/H, sw*im.naturalWidth/W, sh*im.naturalHeight/H, x,y,w,h);

function drawGirl(ctx, im, t) {
  // 两人前后站在两块石板上，女孩挡住身后男孩可能接近的那一小段轮廓。
  ctx.save(); path(ctx,girlContour); ctx.clip(); identical(ctx, im); ctx.restore();

  let bend = ease((t-2.57)/.43) * (1 - ease((t-3.47)/.43));
  if (bend > .008) {
    // 去掉放下的那条前臂，再让素材围着袖口而不是手腕转动。
    ctx.save();
    path(ctx,girlClear); ctx.clip();
    crop(ctx,im,794,548,30,53,821,548);
    ctx.restore();
    ctx.save();
    ctx.translate(839,557);
    ctx.rotate(bend*(1.55 + .18*Math.sin((t-2.92)*13)));
    ctx.translate(-839,-557);
    path(ctx,girlLeftArm); ctx.clip(); identical(ctx,im); ctx.restore();
    ctx.fillStyle = '#caac7f';
    ctx.beginPath(); ctx.ellipse(839,555.5,5.2,3.4,.44,0,Math.PI*2); ctx.fill();
  }
  const blink = Math.max(nudge(t,2.42,2.63), nudge(t,4.01,4.21));
  if (blink > .1) {
    lid(ctx,im,849,475,6, '#d7bd92',blink);
    lid(ctx,im,881.2,484,6, '#d6bc97',blink);
  }
}

function lid(ctx,im,x,y,size,color,close) {
  ctx.save();
  ctx.globalAlpha *= clamp(close*1.23);
  const g = ctx.createRadialGradient(x,y,size*.52,x,y,size*1.16);
  g.addColorStop(0,color); g.addColorStop(.75,color); g.addColorStop(1,'rgba(212,190,145,0)');
  ctx.fillStyle = g; ctx.fillRect(x-size*1.3,y-size*1.3,size*2.6,size*2.6);
  ctx.beginPath();
  ctx.moveTo(x-size*.76,y+.1);
  ctx.quadraticCurveTo(x-.25,y-size*.51,x+size*.78,y+.7);
  ctx.lineWidth = 1.18; ctx.lineCap = 'round'; ctx.strokeStyle = '#61513a'; ctx.stroke();
  ctx.restore();
}

function drawCat(ctx,im,t) {
  const flick = ease((t-4.62)/.25)*(1-ease((t-5.66)/.38));
  const bend = flick*(.45 + .18*Math.sin((t-4.82)*11));
  if (flick > .008) {
    ctx.save();
    path(ctx,tailClear); ctx.clip();
    crop(ctx,im,1202,631,51,45,1149,631);
    ctx.restore();
    ctx.save();
    ctx.translate(1156.2,654);
    ctx.rotate(-bend);
    ctx.translate(-1156.2,-654);
    path(ctx,tailShape); ctx.clip(); identical(ctx,im); ctx.restore();
  }
  const blink = nudge(t,5.03,5.25);
  if (blink > .1) {
    lid(ctx,im,1080.3,530.5,6, '#d2be91',blink);
    lid(ctx,im,1109.0,540.5,6, '#cbb991',blink);
  }
}

/** 调用方把画布投影到夜景底片的 0..1 坐标。 */
export function drawArrivalNight(ctx, phase, dims, shotKey, alpha = 1) {
  if (!ctx || (shotKey !== 'yard-night' && shotKey !== 'night-welcome') || alpha <= 0) return false;
  const fallback = asset('plate', plateUrl);
  const given = dims?.image || dims?.plate;
  const im = given?.complete && given.naturalWidth && given.src?.includes('night-welcome') ? given : fallback;
  if (!im.complete || !im.naturalWidth) return false;
  const actor = asset('actor', actorUrl);
  ctx.save();
  ctx.globalAlpha *= alpha;
  ctx.scale(1/W,1/H);
  drawBoy(ctx,actor,phase);
  ctx.translate(-X,-Y);
  drawGirl(ctx,im,phase);
  drawCat(ctx,im,phase);
  ctx.restore();
  return true;
}
