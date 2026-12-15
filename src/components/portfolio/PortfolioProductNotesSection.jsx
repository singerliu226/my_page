import React from 'react';

/** 用灵溪大院的例子介绍角色评测。 */
function PortfolioProductNotesSection({ notes, sectionId }) {
  return (
    <section className="portfolio-product-notes" id={sectionId} aria-label="产品心得">
      <div className="portfolio-section__heading portfolio-section__heading--page">
        <p>评论 · NOTES</p>
        <h1>产品心得与方法</h1>
        <small>这里记了我在做陪伴产品、写需求文档和用 AI 做游戏时遇到的问题。</small>
      </div>
      <div className="portfolio-product-notes__mast">
        <p>{notes.eyebrow}</p>
        <h2>{notes.title}</h2>
        <p className="portfolio-product-notes__intro">{notes.intro}</p>
      </div>

      <div className="portfolio-product-notes__body">
        <ol className="portfolio-product-notes__steps">
          {notes.steps.map((step) => (
            <li key={step.title}>
              <span>{step.index}</span>
              <div>
                <h3>{step.title}</h3>
                <p>{step.description}</p>
              </div>
            </li>
          ))}
        </ol>
        <aside className="portfolio-product-notes__sidebar">
          <p>我会把没答好的那段对话存下来。下次改完，再拿原来的问题问一遍。</p>
          <dl>
            {notes.evidence.map((item) => (
              <div key={item.label}>
                <dt>{item.label}</dt>
                <dd>{item.value}</dd>
              </div>
            ))}
          </dl>
        </aside>
      </div>
    </section>
  );
}

export default PortfolioProductNotesSection;
