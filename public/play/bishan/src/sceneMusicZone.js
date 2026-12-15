// 只读玩家脚点及已存在的场景对象；换机位、开菜单和查看建造预览不会换曲。
export function createMusicLocator({zoneAt, gardenBeds = [], nest, fishing, mountainRest, shedBounds}) {
  const garden = gardenBeds.length ? {
    x0:Math.min(...gardenBeds.map(b=>b.x-b.w/2))-.7, x1:Math.max(...gardenBeds.map(b=>b.x+b.w/2))+.7,
    z0:Math.min(...gardenBeds.map(b=>b.z-b.d/2))-.7, z1:Math.max(...gardenBeds.map(b=>b.z+b.d/2))+.7,
  } : null;
  const near = (p,q,r) => q && Math.hypot(p.x-q.x,p.z-q.z) <= r;
  const inside = (p,box) => box && p.x>=box.x0 && p.x<=box.x1 && p.z>=box.z0 && p.z<=box.z1;
  let savedShed, builtBounds = null;
  return state => {
    const p = state.player;
    if (state.location === 'mountain') return near(p,mountainRest,1.10) ? 'rest' : 'mountain';
    if (state.location === 'stream') return near(p,fishing,1.15) ? 'fishing' : 'stream';
    if (state.location !== 'yard') return null;
    const room = zoneAt(state.world.house,p.x,p.z);
    if (near(p,state.dog,.97) && room === zoneAt(state.world.house,state.dog.x,state.dog.z)) return 'dog';
    if (room) return room;
    if (savedShed !== state.world.eaveStorage) {
      savedShed = state.world.eaveStorage; builtBounds = shedBounds?.(state.world) || null;
    }
    if (inside(p,builtBounds)) return 'shed';
    if (inside(p,garden)) return 'garden';
    if (near(p,nest,1.30)) return 'hen';
    return null;
  };
}

// 同一地点里穿过边线不足半秒不抢曲。跨地图或从标题开局，立即按新脚点决定。
export function createZoneHold(holdMs = 550) {
  let place, zone, candidate, since;
  return (location,raw,now) => {
    if (location !== place) {place=location;zone=raw;candidate=raw;since=now;}
    else if (candidate !== raw) {candidate=raw;since=now;}
    else if (now-since>=holdMs) zone=candidate;
    return zone;
  };
}
