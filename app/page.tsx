import Link from 'next/link';
import {
  ArrowRight, Bot, Boxes, CalendarRange, FileText, Languages, Lock, Mic, PackageSearch, ShieldCheck, Siren, Sparkles,
  Users, KeyRound, Gauge, EyeOff,
} from 'lucide-react';
import { SiteHeader } from '@/components/SiteHeader';
import { SiteFooter } from '@/components/SiteFooter';
import { HeroArt } from '@/components/HeroArt';
import { Reveal } from '@/components/Reveal';
import { getT } from '@/lib/i18n/server';
import { createClient, isConfigured } from '@/lib/supabase/server';

export default async function Home() {
  const { t } = getT();
  let isAuthed = false;
  if (isConfigured()) {
    const {
      data: { session },
    } = await createClient().auth.getSession();
    isAuthed = !!session;
  }

  const modules = [
    { k: 'expeditions', icon: CalendarRange },
    { k: 'cargo', icon: PackageSearch },
    { k: 'inventory', icon: Boxes },
    { k: 'personnel', icon: Users },
    { k: 'emergency', icon: Siren },
    { k: 'reports', icon: FileText },
  ];
  const security = [
    { k: 1, icon: Lock },
    { k: 2, icon: KeyRound },
    { k: 3, icon: Gauge },
    { k: 4, icon: EyeOff },
  ];

  return (
    <>
      <a href="#main" className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-50 focus:rounded-lg focus:bg-surface focus:px-3 focus:py-2">
        {t('nav.skip')}
      </a>
      <SiteHeader isAuthed={isAuthed} />
      <main id="main">
        {/* Hero */}
        <section className="topo relative overflow-hidden">
          <div className="container-x grid items-center gap-12 pb-20 pt-10 lg:grid-cols-[1.05fr_1fr] lg:pb-28 lg:pt-16">
            <div>
              <span className="badge animate-fade-up border border-line bg-surface text-muted">
                <Sparkles size={13} className="text-accent" /> {t('hero.badge')}
              </span>
              <h1 className="h-display mt-5 animate-fade-up text-[2.5rem] font-semibold leading-[1.08] [animation-delay:80ms] sm:text-5xl lg:text-[3.4rem]">
                {t('hero.title')}
              </h1>
              <p className="mt-5 max-w-xl animate-fade-up text-[17px] leading-8 text-muted [animation-delay:160ms]">{t('hero.sub')}</p>
              <div className="mt-8 flex animate-fade-up flex-wrap gap-3 [animation-delay:240ms]">
                <Link href={isAuthed ? '/dashboard' : '/signup'} className="btn-primary btn-lg">
                  {isAuthed ? t('nav.dashboard') : t('hero.cta1')} <ArrowRight size={16} />
                </Link>
                <Link href="/#how" className="btn-secondary btn-lg">{t('hero.cta2')}</Link>
              </div>
              <p className="mt-4 animate-fade-up text-[13px] text-muted [animation-delay:320ms]">{t('hero.note')}</p>
            </div>
            <div className="animate-fade-in [animation-delay:200ms]">
              <HeroArt />
            </div>
          </div>
        </section>

        {/* Modules */}
        <section id="modules" className="scroll-mt-20 py-20 lg:py-24">
          <div className="container-x">
            <Reveal className="max-w-2xl">
              <p className="eyebrow">{t('mods.eyebrow')}</p>
              <h2 className="h-display mt-3 text-3xl font-semibold sm:text-4xl">{t('mods.title')}</h2>
              <p className="mt-4 text-[16px] leading-7 text-muted">{t('mods.sub')}</p>
            </Reveal>
            <div className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {modules.map((m, i) => (
                <Reveal key={m.k} delay={i * 70}>
                  <div className="card group h-full p-6 transition duration-300 hover:-translate-y-1 hover:shadow-lift">
                    <span className="grid h-11 w-11 place-items-center rounded-xl bg-primary-soft text-primary transition group-hover:bg-primary group-hover:text-primary-fg">
                      <m.icon size={21} />
                    </span>
                    <h3 className="mt-5 text-[17px] font-semibold">{t(`m.${m.k}.t`)}</h3>
                    <p className="mt-2 text-[14.5px] leading-6 text-muted">{t(`m.${m.k}.d`)}</p>
                  </div>
                </Reveal>
              ))}
            </div>
          </div>
        </section>

        {/* How it works */}
        <section id="how" className="scroll-mt-20 border-y border-line bg-surface2 py-20 lg:py-24">
          <div className="container-x">
            <Reveal className="max-w-2xl">
              <p className="eyebrow">{t('how.eyebrow')}</p>
              <h2 className="h-display mt-3 text-3xl font-semibold sm:text-4xl">{t('how.title')}</h2>
            </Reveal>
            <div className="mt-12 grid gap-8 md:grid-cols-3">
              {[1, 2, 3].map((n, i) => (
                <Reveal key={n} delay={i * 100}>
                  <div className="relative">
                    <div className="font-display text-5xl font-semibold text-primary/20">0{n}</div>
                    <h3 className="mt-2 text-lg font-semibold">{t(`how.${n}.t`)}</h3>
                    <p className="mt-2 text-[14.5px] leading-6 text-muted">{t(`how.${n}.d`)}</p>
                  </div>
                </Reveal>
              ))}
            </div>
          </div>
        </section>

        {/* AI */}
        <section id="ai" className="scroll-mt-20 py-20 lg:py-24">
          <div className="container-x grid items-center gap-12 lg:grid-cols-2">
            <Reveal>
              <p className="eyebrow">{t('ai.eyebrow')}</p>
              <h2 className="h-display mt-3 text-3xl font-semibold sm:text-4xl">{t('ai.title')}</h2>
              <p className="mt-4 text-[16px] leading-7 text-muted">{t('ai.sub')}</p>
              <ul className="mt-6 space-y-3">
                {[
                  { i: Bot, k: 'ai.b1' },
                  { i: Mic, k: 'ai.b2' },
                  { i: FileText, k: 'ai.b3' },
                ].map(({ i: Icon, k }) => (
                  <li key={k} className="flex items-center gap-3 text-[15px]">
                    <span className="grid h-8 w-8 place-items-center rounded-lg bg-accent-soft text-accent"><Icon size={16} /></span>
                    {t(k)}
                  </li>
                ))}
              </ul>
            </Reveal>
            <Reveal delay={120}>
              <div className="card mx-auto max-w-md overflow-hidden shadow-lift">
                <div className="flex items-center gap-3 border-b border-line bg-primary px-4 py-3 text-primary-fg">
                  <span className="grid h-8 w-8 place-items-center rounded-lg bg-white/15"><Bot size={17} /></span>
                  <div>
                    <div className="text-sm font-semibold">{t('chat.title')}</div>
                    <div className="text-[11px] opacity-80">{t('chat.status')}</div>
                  </div>
                </div>
                <div className="space-y-3 bg-surface2 p-4">
                  <div className="ml-auto max-w-[80%] rounded-2xl rounded-br-md bg-primary px-3.5 py-2.5 text-sm text-primary-fg">{t('ai.demo.q')}</div>
                  <div className="max-w-[88%] rounded-2xl rounded-bl-md border border-line bg-surface px-3.5 py-2.5 text-sm leading-6">{t('ai.demo.a')}</div>
                </div>
              </div>
            </Reveal>
          </div>
        </section>

        {/* Security */}
        <section id="security" className="scroll-mt-20 border-y border-line bg-surface2 py-20 lg:py-24">
          <div className="container-x">
            <Reveal className="max-w-2xl">
              <p className="eyebrow">{t('sec.eyebrow')}</p>
              <h2 className="h-display mt-3 text-3xl font-semibold sm:text-4xl">{t('sec.title')}</h2>
              <p className="mt-4 text-[16px] leading-7 text-muted">{t('sec.sub')}</p>
            </Reveal>
            <div className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
              {security.map((s, i) => (
                <Reveal key={s.k} delay={i * 70}>
                  <div className="h-full rounded-2xl border border-line bg-surface p-5">
                    <s.icon size={20} className="text-accent" />
                    <h3 className="mt-4 text-[15.5px] font-semibold">{t(`sec.${s.k}.t`)}</h3>
                    <p className="mt-1.5 text-[14px] leading-6 text-muted">{t(`sec.${s.k}.d`)}</p>
                  </div>
                </Reveal>
              ))}
            </div>
          </div>
        </section>

        {/* Languages */}
        <section className="py-16">
          <div className="container-x">
            <Reveal>
              <div className="card flex flex-col items-start justify-between gap-6 p-8 sm:flex-row sm:items-center">
                <div className="flex items-start gap-4">
                  <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-accent-soft text-accent"><Languages size={21} /></span>
                  <div>
                    <h3 className="font-display text-xl font-semibold">{t('lang.title')}</h3>
                    <p className="mt-1 text-[14.5px] text-muted">{t('lang.sub')}</p>
                  </div>
                </div>
                <div className="flex gap-2 text-sm font-medium">
                  <span className="badge border border-line bg-surface2 !px-3 !py-1.5">English</span>
                  <span className="badge border border-line bg-surface2 !px-3 !py-1.5">हिन्दी</span>
                  <span className="badge border border-line bg-surface2 !px-3 !py-1.5">বাংলা</span>
                </div>
              </div>
            </Reveal>
          </div>
        </section>

        {/* CTA */}
        <section className="pb-24">
          <div className="container-x">
            <Reveal>
              <div className="relative overflow-hidden rounded-3xl bg-primary px-8 py-14 text-center text-primary-fg sm:px-14">
                <div className="pointer-events-none absolute inset-0 opacity-[.12]" aria-hidden="true"
                  style={{ backgroundImage: 'repeating-radial-gradient(circle at 80% 120%, transparent 0 22px, currentColor 22px 23px)' }} />
                <ShieldCheck className="mx-auto opacity-80" size={28} />
                <h2 className="relative mx-auto mt-4 max-w-2xl font-display text-3xl font-semibold sm:text-4xl">{t('cta.title')}</h2>
                <p className="relative mx-auto mt-3 max-w-xl opacity-85">{t('cta.sub')}</p>
                <Link href={isAuthed ? '/dashboard' : '/signup'} className="btn btn-lg relative mt-8 bg-primary-fg text-primary hover:brightness-95">
                  {isAuthed ? t('nav.dashboard') : t('hero.cta1')} <ArrowRight size={16} />
                </Link>
              </div>
            </Reveal>
          </div>
        </section>
      </main>
      <SiteFooter />
    </>
  );
}
