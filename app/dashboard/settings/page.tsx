import { redirect } from 'next/navigation';
import { SettingsClient } from '@/components/SettingsClient';
import { createClient } from '@/lib/supabase/server';

export const metadata = { title: 'Settings' };

export default async function SettingsPage() {
  const supabase = createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect('/login');

  const { data: me } = await supabase
    .from('profiles')
    .select('full_name, role, organizations(name, join_code)')
    .eq('id', user.id)
    .maybeSingle();
  const { data: members } = await supabase.from('profiles').select('id, full_name, email, role').order('created_at');
  const org = (me as any)?.organizations ?? {};

  return (
    <SettingsClient
      userId={user.id}
      fullName={me?.full_name ?? ''}
      email={user.email ?? ''}
      role={me?.role ?? 'member'}
      orgName={org.name ?? ''}
      joinCode={org.join_code ?? ''}
      members={members ?? []}
    />
  );
}
