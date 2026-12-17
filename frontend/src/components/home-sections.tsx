'use client';

import Link from 'next/link';
import { ClipboardList, HelpCircle, MessageCircle, PlayCircle, Users, Wind } from 'lucide-react';

type Lang = 'kk' | 'ru';

// Order follows the product owner's phone sketch: two columns, three rows.
const sections = [
  {
    href: '/tests',
    title: { kk: 'Сауалнама', ru: 'Опросники' },
    desc: { kk: 'Айзенк, Филлипс және басқалар', ru: 'Айзенк, Филлипс и другие' },
    icon: ClipboardList,
    color: 'from-blue-500/20 to-indigo-500/20 text-blue-600 dark:text-blue-400 border-blue-500/30',
  },
  {
    href: '/qa',
    title: { kk: 'Педагог-психологқа сұрақ', ru: 'Вопросы педагогу-психологу' },
    desc: { kk: 'Жасырын сұрақ қой', ru: 'Задай вопрос анонимно' },
    icon: HelpCircle,
    color: 'from-amber-500/20 to-orange-500/20 text-amber-600 dark:text-amber-400 border-amber-500/30',
  },
  {
    href: '/podcasts',
    title: { kk: 'Видео және аудио сабақтар', ru: 'Видео и аудио уроки' },
    desc: { kk: 'Психологтардың видеолары мен подкасттары', ru: 'Видео и подкасты психологов' },
    icon: PlayCircle,
    color: 'from-cyan-500/20 to-blue-500/20 text-cyan-600 dark:text-cyan-400 border-cyan-500/30',
  },
  {
    href: '/trainings',
    title: { kk: 'Тренингтер мен ойындар', ru: 'Тренинги и игры' },
    desc: { kk: 'Топтық психологиялық ойындар', ru: 'Групповые психологические игры' },
    icon: Users,
    color: 'from-rose-500/20 to-pink-500/20 text-rose-600 dark:text-rose-400 border-rose-500/30',
  },
  {
    href: '/self-help',
    title: { kk: 'Техникалар', ru: 'Техники' },
    desc: { kk: 'Өзіңе көмектесудің жолдары', ru: 'Способы помочь себе' },
    icon: Wind,
    color: 'from-emerald-500/20 to-teal-500/20 text-emerald-600 dark:text-emerald-400 border-emerald-500/30',
  },
  {
    href: '/chat',
    title: { kk: 'Психологпен чат', ru: 'Чат с психологом' },
    desc: { kk: 'Құпия қолдау', ru: 'Конфиденциальная поддержка' },
    icon: MessageCircle,
    color: 'from-violet-500/20 to-purple-500/20 text-violet-600 dark:text-violet-400 border-violet-500/30',
  },
] as const;

export function HomeSections({ lang, className = '' }: { lang: Lang; className?: string }) {
  return (
    <nav aria-label={lang === 'kk' ? 'Негізгі бөлімдер' : 'Основные разделы'} className={className}>
      <ul className="grid grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-4">
        {sections.map(({ href, title, desc, icon: Icon, color }) => (
          <li key={href}>
            <Link
              href={href}
              className="group flex h-full min-h-[128px] flex-col justify-between gap-3 rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900/80 p-4 shadow-sm transition-[border-color,box-shadow] hover:border-brand-500/40 hover:shadow-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500"
            >
              <span className={`w-10 h-10 rounded-xl bg-gradient-to-br ${color} border flex items-center justify-center motion-safe:group-hover:scale-110 transition-transform`}>
                <Icon size={20} aria-hidden />
              </span>
              <span>
                <span className="block font-bold text-sm leading-snug text-zinc-900 dark:text-zinc-100 group-hover:text-brand-600 dark:group-hover:text-brand-400 transition-colors">
                  {title[lang]}
                </span>
                <span className="mt-1 block text-xs leading-relaxed text-zinc-500 dark:text-zinc-400 line-clamp-2">
                  {desc[lang]}
                </span>
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}
