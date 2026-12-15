import React from 'react';

/** 用几个项目说明访谈、原型和评测的做法。 */

function PortfolioCapabilityRail({ items, sectionId }) {
  return (
    <section className="portfolio-capability-rail" id={sectionId} aria-label="产品工作">
      <div className="portfolio-capability-rail__heading">
        <p>核心能力</p>
        <div>
          <h2>我怎么做产品</h2>
          <span>拿新传 Mind 和灵溪大院举两个例子。</span>
        </div>
      </div>

      <div className="portfolio-capability-rail__list">
        {items.map((item) => (
          <article key={item.index} className="portfolio-capability-rail__item">
            <div className="portfolio-capability-rail__meta">
              <span>{item.index}</span>
              <small>{item.eyebrow}</small>
            </div>
            <h2>{item.title}</h2>
            <p>{item.description}</p>
            <strong>{item.proof}</strong>
          </article>
        ))}
      </div>
    </section>
  );
}

export default PortfolioCapabilityRail;
