import { installBishanSkin, skinAssetsReady } from './bishanSkin.js';
import { applyActionIcon } from './actionIcons.js';
// 启动和主循环（一般不用大改）：渲染器、画质分档、界面流程（开始 → 游戏中 ⇄ 暂停 → 胜负 → 重来 / 返回）、截图自检。
// 游戏本身写在 game.js（及它引入的模块）里，接口见 game.js 开头。
import * as THREE from 'three';
import { PlaytestBridge, Variables, detectQuality, params, createRng } from './onsolo.js';
import { createUi } from './kits/ui.js';
import { createInput } from './kits/input.js';
import { createAudio } from './kits/audio.js';
import { createFx } from './kits/fx.js';
import { createGame, GAME } from './game.js';
import { bindArrivalPrelude } from './arrivalPrelude.js';
import { createRenderQuality } from './renderQuality.js';
import { playArrivalOpening } from './arrivalOpening.js';
import { gameBoot } from './bootTitle.js';

const app = document.getElementById('app');
const quality = detectQuality();
const showcase = params.show || '';

const renderer = new THREE.WebGLRenderer({ antialias: quality.antialias, powerPreference: 'high-performance' });
const renderQuality = createRenderQuality(renderer, quality, (renderScale, renderLimit) => {
  PlaytestBridge.report({ renderScale, renderLimit });
});
renderQuality.resize(window.innerWidth, window.innerHeight);
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.shadowMap.enabled = quality.shadows;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.domElement.tabIndex = 0;
app.prepend(renderer.domElement);

const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(60, window.innerWidth / window.innerHeight, 0.1, 800);
const ui = createUi(app, GAME.theme || {});
installBishanSkin({ app, stage: 'phase2', getMode: () => mode });
const input = createInput(renderer.domElement, GAME.input || {});
const audio = createAudio();
const fx = createFx(camera, app);
const rng = createRng();

let mode = 'title';
let game = null;
let titlePrelude = null;
let entryPrelude = null;
const music = gameBoot.music;
const ctx = {
  THREE, renderer, scene, camera, ui, input, audio, fx, rng, quality, params,
  vars: Variables,
  music,
  ambient: gameBoot.ambient,
  sfx: gameBoot.sfx,
  display: quality.adaptive ? renderQuality : null,
  changeDisplay: () => {
    const setting = renderQuality.changeDetail(innerWidth, innerHeight);
    PlaytestBridge.report({ renderDetail: setting });
    return setting;
  },
  report: (values) => PlaytestBridge.report(values),
  /** 游戏分出胜负时调：ctx.end('won' | 'lost', '一句结算说明') */
  end: (result, summary = '') => showResult(result, summary),
  get mode() {
    return mode;
  },
};

const setMode = (next, extra = {}) => {
  mode = next;
  game?.audioMode?.(next);
  PlaytestBridge.report({
    state: next, quality: quality.name, renderDetail: renderQuality.detail,
    renderScale: renderer.getPixelRatio(), renderLimit: renderQuality.limit, ...extra,
  });
};

