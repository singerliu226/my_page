import { MEAL_TIERS } from './kitchenLife.js';

export const CAT_DUTIES = Object.freeze([
  Object.freeze({ id:'sweep', at:7 * 60, title:'扫檐下', seconds:3 }),
  Object.freeze({ id:'water', at:7 * 60, title:'浇菜', seconds:2.4 }),
  Object.freeze({ id:'setTable', at:7 * 60, title:'摆碗筷', seconds:1.6 }),
]);
export const CAT_MEALS = Object.freeze([
  Object.freeze({ id:'lunch', title:'午饭', at:12 * 60, recipes:Object.freeze(['friedRice','tomatoEgg']) }),
  Object.freeze({ id:'dinner', title:'晚饭', at:18 * 60, recipes:Object.freeze(['tomatoEgg','friedRice']) }),
]);

const DAY = 1440;
const statuses = new Set(['scheduled','cooking','carrying','served','skipped']);
const answers = new Set(['home','asking','yes','no']);
const reasons = new Set(['ingredients','declined','unanswered','expired','disabled']);
const isBound = status => status === 'cooking' || status === 'carrying';
const validJobId = id => typeof id === 'string' && /^[a-z0-9_-]{1,96}$/i.test(id);

export const catDay = time => Math.floor(time / DAY);
export const catMinute = time => ((time % DAY) + DAY) % DAY;
export const catBedtime = time => catMinute(time) >= 22 * 60 || catMinute(time) < 7 * 60;
export const catMealKey = (day,id) => `${day}:${id}`;

function slotFor(day, meal) {
  const mealAt = day * DAY + meal.at;
  return { ...meal, key:catMealKey(day,meal.id), opensAt:mealAt - 15, closesAt:mealAt + 75 };
}

function slotByKey(key) {
  if (typeof key !== 'string') return null;
  const match = /^(0|[1-9][0-9]*):(lunch|dinner)$/.exec(key);
  if (!match) return null;
  const day = Number(match[1]);
  return Number.isSafeInteger(day * DAY) ? slotFor(day, CAT_MEALS.find(m => m.id === match[2])) : null;
}

export function catMealWindow(time) {
  if (!Number.isFinite(time) || time < 0) return null;
  const minute = catMinute(time);
  const meal = CAT_MEALS.find(m => minute >= m.at - 15 && minute < m.at + 75);
  return meal ? { ...slotFor(catDay(time), meal), atTable:minute >= meal.at } : null;
}

function readPlate(raw) {
  if (!validJobId(raw?.jobId) || !slotByKey(raw?.key) || !Object.hasOwn(MEAL_TIERS,raw.output)) return null;
  return {jobId:raw.jobId, key:raw.key, output:raw.output};
}

export function restoreCatRoutine(raw, time) {
  const day = catDay(time);
  const routinesDay = raw?.choreDay === day ? day : -1;
  const chores = {};
  if (routinesDay === day) {
    for (const {id} of CAT_DUTIES) {
      if (['done','skipped'].includes(raw.chores?.[id])) chores[id] = raw.chores[id];
    }
  }
  const carry = readPlate(raw?.carry), table = readPlate(raw?.table);
  const meals = {};
  const boundJobs = new Set();
  for (const [key, plan] of Object.entries(raw?.meals ?? {})) {
    const slot = slotByKey(key);
    if (!slot || slot.opensAt > time || !statuses.has(plan?.status) || !answers.has(plan.answer)) continue;
    const from = catDay(slot.opensAt);
    if (from < day - 1 && !isBound(plan.status) && table?.key !== key) continue;
    const jobId = validJobId(plan.jobId) ? plan.jobId
      : plan.status === 'carrying' && carry?.key === key ? carry.jobId
      : plan.status === 'served' && table?.key === key ? table.jobId : null;
    const active = isBound(plan.status);
    const invalidLink = active && (!jobId || boundJobs.has(jobId)
      || (plan.status === 'carrying' && (carry?.key !== key || carry.jobId !== jobId)));
    if (active && !invalidLink) boundJobs.add(jobId);
    meals[key] = {
      status:invalidLink ? 'skipped' : plan.status,
      answer:plan.answer,
      asked:plan.asked === true || plan.answer !== 'home',
      reason:invalidLink ? 'expired' : reasons.has(plan.reason) ? plan.reason : null,
      jobId:invalidLink ? null : jobId,
    };
  }
  const routine = {
    choreDay:routinesDay, chores, meals,
    carry:carry && meals[carry.key]?.status === 'carrying' && meals[carry.key].jobId === carry.jobId ? carry : null,
    table:table && table.jobId !== carry?.jobId && table.key !== carry?.key && slotByKey(table.key).opensAt <= time ? table : null,
  };
  tidyCatRoutine(routine,time);
  return routine;
}

