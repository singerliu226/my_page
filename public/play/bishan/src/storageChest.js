import { CROPS } from './cropLife.js';
export const CHEST_ID = 'chest';
export const CHEST_ITEMS = Object.freeze([
  Object.freeze({ key: 'rope', label: '麻绳', unit: '卷' }),
  Object.freeze({ key: 'wood', label: '木料' }),
  ...Object.values(CROPS).map(c=>Object.freeze({key:c.seedKey,label:c.label+'种子'})),
]);
const keys = new Set(CHEST_ITEMS.map(item => item.key));
const count = n => Number.isSafeInteger(n) && n >= 0;

export function restoreChest(raw) {
  // 新档和未见过麻绳的旧档，箱里各有一卷旧绳。消耗后保留 0，不会补货。
  return Object.fromEntries(CHEST_ITEMS.map(({ key }) => [key, count(raw?.[key]) ? raw[key]
    : key === 'rope' && !Object.hasOwn(raw ?? {}, key) ? 1 : 0]));
}

export function moveChestItem(inventory, chest, key, direction) {
  if (!keys.has(key) || !['store','take'].includes(direction)) return false;
  const from = direction === 'store' ? inventory : chest;
  const to = direction === 'store' ? chest : inventory;
  if (!count(from?.[key]) || !count(to?.[key]) || from[key] === 0 || to[key] === Number.MAX_SAFE_INTEGER) return false;
  from[key]--; to[key]++;
  return true;
}