function showTitle() {
  game.reset?.();
  ui.hud.show(false);
  input.setTouchVisible(false);
  input.exitPointerLock();
  titlePrelude?.destroy();
  let previewButton;
  const playOnTitleTrack = () => {
    game.rewindEntryMusic();
    titlePrelude?.play({ clock: () => {
      const second = game.entryPlaybackTime();
      if (second == null && ['error', 'blocked', 'offline', 'unavailable'].includes(game.entryMusicStatus().reason)) {
        titlePrelude?.useVisualClock();
      }
      return second;
    } });
  };
  const menu = ui.menu({
    title: GAME.title,
    subtitle: '放暑假了，去阿公家住几天。',
    items: [
      { label: '开始游戏', onSelect: startArrival },
      ...(GAME.titleItems ? GAME.titleItems(ctx) : []),
      { label: '播放片头', onSelect: () => {
        const s = game.entryMusicStatus();
        if (!s.settings.music || s.settings.musicVolume === 0) {
          titlePrelude?.play();
          feedback.textContent = "音乐关着，只看片头画面。";
          return;
        }
        const next = game.entryMusic(!s.enabled || ['error', 'blocked'].includes(s.reason));
        previewButton.textContent = next.enabled ? '关闭片头音乐' : '播放片头';
        applyActionIcon(previewButton);
        previewButton.setAttribute('aria-pressed', String(next.enabled));
        if (next.enabled) playOnTitleTrack();
        else titlePrelude?.useVisualClock();
        feedback.textContent = next.enabled ? '饭还热着' : '';
      } },
      { label: '重看回忆', onSelect: () => {
        if (game.entryMusicStatus().enabled) playOnTitleTrack();
        else titlePrelude?.play();
      } },
    ],
    hint: '',
  });
  menu.classList.add('arrival-title');
  const controls = menu.querySelectorAll('button');
  previewButton = controls[controls.length - 2];
  previewButton.setAttribute('aria-pressed', 'false');
  const actions = menu.querySelector('.kit-items');
  const themeControls = document.createElement('div');
  themeControls.className = 'arrival-title-tools';
  themeControls.append(previewButton, controls[controls.length - 1]);
  actions.append(themeControls);
  const art = document.createElement('div');
  art.className = 'arrival-illustration';
  art.setAttribute('aria-hidden', 'true');
  const copy = document.createElement('div');
  copy.className = 'arrival-title-copy';
  const feedback = document.createElement('p');
  feedback.className = 'arrival-title-feedback';
  feedback.setAttribute('role', 'status');
  const saved = game.titleSave();
  if (saved) {
    const resume = document.createElement('p');
    resume.className = 'arrival-title-resume';
    resume.textContent = saved;
    menu.insertBefore(resume, actions);
  }
  copy.append(...menu.childNodes, feedback);
  menu.append(art, copy);
  titlePrelude = bindArrivalPrelude(menu, { autoplay: !game.shouldSkipArrival() && !document.getElementById('status') });
  gameBoot.setTitleMusicEnded(() => {
    titlePrelude?.hold();
    previewButton.textContent = '播放片头';
    applyActionIcon(previewButton);
    previewButton.setAttribute('aria-pressed', 'false');
    feedback.textContent = '';
  });
  setMode('title');
  return menu;
}

function startArrival() {
  if (mode !== 'title' || entryPrelude) return;
  if (game.shouldSkipArrival()) { startGame(); return; }
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  if (motion.matches) {
    startGame();
    return;
  }
  titlePrelude?.destroy();
  titlePrelude = null;
  const menu = ui.menu({
    items: [{ label: '跳过片头', onSelect: startGame }],
    onBack: startGame,
    hint: '',
  });
  menu.classList.add('arrival-screen');
  menu.setAttribute('role', 'region');
  menu.setAttribute('aria-label', '碧山片头');
  const art = document.createElement('div');
  art.className = 'arrival-illustration';
  art.setAttribute('aria-hidden', 'true');
  menu.prepend(art);
  menu.querySelector('button').focus({ preventScroll: true });
  const sound = document.createElement('button');
  sound.type = 'button';
  sound.textContent = '播放片头音乐';
  sound.dataset.arrivalSound = '';
  applyActionIcon(sound, 'music');
  sound.hidden = true;
  menu.querySelector('.kit-items').prepend(sound);
  gameBoot.setTitleMusicEnded(startGame);
  entryPrelude = playArrivalOpening(menu, music, startGame);
}

function startGame() {
  gameBoot.setTitleMusicEnded(null);
  entryPrelude?.destroy();
  entryPrelude = null;
  titlePrelude?.destroy();
  titlePrelude = null;
  ui.hideMenu();
  ui.hud.show(true);
  input.setTouchVisible(true);
  audio.sfx('click');
  if (GAME.pointerLock) input.requestPointerLock();
  game.start();
  setMode('playing');
}

function pauseGame() {
  if (mode !== 'playing') return;
  game.closeReading();
  input.exitPointerLock();
  ui.menu({
    title: "暂停了",
    items: [
      { label: '继续', onSelect: resumeGame },
      { label: "关掉面板再继续", onSelect: startGame },
      { label: '返回标题', onSelect: showTitle },
    ],
    onBack: resumeGame,
  });
  setMode('paused');
}

function resumeGame() {
  ui.hideMenu();
  if (GAME.pointerLock) input.requestPointerLock();
  setMode('playing');
}

function showResult(result, summary) {
  if (mode !== 'playing') return;
  input.exitPointerLock();
  input.setTouchVisible(false);
  setMode(result);
  ui.menu({
    title: result === 'won' ? '胜利' : '失败',
    subtitle: summary,
    items: [{ label: '再来一局', onSelect: startGame }, { label: '返回标题', onSelect: showTitle }],
    onBack: showTitle,
    hint: 'Enter 再来一局 · Esc 返回标题',
  });
}

