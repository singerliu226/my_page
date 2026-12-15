// 打击感组件：震屏、顿帧、全屏闪色（受击泛红、拾取闪白）、慢动作。
//
//   import { createFx } from './kits/fx.js';
//   const fx = createFx(camera, document.getElementById('app'));
//   fx.shake(0.4);                 // 强度 0~1，自动衰减
//   fx.hitstop(0.06);              // 顿帧：接下来 0.06 秒游戏逻辑暂停（画面照常渲染）
//   fx.flash('#ff3030', 0.35);     // 全屏闪色，透明度 0.35，自动淡出
//   fx.slowmo(0.3, 1.2);           // 1.2 秒慢动作，时间流速 0.3
//   每帧：const dt = fx.update(rawDt);  // 返回给游戏逻辑用的 dt（顿帧时是 0）；渲染前调 fx.applyCamera()，渲染后调 fx.restoreCamera()

export function createFx(camera, root = document.body) {
  let trauma = 0;
  let stopTime = 0;
  let slowTime = 0;
  let slowScale = 1;
  let seed = 1;
  const offset = { x: 0, y: 0, roll: 0 };
  const overlay = document.createElement('div');
  overlay.style.cssText = 'position:absolute;inset:0;pointer-events:none;opacity:0;transition:opacity .25s ease-out;z-index:4';
  root.appendChild(overlay);
  const noise = () => {
    seed = (seed * 16807) % 2147483647;
    return (seed / 2147483647) * 2 - 1;
  };
  return {
    shake(amount = 0.4) {
      trauma = Math.min(1, trauma + amount);
    },
    hitstop(seconds = 0.05) {
      stopTime = Math.max(stopTime, seconds);
    },
    slowmo(scale = 0.3, seconds = 1) {
      slowScale = scale;
      slowTime = seconds;
    },
    flash(color = '#ffffff', opacity = 0.4) {
      overlay.style.transition = 'none';
      overlay.style.background = color;
      overlay.style.opacity = String(opacity);
      requestAnimationFrame(() => {
        overlay.style.transition = 'opacity .35s ease-out';
        overlay.style.opacity = '0';
      });
    },
    /** 传入真实帧间隔，返回游戏逻辑用的 dt */
    update(dt) {
      trauma = Math.max(0, trauma - dt * 1.6);
      const shake = trauma * trauma;
      offset.x = noise() * 0.35 * shake;
      offset.y = noise() * 0.35 * shake;
      offset.roll = noise() * 0.05 * shake;
      if (stopTime > 0) {
        stopTime -= dt;
        return 0;
      }
      if (slowTime > 0) {
        slowTime -= dt;
        return dt * slowScale;
      }
      return dt;
    },
    /** 渲染前把震屏偏移加到相机上 */
    applyCamera() {
      camera.translateX(offset.x);
      camera.translateY(offset.y);
      camera.rotateZ(offset.roll);
    },
    /** 渲染后还原，不影响游戏自己的相机逻辑 */
    restoreCamera() {
      camera.rotateZ(-offset.roll);
      camera.translateY(-offset.y);
      camera.translateX(-offset.x);
    },
  };
}
