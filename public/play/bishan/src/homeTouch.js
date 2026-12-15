// 点名字和点物件都走原来的操作；房间按钮只帮玩家找到一条路。
const places = [
  ['hall', '堂屋'], ['kitchen', '厨房'], ['bedroom', '卧房'], ['storage', '工作角'], ['yard', '院子'],
];
const captions = [['stove', '灶台'], ['fridge', '冰箱'], ['table', '饭桌'], ['lamp', '灯'], ['bed', '床'], ['workbench', '修理台']];

export function mountHomeTouch(root, { onObject, onRoom, extraCaptions = [] }) {
  const style = document.createElement('style');
  style.textContent = `
    .bs-home-tags{position:absolute;inset:0;pointer-events:none}
    .bs-home-tags .bs-home-tag{position:absolute;min-width:46px;min-height:44px;padding:3px 10px;transform:translate(-50%,-50%);pointer-events:auto;border:1px solid #806747;border-radius:6px;background:#f4e8cc;color:#3f3325;font:650 13px/1.2 system-ui,sans-serif;white-space:nowrap;touch-action:manipulation}
    .bs-home-tags .bs-home-tag[data-night]{background:#4e3928;color:#fff3d8;border-color:#d7ac6d}
    .bs-home-tags .bs-home-tag:hover,.bs-home-tags .bs-home-tag:focus-visible{outline:2px solid #8c562f;outline-offset:2px}
    .bs-home-tags .bs-home-tag[data-night]:focus-visible{outline-color:#f3cc87}
    .bs-home-room-picker{position:absolute;z-index:5;right:max(10px,env(safe-area-inset-right));bottom:calc(var(--bs-actions-height,44px) + max(18px,env(safe-area-inset-bottom)));box-sizing:border-box;width:min(268px,calc(100vw - 24px));background:#f3e7cd;color:#3e3023;border:1px solid #806747;border-radius:8px;padding:9px 10px;pointer-events:auto;box-shadow:0 6px 18px #31201836}
    .bs-home-room-heading{display:flex;align-items:center;justify-content:space-between;gap:10px;margin-bottom:7px}
    .bs-home-room-heading strong{font:700 17px/1.3 'Songti SC',serif}
    .bs-home-room-buttons{display:grid;grid-template-columns:1fr 1fr;gap:6px}
    .bs-home-room-picker .bs-btn{min-height:44px}
    @media (max-height:460px){body:has(#bs-interaction[data-home-panel]:not([style*="display: none"])) > .kit-touch .kit-stick{visibility:hidden;pointer-events:none}}
    .bs-home-room-buttons .bs-btn[aria-current=location]{background:#e5d4ae;font-weight:700}
  `;
  document.head.append(style);
  const tags = document.createElement('div');
  tags.className = 'bs-home-tags';
  root.prepend(tags);
  function makeButton(text, cls, action) {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = cls;
    b.textContent = text;
    b.addEventListener('pointerdown', e => e.stopPropagation());
    b.addEventListener('click', e => { e.stopPropagation(); action(e); });
    return b;
  }
  const labels = new Map([...captions,...extraCaptions].map(([id, text]) => {
    const b = makeButton(text, 'bs-home-tag', () => onObject(id));
    b.hidden = true;
    b.dataset.homeObject = id;
    b.setAttribute('aria-controls','bs-interaction');
    tags.append(b);
    return [id, b];
  }));
  const picker = document.createElement('section');
  picker.className = 'bs-home-room-picker';
  picker.id = 'bs-home-room-picker';
  picker.setAttribute('aria-labelledby', 'bs-home-room-heading');
  picker.hidden = true;
  const header = document.createElement('div');
  header.className = 'bs-home-room-heading';
  const heading = document.createElement('strong');
  heading.id = 'bs-home-room-heading';
  heading.textContent = "去哪儿？";
  header.append(heading, makeButton('关闭', 'bs-btn', () => close(true)));
  const choices = document.createElement('div');
  choices.className = 'bs-home-room-buttons';
  const buttons = places.map(([id, text]) => {
    const b = makeButton(id === 'yard' ? '回院子' : `去${text}`, 'bs-btn', () => { close(); onRoom(id, text); });
    b.dataset.homeRoom = id;
    choices.append(b);
    return b;
  });
  picker.append(header, choices);
  root.append(picker);

  let opener;
  function close(restore = false) {
    if (picker.hidden) return;
    picker.hidden = true;
    opener?.setAttribute('aria-expanded', 'false');
    if (restore && opener?.isConnected) opener.focus({ preventScroll:true });
  }
  function open(trigger, place) {
    if (!picker.hidden) return close(true);
    opener = trigger;
    opener.setAttribute('aria-expanded','true');
    picker.hidden = false;
    for (const b of buttons) {
      if (b.dataset.homeRoom === place) b.setAttribute('aria-current','location');
      else b.removeAttribute('aria-current');
    }
    (buttons.find(b => b.dataset.homeRoom !== place) || buttons[0]).focus({preventScroll:true});
  }
  document.addEventListener('pointerdown', e => {
    if (!picker.hidden && !picker.contains(e.target) && !opener?.contains(e.target)) close();
  }, true);
  picker.addEventListener('keydown', e => {
    if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); close(true); }
  });

  return { labels, open, close, placeLabel(id, anchor, night, width, height) {
    const b = labels.get(id);
    if (!b) return;
    b.hidden = !anchor || anchor.x < 0 || anchor.x > width || anchor.y < 0 || anchor.y > height;
    if (b.hidden) return;
    b.toggleAttribute('data-night', night);
    b.style.left = `${Math.round(Math.max(42, Math.min(width - 42, anchor.x)))}px`;
    b.style.top = `${Math.round(Math.max(88, Math.min(height - 85, anchor.y)))}px`;
  } };
}
