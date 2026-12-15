// 存档（v2 重写）
//
// 规则：
// 1. 每次写入先在"请求写入的那一刻"同步做一次不可变深拷贝（deepClone + deepFreeze），
//    之后异步的 IndexedDB 事务即使变慢，也不会读到被游戏继续修改的对象。（修复：浅复制被异步期间改动）
// 2. 库存、锅、账本、房屋等全部在同一个 data 对象里、同一个 IndexedDB 事务里写；localStorage 退化路径写的是同一份快照。
// 3. 两个后端各自记录真实成功/失败。全部失败时：不递增版本、不回调 onPersist、状态标记 failed + pendingRetry，
//    失败的那份快照留着等重试；内存里的游戏状态不受影响。（修复：失败仍报 backend=localStorage、假报已保存）
// 4. 写入串行排队（同一时刻只有一个事务），saveVersion 在真正开始写的时候才分配，避免两次写入抢同一版号。
// 5. 读取时按 saveVersion 最大、同版本看 savedAt、再看后端优先级选取，保证恢复的一致性。

export const SCHEMA = 3;
const DB_NAME = 'bishan';
const STORE = 'saves';
const KEY = 'main';
const LS_KEY = 'bishan_save_v2';
const LS_KEY_LEGACY = 'bishan_save_v1';
const OPEN_TIMEOUT_MS = 5000;

const errName = (e) => {
  if (!e) return 'unknown';
  return e.name ? `${e.name}${e.message ? `: ${e.message}` : ''}` : String(e);
};

/** 深拷贝（只保留 JSON 可表达的值；Map/Set/函数丢掉，不让引用进异步窗口） */
export function deepClone(v, seen = new Map()) {
  if (v === null || typeof v !== 'object') return v;
  if (seen.has(v)) return seen.get(v);
  if (Array.isArray(v)) {
    const out = [];
    seen.set(v, out);
    for (const x of v) out.push(deepClone(x, seen));
    return out;
  }
  const out = {};
  seen.set(v, out);
  for (const k of Object.keys(v)) {
    const x = v[k];
    if (typeof x === 'function' || typeof x === 'undefined') continue;
    out[k] = deepClone(x, seen);
  }
  return out;
}

export function deepFreeze(v, seen = new Set()) {
  if (!v || typeof v !== 'object' || seen.has(v)) return v;
  seen.add(v);
  for (const k of Object.keys(v)) deepFreeze(v[k], seen);
  return Object.freeze(v);
}

let dbPromise = null;
/**
 * 打开数据库。缓存只保存"进行中或成功"的 Promise：
 * 任何失败（同步抛错、onerror、onblocked、超时）都在 catch 里按身份清掉缓存，
 * 下次调用会重新 indexedDB.open，而不是沿用旧的拒绝 Promise。
 */
function openDb() {
  if (dbPromise) return dbPromise;
  const p = new Promise((resolve, reject) => {
    if (!('indexedDB' in window) || !window.indexedDB) { reject(new Error('no indexedDB')); return; }
    let settled = false;
    const done = (fn, v) => { if (settled) return; settled = true; clearTimeout(timer); fn(v); };
    const timer = setTimeout(() => done(reject, new Error('indexedDB open timeout')), OPEN_TIMEOUT_MS);
    let req;
    try { req = indexedDB.open(DB_NAME, 1); } catch (e) { done(reject, e); return; }
    req.onupgradeneeded = () => { try { req.result.createObjectStore(STORE); } catch {} };
    req.onsuccess = () => {
      const db = req.result;
      // 连接被浏览器关闭或版本变化时，也让缓存失效
      db.onclose = () => { if (dbPromise === p) dbPromise = null; };
      db.onversionchange = () => { try { db.close(); } catch {} if (dbPromise === p) dbPromise = null; };
      done(resolve, db);
    };
    req.onerror = () => done(reject, req.error || new Error('indexedDB open error'));
    req.onblocked = () => done(reject, new Error('indexedDB blocked'));
  });
  dbPromise = p;
  p.catch(() => { if (dbPromise === p) dbPromise = null; });
  return p;
}

async function idbGet() {
  const db = await openDb();
  return new Promise((resolve, reject) => {
    let tx;
    try { tx = db.transaction(STORE, 'readonly'); } catch (e) { return reject(e); }
    const r = tx.objectStore(STORE).get(KEY);
    r.onsuccess = () => resolve(r.result || null);
    r.onerror = () => reject(r.error);
  });
}

/** 恢复时版本大者优先，其次是写入时间，再同则选 IndexedDB。 */
export async function readSavedGame() {
  let indexed = null, local = null;
  try { local = JSON.parse(localStorage.getItem(LS_KEY) || 'null'); } catch {}
  if (!local) { try { local = JSON.parse(localStorage.getItem(LS_KEY_LEGACY) || 'null'); } catch {} }
  try { indexed = await idbGet(); } catch {}
  const valid = save => save && typeof save.schema === 'number' && save.schema <= SCHEMA;
  const preferred = (a, b) => {
    const version = (a.saveVersion || 0) - (b.saveVersion || 0);
    return version > 0 || (version === 0 && (a.savedAt || 0) > (b.savedAt || 0));
  };
  const preferLocal = valid(local) && (!valid(indexed) || preferred(local, indexed));
  if (preferLocal) return { data: local, backend: 'localStorage' };
  return valid(indexed) ? { data: indexed, backend: 'indexedDB' } : null;
}

