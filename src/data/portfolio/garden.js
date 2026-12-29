/**
 * @fileoverview “后花园”的游戏、试玩记录与短片。
 * 游戏文件由 scripts/garden/sync.mjs 同步进 public/play。
 */
import previews from './garden-previews.json';

export const gardenContent = {
  masthead: {
    eyebrow: '副刊 · BACK GARDEN',
    title: '后花园',
    lead: '这是我在鹅创营做的游戏和短片。想玩一会儿，可以进寿司店吃点东西，也可以去《碧山》里阿公家的院子逛逛。',
  },

  headline: {
    id: 'eyuzu',
    kicker: '值周游戏 · 像素寿司店',
    title: '鹅羽鮨',
    tagline: '一家只招待企鹅的寿司小店',
    summary: '轮到我们小组值周，我在群里开了家寿司店。大家点开链接就能坐在一起吃寿司、碰杯，吃完还有人回群里晒小票。这里是单机版，其他客人由电脑扮演。',
    howTitle: '怎么玩',
    how: [
      { label: '电脑', text: 'WASD 或方向键走路。走到空凳子旁按 E 坐下，坐下后按 M 点餐，按 C 干杯。' },
      { label: '手机', text: '按住屏幕拖动走路，点空凳子坐下。坐好后，点屏幕下方的按钮就能点餐、干杯。' },
    ],
    play: { href: '/play/eyuzu/index.html', label: '进店坐坐', note: '约 0.4 MB' },
    image: {
      preview: previews['eyu-store'], src: '/portfolio/garden/eyu-store-800.webp', srcSet: '/portfolio/garden/eyu-store-480.webp 480w, /portfolio/garden/eyu-store-800.webp 800w, /portfolio/garden/eyu-store-1200.webp 1200w',
      alt: '《鹅羽鮨》单机版里，企鹅围坐在吧台和餐桌旁吃寿司',
    },
  },

  bishan: {
    id: 'bishan',
    kicker: '个人创作 · 乡村生活模拟',
    title: '碧山',
    tagline: '放暑假了，回阿公家住几天',
    summary: '我本来想做个修房子的游戏，做着做着，发现自己想念的是家乡那间小屋。游戏里可以骑车去溪边钓鱼。回来要是懒得做饭，就交给猫管家阿粟。',
    howTitle: '阿粟怎么会隔墙做饭？',
    how: [
      { label: '试玩', text: '我拿桌子堵住厨房门，再走去溪边。回来一看，阿粟没进厨房，饭倒是做好了。' },
      { label: '改法', text: '后来我加了个条件，阿粟得先走到灶台前才能开火。再堵门试，阿粟进不去，饭也做不成。' },
    ],
    image: {
      preview: previews['bishan-yard'], src: '/portfolio/garden/bishan-yard-800.webp', srcSet: '/portfolio/garden/bishan-yard-480.webp 480w, /portfolio/garden/bishan-yard-800.webp 800w, /portfolio/garden/bishan-yard-1200.webp 1200w, /portfolio/garden/bishan-yard-1600.webp 1600w',
      alt: '《碧山》里阿公家的瓦屋、自行车、菜地和通往溪边的小路',
    },
    caption: '《碧山》实机画面',
    play: { href: '/play/bishan/index.html', label: '试玩碧山', note: '手机请横屏玩，第一次打开要等一会儿' },
  },

  gamesTitle: '和组员一起做的小游戏',
  games: [
    {
      id: 'tongsui',
      title: '糖水小铺',
      tagline: '亲手做一碗 3D 糖水',
      how: '先挑碗和勺子，再选底料、加配料。淋上奶，撒点装饰，给这碗糖水起个名字，就能保存成品卡了。',
      play: { href: '/play/tongsui/index.html', label: '做一碗', note: '约 21 MB' },
      image: { preview: previews['tongsui-play'], src: '/portfolio/garden/tongsui-play-h250.webp', srcSet: '/portfolio/garden/tongsui-play-h250.webp 1x, /portfolio/garden/tongsui-play-h500.webp 2x', alt: '《糖水小铺》里放在木桌上的一碗糖水' },
      extra: { preview: previews['tongsui-card'], src: '/portfolio/garden/tongsui-card-h250.webp', srcSet: '/portfolio/garden/tongsui-card-h250.webp 1x, /portfolio/garden/tongsui-card-h500.webp 2x', alt: '糖水小铺导出的成品卡', caption: '成品卡' },
    },
    {
      id: 'kitchen',
      title: '胡闹鹅厨房',
      tagline: '四篮食材随便搭，出餐才知道有多黑暗',
      how: '按顺序从主料、配料、调料和“小灵感”四个篮子里挑，一共选 4 到 11 样。下锅后，鹅老板会给这道菜的正宗度、暗黑度和可食性打分。',
      play: { href: '/play/kitchen/index.html', label: '做一单', note: '约 28 MB，第一次打开要等一会儿' },
      image: { preview: previews['kitchen-soup'], src: '/portfolio/garden/kitchen-soup-h250.webp', srcSet: '/portfolio/garden/kitchen-soup-h250.webp 1x, /portfolio/garden/kitchen-soup-h500.webp 2x', alt: '《胡闹鹅厨房》出餐卡上的“被全网拉黑的虾米汤”和三项评分' },
    },
    {
      id: 'luck',
      title: '鹅来切霉运',
      tagline: '拿这板霉豆腐出出气',
      how: '沿虚线划六刀，把一板霉豆腐切成 16 块。按住一块往外拖，松手就甩走了。清空一板可以再来一板，也可以收工领一张小票。',
      play: { href: '/play/luck/index.html', label: '切一板', note: '约 7 MB' },
      image: { preview: previews['luck-cut'], src: '/portfolio/garden/luck-cut-h250.webp', srcSet: '/portfolio/garden/luck-cut-h250.webp 1x, /portfolio/garden/luck-cut-h500.webp 2x', alt: '《鹅来切霉运》里一板等着切开的霉豆腐' },
      extra: { preview: previews['luck-poster'], src: '/portfolio/garden/luck-poster-h250.webp', srcSet: '/portfolio/garden/luck-poster-h250.webp 1x, /portfolio/garden/luck-poster-h500.webp 2x', alt: '鹅来切霉运的收工小票', caption: '收工小票' },
    },
  ],

  comic: {
    title: '《值周驿站》漫画手记',
    paragraphs: [
      '轮到我们组值周，十二个人在营员群里开了一条美食街。六家店开完，海报、游戏链接和大家晒的小票散在一周的聊天记录里。想回寿司店坐坐，得先翻回星期一。',
      '我按开店的顺序写了分镜，用即梦生成画面，把这一周做成了 10 章、40 格的互动漫画。我把《鹅羽鮨》的入口放在寿司店开张那一章，读到这儿，正好进店点一盘寿司。后来，组里的短片《我们这条街》也用上了这批画面。',
    ],
  },

  filmsTitle: '三部 AI 短片',
  filmsLead: '前两部可以看全片。《这一年》是音乐短片，这里只放了 12 秒无声画面。',
  films: [
    {
      id: 'guo-shengri',
      title: '过生日',
      meta: '剧情动画 · 1 分 55 秒',
      summary: '五位同事想给马维斯一个生日惊喜，结果音乐放早了，蛋糕也压坏了。我写了剧本和分镜，挑好镜头后再剪辑。看完初剪才发现，没读过剧本的人可能看不懂这场误会，我又补了几处提示。',
      video: '/media/guo-shengri-web.mp4',
      poster: previews['guo-shengri'],
      posterAlt: '六个戴围巾的角色围在蛋糕旁',
    },
    {
      id: 'hey-marvis',
      title: 'Hey, Marvis',
      meta: '像素闯关式产品短片 · 2 分 12 秒',
      summary: '文件误删了，电脑又卡住了，偏偏这时候还断了网。小企鹅碰到的这些麻烦，来自我在小红书收回的 51 份问卷和 5 次访谈。我整理出 29 条有效反馈，挑了几个场景写成游戏关卡，让 Marvis 来帮忙。',
      video: '/media/hey-marvis-web.mp4',
      poster: previews['hey-marvis'],
      posterAlt: '小企鹅站在书桌上喊“Hey, Marvis!”',
    },
    {
      id: 'zhe-yi-nian',
      title: '这一年',
      meta: '古今对话音乐短片 · 12 秒无声节选',
      summary: '古人和现代人坐在同一个小剧场里，聊工作变了、自己的脸被人冒用这些事。我写了剧本和歌词，也负责剪辑。原先想让台上的人轮流唱，可 AI 总把声音配错人。后来就让同一个人在画外唱，台上的人用动作交流。',
      video: '/media/zhe-yi-nian-excerpt-web.mp4',
      poster: previews['zhe-yi-nian'],
      posterAlt: '古人与现代人在舞台上看同一份文件',
      landscape: true,
    },
  ],

  neighbor: {
    kicker: '隔壁 · 互动影单',
    title: '鹅羽鮨 · 下饭放映室',
    summary: '我给寿司店配了份下饭片单，选了七部和吃饭有关的片子。放映室里有轻音乐，也有几个可以边吃边聊的话题。',
    href: 'https://mirasim.ai/@pc-5bfda68139d4894e245c/eyuzu-film-room',
    label: '去放映室',
  },

  creditsTitle: '素材的来路',
  credits: [
    { text: '《鹅羽鮨》的画面和三首配乐都由游戏代码实时生成，没有用外部素材。' },
    {
      text: '《糖水小铺》用了 Noto Sans SC 字体（SIL OFL 1.1）和 CC0 动作音效采样。背景音乐是《Summer (Nature\'s Crescendo)》，默认关闭，可以在右上角打开。企鹅造型参考了腾讯 QQ，属个人创作。',
    },
    {
      text: '《胡闹鹅厨房》的配乐是 Kevin MacLeod 的《Fluffing a Duck》《Jaunty Gumption》，按 CC BY 4.0 使用，做了节选和音量调整。字体为 Noto Sans SC 和 ZCOOL XiaoWei（SIL OFL 1.1）。',
      links: [
        { label: 'incompetech.com', href: 'https://incompetech.com/' },
        { label: 'CC BY 4.0', href: 'https://creativecommons.org/licenses/by/4.0/' },
        { label: '完整署名', href: '/play/kitchen/licenses/BGM署名.md' },
      ],
    },
    { text: '《鹅来切霉运》用了 ZCOOL KuaiLe 字体（SIL OFL 1.1）。两首配乐都由脚本合成。' },
    {
      text: '《过生日》的角色沿用了腾讯 Marvis 的官方形象，故事和角色性格是我的二次创作。配乐是 Scott Buckley 的《Growing Up》，按 CC BY 4.0 使用，与动画同步并调整了音量。',
      links: [
        { label: 'scottbuckley.com.au', href: 'https://www.scottbuckley.com.au/library/growing-up/' },
        { label: 'CC BY 4.0', href: 'https://creativecommons.org/licenses/by/4.0/' },
      ],
    },
    { text: '《Hey, Marvis》的音效和配乐取自《超级马里奥》系列游戏。' },
    { text: '游戏和短片里用到了 AI 生成的画面。玩游戏时不需要调用 AI 模型。' },
  ],
};
