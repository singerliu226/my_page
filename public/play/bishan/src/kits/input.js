// 输入组件：键盘、鼠标（含锁定鼠标）、触屏摇杆和按钮、手柄，统一成「动作」。
//
//   import { createInput } from './kits/input.js';
//   const input = createInput(renderer.domElement, {
//     actions: { jump: ['Space'], fire: ['MouseLeft', 'KeyJ'], interact: ['KeyE'] },  // 按键用 KeyboardEvent.code
//     touchButtons: [{ action: 'jump', label: '跳' }, { action: 'fire', label: '射' }],  // 触屏设备上右下角的按钮
//     pointerLock: false,                                                              // 第一人称游戏设 true
//   });
//   每帧：const move = input.axis();          // {x, y}，WASD / 方向键 / 左摇杆 / 触屏摇杆，长度不超过 1（y 向上为正 = 前进）
//         if (input.pressed('jump')) ...       // 这一帧刚按下
//         if (input.down('fire')) ...          // 正按着
//         const { dx, dy } = input.look();      // 鼠标移动量（锁定鼠标或按住右键时）、右摇杆
//         input.endFrame();                    // 一帧最后调，清掉「刚按下」
//
// 试玩脚本按键时 code 是 KeyW、ArrowUp、Space、Enter 这种写法，和真键盘一样。
// 锁定鼠标、全屏只能在玩家的点击 / 按键里调（浏览器的规定）：requestPointerLock() 放在开始按钮的回调里。

const MOVE_KEYS = {
  up: ['KeyW', 'ArrowUp'],
  down: ['KeyS', 'ArrowDown'],
  left: ['KeyA', 'ArrowLeft'],
  right: ['KeyD', 'ArrowRight'],
};

