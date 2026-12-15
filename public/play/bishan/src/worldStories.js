// 碧山的地点来历。点号与 worldMapData 共用，不参与任务和收获结算。
export const PLACE_STORIES = Object.freeze({
  '01': "放暑假了，就来阿公家住一阵。钥匙在阿粟那儿。",
  '02': "灶上缺菜，出门往屋西走两步就能摘。畦角插着几片旧瓦，是上回换屋瓦拆下来的。",
  '03': "阿粟刚把窝口的草理好，母鸡又给它们刨出来了。小兔偶尔会从篱边钻出来，兜一圈就跑回到草里去了。",
  '04': "从前阿公骑车送你回来，快到院门时，车铃叮铃铃地响。",
  '05': "墙脚的石头好像被谁换过了，走到这里，你会先听见水响，再拐个弯才能看见桥。",
  '06': "附近的几家会共用这里的碎石。",
  '07': "开集那天，摊子往樟树底下摆。收摊了，秤和竹竿往附近人家一收，地上还得腾出来晒东西。",
  '07a': "许婶把起子拴在柜角，买了汽水自己拿。汽水喝完，把瓶还到柜台，她收到窗下的木箱里。",
  '08': "竹篾得先泡软，然后再拿到案上压弯成鱼骨架。你能看到案沿有一块被磨损了，那是搁他手掌的地方。",
  '09': "挑筐挑累了就坐到里屋。有时会下雨，湿润从外面慢慢蔓延进来，靠近屋里的长凳。",
  '10': "沿着这条路去镇上，铺子里就有盐卖。",
  '10a': "那块旧牌上还看得见“往镇上”的字样。",
  '11': "记得阿公常在桥边停一停。田里要是有人叫他，他就回头打个招呼。",
  '12': "田里挑筐、走人都从这条埂过，土慢慢都被踩硬了。",
  '13': "这里是周姨清理水草的地方。",
  '14': "棚搭在高些的旱地上，瓜底下还各垫了木片，免得贴着湿土。",
  '15': "田里的水顺着沟流到溪尾。踏石搁在沟沿干燥的那一级，下面湿的一级平常没人踩。",
  '16': "阿公来田里时站的就是这儿。远处还能看见一座塔。",
  '17': "到了棚里，水壶放在地上，草帽挂在钉子上。",
  '18': "风贴着水面过来，村里人管它叫“水风”。",
  '19': "周姨从堰边捞起草，先搁在岸上，晒蔫了再收。",
  '20': "洗菜站上一级石阶，搪瓷盆放下一级接水。",
  '21': "阿粟说，这里偶尔有背鳍像叶子的小鱼，借水风露个头就没了。",
  '22': "走桥的人多，桥面中间的石头磨光了。",
  '23': "从廊下出来歇脚，村里人常坐苇边那几块干石。",
  '24': '田尾沟的水到这里并进主溪，转弯处慢下来。没起风时，能看见对岸屋子的倒影。',
  '25': "顺篱笆挑干土走。过田去林里的人，都从篱边这截干土走。",
  '26': "这座桥修得比石拱桥晚。北头断过的角补了水泥，颜色不太一样。",
  '27': "头一根竹子上有旧绑痕，以前送柴人拴的绳。",
  '28': "树倒了几年，大家走路都从树根边上绕开。",
  '29': "阿公上山时坐过的那块干石头，正好够一个人坐。",
  '30': "顺着露红土的那一截路就能走出林口，出了林口，就看到田地了。",
  '31': "阿公怕人找不到屋后的坡口，钉了块回家牌。从这儿下坡，拐过屋角就到自己院里。",
  '32': "上坡累了，在阿公坐过的长凳上歇会儿吧。",
  '33': "这里的红泥踩上去软软的。",
  '34': "阿公曾在这里指给你看哪座是老桥，哪条是田埂。",
  '35': "村里的人常凭借这块青石认路。",
  '36': "两座山峰中间有个凹口。",
});

const OBJECT_STORIES = Object.freeze({
  table: "阿粟说：“择菜也在这张桌上。擦一擦就能摆碗筷了。”",
  stove: "阿粟说：“铲子在你右手边。要是灶上没有，就看看挂钩，我收拾时常挂那里。”",
  bed: "阿粟说：“困了就睡，没啥好着急的。”",
  'late-rest': "阿粟说：“困了就睡，没啥好着急的。”",
  lamp: "阿公以前把灯搬到桌边看账。",
  'yard_hen_nest': "阿粟把窝口的草拢好：“米撒在外头吧，撒草里鸡容易找不到。”",
  'yard-dog': "天一热，狗就躺在台阶边的阴凉地里。",
  workbench: "阿公在这张台上修过凳子，也修过窗钩。",
  'fishing-bank': PLACE_STORIES['21'],
  'market-stall': "记得跟阿公赶集买油盐，有时还要顺手买把葱。",
});

export function installWorldStoryStyles() {
  if (document.getElementById('bs-world-story-style')) return;
  const link=document.createElement('link');
  link.id='bs-world-story-style';link.rel='stylesheet';
  link.href=new URL('./worldStories.css',import.meta.url).href;document.head.append(link);
}

export function mountWorldNote(panel, id, { garden = false, open = false } = {}) {
  const text = garden ? "畦角插瓦片的地方，阿公种过菜。" : OBJECT_STORIES[id];
  if (!text) return;
  installWorldStoryStyles();
  const note = document.createElement('details');
  note.className = 'bs-world-note';
  note.dataset.storyFor=id;note.open=!!open;
  const summary = document.createElement('summary');
  summary.textContent = '说起这儿';
  const copy = document.createElement('p');
  copy.textContent = text;
  note.append(summary, copy);
  panel.append(note);
}
