import { NextResponse } from 'next/server';
import { sameOrigin } from '@/lib/origin';
import { z } from 'zod';
import { createClient } from '@/lib/supabase/server';
import { rateLimit } from '@/lib/ratelimit';
import { groqChat, groqConfigured } from '@/lib/groq';
import { isLocale, localeMeta, makeT, type Locale } from '@/lib/i18n';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

const schema = z.object({
  type: z.enum(['expedition', 'cargo', 'inventory', 'personnel', 'incident']),
  expeditionId: z.string().uuid().nullable().optional(),
  withAi: z.boolean().optional(),
  locale: z.string().optional(),
});

type Metric = { k: string; v: string | number };
type Body = { metrics: Metric[]; columns: string[]; rows: string[][] };

const s = (v: unknown) => (v === null || v === undefined ? '' : String(v));
const cnt = (arr: any[], f: (x: any) => boolean) => arr.filter(f).length;

export async function POST(req: Request) {
  if (!sameOrigin(req)) return NextResponse.json({ error: 'forbidden' }, { status: 403 });
  const supabase = createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: 'unauthorized' }, { status: 401 });

  const parsed = schema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: 'bad_request' }, { status: 400 });
  const { type, expeditionId, withAi } = parsed.data;
  const locale: Locale = isLocale(parsed.data.locale) ? parsed.data.locale : 'en';
  const t = makeT(locale);

  if ((await rateLimit(supabase, `report:${user.id}`, 60, 3600)) < 0) return NextResponse.json({ error: 'rate' }, { status: 429 });

  let body: Body;
  const scope = (q: any) => (expeditionId ? q.eq('expedition_id', expeditionId) : q);

  if (type === 'expedition') {
    let q = supabase.from('expeditions').select('*').order('start_date', { ascending: true, nullsFirst: false }).limit(200);
    if (expeditionId) q = q.eq('id', expeditionId);
    const { data = [] } = await q;
    const d = data ?? [];
    body = {
      metrics: [{ k: 'rm.total', v: d.length }, { k: 'rm.active', v: cnt(d, (x) => x.status === 'active') }],
      columns: ['f.name', 'f.code', 'f.status', 'f.start', 'f.end', 'f.leader'],
      rows: d.map((x) => [s(x.name), s(x.code), s(x.status), s(x.start_date), s(x.end_date), s(x.leader)]),
    };
  } else if (type === 'cargo') {
    const { data = [] } = await scope(supabase.from('cargo_items').select('*').order('created_at', { ascending: false }).limit(200));
    const d = data ?? [];
    body = {
      metrics: [
        { k: 'rm.items', v: d.length },
        { k: 'rm.weight', v: Math.round(d.reduce((a: number, x: any) => a + Number(x.weight_kg ?? 0), 0) * 100) / 100 },
        { k: 'rm.in_transit', v: cnt(d, (x) => x.status === 'in_transit') },
        { k: 'rm.delivered', v: cnt(d, (x) => x.status === 'delivered') },
        { k: 'rm.delayed', v: cnt(d, (x) => x.status === 'delayed') },
      ],
      columns: ['f.tracking', 'f.desc', 'f.status', 'f.priority', 'f.dest', 'f.eta'],
      rows: d.map((x: any) => [s(x.tracking_no), s(x.description), s(x.status), s(x.priority), s(x.destination), s(x.eta)]),
    };
  } else if (type === 'inventory') {
    const { data = [] } = await scope(supabase.from('inventory_items').select('*').order('name').limit(200));
    const d = data ?? [];
    const soon = Date.now() + 90 * 86400000;
    body = {
      metrics: [
        { k: 'rm.skus', v: d.length },
        { k: 'rm.low', v: cnt(d, (x) => x.reorder_level != null && Number(x.quantity) <= Number(x.reorder_level)) },
        { k: 'rm.expiring', v: cnt(d, (x) => x.expiry_date && new Date(x.expiry_date).getTime() <= soon) },
      ],
      columns: ['f.sku', 'f.name', 'f.qty', 'f.reorder', 'f.store', 'f.expiry'],
      rows: d.map((x: any) => [s(x.sku), s(x.name), `${s(x.quantity)} ${s(x.unit)}`.trim(), s(x.reorder_level), s(x.store), s(x.expiry_date)]),
    };
  } else if (type === 'personnel') {
    const { data = [] } = await scope(supabase.from('personnel').select('*').order('full_name').limit(200));
    const d = data ?? [];
    body = {
      metrics: [
        { k: 'rm.headcount', v: d.length },
        { k: 'rm.deployed', v: cnt(d, (x) => x.status === 'deployed') },
        { k: 'rm.medical_hold', v: cnt(d, (x) => x.status === 'medical_hold') },
      ],
      columns: ['f.name', 'f.role', 'f.status', 'f.medical'],
      rows: d.map((x: any) => [s(x.full_name), s(x.role), s(x.status), s(x.medical_clearance)]),
    };
  } else {
    const { data = [] } = await scope(supabase.from('incidents').select('*').order('occurred_at', { ascending: false }).limit(200));
    const d = data ?? [];
    body = {
      metrics: [
        { k: 'rm.total', v: d.length },
        { k: 'rm.open', v: cnt(d, (x) => x.status === 'open' || x.status === 'responding') },
        { k: 'rm.critical', v: cnt(d, (x) => x.severity === 'critical') },
        { k: 'rm.resolved', v: cnt(d, (x) => x.status === 'resolved' || x.status === 'closed') },
      ],
      columns: ['f.title', 'f.severity', 'f.status', 'f.location', 'f.occurred'],
      rows: d.map((x: any) => [s(x.title), s(x.severity), s(x.status), s(x.location), s(x.occurred_at).slice(0, 16).replace('T', ' ')]),
    };
  }

  let ai: string | null = null;
  let aiError = false;
  if (withAi && body.rows.length > 0) {
    if (!groqConfigured() || (await rateLimit(supabase, `reportai:${user.id}`, 20, 3600)) < 0) {
      aiError = true;
    } else {
      try {
        const lang = localeMeta(locale).groq;
        const data = JSON.stringify({
          report: t(`rt.${type}`),
          metrics: body.metrics.map((m) => ({ metric: t(m.k), value: m.v })),
          columns: body.columns.map((c) => t(c)),
          rows: body.rows.slice(0, 40),
        });
        ai = await groqChat(
          [
            {
              role: 'system',
              content: `You are an expert polar expedition logistics adviser inside the PolarOps platform. Review the report data and give practical guidance. Reply in ${lang}. Use short markdown: a one-sentence overview, then "Key observations" (2-4 bullets), "Risks to watch" (1-3 bullets), "Recommended actions" (3-5 numbered, concrete steps). Only use facts present in the data; never invent numbers or names. If data is thin, say what is missing. Under 250 words. Remind briefly that this is advisory.`,
            },
            { role: 'user', content: data },
          ],
          { maxTokens: 700, temperature: 0.3 },
        );
      } catch {
        aiError = true;
      }
    }
  }

  const title = `${t(`rt.${type}`)} — ${new Date().toISOString().slice(0, 10)}`;
  const { data: saved, error } = await supabase
    .from('reports')
    .insert({ type, title, expedition_id: expeditionId ?? null, body, ai_feedback: ai })
    .select('id, type, title, body, ai_feedback, created_at')
    .single();
  if (error) return NextResponse.json({ error: 'save_failed', detail: process.env.NODE_ENV !== 'production' ? error.message : undefined }, { status: 500 });

  return NextResponse.json({ report: saved, aiError });
}
