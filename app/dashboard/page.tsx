import Link from 'next/link';
import { AlertTriangle, ArrowRight, Boxes, CalendarRange, PackageSearch, Siren, Sparkles, Users } from 'lucide-react';
import { createClient } from '@/lib/supabase/server';
import { getT } from '@/lib/i18n/server';
import { hasKey } from '@/lib/i18n';
import { Badge } from '@/components/ui';

export const metadata = { title: 'Overview' };

export default async function Overview() {
  const { t, locale } = getT();
  const tv = (v?: string | null) => (v ? (hasKey(`e.${v}`) ? t(`e.${v}`) : v) : '—');
  const supabase = createClient();
  const {
    data: { session },
  } = await supabase.auth.getSession(); // identity already verified by middleware + layout
  const user = session!.user;

  const [profile, exps, cargo, inv, pers, inc, recent] = await Promise.all([
    supabase.from('profiles').select('full_name').eq('id', user.id).maybeSingle(),
    supabase.from('expeditions').select('id,name,status,start_date,location').in('status', ['planning', 'mobilising', 'active']).order('start_date', { ascending: true, nullsFirst: false }).limit(5),
    supabase.from('cargo_items').select('status'),
    supabase.from('inventory_items').select('name,quantity,reorder_level,unit,store'),
    supabase.from('personnel').select('status'),
    supabase.from('incidents').select('status'),
    supabase.from('incidents').select('id,title,severity,status,location,occurred_at').order('occurred_at', { ascending: false, nullsFirst: false }).limit(5),
  ]);

  const expRows = exps.data ?? [];
  const cargoRows = cargo.data ?? [];
  const invRows = inv.data ?? [];
  const lowStock = invRows.filter((i) => i.reorder_level != null && Number(i.quantity) <= Number(i.reorder_level));
  const deployed = (pers.data ?? []).filter((p) => p.status === 'deployed').length;
  const openInc = (inc.data ?? []).filter((i) => i.status === 'open' || i.status === 'responding').length;
  const activeCount = expRows.filter((e) => e.status === 'active').length;
  const inTransit = cargoRows.filter((c) => c.status === 'in_transit').length;

  const byStatus: Record<string, number> = {};
  cargoRows.forEach((c) => (byStatus[c.status] = (byStatus[c.status] ?? 0) + 1));
  const maxStatus = Math.max(1, ...Object.values(byStatus));
  const empty = !expRows.length && !cargoRows.length && !invRows.length && !(pers.data ?? []).length;

  const kpis = [
    { label: 'kpi.active', value: activeCount, icon: CalendarRange, href: '/dashboard/expeditions', tone: 'text-primary bg-primary-soft' },
    { label: 'kpi.transit', value: inTransit, icon: PackageSearch, href: '/dashboard/cargo', tone: 'text-accent bg-accent-soft' },
    { label: 'kpi.low', value: lowStock.length, icon: Boxes, href: '/dashboard/inventory', tone: 'text-warn bg-warn/15' },
    { label: 'kpi.incidents', value: openInc, icon: Siren, href: '/dashboard/emergency', tone: 'text-danger bg-danger/10' },
    { label: 'kpi.deployed', value: deployed, icon: Users, href: '/dashboard/personnel', tone: 'text-primary bg-primary-soft' },
  ];

  const name = (profile.data?.full_name || user.email || '').split(' ')[0];
  const dateFmt = (d?: string | null) => (d ? new Date(d.length <= 10 ? d + 'T00:00:00' : d).toLocaleDateString(locale, { day: 'numeric', month: 'short', year: 'numeric' }) : '—');

  return (
    <div className="space-y-8">
      <div>
        <h1 className="font-display text-[1.9rem] font-semibold leading-tight">{t('d.welcome', { name })}</h1>
        <p className="mt-1 text-[14.5px] text-muted">{t('d.welcome.sub')}</p>
      </div>

      {empty && (
        <section className="card p-6">
          <h2 className="font-display text-lg font-semibold">{t('start.title')}</h2>
          <p className="mt-1 text-sm text-muted">{t('start.sub')}</p>
          <ol className="mt-4 grid gap-3 sm:grid-cols-2">
            {[
              { k: 'start.1', href: '/dashboard/expeditions' },
              { k: 'start.2', href: '/dashboard/cargo' },
              { k: 'start.3', href: '/dashboard/personnel' },
              { k: 'start.4', href: '/dashboard/reports' },
            ].map((s, i) => (
              <li key={s.k}>
                <Link href={s.href} className="flex items-center gap-3 rounded-xl border border-line bg-surface2 px-4 py-3 text-sm transition hover:border-primary/40 hover:bg-primary-soft">
                  <span className="grid h-7 w-7 place-items-center rounded-full bg-primary text-xs font-semibold text-primary-fg">{i + 1}</span>
                  {t(s.k)}
                  <ArrowRight size={14} className="ml-auto text-muted" />
                </Link>
              </li>
            ))}
          </ol>
          <p className="mt-4 flex items-center gap-2 text-[13px] text-muted"><Sparkles size={14} className="text-accent" /> {t('start.ai')}</p>
        </section>
      )}

      <section className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-5">
        {kpis.map((k) => (
          <Link key={k.label} href={k.href} className="card p-4 transition hover:-translate-y-0.5 hover:shadow-lift sm:p-5 last:odd:col-span-2 lg:last:odd:col-span-1">
            <span className={`grid h-9 w-9 place-items-center rounded-lg ${k.tone}`}><k.icon size={17} /></span>
            <div className="mt-4 font-display text-3xl font-semibold">{k.value}</div>
            <div className="mt-0.5 text-[13px] text-muted">{t(k.label)}</div>
          </Link>
        ))}
      </section>

      <div className="grid gap-6 lg:grid-cols-2">
        <section className="card p-6">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="font-display text-lg font-semibold">{t('w.upcoming')}</h2>
            <Link href="/dashboard/expeditions" className="text-[13px] text-accent hover:underline">{t('w.viewall')}</Link>
          </div>
          {expRows.length === 0 ? (
            <p className="text-sm text-muted">{t('w.empty')}</p>
          ) : (
            <ul className="divide-y divide-line">
              {expRows.map((e) => (
                <li key={e.id} className="flex items-center justify-between gap-3 py-3">
                  <div className="min-w-0">
                    <p className="truncate text-sm font-medium">{e.name}</p>
                    <p className="truncate text-xs text-muted">{[e.location, dateFmt(e.start_date)].filter(Boolean).join(' · ')}</p>
                  </div>
                  <Badge value={e.status} />
                </li>
              ))}
            </ul>
          )}
        </section>

        <section className="card p-6">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="font-display text-lg font-semibold">{t('w.incidents')}</h2>
            <Link href="/dashboard/emergency" className="text-[13px] text-accent hover:underline">{t('w.viewall')}</Link>
          </div>
          {(recent.data ?? []).length === 0 ? (
            <p className="text-sm text-muted">{t('w.empty')}</p>
          ) : (
            <ul className="divide-y divide-line">
              {(recent.data ?? []).map((i) => (
                <li key={i.id} className="flex items-center justify-between gap-3 py-3">
                  <div className="min-w-0">
                    <p className="truncate text-sm font-medium">{i.title}</p>
                    <p className="truncate text-xs text-muted">{[i.location, dateFmt(i.occurred_at)].filter(Boolean).join(' · ')}</p>
                  </div>
                  <div className="flex shrink-0 gap-1.5"><Badge value={i.severity} /><Badge value={i.status} /></div>
                </li>
              ))}
            </ul>
          )}
        </section>

        <section className="card p-6">
          <h2 className="mb-4 font-display text-lg font-semibold">{t('w.cargo')}</h2>
          {Object.keys(byStatus).length === 0 ? (
            <p className="text-sm text-muted">{t('w.empty')}</p>
          ) : (
            <ul className="space-y-3">
              {Object.entries(byStatus).sort((a, b) => b[1] - a[1]).map(([s, n]) => (
                <li key={s} className="grid grid-cols-[110px_1fr_28px] items-center gap-3 text-sm">
                  <span className="truncate text-muted">{tv(s)}</span>
                  <span className="h-2.5 overflow-hidden rounded-full bg-line/70">
                    <span
                      className={`block h-full rounded-full ${s === 'delayed' || s === 'lost' ? 'bg-warn' : s === 'delivered' ? 'bg-success' : 'bg-primary'}`}
                      style={{ width: `${(n / maxStatus) * 100}%` }}
                    />
                  </span>
                  <span className="text-right font-medium">{n}</span>
                </li>
              ))}
            </ul>
          )}
        </section>

        <section className="card p-6">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="flex items-center gap-2 font-display text-lg font-semibold">
              {lowStock.length > 0 && <AlertTriangle size={17} className="text-warn" />} {t('w.lowstock')}
            </h2>
            <Link href="/dashboard/inventory" className="text-[13px] text-accent hover:underline">{t('w.viewall')}</Link>
          </div>
          {lowStock.length === 0 ? (
            <p className="text-sm text-muted">{t('w.empty')}</p>
          ) : (
            <ul className="divide-y divide-line">
              {lowStock.slice(0, 6).map((i, idx) => (
                <li key={idx} className="flex items-center justify-between gap-3 py-3 text-sm">
                  <span className="truncate font-medium">{i.name}</span>
                  <span className="shrink-0 text-muted">{Number(i.quantity).toLocaleString(locale)} {i.unit ?? ''} / {Number(i.reorder_level).toLocaleString(locale)}</span>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </div>
  );
}
