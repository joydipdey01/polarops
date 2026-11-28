'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { Cookie } from 'lucide-react';
import { useI18n } from '@/lib/i18n/client';

export function CookieBanner() {
  const { t } = useI18n();
  const [show, setShow] = useState(false);
  useEffect(() => {
    try {
      if (!localStorage.getItem('pl_cookie_ok')) setShow(true);
    } catch {
      setShow(true);
    }
  }, []);
  if (!show) return null;
  return (
    <div
      role="dialog"
      aria-label="Cookies"
      className="card no-print fixed inset-x-3 bottom-[5.5rem] z-40 flex animate-pop-in flex-col gap-3 p-4 sm:inset-x-auto sm:bottom-5 sm:left-6 sm:max-w-sm"
    >
      <div className="flex gap-3">
        <Cookie size={18} className="mt-0.5 shrink-0 text-accent" />
        <p className="text-[13px] leading-5 text-muted">{t('ck.text')}</p>
      </div>
      <div className="flex items-center justify-between">
        <Link href="/cookies" className="text-[13px] text-accent underline underline-offset-2">
          {t('ck.more')}
        </Link>
        <button
          className="btn-primary !px-4 !py-1.5"
          onClick={() => {
            try {
              localStorage.setItem('pl_cookie_ok', '1');
            } catch {}
            setShow(false);
          }}
        >
          {t('ck.ok')}
        </button>
      </div>
    </div>
  );
}
