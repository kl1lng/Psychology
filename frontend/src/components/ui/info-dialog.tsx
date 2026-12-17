'use client';

import { useEffect, useId, useRef, type ReactNode } from 'react';
import { ChevronRight, X } from 'lucide-react';

/** Modal with a title and free content; closes on Esc, the X button or a click on the backdrop. */
export function InfoDialog({
  title,
  onClose,
  closeLabel,
  children,
  size = 'normal',
}: {
  title: string | null;
  onClose: () => void;
  closeLabel: string;
  children?: ReactNode;
  size?: 'normal' | 'wide';
}) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const titleId = useId();

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (title && !dialog.open) dialog.showModal();
    if (!title && dialog.open) dialog.close();
  }, [title]);

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby={titleId}
      onClose={onClose}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      className={`!m-auto w-[calc(100%-2rem)] ${size === 'wide' ? 'max-w-3xl' : 'max-w-lg'} max-h-[85vh] rounded-3xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-0 text-zinc-900 dark:text-zinc-100 shadow-2xl backdrop:bg-zinc-950/60 backdrop:backdrop-blur-sm`}
    >
      {title && (
        <div className="space-y-4 p-6 sm:p-8">
          <div className="flex items-start justify-between gap-4">
            <h2 id={titleId} className="text-lg font-bold leading-snug">
              {title}
            </h2>
            <button
              type="button"
              onClick={onClose}
              aria-label={closeLabel}
              className="-m-1 rounded-xl p-2 text-zinc-500 hover:bg-zinc-100 hover:text-zinc-900 dark:hover:bg-zinc-800 dark:hover:text-zinc-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500"
            >
              <X size={18} aria-hidden />
            </button>
          </div>
          {children}
        </div>
      )}
    </dialog>
  );
}

/** Card that shows only a number and a title and opens an InfoDialog. */
export function NumberedCardButton({
  number,
  title,
  onClick,
}: {
  number: number;
  title: string;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-haspopup="dialog"
      className="group flex min-h-[72px] w-full items-center gap-3 rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900/60 p-4 text-left shadow-sm transition-[border-color,box-shadow,transform] hover:border-brand-500/50 hover:shadow-md motion-safe:hover:-translate-y-0.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500"
    >
      <span className="shrink-0 text-xs font-bold tabular-nums text-zinc-400 dark:text-zinc-500">
        {String(number).padStart(2, '0')}
      </span>
      <span className="flex-1 text-sm font-semibold text-zinc-900 dark:text-zinc-100">{title}</span>
      <ChevronRight
        size={16}
        aria-hidden
        className="shrink-0 text-zinc-400 transition-transform group-hover:text-brand-500 motion-safe:group-hover:translate-x-0.5"
      />
    </button>
  );
}
