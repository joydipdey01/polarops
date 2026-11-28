import Link from 'next/link';
import { getT } from '@/lib/i18n/server';

export default function NotFound() {
  const { t } = getT();
  return (
    <main className="topo grid min-h-dvh place-items-center px-5 text-center">
      <div>
        <p className="font-display text-7xl font-semibold text-primary/25">404</p>
        <h1 className="mt-2 font-display text-3xl font-semibold">{t('nf.title')}</h1>
        <p className="mx-auto mt-3 max-w-sm text-muted">{t('nf.sub')}</p>
        <Link href="/" className="btn-primary mt-7">{t('nf.home')}</Link>
      </div>
    </main>
  );
}
