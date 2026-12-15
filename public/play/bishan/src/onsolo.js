// OnSolo 平台对接（不要删）：状态桥、可调参数、网址参数（截图自检）、画质分档、可复现的随机数。
// 用法见 threejs-web 的 SKILL.md。

/** 网址参数：?show=<模块>&shot=<机位>&seed=<数>&q=<low|medium|high>&time=<秒>（截图自检用，见 SKILL.md「截图自检」） */
export const params = Object.fromEntries(new URLSearchParams(location.search));

// ---------------------------------------------------------------------------
// 状态桥：试玩脚本读 window.__game_state 判断输入有没有反应、走到了哪一步
// state 用 title / menu / playing / paused / won / lost（截图自检时是 showcase），可以再带 level、screen、score 等字段
// ---------------------------------------------------------------------------
const gameState = { state: 'loading' };
export const PlaytestBridge = {
  /** 合并进当前状态（浅合并），马上挂到 window.__game_state */
  report(values) {
    Object.assign(gameState, values);
    try {
      window.__game_state = JSON.parse(JSON.stringify(gameState));
    } catch (error) {
      console.warn('[onsolo] 状态里有不能转成 JSON 的值', error);
    }
  },
  get state() {
    return gameState.state;
  },
};

// ---------------------------------------------------------------------------
// 可调参数：engine/variables.json 里的值。试玩页的参数面板拖动时经参数桥（onsolo-variables.js）发来新值。
//   await Variables.ready;  Variables.get('move_speed', 6);  Variables.onChange(keys => { ... });
// 连续的参数（移速、跳跃力）在 onChange 里马上更新；数量、时长这类在每局开始时重新 get，不要只读一次缓存起来。
// ---------------------------------------------------------------------------
const plain = (value) => value !== null && typeof value === 'object' && !Array.isArray(value);
const flatten = (raw) => {
  const out = {};
  if (!plain(raw)) return out;
  for (const key of Object.keys(raw)) {
    const entry = raw[key];
    out[key] = plain(entry) && Object.prototype.hasOwnProperty.call(entry, 'value') ? entry.value : entry;
  }
  return out;
};

class OnsoloVariables {
  constructor() {
    this.values = {};
    this.listeners = new Set();
    this.ready = this.#load();
  }

  get(key, fallback) {
    return Object.prototype.hasOwnProperty.call(this.values, key) ? this.values[key] : fallback;
  }

  /** 页面改了值时回调 cb(keys)；返回取消订阅的函数 */
  onChange(cb) {
    this.listeners.add(cb);
    return () => this.listeners.delete(cb);
  }

  #emit(keys) {
    for (const cb of this.listeners) {
      try {
        cb(keys);
      } catch (error) {
        console.error('[onsolo] 参数回调出错', error);
      }
    }
  }

  async #load() {
    const bridge = window.OnsoloVariablesBridge;
    if (!bridge) {
      // 没有参数桥（单独打开、或者工程没有可调参数）：直接读同目录的 variables.json
      try {
        const response = await fetch('variables.json', { cache: 'no-store' });
        if (response.ok) this.values = flatten(await response.json());
      } catch {
        // 没有就用代码里的默认值
      }
      return this.values;
    }
    let fileDone;
    const fileLoaded = new Promise((resolve) => {
      fileDone = resolve;
    });
    bridge.register((payload) => {
      let message;
      try {
        message = JSON.parse(payload);
      } catch {
        return;
      }
      if (!plain(message) || !plain(message.values)) return;
      if (message.kind === 'file') {
        this.values = { ...this.values, ...message.values };
        fileDone();
        return;
      }
      const keys = Object.keys(message.values);
      Object.assign(this.values, message.values);
      this.#emit(keys);
      bridge.applied(JSON.stringify(keys));
    });
    const snapshot = JSON.parse(bridge.snapshot());
    if (snapshot.settled) {
      this.values = { ...this.values, ...snapshot.values };
    } else {
      // variables.json 3 秒还没读到就先用代码里的默认值往下走
      await Promise.race([fileLoaded, new Promise((resolve) => setTimeout(resolve, 3000))]);
    }
    bridge.ready(JSON.stringify(this.values));
    return this.values;
  }
}

export const Variables = new OnsoloVariables();

// ---------------------------------------------------------------------------
// 画质分档：?q= 指定；否则按设备和显卡名判断。识别出软件渲染（沙箱里的无头浏览器）用最低档，冒烟试玩和 AI 检测才跑得动
// ---------------------------------------------------------------------------
export const QUALITY_TIERS = {
  low: { name: 'low', pixelRatio: 1, antialias: false, shadows: false, shadowMapSize: 1024, post: false, maxLights: 4 },
  medium: { name: 'medium', pixelRatio: 1.5, antialias: true, shadows: true, shadowMapSize: 2048, post: true, maxLights: 8 },
  high: { name: 'high', pixelRatio: 2, antialias: true, shadows: true, shadowMapSize: 4096, post: true, maxLights: 16 },
};

export function detectQuality() {
  let renderer = '';
  try {
    const canvas = document.createElement('canvas');
    const gl = canvas.getContext('webgl2');
    if (gl) {
      const info = gl.getExtension('WEBGL_debug_renderer_info');
      renderer = String(info ? gl.getParameter(info.UNMASKED_RENDERER_WEBGL) : gl.getParameter(gl.RENDERER));
      // 不要对这个探测用的画布调 WEBGL_lose_context：试玩脚本会把「上下文丢了」当成浏览器跑不动
    }
  } catch {
    // 拿不到显卡名就按普通设备处理
  }
  const software = /SwiftShader|llvmpipe|softpipe|Software/i.test(renderer);
  const tier = Object.prototype.hasOwnProperty.call(QUALITY_TIERS, params.q) ? QUALITY_TIERS[params.q] : null;
  if (tier) {
    // 沙箱软件渲染下允许用 ?q=medium / ?q=high 验阴影与后期效果，但把像素比和阴影贴图尺寸封顶，
    // 避免 2x DPR (2560×1440) + 4096 ShadowMap + MSAA 把 CPU 软光栅直接压垮或触发 30 秒超时
    if (software && tier.name !== 'low') {
      return {
        ...tier,
        pixelRatio: 1,
        antialias: false,
        shadowMapSize: Math.min(tier.shadowMapSize, 1024),
        renderer,
        software,
      };
    }
    return { ...tier, renderer, software };
  }
  const mobile = /Android|iPhone|iPad|Mobile/i.test(navigator.userAgent)
    || (navigator.maxTouchPoints > 1 && Math.min(screen.width, screen.height) < 900);
  if (software) return { ...QUALITY_TIERS.low, renderer, software };
  if (mobile) {
    return { ...QUALITY_TIERS.low, name: 'mobile', adaptive: true, renderer, software };
  }
  if (/Intel|Mali|Adreno|PowerVR/i.test(renderer) && !/Arc/i.test(renderer)) return { ...QUALITY_TIERS.medium, renderer, software };
  return { ...QUALITY_TIERS.high, renderer, software };
}

// ---------------------------------------------------------------------------
// 可复现的随机数：关卡生成、摆放都走它，?seed= 固定后每次画面一样（截图自检要靠它）
// ---------------------------------------------------------------------------
export function createRng(seed = Number(params.seed) || Math.floor(Math.random() * 2 ** 31)) {
  let s = seed >>> 0;
  const next = () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let t = s;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  next.seed = seed;
  next.range = (min, max) => min + (max - min) * next();
  next.int = (min, max) => Math.floor(min + (max - min + 1) * next());
  next.pick = (list) => list[Math.floor(next() * list.length)];
  return next;
}