export function tidyCatRoutine(routine,time) {
  const day = catDay(time);
  let changed = false;
  if (routine.choreDay !== day) {
    routine.choreDay = day;
    routine.chores = {};
    changed = true;
  }
  for (const [key, plan] of Object.entries(routine.meals)) {
    const slot = slotByKey(key);
    if (!slot || (catDay(slot.opensAt) < day - 1 && !isBound(plan.status) && routine.table?.key !== key)) {
      delete routine.meals[key];
      changed = true;
    } else if (plan.status === 'scheduled' && time >= slot.closesAt) {
      plan.status = 'skipped';
      plan.reason = plan.answer === 'asking' ? 'unanswered' : plan.reason || 'expired';
      changed = true;
    }
  }
  return changed;
}

export function newCatMeal(home) {
  return {status:'scheduled', answer:home ? 'home' : 'asking', asked:!home, reason:null, jobId:null};
}

export function currentCatMeal(routine,time) {
  const slot = catMealWindow(time);
  const plan = slot && routine.meals[slot.key];
  return plan ? {slot,plan} : null;
}

// 调用方只在前台正常走时调用；读档和跳时不会补发饭单。
export function advanceCatMeal(routine,before,after,home) {
  const slot = catMealWindow(after);
  if (!slot || !(after > before)) return null;
  let plan = routine.meals[slot.key];
  let changed = false, asked = false;
  if (!plan && before < slot.opensAt) {
    plan = routine.meals[slot.key] = newCatMeal(home);
    changed = true;
    asked = !home;
  } else if (plan?.status === 'scheduled' && plan.answer === 'home' && !home) {
    plan.answer = 'asking';
    plan.asked = true;
    changed = true;
    asked = true;
  }
  return plan ? {slot,plan,changed,asked} : null;
}

export function replyCatMeal(routine,key,time,willEat,_home) {
  if (typeof willEat !== 'boolean') return false;
  const active = currentCatMeal(routine,time);
  if (active?.slot.key !== key || active.plan.status !== 'scheduled' || active.plan.answer !== 'asking') return false;
  const {plan} = active;
  plan.answer = willEat ? 'yes' : 'no';
  if (!willEat) {
    plan.status = 'skipped';
    plan.reason = 'declined';
  }
  return true;
}

export function disableCatMeal(routine,time) {
  const active = currentCatMeal(routine,time);
  if (active?.plan.status !== 'scheduled') return false;
  active.plan.status = 'skipped';
  active.plan.reason = 'disabled';
  return true;
}

export function catMealCanStart(routine,key,time,home) {
  const active = currentCatMeal(routine,time);
  return active?.slot.key === key && active.plan.status === 'scheduled' && !active.plan.jobId
    && (active.plan.answer === 'yes' || (active.plan.answer === 'home' && home === true));
}

export function bindCatMeal(routine,key,jobId,time,home) {
  if (!validJobId(jobId) || !catMealCanStart(routine,key,time,home)
    || Object.values(routine.meals).some(plan => plan.jobId === jobId)) return false;
  const plan = routine.meals[key];
  Object.assign(plan,{status:'cooking',jobId,reason:null});
  return true;
}

export function queueCatPlate(routine,key,jobId,output) {
  const plan = routine.meals[key];
  if (routine.carry || plan?.status !== 'cooking' || plan.jobId !== jobId || !Object.hasOwn(MEAL_TIERS,output)) return false;
  routine.carry = {key,jobId,output};
  plan.status = 'carrying';
  return true;
}

export function markCatMealServed(routine,jobId) {
  const plate = routine.carry;
  const plan = plate && routine.meals[plate.key];
  if (plate?.jobId !== jobId || plan?.status !== 'carrying' || plan.jobId !== jobId) return false;
  plan.status = 'served';
  routine.table = plate;
  routine.carry = null;
  return true;
}

export function finishCatMealWithoutPlate(routine,key,jobId) {
  const plan = routine.meals[key];
  if (plan?.status !== 'cooking' || plan.jobId !== jobId) return false;
  plan.status = 'served';
  return true;
}
