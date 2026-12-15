import { synthDogBark } from './dogBarkPcm.js';

// 本地程序候选：噪声瞬态和衰减模态，不含录音或模型生成素材。
export const ACTION_SPECS = Object.freeze({
  pot: { seconds: .25, peak: .068, label: '锅铲 / 锅沿金属短声' },
  woodTap: { seconds: .2, peak: .08, label: '工作台木响' },
  door: { seconds: .32, peak: .07, label: '挪门轻木响' },
  dogBark: { seconds:.535, peak:.125, label:'小狗轻叫（本机合成）' },
  henCluck: { seconds: .24, peak: .045, label: '母鸡低声咕叫（本机合成）' },
  henYardCall: { seconds: .24, peak: .038, label: '院子母鸡短叫（本机合成）' },
  henYardDouble: { seconds: .54, peak: .038, label: '院子母鸡两声（本机合成）' },
  chickPeep: { seconds: .14, peak: .031, label: '院子小鸡短叫（本机合成）' },
  chickPeepDouble: { seconds: .33, peak: .031, label: '院子小鸡两声（本机合成）' },
});
function henCluckPcm(data, rate, peakTarget) {
  let phase = 0, seed = 0x4f7167, noiseBand = 0, peak = 0;
  for (let i = 0; i < data.length; i++) {
    const t = i / rate;
    const pitch = 188 + 105 * Math.exp(-(((t - .038) / .032) ** 2)) - 42 * t / .24;
    phase += pitch * 2 * Math.PI / rate;
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    noiseBand += .19 * (seed / 2147483648 - 1 - noiseBand);
    const pulse = Math.min(1, t / .012) * Math.exp(-t / .067) * Math.min(1, Math.max(0, (.24 - t) / .044));
    const throat = Math.sin(phase) * .62 + Math.sin(phase * 2 + .3) * .26 + Math.sin(phase * 3) * .12;
    data[i] = pulse * (throat * .82 + noiseBand * .18);
    peak = Math.max(peak, Math.abs(data[i]));
  }
  for (let i = 0; i < data.length; i++) data[i] *= peakTarget / peak;
  return data;
}

function chickPeepPcm(data, rate, peak) {
  let phase = 0;
  for (let i = 0; i < data.length; i++) {
    const u = i / data.length;
    phase += (1880 + 520 * Math.sin(Math.PI * u) - 600 * u) * 2 * Math.PI / rate;
    const envelope = Math.sin(Math.PI * u) ** 2 * (1 - .28 * u);
    data[i] = peak * envelope * (.88 * Math.sin(phase) + .12 * Math.sin(2 * phase + .3));
  }
  return data;
}

function poultryCallPcm(name, data, rate, peak) {
  const chick = name.startsWith('chick');
  const make = chick ? chickPeepPcm : henCluckPcm;
  const length = Math.round(rate * (chick ? .14 : .24));
  data.set(make(new Float32Array(length), rate, peak));
  if (name.endsWith('Double')) {
    const second = make(new Float32Array(Math.round(length * .89)), rate, peak * .78);
    data.set(second, Math.round(rate * (chick ? .175 : .29)));
  }
  return data;
}

