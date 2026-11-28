'use client';

import { useCallback, useEffect, useMemo, useState } from 'react';
import { AlertTriangle, Download, Loader2, Pencil, Plus, Search, Trash2 } from 'lucide-react';
import { createClient } from '@/lib/supabase/client';
import { RESOURCES, type Field, type Row } from '@/lib/resources';
import { useI18n } from '@/lib/i18n/client';
import { Badge, Modal, PageHeader } from './ui';

const toLocalInput = (iso?: string | null) => {
  if (!iso) return '';
  const d = new Date(iso);
  if (isNaN(d.getTime())) return '';
  const p = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}T${p(d.getHours())}:${p(d.getMinutes())}`;
};

export function ResourcePage({ resource }: { resource: string }) {
  const cfg = RESOURCES[resource];
  const { t, tv, locale } = useI18n();
  const supabase = useMemo(() => createClient(), []);

  const [rows, setRows] = useState<Row[]>([]);
  const [refs, setRefs] = useState<Record<string, Record<string, string>>>({});
  const [loading, setLoading] = useState(true);
  const [q, setQ] = useState('');
  const [editing, setEditing] = useState<Row | 'new' | null>(null);
  const [deleting, setDeleting] = useState<Row | null>(null);
  const [saving, setSaving] = useState(false);
  const [err, setErr] = useState('');
  const [toast, setToast] = useState('');
  const [limit, setLimit] = useState(30);

  const refFields = cfg.fields.filter((f) => f.type === 'ref');

  const detail = (m: string) => (process.env.NODE_ENV !== 'production' ? ` (${m})` : '');

  const load = useCallback(async () => {
    setLoading(true);
    const main = supabase
      .from(cfg.table)
      .select('*')
      .order(cfg.order, { ascending: cfg.asc ?? false, nullsFirst: false })
      .limit(1000);
    const tables = Array.from(new Set(refFields.map((f) => f.ref!.table)));
    const refReqs = tables.map((tb) => {
      const f = refFields.find((x) => x.ref!.table === tb)!;
      return supabase.from(tb).select(`id, ${f.ref!.label}`).limit(1000).then((r) => ({ tb, label: f.ref!.label, data: r.data }));
    });
    const [mainRes, refRes] = await Promise.all([main, Promise.all(refReqs)]);
    const { data, error } = mainRes;
    if (!error) setRows((data as Row[]) ?? []);
    else setErr(t('err.generic') + detail(error.message));
    const out: Record<string, Record<string, string>> = {};
    refRes.forEach((r) => {
      out[r.tb] = Object.fromEntries(((r.data as any[]) ?? []).map((x) => [x.id, x[r.label]]));
    });
    setRefs(out);
    setLoading(false);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [supabase, cfg.table]);

  useEffect(() => {
    load();
  }, [load]);

  useEffect(() => {
    if (!toast) return;
    const id = setTimeout(() => setToast(''), 2500);
    return () => clearTimeout(id);
  }, [toast]);

  const refLabel = (f: Field, id: string | null) => (id ? refs[f.ref!.table]?.[id] ?? '—' : '—');

  const filtered = useMemo(() => {
    const s = q.trim().toLowerCase();
    if (!s) return rows;
    return rows.filter((r) => cfg.search.some((k) => String(r[k] ?? '').toLowerCase().includes(s)));
  }, [rows, q, cfg.search]);

  const cols = cfg.fields.filter((f) => f.table !== false);

  const fmt = (f: Field, r: Row) => {
    const v = r[f.name];
    if (v === null || v === undefined || v === '') return <span className="text-muted">—</span>;
    if (f.type === 'ref') return refLabel(f, v);
    if (f.type === 'select') return f.badge ? <Badge value={v} /> : tv(v);
    if (f.type === 'date') return new Date(v + 'T00:00:00').toLocaleDateString(locale);
    if (f.type === 'datetime') return new Date(v).toLocaleString(locale, { dateStyle: 'medium', timeStyle: 'short' });
    if (f.type === 'number') return Number(v).toLocaleString(locale);
    return String(v);
  };

  async function save(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setErr('');
    const fd = new FormData(e.currentTarget);
    const payload: Row = {};
    for (const f of cfg.fields) {
      const raw = String(fd.get(f.name) ?? '').trim();
      if (raw === '') payload[f.name] = null;
      else if (f.type === 'number') payload[f.name] = Number(raw);
      else if (f.type === 'datetime') payload[f.name] = new Date(raw).toISOString();
      else payload[f.name] = raw;
    }
    setSaving(true);
    const res =
      editing === 'new'
        ? await supabase.from(cfg.table).insert(payload)
        : await supabase.from(cfg.table).update(payload).eq('id', (editing as Row).id);
    setSaving(false);
    if (res.error) return setErr(t('err.generic') + detail(res.error.message));
    setEditing(null);
    setToast(t('r.saved'));
    load();
  }

  async function remove() {
    if (!deleting) return;
    setSaving(true);
    const { error } = await supabase.from(cfg.table).delete().eq('id', deleting.id);
    setSaving(false);
    setDeleting(null);
    if (error) return setErr(t('err.generic') + detail(error.message));
    setToast(t('r.deleted'));
    load();
  }

  function exportCsv() {
    const esc = (v: unknown) => `"${String(v ?? '').replace(/"/g, '""')}"`;
    const head = cfg.fields.map((f) => esc(t(f.label))).join(',');
    const body = filtered
      .map((r) => cfg.fields.map((f) => esc(f.type === 'ref' ? refLabel(f, r[f.name]) : r[f.name])).join(','))
      .join('\n');
    const blob = new Blob(['\ufeff' + head + '\n' + body], { type: 'text/csv;charset=utf-8' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = `${cfg.key}-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(a.href);
  }

  const renderInput = (f: Field, row: Row | null) => {
    const v = row?.[f.name];
    const common = { name: f.name, required: f.required, className: 'input' } as const;
    switch (f.type) {
      case 'textarea':
        return <textarea {...common} rows={3} maxLength={2000} defaultValue={v ?? ''} />;
      case 'select':
        return (
          <select {...common} defaultValue={v ?? f.def ?? ''}>
            {f.options!.map((o) => (
              <option key={o} value={o}>{tv(o)}</option>
            ))}
          </select>
        );
      case 'ref':
        return (
          <select {...common} defaultValue={v ?? ''}>
            <option value="">{t('r.select')}</option>
            {Object.entries(refs[f.ref!.table] ?? {}).map(([id, label]) => (
              <option key={id} value={id}>{label}</option>
            ))}
          </select>
        );
      case 'number':
        return <input {...common} type="number" step={f.step ?? '1'} min="0" defaultValue={v ?? f.def ?? ''} />;
      case 'date':
        return <input {...common} type="date" defaultValue={v ?? ''} />;
      case 'datetime':
        return <input {...common} type="datetime-local" defaultValue={toLocalInput(v) || (editing === 'new' && f.name === 'occurred_at' ? toLocalInput(new Date().toISOString()) : '')} />;
      default:
        return <input {...common} type="text" maxLength={300} defaultValue={v ?? ''} />;
    }
  };

  return (
    <div>
      <PageHeader
        title={t(cfg.title)}
        sub={t(cfg.sub)}
        action={
          <button className="btn-primary" onClick={() => { setErr(''); setEditing('new'); }}>
            <Plus size={16} /> {t(cfg.add)}
          </button>
        }
      />

      {cfg.banner && (
        <div className="mb-5 flex gap-3 rounded-2xl border border-danger/25 bg-danger/10 p-4 text-[13.5px] leading-6 text-ink/85">
          <AlertTriangle size={18} className="mt-0.5 shrink-0 text-danger" />
          {t(cfg.banner)}
        </div>
      )}

      <div className="mb-4 flex flex-wrap items-center gap-x-3 gap-y-2">
        <div className="relative min-w-[220px] flex-1 sm:max-w-sm">
          <Search size={16} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-muted" />
          <input className="input pl-9" placeholder={t('r.search')} value={q} onChange={(e) => { setQ(e.target.value); setLimit(30); }} aria-label={t('r.search')} />
        </div>
        <span className="text-[13px] text-muted">{t('r.count', { n: filtered.length })}</span>
        <button className="btn-secondary sm:ml-auto" onClick={exportCsv} disabled={!filtered.length}>
          <Download size={15} /> {t('r.export')}
        </button>
      </div>

      {err && !editing && <p role="alert" className="mb-3 text-sm text-danger">{err}</p>}

      <div className="card overflow-hidden">
        {loading ? (
          <div className="grid place-items-center gap-2 py-20 text-muted">
            <Loader2 className="animate-spin" />
            <span className="text-sm">{t('r.loading')}</span>
          </div>
        ) : filtered.length === 0 ? (
          <div className="px-6 py-16 text-center">
            <p className="font-display text-lg font-semibold">{rows.length ? t('r.nomatch') : t('r.none')}</p>
            {!rows.length && <p className="mt-1 text-sm text-muted">{t('r.none.sub')}</p>}
            {!rows.length && (
              <button className="btn-primary mt-5" onClick={() => setEditing('new')}>
                <Plus size={16} /> {t(cfg.add)}
              </button>
            )}
          </div>
        ) : (
          <>
            {/* phones: card list */}
            <ul className="divide-y divide-line md:hidden">
              {filtered.slice(0, limit).map((r) => {
                const flag = cfg.flag?.(r);
                const [first, ...rest] = cols;
                return (
                  <li key={r.id} className="p-4">
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0 font-medium break-words">
                        {fmt(first, r)}
                        {flag && <span className="ml-2 inline-block"><Badge tone={flag.tone} label={t(flag.key)} /></span>}
                      </div>
                      <div className="flex shrink-0">
                        <button className="btn-ghost h-10 w-10 !p-0" aria-label={t('r.edit')} onClick={() => { setErr(''); setEditing(r); }}><Pencil size={16} /></button>
                        <button className="btn-ghost h-10 w-10 !p-0 hover:!text-danger" aria-label={t('r.delete')} onClick={() => setDeleting(r)}><Trash2 size={16} /></button>
                      </div>
                    </div>
                    <dl className="mt-2 grid grid-cols-2 gap-x-4 gap-y-2 text-[13px]">
                      {rest.map((f) => (
                        <div key={f.name} className="min-w-0">
                          <dt className="text-[11px] uppercase tracking-wide text-muted">{t(f.label)}</dt>
                          <dd className="break-words">{fmt(f, r)}</dd>
                        </div>
                      ))}
                    </dl>
                  </li>
                );
              })}
            </ul>
            {/* tablets & desktops: table */}
            <div className="scroll-thin hidden overflow-x-auto md:block">
              <table className="w-full text-left text-sm">
                <thead>
                  <tr className="border-b border-line bg-surface2 text-[12px] uppercase tracking-wide text-muted">
                    {cols.map((f) => (
                      <th key={f.name} className="px-4 py-3 font-semibold">{t(f.label)}</th>
                    ))}
                    <th className="px-4 py-3 text-right font-semibold">{t('r.actions')}</th>
                  </tr>
                </thead>
                <tbody>
                  {filtered.slice(0, limit).map((r) => {
                    const flag = cfg.flag?.(r);
                    return (
                      <tr key={r.id} className="border-b border-line/70 last:border-0 hover:bg-primary-soft/40">
                        {cols.map((f, i) => (
                          <td key={f.name} className={`px-4 py-3 align-top ${i === 0 ? 'font-medium' : 'text-ink/80'}`}>
                            {fmt(f, r)}
                            {i === 0 && flag && <span className="ml-2"><Badge tone={flag.tone} label={t(flag.key)} /></span>}
                          </td>
                        ))}
                        <td className="whitespace-nowrap px-4 py-3 text-right">
                          <button className="btn-ghost h-8 w-8 !p-0" aria-label={t('r.edit')} title={t('r.edit')} onClick={() => { setErr(''); setEditing(r); }}><Pencil size={15} /></button>
                          <button className="btn-ghost h-8 w-8 !p-0 hover:!text-danger" aria-label={t('r.delete')} title={t('r.delete')} onClick={() => setDeleting(r)}><Trash2 size={15} /></button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
            {filtered.length > limit && (
              <div className="border-t border-line p-3 text-center">
                <button className="btn-secondary" onClick={() => setLimit((l) => l + 30)}>{t('r.more', { n: filtered.length - limit })}</button>
              </div>
            )}
          </>
        )}
      </div>

      {editing && (
        <Modal wide title={editing === 'new' ? t(cfg.add) : t('r.edit')} onClose={() => setEditing(null)}>
          <form onSubmit={save} className="grid gap-4 sm:grid-cols-2">
            {cfg.fields.map((f) => (
              <div key={f.name} className={f.full ? 'sm:col-span-2' : ''}>
                <label className="label">{t(f.label)}{f.required && <span className="text-danger"> *</span>}</label>
                {renderInput(f, editing === 'new' ? null : editing)}
              </div>
            ))}
            {err && <p role="alert" className="text-sm text-danger sm:col-span-2">{err}</p>}
            <div className="flex justify-end gap-2 sm:col-span-2">
              <button type="button" className="btn-secondary" onClick={() => setEditing(null)}>{t('r.cancel')}</button>
              <button type="submit" disabled={saving} className="btn-primary">
                {saving && <Loader2 size={15} className="animate-spin" />} {t('r.save')}
              </button>
            </div>
          </form>
        </Modal>
      )}

      {deleting && (
        <Modal title={t('r.confirm')} onClose={() => setDeleting(null)}>
          <p className="text-sm text-muted">{t('r.confirm.sub')}</p>
          <div className="mt-6 flex justify-end gap-2">
            <button className="btn-secondary" onClick={() => setDeleting(null)}>{t('r.cancel')}</button>
            <button className="btn-danger" disabled={saving} onClick={remove}>
              {saving && <Loader2 size={15} className="animate-spin" />} {t('r.delete')}
            </button>
          </div>
        </Modal>
      )}

      {toast && (
        <div role="status" className="fixed bottom-6 left-1/2 z-50 -translate-x-1/2 animate-pop-in rounded-xl bg-ink px-4 py-2.5 text-sm text-bg shadow-lift">
          {toast}
        </div>
      )}
    </div>
  );
}
