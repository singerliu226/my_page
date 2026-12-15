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

/** 后花园收录鹅创营的小游戏和短片。 */
function PortfolioGardenPage() {
  usePageMetadata({
    title: '后花园 | 刘唱',
    description: '刘唱在鹅创营做的游戏和短片。可以试玩《鹅羽鮨》单机版、《碧山》等五款游戏，看动画《过生日》和产品短片《Hey, Marvis》，以及音乐短片《这一年》的无声节选。',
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
