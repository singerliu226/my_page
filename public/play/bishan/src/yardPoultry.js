import { roomAt } from './world.js';
import { henEaveRouteGrid } from './henEaveVisit.js';

// 院口对人照常开放；鸡不走出篱笆范围，也不进房间。
export function inPoultryYard(world, x, z) {
  return x > -4.85 && x < 10.85 && z > -4.85 && z < 9.85 && !roomAt(world.house, x, z);
}

export function poultryYardGrid(world, grid) {
  const chicken=Object.create(grid);
  chicken.walkable=(i,j)=>grid.inside(i,j)&&(grid.walkable(i,j)||grid.coopAnimalCells?.has(j*grid.w+i)===true);
  return henEaveRouteGrid(chicken, (x, z) => inPoultryYard(world, x, z));
}

export function createYardPoultryVoice({ random = Math.random, preview = false } = {}) {
  const slots = {
    hen: { next: preview ? 2 : 12 + random() * 9, single: 'henYardCall', double: 'henYardDouble' },
    chick: { next: preview ? 5.5 : 19 + random() * 12, single: 'chickPeep', double: 'chickPeepDouble' },
  };
  const history = [];
  let gap = 0;
  return {
    update(dt, { audience, hen, chick, quiet = false, play }) {
      if (!Number.isFinite(dt) || dt <= 0) return;
      const elapsed = Math.min(dt, .067);
      if (!audience) {
        for (const slot of Object.values(slots)) slot.next = Math.max(slot.next, 3);
        return;
      }
      gap = Math.max(0, gap - elapsed);
      for (const [role, ready] of Object.entries({ hen, chick })) {
        if (!ready) continue;
        const slot = slots[role];
        slot.next = Math.max(0, slot.next - elapsed);
        if (slot.next || gap || quiet) continue;
        const notes = (preview ? role === 'chick' : random() < .36) ? 2 : 1;
        const name = notes === 2 ? slot.double : slot.single;
        slot.next = 36 + random() * 29;
        gap = 4.5;
        // 没解锁或静音就略过，不排队，也不在回来时补播。
        if (play(name)) {
          history.push({ role, name, notes });
          if (history.length > 12) history.shift();
        }
      }
    },
    describe: () => history.slice(),
  };
}
