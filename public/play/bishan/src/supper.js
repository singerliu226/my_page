import { RECIPES, MEAL_TIERS, cookedMealKey } from './kitchenLife.js';
import { eatTablePortion, heatPhase } from './mealStorage.js';
import { CROPS, cropState } from './cropLife.js';
import { activeGardenBeds } from './cropLayout.js';
import { marketAt } from './marketLife.js';
import { setLinePhase } from './fishingLife.js';
import { restRequired } from './restClock.js';
import { SHORT, formatTime } from './villageGuide.js';

const day=1440;
const maxPhotos=8, maxPhotoLength=16000;
const validPhoto=value=>typeof value==='string' && value.length<=maxPhotoLength &&
  /^data:image\/(?:webp|jpeg);base64,[A-Za-z0-9+/]+={0,2}$/.test(value);

// 只取游戏画布，不包含屏幕上的文字或浏览器内容。照片是附加项，失败也不影响吃饭和存档。
export function keepView(notes,paint) {
  const latest=notes.at(-1);
  if (!latest) return;
  for (const n of notes.slice(0,-maxPhotos)) delete n.view;
  try {
    const source=paint();
    if (!source?.width || !source.height) return;
    const thumb=document.createElement('canvas');
    thumb.width=256;
    thumb.height=Math.round(thumb.width*Math.min(.78,source.height/source.width));
    const ctx=thumb.getContext('2d',{alpha:false});
    ctx.imageSmoothingQuality='high';
    const h=Math.min(source.height,Math.round(source.width*thumb.height/thumb.width));
    ctx.drawImage(source,0,(source.height-h)/2,source.width,h,0,0,thumb.width,thumb.height);
    for (const [type,q] of [['webp',.73],['jpeg',.58]]) {
      const url=thumb.toDataURL('image/'+type,q);
      if (validPhoto(url)) {latest.view=url;break;}
    }
  } catch { return; }
}
const dishes=new Map();
for (const recipeId of Object.keys(RECIPES)) {
  for (const key of [recipeId,cookedMealKey({recipeId,owner:'cat'}),
    cookedMealKey({recipeId,qualityCap:'很好',handTended:true})]) dishes.set(key,recipeId);
}
export const recipeFor=output=>dishes.get(output);
const validDish=id=>typeof id==='string' && Object.hasOwn(RECIPES,id);
export const newSupper=()=>({choice:null,box:null,notes:[]});

export function restoreSupper(raw,now) {
  const supper=newSupper();
  if (validDish(raw?.choice)) supper.choice=raw.choice;
  const box=raw?.box;
  if (dishes.has(box?.output) && Number.isFinite(box.packedAt) && box.packedAt>=0 &&
      box.packedAt<=now && Number.isFinite(box.until) && box.until>now &&
      box.until<=(Math.floor(box.packedAt/day)+2)*day) {
    supper.box={output:box.output,packedAt:box.packedAt,until:box.until};
  }
  if (Array.isArray(raw?.notes)) {
    const recent=raw.notes.slice(-40);
    for (const [index,n] of recent.entries()) {
      if (!dishes.has(n?.output) || !Number.isFinite(n.at) || n.at<0 || n.at>now ||
          typeof n.place!=='string' || !Object.hasOwn(SHORT,n.place) || n.place==='36') continue;
      const note={output:n.output,at:n.at,place:n.place,picnic:n.picnic===true};
      if (index>=recent.length-maxPhotos && validPhoto(n.view)) note.view=n.view;
      supper.notes.push(note);
    }
  }
  return supper;
}

