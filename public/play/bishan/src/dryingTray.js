// 竹篾、茄条和布袋都用同一张 360 × 210 的桌面，落点与画面共用坐标。
const halves = [[-48,-39], [48,-39], [-48,39], [48,39]];
const turn = [-9,7,6,-6];
const outlines = [
  'M5 18 Q8 7 25 8 C43 11 62 3 83 11 Q95 16 84 26 C65 35 53 28 37 30 Q6 35 5 18Z',
  'M4 21 Q6 13 22 11 C43 10 62 8 74 5 Q94 5 90 19 Q84 28 61 27 C41 27 32 34 18 33 Q4 32 4 21Z',
  'M5 20 Q3 8 16 6 Q41 6 57 11 C76 13 87 10 91 20 Q90 32 70 31 Q59 32 42 28 C20 27 11 32 5 20Z',
  'M5 19 Q8 8 25 9 Q42 12 63 6 Q85 2 91 14 C94 25 79 28 62 28 Q45 30 21 32 Q6 32 5 19Z',
];

function basket(x, wide) {
  const rx = wide ? 146 : 115;
  return `
    <defs>
      <pattern id="farm-bamboo-weave" width="24" height="16" patternUnits="userSpaceOnUse" patternTransform="rotate(-17)">
        <rect width="24" height="16" fill="#af8145"/>
        <path fill="#d9b86f" d="M0 1H24V8H0ZM0 9H24V16H0Z"/>
        <path d="M0 2H24M0 10H24" stroke="#f5d99b"/>
        <path d="M0 0H8V8H0ZM12 8H20V16H12Z" fill="#c79e58"/>
        <path d="M1 0V8M13 8V16" stroke="#f4d28d" stroke-width="1.5"/>
        <path d="M8 0V8M20 8V16" stroke="#ae8041"/>
      </pattern>
    </defs>
    <ellipse cx="${x}" cy="111" rx="${rx+2}" ry="94" fill="#634226" opacity=".32"/>
    <ellipse cx="${x}" cy="105" rx="${rx}" ry="95" fill="url(#farm-bamboo-weave)" stroke="#694825" stroke-width="10"/>
    <ellipse cx="${x}" cy="103" rx="${rx}" ry="95" fill="none" stroke="#e6b864" stroke-width="7"/>
    <ellipse cx="${x}" cy="103" rx="${rx}" ry="95" fill="none" stroke="#885c2c" stroke-width="6" stroke-dasharray="2 6" opacity=".75"/>
    <ellipse cx="${x}" cy="103" rx="${rx-5}" ry="90" fill="none" stroke="#ffda86" stroke-width="1.6"/>
    <ellipse cx="${x}" cy="105" rx="${rx-9}" ry="86" fill="none" stroke="#704520" opacity=".23" stroke-width="5"/>`;
}

function bag(packed) {
  return `<g stroke-linejoin="round">
    <path d="M254 78Q270 60 342 70L350 171Q311 185 253 174Z" fill="#674526" opacity=".35"/>
    <path d="M266 73Q254 37 291 55L335 49Q349 47 339 83L348 161Q320 182 258 166L264 120Z" fill="#d6c896" stroke="#85603e" stroke-width="2.5"/>
    <path d="M271 157Q306 167 338 155M274 93L268 153M334 94L339 149" fill="none" stroke="#97744f" stroke-dasharray="3 3" stroke-width="1.4"/>
    <path d="M260 80Q295 60 343 75L345 90Q306 111 261 91Z" fill="#f5e5b4" stroke="#9c7e4c" stroke-width="2"/>
    <ellipse cx="303" cy="82" rx="34" ry="10" fill="#6b4932"/>
    ${Array.from({length:packed},(_,i)=>`<path d="M${281+i*11} 87q-13 -26 1 -24q9 4 6 23" stroke="#543332" fill="#976047" stroke-width="2"/>`).join('')}
    <path d="M258 96Q300 110 342 95M296 101Q275 86 280 99Q282 106 300 100Q316 84 319 97Q318 105 296 101L310 118" fill="none" stroke="#765134" stroke-width="2.5"/>
  </g>`;
}

