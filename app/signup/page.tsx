import type { Metadata } from 'next';
import { AuthShell } from '@/components/AuthShell';
import { SignupForm } from '@/components/AuthForms';
import { getT } from '@/lib/i18n/server';

export const metadata: Metadata = { title: 'Create account' };

export default function SignupPage() {
  const { t } = getT();
  return (
    <AuthShell title={t('auth.signup.title')} subtitle={t('auth.signup.sub')}>
      <SignupForm />
    </AuthShell>
  );
}
