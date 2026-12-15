import { applyActionIcon } from '../actionIcons.js';
// 界面组件（DOM 叠在画布上）：开始界面、菜单、暂停、结算、HUD、提示、加载页。所有菜单都能用键盘操作：
// 上下方向键选、Enter 确认、Esc 返回，第一个按钮默认选中，一路按 Enter 就用默认选择往下走（试玩检测靠这条路进游戏）。
//
//   import { createUi } from './kits/ui.js';
//   const ui = createUi(document.getElementById('app'), { accent: '#ffb347' });
//   ui.menu({ title: '游戏名', subtitle: '一句话卖点', items: [{ label: '开始游戏', onSelect: start }, { label: '操作说明', onSelect: help }] });
//   ui.hideMenu();
//   ui.hud.set({ score: '得分 3', time: '00:42' });   // 左上角一列；ui.hud.clear()
//   ui.toast('拿到钥匙了', 1500);
//   ui.hideLoading();                                  // 首帧画出来后调（加载页 #status 消失后试玩脚本才开始）
// 主题：createUi 的第二个参数，或者在 CSS 里改 --kit-accent、--kit-bg、--kit-text、--kit-font 这几个变量。

const STYLE = `
:root { --kit-accent: #4fd1c5; --kit-bg: rgba(10, 14, 20, 0.78); --kit-text: #f2f4f8; --kit-dim: rgba(242, 244, 248, 0.6);
  --kit-font: system-ui, -apple-system, 'PingFang SC', 'Microsoft YaHei', 'Noto Sans CJK SC', sans-serif; }
.kit-layer { position: absolute; inset: 0; pointer-events: none; font-family: var(--kit-font); color: var(--kit-text); }
.kit-menu { position: absolute; inset: 0; display: flex; flex-direction: column; align-items: center; justify-content: center;
  gap: 14px; background: var(--kit-bg); pointer-events: auto; padding: 16px; text-align: center; }
.kit-menu h1 { margin: 0; font-size: clamp(32px, 7vw, 72px); letter-spacing: 0.06em; text-shadow: 0 4px 24px rgba(0,0,0,0.5); }
.kit-menu p { margin: 0 0 8px; color: var(--kit-dim); font-size: clamp(14px, 2.2vw, 18px); max-width: 640px; line-height: 1.6; }
.kit-menu .kit-items { display: flex; flex-direction: column; gap: 10px; min-width: min(280px, 80vw); }
.kit-menu button { font: inherit; font-size: 18px; padding: 12px 22px; border-radius: 10px; border: 2px solid rgba(255,255,255,0.18);
  background: rgba(255,255,255,0.06); color: var(--kit-text); cursor: pointer; transition: transform .12s, background .12s, border-color .12s; }
.kit-menu button.kit-focus, .kit-menu button:hover { border-color: var(--kit-accent); background: rgba(255,255,255,0.14); transform: scale(1.04); }
.kit-menu .kit-hint { margin-top: 6px; font-size: 13px; color: var(--kit-dim); }
.kit-hud { position: absolute; top: max(12px, env(safe-area-inset-top)); left: max(16px, env(safe-area-inset-left));
  display: flex; flex-direction: column; gap: 4px; font-size: 18px; font-weight: 600; text-shadow: 0 2px 6px rgba(0,0,0,0.6); }
.kit-toast { position: absolute; left: 50%; top: 18%; transform: translateX(-50%); padding: 10px 18px; border-radius: 999px;
  background: var(--kit-bg); font-size: 18px; transition: opacity .25s; }
.kit-touch { position: fixed; inset: 0; pointer-events: none; z-index: 5; }
.kit-stick { position: absolute; left: max(24px, env(safe-area-inset-left)); bottom: max(24px, env(safe-area-inset-bottom));
  width: 120px; height: 120px; border-radius: 50%; background: rgba(255,255,255,0.12); border: 2px solid rgba(255,255,255,0.25); pointer-events: auto; }
.kit-stick i { position: absolute; left: 35px; top: 35px; width: 50px; height: 50px; border-radius: 50%; background: rgba(255,255,255,0.45); }
.kit-buttons { position: absolute; right: max(24px, env(safe-area-inset-right)); bottom: max(24px, env(safe-area-inset-bottom));
  display: flex; gap: 14px; pointer-events: auto; }
.kit-buttons button { width: 72px; height: 72px; border-radius: 50%; border: 2px solid rgba(255,255,255,0.3);
  background: rgba(255,255,255,0.15); color: #fff; font-size: 18px; }
`;

