// Внешние материалы психологов, подобранные владельцем продукта.
// Ссылки открываются на сторонних сайтах (YouTube, Apple Podcasts), без встраивания.

export type MediaLang = 'kk' | 'ru';

export interface ExpertMedia {
  id: string;
  kind: 'video' | 'podcast';
  contentLang: MediaLang;
  title: string;
  author: { kk: string; ru: string };
  url: string;
  /** YouTube video id: the video plays inside the platform (youtube-nocookie embed). */
  youtubeId?: string;
}

export const expertMedia: ExpertMedia[] = [
  {
    id: 'v-stress-kk',
    kind: 'video',
    contentLang: 'kk',
    title: 'Күйзелісті жеңу жолдары',
    author: { kk: 'Профессор Күлмаш Елшібаева', ru: 'Профессор Кульмаш Елшибаева' },
    url: 'https://www.youtube.com/watch?v=O8Uk4HB8Gic',
    youtubeId: 'O8Uk4HB8Gic',
  },
  {
    id: 'v-teen-ru',
    kind: 'video',
    contentLang: 'ru',
    title: 'Подростковый возраст',
    author: { kk: 'Людмила Петрановская', ru: 'Людмила Петрановская' },
    url: 'https://www.youtube.com/watch?v=3lZ9uTJKzgg',
    youtubeId: '3lZ9uTJKzgg',
  },
  {
    id: 'v-burnout-ru',
    kind: 'video',
    contentLang: 'ru',
    title: 'Синдром профессионального выгорания',
    author: { kk: 'Психотерапевт Дмитрий Ковпак', ru: 'Психотерапевт Дмитрий Ковпак' },
    url: 'https://www.youtube.com/watch?v=91u3J6naq9o',
    youtubeId: '91u3J6naq9o',
  },
  {
    id: 'p-aggression-kk',
    kind: 'podcast',
    contentLang: 'kk',
    title: 'Агрессияны қалай тежейміз?',
    author: { kk: 'Психолог Гүлзат Қанат', ru: 'Психолог Гульзат Канат' },
    url: 'https://podcasts.apple.com/kz/podcast/id1648309005?i=1000670148275',
  },
  {
    id: 'p-internet-kk',
    kind: 'podcast',
    contentLang: 'kk',
    title: 'Интернетке тәуелділіктен қалай арылуға болады?',
    author: { kk: 'Психолог Ержан Мырзабаев', ru: 'Психолог Ержан Мырзабаев' },
    url: 'https://podcasts.apple.com/ru/podcast/id1558438708?i=1000532304100',
  },
  {
    id: 'p-anxiety-ru',
    kind: 'podcast',
    contentLang: 'ru',
    title: 'О тревожности и вреде соцсетей',
    author: { kk: 'Психолог Алина Тахир', ru: 'Психолог Алина Тахир' },
    url: 'https://podcasts.apple.com/ru/podcast/id1745702894?i=1000657037222',
  },
];
