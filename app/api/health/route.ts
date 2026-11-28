import { NextResponse } from 'next/server';
import { createClient, isConfigured } from '@/lib/supabase/server';

export const dynamic = 'force-dynamic';

/** Safe diagnostics: returns only booleans, never keys. Open /api/health after deploying. */
export async function GET() {
  const out = { supabaseEnv: isConfigured(), groqEnv: Boolean(process.env.GROQ_API_KEY), database: false, schema: false, signedIn: false, profile: false };
  if (out.supabaseEnv) {
    try {
      const supabase = createClient();
      const rl = await supabase.rpc('rate_limit_hit', { p_key: 'health', p_max: 1000, p_window_seconds: 60 });
      out.schema = !rl.error;
      out.database = true;
      const { data } = await supabase.auth.getUser();
      out.signedIn = !!data.user;
      if (data.user) {
        const { data: p } = await supabase.from('profiles').select('id').eq('id', data.user.id).maybeSingle();
        out.profile = !!p;
      }
    } catch {}
  }
  if (!out.signedIn) return NextResponse.json({ ok: out.supabaseEnv && out.schema });
  return NextResponse.json(out);
}
