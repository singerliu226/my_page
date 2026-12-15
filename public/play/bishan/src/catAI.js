// 猫管家的"建议与执行"接口（v2）
//
// 位置关系：
//   模型/规则只负责"提议"（propose）。真实改动一律经 validate → apply，在游戏内二次校验。
//   客户端不持有长期密钥：本模块只接受一个短期令牌 endpoint（由服务端换取），默认没有 endpoint。
//
// 三条硬约束（自检里逐条验）：
//   1. 上下文版本按"任务 + 库存 + 布局"算，不按每秒时钟；同样的局面 → 同样的 contextVersion。
//   2. 网络失败 / 401 / 无效 JSON / 过期提案 → 不产生任何副作用，不出现"做好了"这类完成台词。
//   3. 同一动作重复提交按 actionId 去重：不重复扣料，不产出第二份。

export const CAT_ACTIONS = ['cook.handover', 'cook.takeBack'];

const ACTIONS = {
  'cook.handover': { label: '接手看锅', needs: (ctx) => ctx.pot.owner === 'player' && ctx.pot.active && !ctx.pot.blocked },
  'cook.takeBack': { label: '把锅还给你', needs: (ctx) => ctx.pot.owner === 'cat' && ctx.pot.active },
};

/** 32 位 FNV-1a，够做版本指纹 */
export function hash32(str) {
  let h = 0x811c9dc5;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 0x01000193) >>> 0;
  }
  return h.toString(16).padStart(8, '0');
}

/**
 * 从游戏状态生成猫管家读得懂的上下文。
 * snapshot 里只取它真需要的字段；版本只由任务、库存、布局决定。
 */
export function buildCatContext(snapshot, extra = {}) {
  const pot = snapshot?.pot || {};
  const inv = snapshot?.inventory || {};
  const furniture = (snapshot?.world?.furniture || []).map((f) => `${f.id}@${f.x},${f.z},${f.rot}`).join('|');
  const door = snapshot?.world?.door?.wallSegId || '-';
  const layoutVersion = extra.layoutVersion || `L${hash32(`${door};${furniture}`)}`;
  const taskVersion = `T${hash32(`${pot.jobId || '-'}:${pot.recipeId || '-'}:${pot.stage || 0}:${pot.owner || 'none'}:${pot.delivered ? 1 : 0}:${pot.actSeq || 0}`)}`;
  const invVersion = `I${hash32(`${inv.rice || 0}:${inv.egg || 0}:${inv.friedRice || 0}:${inv.friedRiceOk || 0}:${inv.tomato || 0}:${inv.tomatoEgg || 0}:${inv.streamFish || 0}:${inv.stewedFish || 0}`)}`;
  const contextVersion = `${taskVersion}-${invVersion}-${layoutVersion}`;
  return {
    contextVersion, taskVersion, invVersion, layoutVersion,
    // 时段用小时桶，不用秒：同一小时内提问，版本不变
    hourBucket: Math.floor((snapshot?.gameTime || 0) / 60),
    clockText: extra.clockText || null,
    location: snapshot?.location || 'yard',
    pot: {
      jobId: pot.jobId || null,
      recipeId: pot.recipeId || null,
      recipeName: extra.recipeName || null,
      stage: pot.stage || 0,
      owner: pot.owner || 'none',
      phase: pot.phase || 'idle',
      active: !!(pot.jobId && !pot.delivered && pot.stage < 4),
      delivered: !!pot.delivered,
      blocked: !!pot.blocked,
      progressMin: +(pot.progressMin || 0).toFixed(1),
      actSeq: pot.actSeq || 0,
      minutesToFinish: extra.minutesToFinish ?? null,
    },
    inventory: {
      rice: inv.rice || 0, egg: inv.egg || 0,
      friedRice: inv.friedRice || 0, friedRiceOk: inv.friedRiceOk || 0,
      tomato: inv.tomato || 0, tomatoEgg: inv.tomatoEgg || 0,
      streamFish: inv.streamFish || 0, stewedFish: inv.stewedFish || 0,
    },
    money: snapshot?.money || 0,
    cat: { x: snapshot?.cat?.x ?? 0, z: snapshot?.cat?.z ?? 0, reachable: !!extra.catReachable, atStove: !!extra.catAtStove },
    stove: extra.stove || null,
    market: extra.market || null,
  };
}

