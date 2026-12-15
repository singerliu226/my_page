// 音频组件（Web Audio）：背景音乐（淡入淡出、循环）、音效（文件或代码合成）、3D 位置音效、循环音（引擎声）、混响。
// 浏览器要等玩家第一次点击或按键之后才出声：组件自己在第一次输入时解锁，之前调的播放会被忽略（音乐会等解锁后再开始）。
//
//   import { createAudio } from './kits/audio.js';
//   const audio = createAudio();
//   await audio.load('bgm', 'assets/audio/bgm.mp3');           // 资产清单里确认的音频（复制进 engine/assets/audio/）
//   audio.music('bgm', { volume: 0.5 });                        // 切换音乐会交叉淡入淡出
//   audio.sfx('pickup');                                        // 没交来的音效用合成的：jump、coin、pickup、hit、hurt、explosion、
//                                                               //   click、boost、countdown_beep、go_beep、win_jingle、lose、shoot、step
//   audio.sfx('hit', { at: enemy.position, volume: 0.8 });      // 3D 位置音效：每帧 audio.updateListener(camera)
//   const engine = audio.loop('engine_loop'); engine.setRate(0.6 + speed / max * 1.3); engine.stop();
//   audio.synth.custom('laser', [{ wave: 'saw', from: 1400, to: 180, time: 0.25, vol: 0.4 }]);  // 自定义合成音效
//   audio.reverb(0.25);                                         // 室内、洞穴给音效加一点混响（0 关掉）
//   audio.setVolume('music', 0.6);                              // master / music / sfx

const RATE = 22050;
const WAVES = { sine: 0, square: 1, saw: 2, triangle: 3, noise: 4 };

const RECIPES = {
  jump: [[{ wave: 'square', from: 240, to: 620, time: 0.16, vol: 0.5, duty: 0.3 }], 0.55],
  coin: [[{ wave: 'square', from: 988, time: 0.07, vol: 0.5, env: 'flat', release: 0.01 }, { wave: 'square', from: 1319, time: 0.26, vol: 0.5 }], 0.5],
  pickup: [[
    { wave: 'triangle', from: 523, time: 0.06, vol: 0.6, env: 'flat', release: 0.01 },
    { wave: 'triangle', from: 659, time: 0.06, vol: 0.6, env: 'flat', release: 0.01 },
    { wave: 'triangle', from: 784, time: 0.06, vol: 0.6, env: 'flat', release: 0.01 },
    { wave: 'square', from: 1047, time: 0.2, vol: 0.35 }], 0.55],
  hit: [[{ wave: 'noise', time: 0.14, vol: 0.8, lowpass: 0.55 }, { wave: 'square', from: 180, to: 60, time: 0.16, vol: 0.45, at: 0 }], 0.7],
  hurt: [[{ wave: 'square', from: 520, to: 140, time: 0.28, vol: 0.5, duty: 0.4 }, { wave: 'noise', time: 0.08, vol: 0.3, lowpass: 0.4, at: 0 }], 0.6],
  explosion: [[
    { wave: 'noise', time: 0.9, vol: 1.0, lowpass: 0.88, attack: 0.002 },
    { wave: 'sine', from: 95, to: 28, time: 0.75, vol: 0.7, at: 0 },
    { wave: 'noise', time: 0.12, vol: 0.5, lowpass: 0.3, at: 0 }], 0.85],
  click: [[{ wave: 'square', from: 1800, to: 1100, time: 0.03, vol: 0.5 }], 0.35],
  boost: [[{ wave: 'noise', time: 0.6, vol: 0.6, lowpass: 0.7, env: 'swell' }, { wave: 'saw', from: 160, to: 760, time: 0.55, vol: 0.3, at: 0, env: 'swell' }], 0.6],
  countdown_beep: [[{ wave: 'square', from: 660, time: 0.2, vol: 0.5, duty: 0.5, env: 'flat', release: 0.05 }], 0.45],
  go_beep: [[{ wave: 'square', from: 1320, time: 0.55, vol: 0.5, duty: 0.5, env: 'flat', release: 0.2 }], 0.5],
  win_jingle: [[
    { wave: 'square', from: 523, time: 0.12, vol: 0.45, duty: 0.35, env: 'flat', release: 0.02 },
    { wave: 'square', from: 659, time: 0.12, vol: 0.45, duty: 0.35, env: 'flat', release: 0.02 },
    { wave: 'square', from: 784, time: 0.12, vol: 0.45, duty: 0.35, env: 'flat', release: 0.02 },
    { wave: 'square', from: 1047, time: 0.5, vol: 0.45, duty: 0.35, env: 'flat', release: 0.25 },
    { wave: 'triangle', from: 523, time: 0.5, vol: 0.35, at: 0.36, env: 'flat', release: 0.25 },
    { wave: 'triangle', from: 784, time: 0.5, vol: 0.3, at: 0.36, env: 'flat', release: 0.25 }], 0.6],
  lose: [[
    { wave: 'triangle', from: 392, time: 0.22, vol: 0.6, env: 'flat', release: 0.03 },
    { wave: 'triangle', from: 330, time: 0.22, vol: 0.6, env: 'flat', release: 0.03 },
    { wave: 'triangle', from: 262, to: 190, time: 0.7, vol: 0.6, env: 'flat', release: 0.35 }], 0.6],
  shoot: [[{ wave: 'noise', time: 0.12, vol: 0.9, lowpass: 0.35, attack: 0.001 }, { wave: 'square', from: 900, to: 120, time: 0.1, vol: 0.4, at: 0 }], 0.75],
  step: [[{ wave: 'noise', time: 0.06, vol: 0.6, lowpass: 0.8 }], 0.35],
};

