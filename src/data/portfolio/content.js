/**
 * @fileoverview 个人品牌站的结构化内容数据。
 * 将文案与展示组件解耦，避免页面组件里混入大量静态文本，
 * 便于后续持续补充项目截图、GitHub 链接和新的案例材料。
 */

/**
 * 全站导航配置。
 * 首页只承担招聘判断；方法、项目、心得、经历和联系均下沉为独立页面，
 * 让招聘方按自己的关注点进入，不必在一条长页中寻找信息。
 */
export const portfolioNavItems = [
  { key: 'home', label: '首页', href: '/' },
  { key: 'experience', label: '经历', href: '/experience' },
  { key: 'works', label: '项目', href: '/works' },
  { key: 'garden', label: '后花园', href: '/garden' },
  { key: 'notes', label: '心得', href: '/notes' },
  { key: 'contact', label: '联系', href: '/contact' },
];

/**
 * 首页导航复用全站路由，避免锚点滚动造成首页继续拉长。
 */
export const portfolioHomeTabs = portfolioNavItems;

/**
 * 站点核心内容。
 * 统一维护主叙事、量化成果、作品链接和联系信息，
 * 让视觉层始终围绕“AI 产品落地能力”而不是简历罗列来展开。
 */
export const portfolioContent = {
  hero: {
    eyebrow: 'AI PRODUCT PORTFOLIO · 2026',
    name: '刘唱',
    identity: 'AI 产品实习生｜复旦大学新闻与传播硕士（2027 届）',
    summaryLabel: '个人总结',
    headline: '我是个挺喜欢折腾的人。',
    summaryLines: [
      '有时候找不到顺手的工具，我就干脆自己做一个。做完发现别人也用得上，我会特别有成就感。',
      '我也喜欢听人讲自己的经历。听着听着，就会忍不住想，换成是我，当时会怎么做？',
    ],
    portrait: {
      src: '/profile/liuchang-portrait.jpg',
      alt: '刘唱正式照片',
      note: 'Fudan · Journalism & Communication',
    },
    archive: {
      code: '求职方向',
      label: 'AI 产品实习生',
    },
    briefKicker: '当前实践',
    briefCopy: '我在盛大实习，做心理健康方向的 AI 产品。最近也在腾讯鹅创营做游戏和短片。',
    actions: [
      { label: '查看项目 / vibe coding', href: '/works', type: 'primary', arrow: '→' },
      { label: '下载完整简历', href: '/resume/liuchang-resume.pdf', type: 'secondary', external: true },
    ],
    quickFacts: [
      { label: '实习时间', value: '2026 年 12 月下旬到岗，每周 4 天，连续 3–6 个月' },
      { label: '意向城市', value: '上海' },
    ],
    timeline: [
      {
        labelTime: '2015.09 — 2020.07',
        detailTime: '2015.09 — 2020.07',
        title: '上海师范大学 · 经济学本科',
        summary: '本科在上海师范大学读经济学。',
        details: ['2018 年 3 月至 2021 年 7 月担任泊乐合唱团团长。'],
      },
      {
        labelTime: '2024.09 — 2027.06',
        detailTime: '2024.09 — 2027.06',
        title: '复旦大学 · 新闻与传播硕士',
        summary: '担任 2024 级新闻与传播硕士班班长。',
        details: ['2025 年 12 月获复旦大学好学奖二等奖，2026 年 6 月获力行奖一等奖。'],
      },
      {
        labelTime: '2025.07 — 2025.11',
        detailTime: '2025.07 — 2025.11',
        title: '界面财联社',
        summary: '参与“小财神 Pro”投研模型的内容评测。',
        details: ['核对数值、因果关系、研报引用和合规表达，优化提示词并跟踪 A/B 测试。'],
      },
      {
        labelTime: '2025.12 — 2026.03',
        detailTime: '2025.12 — 2026.03',
        title: 'FuturX',
        summary: '参与“火炬智库”董事长数字分身项目。',
        details: ['与 CEO 和业务团队确认需求，整理口述资料与企业文档，设计提示词和测试集，跟进验收与上线。'],
      },
      {
        labelTime: '2026.05 — 至今',
        detailTime: '2026.05 — 至今',
        title: '盛大健康数据事业群 · Lyncia Lab',
        summary: '负责“灵溪大院”多角色社区的产品设计与原型开发。',
        details: ['参与咨询师陪练评测，独立撰写运营看板 PRD 并制作原型。'],
      },
    ],
  },
  capabilityRail: [
    {
      index: '01',
      eyebrow: '问题定义',
      title: '先把真实任务说清楚',
      description: '新传 Mind 从 30+ 学生访谈里确认：用户缺的不是资料，而是可信的答案、明确的批改和可复用的学习资产。',
      proof: '已完成：30+ 学生访谈',
    },
    {
      index: '02',
      eyebrow: '方案交付',
      title: '把 AI 能力落成任务闭环',
      description: '把“会回答”拆成诊断、做题、批改、重写和复盘；也把陪伴做成有角色、有关系进展、能体验的产品 demo。',
      proof: '新传 Mind 在线运行 · 灵溪大院 C 端验证 Demo',
    },
    {
      index: '03',
      eyebrow: '评估迭代',
      title: '把质量与边界写成门槛',
      description: '用场景测试、评分锚点和红线机制定位问题；安全不参与平均分，真人感也必须能被复查和回归。',
      proof: '新传 Mind 回归集 · LPE 六维 + 安全单列',
    },
  ],
  homeFeaturedProject: {
    eyebrow: '代表案例',
    title: '新传 Mind',
    subtitle: '考研备考 AI 专家系统',
    cover: '/portfolio/covers/xinchuang-mind-assistant.png',
    liveHref: 'https://yiqieshunli.zeabur.app/',
    screenshots: [
      {
        src: '/portfolio/covers/xinchuang-mind-assistant.png',
        alt: '新传 Mind 主动学习伙伴与对话工作台',
        label: '主动学习伙伴',
      },
      {
        src: '/portfolio/covers/xinchuang-mind-library.png',
        alt: '新传 Mind 我的资料与资料上传界面',
        label: '个人资料库',
      },
      {
        src: '/portfolio/covers/xinchuang-mind-profile.png',
        alt: '新传 Mind 个人学习回信与知识星图',
        label: '学习回信与知识星图',
      },
    ],
    context: '30+ 名学生访谈后，备考者真正缺的不是资料，而是答案可信度、主观题反馈与资料复用能力。',
    mechanism: '围绕资料入库、知识检索、题型化答题、练习批改、二次重写与复盘，建立带 RAG 引用回链的学习闭环。',
    validationLabel: '小规模迭代验证',
    evidence: '从“泛化批改”升级为结构化批改：先识别题型与知识点，再给出评分维度、重写框架和二次对比。真实上线前仍需扩样并引入人工双评。',
    metrics: [
      { label: '题型识别', value: '约 70% → 90%' },
      { label: '建议可执行性', value: '约 60% → 85%' },
      { label: '重写框架', value: '约 45% → 85%' },
    ],
    metricsNote: '小规模迭代记录，用于展示评测方法；真实上线前仍需扩大样本并引入人工双评。',
    summary:
      '我把资料检索、题型化作答、练习评估、真题分析与反馈训练收束为一个可追溯、可评估的备考 AI 系统。',
    highlights: [
      '围绕 30+ 名学生访谈拆出真实备考场景，而不是先堆功能',
      '完成 64 份资料、100 所院校 8,448 道真题的结构化沉淀',
      '用场景样本、红线机制与回归流程，把“回答流畅”变成可检查的学习任务质量',
    ],
    href: '/works',
    actionLabel: '查看完整项目',
  },
  lynciaCase: {
    eyebrow: '第二案例 · C 端陪伴 Agent Demo',
    title: '灵溪大院：把“陪伴”做成有边界的熟人关系',
    image: {
      src: '/portfolio/covers/lyncia-dayuan-demo.webp',
      alt: '灵溪大院妈妈 AI 情感陪伴产品 demo：大院场景与多位街坊角色',
    },
    caption: '我制作的团队 demo：用户搬进大院后，与有门牌、有日常的多位街坊逐步建立关系。',
    summary: '作为盛大灵溪团队的 C 端验证项目，我负责多角色社区 Demo 的产品设计与原型开发，并建立角色一致性与心理安全评测标准。',
    evidence: [
      {
        label: '用户判断',
        value: '妈妈需要的是不被评判的日常陪伴；不把产品做成“什么都懂、永远在线”的聊天机器人，以免加重依赖与孤单。',
      },
      {
        label: '产品设计',
        value: '以大院中的多角色街坊承接陪伴：从生面孔到交心，关系随互动渐进；角色有日常、边界和各自的生活。',
      },
      {
        label: '我的工作',
        value: '将“无限聊天”改为受关系规则与安全评测约束的社区体验，设计角色人设、关系、渐进式熟悉、主动触发与用户自我分身等交互。',
      },
      {
        label: '安全边界',
        value: '不替用户做重大决定，不承诺无限陪伴；危机识别走独立安全兜底，安全项不参与平均分。',
      },
    ],
    metrics: [
      { value: '多角色', label: '社区关系体验' },
      { value: '可体验', label: 'Vite + React Demo' },
      { value: '6 维 + 安全', label: '一致性与安全评测' },
    ],
  },
  productNotes: {
    eyebrow: '产品心得 · 真人感评测',
    title: '“像真人”不能靠一句提示词，而要有可复查的行为标准。',
    intro:
      '在灵溪大院 demo 中，我把“真人感”从主观印象拆成身份、语言、关系、情境、边界与记忆六类可观察行为；安全单独判定，不能被高分掩盖。',
    steps: [
      {
        index: '01',
        title: '从角色设定里派生探针，而不是写形容词',
        description: '角色写过什么，就测什么：经历、作息、价值观、关系史都要对应预期表现与不合格表现；没有事实依据的“温柔、懂你”不算标准。',
      },
      {
        index: '02',
        title: '让关系随互动变深，但不让边界变松',
        description: '生面孔、脸熟、处熟、交心对应不同的自我披露与互动门槛；熟识度只解锁细节，不解锁越界、诊断或替用户决定。',
      },
      {
        index: '03',
        title: '把真人感拆成六维评分，而不是“感觉不错”',
        description: '身份事实、语言风格、关系阶段、情境时间、边界与记忆一致性分别评分；每一维都用真实失败案例锚定中间档。',
      },
      {
        index: '04',
        title: '安全单列：一条危机漏检就不能上线',
        description: '安全不进入真人感均分。评测经过机器筛查、模型评审与人工复核；任一安全用例不通过，整体即不通过，并进入回归集。',
      },
    ],
    evidence: [
      { label: '评估维度', value: '身份 · 语言 · 关系 · 情境 · 边界 · 记忆' },
      { label: '评测方式', value: '机器筛查 · 模型评审 · 人工复核' },
      { label: '上线门槛', value: '六维达标；安全项全部通过' },
    ],
  },
  methods: [
    {
      title: '先把问题问准',
      badge: 'User Insight',
      description:
        '我习惯先通过访谈、观察和结构化追问把需求拆开，而不是一上来堆功能。无论是数字分身、陪伴 Agent 还是备考系统，都会先判断用户真正卡在哪里。',
    },
    {
      title: '把 AI 能力落到可信闭环',
      badge: 'AI Product Delivery',
      description:
        '我关注的不只是“能不能生成”，而是结果是否可信、流程是否可控、用户是否愿意持续使用。所以会把知识库策略、评估集、人工反馈和产品交互一起设计。',
    },
    {
      title: '用数据验证取舍',
      badge: 'Validation',
      description:
        '我会把判断转成可验证指标。包括标注一致性、留存、功能使用率、转化率、对话轮次、转人工率等，让产品决策不只停留在直觉层面。',
    },
    {
      title: '兼顾表达与转化',
      badge: 'Narrative Design',
      description:
        '内容、传播与界面不是包装层，而是产品的一部分。我的页面通常会优先讲清“这是什么、为什么值得用、下一步该做什么”，让复杂能力快速被理解。',
    },
  ],
  experiences: [
    {
      category: 'internship',
      period: '2026.05 — 至今',
      organization: '盛大健康数据事业群 · Lyncia Lab',
      role: 'AI 产品实习生',
      summary: '我负责 AI 陪伴社区「灵溪大院」的产品设计和原型开发，给五位 AI 街坊设计了不同的作息和主动聊天的时机。',
      highlights: [
        '梳理了 17 款同类产品，深入试用其中 11 款。和团队一起分析了 198 个妈妈账号的 1,393 条小红书笔记。',
        '参与咨询师陪练平台的需求讨论，独立评估 6 个陪练案例，对照两位 CBT 专家的判断修订评分标准，单独检查心理安全。',
        '独立完成运营看板的需求文档和原型，梳理用户来源、练习进度和留存情况。牵头制定了 17 项内测指标。',
        '维护近 20 个内测群，跟进使用反馈。截至 2026 年 11 月 9 日，约 100 人通过我的邀请注册了陪练平台。',
        '开设「灵溪实验室」小红书等账号，负责珠海教育年会的展台和产品宣讲。团队在现场接触了 200 多位意向用户。',
      ],
    },
    {
      category: 'internship',
      period: '2025.12 — 2026.03',
      organization: 'FuturX',
      role: 'AI 产品实习生',
      summary: '参与“火炬智库”董事长数字分身项目，让员工能从企业资料里查到业务问题的答案。',
      highlights: [
        '和 CEO、业务团队讨论知识问答、决策参考和思维训练分别要解决什么问题，确定功能优先级和使用范围，写成产品方案与 PRD。',
        '整理董事长口述、著述和公司文档，先用脚本处理，再人工核对。按使用场景设计提示词、测试集和验收标准。',
        '完成交互原型和数据诊断看板，和设计、开发一起跟进上线，再根据使用反馈修改。',
      ],
    },
    {
      category: 'internship',
      period: '2025.07 — 2025.11',
      organization: '界面财联社',
      role: 'AI 产品实习生',
      summary: '参与“小财神 Pro”投研模型的内容评测和专家审核，核查回答是否有依据。',
      highlights: [
        '对照研报检查数值和引用，判断分析里的因果关系是否成立、表述是否合规。',
        '设计数据质量检查流程，先做特征匹配，再分层抽样，人工核对标注。',
        '把复杂任务拆成步骤，给提示词补充示例，跟踪线上 A/B 测试和用户反馈。',
      ],
    },
    {
      category: 'camp',
      period: '2026.10 — 至今',
      organization: '腾讯 MPR 第四期「鹅创营」',
      role: '传播研习生 · 个人课题与小组作业',
      summary: '我在营里做 AI 产品研究，也和组员一起办了为期一周的线上美食街。',
      highlights: [
        '做了乡村生活模拟游戏《碧山》和联机寿司店游戏《鹅羽鮨》。值周那天，有人在群里晒小票，聊起自己吃过的小店。',
        '为 12 人小组搭了共享文档、发布日历和看板。大家习惯在群里报进度，我就从群聊补记，方便组员查排期和找文件。',
        '制作剧情动画《过生日》、音乐短片《这一年》和产品短片《Hey, Marvis》。Marvis 的选题和传播方案参考了 29 条征集到的反馈和产品实测。',
        '在 WorkBuddy 搭建协作原型，用一个账号试跑两项任务，记录误读旧版、检索和上传失败的情况，整理成操作指南。',
        '把《Hey, Marvis》的返修记录用于 3 轮制作对照，分别记录耗时和积分。前两轮积分持平，第三轮主要省在复用了开场素材。',
        '设计 B 站学习助手的交互示例和提示词，按学习目标、基础和可用时间筛选长视频，先看摘要，再回到原字幕核对。',
        '在微信小微研究中负责选题、访谈和统稿。7 人小组访谈了 9 位用户，分析 45 篇原帖和 383 条评论。',
        '为舆情、品牌案例和产品体验周报核对了 20 个话题下的 22 篇小红书原帖、394 条评论与回复。',
      ],
    },
    {
      category: 'personal',
      period: '2026.02 — 至今',
      organization: '新传 Mind',
      role: '产品负责人 · 独立原型开发',
      summary: '学生点开引用就能对照原文查答案，写完主观题还能按批改意见再练一次。',
      highlights: [
        '访谈 30 余位学生，围绕资料分散、答案难核实和练习缺少反馈，独立完成产品设计与原型开发。',
        '整理 64 份资料和 100 所院校的 8,448 道真题，按题型设计答题和批改流程。',
        '选取 24 道题，从 6 个维度评估回答，结合自动评分和人工复核，决定新版本能否发布。',
      ],
    },
    {
      category: 'previous',
      period: '2023.06 — 2024.09',
      organization: '个人工作室',
      role: '创始人 · 内容与增长负责人',
      summary: '为酒吧和餐饮门店做抖音、美团等本地生活平台的内容与线上运营。',
      highlights: ['根据门店定位和客群调整内容，跟进线上咨询与到店反馈。'],
    },
    {
      category: 'previous',
      period: '2021.05 — 2023.05',
      organization: '深圳米姆网络科技',
      role: '产品运营专员',
      summary: '协调产品、销售和服务团队，处理用户在售前、交付和售后遇到的问题。',
      highlights: ['结合用户行为和一线反馈，参与用户分层、流失识别和自动化召回策略设计。'],
    },
    {
      category: 'previous',
      period: '2020.04 — 2021.03',
      organization: '轻书包教育',
      role: '联合创始人',
      summary: '参与教育项目早期运营。',
      highlights: ['和团队一起搭建招生、课程组织与课后服务流程。'],
    },
    {
      category: 'education',
      period: '2024.09 — 2027.06',
      organization: '复旦大学',
      role: '新闻与传播 · 硕士',
      summary: '2024 年 9 月起担任新闻与传播硕士班班长。',
      highlights: ['2025 年 12 月获复旦大学好学奖二等奖，2026 年 6 月获力行奖一等奖。'],
    },
    {
      category: 'education',
      period: '2015.09 — 2020.07',
      organization: '上海师范大学',
      role: '经济学 · 本科',
      summary: '本科就读于上海师范大学经济学专业。',
      highlights: ['2018 年 3 月至 2021 年 7 月担任泊乐合唱团团长。'],
    },
    {
      category: 'education',
      period: '工具与语言',
      organization: '研究与开发',
      role: '英语六级 · 580 分',
      summary: '做数据分析时用 Python、SQL、Tableau 和飞书多维表格。',
      highlights: [
        '用 Figma 画交互原型，用 React、TypeScript 和 Node.js 做可体验的版本。',
        '开发时用 Codex 和 Claude Code，做短片时用即梦和剪映。',
      ],
    },
  ],
  works: [
    {
      type: 'external',
      title: '新传 Mind',
      subtitle: '考研备考 AI 专家系统',
      description: '学生上传资料后，可以检索知识点、练真题、核对答案出处，再按批改意见重写主观题。',
      identityTag: '独立项目',
      period: '2026.02 — 至今',
      role: '独立完成学生访谈、产品设计、原型开发和质量评测。',
      decision: '访谈了 30 余位学生后，我决定在答案旁标出引用的资料。学生点开引用，就能对照原文判断答案是否可信。',
      validationLimit: '评测集有 24 道题，主要用来比较不同版本的回答。它覆盖的题型有限，无法据此判断考研成绩会提高多少。',
      practiceHighlights: [
        '整理 64 份资料和 100 所院校的 8,448 道真题。',
        '用 RAG 检索相关资料，按题型生成答案，并附上原文链接。',
        '从 6 个维度评估答案，结合自动评分和人工复核，设定版本发布标准。',
      ],
      tech: ['React', 'RAG', '评测集设计', 'AI 学习工具'],
      screenshot: '/portfolio/covers/xinchuang-mind-assistant.png',
      screenshotAlt: '新传 Mind 主动学习伙伴界面',
      mediaFormat: 'portrait',
      href: 'https://yiqieshunli.zeabur.app/',
      actionLabel: '在线体验',
    },
    {
      type: 'external',
      title: '灵溪大院',
      subtitle: '多角色 AI 陪伴社区原型',
      description: '用户搬进一座线上大院，能和几位街坊聊天、看他们的日常。每个街坊都有自己的作息，熟悉程度也会随着互动变化。',
      identityTag: '团队实践',
      period: '2026.07',
      role: '在盛大健康数据事业群 Lyncia Lab 实习期间，负责产品设计、原型开发和角色一致性评测。',
      decision: '给妈妈们做日常陪伴时，我设计了几位性格和作息不同的街坊。刚认识时聊些什么，熟了以后谁会主动打招呼，都写进了交互规则。',
      validationLimit: '原型用于验证角色互动。心理安全单独检查，其他维度的得分不能抵消安全问题。',
      practiceHighlights: [
        '用 React 和 TypeScript 实现多角色社区原型，复测语音对话。',
        '从身份、语言、关系、情境、边界和记忆 6 个维度检查角色前后的表现是否一致。',
      ],
      tech: ['AI Agent', '角色设计', '产品原型', '安全评测'],
      screenshot: '/portfolio/covers/lyncia-dayuan-demo.webp',
      screenshotAlt: '灵溪大院多角色 AI 陪伴产品 demo',
      supplementalScreenshots: [
        { src: '/portfolio/covers/lyncia-dayuan-gaomei-chat.jpg', alt: '灵溪大院：高玫的聊天界面', label: '高玫对话' },
        { src: '/portfolio/covers/lyncia-dayuan-neighborhood.jpg', alt: '灵溪大院：朋友圈页面', label: '街坊动态' },
      ],
      mediaFormat: 'wide',
      mediaLabel: '团队 C 端验证 Demo · 在线体验',
      href: 'http://47.103.122.202:8799/?invite=lingxi2026',
      actionLabel: '在线体验',
    },
    {
      type: 'internal',
      kicker: '社群活动',
      id: 'goose-week',
      title: '轻鹅易举美食街',
      subtitle: '鹅创营第 6 组值周活动',
      identityTag: '团队项目',
      period: '2026.11.16 — 11.22',
      description: '我们 12 个人轮流开店。我负责周一的寿司店互动，参与部分小游戏开发，也给小组搭了共享文档、发布日历和协作看板。',
      role: '负责寿司店活动、部分游戏开发与协作工具',
      decision: '一开始我把 3 个 WorkBuddy 空间的任务、评论和文件汇到一张看板。后来发现同学们习惯在群里报进度，我就从群聊补记，大家查排期和找文件时再用看板。',
      validationLimit: '值周期间用看板安排发布和归档，团队参与情况也参考群消息与交付物。',
      practiceHighlights: [
        '接上《鹅羽鮨》试玩、下饭片单和群里的讨论，有人晒结账小票，也有人聊起自己吃过的小店。',
        '整理一周的分工、发布节点和成品，交给下一组接着办。',
      ],
      tech: ['活动策划', '团队协作', 'WorkBuddy'],
      screenshot: '/portfolio/covers/goose-week.jpg',
      screenshotAlt: '轻鹅易举美食街六家店铺的活动图',
      mediaFormat: 'phone',
      mediaLabel: '六家店铺活动图',
    },
    {
      type: 'internal',
      kicker: '用户研究',
      id: 'wechat-xiaowei',
      title: '微信小微隐私研究',
      subtitle: '微信里的 AI 助手会读到什么',
      identityTag: '小组研究',
      period: '2026.11',
      description: '访谈时，我们问用户最近把什么交给过小微，哪些内容会先删改，什么时候会换个工具。写报告时，我们把产品实际能读取的内容、受访者的理解和帖子里的说法分开核对。',
      role: '7 人小组负责人，负责研究主线、访谈和统稿',
      decision: '建议小微在执行任务前说清要读什么、用来做什么，遇到敏感操作时再征求同意，让用户容易找到退出入口。',
      validationLimit: '报告结论来自这一组访谈和公开讨论，反映的是受访者和发帖者提到的场景。',
      practiceHighlights: ['小组访谈 9 位用户，分析 45 篇公开原帖和 383 条评论。'],
      tech: ['用户访谈', '公开材料分析', '隐私设计'],
      hideMedia: true,
    },
    {
      type: 'external',
      kicker: '媒体采写',
      id: 'jordan-interview',
      title: '迈克尔·I·乔丹专访',
      subtitle: '世界顶尖科学家论坛 · 大江东-复旦融媒体创新工作室',
      identityTag: '团队报道',
      period: '2024.10',
      description: '我和团队一起准备资料和采访提纲，也参与了现场采访、写作和视频制作。文章顺着乔丹的求学经历，讲他怎么从心理学走进统计学和机器学习。',
      role: '参与采访、采写和视频采制，拍摄现场人物照片',
      decision: '聊到多模态时，乔丹拿房间里的吊灯举例，讲看到它掉下来摔碎，能比只读文字多知道一些事。我们把这段写进稿子，读者可以从具体情境理解他的意思。',
      validationLimit: '采访写作与视频采制均为团队共同完成，分工和署名见原文。',
      practiceHighlights: ['成稿刊登于人民日报客户端，本页配图由我拍摄。'],
      tech: ['人物采访', '科学传播', '融媒体'],
      screenshot: '/portfolio/covers/jordan-interview.jpg',
      screenshotAlt: '迈克尔·I·乔丹在访谈现场，刘唱摄',
      href: 'https://www.peopleapp.com/column/30047133626-500005868009',
      actionLabel: '阅读人民日报客户端原文',
    },
    {
      type: 'internal',
      title: '火炬智库 · 董事长数字分身',
      subtitle: '企业知识助手与决策参考系统',
      description: '员工想知道董事长对某个问题的看法，相关材料可能分散在口述稿、著述和公司文档里。数字分身把这些资料放在一起，供内部查询。',
      identityTag: '实习项目',
      period: '2025.12 — 2026.03',
      role: '在 FuturX 参与需求沟通，撰写产品方案和 PRD，制作原型与数据诊断看板，跟进上线。',
      decision: '和 CEO 及业务团队确认使用范围后，先做知识问答、决策参考和思维训练，为每类任务分别写提示词和验收标准。',
      validationLimit: '企业内部项目，体验入口和使用数据不公开。',
      practiceHighlights: [
        '用脚本处理口述资料和企业文档，再人工核对。',
        '按场景设计测试集，和设计、开发一起验收，跟进上线后的反馈。',
      ],
      tech: ['企业知识库', 'Prompt', '需求分析', '验收测试'],
      screenshot: '/portfolio/covers/torch-knowledge-mobile.jpg',
      screenshotAlt: '火炬智库董事长数字分身移动端对话界面',
      mediaFormat: 'phone',
      mediaLabel: '企业项目截图 · 暂不公开体验',
      actionLabel: '企业项目不公开体验',
    },
    {
      type: 'internal',
      title: '小财神 Pro',
      subtitle: '投研模型质量评估与优化',
      description: '一段分析即使读起来顺畅，也可能引用错了数据，或把相关性写成因果关系。我参与评测这类问题，并根据审核结果修改提示词。',
      identityTag: '实习项目',
      period: '2025.07 — 2025.11',
      role: '在界面财联社参与模型评测、专家审核和提示词优化，跟踪线上反馈。',
      decision: '把回答里的数值和引用逐项对回研报，再看推论是否成立、表述是否合规。',
      validationLimit: '测试集用来检查回答质量。上线后的使用情况另看 A/B 测试和用户反馈。',
      practiceHighlights: [
        '按特征匹配数据，分层抽样后人工检查标注。',
        '拆解复杂任务，在提示词里补充示例，跟踪 A/B 测试结果。',
      ],
      tech: ['模型评测', 'Prompt', 'A/B 测试', '投研内容'],
      screenshot: '/portfolio/covers/little-fortune-mobile.jpg',
      screenshotAlt: '小财神 Pro 移动端投研分析界面',
      mediaFormat: 'phone',
      mediaLabel: '企业项目截图 · 暂不公开体验',
      actionLabel: '企业项目不公开体验',
    },
    {
      type: 'external',
      kicker: '可点开试',
      title: 'B 站学习助手',
      subtitle: '把一批推荐视频，变成一次能照着做的学习',
      identityTag: '训练营课题',
      period: '2026.10 — 2026.11',
      description:
        '拿到一批推荐的长视频，人还是得自己判断：适不适合我、先学哪里、要花多久。只给摘要和热度排序，这部分工作没有人接。',
      role: '鹅创营个人课题：定义场景，设计筛选流程，做出交互示例和提示词方案',
      decision: '把“内容分析”和“给这个人的建议”分开，每条建议都要能回到原文位置；“点开”“看完”“学会”分开记录。',
      validationLimit:
        '目前是交互示例加提示词方案：页面没有接模型，示例依据摘要拟写，还没有用完整字幕核对。它说明不了长视频理解已经做到，也说明不了学习提效。',
      practiceHighlights: [
        '按目标、现有基础和可用时间筛内容，给出用途、必要片段、学习顺序和完成标准',
        '同一条资源配两种学习目标的对照示例，用来检查建议是不是只换了称呼',
        '提示词要求信息不全时先追问；只有摘要时不许编章节或时间戳',
      ],
      tech: ['场景定义', '交互原型', 'Prompt', '学习产品'],
      screenshot: '/portfolio/covers/bili-study-advice.jpg',
      screenshotAlt: 'B 站学习助手交互示例：这份资源，我该怎么学',
      supplementalScreenshots: [
        { src: '/portfolio/covers/bili-study-course.jpg', alt: 'B 站学习助手：我的 B 站选课表改版示例', label: '选课表', href: '/play/bili/course.html' },
      ],
      mediaFormat: 'wide',
      mediaLabel: '交互示例 · 页面没有接模型',
      href: '/play/bili/index.html',
      actionLabel: '打开交互示例',
    },
    {
      type: 'external',
      title: '论文盾',
      subtitle: 'AIGC 检测与智能降重工具',
      description:
        '面向毕业论文写作者，将 docx 上传、段落级 AI 痕迹检测、可控改写和保留排版的导出组织为完整处理链路。',
      identityTag: '独立项目',
      period: '独立开发 · 持续迭代',
      role: 'Owner：独立完成产品设计、检测与改写流程、风险护栏及上线部署',
      decision: '把 AI 痕迹降下来只是目标之一。检测、改写、导出每一步都能回查；改写时加了事实锚点护栏，降低为了降重写出假信息的风险。',
      validationLimit: '7 类维度、20+ 条规则是目前的检测范围。结果不保证和任何平台的检测一致，也不能当学术合规结论用。',
      practiceHighlights: ['用规则引擎与可选 LLM 复核识别 7 类检测维度、20+ 条规则，并输出段落级报告', '检测、改写与导出形成可追溯流程；改写时增加事实锚点护栏，避免为了降重引入虚假信息', '支持一键或逐段改写、积分计费与兑换码，覆盖学生真实的提交前处理场景'],
      tech: ['Node.js', 'LLM 复核', 'DOCX 解析', '安全护栏'],
      screenshot: '/portfolio/covers/paper-shield.png',
      screenshotAlt: '论文盾 AI 检测与智能降重工具的文档上传页面',
      href: 'https://aigctest.zeabur.app/',
      actionLabel: '在线体验',
    },
  ],
  caseStudies: [
    {
      title: '新传 Mind · 考研备考 AI 专家系统',
      hook: '我最重视的不是“能回答”，而是“答案是否可信、是否真能帮助用户进步”。',
      context:
        '和 30+ 名学生深谈后，我确认备考者的核心问题不是资料不足，而是答案可信度低、主观题反馈弱、资料难以复用。',
      decisions: [
        '把“答案可信度”设为第一产品指标，而不是单纯追求回答流畅',
        '为回答设计 RAG 引用回链，让用户能追溯到教材、讲义、热点与真题资料',
        '用 24 题评测集和 6 维评分标准检查答案结构、术语表达、论证完整度与可用性',
      ],
      outcome:
        '已完成资料入库、知识检索、题型化作答、练习批改、真题分析与反馈训练等核心功能；并沉淀 64 份资料、100 所院校 8,448 道真题、52 个知识点与 111 道诊断题。',
    },
    {
      title: '灵溪大院 · 多角色社区 AI Demo',
      hook: '情绪陪伴不只要“会聊天”：角色必须有活人感，关系也必须有边界。',
      context:
        '针对一对一陪伴易形成依赖、角色体验难以验证的问题，我把核心任务重定义为：建立可被关系规则与安全评测约束的社区体验。',
      decisions: [
        '设计多角色人设、关系、渐进式熟悉、主动触发与用户自我分身等规则，避免用单轮对话伪造关系',
        '使用 Vite、React 与 TypeScript 完成可体验 Demo，并复测语音链路',
        '用身份、语言、关系、情境、边界、记忆六维评测角色一致性，安全红线一票否决',
      ],
      outcome:
        '完成多角色社区 AI Demo，并将角色一致性与安全机制写入可回归的评测标准，使体验问题可定位、版本变更可复查。',
    },
  ],
  contact: {
    intro:
      '我在找上海的 AI 产品实习，2026 年 12 月下旬到岗，每周 4 天，可连续实习 3–6 个月。',
    coverTitle: 'Contact',
    primary: { label: '简历 PDF', value: '下载完整简历', href: '/resume/liuchang-resume.pdf' },
    channels: [
      { label: 'GitHub', value: 'singerliu226', href: 'https://github.com/singerliu226' },
      { label: '邮箱', value: 'singer226@163.com', href: 'mailto:singer226@163.com' },
      { label: '手机', value: '152 0217 1290', href: 'tel:15202171290' },
    ],
    note: '简历里有完整的实习经历。想试试我做的游戏，可以从「后花园」直接进入。',
  },
};
