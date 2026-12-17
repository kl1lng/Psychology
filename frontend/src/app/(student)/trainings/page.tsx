'use client';

import { useState } from 'react';
import { InfoDialog, NumberedCardButton } from '@/components/ui/info-dialog';
import { useLanguage } from '@/context/language-context';
import { trainingGames, trainingIntro, type TrainingGame } from '@/content/training-games';

export default function TrainingsPage() {
  const { lang: currentLang } = useLanguage();
  const lang: 'kk' | 'ru' = currentLang === 'kk' ? 'kk' : 'ru';
  const [selected, setSelected] = useState<TrainingGame | null>(null);
  const { labels } = trainingIntro;

  return (
    <div className="space-y-8 max-w-4xl mx-auto">
      <div className="space-y-2">
        <h1 className="text-2xl sm:text-3xl font-extrabold text-zinc-900 dark:text-zinc-100 tracking-tight">
          {trainingIntro.title[lang]}
        </h1>
        <p className="text-sm font-semibold text-brand-700 dark:text-brand-300">{trainingIntro.subtitle[lang]}</p>
        <p className="text-sm sm:text-base text-zinc-600 dark:text-zinc-400 leading-relaxed">
          {trainingIntro.description[lang]}
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        {trainingGames.map((game, index) => (
          <NumberedCardButton
            key={game.id}
            number={index + 1}
            title={game.title[lang]}
            onClick={() => setSelected(game)}
          />
        ))}
      </div>

      <InfoDialog
        title={selected ? selected.title[lang] : null}
        onClose={() => setSelected(null)}
        closeLabel={lang === 'kk' ? 'Жабу' : 'Закрыть'}
      >
        {selected && (
          <dl className="space-y-4 text-sm leading-relaxed">
            {(['goal', 'steps', 'props'] as const).map((key) => (
              <div key={key}>
                <dt className="text-xs font-bold uppercase tracking-wide text-brand-700 dark:text-brand-300">
                  {labels[key][lang]}
                </dt>
                <dd className="mt-1 text-zinc-700 dark:text-zinc-300">{selected[key][lang]}</dd>
              </div>
            ))}
          </dl>
        )}
      </InfoDialog>
    </div>
  );
}
