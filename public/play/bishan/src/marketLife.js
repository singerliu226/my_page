import { CROPS } from './cropLife.js';

const item = (label, unit, mode, price) => Object.freeze({ label, unit, mode, price });
export const MOUNTAIN_GOODS = Object.freeze({
  wildFruit: item('野果', '颗', 'sell', 2),
  wildGreens: item('野菜', '把', 'sell', 2),
  firewood: item('枯柴', '捆', 'sell', 1),
  bambooShoot: item('山笋', '根', 'sell', 5),
  mountainMushroom: item('山菇', '朵', 'sell', 4),
});
export const MARKET_STOCK = Object.freeze({
  wood: 0,
  ...Object.fromEntries(Object.keys(MOUNTAIN_GOODS).map(key => [key, 0])),
});
export const MARKET_ITEMS = Object.freeze({
  ...Object.fromEntries(Object.values(CROPS).map(c=>[c.produceKey,item(c.label,c.unit??'份','sell',c.sellPrice)])),
  streamFish: item('溪鱼', '条', 'sell', 9),
  smallFish: item('小鱼', '条', 'sell', 6),
  ...MOUNTAIN_GOODS,
  rice: item('米', '份', 'buy', 2),
  ...Object.fromEntries(Object.values(CROPS).map(c=>[c.seedKey,item(c.label+'种子','份','buy',c.seedPrice)])),
  wood: item('木料', '份', 'buy', 5),
});
export const REPAIR_COST = Object.freeze({ wood: 2 });

const DAY_MINUTES = 1440;
const FIRST_DAY = 2;
const MARKET_INTERVAL = 3;
const OPEN_MINUTE = 9 * 60;
const CLOSE_MINUTE = 17 * 60;
const MAX_TIME = Number.MAX_SAFE_INTEGER - DAY_MINUTES * (MARKET_INTERVAL + 1);
const validTime = n => Number.isFinite(n) && n >= 0 && n <= MAX_TIME;
const count = n => Number.isSafeInteger(n) && n >= 0;
const record = v => v != null && typeof v === 'object' && !Array.isArray(v);
const fail = reason => ({ ok: false, reason });

export function marketAt(time) {
  if (!validTime(time)) return { open: false, sessionDay: null, opensAt: null, closesAt: null, nextOpenAt: null };
  const day = Math.floor(time / DAY_MINUTES) + 1;
  const isMarketDay = day >= FIRST_DAY && (day - FIRST_DAY) % MARKET_INTERVAL === 0;
  const minutesToday = time % DAY_MINUTES;
  const open = isMarketDay && minutesToday >= OPEN_MINUTE && minutesToday < CLOSE_MINUTE;
  const daysFromFirst = Math.max(0, day - FIRST_DAY);
  let sessionDay = FIRST_DAY + Math.ceil(daysFromFirst / MARKET_INTERVAL) * MARKET_INTERVAL;
  if (isMarketDay && minutesToday >= CLOSE_MINUTE) sessionDay += MARKET_INTERVAL;
  const dayStart = (sessionDay - 1) * DAY_MINUTES;
  const opensAt = dayStart + OPEN_MINUTE;
  const closesAt = dayStart + CLOSE_MINUTE;
  return { open, sessionDay, opensAt, closesAt, nextOpenAt: opensAt + (open ? MARKET_INTERVAL * DAY_MINUTES : 0) };
}

export function restoreMarket(raw) {
  return { stoolFixed: raw?.stoolFixed === true };
}

// 只保留这次打开的报价。取消、离开或读档后，旧按钮不能再次成交。
const activeQuotes = new WeakMap();

function validate(state, spec, key, quantity) {
  if (!record(state?.market) || !record(state.inventory) || !count(state.money)) return fail('invalid_state');
  if (!Number.isSafeInteger(quantity) || quantity < 1) return fail('invalid_quantity');
  const total = spec.price * quantity;
  if (!Number.isSafeInteger(total)) return fail('invalid_quantity');
  const inBag = state.inventory[key];
  if (!count(inBag)) return fail('invalid_stock');
  if (spec.mode === 'sell' && inBag < quantity) return fail('not_enough_stock');
  if (spec.mode === 'buy' && state.money < total) return fail('not_enough_money');
  const selling = spec.mode === 'sell';
  const quantityLeft = inBag + (selling ? -quantity : quantity);
  const money = state.money + (selling ? total : -total);
  if (!count(quantityLeft) || !count(money)) return fail('overflow');
  return { ok: true, total, quantityLeft, money };
}

export function quoteMarket(state, mode, itemKey, gameTime, quantity = 1) {
  const schedule = marketAt(gameTime);
  if (!schedule.open) return fail('closed');
  const spec = typeof itemKey === 'string' && Object.hasOwn(MARKET_ITEMS, itemKey) ? MARKET_ITEMS[itemKey] : null;
  if (!spec || spec.mode !== mode) return fail('invalid_item');
  const result = validate(state, spec, itemKey, quantity);
  if (!result.ok) return result;
  const quote = Object.freeze({ mode, key: itemKey, label: spec.label, unit: spec.unit, price: spec.price,
    quantity, total: result.total, openedAt: gameTime });
  activeQuotes.set(state.market, quote);
  return { ok: true, quote };
}

export function confirmMarket(state, quote) {
  if (!record(state?.market) || !quote || activeQuotes.get(state.market) !== quote) return fail('expired');
  const spec = MARKET_ITEMS[quote.key];
  if (!spec || spec.price !== quote.price || spec.mode !== quote.mode) return fail('expired');
  const result = validate(state, spec, quote.key, quote.quantity);
  if (!result.ok) return result;
  if (result.total !== quote.total) return fail('expired');
  activeQuotes.delete(state.market);
  state.inventory[quote.key] = result.quantityLeft;
  state.money = result.money;
  return { ok: true, quote, money: result.money, quantityLeft: result.quantityLeft };
}

export function cancelMarketQuote(state, quote) {
  if (!record(state?.market) || (quote !== undefined && activeQuotes.get(state.market) !== quote)) return false;
  return activeQuotes.delete(state.market);
}

export function repairStool(state) {
  if (!record(state?.market) || !record(state.inventory) || !count(state.inventory.wood)) return fail('invalid_state');
  if (state.market.stoolFixed) return fail('already_fixed');
  if (state.inventory.wood < REPAIR_COST.wood) return fail('not_enough_wood');
  state.inventory.wood -= REPAIR_COST.wood;
  state.market.stoolFixed = true;
  return { ok: true, woodLeft: state.inventory.wood };
}
