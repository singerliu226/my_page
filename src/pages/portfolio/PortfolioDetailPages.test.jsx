import React from 'react';
import { describe, expect, test } from 'vitest';
import { render, screen, within } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import PortfolioExperiencePage from './PortfolioExperiencePage';
import PortfolioNotesPage from './PortfolioNotesPage';
import PortfolioContactPage from './PortfolioContactPage';
import PortfolioWorksPage from './PortfolioWorksPage';

/**
 * 渲染详情页并注入路由上下文。
 * 详情页包含站内导航与回退入口，因此测试需要真实的 Router 环境。
 *
 * @param {JSX.Element} page - 需要渲染的页面
 * @returns {import('@testing-library/react').RenderResult}
 */
function renderDetailPage(page) {
  return render(<MemoryRouter initialEntries={['/works']}>{page}</MemoryRouter>);
}

describe('Portfolio 详情页回退入口', () => {
  test('项目页应提供返回首页按钮', () => {
    renderDetailPage(<PortfolioWorksPage />);

    expect(screen.getByRole('link', { name: /返回首页/i })).toHaveAttribute('href', '/');
  });

  test('关键经历页应提供返回首页按钮', () => {
    renderDetailPage(<PortfolioExperiencePage />);

    expect(screen.getByRole('link', { name: /返回首页/i })).toHaveAttribute('href', '/');
  });

  test('实习项目归在对应公司，个人项目只列新传 Mind', () => {
    renderDetailPage(<PortfolioExperiencePage />);

    const internships = within(screen.getByRole('region', { name: '实习经历' }));
    expect(internships.getAllByRole('article')).toHaveLength(3);
    expect(internships.getByText('2026.05 — 至今')).toBeInTheDocument();
    expect(internships.getByText('2025.07 — 2025.11')).toBeInTheDocument();
    expect(internships.getByText(/灵溪大院/)).toBeInTheDocument();
    expect(internships.getByText(/独立评估 6 个陪练案例/)).toBeInTheDocument();
    expect(internships.getByText(/约 100 人通过我的邀请注册了陪练平台/)).toBeInTheDocument();
    expect(internships.getByText(/珠海教育年会.*团队在现场接触了 200 多位意向用户/)).toBeInTheDocument();
    const independent = within(screen.getByRole('region', { name: '个人项目' }));
    expect(independent.getAllByRole('article')).toHaveLength(1);
    expect(independent.getByText('新传 Mind')).toBeInTheDocument();
    expect(independent.getByText(/自动评分和人工复核/)).toBeInTheDocument();
    expect(screen.getByText('深圳米姆网络科技')).toBeInTheDocument();
    expect(screen.getByText('复旦大学')).toBeInTheDocument();
  });

  test('关键经历页将鹅创营和产品实习分开列出', () => {
    renderDetailPage(<PortfolioExperiencePage />);

    expect(screen.getByRole('region', { name: '训练营' })).toBeInTheDocument();
    expect(screen.getByText('腾讯 MPR 第四期「鹅创营」')).toBeInTheDocument();
    expect(screen.getByText('传播研习生 · 个人课题与小组作业')).toBeInTheDocument();
  });

  test('产品心得页和联系页应提供返回首页按钮', () => {
    const { unmount } = renderDetailPage(<PortfolioNotesPage />);
    expect(screen.getByRole('link', { name: /返回首页/i })).toHaveAttribute('href', '/');
    expect(screen.getByText('从角色设定里派生探针，而不是写形容词')).toBeInTheDocument();
    expect(screen.getByText('先把问题问准')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: '阅读全文：和 AI 一起做东西，我现在必说的 5 句话' }))
      .toHaveAttribute('href', '/notes/five-sentences');
    expect(screen.getByRole('link', { name: '阅读全文：长板效应：团队怎样用上彼此的 AI 经验' }))
      .toHaveAttribute('href', '/notes/long-board');
    expect(screen.getByRole('link', { name: '阅读全文：当 AI 开始参与研发，产品经理要守住什么？' }))
      .toHaveAttribute('href', '/notes/spec-is-a-contract');
    unmount();

    renderDetailPage(<PortfolioContactPage />);
    expect(screen.getByRole('link', { name: /返回首页/i })).toHaveAttribute('href', '/');
  });

  test('项目页保留代表项目与其他项目入口', () => {
    renderDetailPage(<PortfolioWorksPage />);

    expect(screen.getByText(/企业内部项目只展示工作内容和截图/)).toBeInTheDocument();
    expect(screen.getAllByText('新传 Mind').length).toBeGreaterThan(0);
    expect(screen.getByText('灵溪大院')).toBeInTheDocument();
    expect(screen.getByText('火炬智库 · 董事长数字分身')).toBeInTheDocument();
    expect(screen.getByText('小财神 Pro')).toBeInTheDocument();
    expect(screen.getByText('泊乐歌词工具')).toBeInTheDocument();
    expect(screen.getByText('论文盾')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: '查看 灵溪大院' }))
      .toHaveAttribute('href', 'http://47.103.122.202:8799/?invite=lingxi2026');
    expect(screen.getByRole('link', { name: '查看 论文盾' }))
      .toHaveAttribute('href', 'https://aigctest.zeabur.app/');
    expect(screen.getByRole('link', { name: '查看 新传 Mind' }))
      .toHaveAttribute('href', 'https://yiqieshunli.zeabur.app/');
    expect(screen.getByRole('link', { name: '查看 泊乐歌词工具' }))
      .toHaveAttribute('href', 'https://boyuewyy.zeabur.app/');
  });

  test('每个项目都先交代角色、取舍和要说明的限制', () => {
    renderDetailPage(<PortfolioWorksPage />);

    expect(screen.getAllByText('我的角色')).toHaveLength(12);
    expect(screen.getAllByText('我的取舍')).toHaveLength(12);
    expect(screen.getAllByText('要说明的')).toHaveLength(12);
    expect(screen.getByText('团队实践')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: '查看 灵溪大院：高玫对话' }))
      .toHaveAttribute('href', 'http://47.103.122.202:8799/?invite=lingxi2026');
  });

  test('鹅创营的两个课题进了项目页，各自写明没验证的部分', () => {
    renderDetailPage(<PortfolioWorksPage />);

    expect(screen.getByText('长板效应')).toBeInTheDocument();
    expect(screen.getByText(/前两轮积分持平/)).toBeInTheDocument();
    expect(screen.getByRole('link', { name: '查看 长板效应' })).toHaveAttribute('href', '/notes/long-board');

    expect(screen.getByText('B 站学习助手')).toBeInTheDocument();
    expect(screen.getByText(/页面没有接模型，示例依据摘要拟写/)).toBeInTheDocument();
    expect(screen.getByRole('link', { name: '查看 B 站学习助手' })).toHaveAttribute('href', '/play/bili/index.html');
    expect(screen.getByRole('link', { name: '查看 B 站学习助手：选课表' })).toHaveAttribute('href', '/play/bili/course.html');
  });

  test('新增值周和采写案例，专访可以打开公开原文', () => {
    renderDetailPage(<PortfolioWorksPage />);

    expect(screen.getByRole('heading', { name: /轻鹅易举美食街/ })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: /微信小微隐私研究/ })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: /用 AI 做个人作品网站/ })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /阅读人民日报客户端原文/ }))
      .toHaveAttribute('href', 'https://www.peopleapp.com/column/30047133626-500005868009');
  });
});
