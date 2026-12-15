import { makeEaveChimePcm } from './eaveChime.js';
import { marketAt } from './marketLife.js';
import { AMBIENT_LEVEL, LAYERS, makeAmbientPcm, seeded } from './ambientSynthesis.js';

const FADE = 1.4;
const PREF_KEY = 'bishan_ambient_candidate_v1';
const clamp = x => Math.max(0, Math.min(1, x));
const dayMinute = time => ((time % 1440) + 1440) % 1440;

function between(value, start, end) {
  const t = clamp((value - start) / (end - start));
  return t * t * (3 - 2 * t);
}

function fieldMix(x, time) {
  if (!Number.isFinite(x) || !Number.isFinite(time)) return {};
  const minute = dayMinute(time);
  const daylight = between(minute, 360, 420) * (1 - between(minute, 1080, 1140));
  const night = Math.max(1 - between(minute, 330, 390), between(minute, 1120, 1170));
  // 桥上听溪水，过桥后声音渐远；靠到分水板时才听清水渠。
  const creek = between(x, -7.5, 0.7) * (1 - between(x, 6, 14));
  const openField = between(x, 4.5, 12);
  const canal = between(x, 25, 31) * (1 - between(x, 79, 86));
  const ridge = between(x, 75, 97);
  const quantize = level => Math.round(level * 25) / 25;
  return {
    water: quantize(creek * (.83 + .17 * daylight)),
    fieldWind: quantize((.10 + openField * .61 + ridge * .25) * (.57 + .43 * daylight)),
    irrigation: quantize(canal * .83),
    cicada: quantize((.14 + openField * .48) * daylight),
    bird: quantize((.23 + openField * .34) * daylight),
    cricket: quantize((.28 + openField * .38) * night),
  };
}

// 环境声读取场景与游戏时间。
export function selectAmbience({ location, gameTime, indoor = false, routeX }) {
  if (location === 'market') return marketAt(gameTime).open ? { market: 1 } : {};
  if (location === 'stream') return { water: 1 };
  if (location === 'gallery') {
    const mix=fieldMix(11,gameTime);
    return {water:.28,fieldWind:mix.fieldWind*.60,bird:mix.bird*.64,cicada:mix.cicada*.57,cricket:mix.cricket};
  }
  if (location === 'field') return fieldMix(routeX, gameTime);
  if (location !== 'yard') return {};
  const minute = dayMinute(gameTime);
  const daylight = clamp((minute - 330) / 60) * clamp((1140 - minute) / 120);
  const distance = indoor ? .22 : 1;
  return { cicada: daylight * distance, bird: daylight * distance };
}

