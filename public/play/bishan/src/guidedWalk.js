import { areaOf, SHORT, tripLegs } from './villageGuide.js';

// 只记这一次出行。读档时人在原来的路上停下，不替玩家继续走。
export function createGuidedWalk(root, driver) {
  let trip=null;
  const sign=document.createElement('div');
  sign.className='bs-walking';
  sign.hidden=true;
  const label=document.createElement('span');
  label.setAttribute('role','status');
  const stop=document.createElement('button');
  stop.type='button';
  stop.textContent='停下';
  stop.addEventListener('click',cancel);
  sign.append(label,stop);
  root.append(sign);

  function finish() {
    trip=null;
    sign.hidden=true;
    root.classList.remove('bs-following');
  }
  function cancel() {
    if (!trip) return;
    finish();
    driver.halt();
  }
  function blocked() {
    cancel();
    driver.message('这段路走不通了。换个路口，或自己走几步再试。','info');
  }
  function start(path,action=null) {
    if (!path.length || driver.locked()) return;
    driver.prepare();
    driver.halt();
    const target=path.at(-1);
    trip={target,action,legs:tripLegs(path),expect:null,last:false};
    label.textContent='去'+SHORT[target];
    sign.hidden=false;
    root.classList.add('bs-following');
    tick();
  }
  function tick() {
    if (!trip || driver.moving()) return;
    if (trip.expect && trip.expect!==driver.area()) return blocked();
    if (trip.last) {
      const {target,action}=trip;
      finish();
      driver.arrived(target,action);
      return;
    }
    const leg=trip.legs[0];
    // 从支路中途出发，先沿原路走到岔口，不能直接跳到田埂上。
    const branch=driver.branch();
    if (branch && branch!==driver.link(leg)) {
      if (trip.returning) return blocked();
      trip.returning=true;
      if (driver.toFork()?.ok===false) blocked();
      return;
    }
    trip.returning=false;
    if (leg) {
      if (driver.area()!==leg.source) return blocked();
      trip.legs.shift();
      trip.expect=leg.destination;
      if (driver.cross(leg)?.ok===false) blocked();
    } else {
      if (driver.area()!==areaOf(trip.target)) return blocked();
      trip.last=true;
      if (driver.approach(trip.target,trip.action)?.ok===false) blocked();
    }
  }

  // 玩家点地面、按方向键或另选一件事时，立刻把方向交还给玩家。
  root.addEventListener('click',event=>{
    if (trip && !event.target.closest('.bgs-hud,.bgs-hud-source,.bs-walking,.bgs-more-toggle,.bgs-popover-close,summary')) cancel();
  },true);
  return {start,tick,cancel,get target(){return trip?.target;}};
}
