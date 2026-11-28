import type { Metadata } from 'next';
import { redirect } from 'next/navigation';
import { AuthShell } from '@/components/AuthShell';
import { ResetForm } from '@/components/AuthForms';
import { getT } from '@/lib/i18n/server';

export const metadata: Metadata = { title: 'Choose new password' };

export default function ResetPage({ searchParams }: { searchParams: { email?: string } }) {
  const { t } = getT();
  const email = (searchParams.email ?? '').trim().toLowerCase();
  if (!email) redirect('/forgot-password');
  return (
    <AuthShell title={t('auth.reset.title')} subtitle={`${t('auth.reset.sub')} (${email})`}>
      <ResetForm email={email} />
    </AuthShell>
  );
}
