'use client';

import { Mail } from 'lucide-react';
import { useI18n } from '@/lib/i18n/client';
import { SUPPORT_MAILTO } from '@/lib/constants';

export default function GlobalError({ reset }: { error: Error; reset: () => void }) {
  const { t } = useI18n();
  return (
    <main className="topo grid min-h-dvh place-items-center px-5 text-center">
      <div>
        <h1 className="font-display text-3xl font-semibold">{t('er.title')}</h1>
        <p className="mx-auto mt-3 max-w-sm text-muted">{t('er.sub')}</p>
        <div className="mt-7 flex justify-center gap-3">
          <button onClick={reset} className="btn-primary">{t('er.retry')}</button>
          <a href={SUPPORT_MAILTO} className="btn-secondary"><Mail size={16} /> {t('c.contact')}</a>
        </div>
      </div>
    </main>
  );
}
