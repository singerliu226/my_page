import { LANTERN_PAPERS } from './fishLantern.js';
import { gainItemChip } from './inventoryView.js';

const COPY={
  none:["做鱼灯","俞伯招呼你：“坐近些，把竹篾这头按住。”"],
  frame:['合上竹篾',"把尾环推到虚线圈里，或点「合上竹篾」。"],
  paper:["选纸","两张都能摆到桌上看。挑定了再贴。"],
  pasteA:["贴鱼身","俞伯说：“按住纸，从宽边往外抹。”"],
  pasteB:["贴鱼尾","沿尾巴根把纸压平。"],
  test:["试灯","俞伯说：“手松开，我试试灯亮不亮。”"],
  ready:["鱼灯亮了","“拿回家吧。找根檐梁，把灯挂上。”"],
  claimed:['鱼灯工作台',"“灯也带来啦？想换哪张纸？”"],
};
const STAGES=['搭篾','选纸','贴鱼身','贴鱼尾','试亮'];
const STEP={none:0,frame:0,paper:1,pasteA:2,pasteB:3,test:4};
function node(tag,cls,label){
  const el=document.createElement(tag);
  if(cls)el.className=cls;
  if(label)el.textContent=label;
  return el;
}

export function fillLanternWorkbench({h,p,row,button,state,preview,changing,hours,cue,note,timeLabel,canWait,act,choose,change,close,wait}) {
  h.textContent='鱼灯工作台';
  row.classList.add('fl-actions');
  const end=button('先离开',close,'fl-leave');
  end.dataset.lanternClose='';
  const place=(label,fn)=>{
    const b=button(label,fn,'on');b.dataset.lanternPrimary='';row.append(b);return b;
  };
  if(!hours.open){
    h.textContent="这会儿不做灯";
    p.textContent=(hours.noon?"俞伯歇晌去了。":"桌上盖着布。")
      +`\n${hours.sameDay?'今天':'明天'} ${timeLabel} 开台。`
      +(!['none','claimed'].includes(state.phase)?"那盏灯还在桌上，回来接着做。":'');
    if(canWait)place('坐到 '+timeLabel,wait);
    row.append(end);return;
  }
  if(state.phase!=='claimed'&&state.phase!=='ready'){
    const progress=node('ol','fl-steps');
    for(let i=0;i<STAGES.length;i++){
      const li=node('li','',STAGES[i]);
      if(i===STEP[state.phase])li.setAttribute('aria-current','step');
      else if(i<STEP[state.phase])li.dataset.done='';
      progress.append(li);
    }
    h.lanternSteps=progress;
  }
  const [title,copy]=COPY[state.phase];
  h.textContent=changing?"给鱼灯换纸":title;
  p.textContent=note||(state.phase==='pasteA'&&state.assisted
    ? "“等会儿，角翘了。我夹着，你再抹一遍。”"
    : changing?"换纸以后，还是你带来的那盏灯。":copy);
  p.setAttribute('aria-live','polite');
  // 刚领灯时工作台已有一行提示；离开和换纸都会清空它。
  if(state.phase==='claimed' && state.holder==='bag' && note && !changing){
    const reward=node('span','fl-reward');
    reward.append(gainItemChip('fishLantern',1,state.paper));
    p.append(reward);
  }
  if(['paper'].includes(state.phase)||changing){
    const swatches=node('div','fl-papers');
    for(const [id,style] of Object.entries(LANTERN_PAPERS)){
      const b=button(style.name,()=>choose(id),'fl-paper');
      b.dataset.cloth=id;
      b.setAttribute('aria-pressed',String(preview===id));
      const pattern=node('i','fl-pattern');
      pattern.setAttribute('aria-hidden','true');
      b.replaceChildren(pattern,node('span','',style.name),node('small','',style.pattern));
      swatches.append(b);
    }
    row.append(swatches);
    const b=place(changing?'就换这张':'用这张',()=>act(changing?'recolor':'paper'));
    b.disabled=!preview||changing&&preview===state.paper;
  }else if(state.phase==='claimed'){
    if(state.holder==='bag')place('换张纸',change);
    else p.textContent="“灯还挂着吧？取下来拿给我，就能换。”";
  }else{
    const action={none:'start',frame:'bend',pasteA:'paste-a',pasteB:'paste-b',test:'light',ready:'take'}[state.phase];
    const label={none:'好，我扶着',frame:'合上竹篾',pasteA:'贴住这边',pasteB:'贴住尾边',test:'试一试',ready:'带回家'}[state.phase];
    if(action){
      const b=place(cue?({light:'纸在亮起来'}[cue]??'等一下') : label,()=>act(action));
      b.disabled=!!cue;
    }
  }
  row.append(end);
}

export function fillEaveLantern({h,p,row,button,state,preview,canHang,act,close}){
  const hanging=state.holder!=='bag';
  h.textContent='檐下的小鱼灯';
  const add=(label,fn,primary=false)=>{
    const b=button(label,fn,primary?'on':'');
    if(primary)b.dataset.lanternPrimary='';
    row.append(b);return b;
  };
  row.classList.add('fl-actions');
  if(hanging){
    p.textContent=state.lightOn?"灯开着，等天黑就看得见纸里的光。":"灯熄了。";
    add(state.lightOn?'熄灯':'点亮',()=>act('toggle'),true);
    add('收回袋里',()=>act('stow'));
  }else{
    p.textContent=!canHang?"檐下没有合适的挂钩，灯还在行囊里。"
      :preview?"木梁下这个位置不挡门。"
      :LANTERN_PAPERS[state.paper].name+'小鱼灯在袋里。试试看挂在哪儿。';
    if(canHang)add(preview?'挂上':'试挂一下',()=>act(preview?'hang':'preview'),true);
  }
  const end=add(preview?'不挂了':'离开檐下',close);end.dataset.lanternClose='';
}
