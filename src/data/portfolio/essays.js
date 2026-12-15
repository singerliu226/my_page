/**
 * @fileoverview “心得”栏目里可以单独打开读的长文。
 * 正文按作者原稿整理，存放在 src/content/essays/*.md。
 */
import fiveSentences from '../../content/essays/five-sentences.md?raw';
import longBoard from '../../content/essays/long-board.md?raw';
import specIsAContract from '../../content/essays/spec-is-a-contract.md?raw';

export const essays = [
  {
    slug: 'five-sentences',
    eyebrow: 'AI 协作心得 · 003',
    title: '和 AI 一起做东西，我现在必说的 5 句话',
    dek: '凌晨三点，我把寿司店游戏《鹅羽鮨》的链接发了出去。点开一看，画面是空的。后来再跟 AI 一起做东西，我学会了多问几句。',
    date: '2026.11.16',
    readingTime: '约 7 分钟阅读',
    source: '根据我在鹅创营的分享整理。框里的话可以直接复制，把【】里的字换成自己的。',
    body: fiveSentences,
  },
  {
    slug: 'long-board',
    eyebrow: 'AI 协作心得 · 002',
    title: '长板效应：团队怎样用上彼此的 AI 经验',
    dek: '做完一部 AI 短片，我把返工的经过整理出来，想看看下一部能不能少花点积分。试了三轮，前两轮一分都没省。',
    date: '2026.11.01',
    readingTime: '约 9 分钟阅读',
    source: '根据我在鹅创营交的第一期“AI 风向标”报告整理。原报告的附件、附录和对照视频没有放在这里。',
    body: longBoard,
  },
  {
    slug: 'spec-is-a-contract',
    eyebrow: 'AI 产品心得 · 001',
    title: '当 AI 开始参与研发，产品经理要守住什么？',
    dek: '会上有人说“可以考虑”。如果 AI 整理完纪要，顺手就把这件事写进项目系统，算不算帮了忙？',
    date: '2026.09.21',
    readingTime: '约 6 分钟阅读',
    source: '根据我读研发规范时写的笔记整理。',
    body: specIsAContract,
    loop: {
      title: '下次写需求时，我会再问一遍',
      steps: ['谁在做这件事？', '哪一步最费事？', 'AI 能读什么、做什么？', '什么时候要等人确认？', '怎么知道做对了？', '下一版还要拿哪些例子再试？'],
    },
  },
];

export const essayBySlug = Object.fromEntries(essays.map((essay) => [essay.slug, essay]));
