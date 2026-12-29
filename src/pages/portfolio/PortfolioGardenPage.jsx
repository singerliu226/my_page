import React from 'react';
import PortfolioFooterLinks from '../../components/portfolio/PortfolioFooterLinks';
import PortfolioGardenSection from '../../components/portfolio/PortfolioGardenSection';
import PortfolioPageFrame from '../../components/portfolio/PortfolioPageFrame';
import { portfolioContent, portfolioNavItems } from '../../data/portfolio/content';
import { gardenContent } from '../../data/portfolio/garden';
import usePageMetadata from '../../hooks/usePageMetadata';
import '../../styles/portfolio.css';
import '../../styles/newsroom.css';
import '../../styles/garden.css';

/** 后花园收录鹅创营的小游戏、漫画手记和短片。 */
function PortfolioGardenPage() {
  usePageMetadata({
    title: '后花园 | 刘唱',
    description: '刘唱在鹅创营的作品。试玩《鹅羽鮨》《碧山》等五款游戏，读《值周驿站》漫画手记，看动画《过生日》、产品短片《Hey, Marvis》和音乐短片《这一年》的无声节选。',
  });

  return (
    <PortfolioPageFrame
      navItems={portfolioNavItems}
      backLink={{ label: '返回首页', href: '/' }}
      pageClassName="portfolio-page--newsroom"
    >
      <PortfolioGardenSection garden={gardenContent} />
      <PortfolioFooterLinks contact={portfolioContent.contact} />
    </PortfolioPageFrame>
  );
}

export default PortfolioGardenPage;
