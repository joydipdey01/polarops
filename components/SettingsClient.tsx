'use client';

import { useEffect, useMemo, useState } from 'react';
import { Check, Copy, Loader2, Moon, RefreshCw, Sun } from 'lucide-react';
import { createClient } from '@/lib/supabase/client';
import { useI18n } from '@/lib/i18n/client';
import { LOCALES, type Locale } from '@/lib/i18n';
import { applyTheme, getThemePref, type ThemePref } from './ThemeToggle';
import { PageHeader } from './ui';
import { signOutAction } from '@/app/auth/actions';

type Member = { id: string; full_name: string; email: string | null; role: string };
type Props = { userId: string; fullName: string; email: string; role: string; orgName: string; joinCode: string; members: Member[] };

export function SettingsClient({ userId, fullName, email, role, orgName, joinCode: initialCode, members }: Props) {
  const [joinCode, setJoinCode] = useState(initialCode);
  const { t, locale, setLocale } = useI18n();
  const supabase = useMemo(() => createClient(), []);
  const [name, setName] = useState(fullName);
  const [org, setOrg] = useState(orgName);
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState('');
  const [theme, setTheme] = useState<ThemePref>('light');
  const [copied, setCopied] = useState(false);
  const isAdmin = role === 'admin';

  useEffect(() => setTheme(getThemePref()), []);

  async function saveProfile(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setMsg('');
    const a = await supabase.from('profiles').update({ full_name: name.trim().slice(0, 120), locale }).eq('id', userId);
    let b: { error: unknown } = { error: null };
    if (isAdmin && org.trim() && org.trim() !== orgName) {
      b = await supabase.from('organizations').update({ name: org.trim().slice(0, 120) }).not('id', 'is', null);
    }
    setBusy(false);
    setMsg(a.error || b.error ? t('err.generic') : t('set.saved'));
  }

  async function changeLocale(l: Locale) {
    setLocale(l);
    await supabase.from('profiles').update({ locale: l }).eq('id', userId);
  }

  const themes: { v: ThemePref; icon: typeof Sun; label: string }[] = [
    { v: 'light', icon: Sun, label: 'set.theme.light' },
    { v: 'dark', icon: Moon, label: 'set.theme.dark' },
  ];

  const seg = (active: boolean) =>
    `flex flex-1 items-center justify-center gap-2 rounded-xl border px-3 py-2.5 text-sm font-medium transition ${
      active ? 'border-primary bg-primary text-primary-fg' : 'border-line bg-surface hover:bg-primary-soft'
    }`;

  return (
    <div>
      <PageHeader title={t('set.title')} sub={t('set.sub')} />
      <div className="grid max-w-3xl gap-6">
        <form onSubmit={saveProfile} className="card space-y-4 p-6">
          <h2 className="font-display text-lg font-semibold">{t('set.profile')}</h2>
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="label">{t('f.fullname')}</label>
              <input className="input" value={name} onChange={(e) => setName(e.target.value)} required minLength={2} maxLength={120} />
            </div>
            <div>
              <label className="label">{t('f.email')}</label>
              <input className="input opacity-70" value={email} disabled readOnly />
            </div>
            <div className="sm:col-span-2">
              <label className="label">{t('set.org')}</label>
              <input className="input disabled:opacity-70" value={org} onChange={(e) => setOrg(e.target.value)} disabled={!isAdmin} maxLength={120} />
            </div>
          </div>
          <div className="flex items-center gap-3">
            <button className="btn-primary" disabled={busy}>{busy && <Loader2 size={15} className="animate-spin" />} {t('set.save')}</button>
            {msg && <span role="status" className="text-sm text-muted">{msg}</span>}
          </div>
        </form>

        <section className="card space-y-4 p-6">
          <div>
            <h2 className="font-display text-lg font-semibold">{t('set.language')}</h2>
            <p className="text-[13.5px] text-muted">{t('set.language.sub')}</p>
          </div>
          <div className="flex flex-wrap gap-2">
            {LOCALES.map((l) => (
              <button key={l.code} type="button" className={seg(l.code === locale)} onClick={() => changeLocale(l.code)}>
                {l.code === locale && <Check size={15} />} {l.native}
              </button>
            ))}
          </div>
          <h2 className="pt-2 font-display text-lg font-semibold">{t('set.theme')}</h2>
          <div className="flex flex-wrap gap-2">
            {themes.map((x) => (
              <button key={x.v} type="button" className={seg(theme === x.v)} onClick={() => { setTheme(x.v); applyTheme(x.v); }}>
                <x.icon size={15} /> {t(x.label)}
              </button>
            ))}
          </div>
        </section>

        <section className="card space-y-4 p-6">
          <h2 className="font-display text-lg font-semibold">{t('set.team')}</h2>
          {isAdmin && (
            <div>
              <label className="label">{t('set.joincode')}</label>
              <div className="flex flex-wrap gap-2">
                <code className="input min-w-0 flex-1 break-all font-mono tracking-[.2em]">{joinCode}</code>
                <button
                  type="button"
                  className="btn-secondary"
                  onClick={async () => {
                    try { await navigator.clipboard.writeText(joinCode); setCopied(true); setTimeout(() => setCopied(false), 1800); } catch {}
                  }}
                >
                  {copied ? <Check size={15} /> : <Copy size={15} />} {copied ? t('set.copied') : t('set.copy')}
                </button>
                <button
                  type="button"
                  className="btn-secondary !px-3"
                  title={t('set.regen')}
                  aria-label={t('set.regen')}
                  onClick={async () => {
                    if (!window.confirm(t('set.regen.confirm'))) return;
                    const { data, error } = await supabase.rpc('regenerate_join_code');
                    if (!error && typeof data === 'string') setJoinCode(data);
                  }}
                >
                  <RefreshCw size={15} />
                </button>
              </div>
              <p className="mt-1.5 text-xs text-muted">{t('set.joincode.sub')}</p>
            </div>
          )}
          <div>
            <p className="label">{t('set.members')} ({members.length})</p>
            <ul className="divide-y divide-line rounded-xl border border-line">
              {members.map((m) => (
                <li key={m.id} className="flex items-center justify-between gap-3 px-4 py-3 text-sm">
                  <div className="min-w-0">
                    <p className="truncate font-medium">{m.full_name || m.email}</p>
                    <p className="truncate text-xs text-muted">{m.email}</p>
                  </div>
                  <span className="badge bg-primary-soft text-primary">{t(m.role === 'admin' ? 'set.role.admin' : 'set.role.member')}</span>
                </li>
              ))}
            </ul>
          </div>
        </section>

        <section className="card p-6">
          <h2 className="mb-3 font-display text-lg font-semibold">{t('set.account')}</h2>
          <form action={signOutAction}><button className="btn-secondary">{t('nav.logout')}</button></form>
        </section>
      </div>
    </div>
  );
}
