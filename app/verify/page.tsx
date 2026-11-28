import type { Metadata } from 'next';
import { redirect } from 'next/navigation';
import { AuthShell } from '@/components/AuthShell';
import { VerifyForm } from '@/components/AuthForms';
import { getT } from '@/lib/i18n/server';

export const metadata: Metadata = { title: 'Verify email' };

export default function VerifyPage({ searchParams }: { searchParams: { email?: string } }) {
  const { t } = getT();
  const email = (searchParams.email ?? '').trim().toLowerCase();
  if (!email) redirect('/signup');
  return (
    <AuthShell title={t('auth.verify.title')} subtitle={`${t('auth.verify.sub')} ${email}`}>
      <VerifyForm email={email} />
    </AuthShell>
  );
}