export function createInput(element, options = {}) {
  const actions = { ...(options.actions || {}) };
  const held = new Set();
  const justPressed = new Set();
  let lookX = 0;
  let lookY = 0;
  let rightMouse = false;
  const touchMove = { x: 0, y: 0 };
  const touchActions = new Set();
  const touchJust = new Set();
  const isTouch = window.matchMedia?.('(pointer: coarse)').matches || navigator.maxTouchPoints > 0;

  const codeOf = (event) => event.code || (event.key && event.key.length === 1 ? `Key${event.key.toUpperCase()}` : event.key);

  const onKeyDown = (event) => {
    if (event.defaultPrevented || event.target?.closest?.('dialog[open],input,select,textarea,[contenteditable=true]')) return;
    if (event.code==='Space' && event.target?.closest?.('button,summary')) return;
    const code = codeOf(event);
    if (!held.has(code)) justPressed.add(code);
    held.add(code);
    // 方向键和空格不要滚动页面
    if (['Space', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(code)) event.preventDefault();
  };
  const onKeyUp = (event) => held.delete(codeOf(event));
  const onBlur = () => held.clear();
  const mouseCode = (button) => ['MouseLeft', 'MouseMiddle', 'MouseRight'][button] || `Mouse${button}`;
  const onMouseDown = (event) => {
    const code = mouseCode(event.button);
    if (!held.has(code)) justPressed.add(code);
    held.add(code);
    if (event.button === 2) rightMouse = true;
  };
  const onMouseUp = (event) => {
    held.delete(mouseCode(event.button));
    if (event.button === 2) rightMouse = false;
  };
  const onMouseMove = (event) => {
    if (document.pointerLockElement === element || rightMouse) {
      lookX += event.movementX || 0;
      lookY += event.movementY || 0;
    }
  };

  window.addEventListener('keydown', onKeyDown);
  window.addEventListener('keyup', onKeyUp);
  window.addEventListener('blur', onBlur);
  element.addEventListener('mousedown', onMouseDown);
  window.addEventListener('mouseup', onMouseUp);
  window.addEventListener('mousemove', onMouseMove);
  element.addEventListener('contextmenu', (event) => event.preventDefault());

  // ---- 触屏：左下摇杆、右下按钮，右半屏拖动转视角 ----
  let touchUi = null;
  let lookTouch = null;
  if (isTouch) {
    touchUi = document.createElement('div');
    touchUi.className = 'kit-touch';
    touchUi.innerHTML = '<div class="kit-stick"><i></i></div><div class="kit-buttons"></div>';
    document.body.appendChild(touchUi);
    const stick = touchUi.querySelector('.kit-stick');
    const knob = stick.querySelector('i');
    let stickId = null;
    const updateStick = (touch) => {
      const rect = stick.getBoundingClientRect();
      const cx = rect.left + rect.width / 2;
      const cy = rect.top + rect.height / 2;
      const radius = rect.width / 2;
      let x = (touch.clientX - cx) / radius;
      let y = (touch.clientY - cy) / radius;
      const len = Math.hypot(x, y);
      if (len > 1) {
        x /= len;
        y /= len;
      }
      touchMove.x = x;
      touchMove.y = -y;
      knob.style.transform = `translate(${x * radius * 0.6}px, ${y * radius * 0.6}px)`;
    };
    stick.addEventListener('touchstart', (event) => {
      stickId = event.changedTouches[0].identifier;
      updateStick(event.changedTouches[0]);
      event.preventDefault();
    }, { passive: false });
    window.addEventListener('touchmove', (event) => {
      for (const touch of event.changedTouches) {
        if (touch.identifier === stickId) updateStick(touch);
        if (lookTouch && touch.identifier === lookTouch.id) {
          lookX += (touch.clientX - lookTouch.x) * 2;
          lookY += (touch.clientY - lookTouch.y) * 2;
          lookTouch.x = touch.clientX;
          lookTouch.y = touch.clientY;
        }
      }
    }, { passive: true });
    const endTouch = (event) => {
      for (const touch of event.changedTouches) {
        if (touch.identifier === stickId) {
          stickId = null;
          touchMove.x = 0;
          touchMove.y = 0;
          knob.style.transform = '';
        }
        if (lookTouch && touch.identifier === lookTouch.id) lookTouch = null;
      }
    };
    window.addEventListener('touchend', endTouch);
    window.addEventListener('touchcancel', endTouch);
    element.addEventListener('touchstart', (event) => {
      const touch = event.changedTouches[0];
      if (touch.clientX > window.innerWidth / 2) lookTouch = { id: touch.identifier, x: touch.clientX, y: touch.clientY };
    }, { passive: true });
    const buttons = touchUi.querySelector('.kit-buttons');
    for (const def of options.touchButtons || []) {
      const button = document.createElement('button');
      button.type = 'button';
      button.textContent = def.label;
      button.addEventListener('touchstart', (event) => {
        touchActions.add(def.action);
        touchJust.add(def.action);
        event.preventDefault();
      }, { passive: false });
      button.addEventListener('touchend', () => touchActions.delete(def.action));
      buttons.appendChild(button);
    }
  }

  // ---- 手柄 ----
  const pad = () => {
    const pads = navigator.getGamepads ? navigator.getGamepads() : [];
    for (const p of pads) if (p && p.connected) return p;
    return null;
  };
  const deadzone = (v) => (Math.abs(v) < 0.15 ? 0 : v);

  const anyHeld = (codes, set) => codes.some((code) => set.has(code));

  return {
    isTouch,
    /** 正按着这个动作（或者直接给 code，如 'KeyW'） */
    down(action) {
      const codes = actions[action] || [action];
      return anyHeld(codes, held) || touchActions.has(action);
    },
    /** 这一帧刚按下 */
    pressed(action) {
      const codes = actions[action] || [action];
      return anyHeld(codes, justPressed) || touchJust.has(action);
    },
    /** 移动方向 {x, y}：x 向右、y 向前为正，长度不超过 1 */
    axis() {
      let x = (anyHeld(MOVE_KEYS.right, held) ? 1 : 0) - (anyHeld(MOVE_KEYS.left, held) ? 1 : 0);
      let y = (anyHeld(MOVE_KEYS.up, held) ? 1 : 0) - (anyHeld(MOVE_KEYS.down, held) ? 1 : 0);
      x += touchMove.x;
      y += touchMove.y;
      const p = pad();
      if (p) {
        x += deadzone(p.axes[0] || 0);
        y -= deadzone(p.axes[1] || 0);
      }
      const len = Math.hypot(x, y);
      return len > 1 ? { x: x / len, y: y / len } : { x, y };
    },
    /** 视角移动量（像素）：锁定鼠标或按住右键时的鼠标、触屏右半屏拖动、手柄右摇杆 */
    look() {
      const p = pad();
      const dx = lookX + (p ? deadzone(p.axes[2] || 0) * 12 : 0);
      const dy = lookY + (p ? deadzone(p.axes[3] || 0) * 12 : 0);
      return { dx, dy };
    },
    /** 锁定鼠标（第一人称）：只能在点击 / 按键的回调里调 */
    requestPointerLock() {
      try {
        const result = element.requestPointerLock?.();
        if (result && typeof result.catch === 'function') result.catch(() => {});
      } catch {
        // 浏览器不允许时照常能玩：按住右键转视角
      }
    },
    exitPointerLock() {
      if (document.pointerLockElement) document.exitPointerLock();
    },
    endFrame() {
      justPressed.clear();
      touchJust.clear();
      lookX = 0;
      lookY = 0;
    },
    setTouchVisible(visible) {
      if (touchUi) touchUi.style.display = visible ? '' : 'none';
    },
    dispose() {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
      window.removeEventListener('blur', onBlur);
      element.removeEventListener('mousedown', onMouseDown);
      window.removeEventListener('mouseup', onMouseUp);
      window.removeEventListener('mousemove', onMouseMove);
      touchUi?.remove();
    },
  };
}
