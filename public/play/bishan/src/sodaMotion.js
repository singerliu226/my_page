import { applyActionIcon } from './actionIcons.js';
// 游戏结算购买和饮用，此处只播放柜窗画面。
const TYPE = 'bishan:soda-motion';
const DRINK_CLIP = new URL('../assets/soda/boy-drink.mp4', import.meta.url);
const LOAD_LIMIT = 1050;
const PLAY_LIMIT = 6500;
const PREPARE_LIMIT = 25000;
const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');

export function createSodaMotion({ onClose, onCap }) {
  let take = null;
  let serial = 0;
  let dialog, status, skip, screen;
  const supported = () => !reduced.matches && !document.hidden &&
    typeof HTMLDialogElement !== 'undefined' && typeof HTMLDialogElement.prototype.showModal === 'function';

  function ensureDialog() {
    if (dialog) return;
    dialog = document.createElement('dialog');
    dialog.className = 'bs-soda-motion';
    dialog.setAttribute('aria-label', '许婶递汽水');
    screen = document.createElement('div');
    screen.className = 'bs-soda-scene';
    status = document.createElement('p');
    status.className = 'bs-soda-status';
    status.setAttribute('role', 'status');
    skip = document.createElement('button');
    skip.type = 'button';
    skip.className = 'bs-soda-skip';
    skip.textContent = '跳过';
    applyActionIcon(skip);
    skip.addEventListener('click', () => finish('skip'));
    dialog.append(screen, status, skip);
    document.body.append(dialog);
    dialog.addEventListener('cancel', event => { event.preventDefault(); finish('skip'); });
    window.addEventListener('message', receive);
    window.addEventListener('keydown', event => {
      if (!take?.active) return;
      if (event.key === 'Escape' || event.code === 'Escape') {
        event.preventDefault();
        event.stopImmediatePropagation();
        finish('skip');
      } else if (event.key === 'Tab' || (event.target === skip && ['Enter', ' '].includes(event.key) && !event.repeat)) {
        event.stopImmediatePropagation();
      } else {
        event.preventDefault();
        event.stopImmediatePropagation();
      }
    }, true);
    document.addEventListener('visibilitychange', () => { if (document.hidden) finish('hidden'); });
    window.addEventListener('pagehide', () => finish('hidden'));
    reduced.addEventListener?.('change', () => { if (reduced.matches) finish('reduced'); });
  }

  function finish(reason) {
    const current = take;
    if (!current) return;
    take = null;
    clearTimeout(current.timer);
    if (dialog.open) dialog.close();
    if (current.video) {
      current.video.pause();
      current.video.removeAttribute('src');
      current.video.load();
    }
    current.element.remove();
    if (current.active) (current.onClose || onClose)?.(reason);
  }

  function send(current) {
    if (current.playing) return;
    current.playing = true;
    clearTimeout(current.timer);
    dialog.dataset.phase = 'playing';
    status.textContent = '';
    current.frame.contentWindow?.postMessage({ type: TYPE, event: 'play', take: current.id }, location.origin);
    current.timer = setTimeout(() => finish('timeout'), PLAY_LIMIT);
  }

  function receive(event) {
    const current = take;
    const message = event.data;
    if (!current?.frame || event.source !== current.frame.contentWindow || event.origin !== location.origin ||
        message?.type !== TYPE || message.take !== current.id) return;
    if (message.event === 'ready') {
      current.ready = true;
      if (current.active) send(current);
    } else if (message.event === 'error') finish('unavailable');
    else if (message.event === 'done' && current.playing) finish('done');
    else if (message.event === 'cap' && current.playing && !current.cap) {
      current.cap = true;
      onCap?.();
    }
  }

  function prepare(actor) {
    if (!supported()) return false;
    if (take) return take.actor === actor;
    ensureDialog();
    const id = window.crypto?.randomUUID?.() || String(++serial);
    const url = new URL('../preview/soda-motion/', import.meta.url);
    url.search = new URLSearchParams({ embed: '1', take: id, actor }).toString();
    const frame = document.createElement('iframe');
    frame.title = "许婶开好汽水递过来";
    frame.tabIndex = -1;
    frame.setAttribute('aria-hidden', 'true');
    frame.dataset.sodaMotion = '';
    frame.addEventListener('error', () => { if (take?.frame === frame) finish('unavailable'); });
    const current = { actor, id, frame, element: frame, ready: false, active: false, playing: false, cap: false };
    take = current;
    current.timer = setTimeout(() => finish('expired'), PREPARE_LIMIT);
    frame.src = url.href;
    screen.append(frame);
    return true;
  }

  function play(actor) {
    if (!prepare(actor) || take.active) return false;
    const current = take;
    if (!open(current, 'buy', '许婶递汽水', "许婶说：“等我拿一瓶。”")) return false;
    if (current.ready) send(current);
    else current.timer = setTimeout(() => finish('unavailable'), LOAD_LIMIT);
    return true;
  }

  function open(current, kind, label, loadingText) {
    current.active = true;
    clearTimeout(current.timer);
    dialog.dataset.kind = kind;
    dialog.dataset.phase = 'loading';
    dialog.setAttribute('aria-label', label);
    status.textContent = loadingText;
    try { dialog.showModal(); }
    catch { current.active = false; finish('unavailable'); return false; }
    skip.focus({ preventScroll: true });
    return true;
  }

  function playDrink(onDrinkClose) {
    if (!supported() || take?.active) return false;
    finish('cancel');
    ensureDialog();
    const video = document.createElement('video');
    video.muted = true;
    video.playsInline = true;
    const current = { element: video, video, active: false, onClose: onDrinkClose };
    take = current;
    screen.append(video);
    if (!open(current, 'drink', '喝橘子汽水', "橘子汽水开好了。")) return false;

    const end = reason => { if (take === current) finish(reason); };
    video.addEventListener('playing', () => {
      if (take !== current) return;
      dialog.dataset.phase = 'playing';
      status.textContent = '';
      clearTimeout(current.timer);
      current.timer = setTimeout(() => end('timeout'), PLAY_LIMIT + 1500);
    }, { once: true });
    video.addEventListener('error', () => end('unavailable'), { once: true });
    video.addEventListener('ended', () => end('done'), { once: true });
    current.timer = setTimeout(() => end('unavailable'), LOAD_LIMIT + 950);
    video.src = DRINK_CLIP.href;
    video.play().catch(() => end('unavailable'));
    return true;
  }

  return {
    prepare,
    play,
    playDrink,
    cancelPreparation() { if (!take?.active) finish('cancel'); },
    stop(reason = 'hidden') { finish(reason); },
    get available() { return supported(); },
    get active() { return !!take?.active; },
  };
}
