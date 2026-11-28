'use client';

import { useEffect, type ReactNode } from 'react';
import { X } from 'lucide-react';
import { TONES, TONE_CLASS, type Tone } from '@/lib/resources';
import { useI18n } from '@/lib/i18n/client';

export function Modal({ title, onClose, children, wide = false }: { title: string; onClose: () => void; children: ReactNode; wide?: boolean }) {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose();
    document.addEventListener('keydown', onKey);
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', onKey);
      document.body.style.overflow = '';
    };
  }, [onClose]);
  return (
    <div className="fixed inset-0 z-50 grid place-items-center overflow-y-auto p-4" role="dialog" aria-modal="true" aria-label={title}>
      <div className="fixed inset-0 animate-fade-in bg-ink/40 backdrop-blur-[2px]" onClick={onClose} />
      <div className={`card relative my-8 w-full animate-pop-in shadow-lift ${wide ? 'max-w-2xl' : 'max-w-md'}`}>
        <div className="flex items-center justify-between border-b border-line px-6 py-4">
          <h2 className="font-display text-lg font-semibold">{title}</h2>
          <button onClick={onClose} className="btn-ghost h-8 w-8 !p-0" aria-label="Close"><X size={18} /></button>
        </div>
        <div className="p-6">{children}</div>
      </div>
    </div>
  );
}

export function Badge({ value, tone, label }: { value?: string; tone?: Tone; label?: string }) {
  const { tv } = useI18n();
  const tn = tone ?? (value ? TONES[value] : undefined) ?? 'muted';
  return <span className={`badge ${TONE_CLASS[tn]}`}>{label ?? tv(value)}</span>;
}

export function PageHeader({ title, sub, action }: { title: string; sub?: string; action?: ReactNode }) {
  return (
    <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
      <div>
        <h1 className="font-display text-[1.65rem] font-semibold leading-tight">{title}</h1>
        {sub && <p className="mt-1 text-[14.5px] text-muted">{sub}</p>}
      </div>
      {action}
    </div>
  );
}
