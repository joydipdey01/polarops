import { NextResponse } from 'next/server';
import { sameOrigin } from '@/lib/origin';
import { createClient } from '@/lib/supabase/server';
import { clientId, rateLimit } from '@/lib/ratelimit';
import { groqConfigured, groqTranscribe } from '@/lib/groq';
import { isLocale } from '@/lib/i18n';
import { GUEST_CHAT_LIMIT } from '@/lib/constants';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';
export const maxDuration = 30;

const MAX_BYTES = 5 * 1024 * 1024;

export async function POST(req: Request) {
  if (!sameOrigin(req)) return NextResponse.json({ error: 'forbidden' }, { status: 403 });
  if (!groqConfigured()) return NextResponse.json({ error: 'not_configured' }, { status: 503 });
  const supabase = createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  const limit = user
    ? await rateLimit(supabase, `sttu:${user.id}`, 60, 3600)
    : await rateLimit(supabase, `sttg:${clientId()}`, GUEST_CHAT_LIMIT, 86400);
  if (limit < 0) return NextResponse.json({ error: user ? 'rate' : 'guest_limit' }, { status: 429 });

  let form: FormData;
  try {
    form = await req.formData();
  } catch {
    return NextResponse.json({ error: 'bad_request' }, { status: 400 });
  }
  const file = form.get('audio');
  const loc = String(form.get('locale') ?? 'en');
  if (!(file instanceof File) || file.size === 0 || file.size > MAX_BYTES) return NextResponse.json({ error: 'bad_audio' }, { status: 400 });
  if (!/^(audio|video)\//.test(file.type)) return NextResponse.json({ error: 'bad_audio' }, { status: 400 });

  try {
    const text = await groqTranscribe(file, isLocale(loc) ? loc : 'en');
    if (!text) return NextResponse.json({ error: 'empty' }, { status: 422 });
    return NextResponse.json({ text: text.slice(0, 1500) });
  } catch (e) {
    console.error('[transcribe] groq failed:', e instanceof Error ? e.message : e);
    return NextResponse.json({ error: 'upstream' }, { status: 502 });
  }
}
