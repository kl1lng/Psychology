'use client';

import { useEffect, useRef, useState } from 'react';
import { ChevronRight, Info, X } from 'lucide-react';
import {
  techniqueGroups,
  techniquesIntro,
  type Lang,
  type Technique,
} from '@/content/self-help-techniques';

export function SelfHelpTechniques({ lang }: { lang: Lang }) {
  const [selected, setSelected] = useState<Technique | null>(null);
  const dialogRef = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (selected && !dialog.open) dialog.showModal();
    if (!selected && dialog.open) dialog.close();
  }, [selected]);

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
                <button
                  key={technique.id}
                  type="button"
                  onClick={() => setSelected(technique)}
                  aria-haspopup="dialog"
                  className="group flex min-h-[72px] items-center gap-3 rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900/60 p-4 text-left shadow-sm transition-[border-color,box-shadow,transform] hover:border-brand-500/50 hover:shadow-md motion-safe:hover:-translate-y-0.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500"
                >
                  <span className="shrink-0 text-xs font-bold tabular-nums text-zinc-400 dark:text-zinc-500">
                    {String(counter).padStart(2, '0')}
                  </span>
                  <span className="flex-1 text-sm font-semibold text-zinc-900 dark:text-zinc-100">
                    {technique.title[lang]}
                  </span>
                  <ChevronRight
                    size={16}
                    aria-hidden
                    className="shrink-0 text-zinc-400 transition-transform group-hover:text-brand-500 motion-safe:group-hover:translate-x-0.5"
                  />
                </button>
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

      <dialog
        ref={dialogRef}
        aria-labelledby="technique-dialog-title"
        onClose={() => setSelected(null)}
        onClick={(e) => {
          if (e.target === e.currentTarget) setSelected(null);
        }}
        className="!m-auto w-[calc(100%-2rem)] max-w-lg rounded-3xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-0 text-zinc-900 dark:text-zinc-100 shadow-2xl backdrop:bg-zinc-950/60 backdrop:backdrop-blur-sm"
      >
        {selected && (
          <div className="space-y-4 p-6 sm:p-8">
            <div className="flex items-start justify-between gap-4">
              <h2 id="technique-dialog-title" className="text-lg font-bold leading-snug">
                {selected.title[lang]}
              </h2>
              <button
                type="button"
                onClick={() => setSelected(null)}
                aria-label={lang === 'kk' ? 'Жабу' : 'Закрыть'}
                className="-m-1 rounded-xl p-2 text-zinc-500 hover:bg-zinc-100 hover:text-zinc-900 dark:hover:bg-zinc-800 dark:hover:text-zinc-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500"
              >
                <X size={18} aria-hidden />
              </button>
            </div>
            <p className="text-sm leading-relaxed text-zinc-700 dark:text-zinc-300">
              {selected.description[lang]}
            </p>
          </div>
        )}
      </dialog>
    </>
  );
}
