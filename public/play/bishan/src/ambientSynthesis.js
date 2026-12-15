// 本地程序候选；没有采样录音。固定种子便于复现，试听和游戏使用同一份波形。
export const AMBIENT_LEVEL = .1;
export const LAYERS = Object.freeze({
  cicada: { seconds: 4.8, gain: .55, pan: -.35, first: 1.2, gap: [9, 16] },
  bird: { seconds: 1.65, gain: .32, pan: .5, first: 8.5, gap: [24, 40] },
  water: { seconds: 12, gain: .7, pan: 0, loop: true },
  market: { seconds: 1.3, gain: .34, pan: -.2, first: 3.5, gap: [10, 18] },
  fieldWind: { seconds: 14, gain: .34, pan: .1, loop: true },
  irrigation: { seconds: 9, gain: .53, pan: -.23, loop: true },
  cricket: { seconds: 2.45, gain: .30, pan: .32, first: 2.1, gap: [8, 16] },
});

export function seeded(seed = 0x684a91) {
  return () => { seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0; return seed / 4294967296; };
}
const TAU = Math.PI * 2;
const smooth = t => { t = Math.max(0, Math.min(1, t)); return t * t * (3 - 2 * t); };
const edge = (t, duration, attack = .1, release = .2) => smooth(t / attack) * smooth((duration - t) / release);

function bandpass(input, rate, frequency, q) {
  const w = TAU * frequency / rate, a = Math.sin(w) / (2 * q), den = 1 + a;
  const b0 = a / den, b2 = -b0, a1 = -2 * Math.cos(w) / den, a2 = (1 - a) / den;
  const out = new Float32Array(input.length);
  let x1 = 0, x2 = 0, y1 = 0, y2 = 0;
  // 第一遍预热，让循环水声的滤波状态在首尾连续。
  for (let i = 0; i < input.length * 2; i++) {
    const k = i % input.length, x = input[k], y = b0 * x + b2 * x2 - a1 * y1 - a2 * y2;
    x2 = x1; x1 = x; y2 = y1; y1 = y;
    if (i >= input.length) out[k] = y;
  }
  return out;
}

export function makeAmbientPcm(id, rate = 24000) {
  const spec = LAYERS[id];
  if (!spec) throw new Error(`Unknown ambient layer: ${id}`);
  const data = new Float32Array(Math.round(spec.seconds * rate));
  const random = seeded(0x91ca + Object.keys(LAYERS).indexOf(id) * 139);
  const noise = Float32Array.from(data, () => random() * 2 - 1);
  if (id === 'water') {
    const low = bandpass(noise, rate, 530, .5), mid = bandpass(noise, rate, 1650, .6);
    for (let i = 0; i < data.length; i++) {
      const t = i / rate;
      // 十二秒内的调制都是整数周期；不加入会被误认成咬钩的水滴提示。
      const flow = .78 + .12 * Math.sin(TAU * 3 * t / spec.seconds) + .07 * Math.sin(TAU * 7 * t / spec.seconds);
      data[i] = (low[i] * .75 + mid[i] * .25) * flow;
    }
  } else if (id === 'fieldWind') {
    const low = bandpass(noise, rate, 180, .62), leaves = bandpass(noise, rate, 1120, .52);
    for (let i = 0; i < data.length; i++) {
      const phase = TAU * i / data.length;
      const swell = .61 + .17 * Math.sin(phase * 2) + .09 * Math.sin(phase * 5 + .7);
      data[i] = (low[i] * .74 + leaves[i] * .26) * swell;
    }
  } else if (id === 'irrigation') {
    const trickle = bandpass(noise, rate, 870, .68), ripples = bandpass(noise, rate, 2250, .85);
    for (let i = 0; i < data.length; i++) {
      const phase = TAU * i / data.length;
      const swell = .76 + .12 * Math.sin(phase * 5) + .08 * Math.sin(phase * 11 + .4);
      data[i] = (trickle[i] * .63 + ripples[i] * .37) * swell;
    }
  } else if (id === 'cricket') {
    // 一小串夜里的虫鸣。组与组留一点间隔。
    const ripple = bandpass(noise, rate, 3040, 2.2);
    for (const onset of [.12, .76, 1.56]) {
      for (let n = 0; n < 3; n++) {
        const start = onset + .082 * n, duration = .046;
        for (let i = Math.ceil(start * rate); i < Math.floor((start + duration) * rate); i++) {
          const t = i / rate - start;
          const pulse = Math.sin(Math.PI * t / duration) ** 2;
          data[i] += (ripple[i] * .15 + Math.sin(TAU * 2930 * t) * .27) * pulse * (1 - n * .13);
        }
      }
    }
  } else if (id === 'cicada') {
    const rasp = bandpass(noise, rate, 3950, 1.8);
    for (let i = 0; i < data.length; i++) {
      const t = i / rate, pulse = .3 + .7 * Math.pow(Math.sin(TAU * 37 * t), 2);
      data[i] = (rasp[i] + .055 * Math.sin(TAU * 4250 * t + .8 * Math.sin(TAU * 5 * t)))
        * pulse * edge(t, spec.seconds, 1.1, 1.4);
    }
  } else if (id === 'bird') {
    // 三声远处短哨，只作鸟鸣轮廓候选，不标注物种或采集地点。
    for (const [start, dur, f0, f1, level] of [[.05, .22, 2450, 2950, 1], [.46, .28, 2800, 2280, .8], [1.02, .3, 2430, 2020, .55]]) {
      let phase = 0;
      for (let i = Math.floor(start * rate); i < (start + dur) * rate; i++) {
        const t = i / rate - start;
        phase += TAU * (f0 + (f1 - f0) * t / dur + 35 * Math.sin(TAU * 16 * t)) / rate;
        data[i] += Math.sin(phase) * Math.sin(Math.PI * t / dur) ** 2 * level;
      }
    }
  } else {
    const rustle = bandpass(noise, rate, 280, .6);
    for (let i = 0; i < data.length; i++) {
      const t = i / rate;
      let tap = 0;
      for (const start of [.12, .63]) {
        const d = t - start;
        if (d >= 0) tap += (Math.sin(TAU * 155 * d) + .4 * Math.sin(TAU * 285 * d)) * Math.exp(-d * 24) * smooth(d / .008);
      }
      data[i] = (rustle[i] * .22 * Math.sin(Math.PI * t / spec.seconds) ** 2 + tap * .13) * edge(t, spec.seconds);
    }
  }
  if (spec.loop) {
    // 最后 20 毫秒平滑接回首样本，避免循环点出现额外的幅值台阶。
    const width = Math.round(rate * .02), correction = data[0] - data[data.length - 1];
    for (let i = 0; i < width; i++) data[data.length - width + i] += correction * smooth(i / (width - 1));
  }
  let power = 0, peak = 0, mean = 0;
  for (const v of data) mean += v / data.length;
  for (let i = 0; i < data.length; i++) { data[i] -= mean; power += data[i] ** 2; peak = Math.max(peak, Math.abs(data[i])); }
  const scale = Math.min(.16 / Math.sqrt(power / data.length), .85 / peak);
  for (let i = 0; i < data.length; i++) data[i] *= scale;
  return data;
}
