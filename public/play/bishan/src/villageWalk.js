// The route renderer shares the game origin. The house owns the clock and save.
export const WALK_START = -8.65;
const WALK_END = 31.35;

export function restoreVillageWalk(value) {
  if (!Number.isFinite(value?.x) || value.x < WALK_START || value.x > WALK_END) return null;
  return {
    x: value.x,
    heading: value.heading === -1 ? -1 : 1,
    enteredField: value.enteredField === true,
  };
}

export function mountVillageWalk({ getPosition, getWorld, onPosition, onExit, onSleep, onError }) {
  const layer = document.createElement('section');
  layer.className = 'bs-village-walk';
  layer.setAttribute('aria-label', '老墙巷与河湾大田');
  const frame = document.createElement('iframe');
  frame.title = '老墙巷与河湾大田';
  frame.allow = 'autoplay';
  frame.tabIndex = -1;
  frame.hidden = true;
  const loading = document.createElement('div');
  loading.className = 'bs-village-loading';
  const line = document.createElement('p');
  line.setAttribute('role', 'status');
  line.textContent = '正在打开巷口…';
  const back = document.createElement('button');
  back.type = 'button';
  back.textContent = '回院子';
  loading.append(line, back);
  layer.append(frame, loading);
  document.body.append(layer);
  const main = document.getElementById('app');
  let ready = false;
  let closed = false;

  function announceError() {
    if (ready || closed) return;
    line.textContent = '巷口暂时打不开。可以回院子再试。';
    onError();
  }
  const timeout = window.setTimeout(announceError, 12000);
  const isSource = (source) => !closed && source === frame.contentWindow;
  const api = {
    read(source) {
      if (!isSource(source)) return null;
      return { position: getPosition(), ...getWorld() };
    },
    ready(source) {
      if (!isSource(source)) return false;
      ready = true;
      clearTimeout(timeout);
      frame.hidden = false;
      loading.hidden = true;
      if (!layer.hidden) frame.focus();
      return true;
    },
    update(source, position, distance, checkpoint) {
      if (!isSource(source) || !ready) return false;
      const safe = restoreVillageWalk(position);
      if (!safe || !Number.isFinite(distance) || distance < 0 || distance > 0.3) return false;
      onPosition(safe, distance, checkpoint === true);
      return true;
    },
    leave(source) {
      if (!isSource(source) || !ready || getPosition()?.x > WALK_START + 0.10) return false;
      onExit();
      return true;
    },
    sleep(source) {
      return isSource(source) && ready && onSleep();
    },
  };
  window.bishanVillageHost = api;
  back.addEventListener('click', onExit);
  main.inert = true;
  frame.src = '/village-walk/index.html?fromHome=1';

  return {
    get ready() { return ready; },
    show(visible) {
      if (layer.hidden === !visible) return;
      layer.hidden = !visible;
      main.inert = visible;
      if (visible) (ready ? frame : back).focus();
    },
    close() {
      if (closed) return;
      closed = true;
      clearTimeout(timeout);
      main.inert = false;
      if (window.bishanVillageHost === api) delete window.bishanVillageHost;
      layer.remove();
    },
  };
}
