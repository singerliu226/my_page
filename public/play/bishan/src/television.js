import { TV_PROGRAMS, TV_CLASSICS } from './televisionPrograms.js';
import { applyActionIcon } from './actionIcons.js';
export const TV_ID = 'rural-hall-tv';
export const TV_SEAT = Object.freeze({ x: 1.625, z: 3.125 });

export function mountTelevision(root, { onClose }) {
  const make = (tag, cls, text) => {
    const node = document.createElement(tag);
    if (cls) node.className = cls;
    if (text) node.textContent = text;
    return node;
  };
  const deck = make('section', 'bs-tv-deck');
  deck.setAttribute('role', 'region');
  deck.setAttribute('aria-label', '老电视');
  deck.hidden = true;
  const screen = make('div', 'bs-tv-picture');
  const video = make('video');
  video.playsInline = true;
  video.muted = true;
  video.preload = 'none';
  video.volume = .30;
  screen.append(video);
  const side = make('div', 'bs-tv-tuner');
  const channel = make('p', 'bs-tv-channel');
  const title = make('h2', 'bs-tv-title');
  const detail = make('p', 'bs-tv-detail');
  const status = make('p', 'bs-tv-status');
  status.setAttribute('aria-live', 'polite');
  const controls = make('div', 'bs-tv-controls');
  const label = (node, text, icon) => {
    node.textContent = text;
    applyActionIcon(node, icon);
  };
  const button = (text, icon, fn) => {
    const node = make('button', 'bs-btn');
    label(node, text, icon);
    node.type = 'button'; node.addEventListener('click', fn); controls.append(node); return node;
  };
  const next = button('换台', 'televisionTune', () => tune((index + 1) % TV_PROGRAMS.length));
  next.disabled = TV_PROGRAMS.length < 2;
  const sound = button('开声音', 'sound', () => { video.muted = !video.muted; renderSound(); });
  const pause = button("暂停", 'pause', () => {
    if (video.error) tune(index);
    else if (video.paused) play();
    else { video.pause(); status.textContent = '已暂停'; }
  });
  const closeButton = button('关电视', 'close', () => onClose(true));
  closeButton.classList.add('bs-tv-off');
  const source = make('a', 'bs-tv-source', '片源');
  source.target = '_blank'; source.rel = 'noopener noreferrer';
  const license = make('a', 'bs-tv-license', '使用说明');
  license.target = '_blank'; license.rel = 'noopener noreferrer'; license.hidden = true;
  const credits = make('div', 'bs-tv-credits');
  credits.append(source, license);
  const classics = make('details', 'bs-tv-classics');
  const summary = make('summary', '', '当年节目');
  applyActionIcon(summary, 'panel');
  const guide = make('div', 'bs-tv-guide');
  guide.append(make('strong', '', '当年节目'), make('p', '', '去央视看原片。'));
  classics.append(summary, guide);
  for (const data of TV_CLASSICS) {
    const link = make('a', '', data.title);
    link.href = data.url; link.target = '_blank'; link.rel = 'noopener noreferrer'; guide.append(link);
  }
  classics.hidden = !TV_CLASSICS?.length;
  side.append(channel, title, detail, status, controls, credits, classics);
  deck.append(screen, side);
  root.append(deck);

  let index = 0, attempt = 0, failure = false;
  function renderSound() {
    const silent = TV_PROGRAMS[index]?.hasSound === false;
    sound.disabled = !TV_PROGRAMS.length || silent;
    label(sound, silent ? '无声片' : video.muted ? '开声音' : '静音', silent || video.muted ? 'mute' : 'sound');
    sound.setAttribute('aria-pressed', String(!silent && !video.muted));
  }
  async function play() {
    const key = ++attempt;
    if (video.ended) video.currentTime = 0;
    try { await video.play(); }
    catch { if (key === attempt && !deck.hidden && !failure) { status.textContent = "节目还没播起来，点「续播」试试。"; label(pause, '续播', 'play'); } }
  }
  function tune(i) {
    index = i;
    const data = TV_PROGRAMS[i];
    failure = false;
    channel.textContent = `${String(i + 1).padStart(2, '0')} 台 · ${data.station}`;
    title.textContent = data.title;
    detail.textContent = data.detail;
    source.hidden = !data.source;
    if (data.source) source.href = data.source;
    else source.removeAttribute('href');
    source.textContent = data.credit || '片源';
    license.hidden = !data.license;
    if (data.license) license.href = data.license;
    else license.removeAttribute('href');
    license.textContent = data.licenseLabel || '使用说明';
    credits.hidden = source.hidden && license.hidden;
    renderSound();
    video.setAttribute('aria-label', data.title);
    status.textContent = '正在调台…';
    video.src = data.file;
    play();
  }
  video.addEventListener('playing', () => {
    if (deck.hidden) return;
    status.textContent = '正在播放'; label(pause, "暂停", 'pause');
  });
  video.addEventListener('pause', () => { if (!deck.hidden && !failure && !video.ended) label(pause, '续播', 'play'); });
  video.addEventListener('ended', () => { if (!deck.hidden) { status.textContent = '这段播完了。'; label(pause, '重看', 'refresh'); } });
  video.addEventListener('error', () => {
    if (deck.hidden || !video.hasAttribute('src')) return;
    failure = true; label(pause, '重试', 'refresh'); status.textContent = "这台收不到。可以重试，也可以换台。";
  });
  deck.addEventListener('keydown', event => {
    if (event.key === 'Escape') { event.stopPropagation(); event.preventDefault(); onClose(true); }
  });
  const cut = () => { if (!deck.hidden) onClose(false); };
  document.addEventListener('visibilitychange', () => { if (document.hidden) cut(); });
  window.addEventListener('pagehide', cut);
  return {
    open() {
      if (!deck.hidden) return;
      video.muted = true; renderSound(); deck.hidden = false;
      if (TV_PROGRAMS.length) {
        tune(index);
        (next.disabled ? pause : next).focus({ preventScroll: true });
      } else {
        title.textContent = '还没有节目';
        status.textContent = '晚点再来看。';
        credits.hidden = pause.disabled = true;
        closeButton.focus({ preventScroll: true });
      }
    },
    close() {
      if (deck.hidden) return;
      deck.hidden = true; attempt++;
      classics.open = false;
      video.pause(); video.removeAttribute('src'); video.load();
    },
    get active() { return !deck.hidden; },
    describe: () => ({ open: !deck.hidden, channel: index + 1, playing: !deck.hidden && !video.paused && !video.ended,
      muted: video.muted, elapsed: video.currentTime, status: deck.hidden ? 'off' : status.textContent,
      source: deck.hidden ? null : TV_PROGRAMS[index]?.source ?? null }),
  };
}
