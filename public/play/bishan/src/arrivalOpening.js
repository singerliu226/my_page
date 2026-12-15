import { bindArrivalPrelude } from './arrivalPrelude.js';

export function playArrivalOpening(root, music, onFinish) {
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  const sound = root.querySelector('[data-arrival-sound]');
  let waitingForMusic = false;
  const prelude = bindArrivalPrelude(root, {
    autoplay: false,
    fit: 'contain',
    nativeVideo: true,
    onEnd: () => { if (!waitingForMusic) onFinish(); },
  });
  function motionChanged({ matches }) {
    if (matches) onFinish();
  }
  motion.addEventListener('change', motionChanged);

  function startMusic() {
    waitingForMusic = true;
    if (document.activeElement === sound) root.querySelector('button:not([hidden]):last-child')?.focus({ preventScroll: true });
    sound.hidden = true;
    music.setEntryMusic(true);
    music.rewindEntry();
    let lastAdvanceAt = performance.now();
    let lastPosition = 0;
    let lastFrameAt = lastAdvanceAt;
    prelude.play({ clock: () => {
      const second = music.entryPosition();
      const now = performance.now();
      const { reason } = music.entryStatus();
      if (second > lastPosition || reason === 'hidden' || now - lastFrameAt > 1000) {
        if (second > lastPosition) lastPosition = second;
        lastAdvanceAt = now;
      }
      lastFrameAt = now;
      if (['error', 'blocked', 'offline', 'unavailable'].includes(reason) || now - lastAdvanceAt > 6000) {
        waitingForMusic = false;
        music.setEntryMusic(false);
        prelude.useVisualClock();
        sound.hidden = false;
      }
      return second;
    } });
  }
  const { settings } = music.entryStatus();
  sound.addEventListener('click', startMusic);
  if (settings.music && settings.musicVolume > 0) startMusic();
  else prelude.play();
  return {
    destroy() {
      motion.removeEventListener('change', motionChanged);
      sound.removeEventListener('click', startMusic);
      prelude.destroy();
      if (music.entryStatus().enabled) music.setEntryMusic(false);
    },
  };
}
