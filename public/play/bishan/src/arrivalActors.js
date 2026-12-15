// 入场插画的独立人物层。脚底锚点沿用背向图集及实际接触样本。
const source = new URL('../assets/runtime/boy_back_walk_240.webp', import.meta.url).href;
const frameW = 240;
const frameH = 320;
const cols = 5;
const pivot = [120.2878, 274.2446];
const bodyH = 226.7626;
const idleFrame = 31;

// 每帧对鞋底附近可见像素采的接触点，取本半步的支撑脚。
// 首段右脚支撑，第二段左脚支撑；按银幕方向命名，不表示解剖左右。
const support = [
  [132.5,250], [132.5,250], [132.5,252], [132,254],
  [132,256], [132.5,257], [132.5,258], [132.5,260],
  [132,262], [133,263], [133,265], [133,266],
  [133,268], [133,269], [133,270], [133,271],
  [107,250], [107,251], [106.5,253], [107,254],
  [107,256], [107,258], [107,259], [106,260],
  [106.5,262], [106,263], [106,265], [106,266],
  [106,268], [105.5,269], [105.5,270],
];

const stepRanges = [[1, 15], [16, 30], [0, 15], [16, 30]];
const stepFractions = [0, .23, .48, .7328, 1];
let atlas;

export function arrivalActorsReady() {
  if (typeof Image === 'undefined') return false;
  if (!atlas) {
    atlas = new Image();
    atlas.decoding = 'async';
    atlas.fetchPriority = 'low';
    atlas.src = source;
  }
  return atlas.complete && atlas.naturalWidth >= frameW * cols;
}

const mix = (a, b, p) => a + (b - a) * p;
const clamp = n => Math.max(0, Math.min(1, n));

function poseAt(u, aspect) {
  const scalesAt = p => {
    const y = mix(.265, .237, p) / bodyH;
    return [y / aspect, y];
  };
  const rootBefore = [0, 0];
  let frame = idleFrame;
  let scales = scalesAt(1);

  for (let i = 0; i < stepRanges.length; i++) {
    const [min, max] = stepRanges[i];
    const from = stepFractions[i];
    const to = stepFractions[i + 1];
    const p = clamp((u - from) / (to - from));
    const at = Math.min(max, min + Math.floor((max - min + 1) * p));
    const startScale = scalesAt(from);
    const endScale = scalesAt(mix(from, to, p));
    for (let k = 0; k < 2; k++) {
      // 同一半步里，脚下一点留在原地，身体随原帧变化；交脚时从上一帧位置接起。
      rootBefore[k] += (support[min][k] - pivot[k]) * startScale[k]
        - (support[at][k] - pivot[k]) * endScale[k];
    }
    frame = at;
    scales = endScale;
    if (p < 1) break;
  }

  return { frame: u < 1 ? frame : idleFrame, root: rootBefore, scales };
}

/**
 * 按底图的物理坐标绘制，不把动作做在屏幕固定位置上。
 * time 是当前镜头内的秒数；dims.width / height 是调用方使用的画布单位。
 */
export function drawArrivalActors(ctx, time, dims, shotKey, alpha = 1) {
  if (!ctx || (shotKey !== 'yard-day' && !(shotKey === 'present' && dims.presentActor))
      || alpha <= 0 || !arrivalActorsReady()) return false;
  const { width = 1, height = 1, stopAt = 2.55, walkFrom = .07, walkTo = [.458, .721] } = dims;
  const image = dims.image ?? dims.plate;
  const aspect = image?.naturalWidth && image?.naturalHeight
    ? image.naturalWidth / image.naturalHeight : 16 / 9;
  const u = shotKey === 'present' ? 1 : clamp((time - walkFrom) / Math.max(.2, stopAt - walkFrom));
  const destination = poseAt(1, aspect);
  const pose = poseAt(u, aspect);
  const x = (walkTo[0] + pose.root[0] - destination.root[0]) * width;
  const y = (walkTo[1] + pose.root[1] - destination.root[1]) * height;
  const sx = pose.scales[0] * width;
  const sy = pose.scales[1] * height;
  const frame = time <= walkFrom ? idleFrame : pose.frame;

  ctx.save();
  ctx.globalAlpha *= alpha;

  const glowR = 35 * sx;
  ctx.save();
  ctx.translate(x, y - 2 * sy);
  ctx.scale(1, sy / sx * .41);
  const shadow = ctx.createRadialGradient(0, 0, 0, 0, 0, glowR);
  shadow.addColorStop(0, 'rgba(57, 48, 35, .30)');
  shadow.addColorStop(.44, 'rgba(57, 48, 35, .18)');
  shadow.addColorStop(1, 'rgba(57, 48, 35, 0)');
  ctx.fillStyle = shadow;
  ctx.fillRect(-glowR, -glowR, glowR * 2, glowR * 2);
  ctx.restore();

  ctx.drawImage(atlas, (frame % cols) * frameW, Math.floor(frame / cols) * frameH, frameW, frameH,
    x - pivot[0] * sx, y - pivot[1] * sy, frameW * sx, frameH * sy);
  ctx.restore();
  return true;
}
