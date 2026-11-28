import { SiteHeader } from './SiteHeader';
import { SiteFooter } from './SiteFooter';
import { getT } from '@/lib/i18n/server';
import { createClient, isConfigured } from '@/lib/supabase/server';
import { LEGAL_UPDATED } from '@/lib/constants';

export async function LegalLayout({ title, children }: { title: string; children: React.ReactNode }) {
  const { t } = getT();
  let isAuthed = false;
  if (isConfigured()) {
    const {
      data: { session },
    } = await createClient().auth.getSession();
    isAuthed = !!session;
  }
  return (
    <>
      <SiteHeader isAuthed={isAuthed} />
      <main className="container-x max-w-3xl py-14">
        <h1 className="h-display text-4xl font-semibold">{title}</h1>
        <p className="mt-3 text-sm text-muted">{t('legal.updated', { date: LEGAL_UPDATED })}</p>
        <p className="mt-3 rounded-xl border border-line bg-surface2 px-4 py-3 text-[13.5px] text-muted">{t('legal.note')}</p>
        <article className="legal mt-6">{children}</article>
      </main>
      <SiteFooter />
    </>
  );
}