const step=(label,place,object,detail)=>({label,place,object,detail});
const home=(label,object,detail)=>step(label,'01',object,detail);
function marketTrip(now,name) {
  const market=marketAt(now);
  return step('去集市买'+name,'07','market-stall',market.open?'樟树下有集，下午五点收摊。'
    :'下一场集在第'+market.sessionDay+'天，早上九点开摊。');
}
function findFood(s,key,spots) {
  const now=s.gameTime;
  if (key==='egg') return step('去鸡窝捡蛋','03','yard_hen_nest',s.poultry.egg?'窝里有一枚蛋。':'窝里还没蛋，先去看看母鸡。');
  if (key==='rice') return marketTrip(now,'米');
  if (key==='streamFish'||key==='smallFish') {
    const small=key==='smallFish', phase=setLinePhase(s.fishing,now);
    const hint=phase==='ready'?'上回架的竿能收了。'+(small?'':'收好小鱼，再下竿钓溪鱼。')
      :phase==='setting'?'第'+(Math.floor(s.fishing.dueAt/day)+1)+'天 '+formatTime(s.fishing.dueAt)+' 能收小鱼。'+(small?'':'要先钓溪鱼，可以收起空竿。')
      :small?'选「架竿先走」，过六个游戏小时来收小鱼。':'选「慢慢看漂」，漂沉了再收线就行。';
    return step(phase==='ready'?'去溪边收竿':small?'去溪边架竿':'去溪边钓鱼','21','fishing-bank',hint);
  }
  const trail=spots.find(spot=>spot.key===key);
  if (trail) {
    if(s.trailHarvest[trail.id]===Math.floor(now/day)) return step('去石坎长凳','32','mountain-rest','这里今天采过了，明天再来。');
    return step('上山'+trail.verb,'31',trail.id,'走到山路边就能采。骑车出门的话，要在山脚停车。');
  }
  const crop=CROPS[key];
  if (!crop) return null;
  const plots=activeGardenBeds(s.garden).map(({id})=>({id,...cropState(s.garden,id,now)}));
  const growing=plots.filter(p=>p.crop===key).sort((a,b)=>a.remainingMin-b.remainingMin)[0];
  if (growing) return step(growing.phase==='ready'?'去收'+crop.label:'去看看'+crop.label,'02',growing.id,
    growing.phase==='ready'?'这畦能收了。':growing.canWater?'这畦可以浇水了。浇过以后长得快些。':'这畦还在长。可以先到别处玩。');
  if (!s.inventory[crop.seedKey]) return marketTrip(now,crop.label+'种子');
  const empty=plots.find(p=>p.phase==='empty');
  if (empty) return step('去种'+crop.label,'02',empty.id,'行囊里有种子，挑一块空地播下去。');
  const first=plots.sort((a,b)=>a.remainingMin-b.remainingMin)[0];
  return step('去看看菜畦','02',first.id,'地里都种满了，先收一畦再种'+crop.label+'。');
}

// 每次都用现有的库存、作物和锅推算下一步。换道菜不预扣材料，也不另开一口锅。
export function planSupper(s,recipe,spots=[]) {
  if(!validDish(recipe)) return null;
  const {inventory:bag,mealStorage:storage,pot,gameTime:now}=s;
  const matching=key=>recipeFor(key)===recipe;
  const missing=Object.entries(RECIPES[recipe].ingredients).filter(([k,n])=>(bag[k]||0)<n);
  function plan(phase,steps) {return {recipe,missing,phase,steps};}
  if (matching(s.supper.box?.output)) return plan('boxed',[]);
  if (restRequired(now)) return plan('sleep',[home('回屋睡觉','bed','夜深了，睡醒接着做。')]);
  if (Object.keys(bag).some(k=>matching(k)&&bag[k]>0))
    return plan('eat',[home('去饭桌','table','饭做好了。坐下吃，或装进饭盒带出门。')]);
  if (matching(storage.held?.meal.output)) return plan('warm',[home('去灶台','stove','从冰箱拿出来的菜，热一热再吃。')]);
  if (storage.cold.some(meal=>matching(meal.output))) return plan('cold',[home('去冰箱','fridge',
    storage.held?'手里还有一份菜，先放回去。':'阿粟把菜收进冰箱了，拿出来热一热。')]);
  if (matching(s.catRoutine?.carry?.output)) return plan('carry',[home('去饭桌','table','阿粟正端着菜往饭桌走。')]);
  const busy=pot.jobId && !pot.delivered;
  if (busy && pot.recipeId===recipe) return plan('pot',[home('去灶台看看','stove',
    pot.owner==='cat'?'这锅交给阿粟了。':'锅里还没做好，接着上次那一步。')]);
  if (missing.length) return plan('gather',missing.map(([k])=>findFood(s,k,spots)).filter(Boolean));
  if (busy || heatPhase(storage,now)==='warming') return plan('busy',[home('去看锅','stove','灶上还有一锅，先把它做好。')]);
  return plan('cook',[home('去灶台做饭','stove','食材齐了。自己掌勺，或者请阿粟帮忙。')]);
}

export function packServing(s,output) {
  const box=s.supper.box;
  if (box || !dishes.has(output) || !(s.inventory[output]>=1) || restRequired(s.gameTime)) return false;
  const meal=eatTablePortion(s.mealStorage,output,s.catRoutine.table?.jobId);
  if (s.catRoutine.table?.output===output) s.catRoutine.table=null;
  s.inventory[output]--;
  s.supper.box={output,packedAt:s.gameTime,until:meal?.discardAt??(Math.floor(s.gameTime/day)+2)*day};
  return true;
}

export function recordMeal(s,output,place='01',picnic=false) {
  if (recipeFor(output)===s.supper.choice) s.supper.choice=null;
  const n={output,at:s.gameTime,place,picnic};
  s.supper.notes.push(n);
  if (s.supper.notes.length>40) s.supper.notes.shift();
  return n;
}

export function eatPacked(s,box,place,max) {
  if (!box || !dishes.has(box.output) || box!==s.supper.box || s.gameTime>=box.until || s.bike.riding ||
      !Object.hasOwn(SHORT,place) || place==='36' || restRequired(s.gameTime)) return null;
  const gain=Math.max(0,Math.min(MEAL_TIERS[box.output].recovery,max-s.energy));
  s.supper.box=null;
  s.energy+=gain;
  return {gain,note:recordMeal(s,box.output,place,true)};
}