window.addEventListener('keydown', (event) => {
  if (event.repeat) return;
  const key = event.code || event.key;
  if (key === 'Escape' && mode === 'playing' && !event.defaultPrevented && !game?.reading?.()) pauseGame();
  else if (key === 'KeyR' && (mode === 'won' || mode === 'lost')) startGame();
});
// 切到后台时自动暂停
document.addEventListener('visibilitychange', () => {
  if (document.hidden) pauseGame();
});

let resized = false;
function resize() {
  resized = true;
  const w = window.innerWidth;
  const h = window.innerHeight;
  camera.aspect = w / h;
  camera.updateProjectionMatrix();
  renderQuality.resize(w, h);
  game?.resize?.(w, h);
}
window.addEventListener('resize', resize);

/** ?shot=<机位名>（game.js 的 GAME.shots）或 ?shot=x,y,z,tx,ty,tz */
function applyShot(name) {
  const preset = GAME.shots?.[name];
  const values = preset || String(name).split(',').map(Number);
  if (values.length === 6 && values.every(Number.isFinite)) {
    camera.position.set(values[0], values[1], values[2]);
    camera.lookAt(values[3], values[4], values[5]);
    return true;
  }
  return false;
}

await Variables.ready;
document.title = GAME.title;
game = createGame(ctx);
gameBoot.setMusicNotice(game.updateMusicNotice);
gameBoot.setAmbientNotice(game.updateAmbientNotice);
await game.load?.((progress, text) => ui.setLoading(progress, text), skinAssetsReady, gameBoot.snapshot, gameBoot.artReady);

if (showcase || params.shot) {
  // 截图自检：只摆一个模块（?show=）或看整个游戏场景（只带 ?shot=），套用指定机位，按 ?time= 推进固定步长后定格（见 SKILL.md「截图自检」）
  ui.setVisible(false);
  input.setTouchVisible(false);
  if (showcase) {
    const build = game.showcases?.[showcase];
    if (!build) console.error(`[showcase] 没有展示场景 ${showcase}，可用的：${Object.keys(game.showcases || {}).join('、')}`);
    else await build(ctx);
  } else {
    game.reset?.();
  }
  if (params.shot && !applyShot(params.shot)) console.error(`[showcase] 机位 ${params.shot} 不认识`);
  const steps = Math.round((Number(params.time) || 0) * 60);
  for (let i = 0; i < steps; i++) game.update(1 / 60, { showcase: true });
  game.render ? game.render() : renderer.render(scene, camera);
  ui.hideLoading();
  let frames = 0;
  renderer.setAnimationLoop(() => {
    game.render ? game.render() : renderer.render(scene, camera);
    if (++frames >= 3) {
      renderer.setAnimationLoop(null);
      setMode('showcase', { show: showcase, shot: params.shot || '', ready: true });
    }
  });
} else {
  gameBoot.ready({ start: startGame, title: showTitle, selectRole: game.selectTitleRole });
  let last = performance.now();
  let firstFrame = true;
  let motionPrepared = false;
  let frozen = '';
  renderer.setAnimationLoop((now) => {
    const raw = Math.min((now - last) / 1000, 0.1);
    last = now;
    if (gameBoot.openingActive || entryPrelude) {
      input.endFrame();
      return;
    }
    // 看地图、翻饭单、整理行囊和暂停时，背景保持在打开那一帧。
    const still = mode==='playing' ? (game.reading()?'reading':'') : mode;
    renderQuality.frame(now, !still && !document.hidden);
    if (still && still===frozen && !firstFrame && !resized) {
      input.endFrame();
      return;
    }
    frozen=still;
    resized=false;
    const dt = fx.update(raw);
    game.update(!still ? dt : 0, { mode, raw });
    audio.updateListener(camera);
    fx.applyCamera();
    if (firstFrame || mode !== 'title') {
      game.render ? game.render() : renderer.render(scene, camera);
    }
    fx.restoreCamera();
    input.endFrame();
    if (firstFrame) {
      firstFrame = false;
      ui.hideLoading();
      if (titlePrelude && !game.shouldSkipArrival()) titlePrelude.play();
      window.OnSoloGameVisit?.playable();
    }
    if (!motionPrepared && mode === 'playing') {
      motionPrepared = true;
      game.prepareMotion?.();
    }
  });
}
