// 可选程序母鸡的显示反馈；不维护库存、喂养计数或存档。
export const HEN_FEED_DISPLAY_SECONDS = 2.5;
export const FEED_GRAIN_OFFSETS = Object.freeze([[.215,-.025],[.245,.018],[.232,-.009],[.205,.035],[.265,-.035]]);
const starts=[.32,.98,1.64];
const clamp=v=>Math.max(0,Math.min(1,v));
const ease=v=>{const t=clamp(v);return t*t*(3-2*t);};
export function henPeckPose(elapsed) {
  if(!Number.isFinite(elapsed)||elapsed<0||elapsed>=HEN_FEED_DISPLAY_SECONDS)
    return {active:false,bend:0,index:0,contacts:0,touching:false};
  const contacts=starts.filter(t=>elapsed>=t+.30).length;
  let index=0;
  while(index+1<starts.length && elapsed>=starts[index+1]) index++;
  const local=elapsed-starts[index];
  const bend=local<0?0:local<.26?ease(local/.26):local<.34?1:1-ease((local-.34)/.28);
  return {active:true,bend,index,contacts,touching:local>=.26&&local<.34};
}
