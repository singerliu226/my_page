import React from 'react';
import PortfolioContactSection from '../../components/portfolio/PortfolioContactSection';
import PortfolioFooterLinks from '../../components/portfolio/PortfolioFooterLinks';
import PortfolioPageFrame from '../../components/portfolio/PortfolioPageFrame';
import { portfolioContent, portfolioNavItems } from '../../data/portfolio/content';
import usePageMetadata from '../../hooks/usePageMetadata';
import '../../styles/portfolio.css';
import '../../styles/newsroom.css';

/** 联系页将招聘者的下一步操作集中呈现，避免散落在首页底部。 */
function PortfolioContactPage() {
  usePageMetadata({
    title: '联系刘唱 | 上海 · AI 产品实习生',
    description: '刘唱的简历和联系方式。2026 年 12 月下旬可在上海到岗，每周 4 天，可连续实习 3–6 个月。',
  });

  return (
    <PortfolioPageFrame
      navItems={portfolioNavItems}
      backLink={{ label: '返回首页', href: '/' }}
      pageClassName="portfolio-page--newsroom"
    >
      <PortfolioContactSection contact={portfolioContent.contact} />
      <PortfolioFooterLinks contact={portfolioContent.contact} />
    </PortfolioPageFrame>
  );
}

export default PortfolioContactPage;
