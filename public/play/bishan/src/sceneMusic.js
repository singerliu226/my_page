import { MUSIC_TRACKS, selectMusic, musicSceneKey } from './sceneScore.js';
export { MUSIC_TRACKS, selectMusic };

const PREF_KEY = 'bishan_music_v1';
const FADE = 1.4;
const GAP = 8;
const START_TIMEOUT = 15000;
const clampVolume = (v, fallback = .26) => typeof v === 'number' && Number.isFinite(v)
  ? Math.max(0, Math.min(1, v)) : fallback;

export function createSceneMusic({ onChange = () => {}, onEntryEnd = () => {}, selectTrack = selectMusic,
  sceneKey = musicSceneKey, entryTrack = MUSIC_TRACKS.title, chooserTrack = MUSIC_TRACKS.chooser, preferenceKey = PREF_KEY } = {}) {
  let ac, master, analyser;
  let unlocked = false, mode = 'title', online = navigator.onLine !== false;
  let entryEnabled = false, chooserEnabled = false;
  let settings = { music: true, musicVolume: .26 };
  const rounds = new Map();
  let scene = { location: 'yard', gameTime: 420 };
  let desired = null, active = null;
  let generation = 0, signature = '', phase = 'locked', failed = null;
  let gap = null, gapTimer = null, lastLabel = '', storage = 'game-save', duckUntil = 0, duckTimer = null;
  const voices = new Set(), events = [];
  const log = (event, extra = {}) => {
    events.push({ at: +performance.now().toFixed(1), event, ...extra });
    if (events.length > 80) events.shift();
  };
  const canPlayHere = () => mode === 'playing' || (mode === 'title' && (entryEnabled || chooserEnabled));
  const eligible = () => unlocked && canPlayHere() && !document.hidden
    && online && settings.music && settings.musicVolume > 0 && !!ac;
  const reason = () => !unlocked ? 'locked' : !settings.music ? 'muted'
    : settings.musicVolume === 0 ? 'volume-zero' : document.hidden ? 'hidden'
    : !canPlayHere() ? mode : !online ? 'offline' : !ac ? 'unavailable' : phase;
  const label = () => {
    const r = reason();
    const labels = { locked: "开始游戏后播音乐", muted: "音乐关了", 'volume-zero': "音量是 0",
      hidden: "游戏在后台，音乐暂停了", title: "标题页音乐关了", paused: "音乐暂停了",
      offline: "断网了，连上后接着播", unavailable: "这个浏览器播不了音乐",
      loading: "音乐还在加载", error: "音乐没载入，可以点「重试音乐」", blocked: "点「重试音乐」继续播",
      quiet: "这会儿没有配乐", gap: "两首歌之间歇 8 秒", playing: desired?.title || '音乐' };
    return labels[r] || '音乐已暂停';
  };
  const notify = () => {
    const next = label();
    if (next !== lastLabel) { lastLabel = next; onChange(next); }
  };
  function holdGap() {
    clearTimeout(gapTimer); gapTimer = null;
    if (gap?.since != null) {
      gap.remaining = Math.max(0, gap.remaining - (performance.now() - gap.since) / 1000);
      gap.since = null;
    }
  }
  function runGap() {
    if (!gap || !eligible()) return;
    holdGap();
    const current = gap;
    current.since = performance.now();
    gapTimer = setTimeout(() => {
      if (gap !== current) return;
      holdGap();
      if (!eligible()) return;
      gap = null;
      if (active) dispose(active);
      active = null; log('gap-finished'); sync(true);
    }, current.remaining * 1000);
  }
  const ramp = (v, level, seconds = FADE) => {
    const now = ac.currentTime;
    const p = v.gain.gain;
    if (p.cancelAndHoldAtTime) p.cancelAndHoldAtTime(now);
    else { const current = p.value; p.cancelScheduledValues(now); p.setValueAtTime(current, now); }
    p.linearRampToValueAtTime(level, now + seconds);
  };
  function dispose(v) {
    if (!voices.has(v)) return;
    clearTimeout(v.retire);
    clearTimeout(v.startTimer);
    v.audio.pause();
    v.audio.removeAttribute('src');
    v.audio.load();
    v.audio.remove();
    v.source.disconnect(); v.gain.disconnect(); voices.delete(v);
  }
  function fadeOut(v, seconds = FADE) {
    clearTimeout(v.retire);
    if (v.audio.paused || !eligible()) { dispose(v); return; }
    ramp(v, 0, seconds);
    v.retire = setTimeout(() => { if (v !== active) dispose(v); }, seconds * 1000 + 50);
  }
  async function play(v, token) {
    if (v.starting) return;
    v.starting = true;
    try {
      const stillSelected = () => token === generation && eligible() && active === v && desired?.id === v.track.id;
      if (!stillSelected()) return;
      const ready = ac.resume();
      // play 与音频上下文一起请求，浏览器可以边下载边播，也能接住首击手势。
      const starting = v.audio.paused;
      if (starting && !v.starts) {
        phase = 'loading';
        v.startTimer = setTimeout(() => {
          if (active !== v || !eligible()) return;
          const id = v.track.id;
          failed = { id, message: 'timeout', kind: 'error' };
          phase = 'error';
          active = null;
          dispose(v);
          log('load-error', failed);
          notify();
        }, START_TIMEOUT);
      }
      const playback = starting ? v.audio.play() : null;
      await Promise.all([ready, playback]);
      if (!stillSelected()) { if (!eligible() || active !== v) v.audio.pause(); return; }
      if (starting) { v.starts++; log('play', { id: v.track.id, currentTime: v.audio.currentTime }); }
      ramp(v, v.tail ? 0 : 1);
      phase = 'playing'; failed = null;
    } catch (error) {
      if (token === generation && eligible() && active === v) {
        phase = error.name === 'NotAllowedError' ? 'blocked' : 'error';
        failed = { id: v.track.id, message: String(error.message), kind: phase };
        log('play-error', failed);
      }
    } finally {
      clearTimeout(v.startTimer);
      v.starting = false; notify();
      // 同一轨可能在 play() 未完成时被重新选中，已经走时也要重新应用音量。
      if (token !== generation && active === v && eligible()) reconcile();
    }
  }
  function makeVoice(t) {
    const audio = document.createElement('audio');
    audio.dataset.bishanMusic = t.id;
    audio.hidden = true; audio.preload = 'metadata'; audio.loop = false;
    audio.src = t.url; document.body.append(audio);
    const source = ac.createMediaElementSource(audio), gain = ac.createGain();
    gain.gain.value = 0; source.connect(gain).connect(master);
    const v = { track: t, audio, source, gain, starts: 0, tail: false, retire: null, starting: false, startTimer: null };
    voices.add(v);
    audio.addEventListener('timeupdate', () => {
      if (active === v && eligible() && Number.isFinite(audio.duration)
          && audio.duration - audio.currentTime < FADE && !v.tail) {
        v.tail = true; ramp(v, 0, Math.max(.05, audio.duration - audio.currentTime));
      }
    });
    audio.addEventListener('ended', () => {
      if (active !== v || desired?.id !== t.id) return;
      if (t.id === entryTrack.id) {
        entryEnabled = false;
        active = null;
        dispose(v);
        log('entry-ended', { id: t.id });
        sync(true);
        onEntryEnd();
        return;
      }
      const key = mode==='title' ? 'chooser' : sceneKey(scene);
      rounds.set(key, (rounds.get(key) || 0) + 1);
      phase = 'gap'; gap = { id: t.id, sceneKey:key, remaining: GAP, since: null }; runGap();
      log('ended-gap', { id: t.id, seconds: GAP }); notify();
    });
    audio.addEventListener('error', () => {
      if (active !== v || !audio.getAttribute('src')) return;
      failed = { id: t.id, message: `media-error-${audio.error?.code}`, kind: 'error' };
      phase = 'error'; audio.pause(); log('media-error', failed); notify();
    });
    return v;
  }
  function reconcile() {
    const token = ++generation;
    holdGap();
    if (!eligible()) {
      for (const v of voices) {
        clearTimeout(v.retire);
        v.audio.pause(); ramp(v, 0, 0);
        if (v !== active || v.starting && !v.starts) {
          if (active === v) active = null;
          dispose(v);
        }
      }
      log('suspend', { reason: reason(), id: active?.track.id ?? null }); notify(); return;
    }
    if (active?.track.id !== desired?.id) {
      const previous = active; active = null;
      // 快速连续过门时只留下最近一首的淡出尾音，不堆积更早的声部。
      if (previous) for (const v of voices) if (v !== previous && v.track.id !== desired?.id) dispose(v);
      if (previous) fadeOut(previous, previous.track.id === entryTrack.id ? .18 : FADE);
      gap = null; failed = null;
      log('select', { id: desired?.id ?? null, location: scene.location, sceneKey:sceneKey(scene), gameTime: scene.gameTime });
    }
    if (!desired) { phase = 'quiet'; notify(); return; }
    if (gap?.id === desired.id) { phase = 'gap'; runGap(); notify(); return; }
    if (failed?.id === desired.id) { phase = failed.kind; notify(); return; }
    if (active) { play(active, token); return; }
    // 快速折返时继续尚未淡出的那一轨。
    const returning = [...voices].find(v => v.track.id === desired.id && !v.audio.ended);
    if (returning) { clearTimeout(returning.retire); active = returning; play(active, token); }
    else {
      phase = 'loading';
      log('load', { id: desired.id, url: desired.url, direct: true });
      active = makeVoice(desired);
      play(active, token); notify();
    }
  }
  function sync(force = false) {
    const key = sceneKey(scene);
    desired = mode === 'title' ? (entryEnabled ? entryTrack : chooserEnabled ? chooserTrack : null)
      : (gap?.sceneKey === key && active?.track.id === gap.id ? active.track : selectTrack(scene, rounds.get(key) || 0));
    const next = [desired?.id, mode, unlocked, online, document.hidden, settings.music, settings.musicVolume].join('|');
    if (!force && signature === next) return;
    signature = next;
    if (master) master.gain.setTargetAtTime(settings.musicVolume * (duckUntil > performance.now() ? .22 : 1), ac.currentTime, .08);
    reconcile();
  }
  function unlock(event) {
    if (!event.isTrusted) return;
    if (unlocked) {
      // 触屏 pointerdown 有时发生在浏览器认可的 touchend 之前。
      if (ac?.state === 'suspended') ac.resume().catch(() => {});
      return;
    }
    unlocked = true;
    try {
      ac = new (window.AudioContext || window.webkitAudioContext)();
      master = ac.createGain(); analyser = ac.createAnalyser(); analyser.fftSize = 2048;
      master.gain.value = settings.musicVolume; master.connect(analyser).connect(ac.destination);
      ac.resume().catch(() => {});
    } catch { phase = 'unavailable'; }
    log('unlock'); sync(true);
  }
  window.addEventListener('pointerdown', unlock, true);
  window.addEventListener('keydown', unlock, true);
  window.addEventListener('touchend', unlock, true);
  window.addEventListener('click', unlock, true);
  document.addEventListener('visibilitychange', () => sync(true));
  window.addEventListener('offline', () => { online = false; sync(true); });
  window.addEventListener('online', () => { online = true; failed = null; sync(true); });
  window.addEventListener('pagehide', () => { mode = 'pagehide'; sync(true); });

  const entryStatus = () => ({
    enabled: entryEnabled,
    playing: mode === 'title' && active?.track.id === entryTrack.id && !active.audio.paused,
    reason: reason(),
    settings: { ...settings },
  });
  const entryVoice = () => mode === 'title' && active?.track.id === entryTrack.id
    ? active.audio : null;
  return {
    readPreferences(fallback = settings) {
      let saved;
      try { saved = JSON.parse(localStorage.getItem(preferenceKey)); } catch {}
      return { music: typeof saved?.music === 'boolean' ? saved.music : fallback.music !== false,
        musicVolume: clampVolume(saved?.musicVolume, clampVolume(fallback.musicVolume)) };
    },
    configure(next, persist = false) {
      settings = { music: next.music !== false, musicVolume: clampVolume(next.musicVolume) };
      if (persist) {
        try { localStorage.setItem(preferenceKey, JSON.stringify(settings)); storage = 'localStorage+game-save'; }
        catch { storage = 'game-save'; }
      }
      sync();
    },
    update(next) {
      if (mode === 'title' && next.mode !== 'title') { entryEnabled = false; chooserEnabled = false; }
      scene = next; mode = next.mode; sync();
    },
    startChooser() {
      if (mode !== 'title' || entryEnabled || !chooserTrack) return;
      chooserEnabled = true; sync();
    },
    setEntryMusic(enable = !entryEnabled) {
      if (mode !== 'title') return entryStatus();
      entryEnabled = !!enable;
      chooserEnabled = false;
      if (entryEnabled && failed?.id === entryTrack.id) {
        failed = null;
        if (active?.track.id === entryTrack.id && active.audio.error) {
          dispose(active); active = null;
        }
      }
      sync(true);
      return entryStatus();
    },
    entryStatus,
    entryPosition() {
      const audio = entryVoice();
      return audio && ac?.state === 'running' && (audio.ended || (!audio.paused && audio.readyState >= 2))
        ? audio.currentTime : null;
    },
    rewindEntry() {
      const audio = entryVoice();
      if (audio?.readyState) {
        active.tail = false;
        audio.currentTime = 0;
        gap = null;
        if (audio.paused) reconcile();
        else ramp(active, 1, .18);
      } else if (mode === 'title' && entryEnabled && gap?.id === entryTrack.id) {
        gap = null; sync(true);
      }
    },
    // 动作音起声时短暂压低配乐，不改变播放位置或动作音总线。
    duck() {
      if (mode !== 'playing' || !eligible()) return;
      clearTimeout(duckTimer);
      duckUntil = performance.now() + 450;
      master.gain.setTargetAtTime(settings.musicVolume * .22, ac.currentTime, .012);
      duckTimer = setTimeout(() => {
        duckUntil = 0;
        master.gain.setTargetAtTime(settings.musicVolume, ac.currentTime, .25);
      }, 450);
    },
    retry() {
      failed = null;
      if (active?.audio.error) {
        dispose(active); active = null;
      }
      sync(true);
    },
    status() {
      let rms = 0;
      if (analyser && ac.state === 'running') {
        const samples = new Float32Array(analyser.fftSize); analyser.getFloatTimeDomainData(samples);
        rms = Math.sqrt(samples.reduce((sum, v) => sum + v * v, 0) / samples.length);
      }
      return { cacheSize:0, cacheLimit:0, sceneKey: mode === 'title' ? (entryEnabled?'title':'chooser') : sceneKey(scene), selected: desired?.id ?? null, title: desired?.title ?? null, reason: reason(), label: label(),
        unlocked, mode, online, visible: !document.hidden, settings: { ...settings }, storage,
        contextState: ac?.state || 'locked', pending: active && phase === 'loading' ? active.track.id : null, error: failed,
        gapRemaining: gap ? Math.max(0, gap.remaining - (gap.since == null ? 0 : (performance.now() - gap.since) / 1000)) : null, outputRms: rms,
        musicBusGain: master?.gain.value ?? 0, ducking: duckUntil > performance.now(),
        voices: [...voices].map(v => ({ id: v.track.id, currentTime: v.audio.currentTime, duration: v.audio.duration || 0,
          paused: v.audio.paused, ended: v.audio.ended, loop: v.audio.loop, readyState: v.audio.readyState,
          src: v.audio.currentSrc, gain: v.gain.gain.value, starts: v.starts, active: v === active })),
        events: events.map(e => ({ ...e })) };
    },
    label,
  };
}
