import React from 'react';
import { describe, expect, test } from 'vitest';
import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import PortfolioPage from './PortfolioPage';

function renderPortfolioPage() {
  return render(
    <MemoryRouter initialEntries={['/']}>
      <PortfolioPage />
    </MemoryRouter>,
  );
}

describe('Portfolio 首页招聘入口', () => {
  test('首页只呈现身份、岗位判断与下一步入口', () => {
    renderPortfolioPage();

    expect(screen.getByRole('heading', {
      level: 1,
      name: '我做 AI 产品，喜欢先听用户讲一次具体的经历，再做个原型让他们试。',
    })).toBeInTheDocument();
    expect(screen.getByText('刘唱')).toBeInTheDocument();
    expect(screen.getByText('AI 产品实习生｜复旦大学新闻与传播硕士（2027 届）')).toBeInTheDocument();
    expect(screen.getByText('上海')).toBeInTheDocument();
    expect(screen.getByText('2026 年 12 月下旬到岗，每周 4 天，连续 3–6 个月')).toBeInTheDocument();
    expect(screen.getByText(/三段 AI 产品实习经历/)).toBeInTheDocument();
    expect(screen.getByText(/乡村生活游戏《碧山》/)).toBeInTheDocument();
    expect(screen.queryByLabelText('AI 产品能力链路')).not.toBeInTheDocument();
    expect(screen.queryByLabelText('代表项目')).not.toBeInTheDocument();
    expect(screen.queryByLabelText('产品心得')).not.toBeInTheDocument();
  });

  test('首页将所有栏目导向独立页面，而非页内锚点', () => {
    renderPortfolioPage();

    expect(screen.getByRole('link', { name: '首页' })).toHaveAttribute('href', '/');
    expect(screen.getByRole('link', { name: '经历' })).toHaveAttribute('href', '/experience');
    expect(screen.getByRole('link', { name: '项目' })).toHaveAttribute('href', '/works');
    expect(screen.getByRole('link', { name: '后花园' })).toHaveAttribute('href', '/garden');
    expect(screen.getByRole('link', { name: '心得' })).toHaveAttribute('href', '/notes');
    expect(screen.getByRole('link', { name: '联系' })).toHaveAttribute('href', '/contact');
    expect(screen.getByRole('link', { name: '查看项目 / vibe coding' })).toHaveAttribute('href', '/works');
  });

  test('首页保留简历下载与当前实践事实', () => {
    renderPortfolioPage();

    expect(screen.getByRole('link', { name: '下载完整简历' })).toHaveAttribute('href', '/resume/liuchang-resume.pdf');
    expect(screen.getByText(/在盛大，我负责“灵溪大院”的产品设计和原型开发/)).toBeInTheDocument();
    expect(screen.getByText(/在腾讯鹅创营，我做了三轮对照实验/)).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /读实验报告《长板效应》/ })).toHaveAttribute('href', '/notes/long-board');
  });
});
