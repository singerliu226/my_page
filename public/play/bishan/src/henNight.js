// 夜间显示状态只在本页维护；旧存档仍只保存母鸡实际位置。
export const HEN_ROOST = Object.freeze({ x: 8.225, z: -3.575 });
export const HEN_NIGHT_PACES = Object.freeze([
  Object.freeze({ x: 7.975, z: -3.575 }),
  Object.freeze({ x: 8.225, z: -4.075 }),
]);
export function newHenNight() {
  return { night: false, phase: 'day', wasOutside: null, wakeCount: 0,
    wait: 0, paceIndex: 0, movedBefore: 0, lastPlayer: null, reason: 'day' };
}
export function observeHenNight(state, { night, outside, player, near, feed, approached=false, dt }) {
  const emerged = state.wasOutside === false && outside;
  const travel = state.lastPlayer ? Math.hypot(player.x-state.lastPlayer.x,player.z-state.lastPlayer.z) : 0;
  state.wasOutside = outside;
  state.lastPlayer = { x: player.x, z: player.z };
  if (!night) {
    if (state.night) { state.phase='day'; state.reason='morning'; }
    state.night=false; state.movedBefore=0; return false;
  }
  if (!state.night) {
    state.night=true;state.phase='returning';state.reason='night';state.paceIndex=0;state.wait=0;
  }
  state.wait=Math.max(0,state.wait-dt);
  state.movedBefore = outside && near ? state.movedBefore+travel : 0;
  if (state.phase==='sleeping' && (emerged || state.movedBefore>.25 || feed || approached)) {
    state.phase='waking';state.reason=feed?'fed':emerged?'player-emerged':approached?'player-approached':'nearby-steps';
    state.wakeCount++;state.wait=.75;state.paceIndex=0;state.movedBefore=0;
  }
  return true;
}
