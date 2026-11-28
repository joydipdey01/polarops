'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { Menu, X } from 'lucide-react';
import { Logo } from './Logo';
import { ThemeToggle } from './ThemeToggle';
import { LangSwitcher } from './LangSwitcher';
import { useI18n } from '@/lib/i18n/client';

export function SiteHeader({ isAuthed }: { isAuthed: boolean }) {
  const { t } = useI18n();
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const on = () => setScrolled(window.scrollY > 8);
    on();
    window.addEventListener('scroll', on, { passive: true });
    return () => window.removeEventListener('scroll', on);
  }, []);

  const links = [
    { href: '/#modules', label: t('nav.modules') },
    { href: '/#ai', label: t('nav.ai') },
    { href: '/#security', label: t('nav.security') },
  ];

  return (
    <header
      className={`no-print sticky top-0 z-40 transition-all duration-300 ${
        scrolled ? 'border-b border-line bg-bg/85 backdrop-blur-md' : 'border-b border-transparent'
      }`}
    >
      <div className="container-x flex h-16 items-center justify-between">
        <Link href="/" aria-label="PolarOps">
          <Logo />
        </Link>
        <nav className="hidden items-center gap-1 md:flex">
          {links.map((l) => (
            <Link key={l.href} href={l.href} className="btn-ghost !px-3 !py-2">
              {l.label}
            </Link>
          ))}
        </nav>
        <div className="hidden items-center gap-1.5 md:flex">
          <LangSwitcher />
          <ThemeToggle />
          {isAuthed ? (
            <Link href="/dashboard" className="btn-primary ml-1">
              {t('nav.dashboard')}
            </Link>
          ) : (
            <>
              <Link href="/login" className="btn-ghost">
                {t('nav.login')}
              </Link>
              <Link href="/signup" className="btn-primary">
                {t('nav.signup')}
              </Link>
            </>
          )}
        </div>
        <div className="flex items-center gap-1 md:hidden">
          <ThemeToggle />
          <button className="btn-ghost h-9 w-9 !p-0" aria-label={t('nav.menu')} onClick={() => setOpen((o) => !o)}>
            {open ? <X size={20} /> : <Menu size={20} />}
          </button>
        </div>
      </div>
      {open && (
        <div className="container-x animate-fade-in border-t border-line bg-bg pb-5 pt-3 md:hidden">
          <div className="flex flex-col gap-1">
            {links.map((l) => (
              <Link key={l.href} href={l.href} className="btn-ghost justify-start" onClick={() => setOpen(false)}>
                {l.label}
              </Link>
            ))}
          </div>
          <div className="mt-3 flex items-center justify-between gap-2">
            <LangSwitcher align="left" />
            {isAuthed ? (
              <Link href="/dashboard" className="btn-primary">
                {t('nav.dashboard')}
              </Link>
            ) : (
              <div className="flex gap-2">
                <Link href="/login" className="btn-secondary">
                  {t('nav.login')}
                </Link>
                <Link href="/signup" className="btn-primary">
                  {t('nav.signup')}
                </Link>
              </div>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
