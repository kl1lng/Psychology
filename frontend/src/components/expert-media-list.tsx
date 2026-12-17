import { ExternalLink, Headphones, PlayCircle } from 'lucide-react';
import { expertMedia, type ExpertMedia, type MediaLang } from '@/content/expert-media';

const copy = {
  title: { kk: 'Білікті психологтардан', ru: 'От профессиональных психологов' },
  subtitle: {
    kk: 'Видеолар мен подкасттар сыртқы сайтта жаңа қойындыда ашылады',
    ru: 'Видео и подкасты открываются на внешнем сайте в новой вкладке',
  },
  videos: { kk: 'Видеолар', ru: 'Видео' },
  podcasts: { kk: 'Подкасттар', ru: 'Подкасты' },
  langBadge: { kk: 'ҚАЗ', ru: 'РУС' },
  newTab: { kk: 'жаңа қойындыда ашылады', ru: 'откроется в новой вкладке' },
};

function MediaCard({ item, lang }: { item: ExpertMedia; lang: MediaLang }) {
  const Icon = item.kind === 'video' ? PlayCircle : Headphones;
  return (
    <a
      href={item.url}
      target="_blank"
      rel="noopener noreferrer"
      className="group flex items-start gap-3 rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-4 shadow-sm transition-[border-color,box-shadow] hover:border-brand-500/50 hover:shadow-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500"
    >
      <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-brand-500/10 text-brand-600 dark:text-brand-400">
        <Icon size={20} aria-hidden />
      </span>
      <span className="min-w-0 flex-1">
        <span className="block text-sm font-semibold text-zinc-900 dark:text-white">
          {item.title}
          <span className="sr-only"> ({copy.newTab[lang]})</span>
        </span>
        <span className="mt-1 block text-xs text-zinc-500 dark:text-zinc-400">{item.author[lang]}</span>
      </span>
      <span className="flex shrink-0 flex-col items-end gap-2">
        <span className="rounded-full bg-zinc-100 dark:bg-zinc-800 px-2 py-0.5 text-[10px] font-bold text-zinc-600 dark:text-zinc-300">
          {copy.langBadge[item.contentLang]}
        </span>
        <ExternalLink size={14} aria-hidden className="text-zinc-400 group-hover:text-brand-500" />
      </span>
    </a>
  );
}

export function ExpertMediaList({ lang }: { lang: MediaLang }) {
  const groups = [
    { key: 'video' as const, label: copy.videos[lang] },
    { key: 'podcast' as const, label: copy.podcasts[lang] },
  ];

  return (
    <section aria-labelledby="expert-media-title" className="space-y-4">
      <div>
        <h2 id="expert-media-title" className="text-lg font-bold text-zinc-900 dark:text-white">
          {copy.title[lang]}
        </h2>
        <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-0.5">{copy.subtitle[lang]}</p>
      </div>
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {groups.map((group) => (
          <div key={group.key} className="space-y-3">
            <h3 className="text-xs font-bold uppercase tracking-wide text-zinc-500 dark:text-zinc-400">
              {group.label}
            </h3>
            <ul className="space-y-3">
              {expertMedia
                .filter((item) => item.kind === group.key)
                .map((item) => (
                  <li key={item.id}>
                    <MediaCard item={item} lang={lang} />
                  </li>
                ))}
            </ul>
          </div>
        ))}
      </div>
    </section>
  );
}
