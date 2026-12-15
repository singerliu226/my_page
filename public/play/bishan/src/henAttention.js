// 只维护本页的靠近反馈；刷新不补播，不写喂养、蛋或存档。
export const HEN_NOTICE_RADIUS = 1.65;
export const HEN_NOTICE_SECONDS = 1.8;
export function newHenAttention() {
  return { phase:'idle',remaining:0,cooldown:0,armed:null,lastPlayer:null,
    lastDistance:null,count:0,triggered:false,target:null };
}
export function observeHenAttention(s,{dt,active,outside,player,hen,quiet=false}) {
  s.triggered=false;
  const distance=Math.hypot(player.x-hen.x,player.z-hen.z);
  const moved=s.lastPlayer?Math.hypot(player.x-s.lastPlayer.x,player.z-s.lastPlayer.z):0;
  const closing=s.lastDistance!=null&&distance<s.lastDistance-1e-5;
  if(s.armed===null)s.armed=!outside||distance>HEN_NOTICE_RADIUS;
  if(!outside||distance>2.1)s.armed=true;
  s.lastPlayer={x:player.x,z:player.z};s.lastDistance=distance;
  if(!active||!outside||quiet){s.remaining=0;s.phase='idle';return s;}
  s.cooldown=Math.max(0,s.cooldown-dt);
  s.remaining=Math.max(0,s.remaining-dt);
  if(s.armed&&s.cooldown===0&&distance<=HEN_NOTICE_RADIUS&&moved>.001&&closing){
    s.triggered=true;s.armed=false;s.count++;s.remaining=HEN_NOTICE_SECONDS;s.cooldown=6;
  }
  s.phase=s.remaining>0?'watching':'idle';
  s.target=s.phase==='watching'?{x:player.x,z:player.z}:null;
  return s;
}
