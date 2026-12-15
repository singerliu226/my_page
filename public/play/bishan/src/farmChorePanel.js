import { drawTray } from './dryingTray.js';
import { CHORE_SPECS, choreStep, farmSummary, sweptPath } from './farmChores.js';
const node = (tag, cls, text) => {
  const n = document.createElement(tag);
  if (cls) n.className = cls;
  if (text != null) n.textContent = text;
  return n;
};
const day = (t) =>
  `第${Math.floor(t / 1440) + 1}天 ${String(Math.floor((t % 1440) / 60)).padStart(2, '0')}:${String(
    Math.floor(t % 60)
  ).padStart(2, '0')}`;
function nextSunTime(time, left) {
  const start = Math.floor(time / 1440) * 1440;
  const now = Math.max(start + 420, time);
  const today = Math.max(0, start + 1020 - now);
  return Math.ceil(left <= today ? now + left : start + 1440 + 420 + left - today);
}
export function mountFarmChores(
  root,
  {
    state,
    act,
    go,
    project,
    canWork,
    onClose,
    worldPoint,
    previewSweep,
    saveIssue = () => false,
    retry = () => {},
  }
) {
  let view = null,
    notice = '',
    error = false,
    stamp = '',
    previous = null,
    tension = 0.62,
    depth = 'shallow',
    selected = null,
    knot = 0,
    crossings = [],
    accessibleSweep = false,
    worldDrag = null;
  const slip = node('aside', 'bs-farm-slip'),
    main = node('button', 'bs-farm-slip-main'),
    links = node('div', 'bs-farm-slip-links');
  const panel = node('section', 'bs-farm-panel');
  panel.hidden = true;
  panel.id = 'bs-farm-chores';
  panel.setAttribute('aria-labelledby', 'farm-title');
  const tags = node('div', 'bs-farm-tags');
  const worldInput = node('div', 'farm-world-input');
  worldInput.hidden = true;
  worldInput.setAttribute('aria-label', '在石板上拖动笤帚扫落叶');
  root.append(worldInput);
  worldInput.onpointerdown = (e) => {
    const p = worldPoint(e.clientX, e.clientY);
    if (!p) return;
    e.preventDefault();
    e.stopPropagation();
    worldInput.setPointerCapture(e.pointerId);
    worldDrag = { id: e.pointerId, path: [p], job: structuredClone(state().farmChores.sweep) };
    previewSweep({ job: worldDrag.job, point: p });
  };
  worldInput.onpointermove = (e) => {
    if (worldDrag?.id !== e.pointerId) return;
    const p = worldPoint(e.clientX, e.clientY);
    if (!p) return;
    const last = worldDrag.path.at(-1);
    if (Math.hypot(p[0] - last[0], p[1] - last[1]) < 0.014) return;
    if (worldDrag.path.length < 159) worldDrag.path.push(p);
    const job = sweptPath(worldDrag.job, worldDrag.path);
    previewSweep({ job: job ?? worldDrag.job, point: p });
  };
  worldInput.onpointerup = (e) => {
    if (worldDrag?.id !== e.pointerId) return;
    const path = worldDrag.path;
    worldDrag = null;
    previewSweep(null);
    action('sweep', 'stroke', path);
  };
  worldInput.onpointercancel = () => {
    worldDrag = null;
    previewSweep(null);
  };
  const btn = (text, fn, cls = '') => {
    const b = node('button', cls, text);
    b.type = 'button';
    b.onclick = (e) => {
      e.stopPropagation();
      fn();
    };
    return b;
  };
  main.type = 'button';
  main.onclick = () => {
    const id = recommended();
    if (id) go(id);
    else open('records');
  };
  const waiting = node('div', 'farm-ready');
  waiting.hidden = true;
  waiting.setAttribute('aria-live', 'polite');
  const notes = node('div', 'farm-notes');
  notes.append(main, waiting);
  links.append(
    btn('院里的活', () => open('yard')),
    btn('做过的事', () => open('records'))
  );
  slip.append(notes, links);
  root.append(slip, tags, panel);
  for (const el of [slip, panel, tags]) el.addEventListener('pointerdown', (e) => e.stopPropagation());
  const tagButtons = new Map(
    Object.entries(CHORE_SPECS).map(([id, spec]) => {
      const b = btn(spec.name, () => go(id), 'bs-farm-tag');
      b.hidden = true;
      tags.append(b);
      return [id, b];
    })
  );
  panel.addEventListener('keydown', (e) => {
    e.stopPropagation();
    if (e.key === 'Escape') {
      e.preventDefault();
      close();
    }
  });
  function dueNow(s) {
    const due = [];
    const d = s.drying;
    if (!d.done && d.tray && d.spread.every(Boolean)) {
      if (d.light >= 180) {
        const left = d.packed.filter(packed => !packed).length;
        due.push(['drying', left === 4 ? '茄条晒透了，去装袋' : '茄条还剩 ' + left + ' 片，去装袋']);
      } else if (d.light >= 90 && !d.flips.every(Boolean)) {
        const left = d.flips.filter(flipped => !flipped).length;
        due.push(['drying', left === 4 ? '茄条该翻面了' : '再翻 ' + left + ' 片茄条']);
      }
    }
    if (s.compost && !s.soil.fed)
      due.push(['soil', s.soil.done ? '落叶肥沤好了，去施肥' : '落叶肥沤好了，去后院']);
    return due;
  }
  function recommended(due) {
    const s = state().farmChores;
    if (s.sweep.carrying && !s.sweep.done) return 'sweep';
    if (s.active && !s[s.active].done) return s.active;
    const ready = (due ?? dueNow(s))[0];
    if (ready) return ready[0];
    return !s.sweep.done
      ? 'sweep'
      : !s.soil.done || (s.compost && !s.soil.fed)
      ? 'soil'
      : !s.shoes.done
      ? 'shoes'
      : !s.fence.done
      ? 'fence'
      : !s.drying.done
      ? 'drying'
      : null;
  }
  function close() {
    if (!view) return;
    const leaving = view;
    panel.hidden = true;
    worldInput.hidden = true;
    worldDrag = null;
    previewSweep(null);
    view = null;
    stamp = '';
    root.classList.remove('bs-farm-open', 'bs-farm-sweeping', 'bs-farm-corner');
    onClose?.(leaving);
    if (previous?.isConnected) previous.focus({ preventScroll: true });
  }
  function open(id) {
    previous = document.activeElement;
    view = id;
    panel.scrollTop = 0;
    notice = '';
    error = false;
    selected = null;
    crossings = [];
    stamp = '';
    panel.hidden = false;
    root.classList.add('bs-farm-open');
    root.classList.toggle('bs-farm-corner', id === 'compost');
    render();
    panel.querySelector('header button')?.focus({ preventScroll: true });
  }
  function feedback(text, bad = false) {
    notice = text;
    error = bad;
    render();
  }
  function action(id, type, value) {
    const flip = id === 'drying' && type === 'flip' && !state().farmChores.drying.flips[value];
    const result = act(id, type, value);
    notice = result.done || (id === 'drying' && type === 'cover' && result.ok) ? '' : result.text || '';
    error = !result.ok;
    render();
    if (flip && result.ok && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
      panel.querySelector('[data-piece="' + value + '"] svg')?.animate(
        [{ scale: '1 .05', opacity: .7 }, { scale: '1 1', opacity: 1 }],
        { duration: 220, easing: 'ease-out' }
      );
    }
    return result.ok;
  }
  function showFeedback() {
    if (!notice) return;
    const message = node('p', 'farm-feedback' + (error ? ' error' : ''), notice);
    message.setAttribute('role', error ? 'alert' : 'status');
    panel.append(message);
  }
  function target(stage, x, y, w, h, text) {
    const t = node('div', 'farm-target', text);
    Object.assign(t.style, {
      left: x / 3.6 + '%',
      top: y / 2.1 + '%',
      width: w / 3.6 + '%',
      height: h / 2.1 + '%',
    });
    stage.append(t);
    return t;
  }
  function stage(svg = '') {
    const el = node('div', 'farm-stage');
    if (svg) el.innerHTML = `<svg viewBox="0 0 360 210" aria-hidden="true">${svg}</svg>`;
    panel.append(el);
    return el;
  }
  function tool(stage, text, x, y, fn, cls = '') {
    const b = btn(text, fn, cls);
    b.setAttribute('aria-label', text);
    b.style.left = x / 3.6 + '%';
    b.style.top = y / 2.1 + '%';
    stage.append(b);
    return b;
  }
  function drag(stage, text, x, y, drop, cls = '') {
    let start = null;
    const b = tool(
      stage,
      text,
      x,
      y,
      () => {
        selected = selected === b ? null : b;
        stage.querySelectorAll('[aria-pressed]').forEach((n) => n.setAttribute('aria-pressed', 'false'));
        b.setAttribute('aria-pressed', String(selected === b));
      },
      cls
    );
    b.dataset.farmDrag = text;
    b.onpointerdown = (e) => {
      e.preventDefault();
      e.stopPropagation();
      const r = stage.getBoundingClientRect();
      start = { id: e.pointerId, x: e.clientX, y: e.clientY, r };
      b.setPointerCapture(e.pointerId);
      b.style.zIndex = 1;
    };
    b.onpointermove = (e) => {
      if (start?.id !== e.pointerId) return;
      b.style.left = ((e.clientX - start.r.left) / start.r.width) * 100 + '%';
      b.style.top = ((e.clientY - start.r.top) / start.r.height) * 100 + '%';
    };
    b.onpointerup = (e) => {
      if (start?.id !== e.pointerId) return;
      const p = {
        x: ((e.clientX - start.r.left) / start.r.width) * 360,
        y: ((e.clientY - start.r.top) / start.r.height) * 210,
      };
      const moved = Math.hypot(e.clientX - start.x, e.clientY - start.y) > 8;
      start = null;
      if (moved) {
        e.preventDefault();
        drop(p);
      } else {
        b.style.left = x / 3.6 + '%';
        b.style.top = y / 2.1 + '%';
        b.style.zIndex = '';
      }
    };
    b.onpointercancel = () => {
      start = null;
      render();
    };
    return b;
  }
  const inBox = (p, x, y, w, h) => p.x >= x && p.x <= x + w && p.y >= y && p.y <= y + h;
  function footer() {
    if (saveIssue()) {
      const warning = node('p', 'farm-feedback error', '这一步还没存上，先别刷新。');
      warning.setAttribute('role', 'alert');
      panel.append(
        warning,
        btn(
          '重试保存',
          async () => {
            await retry();
            render();
          },
          'farm-primary'
        )
      );
    }
    const row = node('div', 'farm-actions');
    row.append(btn('先做别的', close));
    panel.append(row);
  }
  function heading(title, place) {
    const h = node('header'),
      text = node('h2', null, title);
    text.id = 'farm-title';
    if (place) text.append(node('small', null, place));
    h.append(text, btn('收起', close));
    panel.append(h);
  }
  function render() {
    if (!view) return;
    const st = state(),
      s = st.farmChores;
    stamp = renderStamp(st);
    const oldTop = panel.scrollTop;
    panel.replaceChildren();
    worldInput.hidden = !(view === 'sweep' && choreStep(s, 'sweep', st.tools) === 1 && !accessibleSweep);
    panel.classList.toggle('farm-world-panel', !worldInput.hidden);
    root.classList.toggle('bs-farm-sweeping', !worldInput.hidden);
    if (view === 'yard') {
      heading('院里的活', '想做哪件，就去哪儿。做一半也能放下。');
      const entries = node('div', 'farm-entries');
      for (const [id, spec] of Object.entries(CHORE_SPECS)) {
        const b = btn('', () => go(id), 'farm-entry');
        b.append(
          node('strong', null, spec.name),
          node('span', null, spec.place + ' · ' + farmSummary(s, id, st.tools)),
          node(
            'span',
            null,
            s[id].done ? s.records.findLast((r) => r.id === id)?.text ?? '这畦土翻好了。' : spec.reason
          )
        );
        entries.append(b);
      }
      panel.append(entries);
      footer();
      return;
    }
    if (view === 'records') {
      const today = s.records.filter(r => Math.floor(r.at / 1440) === Math.floor(st.gameTime / 1440)).length;
      heading('做过的事', s.records.length
        ? (today === s.records.length ? '今天做成了 ' + today + ' 件'
          : '今天做成 ' + today + ' 件，一共 ' + s.records.length + ' 件')
        : '做完的活会记在这里');
      if (!s.records.length)
        panel.append(node('p', null, '院门内侧有几堆落叶。扫干净，回头就会记在这里。'));
      for (const r of [...s.records].reverse()) {
        const el = node('article', 'farm-record');
        el.append(
          node('h3', null, CHORE_SPECS[r.id].name),
          node('small', 'farm-where', day(r.at)),
          node('p', null, r.text),
          btn('回去看看', () => go(r.id))
        );
        panel.append(el);
      }
      footer();
      return;
    }
    if (view === 'compost') {
      heading(s.sweep.done ? '院门扫干净了' : '把叶子倒进框里', '鸡窝旁的堆肥角');
      if (s.sweep.done) {
        panel.append(node('p', null, '六堆落叶都送到了院角。等叶子沤熟，再给后院的菜畦拌上。'));
        panel.append(
          btn(s.soil.done ? '去后院看菜畦' : '去后院看看土', () => go('soil'), 'farm-primary')
        );
      } else {
        panel.append(node('p', null, '鸡窝边上背风，把叶子倒进木框里，风就吹不跑了。'));
        panel.append(btn('把簸箕里的叶子倒进去', () => action('sweep', 'compost'), 'farm-primary'));
      }
      showFeedback();
      footer();
      return;
    }
    if (view === 'pantry') {
      heading('灶边的菜罐', '茄子干晒透了才好收藏');
      panel.append(
        node('p', null, `行囊里有 ${st.inventory.driedEggplant || 0} 袋，菜罐里有 ${s.pantry || 0} 袋。`)
      );
      if (st.inventory.driedEggplant > 0)
        panel.append(btn('收进厨房菜罐', () => action('pantry', 'store'), 'farm-primary'));
      if (s.pantry > 0) panel.append(btn('取一袋带走', () => action('pantry', 'take'), 'farm-primary'));
      showFeedback();
      footer();
      return;
    }
    if (view.startsWith('supply:')) {
      const id = view.split(':')[1];
      heading('工作角的木箱', '阿公分出来的旧料');
      panel.append(
        node(
          'p',
          null,
          id === 'shoes'
            ? '阿公晒的长稻草放在箱底。编鞋要先挑掉脆短的草。'
            : '旧竹片和麻绳头放在一块儿，正好能补鸡窝边的篱笆。'
        )
      );
      const keys = id === 'shoes' ? ['straw'] : ['bamboo', 'twine'],
        hasSupply = keys.some((k) => s.supplies[k] > 0);
      if (!hasSupply && !notice)
        panel.append(
          node('p', 'farm-carry', s[id].done ? '这份旧料已经用完。' : '旧料取过了，回去接着做吧。')
        );
      const take = btn(hasSupply ? '取出旧料' : '旧料已经取走', () => action(id, 'take'), 'farm-primary');
      take.disabled = !hasSupply;
      const row = node('div', 'farm-actions');
      row.append(take);
      if (!hasSupply)
        row.append(
          btn(
            s[id].done
              ? '看看做好的' + (id === 'shoes' ? '草鞋' : '篱笆')
              : '带回' + CHORE_SPECS[id].place,
            () => go(id),
            'farm-primary'
          )
        );
      panel.append(row);
      showFeedback();
      footer();
      return;
    }
    const id = view,
      spec = CHORE_SPECS[id],
      j = s[id],
      step = choreStep(s, id, st.tools);
    heading(spec.name, spec.place);
    if (j.done) {
      const receipt = node('div', 'farm-receipt');
      receipt.append(
        node('strong', null, id === 'soil' && j.inherited ? '这畦原先就翻好了' : '这件做成了'),
        node(
          'p',
          null,
          s.records.findLast((r) => r.id === id)?.text ??
            (id === 'soil' ? '地里的作物和原来的进度都在。' : spec.reason)
        )
      );
      panel.append(receipt);
      if (id === 'shoes')
        panel.append(btn(j.worn ? '收回草鞋' : '穿上草鞋', () => action(id, 'wear'), 'farm-primary'));
      if (id === 'sweep') {
        panel.append(
          node(
            'p',
            null,
            s.soil.fed
              ? '这份落叶肥已经拌进后院的土里了。'
              : s.compost
              ? '落叶肥已经腐熟，可以给菜地用。'
              : '叶子还在沤。趁这时候，去后院捡石、松土。'
          )
        );
        panel.append(btn('去后院看看土', () => go('soil'), 'farm-primary'));
      }
      if (id === 'soil')
        panel.append(
          btn(
            st.garden?.plots?.['garden-5'] ? '照看这畦菜' : '到菜畦播种',
            () => go('plant'),
            'farm-primary'
          )
        );
      if (id === 'drying')
        panel.append(
          btn(s.pantry ? '去厨房取茄子干' : '收进厨房菜罐', () => go('cook-dried'), 'farm-primary')
        );
      if (id === 'fence') panel.append(btn('去鸡窝看看', () => go('nest'), 'farm-primary'));
      if (id === 'soil' && s.compost && !j.fed)
        panel.append(btn('拌进腐熟的落叶肥', () => action(id, 'feed'), 'farm-primary'));
      footer();
      showFeedback();
      panel.scrollTop = oldTop;
      return;
    }
    const steps = node('div', 'farm-steps');
    spec.steps.forEach((label, i) =>
      steps.append(
        node('span', i === step ? 'current' : i < step ? 'past' : '', (i < step ? '✓ ' : '') + label)
      )
    );
    panel.append(steps, node('p', 'farm-progress', farmSummary(s, id, st.tools)));
    if (!canWork(id)) {
      panel.append(
        node('p', null, '走到物件边才能动手。'),
        btn('走过去', () => go(id), 'farm-primary')
      );
      footer();
      return;
    }
    const hint = (text) => panel.append(node('p', 'farm-hint', text));
    if (id === 'sweep') {
      if (step === 0) {
        hint('檐下阿粟扫过了，院门这块石板上还有落叶。');
        panel.append(btn('拿起门边的笤帚', () => action(id, 'tool'), 'farm-primary'));
      }
      if (step === 1 && !accessibleSweep) {
        hint('贴着叶子拖动笤帚，朝簸箕开口收拢。');
        const alternative = node('details', 'farm-alternative');
        alternative.append(
          node('summary', null, '点选操作'),
          btn('改用点选', () => {
            accessibleSweep = true;
            render();
          })
        );
        panel.append(alternative);
      }
      if (step === 1 && accessibleSweep) {
        hint('按住一堆落叶，朝右边簸箕扫进去。也可以点落叶，再点“扫进簸箕”。');
        const el = stage(
          '<path d="M0 70H360M0 140H360M90 0V210M180 0V210M270 0V210" stroke="#baa780" fill="none"/><path d="M282 118L346 118L354 198L276 198Z" fill="#a38b56" stroke="#6e653e" stroke-width="3"/>'
        );
        target(el, 276, 118, 78, 80, '簸箕');
        const positions = [
          [43, 45],
          [118, 55],
          [202, 44],
          [54, 137],
          [129, 151],
          [208, 131],
        ];
        positions.forEach(([x, y], i) => {
          if (!j.leaves[i]) {
            const b = drag(
              el,
              '落叶 ' + (i + 1),
              x,
              y,
              (p) =>
                inBox(p, 268, 107, 92, 103)
                  ? action(id, 'leaf', i)
                  : feedback('叶子还在石板上。朝右边簸箕扫，别扫向院门。', true),
              'farm-leaf'
            );
            b.onclick = () => {
              selected = i;
              feedback('选好了第 ' + (i + 1) + ' 堆。点“扫进簸箕”，或把它拖进去。');
            };
          }
        });
        panel.append(
          btn('扫进簸箕', () =>
            Number.isInteger(selected) ? action(id, 'leaf', selected) : feedback('先点一堆落叶。', true)
          )
        );
      }
      if (step === 2) {
        hint('鸡窝旁边有个木框，落叶就堆在那儿。');
        panel.append(
          btn(
            '端起簸箕，送去堆肥角',
            () => {
              if (action(id, 'carry')) go('compost');
            },
            'farm-primary'
          )
        );
      }
    } else if (id === 'shoes') {
      if (step === 0) {
        hint('先去旁边木箱拿一束长稻草。箱里的麻绳仍可拿去修原来的晒架。');
        panel.append(btn('去木箱取草', () => go('supply:shoes'), 'farm-primary'));
      }
      if (step === 1) {
        hint('挑一束稻草，蘸水捶软。试试哪束经得住拉。');
        const el = stage(
          '<path d="M40 170Q100 40 145 80M48 170Q70 60 140 55M50 170Q85 75 145 100M210 145L240 112M256 83L281 58" stroke="#9a824a" stroke-width="6" fill="none"/>'
        );
        tool(el, '长而完整', 95, 165, () => action(id, 'prepare', 'long'), 'farm-yarn');
        tool(el, '脆短的草', 255, 165, () => action(id, 'prepare', 'short'), 'farm-yarn');
      }
      if (step === 2) {
        hint('把四根经绳往上拉，绷到各自的木钉上。点经绳，再点上方同号木钉也行。');
        const el = stage('<rect x="26" y="20" width="308" height="17" rx="4" fill="#826847"/>');
        for (let i = 0; i < 4; i++) {
          const x = 66 + i * 76;
          if (j.warps[i]) {
            el.querySelector(
              'svg'
            ).innerHTML += `<path d="M${x} 38V180" stroke="#947542" stroke-width="6"/>`;
            continue;
          }
          drag(
            el,
            '经绳 ' + (i + 1),
            x,
            177,
            (p) =>
              Math.abs(p.x - x) < 34 && p.y < 70
                ? action(id, 'warp', i)
                : feedback('绳子要绷到正上方的同号木钉。', true),
            'farm-yarn'
          );
          tool(el, '钉 ' + (i + 1), x, 45, () => action(id, 'warp', i), 'farm-knot');
        }
      }
      if (step === 3) {
        hint('每道草绳从另一边穿回来。松了会散，太紧会把鞋底拉弯。');
        tensionControl();
        const el = stage(weaving(j.rows, tension));
        const y = 40 + j.rows * 24,
          from = j.rows % 2 ? 316 : 42,
          to = j.rows % 2 ? 42 : 316,
          dir = j.rows % 2 ? 'left' : 'right';
        target(el, to - 24, Math.min(166, y) - 22, 48, 44, '穿到这');
        drag(
          el,
          '这一道草绳',
          from,
          Math.min(166, y),
          (p) =>
            Math.abs(p.x - to) < 42
              ? action(id, 'weave', { direction: dir, tension })
              : feedback('要穿过整片鞋底，到另一侧再松手。', true),
          'farm-yarn'
        );
        const row = node('div', 'farm-actions');
        row.append(
          btn('从左穿到右', () => action(id, 'weave', { direction: 'right', tension })),
          btn('从右穿到左', () => action(id, 'weave', { direction: 'left', tension }))
        );
        panel.append(row);
      }
      if (step === 4) {
        hint('鞋底编好了。把两边鞋耳往中间收，鞋才套得住脚。');
        const el = stage(
          '<path d="M110 175Q65 55 145 28Q222 5 250 105Q285 186 210 190Z" fill="#b3955c" stroke="#786441" stroke-width="5"/><path d="M111 90Q180 125 242 90" stroke="#665938" stroke-width="5" fill="none"/>'
        );
        target(el, 150, 90, 66, 65, '收在这里');
        drag(
          el,
          '鞋耳',
          78,
          107,
          (p) => (inBox(p, 140, 75, 95, 95) ? action(id, 'tie') : feedback('把鞋耳收向鞋面中间。', true)),
          'farm-yarn'
        );
        panel.append(btn('收紧两边鞋耳', () => action(id, 'tie')));
      }
    } else if (id === 'drying') {
      if (step === 0) {
        hint('阿公管茄子叫“落苏”。这一锅刚蒸好，掰开压平，摊在空竹盘里晒。');
        panel.append(btn('取下空竹盘', () => action(id, 'tray'), 'farm-primary'));
      } else {
        const dry = j.light >= 180;
        const turn = j.light >= 90 && !j.flips.every(Boolean);
        if (step === 1) hint('把左边的茄条拖到竹盘里，别压在一起。点一下也能摊开。');
        else if (dry) hint('边沿卷起来了。把茄条拖进布袋，或点一下装袋。');
        else if (turn) hint('茄肉收干了，点浅色的那几片，把紫皮翻上来。');
        else if (j.covered) hint('还差约 ' + Math.ceil((j.flips.every(Boolean) ? 180 : 90) - j.light) + ' 分钟日照。');
        else {
          const second = j.flips.every(Boolean);
          const due = nextSunTime(st.gameTime, (second ? 180 : 90) - j.light);
          hint('先忙别的吧。' + day(due) + ' 左右' + (second ? '来收菜。' : '回来翻面。'));
        }
        const tray = drawTray(j, { stage, target, drag, tool, action, feedback });
        if (step > 1 && !dry) {
          const cover = btn(j.covered ? '搬回日头下' : '先收回檐下', () => action(id, 'cover'));
          cover.classList.add('farm-cover');
          tray.after(cover);
        }
      }
    } else if (id === 'soil') {
      if (step === 0) {
        hint('锄头在篱笆边的农具架上。拿上再回来，石头和硬土都还在原处。');
        panel.append(btn('去农具架拿锄头', () => go('hoe'), 'farm-primary'));
      }
      if (step === 1) {
        hint('先把三颗石子拾到畦边，免得锄头崩刃。');
        const el = stage('<path d="M18 26H340V188H18Z" fill="#9d7a52"/>');
        target(el, 283, 15, 65, 180, '畦边');
        [
          [65, 70],
          [140, 130],
          [220, 65],
        ].forEach(([x, y], i) => {
          if (!j.stones[i])
            drag(
              el,
              '石子 ' + (i + 1),
              x,
              y,
              (p) =>
                p.x > 275 ? action(id, 'stone', i) : feedback('石子拾到右边畦边，别又丢回土里。', true),
              'farm-stone'
            );
        });
        const row = node('div', 'farm-actions');
        for (let i = 0; i < 3; i++)
          if (!j.stones[i]) row.append(btn('拾走石子 ' + (i + 1), () => action(id, 'stone', i)));
        panel.append(row);
      }
      if (step === 2) {
        hint('土面结壳，浅锄敲碎就行。选好锄法，再点每块硬土。');
        const row = node('div', 'farm-actions');
        for (const key of ['shallow', 'deep']) {
          const b = btn(
            key === 'shallow' ? '浅锄碎土' : '深挖翻土',
            () => {
              depth = key;
              render();
            },
            depth === key ? 'farm-primary' : ''
          );
          b.setAttribute('aria-pressed', String(depth === key));
          row.append(b);
        }
        panel.append(row);
        const el = stage('<path d="M0 5H360V210H0Z" fill="#a08256"/>');
        for (let i = 0; i < 6; i++) {
          const b = tool(
            el,
            j.clods[i] ? '松土' : '硬土 ' + (i + 1),
            66 + (i % 3) * 112,
            65 + Math.floor(i / 3) * 85,
            () => action(id, 'clod', { index: i, depth }),
            'farm-clod' + (j.clods[i] ? ' loose' : '')
          );
          b.disabled = j.clods[i];
        }
      }
      if (step === 3) {
        hint(
          j.fed
            ? '落叶肥已经拌匀了，这茬可以多收一份。'
            : s.compost
            ? '落叶肥腐熟了，可以拌进土里。'
            : s.sweep.done
            ? '叶子还得沤一阵。先把畦面整平，以后再施肥。'
            : '把畦面整平就能播种。院门口的落叶还能堆起来沤肥。'
        );
        if (s.compost && !j.fed) panel.append(btn('拌进腐熟的落叶肥', () => action(id, 'feed')));
        panel.append(btn('整平畦面，收工', () => action(id, 'finish'), 'farm-primary'));
      }
    } else if (id === 'fence') {
      if (step === 0) {
        hint('到工作角木箱拿完整竹片和麻绳头。整卷的麻绳留给晒架。');
        panel.append(btn('去木箱取旧料', () => go('supply:fence'), 'farm-primary'));
      }
      if (step === 1) {
        hint('竹片要跨得过两根立桩。先看看长度和裂口。');
        const el = stage('<path d="M80 20V130M275 20V130" stroke="#876b42" stroke-width="17"/>');
        tool(el, '短裂竹片', 95, 165, () => action(id, 'select', 'short'), 'farm-yarn');
        tool(el, '完整长竹片', 250, 165, () => action(id, 'select', 'long'), 'farm-bamboo');
      }
      if (step === 2) {
        hint('把长竹片嵌进两根立桩之间，放平了再绑。');
        const el = stage('<path d="M60 15V140M295 15V140" stroke="#876b42" stroke-width="20"/>');
        target(el, 45, 65, 265, 50, '嵌进下横档');
        drag(
          el,
          '长竹片',
          175,
          171,
          (p) =>
            inBox(p, 45, 55, 265, 65)
              ? action(id, 'fit')
              : feedback('横档还没放平。拖到上方缺口里。', true),
          'farm-bamboo'
        );
        panel.append(btn('把竹片嵌平', () => action(id, 'fit')));
      }
      if (step === 3) {
        knot = j.ties[0] ? 1 : 0;
        hint(
          `扎${
            knot === 0 ? '左' : '右'
          }头：绳子按 1→2→3→4 交叉绕过竹片，再收紧。可依次点绳孔，也可沿线拖。`
        );
        tensionControl();
        const pts = [
            [115, 45],
            [240, 145],
            [240, 45],
            [115, 145],
          ],
          el = stage(
            '<path d="M178 5V205" stroke="#8b7248" stroke-width="35"/><path d="M30 96H330" stroke="#b49b5d" stroke-width="28"/><path d="M115 45L240 145V45L115 145Z" stroke="#5a6d49" stroke-width="3" stroke-dasharray="5 5" fill="none"/>'
          );
        function traceCord() {
          const board = el.querySelector('svg');
          let cord = board.querySelector('polyline');
          if (!cord) {
            cord = document.createElementNS('http://www.w3.org/2000/svg', 'polyline');
            cord.setAttribute('stroke', '#5a4328');
            cord.setAttribute('stroke-width', '8');
            cord.setAttribute('fill', 'none');
            board.append(cord);
          }
          cord.setAttribute('points', crossings.map((i) => pts[i].join(',')).join(' '));
        }
        traceCord();
        const pass = (i) => {
          if (i === crossings.length) {
            crossings.push(i);
            notice = '已穿过 ' + crossings.length + ' / 4 个绳孔';
            error = false;
          } else {
            crossings = [];
            notice = '绳子绕乱了，从 1 号孔重新来。';
            error = true;
          }
          render();
        };
        pts.forEach(([x, y], i) =>
          tool(el, (crossings.includes(i) ? '✓ ' : '') + (i + 1), x, y, () => pass(i), 'farm-knot')
        );
        let down = null;
        el.onpointerdown = (e) => {
          const r = el.getBoundingClientRect();
          down = { id: e.pointerId, r, x: e.clientX, y: e.clientY, moved: false };
        };
        el.onpointermove = (e) => {
          if (down?.id !== e.pointerId) return;
          if (!down.moved) {
            if (Math.hypot(e.clientX - down.x, e.clientY - down.y) <= 8) return;
            down.moved = true;
            el.setPointerCapture(e.pointerId);
            const x = ((down.x - down.r.left) / down.r.width) * 360,
              y = ((down.y - down.r.top) / down.r.height) * 210;
            crossings = Math.hypot(x - pts[0][0], y - pts[0][1]) < 30 ? [0] : [];
          }
          const x = ((e.clientX - down.r.left) / down.r.width) * 360,
            y = ((e.clientY - down.r.top) / down.r.height) * 210,
            p = pts[crossings.length];
          if (p && Math.hypot(p[0] - x, p[1] - y) < 30) {
            crossings.push(crossings.length);
            traceCord();
          }
        };
        el.onpointerup = (e) => {
          if (!down) return;
          const moved = down.moved;
          down = null;
          if (!moved) return;
          e.preventDefault();
          notice = '已穿过 ' + crossings.length + ' / 4 个绳孔';
          render();
        };
        el.onpointercancel = () => {
          down = null;
          crossings = [];
          render();
        };
        panel.append(
          btn(
            '收紧这一头的绳结',
            () => {
              const side = knot;
              action(id, 'lash', { index: side, crossed: crossings.length === 4, tension });
              if (state().farmChores.fence.ties[side]) {
                crossings = [];
                render();
              }
            },
            'farm-primary'
          )
        );
      }
      if (step === 4) {
        hint('两头都绑住了，推一推横档，确认竹片不会脱出来。');
        const el = stage(
          '<path d="M65 16V196M295 16V196" stroke="#836a46" stroke-width="21"/><path d="M25 98H335" stroke="#bca16b" stroke-width="27"/><path d="M48 77L81 119M48 119L81 77M278 77L311 119M278 119L311 77" stroke="#5e6343" stroke-width="6"/>'
        );
        drag(
          el,
          '推一推横档',
          180,
          100,
          (p) =>
            Math.abs(p.y - 100) > 25
              ? action(id, 'test')
              : feedback('往上或往下推一下，看看两头有没有松。', true),
          'farm-yarn'
        );
        panel.append(btn('推一推，检查两头', () => action(id, 'test'), 'farm-primary'));
      }
    }
    showFeedback();
    footer();
    const work = panel.querySelector('.farm-stage');
    if (work && matchMedia('(max-height:500px) and (orientation:landscape)').matches) {
      const instructions = node('div', 'farm-instructions');
      for (const part of [...panel.children]) if (part !== work) instructions.append(part);
      panel.replaceChildren(work, instructions);
      if (error) instructions.querySelector('.farm-feedback')?.scrollIntoView({ block: 'nearest' });
    }
    panel.scrollTop = oldTop;
  }
  function weaving(rows, pull) {
    // 同一根经绳在相邻两道草绳的上下两侧交替出现。
    const warps = [106, 154, 202, 250];
    const ink = [
      '<rect width="360" height="210" fill="#9b7850"/>',
      '<rect x="64" y="10" width="228" height="190" rx="12" fill="#6f5035" stroke="#593b23" stroke-width="3"/>',
      '<rect x="70" y="16" width="216" height="178" rx="8" fill="#806440"/>',
    ];
    for (const x of warps) {
      ink.push(
        `<path d="M${x} 20V190" stroke="#c59c62" stroke-width="8"/><path d="M${
          x - 1
        } 20V190" stroke="#f4d89b" stroke-width="2" stroke-dasharray="4 2"/>`
      );
      for (const y of [19, 191])
        ink.push(`<circle cx="${x}" cy="${y}" r="7" fill="#bb935d" stroke="#493220" stroke-width="2"/>`);
    }
    const edges = [78, 91, 95, 90, 82, 80];
    for (let i = 0; i < rows; i++) {
      const y = 40 + i * 24,
        edge = edges[i],
        bend = (0.6 - pull) * 45;
      const d = `M${edge} ${y} Q120 ${y + bend} 178 ${y} T${356 - edge} ${y}`;
      ink.push(
        `<g fill="none" stroke-linecap="round"><path d="${d}" stroke="#543c25" stroke-width="21"/><path d="${d}" stroke="#d2aa60" stroke-width="17"/><path d="${d}" stroke="#f2d78b" stroke-width="9" stroke-dasharray="2 6"/><path d="${d}" stroke="#976738" stroke-width="2"/></g>`
      );
      warps.forEach((x, k) => {
        if ((k + i) % 2 === 0)
          ink.push(
            `<path d="M${x} ${y - 12}v24" stroke="#bd8a4e" stroke-width="9"/><path d="M${x - 2} ${
              y - 12
            }v24" stroke="#edd496" stroke-width="3" stroke-dasharray="4 2"/>`
          );
      });
    }
    return ink.join('');
  }
  function tensionControl() {
    const weavingShoe = view === 'shoes';
    const label = node('label', 'farm-tension', weavingShoe ? '草绳松紧' : '麻绳松紧');
    const input = document.createElement('input');
    input.type = 'range';
    input.min = '0';
    input.max = '100';
    input.value = String(Math.round(tension * 100));
    const note = node('small');
    const describe = () => {
      const [min, max] = weavingShoe ? [0.42, 0.78] : [0.5, 0.85];
      const text =
        tension < min ? '松了，再拉一点' : tension > max ? '太紧了，往回松一点' : '绷住了，正合适';
      note.textContent = '松　←　' + text + '　→　紧';
      input.setAttribute('aria-valuetext', text);
    };
    input.setAttribute('aria-label', weavingShoe ? '草绳松紧' : '麻绳松紧');
    input.oninput = () => {
      tension = Number(input.value) / 100;
      describe();
      if (weavingShoe)
        panel.querySelector('.farm-stage svg').innerHTML = weaving(
          state().farmChores.shoes.rows,
          tension
        );
    };
    describe();
    label.append(input, note);
    panel.append(label);
  }
  function renderStamp(st) {
    const s = st.farmChores,
      stable = {
        ...s,
        drying: {
          ...s.drying,
          lastAt: null,
          light: s.drying.light >= 180 ? 180 : s.drying.light >= 90 ? 90 : 0,
        },
      };
    return JSON.stringify([stable, st.tools, canWork(view), saveIssue()]);
  }
  let nextTagsAt = 0;
  function tick({ visible, otherPanel, width, height, zone, playerBounds }) {
    const st = state(),
      s = st.farmChores;
    slip.hidden = !visible || otherPanel || !!view;
    slip.classList.toggle('bs-room-note', !!zone);
    tags.hidden = !visible || otherPanel || !!view;
    if (!visible && view) close();
    const due = dueNow(s);
    const next = recommended(due);
    const ready = due.find(([id]) => id === next && (id !== 'soil' || s.soil.done || s.active !== 'soil'));
    const summary = next ? farmSummary(s, next, st.tools) : '';
    const key = next + summary + (s.active ?? '') + due.map(([, text]) => text).join('|');
    if (main.dataset.key !== key) {
      main.dataset.key = key;
      const extra = due.filter(([id]) => id !== next);
      waiting.replaceChildren(...extra.map(([id, text]) => {
        const label = extra.length > 1 ? text.split('，')[0] : text + ' →';
        return btn(label, () => go(id));
      }));
      waiting.hidden = !extra.length;
      main.replaceChildren(
        node('small', null, ready ? CHORE_SPECS[next].place : next && next === s.active ? '接着做' : '在院里'),
        node(
          'span',
          null,
          ready ? ready[1] + ' →'
            : s.records.length === 0 && !s.active
            ? '扫扫院门，落叶能沤肥'
            : next
            ? CHORE_SPECS[next].name + ' · ' + summary + ' →'
            : '院里的活做妥了 · 翻翻做过的事 →'
        )
      );
    }
    if (view) {
      const nextStamp = renderStamp(st);
      if (nextStamp !== stamp && !worldDrag) {
        if (view === 'drying' && s.drying.light >= 90) {
          notice = '';
          error = false;
        }
        stamp = nextStamp;
        render();
      }
    }
    if (tags.hidden) return;
    // 地点、动物和骑车的原有字签优先。周围放不下时，还可以从便签直达。
    if (performance.now() < nextTagsAt) return;
    nextTagsAt = performance.now() + 90;
    const taken = [
      ...root.querySelectorAll(
        ':scope > .bs-nest:not([hidden]),:scope > .bs-visitor:not([hidden]),.bs-home-tag:not([hidden]),.bs-farm-slip,.bs-btns,.bs-msg'
      ),
    ];
    const stick = document.querySelector('.kit-touch .kit-stick');
    if (stick) taken.push(stick);
    const boxes = taken.map((el) => el.getBoundingClientRect()).filter((r) => r.width && r.height);
    if (playerBounds) boxes.push(playerBounds);
    let shown = 0;
    for (const [id, tag] of tagButtons) {
      const anchor = project(id);
      const spec = CHORE_SPECS[id];
      const roomReady =
        id === 'shoes' ? zone === 'storage' : id === 'drying' ? zone === 'veranda' : !zone;
      const free =
        anchor && roomReady && shown < 2 && !s[id].done && !(id === 'sweep' && s.sweep.carrying);
      if (!free) {
        tag.hidden = true;
        continue;
      }
      const halfWidth = spec.name.length * 7 + 18;
      const point = [0, -42, 42]
        .map((offset) => ({ x: anchor.x, y: anchor.y + offset }))
        .find(
          ({ x, y }) =>
            x > halfWidth + 8 &&
            x < width - halfWidth - 8 &&
            y > 100 &&
            y < height - 90 &&
            !boxes.some(
              (r) =>
                x + halfWidth >= r.left - 4 &&
                x - halfWidth <= r.right + 4 &&
                y + 22 >= r.top - 4 &&
                y - 22 <= r.bottom + 4
            )
        );
      tag.hidden = !point;
      if (!point) continue;
      tag.style.left = point.x + 'px';
      tag.style.top = point.y + 'px';
      boxes.push({
        left: point.x - halfWidth,
        right: point.x + halfWidth,
        top: point.y - 22,
        bottom: point.y + 22,
      });
      shown++;
    }
  }
  const smallView = matchMedia('(max-height:500px) and (orientation:landscape)');
  smallView.addEventListener('change', () => {
    if (view) render();
  });
  return {
    open,
    close,
    tick,
    isOpen: () => !panel.hidden,
    current: () => view,
    describe: () => ({
      view,
      notice,
      step: view && CHORE_SPECS[view] ? choreStep(state().farmChores, view, state().tools) : null,
    }),
  };
}
