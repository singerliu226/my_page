import React from 'react';
import { existsSync } from 'node:fs';
import path from 'node:path';
import { describe, expect, test } from 'vitest';
import { fireEvent, render, screen, within } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import PortfolioGardenPage from './PortfolioGardenPage';
import { gardenContent } from '../../data/portfolio/garden';

function renderGarden() {
  return render(
    <MemoryRouter initialEntries={['/garden']}>
      <PortfolioGardenPage />
    </MemoryRouter>,
  );
}

describe('后花园', () => {
  test('小游戏之后展示漫画创作手记，不公开内部工作资料', () => {
    renderGarden();
    const notes = screen.getByRole('region', { name: '《值周驿站》漫画手记' });
    expect(notes).toHaveTextContent('10 章、40 格');
    expect(notes).toHaveTextContent('《我们这条街》');
    expect(notes.querySelector('a, iframe')).toBeNull();
  });

  test('五款游戏都有直接跳转的试玩链接', () => {
    renderGarden();

    expect(screen.getByRole('heading', { level: 1, name: '后花园' })).toBeInTheDocument();
    const games = [
      [/进店坐坐/, '/play/eyuzu/index.html'],
      [/试玩碧山/, '/play/bishan/index.html'],
      [/做一碗/, '/play/tongsui/index.html'],
      [/做一单/, '/play/kitchen/index.html'],
      [/切一板/, '/play/luck/index.html'],
    ];
    for (const [name, href] of games) {
      const link = screen.getByRole('link', { name });
      expect(link).toHaveAttribute('href', href);
      // jsdom 无法跳转，记录点击是否被页面拦截后再阻止默认行为。
      let intercepted;
      document.addEventListener('click', (event) => {
        intercepted = event.defaultPrevented;
        event.preventDefault();
      }, { once: true });
      fireEvent.click(link);
      expect(intercepted).toBe(false);
    }
    expect(document.querySelector('iframe, dialog')).toBeNull();
  });

  test('页面引用的游戏、短片和配图文件都在 public 目录里', () => {
    const images = [
      gardenContent.headline.image,
      gardenContent.bishan.image,
      ...gardenContent.games.flatMap((game) => [game.image, game.extra].filter(Boolean)),
    ];
    const files = [
      ...images.flatMap((image) => [
        image.src,
        ...image.srcSet.split(', ').map((entry) => entry.split(' ')[0]),
      ]),
      gardenContent.headline.play.href,
      gardenContent.bishan.play.href,
      ...gardenContent.games.map((game) => game.play.href),
      ...gardenContent.films.flatMap((film) => [film.video, film.poster]),
      ...gardenContent.credits.flatMap((credit) => (credit.links ?? []).map((link) => link.href)),
    ].filter((file) => file && file.startsWith('/'));

    expect(files.length).toBeGreaterThan(12);
    const missing = files.filter((file) => !existsSync(path.join(process.cwd(), 'public', decodeURI(file))));
    expect(missing).toEqual([]);
  });

  test('每个游戏只讲这是什么、怎么玩；鹅羽鮨写明是单机版', () => {
    renderGarden();

    expect(screen.getAllByText('怎么玩')).toHaveLength(4);
    expect(screen.getByText(/这里是单机版/)).toBeInTheDocument();
    expect(screen.getByText(/走到空凳子旁按 E 坐下/)).toBeInTheDocument();
    expect(screen.getByText(/按住屏幕拖动走路/)).toBeInTheDocument();
  });

  test('碧山展示实际画面和试玩记录', () => {
    renderGarden();

    const caseStudy = screen.getByRole('article', { name: '碧山' });
    expect(within(caseStudy).getByRole('img')).toHaveAttribute('src', expect.stringMatching(/^data:image\/jpeg;base64,/));
    const sharp = caseStudy.querySelector('.portfolio-garden-preview__sharp');
    expect(sharp).toHaveAttribute('src', '/portfolio/garden/bishan-yard-800.webp');
    fireEvent.error(sharp);
    expect(sharp).not.toHaveClass('is-ready');
    expect(within(caseStudy).getByRole('img')).toHaveAttribute('src', expect.stringMatching(/^data:image\/jpeg;base64,/));
    expect(within(caseStudy).getByText(/阿粟进不去，饭也做不成/)).toBeInTheDocument();
    const firstImage = screen.getByRole('article', { name: '鹅羽鮨' }).querySelector('.portfolio-garden-preview__sharp');
    expect(firstImage).toHaveAttribute('loading', 'eager');
    expect(firstImage).toHaveAttribute('fetchpriority', 'high');
  });

  test('三部短片可以直接播放，标出无声节选', () => {
    renderGarden();

    const films = [...document.querySelectorAll('video')];
    expect(films).toHaveLength(3);
    films.forEach((film) => {
      expect(film).toHaveAttribute('controls');
      expect(film).toHaveAttribute('preload', 'none');
      expect(film).toHaveAttribute('poster', expect.stringMatching(/^data:image\/jpeg;base64,/));
    });
    expect(document.querySelector('video source[src="/media/hey-marvis-web.mp4"]')).not.toBeNull();
    expect(document.querySelector('video source[src="/media/guo-shengri-web.mp4"]')).not.toBeNull();
    expect(document.querySelector('video source[src="/media/zhe-yi-nian-excerpt-web.mp4"]')).not.toBeNull();
    expect(screen.getByText(/12 秒无声节选/)).toBeInTheDocument();
  });

  test('页尾列出素材署名', () => {
    renderGarden();

    expect(screen.getByRole('heading', { name: '素材的来路' })).toBeInTheDocument();
    expect(screen.getByText(/Kevin MacLeod/)).toBeInTheDocument();
    expect(screen.getByText(/Scott Buckley/)).toBeInTheDocument();
    expect(screen.getAllByRole('link', { name: 'CC BY 4.0' })).toHaveLength(2);
  });
});