function seeded(seed) {
  let s = seed >>> 0;
  return () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let t = s;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** 分段描述 → Float32Array（字段同 Godot 版 KitSfx：wave from to time vol at env attack release duty lowpass） */
function render(segments, peak = 0.6) {
  let cursor = 0;
  let total = 0;
  const placed = segments.map((seg) => {
    const at = seg.at ?? cursor;
    const dur = Math.max(seg.time ?? 0.1, 0.005);
    cursor = at + dur;
    total = Math.max(total, at + dur);
    return [at, seg];
  });
  const buf = new Float32Array(Math.ceil(total * RATE) + 1);
  const rnd = seeded(1234);
  for (const [at, seg] of placed) {
    const wave = WAVES[seg.wave ?? 'square'] ?? 1;
    const f0 = Math.max(seg.from ?? 440, 1);
    const f1 = Math.max(seg.to ?? f0, 1);
    const dur = Math.max(seg.time ?? 0.1, 0.005);
    const vol = seg.vol ?? 0.5;
    const duty = Math.min(Math.max(seg.duty ?? 0.5, 0.05), 0.95);
    const attack = Math.max(seg.attack ?? 0.004, 0.0005);
    const release = Math.max(seg.release ?? 0.04, 0.002);
    const env = seg.env ?? 'decay';
    const lp = Math.min(Math.max(seg.lowpass ?? 0, 0), 0.99);
    const lpGain = 1 + lp * 2.5;
    const start = Math.floor(at * RATE);
    const count = Math.floor(dur * RATE);
    const ratio = f1 / f0;
    let phase = 0;
    let lpState = 0;
    for (let i = 0; i < count; i++) {
      const idx = start + i;
      if (idx >= buf.length) break;
      const t = i / count;
      phase += (f0 * ratio ** t) / RATE;
      const p = phase - Math.floor(phase);
      let s;
      if (wave === 0) s = Math.sin(2 * Math.PI * p);
      else if (wave === 1) s = p < duty ? 1 : -1;
      else if (wave === 2) s = 2 * p - 1;
      else if (wave === 3) s = 1 - 4 * Math.abs(p - 0.5);
      else s = rnd() * 2 - 1;
      if (lp > 0) {
        lpState += (1 - lp) * (s - lpState);
        s = lpState * lpGain;
      }
      const secs = t * dur;
      let e = Math.min(secs / attack, 1);
      if (env === 'flat') e *= Math.min((dur - secs) / release, 1);
      else if (env === 'swell') e *= Math.sin(Math.PI * t);
      else e *= Math.exp(-5 * t) * Math.min((dur - secs) / 0.005, 1);
      buf[idx] += s * e * vol;
    }
  }
  let top = 0;
  for (const v of buf) top = Math.max(top, Math.abs(v));
  const gain = top > 0.0001 ? peak / top : 0;
  for (let i = 0; i < buf.length; i++) buf[i] = Math.max(-1, Math.min(1, buf[i] * gain));
  return buf;
}

/** 可无缝循环的引擎声：约 55 Hz 基频加谐波和点火脉冲，用 setRate 随车速调音调（0.55 怠速 ~ 1.9 高转） */
function renderEngineLoop() {
  const period = 400;
  const n = period * 16;
  const buf = new Float32Array(n);
  const rnd = seeded(4242);
  const noise = Float32Array.from({ length: period * 2 }, () => rnd() * 2 - 1);
  for (let i = 0; i < n; i++) {
    const p = (i % period) / period;
    let s = 0;
    for (let h = 1; h <= 6; h++) s += Math.sin(2 * Math.PI * h * p) / h ** 1.3;
    const pulse = Math.exp(-p * 9) * noise[i % noise.length] * 0.8;
    buf[i] = (s * 0.5 + pulse) * 0.6;
  }
  return buf;
}

export function createAudio() {
  const AudioCtx = window.AudioContext || window.webkitAudioContext;
  const ctx = AudioCtx ? new AudioCtx({ latencyHint: 'interactive' }) : null;
  const buffers = new Map();
  const synthCache = new Map();
  let pendingMusic = null;
  let musicNow = null;

  if (!ctx) {
    console.warn('[audio] 浏览器不支持 Web Audio，静音运行');
    const noop = () => {};
    const silentLoop = { setRate: noop, setVolume: noop, stop: noop };
    return {
      ctx: null, unlocked: false, load: async () => null, music: noop, stopMusic: noop, sfx: noop,
      loop: () => silentLoop, reverb: noop, setVolume: noop, updateListener: noop, unlock: noop,
      synth: { custom: noop, names: Object.keys(RECIPES) },
    };
  }

  const master = ctx.createGain();
  const compressor = ctx.createDynamicsCompressor();
  compressor.threshold.value = -12;
  compressor.ratio.value = 4;
  master.connect(compressor).connect(ctx.destination);
  const buses = { master, music: ctx.createGain(), sfx: ctx.createGain() };
  buses.music.gain.value = 0.6;
  buses.music.connect(master);
  buses.sfx.connect(master);
  const reverbSend = ctx.createGain();
  reverbSend.gain.value = 0;
  const convolver = ctx.createConvolver();
  {
    // 合成的混响冲激响应：衰减的噪声，1.8 秒
    const len = Math.floor(ctx.sampleRate * 1.8);
    const impulse = ctx.createBuffer(2, len, ctx.sampleRate);
    for (let ch = 0; ch < 2; ch++) {
      const data = impulse.getChannelData(ch);
      const rnd = seeded(77 + ch);
      for (let i = 0; i < len; i++) data[i] = (rnd() * 2 - 1) * (1 - i / len) ** 2.6;
    }
    convolver.buffer = impulse;
  }
  buses.sfx.connect(reverbSend).connect(convolver).connect(master);

  const toBuffer = (data) => {
    const buffer = ctx.createBuffer(1, data.length, RATE);
    buffer.getChannelData(0).set(data);
    return buffer;
  };
  const synthBuffer = (name) => {
    if (synthCache.has(name)) return synthCache.get(name);
    let data = null;
    if (name === 'engine_loop') data = renderEngineLoop();
    else if (RECIPES[name]) data = render(...RECIPES[name]);
    if (!data) return null;
    const buffer = toBuffer(data);
    synthCache.set(name, buffer);
    return buffer;
  };
  const bufferOf = (name) => buffers.get(name) || synthBuffer(name);

  const unlock = () => {
    if (ctx.state !== 'running') ctx.resume().catch(() => {});
    if (pendingMusic && ctx.state === 'running') {
      const next = pendingMusic;
      pendingMusic = null;
      api.music(next.name, next.options);
    }
  };
  const onFirstInput = () => {
    unlock();
    if (ctx.state === 'running') {
      window.removeEventListener('pointerdown', onFirstInput, true);
      window.removeEventListener('keydown', onFirstInput, true);
      window.removeEventListener('touchend', onFirstInput, true);
    }
  };
  window.addEventListener('pointerdown', onFirstInput, true);
  window.addEventListener('keydown', onFirstInput, true);
  window.addEventListener('touchend', onFirstInput, true);
  ctx.addEventListener?.('statechange', () => {
    if (ctx.state === 'running' && pendingMusic) unlock();
  });

  const api = {
    ctx,
    get unlocked() {
      return ctx.state === 'running';
    },
    unlock,
    /** 载入一个音频文件，之后按名字播放 */
    async load(name, url) {
      try {
        const response = await fetch(url);
        if (!response.ok) throw new Error(`HTTP ${response.status}`);
        const buffer = await ctx.decodeAudioData(await response.arrayBuffer());
        buffers.set(name, buffer);
        return buffer;
      } catch (error) {
        console.warn(`[audio] 载入 ${url} 失败`, error);
        return null;
      }
    },
    /** 播放背景音乐（循环），换曲时交叉淡入淡出；还没解锁就等第一次输入后再放 */
    music(name, options = {}) {
      const { volume = 1, fade = 1, loop = true } = options;
      if (ctx.state !== 'running') {
        pendingMusic = { name, options };
        return;
      }
      const buffer = bufferOf(name);
      if (!buffer) return;
      const now = ctx.currentTime;
      if (musicNow) {
        const old = musicNow;
        old.gain.gain.cancelScheduledValues(now);
        old.gain.gain.setValueAtTime(old.gain.gain.value, now);
        old.gain.gain.linearRampToValueAtTime(0, now + fade);
        old.source.stop(now + fade + 0.05);
      }
      const source = ctx.createBufferSource();
      source.buffer = buffer;
      source.loop = loop;
      const gain = ctx.createGain();
      gain.gain.setValueAtTime(0, now);
      gain.gain.linearRampToValueAtTime(volume, now + fade);
      source.connect(gain).connect(buses.music);
      source.start();
      musicNow = { name, source, gain };
    },
    stopMusic(fade = 1) {
      pendingMusic = null;
      if (!musicNow) return;
      const now = ctx.currentTime;
      musicNow.gain.gain.cancelScheduledValues(now);
      musicNow.gain.gain.setValueAtTime(musicNow.gain.gain.value, now);
      musicNow.gain.gain.linearRampToValueAtTime(0, now + fade);
      musicNow.source.stop(now + fade + 0.05);
      musicNow = null;
    },
    /** 放一个音效：名字是 load 过的文件或合成音效；options：volume、rate、at（THREE.Vector3，3D 位置） */
    sfx(name, options = {}) {
      if (ctx.state !== 'running') return;
      const buffer = bufferOf(name);
      if (!buffer) {
        console.warn(`[audio] 没有音效 ${name}`);
        return;
      }
      const source = ctx.createBufferSource();
      source.buffer = buffer;
      source.playbackRate.value = (options.rate ?? 1) * (1 + ((Math.random() * 2 - 1) * (options.jitter ?? 0.04)));
      const gain = ctx.createGain();
      gain.gain.value = options.volume ?? 1;
      let tail = gain;
      if (options.at) {
        const panner = ctx.createPanner();
        panner.panningModel = 'HRTF';
        panner.distanceModel = 'inverse';
        panner.refDistance = options.refDistance ?? 3;
        panner.rolloffFactor = options.rolloff ?? 0.8;
        panner.positionX.value = options.at.x;
        panner.positionY.value = options.at.y;
        panner.positionZ.value = options.at.z;
        gain.connect(panner);
        tail = panner;
      }
      source.connect(gain);
      tail.connect(buses.sfx);
      source.start();
      return source;
    },
    /** 循环音（引擎、风声、环境声）：返回 {setRate, setVolume, stop} */
    loop(name, options = {}) {
      const buffer = bufferOf(name);
      const gain = ctx.createGain();
      gain.gain.value = options.volume ?? 0.5;
      gain.connect(options.bus === 'music' ? buses.music : buses.sfx);
      let source = null;
      const start = () => {
        if (source || !buffer || ctx.state !== 'running') return;
        source = ctx.createBufferSource();
        source.buffer = buffer;
        source.loop = true;
        source.playbackRate.value = options.rate ?? 1;
        source.connect(gain);
        source.start();
      };
      start();
      const retry = setInterval(() => {
        if (source) clearInterval(retry);
        else start();
      }, 500);
      return {
        setRate(rate) {
          if (source) source.playbackRate.setTargetAtTime(rate, ctx.currentTime, 0.05);
          options.rate = rate;
        },
        setVolume(volume) {
          gain.gain.setTargetAtTime(volume, ctx.currentTime, 0.05);
        },
        stop() {
          clearInterval(retry);
          if (source) source.stop();
          source = null;
          gain.disconnect();
        },
      };
    },
    /** 音效混响比例 0~1（室内、洞穴用 0.2~0.4） */
    reverb(amount) {
      reverbSend.gain.setTargetAtTime(Math.max(0, Math.min(1, amount)), ctx.currentTime, 0.1);
    },
    setVolume(bus, volume) {
      if (buses[bus]) buses[bus].gain.setTargetAtTime(volume, ctx.currentTime, 0.05);
    },
    /** 3D 位置音效的听者：每帧传相机进来 */
    updateListener(camera) {
      const l = ctx.listener;
      const e = camera.matrixWorld.elements;
      if (l.positionX) {
        l.positionX.value = e[12];
        l.positionY.value = e[13];
        l.positionZ.value = e[14];
        l.forwardX.value = -e[8];
        l.forwardY.value = -e[9];
        l.forwardZ.value = -e[10];
        l.upX.value = e[4];
        l.upY.value = e[5];
        l.upZ.value = e[6];
      } else {
        l.setPosition(e[12], e[13], e[14]);
        l.setOrientation(-e[8], -e[9], -e[10], e[4], e[5], e[6]);
      }
    },
    synth: {
      names: [...Object.keys(RECIPES), 'engine_loop'],
      /** 自定义合成音效，之后按名字 sfx(name) */
      custom(name, segments, peak = 0.6) {
        const buffer = toBuffer(render(segments, peak));
        synthCache.set(name, buffer);
        return buffer;
      },
    },
  };
  return api;
}
