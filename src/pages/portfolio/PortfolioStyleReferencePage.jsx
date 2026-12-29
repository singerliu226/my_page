import React, { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import usePageMetadata from '../../hooks/usePageMetadata';
import '../../styles/style-reference.css';

const capabilityTabs = [
  {
    key: 'insight',
    label: '访谈',
    eyebrow: 'Interviews',
    title: '备考时，大家在哪一步最费劲？',
    copy: '做新传 Mind 之前，我跟 30 多位备考的同学聊过。资料散在好几个地方，查到的答案又不知道出自哪儿。还有人练完主观题，没人帮忙看怎么改。',
    proof: ['新传 Mind · 学生访谈', '火炬智库 · CEO 和业务团队访谈', '整理需求，写产品说明'],
  },
  {
    key: 'content',
    label: '资料',
    eyebrow: 'Sources',
    title: '这个答案出自哪份资料？',
    copy: '备考的时候，我自己也花了不少时间筛资料。所以做答题页时，我把引用放在答案旁边。点开就能回到原文，自己对照着看。',
    proof: ['100 所院校的 8,448 道真题', '64 份备考资料', '可回查的原文引用'],
  },
  {
    key: 'system',
    label: '评测',
    eyebrow: 'Evaluation',
    title: '同一道题，改完答得更好了吗？',
    copy: '我用同一组题比较不同版本的回答。比如，术语用得对不对，论据能不能支撑结论。先自动打分，再人工复核。',
    proof: ['24 道评测题', '6 个评分维度', '新旧版本对照'],
  },
  {
    key: 'launch',
    label: '内测',
    eyebrow: 'User Testing',
    title: '注册以后，大家还回来练习吗？',
    copy: '在盛大做咨询师陪练平台的内测时，我负责近 20 个群。除了收集大家的反馈，我还做了运营看板的原型，方便团队查看用户从哪里来、练到哪一步、之后有没有再回来。',
    proof: ['内测招募与反馈', '运营看板原型', '用户来源与留存统计'],
  },
];

const projectCards = [
  {
    key: 'mind',
    title: '新传 Mind',
    meta: '新闻传播考研工具',
    role: '独立设计与开发',
    scene: '备考的同学做完一道主观题，想知道哪里答得不够，回头该看哪份资料。',
    ai: '先检索资料，按题型给出参考答案和批改建议，引用可以点回原文。',
    result: '我用 24 道题做六维评测，结合自动评分和人工复核比较版本。',
    href: '/works',
    cover: '/portfolio/covers/xinchuang-mind-cover.png',
    tags: ['RAG', '真题库', '答案评测'],
  },
  {
    key: 'bar',
    title: '酒吧智能客服',
    meta: '门店咨询与订台',
    role: '产品设计与开发',
    scene: '客人来问价格、活动和订台，店员一晚上要反复回答同样的问题。',
    ai: '客服根据前几轮对话判断客人想问什么，查门店资料作答，必要时转给店员。',
    result: '按当时的项目记录，转人工率降至 25%，运营成本降低 25%，意图识别准确率为 92%。',
    href: '/works',
    tags: ['多轮问答', 'RRF Top5', '本地部署'],
  },
  {
    key: 'paper',
    title: '论文盾',
    meta: '论文 AI 检测与改写',
    role: '独立设计与开发',
    scene: '一次改完整篇论文，回头很难查出哪一句改了原意。',
    ai: '上传 Word 文档后，可以逐段查看检测结果，自己选择要改的段落。',
    result: '改完能对照原文，按原排版导出。检测结果不能用来判定论文是否合规。',
    href: 'https://aigctest.zeabur.app/',
    tags: ['段落检查', '原文对照', 'Word 导出'],
  },
  {
    key: 'rednote',
    title: 'RedNote Collector',
    meta: '小红书笔记整理工具',
    role: 'React / Vite',
    scene: '做选题研究时，要把同一话题下的笔记和评论放在一起读。',
    ai: '按关键词搜索，勾选要读的笔记，把正文和评论按主题收在一起。',
    result: '连接采集服务后，可以按点赞、评论或收藏数排序，再导出表格。',
    href: '/projects/rednote',
    tags: ['关键词搜索', '评论整理', '表格导出'],
  },
];

const photos = [
  {
    src: '/portfolio/photos/forest-portrait.jpg',
    title: '林子里的侧影',
    copy: '背着双肩包，抬头看树的那个人是我。',
  },
  {
    src: '/portfolio/photos/blossom.jpg',
    title: '枝头的花',
    copy: '同一根枝上，还有几朵没开。',
  },
  {
    src: '/portfolio/photos/city-building.jpg',
    title: '砖楼',
    copy: '顺着一排排窗户往上看，楼顶像台阶一样。',
  },
];

const avatarConcepts = [
  {
    key: 'manga',
    title: '黑白漫画',
    tone: '用大块黑白画出轮廓',
    use: '想用在首页和社交平台',
  },
  {
    key: 'sticker',
    title: '3D 贴纸',
    tone: '把头像做成立体贴纸',
    use: '想给它加个点一下就动的小动画',
  },
  {
    key: 'line',
    title: '手绘线稿',
    tone: '圆眼镜，黑白线条',
    use: '可以和个人照片放在一起',
    image: '/portfolio/avatars/liuchang-handdrawn.svg',
  },
  {
    key: 'editorial',
    title: '职业插画',
    tone: '参照证件照画半身像',
    use: '适合放在简历或项目介绍里',
  },
];

function PortfolioStyleReferencePage() {
  const [activeCapability, setActiveCapability] = useState(capabilityTabs[0].key);
  const [activeAvatar, setActiveAvatar] = useState(avatarConcepts[0].key);
  const active = useMemo(
    () => capabilityTabs.find((item) => item.key === activeCapability) ?? capabilityTabs[0],
    [activeCapability],
  );
  const selectedAvatar = useMemo(
    () => avatarConcepts.find((item) => item.key === activeAvatar) ?? avatarConcepts[0],
    [activeAvatar],
  );

  usePageMetadata({
    title: '个人站设计草稿 | 刘唱',
    description: '刘唱的个人站设计草稿，收录产品项目、工作方法、照片和头像构想。',
  });

  useEffect(() => {
    const revealNodes = document.querySelectorAll('.sr-reveal');
    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.16 });

    revealNodes.forEach((node) => observer.observe(node));

    const hero = document.querySelector('.style-ref-hero');
    const handlePointerMove = (event) => {
      const rect = hero.getBoundingClientRect();
      const x = (event.clientX - rect.left) / rect.width - 0.5;
      const y = (event.clientY - rect.top) / rect.height - 0.5;
      hero.style.setProperty('--mx', x.toFixed(3));
      hero.style.setProperty('--my', y.toFixed(3));
    };

    hero?.addEventListener('pointermove', handlePointerMove);

    return () => {
      observer.disconnect();
      hero?.removeEventListener('pointermove', handlePointerMove);
    };
  }, []);

  return (
    <main className="style-ref-page">
      <header className="style-ref-nav">
        <Link className="style-ref-logo" to="/">
          <strong>刘唱</strong>
          <span>Portfolio Draft</span>
        </Link>
        <nav aria-label="个人站设计草稿导航">
          <a href="#projects">Projects</a>
          <a href="#method">Method</a>
          <a href="#about">About</a>
        </nav>
        <Link className="style-ref-nav__home" to="/">
          Back Home
        </Link>
      </header>

      <section className="style-ref-hero" aria-label="个人介绍">
        <div className="style-ref-hero__inner">
          <div className="style-ref-hero__copy sr-reveal">
            <p className="style-ref-kicker">AI Product Manager / Shanghai</p>
            <h1>我是刘唱，在复旦读新闻与传播。</h1>
            <p className="style-ref-lede">
              读研期间，我做了三段 AI 产品实习，也给备考新闻传播专业的同学做了个练题工具，叫「新传 Mind」。
            </p>
            <div className="style-ref-memory" aria-label="在校与求职信息">
              <span>2027 届校招</span>
              <span>AI 产品经理</span>
              <span>上海</span>
            </div>
          </div>

          <aside className="style-ref-workbench sr-reveal" aria-label="工作方法举例">
            <div className="style-ref-workbench__header">
              <span>My Work</span>
              <strong>{active.eyebrow}</strong>
            </div>
            <div className="style-ref-workbench__tabs">
              {capabilityTabs.map((item) => (
                <button
                  key={item.key}
                  type="button"
                  className={item.key === activeCapability ? 'is-active' : ''}
                  onClick={() => setActiveCapability(item.key)}
                  aria-pressed={item.key === activeCapability}
                >
                  {item.label}
                </button>
              ))}
            </div>
            <div className="style-ref-workbench__body" aria-live="polite">
              <h2>{active.title}</h2>
              <p>{active.copy}</p>
              <ul>
                {active.proof.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            </div>
          </aside>
        </div>
      </section>

      <section className="style-ref-projects" id="projects">
        <div className="style-ref-section-title sr-reveal">
          <span>Selected Work</span>
          <h2>我做过的几个工具</h2>
          <p>有的起因是我自己备考时遇到的麻烦，有的来自我给门店做运营时听到的需求。</p>
        </div>

        <div className="style-ref-project-grid">
          {projectCards.map((project, index) => {
            const external = project.href.startsWith('http');
            const CardLink = external ? 'a' : Link;
            const linkProps = external
              ? { href: project.href, target: '_blank', rel: 'noreferrer' }
              : { to: project.href };

            return (
              <CardLink
                key={project.key}
                className="style-ref-project-card sr-reveal"
                style={{ '--delay': `${index * 70}ms` }}
                {...linkProps}
              >
                <ProjectVisual project={project} />
                <div className="style-ref-project-card__body">
                  <div className="style-ref-project-card__meta">
                    <span>{project.meta}</span>
                    <strong>{project.role}</strong>
                  </div>
                  <h3>{project.title}</h3>
                  <dl>
                    <div>
                      <dt>为什么做</dt>
                      <dd>{project.scene}</dd>
                    </div>
                    <div>
                      <dt>怎么用</dt>
                      <dd>{project.ai}</dd>
                    </div>
                    <div>
                      <dt>实际情况</dt>
                      <dd>{project.result}</dd>
                    </div>
                  </dl>
                  <div className="style-ref-project-card__tags">
                    {project.tags.map((tag) => (
                      <span key={tag}>{tag}</span>
                    ))}
                  </div>
                </div>
              </CardLink>
            );
          })}
        </div>
      </section>

      <section className="style-ref-method" id="method">
        <div className="style-ref-method__intro sr-reveal">
          <span>Product Method</span>
          <h2>做产品时，我会追问的几个问题</h2>
        </div>
        <div className="style-ref-method__grid">
          {capabilityTabs.map((item, index) => (
            <button
              key={item.key}
              type="button"
              className={`style-ref-method-card sr-reveal ${item.key === activeCapability ? 'is-active' : ''}`}
              style={{ '--delay': `${index * 65}ms` }}
              onClick={() => setActiveCapability(item.key)}
            >
              <span>{String(index + 1).padStart(2, '0')}</span>
              <strong>{item.title}</strong>
              <p>{item.copy}</p>
            </button>
          ))}
        </div>
      </section>

      <section className="style-ref-about" id="about">
        <div className="style-ref-about__copy sr-reveal">
          <span>Photos & Avatars</span>
          <h2>几张照片和头像草图</h2>
          <p>
            这里试了几种头像画法。手绘线稿已经画出来了，其他几种还在构思，先放一张照片作参照。
          </p>
          <div className="style-ref-avatar-note">
            <img
              src={selectedAvatar.image ?? '/profile/liuchang-portrait.jpg'}
              alt={selectedAvatar.image ? '刘唱的手绘线稿头像' : '刘唱的头像参考照片'}
            />
            <div>
              <strong>{selectedAvatar.title}</strong>
              <p>{selectedAvatar.tone}。{selectedAvatar.use}。</p>
            </div>
          </div>
          <div className="style-ref-avatar-switch" aria-label="选择头像画法">
            {avatarConcepts.map((concept) => (
              <button
                key={concept.key}
                type="button"
                className={concept.key === activeAvatar ? 'is-active' : ''}
                onClick={() => setActiveAvatar(concept.key)}
                aria-pressed={concept.key === activeAvatar}
              >
                <span>{concept.title}</span>
                <strong>{concept.tone}</strong>
              </button>
            ))}
          </div>
        </div>

        <div className="style-ref-photo-grid sr-reveal">
          {photos.map((photo, index) => (
            <figure key={photo.src} className={index === 0 ? 'is-large' : ''}>
              <img src={photo.src} alt={photo.title} />
              <figcaption>
                <strong>{photo.title}</strong>
                <span>{photo.copy}</span>
              </figcaption>
            </figure>
          ))}
        </div>
      </section>

      <section className="style-ref-contact sr-reveal" id="contact">
        <div>
          <span>Contact</span>
          <h2>联系我</h2>
        </div>
        <div className="style-ref-contact__links">
          <a href="mailto:singer226@163.com">singer226@163.com</a>
          <a href="tel:15202171290">152 0217 1290</a>
          <a href="https://github.com/singerliu226" target="_blank" rel="noreferrer">GitHub</a>
          <a href="/resume/liuchang-resume.pdf" target="_blank" rel="noreferrer">查看产品简历</a>
        </div>
      </section>
    </main>
  );
}

function ProjectVisual({ project }) {
  if (project.cover) {
    return (
      <div className="style-ref-cover style-ref-cover--image">
        <img src={project.cover} alt={`${project.title} 项目封面`} />
      </div>
    );
  }

  return (
    <div className={`style-ref-cover style-ref-cover--${project.key}`} aria-label={`${project.title} 项目封面`}>
      <span className="style-ref-cover__stamp" />
      <span className="style-ref-cover__panel style-ref-cover__panel--main" />
      <span className="style-ref-cover__panel style-ref-cover__panel--side" />
      <span className="style-ref-cover__line style-ref-cover__line--one" />
      <span className="style-ref-cover__line style-ref-cover__line--two" />
      <span className="style-ref-cover__label">{project.meta}</span>
    </div>
  );
}

export default PortfolioStyleReferencePage;
