// Optional visual layer; it never moves or replaces an actor root.
export async function loadIdleArtTrial(THREE, requested) {
  const roles = ['char_girl', 'char_cat'];
  const selected = roles.filter(role => Array.isArray(requested) ? requested.includes(role) : requested);
  const entries = {};
  const status = Object.fromEntries(roles.map(role => [role, selected.includes(role) ? 'unavailable' : 'off']));
  if (!selected.length) return { entries, status };
  try {
    const response = await fetch('./assets/trial-girl-cat/manifest.json');
    if (!response.ok) return { entries, status };
    const manifest = await response.json();
    if (manifest.version !== 1) return { entries, status };
    await Promise.all(selected.map(async role => {
      const s = manifest.assets?.[role];
      const file = `assets/trial-girl-cat/${role === 'char_girl' ? 'girl' : 'cat'}-idle.webp`;
      if (!s || s.file !== file || !Number.isInteger(s.width) || !Number.isInteger(s.height)) return;
      const inside = ([x, y]) => Number.isFinite(x) && Number.isFinite(y) && x > 0 && x < s.width && y > 0 && y < s.height;
      if (!inside([s.footX, s.footY]) || !inside([s.footX, s.headY]) || s.headY >= s.footY
        || !inside([s.footX, s.visibleSoleY]) || !Array.isArray(s.footContactsPx) || s.footContactsPx.length !== 2
        || !s.footContactsPx.every(p => Array.isArray(p) && inside(p)) || s.visibleSoleY < s.footY) return;
      try {
        const tex = await new THREE.TextureLoader().loadAsync(file);
        if (tex.image?.width !== s.width || tex.image?.height !== s.height) { tex.dispose(); return; }
        tex.colorSpace = THREE.SRGBColorSpace;
        entries[role] = { tex, src: 'file', idleArt: true, slot: { ...s, id: role, status: 'internal_trial',
          visibleSoleY: [s.visibleSoleY], atlas: { frameW: s.width, frameH: s.height, cols: 1, rows: 1,
            anims: { idle: { from: 0, to: 0, fps: 1 } } } } };
        status[role] = 'ready';
      } catch { /* This role keeps its original drawing. */ }
    }));
  } catch { /* Both original drawings remain available. */ }
  return { entries, status };
}

export function attachIdleArtTrial(base, model) {
  const original = base.children.slice();
  // The transparent art and its foot shadows are visual only.
  model.traverse(object => { object.raycast = () => {}; });
  model.visible = false;
  base.add(model);
  base.userData.idleArtTrial = { model, original, savedVisibility: null, still: 0, last: null, moving: false };
}

export function updateIdleArtTrial(base, raw, x, z, location, active, hasPath, walkingArt = false) {
  const trial = base.userData.idleArtTrial;
  if (!trial) return null;
  const prev = trial.last;
  trial.last = { x, z, location };
  const moving = !!prev && (prev.location !== location || Math.hypot(x - prev.x, z - prev.z) > 1e-7);
  trial.moving = moving;
  trial.still = !active || moving || hasPath ? 0 : trial.still + Math.max(0, Math.min(raw, .067));
  const visible = active && base.visible && (walkingArt || (!moving && !hasPath && trial.still >= .18));
  if (visible && !trial.model.visible) {
    trial.savedVisibility = trial.original.map(object => object.visible);
    trial.original.forEach(object => { object.visible = false; });
  } else if (!visible && trial.model.visible) {
    trial.original.forEach((object, index) => { object.visible = trial.savedVisibility[index]; });
    trial.savedVisibility = null;
  }
  trial.model.visible = visible;
  return visible ? trial.model : null;
}
