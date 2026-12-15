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
    identity: 'AI 产品经理｜复旦大学新闻与传播硕士（2027 届）',
    summaryLabel: '个人总结',
    headline: '我喜欢在生活/工作中发现真实用户问题，在调研后快速搭建，推动实现可验证的 AI 产品闭环。',
    summaryLines: [
      '目标岗位：AI 产品经理。具备 AI 产品实习与端到端 AI 应用原型经验，覆盖陪伴 Agent、企业知识助手、投研模型与学习工具。',
      '在鹅创营做了《碧山》《鹅羽鮨》和三部短片，也给值周小组做了发布日历和协作看板。',
    ],
    portrait: {
      src: '/profile/liuchang-portrait.jpg',
      alt: '刘唱正式照片',
      note: 'Fudan · Journalism & Communication',
    },
    archive: {
      code: '求职方向',
      label: 'AI 产品经理',
      description: 'AI Agent · RAG · 评测体系',
    },
    briefKicker: '当前实践',
    briefCopy: '在盛大健康数据事业群 Lyncia Lab 参与 AI 心理健康产品，推进 C 端女性日常陪伴与 B 端咨询师陪练的研究、产品设计、AI 评测与体验验证。',
    actions: [
      { label: '查看项目 / vibe coding', href: '/works', type: 'primary', arrow: '→' },
      { label: '下载完整简历', href: '/resume/liuchang-resume.pdf', type: 'secondary', external: true },
    ],
    quickFacts: [
      { label: '意向岗位', value: 'AI 产品经理' },
      { label: '意向城市', value: '上海及长三角' },
      { label: '代表项目', value: '新传 Mind · 可在线体验' },
    ],
    timeline: [
      {
        labelTime: '2015.09 — 2020.07',
        detailTime: '2015.09 — 2020.07',
        title: '上海师范大学 · 经济学',
        summary: '建立商业分析与结构化思考底层能力。',
        details: ['经济学训练为后续的商业判断、结构化分析与产品思维打下基础。'],
      },
      {
        labelTime: '2024.09 — 2027.06',
        detailTime: '2024.09 — 2027.06',
        title: '复旦大学 · 新闻与传播硕士',
        summary: '系统训练内容理解、传播判断与用户洞察。',
        details: ['系统沉淀内容研究、传播判断与用户洞察能力，形成更稳定的问题理解框架。'],
      },
      {
        labelTime: '2025.06 — 2025.11',
        detailTime: '2025.06 — 2025.11',
        title: '界面财联社',
        summary: '进入垂类模型产品，开始系统做评测与提示词迭代。',
        details: ['数据准备、提示词工程、模型评估与 A/B 测试，让 AI 产品验证能力逐步成型。'],
      },
      {
        labelTime: '2025.12 — 2026.03',
        detailTime: '2025.12 — 2026.03',
        title: 'FuturX',
        summary: '在企业知识助手中完成需求、资料、提示词、原型与上线跟进的完整链路。',
        details: ['与 CEO 和 10+ 位业务方沟通，沉淀 200+ 份资料、30+ 条场景提示词与测试验收标准。'],
      },
      {
        labelTime: '2026.04 — 至今',
        detailTime: '2026.04 — 至今',
        title: '盛大健康数据事业群 · Lyncia Lab',
        summary: '参与 AI 心理健康产品的 C 端女性日常陪伴与 B 端咨询师陪练双线探索。',
        details: ['覆盖竞品与用户研究、产品设计、角色一致性与心理安全评测，以及咨询师陪练的体验验证。'],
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
      period: '2026.04 — 至今',
      organization: '盛大健康数据事业群 · Lyncia Lab',
      role: '灵溪 AI Intern',
      summary:
        '围绕 C 端女性心理陪伴与 B 端咨询师陪练双线，参与竞品与用户研究、产品设计、AI 评测与体验验证。',
      highlights: [
        '基于竞品、用户访谈与调研参与 C 端定位迭代；独立完成围绝经期方向机会论证，并由案头调研输出决策版 BRD。',
        '承担“灵溪大院”方向 Demo 设计：设计多角色社区的角色人设、关系、渐进式熟悉、主动触发与用户自我分身等交互，作为 C 端验证项目展示。',
        '负责竞品与市场研究，覆盖 44 款海外与中国区同类产品；识别出仅以应用商店为入口的系统性盲区，并补齐商店外检索通道。',
        '建立角色一致性与心理安全评测框架；参与咨询师陪练体验评估，并围绕上下文残留、高风险提示和缺失信息等问题输出 P0/P1/P2 分级建议。',
      ],
    },
    {
      category: 'internship',
      period: '2025.12 — 2026.03',
      organization: 'FuturX',
      role: 'AI 产品实习生',
      summary:
        '参与“火炬智库”董事长数字分身项目，负责需求沟通、产品方案、PRD、原型设计与上线跟进。',
      highlights: [
        '与 CEO 和 10+ 位业务方沟通，梳理核心场景、使用边界与功能优先级，输出 PRD。',
        '收集董事长口述资料、文字著述和公司文档 200+ 份，通过脚本抓取与人工校验提升可用性。',
        '围绕决策参考、思维训练、企业知识问答设计 30+ 条提示词，并建立测试集验收标准；协同推进原型、数据诊断看板与功能上线。',
      ],
    },
    {
      category: 'internship',
      period: '2025.06 — 2025.11',
      organization: '界面财联社',
      role: 'AI 产品实习生',
      summary:
        '参与“小财神 Pro”投研模型产品，主要负责模型输出质量评估、提示词优化、数据质量流程与上线反馈跟踪。',
      highlights: [
        '设计数据质量检查流程，结合特征匹配与分层抽样抽检，推动标注一致性提升至 95%。',
        '优化系统提示词，结合 few-shot 示例和任务拆解，提高回答稳定性与场景适配度。',
        '参与测试集评估和专家审核，检查数值一致性、因果逻辑、研报引用与合规表达；跟踪线上 A/B test，产品上线后在既定统计口径下实现次日留存率 60%、核心功能使用率 70%。',
      ],
    },
    {
      category: 'camp',
      period: '2026.10 — 至今',
      organization: '腾讯 MPR 第四期「鹅创营」',
      role: '传播研习生 · 个人课题与小组作业',
      summary:
        '腾讯 MPR 传播研习生专项的训练营，是参营项目，不是实习。有个人课题，也有小组作业，做的是 AI 产品研究、协作实验和内容制作。',
      highlights: [
        '学习助手：围绕 B 站长视频“对我有什么用、该怎么学”的场景，设计按目标、基础和可用时间筛选内容的流程，完成交互示例与提示词方案；区分摘要初筛和字幕核验，明确原文回链与学习完成标准。',
        '协作原型：在 WorkBuddy 搭建传播协作 Demo，配置项目指令、技能与共用设计专家，完成单账号两项独立任务的资料读取、反馈修订及经验复用试跑；记录旧版误读、检索与上传失败，整理操作上手包。',
        '对照验证：从《Hey Marvis》制作返修记录中提炼经验，设计并完成 3 轮制作对照，每轮统一模型、任务与验收，记录积分及 Agent 执行历时；保留前两轮积分持平结果，区分经验说明与素材复用的作用。',
        '内容策划：结合 29 条主动征集反馈与产品实测完成 Marvis 传播方案及约 2 分钟 AI 短片；围绕 20 个话题核验 22 篇小红书原帖、394 条评论与回复，产出舆情、品牌案例和产品体验周报。',
        '游戏与短片：做了乡村生活游戏《碧山》和联机寿司店《鹅羽鮨》，也在营里做了《过生日》《这一年》《Hey, Marvis》三部短片。',
        '值周协作：为 12 人小组搭了共享文档、发布日历和看板。发现分工和进度多在微信群里说，我就从群里补记，看板用来查排期和文件。',
        '小微研究：在 7 人小组中负责研究主线、访谈和统稿。小组访谈 9 位用户，分析 45 篇原帖和 383 条评论。',
      ],
    },
    {
      category: 'personal',
      period: '2026.02',
      organization: '新传 Mind',
      role: 'Owner',
      summary:
        '独立设计并开发面向新闻传播考研场景的学习系统，解决答案可信度低、主观题反馈弱与资料难以复用的问题。',
      highlights: [
        '设计资料入库、知识检索、题型化答题、练习批改、真题分析与反馈训练等核心功能。',
        '以“答案可信度”为核心指标，设计 RAG 引用回链机制；沉淀 64 份文档、100 所院校 8,448 道真题。',
        '建立 24 题质量评测集、6 维评分标准与多阶段 Mind Eval，覆盖量表、归一化计分、自动/人工评分流程和发布门槛。',
      ],
    },
    {
      category: 'personal',
      period: '2026.07',
      organization: '灵溪“大院”Agent',
      role: '团队实践 / 原型开发',
      summary:
        '盛大灵溪团队 C 端验证项目：面向在育儿、关系与自我空间中有日常情绪困扰的妈妈用户，设计并开发多角色社区 AI Demo。',
      highlights: [
        '针对一对一陪伴易形成依赖、角色体验难以验证的问题，将“无限聊天”改为受关系规则与安全评测约束的社区体验。',
        '设计多角色关系、渐进式熟悉、主动触发与用户自我分身等规则，使用 Vite、React 与 TypeScript 完成可体验 Demo。',
        '建立身份、语言、关系、情境、边界、记忆六维角色一致性评测与安全一票否决机制，使体验问题可定位、版本变更可回归。',
      ],
    },
    {
      category: 'personal',
      period: '2026.06',
      organization: '设计伴侣',
      role: 'Idea + 开发者',
      summary:
        '从设计师朋友的真实工作困境出发，独立设计并开发聊天式设计工作整理 Agent，把零散需求、反馈和截止时间转成温和、可执行的步骤。',
      highlights: [
        '独立完成产品定位、交互设计与 Web 原型开发，使用 HTML / CSS / JavaScript + Node.js 接入文本与视觉模型。',
        '实现自然语言记录、图片诊断、意图识别、项目状态更新与本地持久化。',
        '以“少点忙乱，多点判断”为原则，从规则驱动迭代为 LLM First 架构；并搭建设计成长评测集 DesignMentorBench。',
      ],
    },
  ],
  works: [
    {
      type: 'external',
      title: '新传 Mind',
      subtitle: '考研备考 AI 专家系统',
      description:
        '面向新闻传播考研场景，把资料、真题、作答、评估与反馈组织为可追溯的学习闭环。',
      identityTag: '独立项目',
      period: '2026.02',
      role: 'Owner：独立完成用户研究、产品设计、评测设计与 Web 开发',
      decision: '先解决一件事：答案能不能信。所以先做了 RAG 引用回链、按题型批改和二次重写。没有往泛学习社区和复杂画像系统上扩。',
      validationLimit: '64 份文档、8,448 道真题是已经入库的数量。题型识别这类提升只在小样本上迭代过，正式上线前还要扩大样本，加人工双评。',
      practiceHighlights: ['沉淀 64 份资料、100 所院校 8,448 道真题、52 个知识点与 111 道诊断题', '以 RAG 引用回链保障答案可追溯，覆盖入库、检索、作答、批改与反馈训练', '建立 24 题质量评测集、6 维评分标准与多阶段 Mind Eval'],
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
      subtitle: '多角色社区 AI Demo',
      description:
        '面向在育儿、关系与自我空间中有日常情绪困扰的妈妈用户，把一对一陪伴改造成可被关系规则与安全评测约束的多角色社区体验。',
      identityTag: '团队实践',
      period: '2026.07',
      role: '团队实践 / 原型开发：负责产品设计、可体验 Demo 与角色一致性评测',
      decision: '没有做成“永远在线、什么都懂”的一对一聊天。换成一院子街坊，关系分四个阶段慢慢熟，安全另设一道兜底。熟人感要有，边界也要有。',
      validationLimit: '这是团队还在探索的 Demo。验证的是角色前后一致、关系有边界，和临床咨询效果是两回事。安全单独设红线，不计入真人感的平均分。',
      practiceHighlights: ['设计多角色关系、渐进式熟悉、主动触发与用户自我分身等交互，作为 C 端验证项目展示', '使用 Vite、React 与 TypeScript 完成可体验 Demo 及语音链路复测', '建立身份、语言、关系、情境、边界、记忆六维角色一致性评测与安全一票否决机制'],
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
      type: 'external',
      title: '设计伴侣',
      subtitle: '聊天式设计工作整理 Agent',
      description:
        '从设计师的真实工作困境出发，用对话方式承接零散需求、反馈和截止时间，再输出可执行的工作步骤。',
      identityTag: '独立项目',
      period: '2026.06',
      role: 'Idea + 开发者：独立完成产品定位、交互设计、评测设计与 Web 原型',
      decision: '只做一件事：把零散的需求、反馈和截止时间理成下一步该干什么，没有做成项目管理“全家桶”。理解和建议交给模型，状态更新和安全兜底留给本地逻辑。',
      validationLimit: 'DesignMentorBench 目前只在内部场景里测过。真实交付和留存的长期数据还没有，原型好用不等于业务有效。',
      practiceHighlights: ['实现自然语言记录、图片诊断、意图识别、项目状态更新与本地持久化', '采用 LLM First 架构：模型负责理解与建议，本地逻辑负责状态更新、安全兜底与可执行整理', '搭建 DesignMentorBench，覆盖理解诊断、指导共创与验证成长三阶段'],
      tech: ['Node.js', '视觉模型', 'LLM First', 'Agent 评测'],
      screenshot: '/portfolio/covers/design-companion-dashboard.webp',
      screenshotAlt: '设计伴侣：菁菁小画桌的项目管理与对话工作区',
      mediaFormat: 'wide',
      mediaLabel: '项目截图 · 在线体验',
      href: 'http://47.103.122.202/',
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
      kicker: '小红书内容',
      id: 'workbuddy-post',
      title: '用 AI 做个人作品网站',
      subtitle: '面向文科秋招生的 WorkBuddy 图文',
      identityTag: '个人作品',
      period: '2026.09',
      description: '我想给文科秋招生演示，怎么用 AI 做自己的作品网站。笔记先放上我做的网站，再用实操截图说明怎么准备材料、生成页面和检查结果。',
      role: '负责选题、图文制作、发布和复盘，并把制作步骤做成 WorkBuddy Skill',
      decision: '用一个能看到的成品说明读者会做出什么，再把操作拆成几步，方便第一次做网站的人跟着走。',
      validationLimit: '后台能看到笔记的曝光和互动。我当时还没充分验证读者能否独立装好工具、做出网站。',
      practiceHighlights: [
        '发布约 52 小时后，笔记获得 2,600 次曝光、329 次观看、68 次点赞和 27 次收藏。',
        '发布后记下标题、封面和标签的调整，复盘读者点开笔记后的下一步。',
      ],
      tech: ['选题', '图文制作', '发布复盘'],
      screenshot: '/portfolio/covers/workbuddy-post.jpg',
      screenshotAlt: '小红书笔记封面，展示用 AI 做的个人作品网站',
      mediaFormat: 'portrait',
      mediaLabel: '小红书图文封面',
      href: 'https://github.com/singerliu226/student-portfolio-site',
      actionLabel: '查看 WorkBuddy Skill',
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
      description:
        '面向企业经营与知识复用场景，将口述资料、文字著述和公司文档组织为可查询、可验证的数字分身产品。',
      identityTag: '实习项目',
      period: '2025.12 — 2026.03',
      role: 'AI 产品实习：负责需求沟通、产品方案、PRD、原型与上线跟进',
      decision: '数字分身先收在三类任务上：决策参考、思维训练、企业知识问答。没有做成什么都能聊的入口。',
      validationLimit: '200+ 份资料、30+ 条提示词是交付和验收的工作量，不是活跃或增长数据。企业内部项目，体验入口和线上数据都不公开。',
      practiceHighlights: ['与 CEO 及 10+ 位业务方沟通，梳理核心场景、边界与功能优先级', '收集并整理 200+ 份人物与企业资料，建立可用知识底座', '设计 30+ 条场景提示词与测试验收标准，协同推进产品上线'],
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
      description:
        '参与投研模型产品的输出质量评估、提示词优化、数据质量流程与上线反馈跟踪。',
      identityTag: '实习项目',
      period: '2025.06 — 2025.11',
      role: 'AI 产品实习：负责模型评估、提示词优化与线上反馈跟踪',
      decision: '先过四道质量门槛：数值一致、因果讲得通、研报引用对得上、表达合规。过了再调回答的稳定性。文风再像分析师，也顶替不了事实核查。',
      validationLimit: '标注一致性 95%、次日留存 60%、核心功能使用率 70%，都是上线后按既定口径统计的历史数字。不能推到所有用户，也不代表长期效果。',
      practiceHighlights: ['设计数据质量检查与分层抽检流程，推动标注一致性提升至 95%', '以 few-shot 和任务拆解提升回答稳定性与场景适配', '参与专家审核与线上 A/B 测试，核查数值、逻辑、引用和合规表达'],
      tech: ['模型评测', 'Prompt', 'A/B 测试', '投研内容'],
      screenshot: '/portfolio/covers/little-fortune-mobile.jpg',
      screenshotAlt: '小财神 Pro 移动端投研分析界面',
      mediaFormat: 'phone',
      mediaLabel: '企业项目截图 · 暂不公开体验',
      actionLabel: '企业项目不公开体验',
    },
    {
      type: 'internal',
      kicker: '可读报告',
      title: '长板效应',
      subtitle: 'AI 协作里的经验，能不能传给下一项任务',
      identityTag: '训练营课题',
      period: '2026.10 — 2026.11',
      description:
        '一项 AI 任务做完，留下的往往只有成品，取舍和试错都散在对话里。我想知道：把这些经验交给下一项任务，能不能少花积分、少走弯路。',
      role: '鹅创营个人课题：提出问题，设计三轮对照，在 WorkBuddy 搭协作空间，写成报告',
      decision: '资料存了多少、技能装了多少，都不算证据。我只看三件事：新任务取没取到上一次的记录，用没用上，按同一道门槛验收过没过。',
      validationLimit:
        '样本很小，两组由不同 Agent 执行。前两轮积分持平，没有测出“经验说明”本身的收益；第三轮省下的 90 积分里，84 来自少生成一段开场。真实多人协作和净省时还没验证。',
      practiceHighlights: [
        '把《Hey Marvis》的返修记录整理成带来源和适用条件的经验，再用新的 AI 短片任务检验',
        '三轮对照，每轮两组用同一模型、同一任务、同一验收：252 / 252、267 / 267、174 / 84 积分',
        '在 WorkBuddy 配好项目指令、技能和共用设计专家，用一个账号跑通两项独立任务的读取、修订与复用',
      ],
      tech: ['WorkBuddy', '对照实验', 'AI 视频', '协作流程'],
      screenshot: '/portfolio/covers/long-board-round3.png',
      screenshotAlt: '第三轮同一任务的对比图：新增积分 174 对 84，AI 制作历时 28 分 06 秒对 24 分 36 秒',
      mediaFormat: 'chart',
      mediaLabel: '报告配图 · 第三轮对照',
      href: '/notes/long-board',
      actionLabel: '读报告正文',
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
      title: '泊乐歌词工具',
      subtitle: 'AI 网易云滚动歌词生成工具',
      description:
        '面向音乐人上传歌曲、生成可编辑滚动歌词的工作场景，将音频识别、时间对齐和网易云复制收束成一条工具流。',
      identityTag: '独立工具',
      period: '独立开发 · 持续迭代',
      role: 'Owner：独立完成产品流程设计与 Web 工具开发',
      decision: '识别结果只算初稿。留了波形播放、逐行改时间轴和 LRC 导出，发不发由用户校对后自己定。',
      validationLimit: '目前能说的只有功能在线可用，识别准确率和留存还没有能公开的数据。音频质量差、人声分离不干净，结果都会受影响。',
      practiceHighlights: ['上传音频后先做人声分离，再通过 Whisper 转录生成带时间戳的歌词', '提供波形播放与逐行时间轴编辑，用户可以校对识别结果而不是被黑箱结果替代', '一键生成兼容网易云音乐格式的 LRC，减少人工对齐和格式整理成本'],
      tech: ['FastAPI', 'Whisper', 'Demucs', 'WaveSurfer'],
      screenshot: '/portfolio/covers/boyue-lyrics.webp',
      screenshotAlt: '泊乐网易云滚动歌词工具的音频上传与 AI 歌词识别界面',
      href: 'https://boyuewyy.zeabur.app/',
      actionLabel: '在线体验',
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
      '如果你在寻找一位既能做需求洞察、又能把 AI 能力推进到产品闭环中的候选人，欢迎和我聊聊。',
    coverTitle: 'Contact',
    primary: { label: '简历 PDF', value: '下载完整简历', href: '/resume/liuchang-resume.pdf' },
    channels: [
      { label: 'GitHub', value: 'singerliu226', href: 'https://github.com/singerliu226' },
      { label: '邮箱', value: 'singer226@163.com', href: 'mailto:singer226@163.com' },
      { label: '手机', value: '152 0217 1290', href: 'tel:15202171290' },
    ],
    note: '更完整的项目材料与实现细节，可通过简历、GitHub 与在线作品继续查看。',
  },
};
