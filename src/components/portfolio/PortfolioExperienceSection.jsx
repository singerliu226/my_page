import React from 'react';

/** 按实习、个人项目、训练营、工作和教育经历分组。 */

/**
 * 经历区块。
 *
 * @param {Object} props - 组件属性
 * @param {Array<{category: string, period: string, organization: string, role: string, summary: string, highlights: string[]}>} props.experiences - 关键经历
 * @returns {JSX.Element}
 */
function PortfolioExperienceSection({ experiences }) {
  const groups = [
    {
      key: 'internship',
      eyebrow: '实习经历',
      title: '三段 AI 产品实习',
      items: experiences.filter((experience) => experience.category === 'internship'),
    },
    {
      key: 'personal',
      eyebrow: '个人项目',
      title: '给新传考研的同学做了个工具',
      items: experiences.filter((experience) => experience.category === 'personal'),
    },
    {
      key: 'camp',
      eyebrow: '训练营',
      title: '鹅创营里的研究、游戏和短片',
      items: experiences.filter((experience) => experience.category === 'camp'),
    },
    {
      key: 'previous',
      eyebrow: '工作经历',
      title: '读研前的工作',
      items: experiences.filter((experience) => experience.category === 'previous'),
    },
    {
      key: 'education',
      eyebrow: '教育与技能',
      title: '在学校做的事和常用工具',
      items: experiences.filter((experience) => experience.category === 'education'),
    },
  ].filter((group) => group.items.length > 0);

  return (
    <section id="experience" className="portfolio-section" aria-label="经历">
      <div className="portfolio-section__heading portfolio-section__heading--page">
        <p>要闻 · EXPERIENCE</p>
        <h1>关键经历</h1>
        <small>我本科读经济学，工作了几年，又回到学校读新闻与传播。读研期间，我开始做 AI 产品。</small>
      </div>
      {groups.map((group) => (
        <section key={group.key} className="portfolio-experience-group" aria-label={group.eyebrow}>
          <div className="portfolio-experience-group__heading">
            <p>{group.eyebrow}</p>
            <h3>{group.title}</h3>
          </div>
          <div className={`portfolio-timeline${group.items.length === 1 ? ' portfolio-timeline--single' : ''}`}>
            {group.items.map((experience) => (
              <article key={`${experience.organization}-${experience.period}`} className="portfolio-panel portfolio-timeline__item">
                <div className="portfolio-timeline__meta">
                  <span>{experience.period}</span>
                  <strong>{experience.organization}</strong>
                  <small>{experience.role}</small>
                </div>

                <div className="portfolio-timeline__content">
                  <p>{experience.summary}</p>
                  {experience.highlights.length > 0 && (
                    <ul className="portfolio-bullets">
                      {experience.highlights.map((highlight) => (
                        <li key={highlight}>{highlight}</li>
                      ))}
                    </ul>
                  )}
                </div>
              </article>
            ))}
          </div>
        </section>
      ))}
    </section>
  );
}

export default PortfolioExperienceSection;