/** 单次原子事务：整份存档（含库存/锅/账本）一次 put，不做多次读改写 */
async function idbPut(value, key = KEY) {
  const db = await openDb();
  return new Promise((resolve, reject) => {
    let tx;
    try { tx = db.transaction(STORE, 'readwrite'); } catch (e) { return reject(e); }
    try { tx.objectStore(STORE).put(value, key); } catch (e) { return reject(e); }
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error || new Error('transaction error'));
    tx.onabort = () => reject(tx.error || new Error('transaction aborted'));
  });
}

/** 删除主存档：返回真实结果，不吞错误 */
async function idbDelete(key = KEY) {
  try {
    const db = await openDb();
    await new Promise((resolve, reject) => {
      let tx;
      try { tx = db.transaction(STORE, 'readwrite'); } catch (e) { return reject(e); }
      try { tx.objectStore(STORE).delete(key); } catch (e) { return reject(e); }
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error || new Error('delete error'));
      tx.onabort = () => reject(tx.error || new Error('delete aborted'));
    });
    return { ok: true, error: null };
  } catch (e) {
    return { ok: false, error: errName(e) };
  }
}

/** 把一份原始存档原样备份到独立键（LS 与 IDB 各试一次），返回两边的真实结果 */
export async function backupRaw(raw, tag) {
  const key = `bishan_backup_${tag}`;
  const out = { key, localStorage: { ok: false, error: null }, indexedDB: { ok: false, error: null } };
  try { localStorage.setItem(key, JSON.stringify(raw)); out.localStorage.ok = true; }
  catch (e) { out.localStorage.error = errName(e); }
  try { await idbPut(raw, key); out.indexedDB.ok = true; }
  catch (e) { out.indexedDB.error = errName(e); }
  out.ok = out.localStorage.ok || out.indexedDB.ok;
  return out;
}

/**
 * serialize(): 返回当前存档内容（可以带引用，这里会立刻深拷贝）
 * onPersist(info): 至少一个后端真的写成功时调
 * onError(status): 两个后端都写失败时调（没有 onPersist）
 */