export function describeContext(ctx) {
  const lines = [
    `上下文版本 ${ctx.contextVersion}`,
    `  任务 ${ctx.taskVersion} · 库存 ${ctx.invVersion} · 布局 ${ctx.layoutVersion}`,
    `锅：${ctx.pot.jobId ? `${ctx.pot.recipeName || ctx.pot.jobId} 阶段${ctx.pot.stage}/4 ${ctx.pot.owner}/${ctx.pot.phase}` : '空'}`,
    `猫：(${ctx.cat.x.toFixed(2)}, ${ctx.cat.z.toFixed(2)}) ${ctx.cat.atStove ? '在灶台边' : ctx.cat.reachable ? '能走到灶台' : '去不了灶台'}`,
    `库存 米${ctx.inventory.rice} 蛋${ctx.inventory.egg} 番茄${ctx.inventory.tomato} 番茄炒蛋${ctx.inventory.tomatoEgg} 蛋炒饭${ctx.inventory.friedRice} 勉强能吃${ctx.inventory.friedRiceOk}`,
    `鱼篓：溪鱼 ${ctx.inventory.streamFish} 条 · 清炖溪鱼 ${ctx.inventory.stewedFish} 份`,
  ];
  return lines.join('\n');
}

/** 提议的动作能不能执行：白名单 + 状态前置条件 + 对着当前上下文 */
export function validateCatAction(action, ctx) {
  if (!action || typeof action !== 'object') return { ok: false, reason: 'bad_action' };
  if (!CAT_ACTIONS.includes(action.type)) return { ok: false, reason: 'not_whitelisted' };
  if (action.contextVersion !== ctx.contextVersion) return { ok: false, reason: 'stale_context' };
  if (action.actSeq !== undefined && action.actSeq !== (ctx.pot.actSeq ?? 0)) return { ok: false, reason: 'stale_action' };
  if (action.jobId && ctx.pot.jobId && action.jobId !== ctx.pot.jobId) return { ok: false, reason: 'job_mismatch' };
  if (!ctx.pot.active) return { ok: false, reason: 'no_active_job' };
  const needs = ACTIONS[action.type].needs;
  if (!needs(ctx)) return { ok: false, reason: 'precondition' };
  return { ok: true, reason: null };
}

/**
 * 执行。api 由 game.js 注入：{ handover(actionId), takeBack(actionId), ledgerHas(key) }
 * actionId 只由 任务 + 动作 决定，重复提交自然去重。
 */
export function applyCatAction(action, ctx, api) {
  // 去重先于上下文校验：同一份提议（同一个 actionId）重复提交，无论局面已经走远不，都只算执行过一次
  const jobId = action?.jobId || ctx.pot.jobId;
  const actSeq = action?.actSeq ?? ctx.pot.actSeq ?? 0;
  const actionId = `${jobId}:${actSeq}:${action?.type}`;
  if (api.ledgerHas(`${jobId}:act:${actionId}`)) {
    return { applied: false, deduped: true, reason: 'already_applied', actionId };
  }
  const v = validateCatAction(action, ctx);
  if (!v.ok) return { applied: false, deduped: false, reason: v.reason, actionId };
  const res = action.type === 'cook.handover' ? api.handover(actionId) : api.takeBack(actionId);
  if (!res || res.ok === false) return { applied: false, deduped: false, reason: res?.reason || 'rejected_by_game', actionId };
  // 游戏内是唯一裁决方：它按 actionId 记账，重复提交返回 deduped
  return { applied: !res.deduped, deduped: !!res.deduped, reason: res.deduped ? 'already_applied' : null, actionId, pot: res.pot };
}

/** 只认服务端地址；没有 endpoint 就是没接通，不做任何网络请求 */
export const CAT_ENDPOINT = null; // 例如 'https://<你自己的后端>/api/cat/propose'（短期令牌由页面注入）

/**
 * 请求一次建议。任何失败都返回 { status, reason }，绝不改游戏状态。
 * opts.mock: 自检用，直接喂一段响应，不发网络请求。
 */