function eggplant(i, side, moisture) {
  const skin = side ? '#55344c' : '#694156';
  const seeds = [0,1,2,3,4,5,6].map(n =>
    `<ellipse cx="${21 + n*8}" cy="${16 + (n*3+i)%7}" rx="1.9" ry="1.3" fill="#986430" opacity=".77"/>`).join('');
  const flesh = moisture > .56 ? '#ffebaa' : moisture > .08 ? '#d3a557' : '#94603c';
  return `<svg viewBox="0 0 96 38" aria-hidden="true" style="transform:rotate(${turn[i]}deg) scale(${.82+.18*moisture},${.68+.32*moisture})">
    <path d="${outlines[i]}" fill="${skin}" stroke="#402738" stroke-width="2.2"/>
    ${side ? `<path d="M12 17Q28 11 45 15T82 13M16 24Q35 21 48 23T80 20" fill="none" stroke="${moisture>.08?'#ab798b':'#a37046'}" stroke-width="3.2" stroke-linecap="round"/>
      <path d="M18 19Q24 16 37 17" stroke="#e1aeae" opacity=".8" fill="none" stroke-width="1.5"/>` :
      `<path d="${outlines[i]}" transform="translate(5 5) scale(.89 .69)" fill="${flesh}" stroke="#b98049" stroke-width="1.1"/>
      <path d="M14 18 Q31 13 50 17T82 15" stroke="#fff5ca" opacity=".85" fill="none" stroke-width="2"/>${seeds}`}
    ${moisture<.1 ? '<path d="M10 22L19 17L28 21L39 16L50 18L61 15L75 19L86 12" fill="none" stroke="#c49456" stroke-width="2"/>' : ''}
    </svg>`;
}

export function drawTray(j, {stage, target, drag, tool, action, feedback}) {
  const placing = !j.spread.every(Boolean);
  const packing = j.light >= 180;
  const cx = placing ? 233 : packing ? 122 : 180;
  const slots = halves.map(([dx,dy]) => [cx+dx, 105+dy]);
  const table = stage(basket(cx, !placing && !packing) +
    (packing ? bag(j.packed.filter(Boolean).length) : ''));
  table.classList.add('drying-table');
  table.classList.toggle('in-shade',j.covered);
  if (packing) target(table,251,34,104,150,'布袋').classList.add('cloth-bag');
  if (placing) {
    slots.forEach(([x,y],index) => {
      if (j.slots.includes(index)) return;
      const space = target(table,x-44,y-29,88,58,'');
      space.classList.add('drying-space');
      space.dataset.slot = index;
    });
  }
  const place = (index, point) => {
    const slot = slots.findIndex(([x,y]) => Math.abs(x-point.x) <= 48 && Math.abs(y-point.y) <= 39);
    if (slot < 0) return feedback('把茄条放到竹盘里的空处。', true);
    action('drying','spread',{index,slot});
  };
  for (let i=0;i<4;i++) {
    if (j.packed[i]) continue;
    const waiting = !j.spread[i];
    const [x,y] = waiting ? [55,29+i*50] : slots[j.slots[i]];
    const label = '茄条 ' + (i+1);
    let piece;
    if (waiting || packing) {
      const drop = p => waiting ? place(i,p) :
        p.x >= 246 && p.x <= 362 && p.y >= 26 && p.y <= 188
          ? action('drying','pack',i)
          : feedback('把晒透的茄条拖进右边的布袋里。',true);
      piece = drag(table,label,x,y,drop,'drying-piece');
      piece.onclick = e => {
        e.stopPropagation();
        if (waiting) action('drying','spread',{index:i,slot:slots.findIndex((_,n)=>!j.slots.includes(n))});
        else action('drying','pack',i);
      };
      piece.title = waiting ? '摊开这片茄条' : '把这片装袋';
    } else {
      piece = tool(table,(j.flips[i]?'背面 ':'翻面 ') + (i+1),x,y,()=>action('drying','flip',i),'drying-piece');
      piece.disabled = placing || j.flips[i];
      if (!placing && j.light>=90 && !j.flips[i]) piece.classList.add('turn-ready');
    }
    piece.dataset.piece = i;
    piece.innerHTML = eggplant(i,j.flips[i],1-j.light/180);
  }
  return table;
}
