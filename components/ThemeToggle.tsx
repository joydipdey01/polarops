'use client';

import { useEffect, useState } from 'react';
import { Moon, Sun } from 'lucide-react';
import { useI18n } from '@/lib/i18n/client';

export type ThemePref = 'light' | 'dark';

export function getThemePref(): ThemePref {
  try {
    const v = localStorage.getItem('pl_theme');
    return v === 'dark' ? 'dark' : 'light';
  } catch {
    return 'light';
  }
}

export function applyTheme(pref: ThemePref) {
  try {
    localStorage.setItem('pl_theme', pref);
  } catch {}
  document.documentElement.classList.toggle('dark', pref === 'dark');
}

export function ThemeToggle({ className = '' }: { className?: string }) {
  const { t } = useI18n();
  const [dark, setDark] = useState(false);
  useEffect(() => setDark(document.documentElement.classList.contains('dark')), []);

  return (
    <button
      type="button"
      aria-label={t('c.theme')}
      title={t('c.theme')}
      className={`btn-ghost h-9 w-9 !p-0 ${className}`}
      onClick={() => {
        const next = !dark;
        setDark(next);
        applyTheme(next ? 'dark' : 'light');
      }}
    >
      {dark ? <Sun size={17} /> : <Moon size={17} />}
    </button>
  );
}
