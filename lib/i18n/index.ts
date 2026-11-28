import { en, type Key } from './en';
import { hi } from './hi';
import { bn } from './bn';

export type Locale = 'en' | 'hi' | 'bn';
export const LOCALES: { code: Locale; label: string; native: string; speech: string; groq: string }[] = [
  { code: 'en', label: 'English', native: 'English', speech: 'en-IN', groq: 'English' },
  { code: 'hi', label: 'Hindi', native: 'हिन्दी', speech: 'hi-IN', groq: 'Hindi (Devanagari script)' },
  { code: 'bn', label: 'Bengali', native: 'বাংলা', speech: 'bn-IN', groq: 'Bengali (Bangla script)' },
];
export const DEFAULT_LOCALE: Locale = 'en';
export const LOCALE_COOKIE = 'pl_locale';

export function isLocale(v: unknown): v is Locale {
  return v === 'en' || v === 'hi' || v === 'bn';
}

const dicts: Record<Locale, Partial<Record<Key, string>>> = { en, hi, bn };

export type TFn = (key: string, vars?: Record<string, string | number>) => string;

export function makeT(locale: Locale): TFn {
  return (key, vars) => {
    const d = dicts[locale] as Record<string, string | undefined>;
    let s = d[key] ?? (en as Record<string, string>)[key] ?? key;
    if (vars) for (const [k, v] of Object.entries(vars)) s = s.replaceAll(`{${k}}`, String(v));
    return s;
  };
}

export function hasKey(key: string): boolean {
  return key in en;
}

export function localeMeta(l: Locale) {
  return LOCALES.find((x) => x.code === l) ?? LOCALES[0];
}

export type { Key };
