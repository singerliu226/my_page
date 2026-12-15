/*
 * OnSolo 游戏参数桥：工程有 engine/variables.json 时，导出脚本把它和 variables.json 一起拷进 build/vN/，
 * 并在网页壳的 head 里引用（html/head_include）；不要改导出配置里的 head_include。
 *
 * 1. 一加载就读同一版本目录里的 variables.json（改参数发新版本时只换这个文件、不重新导出），
 *    游戏里的 OnsoloVariables（templates/onsolo_variables.gd）启动时用 snapshot() 取走，后到的再推给它；
 * 2. 接父页面（AI 游戏的试玩页）postMessage 的 {type: 'onsolo:variables:set', values: {key: value}}，转给游戏；
 *    游戏还没起来时先攒着，游戏注册回调后一次交给它；
 * 3. 游戏加载好参数、改完参数时，经它告诉父页面：
 *    {type: 'onsolo:variables:ready', values}、{type: 'onsolo:variables:applied', keys}。
 * 只认父页面发来的消息；不在框里打开（单独打开游戏）时什么都不发。
 */
(function () {
  'use strict';
  if (window.OnsoloVariablesBridge) return;

  const plain = (value) => value !== null && typeof value === 'object' && !Array.isArray(value);
  // variables.json 每项是 {value, label, control, …}，也可能是只有值的老格式：摊平成 {key: value}
  const flatten = (raw) => {
    const out = {};
    if (!plain(raw)) return out;
    for (const key of Object.keys(raw)) {
      const entry = raw[key];
      out[key] = plain(entry) && Object.prototype.hasOwnProperty.call(entry, 'value') ? entry.value : entry;
    }
    return out;
  };
  const embedded = () => window.parent && window.parent !== window;
  const toParent = (message) => {
    if (!embedded()) return;
    try {
      window.parent.postMessage(message, '*');
    } catch (error) {
      console.warn('[onsolo-variables] 发给父页面失败', error);
    }
  };

  let file = { settled: false, values: {} };
  let callback = null;
  let pending = null; // 游戏注册回调之前收到的新值（后到的盖掉先到的）

  // 交给游戏：总在下一个事件循环里调，不在游戏自己调进来的那次调用里回调它
  const deliver = (kind, values) => {
    if (!callback) return false;
    const payload = JSON.stringify({ kind, values });
    setTimeout(() => {
      try {
        callback(payload);
      } catch (error) {
        console.warn('[onsolo-variables] 交给游戏失败', error);
      }
    }, 0);
    return true;
  };

  fetch('variables.json')
    .then((response) => (response.ok ? response.json() : {}))
    .catch(() => ({}))
    .then((raw) => {
      file = { settled: true, values: flatten(raw) };
      deliver('file', file.values);
    });

  window.addEventListener('message', (event) => {
    if (!embedded() || event.source !== window.parent) return;
    const data = event.data;
    if (!plain(data) || data.type !== 'onsolo:variables:set' || !plain(data.values)) return;
    if (!deliver('set', data.values)) pending = Object.assign(pending || {}, data.values);
  });

  window.OnsoloVariablesBridge = {
    /** 游戏启动时取：版本目录里的 variables.json 读好了没有、摊平后的值 */
    snapshot: () => JSON.stringify(file),
    /** 游戏注册接收消息的回调（JavaScriptBridge.create_callback 的返回值），攒着的新值这时交给它 */
    register: (fn) => {
      callback = fn;
      if (pending) {
        const values = pending;
        pending = null;
        deliver('set', values);
      }
    },
    /** 游戏加载好参数：告诉父页面现在的值 */
    ready: (valuesJson) => toParent({ type: 'onsolo:variables:ready', values: JSON.parse(valuesJson) }),
    /** 游戏收下了页面发来的新值 */
    applied: (keysJson) => toParent({ type: 'onsolo:variables:applied', keys: JSON.parse(keysJson) }),
  };
})();
