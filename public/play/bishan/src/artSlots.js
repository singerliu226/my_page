// 可替换资产注册表的读取（数据在 engine/art-slots.json）。
// 加载时：status 为 approved 且 file 能载入就用文件，否则用程序占位（Canvas 画的纯色小人 / 纯色材质）。
// 图片只认真实 alpha，不按底色抠图，也不按外接框拉伸；世界尺寸 = heightM / (footY - headY) 米每像素。
// 碰撞一律来自世界数据里的占地格，不看图片的透明区。

let SLOTS = [];
let WALK_TRIAL_SLOT = null;
let BOY_FACING_SLOTS = [];
export const walkTrialRequested = new URLSearchParams(location.search).get('walkTrial') !== '0';
export const walkTrialSlot = () => WALK_TRIAL_SLOT;
export const boyFacingSlots = () => BOY_FACING_SLOTS;
export const trialAssetsEnabled = new URLSearchParams(location.search).get('trialAssets') !== '0';
export const trialRuntimeEnabled = new URLSearchParams(location.search).get('runtime') !== '0';
const INTERNAL_TRIAL_IDS = new Set(['char_boy', 'tex_wall', 'tex_floor']);

export async function loadArtSlots() {
  try {
    const res = await fetch('art-slots.json', { cache: 'no-store' });
    const data = await res.json();
    WALK_TRIAL_SLOT = trialAssetsEnabled && walkTrialRequested && data.walkCycleTrial?.id === 'char_boy'
      ? { ...data.walkCycleTrial, status: 'internal_trial', user_style_adopted: false } : null;
    BOY_FACING_SLOTS = trialAssetsEnabled && walkTrialRequested
      ? Object.values(data.boyFacingTrials || {}).filter(s => s?.id === 'char_boy')
        .map(s => ({ ...s, status: 'internal_trial', user_style_adopted: false })) : [];
    const trials = trialRuntimeEnabled ? data.internalRuntimeTrials : data.internalTrials;
    SLOTS = (data.slots || []).map(s => trialAssetsEnabled && INTERNAL_TRIAL_IDS.has(s.id) && trials?.[s.id]
      ? { ...trials[s.id], status: 'internal_trial', user_style_adopted: false } : s);
  } catch {
    SLOTS = [];
    WALK_TRIAL_SLOT = null;
    BOY_FACING_SLOTS = [];
  }
  return SLOTS;
}

export const slot = (id) => SLOTS.find((s) => s.id === id);
export const allSlots = () => SLOTS;

/** 占位：Canvas 画的纯色圆头小人 + 文字，透明底。脚底接地中点在 (footX, footY)，头顶在 headY。 */
export function placeholderBillboardCanvas(s) {
  const { frameW: w, frameH: h } = s.atlas;
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  const g = c.getContext('2d');
  g.clearRect(0, 0, w, h);
  g.fillStyle = s.color;
  g.strokeStyle = '#2a2a2a';
  g.lineWidth = Math.max(4, w * 0.025);
  const top = s.headY, foot = s.footY, fx = s.footX;
  const H = foot - top;
  g.textAlign = 'center';
  g.textBaseline = 'middle';
  if (s.id === 'char_cat') {
    g.beginPath(); g.ellipse(fx - w * 0.05, foot - H * 0.28, w * 0.32, H * 0.27, 0, 0, Math.PI * 2); g.fill(); g.stroke();
    g.beginPath(); g.arc(fx + w * 0.22, top + H * 0.36, H * 0.2, 0, Math.PI * 2); g.fill(); g.stroke();
    g.beginPath(); g.moveTo(fx + w * 0.1, top + H * 0.25); g.lineTo(fx + w * 0.13, top); g.lineTo(fx + w * 0.22, top + H * 0.17); g.closePath(); g.fill(); g.stroke();
    g.beginPath(); g.moveTo(fx + w * 0.25, top + H * 0.17); g.lineTo(fx + w * 0.34, top); g.lineTo(fx + w * 0.37, top + H * 0.27); g.closePath(); g.fill(); g.stroke();
    g.fillStyle = '#fff'; g.font = `bold ${Math.round(w * 0.22)}px sans-serif`;
    g.fillText(s.label, fx - w * 0.08, foot - H * 0.28);
  } else {
    const bw = w * 0.62, bh = H * 0.56, bx = fx - bw / 2, by = foot - bh;
    g.beginPath(); g.roundRect(bx, by, bw, bh, w * 0.16); g.fill(); g.stroke();
    const r = H * 0.22;
    g.fillStyle = '#f4d3b0';
    g.beginPath(); g.arc(fx, top + r, r, 0, Math.PI * 2); g.fill(); g.stroke();
    g.fillStyle = '#fff'; g.font = `bold ${Math.round(w * 0.3)}px sans-serif`;
    g.fillText(s.label, fx, by + bh * 0.45);
  }
  return c;
}

/** 有 approved 文件就载入（只用真实 alpha），否则返回 null（调用方用占位） */
export async function loadApproved(THREE, s) {
  const trialAllowed = trialAssetsEnabled && INTERNAL_TRIAL_IDS.has(s?.id) && s?.status === 'internal_trial' && s.user_style_adopted === false;
  if (!s || (!trialAllowed && s.status !== 'approved') || !s.file) return null;
  try {
    const tex = await new THREE.TextureLoader().loadAsync(s.file);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.userData = { fromFile: s.file };
    return tex;
  } catch {
    return null;
  }
}
