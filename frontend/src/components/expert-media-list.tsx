'use client';

import { useState } from 'react';
import { ExternalLink, Headphones, PlayCircle } from 'lucide-react';
import { InfoDialog } from '@/components/ui/info-dialog';
import { expertMedia, type ExpertMedia, type MediaLang } from '@/content/expert-media';

const copy = {
  title: { kk: 'Білікті психологтардан', ru: 'От профессиональных психологов' },
  subtitle: {
    kk: 'Видеоны осы жерде көруге болады, подкасттар сыртқы сайтта жаңа қойындыда ашылады',
    ru: 'Видео смотрите прямо здесь, подкасты открываются на внешнем сайте в новой вкладке',
  },
  videos: { kk: 'Видеолар', ru: 'Видео' },
  podcasts: { kk: 'Подкасттар', ru: 'Подкасты' },
  langBadge: { kk: 'ҚАЗ', ru: 'РУС' },
  newTab: { kk: 'жаңа қойындыда ашылады', ru: 'откроется в новой вкладке' },
  watch: { kk: 'Видеоны көру', ru: 'Смотреть видео' },
  close: { kk: 'Жабу', ru: 'Закрыть' },
};

const cardClass =
  'group flex w-full items-start gap-3 rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-3 text-left shadow-sm transition-[border-color,box-shadow] hover:border-brand-500/50 hover:shadow-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500';

function CardText({ item, lang }: { item: ExpertMedia; lang: MediaLang }) {
  return (
    <span className="min-w-0 flex-1 py-1">
      <span className="block text-sm font-semibold text-zinc-900 dark:text-white">{item.title}</span>
      <span className="mt-1 block text-xs text-zinc-500 dark:text-zinc-400">{item.author[lang]}</span>
      <span className="mt-2 inline-block rounded-full bg-zinc-100 dark:bg-zinc-800 px-2 py-0.5 text-[10px] font-bold text-zinc-600 dark:text-zinc-300">
        {copy.langBadge[item.contentLang]}
      </span>
    </span>
  );
}

function VideoCard({ item, lang, onPlay }: { item: ExpertMedia; lang: MediaLang; onPlay: () => void }) {
  return (
    <button type="button" onClick={onPlay} aria-haspopup="dialog" className={cardClass}>
      <span className="relative aspect-video w-32 shrink-0 overflow-hidden rounded-xl bg-zinc-200 dark:bg-zinc-800 sm:w-40">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={`https://i.ytimg.com/vi/${item.youtubeId}/mqdefault.jpg`}
          alt=""
          width={320}
          height={180}
          loading="lazy"
          className="h-full w-full object-cover"
        />
        <span className="absolute inset-0 flex items-center justify-center bg-black/20 transition-colors group-hover:bg-black/35">
          <PlayCircle size={32} aria-hidden className="text-white drop-shadow" />
        </span>
      </span>
      <CardText item={item} lang={lang} />
      <span className="sr-only">{copy.watch[lang]}</span>
    </button>
  );
}

function PodcastCard({ item, lang }: { item: ExpertMedia; lang: MediaLang }) {
  return (
    <a href={item.url} target="_blank" rel="noopener noreferrer" className={cardClass}>
      <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-brand-500/10 text-brand-600 dark:text-brand-400">
        <Headphones size={20} aria-hidden />
      </span>
      <CardText item={item} lang={lang} />
      <span className="sr-only"> ({copy.newTab[lang]})</span>
      <ExternalLink size={14} aria-hidden className="mt-1 shrink-0 text-zinc-400 group-hover:text-brand-500" />
    </a>
  );
}

export function ExpertMediaList({ lang }: { lang: MediaLang }) {
  const [playing, setPlaying] = useState<ExpertMedia | null>(null);
  const videos = expertMedia.filter((item) => item.kind === 'video' && item.youtubeId);
  const podcasts = expertMedia.filter((item) => item.kind === 'podcast');

  return (
    <section aria-labelledby="expert-media-title" className="space-y-4">
      <div>
        <h2 id="expert-media-title" className="text-lg font-bold text-zinc-900 dark:text-white">
          {copy.title[lang]}
        </h2>
        <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-0.5">{copy.subtitle[lang]}</p>
      </div>
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="space-y-3">
          <h3 className="text-xs font-bold uppercase tracking-wide text-zinc-500 dark:text-zinc-400">{copy.videos[lang]}</h3>
          <ul className="space-y-3">
            {videos.map((item) => (
              <li key={item.id}>
                <VideoCard item={item} lang={lang} onPlay={() => setPlaying(item)} />
              </li>
            ))}
          </ul>
        </div>
        <div className="space-y-3">
          <h3 className="text-xs font-bold uppercase tracking-wide text-zinc-500 dark:text-zinc-400">{copy.podcasts[lang]}</h3>
          <ul className="space-y-3">
            {podcasts.map((item) => (
              <li key={item.id}>
                <PodcastCard item={item} lang={lang} />
              </li>
            ))}
          </ul>
        </div>
      </div>

      <InfoDialog
        title={playing ? playing.title : null}
        onClose={() => setPlaying(null)}
        closeLabel={copy.close[lang]}
        size="wide"
      >
        {playing && (
          <div className="space-y-2">
            <div className="aspect-video w-full overflow-hidden rounded-2xl bg-black">
              <iframe
                src={`https://www.youtube-nocookie.com/embed/${playing.youtubeId}?autoplay=1&rel=0`}
                title={playing.title}
                allow="autoplay; encrypted-media; picture-in-picture; fullscreen"
                allowFullScreen
                referrerPolicy="strict-origin-when-cross-origin"
                className="h-full w-full"
              />
            </div>
            <p className="text-xs text-zinc-500 dark:text-zinc-400">{playing.author[lang]}</p>
          </div>
        )}
      </InfoDialog>
    </section>
  );
}
