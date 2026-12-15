import { CELL, Grid, findPath, roomAt } from './world.js';

export const BIKE_ID = 'village-bike';
export const BIKE_SPEED = 3.8;
const PARK = { location:'yard', x:4.125, z:-2.875, yaw:-1.20 };
const ROAD_MAPS = new Set(['yard','stream','market','field','backroads']);
const TAU = Math.PI * 2;
const TURN_RATE = 7;
const FORWARD = .52;
const SIDE = .41;
const SEAT_Z = -.23;
const MIN_RADIUS = .61;
const dist = (a,b) => Math.hypot(a.x-b.x,a.z-b.z);
const wrap = a => Math.atan2(Math.sin(a),Math.cos(a));
const yawFrom = (a,b) => Math.atan2(b.x-a.x,b.z-a.z);

export const bikeMap = name => ROAD_MAPS.has(name);
export function restoreBike(raw) {
  if (!raw || !bikeMap(raw.location) || ![raw.x,raw.z,raw.yaw].every(Number.isFinite)) return { ...PARK, riding:false };
  if (raw.location==='backroads' && !['village','farms','springs','wash'].includes(raw.backroad)) return {...PARK,riding:false};
  return { location:raw.location,x:raw.x,z:raw.z,yaw:wrap(raw.yaw),riding:raw.riding===true,
    ...(raw.location==='backroads' ? {backroad:raw.backroad} : {}) };
}

const pass = (grid,x,z) => grid.walkable(...grid.cellOf(x,z));

export function buildBikeGrid(walk, house = null, {clearance=MIN_RADIUS} = {}) {
  const road = new Grid(walk.b);
  for(let j=0;j<walk.h;j++) for(let i=0;i<walk.w;i++) {
    const {x,z}=walk.center(i,j);
    if (!pass(walk,x,z) || (house && roomAt(house,x,z))) { road.block[j*walk.w+i]=1; continue; }
    for(let k=0;k<16;k++) {
      const ang=k*TAU/16, xx=x+Math.cos(ang)*clearance, zz=z+Math.sin(ang)*clearance;
      if (!pass(walk,xx,zz) || (house && roomAt(house,xx,zz))) { road.block[j*walk.w+i]=1; break; }
    }
  }
  return road;
}

export function bikeSegmentClear(road,a,b) {
  const n=Math.max(1,Math.ceil(dist(a,b)/(.22*CELL)));
  for(let k=0;k<=n;k++) {
    const t=k/n;
    if (!pass(road,a.x+(b.x-a.x)*t,a.z+(b.z-a.z)*t)) return false;
  }
  return true;
}

export function bikeWheelLineClear(walk,bike,yaw=bike.yaw) {
  const u=Math.sin(yaw),v=Math.cos(yaw);
  for(let k=-1;k<=1;k+=.25) {
    if(!pass(walk,bike.x+u*FORWARD*k,bike.z+v*FORWARD*k)) return false;
  }
  return true;
}

export function bikeStandingPoint(walk,bike,side) {
  const c=Math.cos(bike.yaw), s=Math.sin(bike.yaw);
  const x=bike.x+side*SIDE*c+SEAT_Z*s, z=bike.z-side*SIDE*s+SEAT_Z*c;
  return { x,z,side,open:pass(walk,x,z) };
}

export function bikePositionAt(road,x,z,maxCells=6) {
  const cell=road?.nearestWalkable(...road.cellOf(x,z),maxCells);
  return cell ? road.center(...cell) : null;
}

export function findBikeRoute(road,from,target) {
  if(!pass(road,from.x,from.z) || !pass(road,target.x,target.z)) return null;
  const raw=findPath(road,from,target);
  if(!raw.reached) return null;
  const points=raw.cells.map(cell=>road.center(...cell));
  const path=[];
  let last=from, i=dist(from,points[0])<.004?1:0;
  while(i<points.length) {
    let next=i;
    // 骑车不用贴着四分之一米格子的折线，捷径仍逐段查净空。
    for(let k=i;k<Math.min(points.length,i+18);k++) {
      if(!bikeSegmentClear(road,last,points[k])) break;
      next=k;
    }
    if(!bikeSegmentClear(road,last,points[next])) return null;
    last=points[next];
    path.push(last); i=next+1;
  }
  return path;
}

export function startBikeMotion() {
  return { route:[], after:null, source:null, speed:0, steer:0, wheel:0, crank:0, step:0, total:0 };
}

export function bikeStep(bike,motion,dt,road) {
  const target=motion.route[0];
  motion.step=0;
  if(!target) {
    motion.speed=0;
    motion.steer*=Math.exp(-dt*12);
    return false;
  }
  const angle=wrap(yawFrom(bike,target)-bike.yaw);
  bike.yaw=wrap(bike.yaw+Math.sign(angle)*Math.min(Math.abs(angle),TURN_RATE*dt));
  motion.steer+=(Math.max(-.38,Math.min(.38,angle)) - motion.steer) * (1-Math.exp(-dt*13));
  const remainYaw=Math.abs(wrap(yawFrom(bike,target)-bike.yaw));
  const gap=dist(bike,target);
  const final=motion.route.length===1;
  const bend=motion.route[1] ? Math.abs(wrap(yawFrom(target,motion.route[1])-yawFrom(bike,target))) : 0;
  const speedTarget=remainYaw>.50 ? 0 : Math.min(BIKE_SPEED,Math.sqrt((bend>.45 || final ? 7 : 20)*gap+(final?.015:.35)));
  motion.speed=speedTarget < .02 ? 0 : Math.min(speedTarget,motion.speed+dt*4.5);
  const step=Math.min(gap,motion.speed*dt*(1-.65*remainYaw));
  if(gap>.001 && step<=0) return false;
  const next=gap<=.001?target:{x:bike.x+(target.x-bike.x)*step/gap,z:bike.z+(target.z-bike.z)*step/gap};
  if(!bikeSegmentClear(road,bike,next)) { motion.route=[]; motion.speed=0; return 'blocked'; }
  const moved=dist(next,bike);
  bike.x=next.x; bike.z=next.z;
  motion.step=moved; motion.total+=moved;
  motion.wheel=(motion.wheel+moved/.31)%TAU;
  motion.crank=(motion.crank+moved/1.28)%TAU;
  if (step>=gap-.0001 || gap<=.001) motion.route.shift();
  if(!motion.route.length) {
    motion.speed=0;
    return 'arrived';
  }
  return false;
}
