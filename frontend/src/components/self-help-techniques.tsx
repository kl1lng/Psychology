'use client';

import { useState } from 'react';
import { Info } from 'lucide-react';
import { InfoDialog, NumberedCardButton } from '@/components/ui/info-dialog';
import {
  techniqueGroups,
  techniquesIntro,
  type Lang,
  type Technique,
} from '@/content/self-help-techniques';

export function SelfHelpTechniques({ lang }: { lang: Lang }) {
  const [selected, setSelected] = useState<Technique | null>(null);
  let counter = 0;

  return (
    <>
      <div className="space-y-8">
        <div>
          <h2 className="text-xl font-bold text-zinc-900 dark:text-zinc-100">
            {techniquesIntro.title[lang]}
          </h2>
          <p className="text-sm text-zinc-600 dark:text-zinc-400 mt-1">
            {techniquesIntro.subtitle[lang]}
          </p>
        </div>

        {techniqueGroups.map((group, groupIndex) => (
          <section key={group.id} aria-labelledby={`tg-${group.id}`} className="space-y-3">
            <h3
              id={`tg-${group.id}`}
              className="flex items-center gap-2 text-sm font-bold uppercase tracking-wide text-brand-700 dark:text-brand-300"
            >
              <span className="inline-flex h-6 w-6 items-center justify-center rounded-lg bg-brand-500/10 text-xs">
                {groupIndex + 1}
              </span>
              {group.title[lang]}
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
              {group.techniques.map((technique) => {
                counter += 1;
                return (
                  <NumberedCardButton
                    key={technique.id}
                    number={counter}
                    title={technique.title[lang]}
                    onClick={() => setSelected(technique)}
                  />
                );
              })}
            </div>
          </section>
        ))}

        <p className="flex items-start gap-2 rounded-2xl border border-amber-500/30 bg-amber-500/10 p-4 text-xs leading-relaxed text-amber-900 dark:text-amber-200">
          <Info size={16} aria-hidden className="mt-0.5 shrink-0" />
          <span>{techniquesIntro.note[lang]}</span>
        </p>
      </div>

      <InfoDialog
        title={selected ? selected.title[lang] : null}
        onClose={() => setSelected(null)}
        closeLabel={lang === 'kk' ? 'Жабу' : 'Закрыть'}
      >
        {selected && (
          <p className="text-sm leading-relaxed text-zinc-700 dark:text-zinc-300">
            {selected.description[lang]}
          </p>
        )}
      </InfoDialog>
    </>
  );
}
