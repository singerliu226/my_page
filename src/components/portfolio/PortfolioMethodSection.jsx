import React from 'react';

/**
 * @fileoverview 展示访谈、查证、内测和小组协作的实例。
 */

/**
 * 工作方法区块。
 *
 * @param {Object} props - 组件属性
 * @param {Array<{title: string, badge: string, description: string}>} props.methods - 方法论卡片
 * @returns {JSX.Element}
 */
function PortfolioMethodSection({ methods }) {
  return (
    <section id="method" className="portfolio-section">
      <div className="portfolio-section__heading">
        <p>工作方法</p>
        <h2>做项目时，我会留意这些细节</h2>
      </div>

      <div className="portfolio-method-grid">
        {methods.map((method) => (
          <article key={method.title} className="portfolio-panel portfolio-method-card">
            <span className="portfolio-method-card__badge">{method.badge}</span>
            <h3>{method.title}</h3>
            <p>{method.description}</p>
          </article>
        ))}
      </div>
    </section>
  );
}

export default PortfolioMethodSection;
