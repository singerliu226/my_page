// 即梦纯文字生成。画面单独播放，声音沿用片头主题曲。
export const APPROVED_NIGHT_CLIP = Object.freeze({
  url: new URL('../assets/arrival/night-seedance-framed.mp4', import.meta.url).href,
  poster: new URL('../assets/arrival/night-seedance-framed-poster.webp', import.meta.url).href,
});

export const ARRIVAL_CLIPS = Object.freeze({
  'yard-night': APPROVED_NIGHT_CLIP,
  'memory-supper': Object.freeze({
    url: new URL('../assets/arrival/supper-home-seedance.mp4', import.meta.url).href,
    poster: new URL('../assets/arrival/supper-home-seedance-poster.webp', import.meta.url).href,
  }),
  'memory-porch': Object.freeze({
    url: new URL('../assets/arrival/porch-seedance.mp4', import.meta.url).href,
    poster: new URL('../assets/arrival/porch-seedance-poster.webp', import.meta.url).href,
  }),
});
