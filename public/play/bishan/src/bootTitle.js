import { playArrivalOpening } from './arrivalOpening.js';
import { readSavedGame } from './save.js';
import { loadArtSlots } from './artSlots.js';
import { createSceneMusic } from './sceneMusic.js';
import { createSceneAmbient } from './sceneAmbient.js';
import { createSfx } from './sfx.js';
import { PlaytestBridge } from './onsolo.js';
import { selectPhaseTwoMusic, phaseTwoMusicKey, FIELD_ENTRY } from './phaseTwoScore.js';

const title = document.getElementById('boot-title');
const opening = document.getElementById('boot-arrival');
const start = title?.querySelector('[data-boot-start]');
const roles = [...(title?.querySelectorAll('[data-gender]') ?? [])];
const flags = new URLSearchParams(location.search);
const active = title && !flags.get('show') && !flags.get('shot') && !flags.has('wildlifePreview');
const snapshot = active ? readSavedGame() : undefined;
const artReady = loadArtSlots();
let musicNotice, ambientNotice, titleMusicEnded, intro, runtime, intent;
let selectedRole, saved, wantsToEnter = false;
const motion = matchMedia('(prefers-reduced-motion: reduce)');
const music = createSceneMusic({
  selectTrack: selectPhaseTwoMusic,
  sceneKey: phaseTwoMusicKey,
  entryTrack: FIELD_ENTRY,
  onEntryEnd: () => intro ? enterYard() : titleMusicEnded?.(),
  onChange: text => musicNotice?.(text),
});
const ambient = createSceneAmbient({ onChange: text => ambientNotice?.(text) });
const sfx = createSfx();

function enterYard() {
  if (wantsToEnter) return;
  wantsToEnter = true;
  const oldIntro = intro;
  intro = null;
  oldIntro?.destroy();
  opening?.remove();
  runtime?.start();
}

function startEarly() {
  if (intent || !active || start.disabled) return;
  intent = true;
  title.remove();
  if (saved || motion.matches) {
    enterYard();
    return;
  }
  opening.hidden = false;
  opening.querySelector('[data-arrival-skip]').focus({ preventScroll: true });
  intro = playArrivalOpening(opening, music, enterYard);
}

function keyboardStart(event) {
  if (!title.isConnected || document.getElementById('app').inert || event.target !== document.body) return;
  if (event.key === 'Enter' && !start.disabled) {
    event.preventDefault();
    startEarly();
  }
}

function updateRoles() {
  const gender = selectedRole ?? (saved?.gender === 'girl' ? 'girl' : 'boy');
  for (const button of roles) button.setAttribute('aria-pressed', String(gender === button.dataset.gender));
}

function failBoot(error) {
  console.error(error);
  document.removeEventListener('keydown', keyboardStart);
  const oldIntro = intro;
  intro = null;
  oldIntro?.destroy();
  title?.remove();
  opening?.remove();
  const status = document.getElementById('status');
  if (!status) return;
  status.querySelector('.loading-text').textContent = '游戏没载入。检查网络后再试一次。';
  status.querySelector('.loading-bar').hidden = true;
  const retry = document.createElement('button');
  retry.type = 'button';
  retry.textContent = '重新载入';
  retry.addEventListener('click', () => location.reload());
  status.querySelector('.arrival-loading-copy').append(retry);
}

export const gameBoot = {
  active: !!active,
  get openingActive() { return intro != null; },
  snapshot,
  artReady,
  music,
  ambient,
  sfx,
  setMusicNotice(handler) { musicNotice = handler; },
  setAmbientNotice(handler) { ambientNotice = handler; },
  setTitleMusicEnded(handler) { titleMusicEnded = handler; },
  ready(actions) {
    runtime = actions;
    document.removeEventListener('keydown', keyboardStart);
    if (selectedRole) runtime.selectRole(selectedRole);
    if (wantsToEnter) runtime.start();
    else if (!intent) {
      const focused = title?.contains(document.activeElement) ? document.activeElement : null;
      title?.remove();
      opening?.remove();
      const menu = runtime.title();
      if (focused) {
        const destination = focused.dataset.gender ? menu.querySelector(`[data-gender="${focused.dataset.gender}"]`) : menu.querySelector('.bgs-start');
        (destination ?? menu.querySelector('button'))?.focus({ preventScroll: true });
      }
    }
  },
};

if (active) {
  PlaytestBridge.report({ state: 'loading' });
  snapshot.then(result => {
    saved = result?.data;
    start.textContent = saved ? '继续游戏' : '开始游戏';
    start.disabled = false;
    updateRoles();
    music.configure(music.readPreferences(saved?.settings?.audio));
  });
  start.addEventListener('click', startEarly);
  opening.querySelector('[data-arrival-skip]').addEventListener('click', enterYard);
  opening.addEventListener('keydown', event => {
    if (event.key === 'Escape') { event.preventDefault(); enterYard(); }
  });
  document.addEventListener('keydown', keyboardStart);
  for (const button of roles) button.addEventListener('click', () => {
    if (button.getAttribute('aria-pressed') === 'false') music.startChooser();
    selectedRole = button.dataset.gender;
    updateRoles();
  });
} else {
  title?.remove();
  opening?.remove();
}

if (title) {
  // 先让轻量入口出现在屏幕上，再提交游戏引擎下载。
  const load = () => import('./main.js').catch(failBoot);
  if (document.hidden) load();
  else requestAnimationFrame(load);
}
