// 晒场小卖部的日程与一只可退押金的玻璃瓶，与集市交易互不替用。
export const ALLEY_MARKET_LANDING = Object.freeze({ x:-5.375,z:-2.625 });
export const SODA = Object.freeze({ price:3, deposit:1, energy:4 });
export const SHOP = Object.freeze({
  id:'soda-counter', drinkId:'soda-drink', x:-.375, z:3.125, reach:.68,
  bounds:Object.freeze({x0:-2.07,x1:1.32,z0:3.68,z1:6.02}),
});
const MORNING=8*60, LUNCH=11*60+30, AFTERNOON=14*60+30, EVENING=18*60+30, DAY=1440;
const nonnegative = n => Number.isSafeInteger(n) && n>=0;
export function shopHours(time){
  const day=Math.floor(time/DAY)*DAY, minute=time-day;
  const open=minute>=MORNING&&minute<LUNCH || minute>=AFTERNOON&&minute<EVENING;
  return {open, nextOpen: minute<MORNING ? day+MORNING : minute<LUNCH ? null : minute<AFTERNOON ? day+AFTERNOON
    : minute<EVENING ? null : day+DAY+MORNING};
}
export function restoreSodaShop(raw){
  const seq=nonnegative(raw?.seq)?raw.seq:0;
  const b=raw?.bottle;
  return {seq, bottle:b&&seq>0&&b.id===seq&&['full','empty'].includes(b.state)?{id:seq,state:b.state}:null};
}
export function shopQuote(state, type, time) {
  if(!shopHours(time).open||!nonnegative(state.money))return null;
  const b=state.sodaShop.bottle;
  if(type==='buy'&&!b&&state.money>=SODA.price+SODA.deposit)return Object.freeze({type,seq:state.sodaShop.seq,bottleId:null});
  if(type==='return'&&b?.state==='empty')return Object.freeze({type,seq:state.sodaShop.seq,bottleId:b.id});
  return null;
}
export function finishShopQuote(state, quote, time) {
  if(!quote||state.sodaShop.seq!==quote.seq)return false;
  const now=shopQuote(state,quote.type,time);
  if(!now||now.bottleId!==quote.bottleId)return false;
  if(quote.type==='buy'){
    if(state.sodaShop.seq>=Number.MAX_SAFE_INTEGER)return false;
    state.money-=SODA.price+SODA.deposit;
    state.sodaShop.bottle={id:++state.sodaShop.seq,state:'full'};
  }else{
    if(state.money>=Number.MAX_SAFE_INTEGER)return false;
    state.money+=SODA.deposit;
    state.sodaShop.bottle=null;
  }
  return true;
}
export function drinkSoda(state, id, maxEnergy){
  const b=state.sodaShop.bottle;
  if(b?.state!=='full'||b.id!==id||!Number.isFinite(state.energy)||!Number.isFinite(maxEnergy))return null;
  const gain=Math.max(0,Math.min(SODA.energy,maxEnergy-state.energy));
  state.energy+=gain;
  b.state='empty';
  return {gain};
}
