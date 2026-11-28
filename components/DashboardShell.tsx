'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useState } from 'react';
import {
  CalendarRange, FileText, LayoutDashboard, LifeBuoy, LogOut, Menu, PackageSearch, Boxes, Route, Settings, Siren, Users, X,
} from 'lucide-react';
import { Logo } from './Logo';
import { ThemeToggle } from './ThemeToggle';
import { LangSwitcher } from './LangSwitcher';
import { useI18n } from '@/lib/i18n/client';
import { signOutAction } from '@/app/auth/actions';
import { SUPPORT_MAILTO } from '@/lib/constants';

const NAV = [
  { href: '/dashboard', key: 'd.overview', icon: LayoutDashboard, exact: true },
  { href: '/dashboard/expeditions', key: 'd.expeditions', icon: CalendarRange },
  { href: '/dashboard/cargo', key: 'd.cargo', icon: PackageSearch },
  { href: '/dashboard/inventory', key: 'd.inventory', icon: Boxes },
  { href: '/dashboard/personnel', key: 'd.personnel', icon: Users },
  { href: '/dashboard/movements', key: 'd.movements', icon: Route },
  { href: '/dashboard/emergency', key: 'd.emergency', icon: Siren },
  { href: '/dashboard/reports', key: 'd.reports', icon: FileText },
  { href: '/dashboard/settings', key: 'd.settings', icon: Settings },
];

export function DashboardShell({ name, org, children }: { name: string; org: string; children: React.ReactNode }) {
  const { t } = useI18n();
  const path = usePathname();
  const [open, setOpen] = useState(false);

  const nav = (
    <nav className="flex flex-1 flex-col gap-0.5 overflow-y-auto px-3 py-4">
      {NAV.map((n) => {
        const active = n.exact ? path === n.href : path.startsWith(n.href);
        return (
          <Link
            key={n.href}
            href={n.href}
            onClick={() => setOpen(false)}
            aria-current={active ? 'page' : undefined}
            className={`flex items-center gap-3 rounded-xl px-3 py-2.5 text-[14px] font-medium transition ${
              active ? 'bg-primary text-primary-fg shadow-soft' : 'text-muted hover:bg-primary-soft hover:text-ink'
            }`}
          >
            <n.icon size={17} /> {t(n.key)}
          </Link>
        );
      })}
    </nav>
  );

  const footer = (
    <div className="border-t border-line p-3">
      <a href={SUPPORT_MAILTO} className="flex items-center gap-3 rounded-xl px-3 py-2.5 text-[14px] text-muted hover:bg-primary-soft hover:text-ink">
        <LifeBuoy size={17} /> {t('d.support')}
      </a>
      <form action={signOutAction}>
        <button className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-[14px] text-muted hover:bg-danger/10 hover:text-danger">
          <LogOut size={17} /> {t('nav.logout')}
        </button>
      </form>
    </div>
  );

  return (
    <div className="min-h-dvh lg:grid lg:grid-cols-[250px_1fr]">
      <aside className="no-print sticky top-0 hidden h-dvh flex-col border-r border-line bg-surface lg:flex">
        <div className="flex h-16 items-center px-5"><Link href="/"><Logo /></Link></div>
        {nav}
        {footer}
      </aside>

      {open && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div className="absolute inset-0 animate-fade-in bg-ink/40" onClick={() => setOpen(false)} />
          <aside className="absolute inset-y-0 left-0 flex w-72 animate-fade-in flex-col bg-surface shadow-lift">
            <div className="flex h-16 items-center justify-between px-5">
              <Logo />
              <button className="btn-ghost h-9 w-9 !p-0" onClick={() => setOpen(false)} aria-label="Close"><X size={20} /></button>
            </div>
            {nav}
            {footer}
          </aside>
        </div>
      )}

      <div className="min-w-0">
        <header className="no-print sticky top-0 z-30 flex h-16 items-center justify-between gap-3 border-b border-line bg-bg/85 px-4 backdrop-blur-md sm:px-8">
          <button className="btn-ghost h-9 w-9 !p-0 lg:hidden" onClick={() => setOpen(true)} aria-label={t('nav.menu')}><Menu size={20} /></button>
          <div className="hidden min-w-0 lg:block">
            <p className="truncate text-sm font-medium">{org}</p>
          </div>
          <div className="flex items-center gap-1.5">
            <LangSwitcher />
            <ThemeToggle />
            <span className="ml-2 grid h-9 w-9 place-items-center rounded-full bg-primary text-sm font-semibold text-primary-fg" title={name}>
              {(name.trim()[0] || '?').toUpperCase()}
            </span>
          </div>
        </header>
        <main className="mx-auto w-full max-w-6xl px-4 py-8 sm:px-8">{children}</main>
      </div>
    </div>
  );
}