export function createSceneAmbient({ onChange = () => {} } = {}) {
  let ac, master, analyser, available = true, unlocked = false;
  let mode = 'title', settings = { ambient: true }, scene = { location: 'yard', gameTime: 420 };
  let duckUntil = 0, duckTimer, signature = '', lastLabel = '', pageHidden = false;
  const random = seeded(0x8712026), channels = new Map(), buffers = new Map(), events = [];
  const log = (event, data = {}) => {
    events.push({ at: +performance.now().toFixed(1), event, ...data });
    if (events.length > 100) events.shift();
  };
  const eligible = () => unlocked && available && ac && !document.hidden && !pageHidden && mode === 'playing' && settings.ambient;
  const reason = () => !available ? 'unavailable' : !unlocked ? 'locked' : !settings.ambient ? 'muted'
    : document.hidden || pageHidden ? 'hidden' : mode !== 'playing' ? mode
      : !Object.values(selectAmbience(scene)).some(v => v > .001) ? 'quiet' : 'playing';
  const label = () => {
    const r = reason();
    const detail = { unavailable: "没播出来，可以关了再开", locked: "开始游戏后播", muted: "关了",
      hidden: "游戏在后台，声音暂停了", paused: "暂停了", title: "还没播", quiet: scene.location === 'market' ? "摊位没开" : "夜里很静" };
    let current = "蝉叫和远处的鸟叫";
    if (scene.location === 'stream') current = "溪水声";
    if (scene.location === 'gallery') current = '廊外溪水和田风';
    if (scene.location === 'market') current = "摊边偶尔有响动";
    if (scene.location === 'field') {
      const mix = selectAmbience(scene);
      if (mix.irrigation > .35) current = '水渠流水';
      else if (mix.water > .4) current = '桥边溪水';
      else if (mix.fieldWind > .25) current = scene.routeX > 82 ? '坡上风声' : '田埂风声';
      else current = '远处风声';
    }
    return `环境声：${detail[r] || current}`;
  };
  const notify = () => { const text = label(); if (text !== lastLabel) { lastLabel = text; onChange(text); } };
  function ramp(param, level, seconds = FADE) {
    const now = ac.currentTime;
    if (param.cancelAndHoldAtTime) param.cancelAndHoldAtTime(now);
    else { const v = param.value; param.cancelScheduledValues(now); param.setValueAtTime(v, now); }
    param.linearRampToValueAtTime(level, now + seconds);
  }
  function buffer(id) {
    if (!buffers.has(id)) {
      const pcm = makeAmbientPcm(id, ac.sampleRate), b = ac.createBuffer(1, pcm.length, ac.sampleRate);
      b.copyToChannel(pcm, 0); buffers.set(id, b);
    }
    return buffers.get(id);
  }
  function stopChannel(c) {
    clearTimeout(c.timer); c.timer = null;
    for (const v of c.voices) { try { v.stop(); } catch {} v.disconnect(); }
    c.voices.clear(); c.gain.disconnect(); c.pan?.disconnect(); channels.delete(c.id);
  }
  let bellVoice=null,bellBuffer=null;
  function stopEaveBell() {
    const voice=bellVoice;
    if(!voice)return;
    bellVoice=null;
    voice.stop();voice.disconnect();
  }
  function clearAll() {
    stopEaveBell();
    for (const c of channels.values()) stopChannel(c);
  }
  function play(c) {
    if (!eligible() || c.retiring || !channels.has(c.id)) return;
    const spec = LAYERS[c.id], source = ac.createBufferSource();
    source.buffer = buffer(c.id); source.loop = !!spec.loop; source.connect(c.gain); c.voices.add(source);
    source.onended = () => { c.voices.delete(source); source.disconnect(); };
    source.start(); log('start', { id: c.id, loop: source.loop });
    if (!spec.loop) {
      const gap = spec.gap[0] + random() * (spec.gap[1] - spec.gap[0]);
      c.timer = setTimeout(() => play(c), (spec.seconds + gap) * 1000);
    }
  }
  function sync(force = false) {
    const selected = selectAmbience(scene);
    const next = [reason(), ...Object.entries(selected).flat()].join('|');
    if (!force && next === signature) return;
    signature = next;
    if (!eligible()) {
      clearTimeout(duckTimer); duckUntil = 0;
      if (ac) {
        master.gain.cancelScheduledValues(ac.currentTime); master.gain.value = 0;
        clearAll(); ac.suspend().catch(() => {});
      }
      notify(); return;
    }
    // 恢复只从当前场景重排短声，暂停期间的事件不会补播。
    ac.resume().catch(() => { available = false; sync(true); });
    if (master.gain.value === 0) ramp(master.gain, AMBIENT_LEVEL, .25);
    for (const c of channels.values()) {
      if ((selected[c.id] || 0) > .001) continue;
      if (!c.retiring) {
        c.retiring = true; c.level = 0; clearTimeout(c.timer); ramp(c.gain.gain, 0);
        c.timer = setTimeout(() => stopChannel(c), FADE * 1000 + 30); log('fade-out', { id: c.id });
      }
    }
    for (const [id, level] of Object.entries(selected)) {
      if (level <= .001) continue;
      let c = channels.get(id);
      if (c?.retiring) {
        // 折返时接续仍在淡出的声层，避免把水声硬切掉后重新起播。
        clearTimeout(c.timer); c.timer = null; c.retiring = false;
        const spec = LAYERS[id];
        if (!spec.loop) c.timer = setTimeout(() => play(c),
          (c.voices.size ? spec.seconds + spec.gap[0] : spec.first) * 1000);
        log('return', { id });
      }
      if (!c) {
        const gain = ac.createGain(); gain.gain.value = 0;
        const pan = ac.createStereoPanner?.();
        if (pan) { pan.pan.value = LAYERS[id].pan; gain.connect(pan).connect(master); }
        else gain.connect(master);
        c = { id, gain, pan, voices: new Set(), timer: null, retiring: false, level: 0 }; channels.set(id, c);
        if (LAYERS[id].loop) play(c);
        else c.timer = setTimeout(() => play(c), LAYERS[id].first * 1000);
        log('enter', { id });
      }
      if (c.level !== level) {
        c.level = level;
        ramp(c.gain.gain, LAYERS[id].gain * level);
      }
    }
    notify();
  }
  function unlock(event) {
    if (!event.isTrusted) return;
    if (unlocked && available) return;
    try {
      if (!ac) {
        ac = new (window.AudioContext || window.webkitAudioContext)({ sampleRate: 24000 });
        master = ac.createGain(); master.gain.value = 0;
        analyser = ac.createAnalyser(); analyser.fftSize = 2048;
        master.connect(analyser).connect(ac.destination);
      }
      available = true; unlocked = true; log('unlock'); sync(true);
    } catch { available = false; notify(); }
  }
  window.addEventListener('pointerdown', unlock, true);
  window.addEventListener('keydown', unlock, true);
  document.addEventListener('visibilitychange', () => sync(true));
  window.addEventListener('pagehide', () => { pageHidden = true; sync(true); });
  window.addEventListener('pageshow', () => { pageHidden = false; sync(true); });
  return {
    readPreferences(fallback = {}) {
      try { const v = JSON.parse(localStorage.getItem(PREF_KEY)); if (typeof v?.ambient === 'boolean') return { ambient: v.ambient }; } catch {}
      return { ambient: fallback.ambient !== false };
    },
    configure(next, persist = false) {
      settings = { ambient: next.ambient !== false };
      if (persist) { try { localStorage.setItem(PREF_KEY, JSON.stringify(settings)); } catch {} }
      sync();
    },
    update(next) {
      if(next.location!=='yard')stopEaveBell();
      scene=next;mode=next.mode;sync();
    },
    stopEaveBell,
    playEaveBell(level) {
      if(!eligible() || ac.state!=='running' || scene.location!=='yard') return false;
      stopEaveBell();
      if(!bellBuffer) {
        const pcm=makeEaveChimePcm(ac.sampleRate);
        bellBuffer=ac.createBuffer(1,pcm.length,ac.sampleRate);
        bellBuffer.copyToChannel(pcm,0);
      }
      const source=ac.createBufferSource(),gain=ac.createGain();
      source.buffer=bellBuffer;gain.gain.value=clamp(level);
      source.connect(gain).connect(master);bellVoice=source;
      source.onended=()=>{if(bellVoice===source)bellVoice=null;source.disconnect();gain.disconnect();};
      source.start();
      log('eave-chime',{gain:gain.gain.value});
      return true;
    },
    duck() {
      if (!eligible()) return;
      clearTimeout(duckTimer); duckUntil = performance.now() + 650;
      ramp(master.gain, AMBIENT_LEVEL * .18, .012);
      duckTimer = setTimeout(() => { duckUntil = 0; if (eligible()) ramp(master.gain, AMBIENT_LEVEL, .45); }, 650);
      log('duck');
    },
    status() {
      let rms = 0;
      if (ac?.state === 'running') {
        const samples = new Float32Array(analyser.fftSize); analyser.getFloatTimeDomainData(samples);
        rms = Math.sqrt(samples.reduce((a, b) => a + b * b, 0) / samples.length);
      }
      return { reason: reason(), label: label(), source: 'local-procedural-candidate', unlocked, mode, enabled: settings.ambient,
        scene: { ...scene }, selected: selectAmbience(scene), contextState: ac?.state || 'locked',
        outputRms: rms, masterGain: master?.gain.value || 0, ducking: duckUntil > performance.now(),
        channels: [...channels.values()].map(c => ({ id: c.id, gain: c.gain.gain.value, voices: c.voices.size, retiring: c.retiring })), events: [...events] };
    },
    label,
  };
}