export async function requestProposal(ctx, opts = {}) {
  const url = opts.url ?? CAT_ENDPOINT;
  if (opts.mock) return parseProposal(opts.mock, ctx);

  if (!url) return { status: 'unavailable', reason: 'no_endpoint', proposal: null };
  const fetchImpl = opts.fetchImpl || (typeof fetch === 'function' ? fetch : null);
  if (!fetchImpl) return { status: 'unavailable', reason: 'no_fetch', proposal: null };

  const body = {
    contextVersion: ctx.contextVersion,
    task: { jobId: ctx.pot.jobId, recipeId: ctx.pot.recipeId, stage: ctx.pot.stage, owner: ctx.pot.owner, phase: ctx.pot.phase, blocked: ctx.pot.blocked },
    inventory: ctx.inventory,
    cat: ctx.cat,
    hourBucket: ctx.hourBucket,
    allow: CAT_ACTIONS,
  };
  const ctrl = typeof AbortController === 'function' ? new AbortController() : null;
  const timer = ctrl ? setTimeout(() => ctrl.abort(), opts.timeoutMs || 6000) : null;
  let res;
  try {
    res = await fetchImpl(url, {
      method: 'POST',
      headers: { 'content-type': 'application/json', ...(opts.token ? { authorization: `Bearer ${opts.token}` } : {}) },
      body: JSON.stringify(body),
      signal: ctrl ? ctrl.signal : undefined,
    });
  } catch (e) {
    if (timer) clearTimeout(timer);
    return { status: 'network_error', reason: e?.name || 'fetch_failed', proposal: null };
  }
  if (timer) clearTimeout(timer);
  if (!res || !res.ok) return { status: 'http_error', reason: res ? `HTTP ${res.status}` : 'no_response', proposal: null };
  let text;
  try { text = await res.text(); } catch (e) { return { status: 'network_error', reason: 'read_failed', proposal: null }; }
  return parseProposal(text, ctx);
}

/** 解析模型给的响应；形状不对、过期、动作不在白名单 → 一律 rejected，无副作用 */
export function parseProposal(raw, ctx) {
  let json;
  try { json = typeof raw === 'string' ? JSON.parse(raw) : raw; }
  catch { return { status: 'rejected', reason: 'invalid_json', proposal: null }; }
  if (!json || typeof json !== 'object') return { status: 'rejected', reason: 'invalid_json', proposal: null };
  if (!json.action || typeof json.action.type !== 'string') return { status: 'rejected', reason: 'invalid_schema', proposal: null };
  if (json.contextVersion !== ctx.contextVersion) return { status: 'rejected', reason: 'expired', proposal: null };
  if (!CAT_ACTIONS.includes(json.action.type)) return { status: 'rejected', reason: 'not_whitelisted', proposal: null };
  const action = { type: json.action.type, jobId: json.action.jobId || ctx.pot.jobId, actSeq: json.actSeq ?? ctx.pot.actSeq ?? 0 };
  const check = validateCatAction({ ...action, contextVersion: json.contextVersion }, ctx);
  if (!check.ok) return { status: 'rejected', reason: check.reason, proposal: null };
  return {
    status: 'ok',
    reason: null,
    proposal: { action, contextVersion: json.contextVersion, note: typeof json.note === 'string' ? json.note.slice(0, 120) : '' },
  };
}

/** 自检用的显式模拟响应：与真实接口同一套解析 */
export const SIMULATED = {
  ok: (ctx) => JSON.stringify({
    contextVersion: ctx.contextVersion,
    actSeq: ctx.pot.actSeq,
    action: { type: 'cook.handover', jobId: ctx.pot.jobId },
    note: '锅里还热着，我来看。',
  }),
  expired: (ctx) => JSON.stringify({
    contextVersion: `${ctx.contextVersion}-old`,
    action: { type: 'cook.handover', jobId: ctx.pot.jobId },
    note: '我接手。',
  }),
  malformed: () => '{"contextVersion": ',
  unauthorized: () => { const e = new Error('401'); e.status = 401; return e; },
  network: () => { const e = new Error('Failed to fetch'); e.name = 'TypeError'; return e; },
};
