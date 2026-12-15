import { GARDEN_BEDS, isGardenOpen } from './cropLayout.js';

export const TOOL_RACK = Object.freeze({ id: 'garden-tools', x: -4.65, z: 3.60,
  stand: Object.freeze({ x: -4.125, z: 3.625 }), reach: .40,
  rect: Object.freeze({ x0: -4.84, z0: 3.36, x1: -4.48, z1: 3.88 }) });
export const TOOL_SPECS = Object.freeze({ hoe: Object.freeze({ label: '锄头', home: TOOL_RACK.id }) });
export const TILL_ENERGY = 4;
const record = value => value !== null && typeof value === 'object' && !Array.isArray(value);
const fail = reason => ({ ok: false, reason });

// 锄头原本就在家中，不出售、不损坏。这里只保存它在架上还是随身带着。
export function restoreTools(raw) {
  return { equipped: raw?.equipped === 'hoe' ? 'hoe' : null };
}
export function equipTool(tools, id) {
  if (!record(tools) || !Object.hasOwn(TOOL_SPECS, id)) return fail('invalid');
  if (tools.equipped === id) return fail('already_equipped');
  tools.equipped = id;
  return { ok: true, tool: id };
}
export function returnTool(tools) {
  if (!record(tools)) return fail('invalid');
  if (tools.equipped !== 'hoe') return fail('not_equipped');
  tools.equipped = null;
  return { ok: true, tool: 'hoe' };
}
export function tillGarden(garden, tools, id) {
  const bed = GARDEN_BEDS.find(bed => bed.id === id);
  if (!record(garden?.plots) || !bed?.needsTilling) return fail('invalid');
  if (isGardenOpen(garden, id)) return fail('already_open');
  if (tools?.equipped !== 'hoe') return fail('need_hoe');
  garden.opened = GARDEN_BEDS.filter(bed => bed.needsTilling && (bed.id === id || isGardenOpen(garden, bed.id))).map(bed => bed.id);
  return { ok: true, bedId: id, energy: TILL_ENERGY };
}
