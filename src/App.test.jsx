import React from 'react';
import { beforeEach, describe, expect, test, vi } from 'vitest';
import { act, fireEvent, render, screen } from '@testing-library/react';
import usePageMetadata from './hooks/usePageMetadata';
import { Link, MemoryRouter, Route, Routes } from 'react-router-dom';
import App, { PageTurn } from './App';

vi.mock('page-flip', () => ({
  PageFlip: class PageFlipMock {
    clear() {}

    flipNext() {}

    loadFromHTML() {}
  },
}));

vi.mock('./pages/portfolio/PortfolioPage', () => ({
  default: function PortfolioPageMock() {
    return (
      <main>
        <h1>刘唱</h1>
        <p>首页封面</p>
      </main>
    );
  },
}));

vi.mock('./pages/portfolio/PortfolioNotesPage', () => ({
  default: function PortfolioNotesPageMock() {
    return <main>产品心得与方法详情页</main>;
  },
}));

vi.mock('./pages/portfolio/PortfolioGardenPage', () => ({
  default: function PortfolioGardenPageMock() {
    return <main>后花园详情页</main>;
  },
}));

vi.mock('./pages/portfolio/PortfolioContactPage', () => ({
  default: function PortfolioContactPageMock() {
    return <main>联系详情页</main>;
  },
}));

vi.mock('./pages/portfolio/PortfolioExperiencePage', () => ({
  default: function PortfolioExperiencePageMock() {
    return <main>关键经历详情页</main>;
  },
}));

vi.mock('./pages/portfolio/PortfolioWorksPage', () => ({
  default: function PortfolioWorksPageMock() {
    return <main>项目作品详情页</main>;
  },
}));

vi.mock('./pages/collector/CollectorWorkspace', () => ({
  default: function CollectorWorkspaceMock() {
    return <main>RedNote Collector 真实工具工作区</main>;
  },
}));

function renderAt(pathname) {
  window.history.pushState({}, '', pathname);
  return render(<App />);
}

describe('个人主页路由', () => {
  beforeEach(() => {
    window.history.pushState({}, '', '/');
  });

  test('根路由渲染个人品牌首页', async () => {
    renderAt('/');

    expect(await screen.findByRole('heading', { name: /刘唱/i })).toBeInTheDocument();
    expect(screen.getByText(/首页封面/i)).toBeInTheDocument();
  });

  test('未知路径回退到个人品牌首页', async () => {
    renderAt('/unknown-route');

    expect(await screen.findByRole('heading', { name: /刘唱/i })).toBeInTheDocument();
  });

  test('旧工作方法地址合并至产品心得与方法页', async () => {
    renderAt('/method');

    expect(await screen.findByText('产品心得与方法详情页')).toBeInTheDocument();
  });

  test('产品心得与方法使用独立详情页路由', async () => {
    renderAt('/notes');

    expect(await screen.findByText('产品心得与方法详情页')).toBeInTheDocument();
  });

  test('后花园使用独立详情页路由', async () => {
    renderAt('/garden');

    expect(await screen.findByText('后花园详情页')).toBeInTheDocument();
  });

  test('长文有自己的地址，写错了文章名就回到心得页', async () => {
    const view = renderAt('/notes/long-board');
    expect(await screen.findByRole('heading', { level: 1, name: '长板效应：团队怎样用上彼此的 AI 经验' })).toBeInTheDocument();
    view.unmount();

    renderAt('/notes/no-such-essay');
    expect(await screen.findByText('产品心得与方法详情页')).toBeInTheDocument();
  });

  test('关键经历使用独立详情页路由', async () => {
    renderAt('/experience');

    expect(await screen.findByText('关键经历详情页')).toBeInTheDocument();
  });

  test('项目作品使用独立详情页路由', async () => {
    renderAt('/works');

    expect(await screen.findByText('项目作品详情页')).toBeInTheDocument();
  });

  test('RedNote 项目路由渲染真实工具工作区', async () => {
    renderAt('/projects/rednote');

    expect(await screen.findByText(/RedNote Collector 真实工具工作区/i)).toBeInTheDocument();
  });

  test('RedNote 深链继续停留在真实工具工作区', async () => {
    renderAt('/projects/rednote/collections');

    expect(await screen.findByText(/RedNote Collector 真实工具工作区/i)).toBeInTheDocument();
  });

  test('翻页结束后标题和摘要仍对应当前页', () => {
    function TestPage({ title }) {
      usePageMetadata({ title, description: title + '摘要' });
      return <main>{title}</main>;
    }
    vi.useFakeTimers();
    try {
      render(
        <MemoryRouter initialEntries={['/']}>
          <Link to="/contact">联系我</Link>
          <PageTurn>
            <Routes>
              <Route path="/" element={<TestPage title="首页" />} />
              <Route path="/contact" element={<TestPage title="校招简历" />} />
            </Routes>
          </PageTurn>
        </MemoryRouter>,
      );
      fireEvent.click(screen.getByRole('link', { name: '联系我' }));
      act(() => vi.advanceTimersByTime(1500));
      expect(screen.queryByTestId('site-page-turn-paper')).not.toBeInTheDocument();
      expect(document.title).toBe('校招简历');
      expect(document.querySelector('meta[name="description"]')).toHaveAttribute('content', '校招简历摘要');
    } finally {
      vi.useRealTimers();
    }
  });

  test('站内路由切换时只在展示层添加翻报纸动效', () => {
    render(
      <MemoryRouter initialEntries={['/']}>
        <Link to="/next">下一版</Link>
        <PageTurn>
          <Routes>
            <Route path="/" element={<main>首版</main>} />
            <Route path="/next" element={<main>下一版内容</main>} />
          </Routes>
        </PageTurn>
      </MemoryRouter>,
    );

    expect(screen.getByTestId('site-page-turn')).toHaveAttribute('data-route', '/');
    expect(screen.getByTestId('site-page-turn')).not.toHaveClass('site-page-turn--flip');

    fireEvent.click(screen.getByRole('link', { name: '下一版' }));

    expect(screen.getAllByText('下一版内容')).not.toHaveLength(0);
    expect(screen.getByTestId('site-page-turn')).toHaveAttribute('data-route', '/next');
    expect(screen.getByTestId('site-page-turn')).toHaveClass('site-page-turn--flip');
    expect(screen.getByTestId('site-page-turn-paper')).toHaveTextContent('首版');
    expect(screen.getByTestId('site-page-turn-paper')).toHaveTextContent('下一版内容');
  });
});
