'use client';

import { useEffect, useRef, useState } from 'react';
import { Check, ChevronDown, Languages } from 'lucide-react';
import { useI18n } from '@/lib/i18n/client';
import { LOCALES } from '@/lib/i18n';

export function LangSwitcher({ align = 'right' }: { align?: 'left' | 'right' }) {
  const { locale, setLocale, t } = useI18n();
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const current = LOCALES.find((l) => l.code === locale)!;

  useEffect(() => {
    const close = (e: MouseEvent | KeyboardEvent) => {
      if (e instanceof KeyboardEvent) return e.key === 'Escape' && setOpen(false);
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener('mousedown', close);
    document.addEventListener('keydown', close);
    return () => {
      document.removeEventListener('mousedown', close);
      document.removeEventListener('keydown', close);
    };
  }, []);

  return (
    <div ref={ref} className="relative">
      <button
        type="button"
        className="btn-ghost h-9 gap-1.5 !px-2.5"
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-label={t('c.language')}
        onClick={() => setOpen((o) => !o)}
      >
        <Languages size={16} />
        <span className="text-[13px]">{current.native}</span>
        <ChevronDown size={14} className={`transition ${open ? 'rotate-180' : ''}`} />
      </button>
      {open && (
        <ul
          role="listbox"
          className={`card absolute z-50 mt-2 w-40 animate-pop-in p-1 ${align === 'right' ? 'right-0' : 'left-0'}`}
        >
          {LOCALES.map((l) => (
            <li key={l.code}>
              <button
                role="option"
                aria-selected={l.code === locale}
                className="flex w-full items-center justify-between rounded-lg px-3 py-2 text-left text-sm hover:bg-primary-soft"
                onClick={() => {
                  setLocale(l.code);
                  setOpen(false);
                }}
              >
                <span>{l.native}</span>
                {l.code === locale && <Check size={14} className="text-accent" />}
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
