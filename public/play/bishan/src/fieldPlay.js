// 巷口的扁石、桥上的一投与分水板共用这份小状态，旧存档从空手开始。
export const WALL_STONES = Object.freeze({ id: 'wall-stones', x: -6.36, z: -3.11, stand: -6.31 });
export const BRIDGE_THROW_X = 3.3;
export const MAX_STONES = 3;

export function restoreFieldPlay(raw) {
  return {
    stones: Number.isInteger(raw?.stones) ? Math.max(0, Math.min(MAX_STONES, raw.stones)) : 0,
    sluiceOpen: raw?.sluiceOpen === true,
    sluiceSecured: raw?.sluiceSecured === true,
  };
}

export function makeFieldPlay(T) {
  const group = new T.Group();
  const pile = new T.Group();
  pile.position.set(WALL_STONES.x, -.10, WALL_STONES.z);
  pile.userData.pickId = WALL_STONES.id;
  group.add(pile);
  const surface = (color) => new T.MeshStandardMaterial({ color, roughness: .95, flatShading: true });
  const base = surface('#7b7c6d'), inside = surface('#54594d'), lip = surface('#989580');
  const block = (x, y, z, sx, sy, sz, mat) => {
    const part = new T.Mesh(new T.BoxGeometry(sx, sy, sz), mat);
    part.position.set(x, y, z); part.receiveShadow = true;
    pile.add(part);
  };
  block(0,.075,0,.86,.15,.32,base);
  block(0,.151,0,.72,.012,.24,inside);
  for (const z of [-.151,.151]) block(0,.155,z,.87,.11,.061,lip);
  for (const x of [-.41,.41]) block(x,.153,0,.068,.10,.27,lip);
  const shape = new T.IcosahedronGeometry(1, 1);
  const flatStones = [
    [-.25,.178,-.029,.092,.027,.057,.36,'#9d9d83'],
    [-.06,.177,.039,.081,.026,.058,-.61,'#bcb49b'],
    [.112,.174,-.044,.070,.026,.049,.9,'#777f75'],
    [.264,.173,.025,.064,.023,.047,.22,'#a6a48c'],
  ].map(([x,y,z,w,h,d,a,c]) => {
    const mesh = new T.Mesh(shape, surface(c));
    mesh.position.set(x,y,z); mesh.scale.set(w,h,d); mesh.rotation.y = a;
    pile.add(mesh);
    return mesh;
  });
  const projectile = new T.Mesh(shape, surface('#dfd4ac'));
  projectile.scale.set(.069,.028,.055);
  projectile.visible = false;
  group.add(projectile);
  let shot = null;
  function toss(from, to, onHit, reduced) {
    if (shot) return false;
    if (reduced) { onHit(to); return true; }
    shot = { from, to, onHit, t: 0 };
    projectile.visible = true;
    projectile.position.set(from.x,from.y,from.z);
    return true;
  }
  function update(dt, stones) {
    flatStones.forEach((mesh, i) => { mesh.visible = i < 4 - stones; });
    if (!shot || dt <= 0) return;
    shot.t += Math.min(.06, dt);
    const { from, to, onHit } = shot;
    const u = Math.min(1, shot.t / .55);
    projectile.position.set(
      T.MathUtils.lerp(from.x,to.x,u),
      T.MathUtils.lerp(from.y,to.y,u) + 1.15 * u * (1 - u),
      T.MathUtils.lerp(from.z,to.z,u));
    projectile.rotation.set(u*8,u*5,u*9);
    if (u === 1) {
      projectile.visible = false;
      shot = null; onHit(to);
    }
  }
  return { group, pile, toss, update, get flying() { return !!shot; } };
}
