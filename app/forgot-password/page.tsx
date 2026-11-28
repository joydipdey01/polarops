import type { Metadata } from 'next';
import { AuthShell } from '@/components/AuthShell';
import { ForgotForm } from '@/components/AuthForms';
import { getT } from '@/lib/i18n/server';

export const metadata: Metadata = { title: 'Reset password' };

export default function ForgotPage() {
  const { t } = getT();
  return (
    <AuthShell title={t('auth.forgot.title')} subtitle={t('auth.forgot.sub')}>
      <ForgotForm />
    </AuthShell>
  );
}
