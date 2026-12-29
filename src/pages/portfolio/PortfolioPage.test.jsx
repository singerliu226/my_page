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
      name: '我是个挺喜欢折腾的人。',
    })).toBeInTheDocument();
    expect(screen.getByText('刘唱')).toBeInTheDocument();
    expect(screen.getByText('AI 产品经理｜复旦大学新闻与传播硕士')).toBeInTheDocument();
    expect(screen.getByText('上海')).toBeInTheDocument();
    expect(screen.getByText('2027 届校招')).toBeInTheDocument();
    expect(screen.queryByText(/到岗|每周 4 天|连续实习|AI 产品实习生/)).not.toBeInTheDocument();
    expect(screen.getByText(/不知道自己的答案该怎么改/)).toBeInTheDocument();
    expect(screen.getByText(/只读到了第二稿/)).toBeInTheDocument();
    expect(screen.queryByLabelText('AI 产品能力链路')).not.toBeInTheDocument();
    expect(screen.queryByLabelText('代表项目')).not.toBeInTheDocument();
    expect(screen.queryByText('代表项目')).not.toBeInTheDocument();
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
    expect(screen.getByRole('link', { name: '看我做的项目' })).toHaveAttribute('href', '/works');
  });

  test('首页简要介绍近况，保留简历下载', () => {
    renderPortfolioPage();

    const resume = screen.getByRole('link', { name: '下载产品简历' });
    expect(resume).toHaveAttribute('href', '/resume/liuchang-resume.pdf');
    expect(resume).toHaveAttribute('download', '刘唱-复旦大学-2027届-AI产品经理-上海.pdf');
    expect(screen.getByText(/两位专家分别打了 3 分和 6 分/)).toBeInTheDocument();
    expect(screen.queryByText(/三轮对照实验|长板效应|积分消耗/)).not.toBeInTheDocument();
  });
});
