// 动作音在本机合成，音乐和环境继续使用原有独立模块。
import { makeEaveChimePcm } from './eaveChime.js';
import { ACTION_SPECS, createMaterialActions } from './materialActions.js';
import { makeFootstepPcm, STEP_SOUNDS } from './footsteps.js';

export function createSfx() {
  let ac = null;
  let waterNoise = null;
  let output, analyser, material, footstepMeter, footstepVoice;
  const footstepBuffers = new Map();
  let bellVoice = null, bellBuffer = null;
  const stopEaveBell = () => {
    if (!bellVoice) return;
    const { source, gain } = bellVoice;
    bellVoice = null;
    source.onended = null;
    try { source.stop(); } catch {}
    source.disconnect(); gain.disconnect();
  };
  const stopFootstep = () => {
    if (!footstepVoice) return;
    const source = footstepVoice;
    footstepVoice = null;
    source.onended = null;
    try { source.stop(); } catch {}
    source.disconnect();
  };
  let mode = 'playing', leaving = false;
  const legacyVoices = new Set();
  const stop = () => {
    material?.stop();
    stopFootstep();
    stopEaveBell();
    for (const source of legacyVoices) { try { source.stop(); } catch {} source.disconnect(); }
    legacyVoices.clear();
  };
  const sync = () => {
    if (!ac) return;
    const enabled = mode === 'playing' && !document.hidden && !leaving && groups.action;
    output.gain.value = enabled ? 1 : 0;
    if (enabled) ac.resume().catch(() => {});
    else { stop(); ac.suspend().catch(() => {}); }
  };
  const track = source => { legacyVoices.add(source); source.onended = () => { legacyVoices.delete(source); source.disconnect(); }; };
  let unlocked = false;
  const groups = { music: true, ambient: true, action: true };

  const unlock = event => {
    if (!event.isTrusted || unlocked) return;
    try {
      ac = new (window.AudioContext || window.webkitAudioContext)();
      output = ac.createGain(); analyser = ac.createAnalyser(); analyser.fftSize = 2048;
      output.connect(analyser).connect(ac.destination);
      footstepMeter = ac.createAnalyser(); footstepMeter.fftSize = 512;
      footstepMeter.connect(output);
      material = createMaterialActions(ac, output);
      unlocked = true; sync();
    } catch {}
  };
  window.addEventListener('pointerdown', unlock, { capture: true });
  window.addEventListener('keydown', unlock, { capture: true });
  document.addEventListener('visibilitychange', sync);
  window.addEventListener('pagehide', () => { leaving = true; sync(); });
  window.addEventListener('pageshow', () => { leaving = false; sync(); });

  const tone = (freq, dur, type = 'sine', gain = 0.15, slide = 0) => {
    const t = ac.currentTime;
    const o = ac.createOscillator();
    const g = ac.createGain();
    o.type = type;
    o.frequency.setValueAtTime(freq, t);
    if (slide) o.frequency.exponentialRampToValueAtTime(Math.max(30, freq + slide), t + dur);
    g.gain.setValueAtTime(gain, t);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g).connect(output);
    track(o);
    o.start(t);
    o.stop(t + dur + 0.02);
  };

  const water = ({ pitch, fall, length, volume, delay = 0 }) => {
    if (!waterNoise) {
      waterNoise = ac.createBuffer(1, Math.ceil(ac.sampleRate * .24), ac.sampleRate);
      const samples = waterNoise.getChannelData(0);
      let smooth = 0;
      for (let i = 0; i < samples.length; i++) {
        const noise = Math.random() * 2 - 1;
        smooth = .62 * smooth + .38 * noise;
        samples[i] = smooth;
      }
    }
    const start = ac.currentTime + delay;
    const end = start + length;
    const splash = ac.createBufferSource();
    splash.buffer = waterNoise;
    const filter = ac.createBiquadFilter();
    filter.type = 'bandpass';
    filter.Q.value = .8;
    filter.frequency.setValueAtTime(pitch, start);
    filter.frequency.exponentialRampToValueAtTime(fall, end);
    const gain = ac.createGain();
    gain.gain.setValueAtTime(.0001, start);
    gain.gain.linearRampToValueAtTime(volume, start + .012);
    gain.gain.exponentialRampToValueAtTime(.0001, end);
    splash.connect(filter).connect(gain).connect(output);
    track(splash);
    splash.start(start);
    splash.stop(end);
  };

  const SOUNDS = {
    click: () => tone(880, 0.06, 'triangle', 0.08),
    lanternPaper: () => water({pitch:2860,fall:1350,length:.16,volume:.041}),
    sodaCap: () => {
      tone(1430, .029, 'triangle', .055, -690);
      water({ pitch: 3100, fall: 1120, length: .071, volume: .063 });
    },
    fishCast: () => water({ pitch: 1450, fall: 580, length: .18, volume: .17 }),
    fishBite: () => water({ pitch: 730, fall: 350, length: .11, volume: .12 }),
    fishLift: () => {
      water({ pitch: 1850, fall: 740, length: .21, volume: .22 });
      water({ pitch: 1080, fall: 470, length: .12, volume: .1, delay: .064 });
    },
  };

  return {
    groups,
    /** 只在页面可见、已解锁时播；不排队（切后台期间的音效直接丢掉，回来不补播） */
    play(name, group = 'action', options = {}) {
      if (!unlocked || !ac || document.hidden || leaving || mode !== 'playing' || ac.state !== 'running' || !groups[group]) return false;
      if (Object.hasOwn(ACTION_SPECS, name)) return material.play(name, options);
      if (!SOUNDS[name]) return false;
      SOUNDS[name]();
      return true;
    },
    // 手拨风铃按动作声播放；自然风仍由环境声负责。
    playEaveBell(level) {
      if (!unlocked || !ac || document.hidden || leaving || mode !== 'playing' || ac.state !== 'running'
          || !groups.action || !Number.isFinite(level) || level <= 0) return false;
      stopEaveBell();
      if (!bellBuffer) {
        const pcm = makeEaveChimePcm(ac.sampleRate);
        bellBuffer = ac.createBuffer(1, pcm.length, ac.sampleRate);
        bellBuffer.copyToChannel(pcm, 0);
      }
      const source = ac.createBufferSource(), gain = ac.createGain();
      source.buffer = bellBuffer;
      gain.gain.value = .34 * Math.min(level, 1);
      const voice = {source, gain};
      source.connect(gain).connect(output);
      bellVoice = voice;
      source.onended = () => {
        if (bellVoice === voice) bellVoice = null;
        source.disconnect(); gain.disconnect();
      };
      source.start();
      return true;
    },
    stopEaveBell,
    playFootstep(surface, variant) {
      if (!unlocked || !ac || document.hidden || leaving || mode !== 'playing' || ac.state !== 'running'
          || !groups.action || footstepVoice || !Object.hasOwn(STEP_SOUNDS, surface)) return false;
      const key = `${surface}:${variant}`;
      if (!footstepBuffers.has(key)) {
        const pcm = makeFootstepPcm(surface, ac.sampleRate, variant);
        const buffer = ac.createBuffer(1, pcm.length, ac.sampleRate);
        buffer.copyToChannel(pcm, 0); footstepBuffers.set(key, buffer);
      }
      const source = ac.createBufferSource(); source.buffer = footstepBuffers.get(key); source.connect(footstepMeter);
      footstepVoice = source;
      source.onended = () => { if (footstepVoice === source) footstepVoice = null; source.disconnect(); };
      const time = ac.currentTime; source.start(time); return { time };
    },
    stopFootstep,
    footstepSignal() {
      if (!footstepVoice || ac.state !== 'running') return 0;
      const samples = new Float32Array(footstepMeter.fftSize); footstepMeter.getFloatTimeDomainData(samples);
      return Math.sqrt(samples.reduce((sum, v) => sum + v * v, 0) / samples.length);
    },
    setGroup(name, on) { if (groups[name] === !!on) return; groups[name] = !!on; if (name === 'action') sync(); },
    setMode(next) { if (mode === next) return; mode = next; sync(); },
    status() {
      let rms = 0;
      if (ac?.state === 'running') { const a = new Float32Array(analyser.fftSize); analyser.getFloatTimeDomainData(a); rms = Math.sqrt(a.reduce((s, v) => s + v * v, 0) / a.length); }
      return { unlocked, mode, state: ac?.state || 'locked', groups: { ...groups }, outputRms: rms, legacyVoices: legacyVoices.size, ...material?.status() };
    },
    get unlocked() { return unlocked; },
    get state() { return ac ? ac.state : 'locked'; },
  };
}
