import React from 'react';
import PortfolioContactSection from '../../components/portfolio/PortfolioContactSection';
import PortfolioPageFrame from '../../components/portfolio/PortfolioPageFrame';
import { portfolioContent, portfolioNavItems } from '../../data/portfolio/content';
import usePageMetadata from '../../hooks/usePageMetadata';
import '../../styles/portfolio.css';
import '../../styles/newsroom.css';

/** 联系页将招聘者的下一步操作集中呈现，避免散落在首页底部。 */
function PortfolioContactPage() {
  usePageMetadata({
    title: '联系刘唱 | AI 产品经理 · 2027 届校招 · 上海',
    description: '刘唱的 AI 产品经理简历和联系方式。复旦大学新闻与传播硕士，2027 届校招，意向城市为上海。',
  });

  return (
    <PortfolioPageFrame
      navItems={portfolioNavItems}
      backLink={{ label: '返回首页', href: '/' }}
      pageClassName="portfolio-page--newsroom"
    >
      <PortfolioContactSection contact={portfolioContent.contact} />
    </PortfolioPageFrame>
  );
}

export default PortfolioContactPage;
