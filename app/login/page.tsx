import type { Metadata } from 'next';
import { AuthShell } from '@/components/AuthShell';
import { LoginForm } from '@/components/AuthForms';
import { getT } from '@/lib/i18n/server';

export const metadata: Metadata = { title: 'Log in' };

export default function LoginPage({ searchParams }: { searchParams: { next?: string } }) {
  const { t } = getT();
  return (
    <AuthShell title={t('auth.login.title')} subtitle={t('auth.login.sub')}>
      <LoginForm next={searchParams.next} />
    </AuthShell>
  );
}
