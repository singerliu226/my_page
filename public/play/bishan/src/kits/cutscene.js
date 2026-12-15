// 过场视频：网页 video 盖在画面上播，能跳过（Enter / Esc / 空格 / 点击）。放不了（文件没有、格式不支持、卡住）时
// 用首帧图缓慢推镜几秒代替；视频路径为空时直接推镜。播放期间游戏应暂停、背景音乐压低，返回的 Promise 结束后恢复。
//
//   import { playCutscene } from './kits/cutscene.js';
//   await playCutscene({ src: 'video/intro.mp4', fallbackImage: 'assets/image/title_art.png', root: document.getElementById('app') });
//   // 标题界面的静音循环背景：playCutscene({ src: 'video/title_bg.mp4', mode: 'behind', loop: true })，返回 {stop()}
//
// 视频文件由收尾脚本从资产清单拷到版本目录的 video/（不要放进 engine/）；浏览器要玩家先点过一次才允许有声播放，
// 所以开场视频放在「开始游戏」之后。

export function playCutscene({ src = '', fallbackImage = '', root = document.body, mode = 'overlay', loop = false, muted = false, fallbackSeconds = 5, skippable = true } = {}) {
  const box = document.createElement('div');
  box.style.cssText = `position:absolute;inset:0;background:#000;display:flex;align-items:center;justify-content:center;z-index:${mode === 'behind' ? 0 : 20};overflow:hidden`;
  if (mode === 'behind') box.style.pointerEvents = 'none';
  root.appendChild(box);

  if (mode === 'behind') {
    // 标题背景：静音循环，不挡操作
    const video = document.createElement('video');
    Object.assign(video, { src, muted: true, loop: true, playsInline: true, autoplay: true });
    video.style.cssText = 'width:100%;height:100%;object-fit:cover';
    box.appendChild(video);
    video.play().catch(() => {});
    return { stop: () => box.remove() };
  }

  return new Promise((resolve) => {
    let finished = false;
    let watchdog = 0;
    const finish = () => {
      if (finished) return;
      finished = true;
      clearTimeout(watchdog);
      window.removeEventListener('keydown', onKey, true);
      box.style.transition = 'opacity .3s';
      box.style.opacity = '0';
      setTimeout(() => box.remove(), 320);
      resolve();
    };
    const onKey = (event) => {
      const key = event.code || event.key;
      if (skippable && ['Enter', 'Escape', 'Space', 'NumpadEnter'].includes(key)) {
        event.preventDefault();
        event.stopPropagation();
        finish();
      }
    };
    window.addEventListener('keydown', onKey, true);
    if (skippable) box.addEventListener('click', finish);

    let fellBack = false;
    const fallback = () => {
      if (fellBack || finished) return;
      fellBack = true;
      clearTimeout(watchdog);
      box.replaceChildren();
      if (!fallbackImage) {
        finish();
        return;
      }
      const img = document.createElement('img');
      img.src = fallbackImage;
      img.style.cssText = `width:100%;height:100%;object-fit:cover;transform:scale(1);transition:transform ${fallbackSeconds}s ease-out`;
      box.appendChild(img);
      requestAnimationFrame(() => requestAnimationFrame(() => {
        img.style.transform = 'scale(1.12)';
      }));
      watchdog = setTimeout(finish, fallbackSeconds * 1000);
    };

    if (!src) {
      fallback();
      return;
    }
    const video = document.createElement('video');
    Object.assign(video, { src, loop, muted, playsInline: true, preload: 'auto' });
    video.style.cssText = 'width:100%;height:100%;object-fit:contain';
    box.appendChild(video);
    video.addEventListener('ended', finish);
    video.addEventListener('error', fallback);
    // 8 秒还没开始播（卡住、无头浏览器放不了）就换推镜
    watchdog = setTimeout(() => {
      if (video.currentTime === 0) fallback();
    }, 8000);
    video.play().catch(() => fallback());
  });
}
