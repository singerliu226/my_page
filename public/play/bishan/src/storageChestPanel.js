import { CHEST_ITEMS } from './storageChest.js';
import { makeItemIcon } from './itemIcons.js';

const el = (tag, cls, text) => {
  const node = document.createElement(tag);
  if (cls) node.className = cls;
  if (text != null) node.textContent = text;
  return node;
};

export function fillStorageChest({ panel, button, inventory, chest, transfer, close, notice }) {
  const header = el('header','bs-chest-header');
  const title = el('h3',null,'木箱');
  const shut = button('合上木箱',close);
  header.append(title,shut);
  const note = el('p','bs-chest-note',notice || '木料、麻绳和种子都能放。用时先取回行囊。');
  note.setAttribute('role','status');
  const list = el('ul','bs-chest-list');
  for (const { key, label, unit = '份' } of CHEST_ITEMS) {
    const row = el('li','bs-chest-row');
    row.dataset.chestItem = key;
    const identity = el('div','bs-chest-identity');
    identity.append(makeItemIcon(key,{size:28}),el('strong',null,label));
    const figures = el('div','bs-chest-figures');
    const bag = el('span',null,`行囊 ${inventory[key]}`);
    const inside = el('span',null,`箱里 ${chest[key]}`);
    bag.dataset.chestBag = ''; inside.dataset.chestStock = '';
    figures.append(bag,inside);
    const actions = el('div','bs-chest-actions');
    for (const [direction,text,available] of [['store','存 1',inventory[key]],['take','取 1',chest[key]]]) {
      const control = button(text,()=>transfer(key,direction));
      control.dataset.chestMove = direction;
      control.setAttribute('aria-label',direction==='store' ? `存入一${unit}${label}` : `取出一${unit}${label}`);
      control.disabled = available <= 0;
      actions.append(control);
    }
    row.append(identity,figures,actions); list.append(row);
  }
  panel.append(header,note,list);
  panel.style.display = 'block';
}
