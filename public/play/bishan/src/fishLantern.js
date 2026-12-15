// 08 是同一间铺，两条路都到这个落脚点。鱼灯不占原钱、木料或秋收库存。
export const FISH_TABLE={id:'fish-lantern-table',x:8.125,z:.125,reach:.38};
export const EAVE_LAMP='fish-lantern-eave';
export const LANTERN_ITEM='house_lantern_01';
export const LANTERN_PAPERS=Object.freeze({
  red:Object.freeze({name:'茜红',pattern:'鱼鳞边',color:'#b45846',ink:'#f0cb96',light:'#df692f'}),
  blue:Object.freeze({name:'靛蓝',pattern:'水纹边',color:'#4a6e80',ink:'#dfcf99',light:'#b87f54'}),
});
const phases=new Set(['none','frame','paper','pasteA','pasteB','test','ready','claimed']);
const validPaper = id => Object.hasOwn(LANTERN_PAPERS,id);
const hangers=new Set(['eave-west','eave-middle']);

export function restoreFishLantern(raw) {
  const phase=phases.has(raw?.phase)?raw.phase:'none';
  const paper=validPaper(raw?.paper)?raw.paper:null;
  const base={phase:'none',paper:null,assisted:false,itemId:null,holder:null,lightOn:false};
  if(phase==='claimed'){
    // 实例固定；不足的旧字段只恢复这盏灯，不走再次领取。
    return {...base,phase,paper:paper??'red',itemId:LANTERN_ITEM,
      holder:hangers.has(raw.holder)?raw.holder:'bag',lightOn:raw.lightOn!==false};
  }
  if(phase==='none'||phase==='frame'||phase==='paper')return {...base,phase};
  return paper?{...base,phase,paper,assisted:(phase==='pasteA'||phase==='pasteB')&&raw.assisted===true}:{...base,phase:'paper'};
}

export function fishLampHours(time) {
  const day=Math.floor(time/1440)*1440,m=time-day;
  const open=(m>=570&&m<720)||(m>=840&&m<1060);
  const next=m<570?day+570:m<840?day+840:day+2010;
  return {open,next, noon:m>=720&&m<840, neighborLight:m>=1095&&m<1110, sameDay:next<day+1440};
}

export function workFishLantern(state,action,{open=false,tired=false,paper}={}) {
  if(!open)return null;
  const move=(phase,extra={})=>({...state,phase,...extra});
  switch(action){
    case 'start': return state.phase==='none'?move('frame'):null;
    case 'bend': return state.phase==='frame'?move('paper'):null;
    case 'paper': return state.phase==='paper'&&validPaper(paper)?move('pasteA',{paper}):null;
    case 'paste-a':
      if(state.phase!=='pasteA')return null;
      return tired&&!state.assisted?move('pasteA',{assisted:true}):move('pasteB');
    case 'paste-b': return state.phase==='pasteB'?move('test',{assisted:false}):null;
    case 'light': return state.phase==='test'?move('ready'):null;
    case 'take': return state.phase==='ready'?move('claimed',{itemId:LANTERN_ITEM,holder:'bag',lightOn:true}):null;
    case 'recolor':
      return state.phase==='claimed'&&state.holder==='bag'&&validPaper(paper)&&paper!==state.paper?move('claimed',{paper}):null;
    default: return null;
  }
}

export function useEaveLamp(state,action,hanger) {
  if(state.phase!=='claimed')return null;
  if(action==='hang'&&state.holder==='bag'&&hangers.has(hanger))return {...state,holder:hanger};
  if(action==='stow'&&state.holder!=='bag')return {...state,holder:'bag'};
  if(action==='toggle'&&state.holder===hanger&&hangers.has(hanger))return {...state,lightOn:!state.lightOn};
  return null;
}
