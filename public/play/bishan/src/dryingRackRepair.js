export const DRYING_RACK_ID = 'drying';
export const ROPE_KEY = 'rope';

export function tieDryingRack(state) {
  const amount = state?.inventory?.[ROPE_KEY];
  if (state?.dryingRackTied !== false || !Number.isSafeInteger(amount) || amount < 1) return false;
  state.inventory[ROPE_KEY] = amount - 1;
  state.dryingRackTied = true;
  return true;
}
