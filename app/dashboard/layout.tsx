import { redirect } from 'next/navigation';
import { DashboardShell } from '@/components/DashboardShell';
import { createClient } from '@/lib/supabase/server';

export const dynamic = 'force-dynamic';

export default async function DashboardLayout({ children }: { children: React.ReactNode }) {
  const supabase = createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect('/login');

  const load = () =>
    supabase.from('profiles').select('full_name, organizations(name)').eq('id', user.id).maybeSingle();

  let { data: profile } = await load();
  if (!profile) {
    // self-heal: create the profile/organisation if it is missing, then reload
    await supabase.rpc('ensure_profile');
    ({ data: profile } = await load());
  }

  const org = (profile as any)?.organizations?.name ?? '';
  const name = profile?.full_name || user.email || '';

  return (
    <DashboardShell name={name} org={org}>
      {children}
    </DashboardShell>
  );
}
