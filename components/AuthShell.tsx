import Link from 'next/link';
import { Mail } from 'lucide-react';
import { Logo } from './Logo';
import { LangSwitcher } from './LangSwitcher';
import { ThemeToggle } from './ThemeToggle';
import { getT } from '@/lib/i18n/server';
import { SUPPORT_MAILTO } from '@/lib/constants';

export function AuthShell({ title, subtitle, children }: { title: string; subtitle?: string; children: React.ReactNode }) {
  const { t } = getT();
  return (
    <div className="topo flex min-h-dvh flex-col">
      <header className="container-x flex h-16 items-center justify-between">
        <Link href="/" aria-label="PolarOps"><Logo /></Link>
        <div className="flex items-center gap-1">
          <LangSwitcher />
          <ThemeToggle />
        </div>
      </header>
      <main className="flex flex-1 items-center justify-center px-5 py-10">
        <div className="w-full max-w-[440px] animate-fade-up">
          <div className="card p-7 sm:p-9">
            <h1 className="font-display text-[1.75rem] font-semibold leading-tight">{title}</h1>
            {subtitle && <p className="mt-2 text-[14.5px] leading-6 text-muted">{subtitle}</p>}
            <div className="mt-6">{children}</div>
          </div>
          <p className="mt-3 text-center text-xs text-muted">
            <a href={SUPPORT_MAILTO} className="inline-flex items-center gap-1 underline underline-offset-2 hover:text-ink">
              <Mail size={12} /> {t('foot.help')}
            </a>
          </p>
        </div>
      </main>
    </div>
  );
}
