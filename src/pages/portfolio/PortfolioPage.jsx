import React from 'react';
import PortfolioHero from '../../components/portfolio/PortfolioHero';
import PortfolioPageFrame from '../../components/portfolio/PortfolioPageFrame';
import { portfolioContent, portfolioHomeTabs } from '../../data/portfolio/content';
import usePageMetadata from '../../hooks/usePageMetadata';
import '../../styles/portfolio.css';
import '../../styles/newsroom.css';

/**
 * @fileoverview 个人品牌首页。
 * 首页只承担“这是谁、在找什么岗位、凭什么值得继续看”三件事。
 * 其余材料下沉至独立页面，避免招聘方在第一屏就被信息淹没。
 */

/**
 * 个人品牌首页组件。
 *
 * @returns {JSX.Element}
 */
function PortfolioPage() {
  usePageMetadata({
    title: '刘唱 | AI 产品经理 · 复旦大学 2027 届校招 · 上海',
    description: '刘唱，复旦大学新闻与传播硕士，2027 届校招，求职方向为上海的 AI 产品经理。独立开发新传 Mind，在盛大、FuturX 和界面财联社参与 AI 产品设计与评测。',
  });

  return (
    <PortfolioPageFrame
      navItems={portfolioHomeTabs}
      mainClassName="portfolio-main portfolio-main--cover"
      pageClassName="portfolio-page--newsroom"
    >
      <div className="portfolio-home portfolio-home--editorial">
        <div className="portfolio-home__top">
          <PortfolioHero hero={portfolioContent.hero} />
        </div>
      </div>
    </PortfolioPageFrame>
  );
}

export default PortfolioPage;