export function createSaver({ serialize, onPersist, onError, throttleMs = 1500, retryDelays = [400, 1500, 4000, 10000] }) {
  let timer = null;
  let retryTimer = null;
  let version = 0;
  let enabled = false;
  let last = null;
  let pending = null;          // 等待写入（或等待重试）的那份不可变快照
  let chain = Promise.resolve();
  let retryCount = 0;
  let epoch = 0;               // 清档计数器：清档前发出的写入不能把旧档写回去

  let status = {
    ok: null, phase: 'idle', version: 0, savedAt: null,
    backends: { localStorage: { ok: null, error: null }, indexedDB: { ok: null, error: null } },
    error: null, degraded: false, pendingRetry: false, retryCount: 0,
  };
  const emitStatus = (next) => { status = { ...status, ...next }; return status; };

  /** 请求写入：同步冻结一份快照，然后排队 */
  // 每份快照都记下请求时的 epoch：clear 之后，clear 之前请求的快照一律作废
  const requestWrite = (reason = 'commit') => {
    if (!enabled) return Promise.resolve(null);
    pending = { snapshot: deepFreeze(deepClone(serialize() || {})), reason, at: Date.now(), epoch };
    chain = chain.then(drain);
    return chain;
  };

  async function drain() {
    if (!pending || !enabled) return last;
    const entry = pending;
    pending = null;
    if (entry.epoch !== epoch) return null;            // 清档前的快照：直接丢弃，不重排、不重试
    const res = await persist(entry);
    if (!res) {
      if (entry.epoch !== epoch) return null;          // 写的过程中被清档：丢弃
      // 全失败：保留快照等重试；期间若来了更新的快照，用更新的
      if (!pending) pending = entry;
      scheduleRetry();
    }
    return res;
  }

  async function persist(entry) {
    const ep = epoch;
    emitStatus({ phase: 'saving' });
    // 版本在真正开始写时分配，避免两次写入抢同一个 saveVersion
    const saveVersion = version + 1;
    const data = deepFreeze({
      ...deepClone(entry.snapshot),
      schema: SCHEMA,
      saveVersion,
      savedAt: Date.now(),
      reason: entry.reason,
    });
    const backends = {
      localStorage: { ok: false, error: null },
      indexedDB: { ok: false, error: null },
    };
    // 同步写一份 localStorage：页面被立刻关掉时也能落一份
    try { localStorage.setItem(LS_KEY, JSON.stringify(data)); backends.localStorage.ok = true; }
    catch (e) { backends.localStorage.error = errName(e); }
    // 异步写 IndexedDB（网络请求不会插进这个事务；这里没有网络请求）
    try { await idbPut(data); backends.indexedDB.ok = true; }
    catch (e) { backends.indexedDB.error = errName(e); }

    if (ep !== epoch) {
      // 写入期间有人调了 clear：这次不算保存。删除由排在它后面的 clear 步骤完成，
      // 这里不动后端，避免误删 clear 之后的新写入。
      return null;
    }
    if (!backends.localStorage.ok && !backends.indexedDB.ok) {
      // 两个都失败：不算保存成功
      const st = emitStatus({
        ok: false, phase: 'failed', version, savedAt: last?.savedAt ?? null,
        backends, error: 'IndexedDB 和本地存储都写不进去', degraded: true,
        pendingRetry: true, retryCount,
      });
      onError?.(st);
      return null;
    }

    version = saveVersion;
    const both = backends.indexedDB.ok && backends.localStorage.ok;
    last = {
      saveVersion,
      savedAt: data.savedAt,
      backend: both ? 'indexedDB+localStorage' : (backends.indexedDB.ok ? 'indexedDB' : 'localStorage'),
      degraded: !both,
      data,
      backends,
    };
    retryCount = 0;
    emitStatus({
      ok: true, phase: 'saved', version, savedAt: data.savedAt, backends,
      error: backends.indexedDB.error || backends.localStorage.error || null,
      degraded: !both, pendingRetry: false, retryCount: 0,
    });
    onPersist?.(last);
    return last;
  }

  function scheduleRetry() {
    if (retryTimer || retryCount >= retryDelays.length) {
      if (retryCount >= retryDelays.length) emitStatus({ pendingRetry: true, phase: 'failed', note: '重试用完，仍可手动重试' });
      return;
    }
    const delay = retryDelays[retryCount];
    retryCount += 1;
    emitStatus({ pendingRetry: true, retryCount });
    const ep = epoch;
    retryTimer = setTimeout(() => {
      retryTimer = null;
      if (ep !== epoch) return;                        // 安排之后被清档：这次重试作废
      chain = chain.then(drain);
    }, delay);
  }

  /** 清档步骤：排在写队列里执行，之前的写都已结束，之后的写排在它后面 */
  async function doClear() {
    const res = { localStorage: { ok: true, error: null }, indexedDB: { ok: false, error: null } };
    for (const k of [LS_KEY, LS_KEY_LEGACY]) {
      try { localStorage.removeItem(k); }
      catch (e) { res.localStorage = { ok: false, error: errName(e) }; }
    }
    res.indexedDB = await idbDelete();
    last = null;
    version = 0;
    retryCount = 0;
    const ok = res.localStorage.ok && res.indexedDB.ok;
    emitStatus({
      ok: ok ? null : false, phase: ok ? 'cleared' : 'clear_failed', version: 0, savedAt: null,
      pendingRetry: false, error: ok ? null : `清档没有完全成功：${res.indexedDB.error || res.localStorage.error}`,
      backends: { localStorage: res.localStorage, indexedDB: res.indexedDB },
    });
    return { ok, ...res };
  }

  return {
    /** 所有改状态的操作都调它：标脏，throttleMs 内落盘（节流，不重置计时） */
    commit(reason = 'commit') {
      if (!enabled) return;
      if (timer) return;
      timer = setTimeout(() => { timer = null; requestWrite(reason); }, throttleMs);
    },
    /** 立刻写并等到落盘结果（失败时返回 null，状态在 get status() 里） */
    async flush(reason = 'flush') {
      if (!enabled) return null;
      if (timer) { clearTimeout(timer); timer = null; }
      const p = requestWrite(reason);
      const r = await p;
      await chain;
      return r || null;
    },
    /** 手动重试失败的那次写入 */
    async retry(reason = 'retry') {
      if (!enabled) return null;
      if (pending) {
        chain = chain.then(drain);
        await chain;
        return last && status.ok !== false ? last : null;
      }
      return this.flush(reason);
    },
    enable(v) { enabled = !!v; },
    setVersion(v) { version = Number(v) || 0; },
    get last() { return last; },
    get status() { return status; },
    /** 统一的恢复选取：版本大者优先；同版本比写入时间；再同则 IndexedDB 优先 */
    async load(snapshot = readSavedGame()) {
      const selection = await snapshot;
      const best = selection?.data || null;
      if (best) {
        version = best.saveVersion || 0;
        last = { saveVersion: best.saveVersion, savedAt: best.savedAt, backend: selection.backend, data: best, degraded: best.schema !== SCHEMA };
        emitStatus({ ok: true, phase: 'loaded', version, savedAt: best.savedAt, error: null });
      }
      return best;
    },
    /** 清档：作废之前的快照与重试，把删除排进写队列；返回两后端的真实删除结果 */
    async clear() {
      epoch += 1;
      if (timer) { clearTimeout(timer); timer = null; }
      if (retryTimer) { clearTimeout(retryTimer); retryTimer = null; }
      pending = null;
      const step = chain.then(doClear);
      chain = step.then(() => null, () => null);
      return step;
    },
  };
}