export function makeActionPcm(name, rate = 48000, variant = 0) {
  const spec = ACTION_SPECS[name];
  if (!spec) throw new Error(`Unknown material action: ${name}`);
  const data = new Float32Array(Math.round(rate * spec.seconds));
  if (name === 'dogBark') return synthDogBark(data, rate, spec.peak);
  if (name === 'henCluck') return henCluckPcm(data, rate, spec.peak);
  if (name.startsWith('henYard') || name.startsWith('chickPeep')) return poultryCallPcm(name, data, rate, spec.peak);
  let seed = 0x53a000 + Object.keys(ACTION_SPECS).indexOf(name) * 79 + variant;
  const rand = () => { seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0; return seed / 2147483648 - 1; };
  const modal = name === 'pot' ? [[1117, .5, .045], [2371, .32, .068], [3913, .14, .032], [6271, .06, .018]]
    : name === 'woodTap' ? [[178, .65, .019], [347, .3, .027], [823, .18, .011]]
      : [[128, .45, .039], [239, .3, .022], [517, .12, .015]];
  let low = 0, previous = 0, peak = 0;
  for (let i = 0; i < data.length; i++) {
    const t = i / rate, noise = rand();
    low += (name === 'pot' ? .55 : .14) * (noise - low);
    const high = noise - previous; previous = noise;
    let sample = 0;
    for (const [f, level, decay] of modal) sample += level * Math.sin(2 * Math.PI * f * (1 + variant * .008) * t) * Math.exp(-t / decay);
    if (name === 'pot') sample += high * .14 * Math.exp(-t / .004) + low * .13 * Math.exp(-t / .014);
    else if (name === 'woodTap') sample += low * .7 * Math.exp(-t / .006);
    else sample += low * .32 * Math.exp(-t / .06) + low * .25 * Math.exp(-(((t - .09) / .032) ** 2));
    const attack = Math.min(1, t / .0015), release = Math.min(1, (spec.seconds - t) / .035);
    data[i] = sample * attack * release; peak = Math.max(peak, Math.abs(data[i]));
  }
  const scale = spec.peak / peak;
  for (let i = 0; i < data.length; i++) data[i] *= scale;
  return data;
}

export function createMaterialActions(ac, destination) {
  const live = new Map(), tails = new Set(), buffers = new Map(), seen = new Map(), events = [];
  const counts = { played: 0, duplicate: 0, busy: 0 };
  const log = (event, name, extra = {}) => { events.push({ at: +ac.currentTime.toFixed(5), event, name, ...extra }); if (events.length > 100) events.shift(); };
  return {
    play(name, { eventKey, volume = 1 } = {}) {
      const level = Math.max(0, Math.min(1, Number.isFinite(volume) ? volume : 1));
      const now = ac.currentTime;
      for (const [key, time] of seen) if (now - time > 1) seen.delete(key);
      const key = eventKey == null ? null : `${name}:${eventKey}`;
      if (key && seen.has(key)) { counts.duplicate++; log('duplicate', name, { eventKey }); return false; }
      const previous = live.get(name);
      if (previous) {
        // 无真实动作编号的连点不排队；有新动作时让旧尾音退出，保留钉牢和出锅的反馈。
        if (!key) { counts.busy++; log('busy', name); return false; }
        for (const tail of tails) if (tail.name === name) {
          tail.gain.disconnect(); tails.delete(tail);
        }
        previous.gain.gain.linearRampToValueAtTime(0, now + .008);
        previous.source.stop(now + .008); tails.add(previous);
      }
      if (!buffers.has(name)) {
        const pcm = makeActionPcm(name, ac.sampleRate), b = ac.createBuffer(1, pcm.length, ac.sampleRate);
        b.copyToChannel(pcm, 0); buffers.set(name, b);
      }
      const source = ac.createBufferSource(), gain = ac.createGain(), voice = { name, source, gain };
      source.buffer = buffers.get(name); gain.gain.value = level; source.connect(gain).connect(destination);
      if (previous) { gain.gain.setValueAtTime(0, now); gain.gain.linearRampToValueAtTime(level, now + .008); }
      live.set(name, voice); if (key) seen.set(key, now);
      source.onended = () => { if (live.get(name) === voice) live.delete(name); tails.delete(voice); source.disconnect(); gain.disconnect(); };
      source.start(); counts.played++; log('play', name, { eventKey, volume:level }); return true;
    },
    stop() {
      for (const {source,gain} of [...live.values(),...tails]) { try { source.stop(); } catch {} source.disconnect(); gain.disconnect(); }
      live.clear(); tails.clear(); log('stop');
    },
    status: () => ({ source: 'local-procedural-candidate', live: [...live.keys()], counts: { ...counts }, events: [...events] }),
  };
}
