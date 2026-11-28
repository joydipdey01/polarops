'use client';

import { createContext, useCallback, useContext, useMemo, useState, type ReactNode } from 'react';
import { useRouter } from 'next/navigation';
import { LOCALE_COOKIE, makeT, hasKey, type Locale, type TFn } from './index';

type Ctx = { locale: Locale; t: TFn; setLocale: (l: Locale) => void; tv: (v: string | null | undefined) => string };
const I18nCtx = createContext<Ctx | null>(null);

export function I18nProvider({ locale: initial, children }: { locale: Locale; children: ReactNode }) {
  const [locale, setLoc] = useState<Locale>(initial);
  const router = useRouter();

  const setLocale = useCallback(
    (l: Locale) => {
      document.cookie = `${LOCALE_COOKIE}=${l}; path=/; max-age=31536000; samesite=lax`;
      document.documentElement.lang = l;
      setLoc(l);
      router.refresh();
    },
    [router],
  );

  const value = useMemo<Ctx>(() => {
    const t = makeT(locale);
    // translate an enum value like "in_transit" via e.* keys, falling back to the raw value
    const tv = (v: string | null | undefined) => (v ? (hasKey(`e.${v}`) ? t(`e.${v}`) : v) : '—');
    return { locale, t, setLocale, tv };
  }, [locale, setLocale]);

  return <I18nCtx.Provider value={value}>{children}</I18nCtx.Provider>;
}

export function useI18n(): Ctx {
  const c = useContext(I18nCtx);
  if (!c) throw new Error('useI18n must be used inside I18nProvider');
  return c;
}
