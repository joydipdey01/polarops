import Link from 'next/link';
import { Mail } from 'lucide-react';
import { Logo } from './Logo';
import { getT } from '@/lib/i18n/server';
import { SUPPORT_EMAIL, SUPPORT_MAILTO } from '@/lib/constants';

export function SiteFooter() {
  const { t } = getT();
  const year = new Date().getFullYear();
  return (
    <footer className="no-print border-t border-line bg-surface2">
      <div className="container-x grid gap-10 py-14 md:grid-cols-[1.4fr_1fr_1fr_1.2fr]">
        <div>
          <Logo />
          <p className="mt-4 max-w-xs text-sm leading-6 text-muted">{t('foot.desc')}</p>
        </div>
        <div>
          <h3 className="mb-3 text-sm font-semibold">{t('foot.product')}</h3>
          <ul className="space-y-2 text-sm text-muted">
            <li><Link className="hover:text-ink" href="/#modules">{t('nav.modules')}</Link></li>
            <li><Link className="hover:text-ink" href="/#ai">{t('nav.ai')}</Link></li>
            <li><Link className="hover:text-ink" href="/#security">{t('nav.security')}</Link></li>
            <li><Link className="hover:text-ink" href="/signup">{t('nav.signup')}</Link></li>
          </ul>
        </div>
        <div>
          <h3 className="mb-3 text-sm font-semibold">{t('foot.legal')}</h3>
          <ul className="space-y-2 text-sm text-muted">
            <li><Link className="hover:text-ink" href="/privacy">{t('foot.privacy')}</Link></li>
            <li><Link className="hover:text-ink" href="/cookies">{t('foot.cookies')}</Link></li>
            <li><Link className="hover:text-ink" href="/terms">{t('foot.terms')}</Link></li>
          </ul>
        </div>
        <div>
          <h3 className="mb-3 text-sm font-semibold">{t('foot.support')}</h3>
          <a href={SUPPORT_MAILTO} className="btn-secondary !justify-start">
            <Mail size={16} className="text-accent" />
            {t('foot.help')}
          </a>
          <p className="mt-2 text-xs text-muted">{SUPPORT_EMAIL}</p>
        </div>
      </div>
      <div className="border-t border-line">
        <div className="container-x py-5 text-xs text-muted">{t('foot.rights', { year })}</div>
      </div>
    </footer>
  );
}