export function createUi(root, theme = {}) {
  if (!document.getElementById('kit-ui-style')) {
    const style = document.createElement('style');
    style.id = 'kit-ui-style';
    style.textContent = STYLE;
    document.head.appendChild(style);
  }
  const vars = { accent: '--kit-accent', bg: '--kit-bg', text: '--kit-text', font: '--kit-font' };
  for (const [key, cssVar] of Object.entries(vars)) if (theme[key]) document.documentElement.style.setProperty(cssVar, theme[key]);

  const layer = document.createElement('div');
  layer.className = 'kit-layer';
  root.appendChild(layer);
  const hudEl = document.createElement('div');
  hudEl.className = 'kit-hud';
  layer.appendChild(hudEl);

  let menuEl = null;
  let menuKeys = null;
  const hideMenu = () => {
    if (menuKeys) window.removeEventListener('keydown', menuKeys, true);
    menuKeys = null;
    menuEl?.remove();
    menuEl = null;
  };

  /** 显示一个菜单（开始界面、暂停、结算、选关都用它）。items: [{label, onSelect}]；onBack：按 Esc 时调 */
  const menu = ({ title = '', subtitle = '', items = [], onBack = null, hint = '方向键选择 · Enter 确认' }) => {
    hideMenu();
    menuEl = document.createElement('div');
    menuEl.className = 'kit-menu';
    if (title) {
      const h = document.createElement('h1');
      h.textContent = title;
      menuEl.appendChild(h);
    }
    if (subtitle) {
      const p = document.createElement('p');
      p.textContent = subtitle;
      menuEl.appendChild(p);
    }
    const list = document.createElement('div');
    list.className = 'kit-items';
    menuEl.appendChild(list);
    const buttons = items.map((item, i) => {
      const button = document.createElement('button');
      button.type = 'button';
      button.textContent = item.label;
      applyActionIcon(button);
      button.addEventListener('click', () => select(i));
      button.addEventListener('mouseenter', () => focus(i));
      button.addEventListener('focus', () => focus(i));
      list.appendChild(button);
      return button;
    });
    if (hint && items.length) {
      const tip = document.createElement('div');
      tip.className = 'kit-hint';
      tip.textContent = hint;
      menuEl.appendChild(tip);
    }
    layer.appendChild(menuEl);
    let index = 0;
    const focus = (i) => {
      let next = (i + buttons.length) % buttons.length;
      const step = i < index ? -1 : 1;
      for (let n = 0; n < buttons.length && (buttons[next].hidden || buttons[next].disabled); n++) next = (next + step + buttons.length) % buttons.length;
      index = next;
      buttons.forEach((b, j) => b.classList.toggle('kit-focus', j === index));
    };
    const select = (i) => {
      const item = items[i];
      if (item && !buttons[i]?.disabled && typeof item.onSelect === 'function') item.onSelect();
    };
    if (buttons.length) focus(0);
    // 捕获阶段处理，菜单开着时这些键不传给游戏
    menuKeys = (event) => {
      if (event.target.closest?.('.bgs-role-picker')) return;
      if (event.repeat) return;
      const key = event.code || event.key;
      if (key === 'ArrowDown' || key === 'KeyS') focus(index + 1);
      else if (key === 'ArrowUp' || key === 'KeyW') focus(index - 1);
      else if (key === 'Enter' || key === 'NumpadEnter' || key === 'Space') {
        if (menuEl.contains(event.target) && event.target.matches('button') && !buttons.includes(event.target)) return;
        // 和点击走同一条确认流程，尤其是标题页的重新开始。
        if (!buttons[index]?.hidden) buttons[index]?.click();
      }
      else if (key === 'Escape' && onBack) onBack();
      else return;
      event.preventDefault();
      event.stopPropagation();
    };
    window.addEventListener('keydown', menuKeys, true);
    return menuEl;
  };

  const hud = {
    fields: {},
    set(values) {
      Object.assign(this.fields, values);
      hudEl.replaceChildren(...Object.values(this.fields).filter((v) => v !== null && v !== undefined && v !== '').map((text) => {
        const line = document.createElement('div');
        line.textContent = String(text);
        return line;
      }));
    },
    clear() {
      this.fields = {};
      hudEl.replaceChildren();
    },
    show(visible) {
      hudEl.style.display = visible ? '' : 'none';
    },
  };

  let toastTimer = 0;
  const toast = (text, ms = 1600) => {
    let el = layer.querySelector('.kit-toast');
    if (!el) {
      el = document.createElement('div');
      el.className = 'kit-toast';
      layer.appendChild(el);
    }
    el.textContent = text;
    el.style.opacity = '1';
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      el.style.opacity = '0';
    }, ms);
  };

  return {
    layer,
    menu,
    hideMenu,
    hud,
    toast,
    /** 隐藏 index.html 里的加载页（#status，试玩脚本等它消失才算加载好） */
    hideLoading() {
      const loading = document.getElementById('status');
      if (!loading) return;
      if (document.querySelector('.kit-menu.arrival-title')) loading.hidden=true;
      loading.classList.add('done');
      loading.dispatchEvent(new Event('arrival:ready'));
      setTimeout(() => loading.remove(), loading.classList.contains('arrival-loading') ? 300 : 600);
    },
    setLoading(progress, text) {
      const bar = document.querySelector('#status .loading-bar i');
      if (bar) bar.style.width = `${Math.round(Math.max(0, Math.min(1, progress)) * 100)}%`;
      const label = document.querySelector('#status .loading-text');
      if (label && text) label.textContent = ({ '读取资产槽': "正在加载游戏…",
        '读取存档': "正在读存档…", '完成': "可以进村了。" })[text] || text;
    },
    /** 截图自检时整层藏起来 */
    setVisible(visible) {
      layer.style.display = visible ? '' : 'none';
    },
  };
}
