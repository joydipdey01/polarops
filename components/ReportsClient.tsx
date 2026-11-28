'use client';

import { useCallback, useEffect, useMemo, useState } from 'react';
import { AlertCircle, Download, FileText, Loader2, Printer, Sparkles } from 'lucide-react';
import { createClient } from '@/lib/supabase/client';
import { useI18n } from '@/lib/i18n/client';
import { Markdown } from '@/lib/md';
import { PageHeader } from './ui';

type Report = {
  id: string; type: string; title: string; created_at: string; ai_feedback: string | null;
  body: { metrics: { k: string; v: string | number }[]; columns: string[]; rows: string[][] };
};
const TYPES = ['expedition', 'cargo', 'inventory', 'personnel', 'incident'];

function ReportView({ r, aiFailed }: { r: Report; aiFailed?: boolean }) {
  const { t, tv, locale } = useI18n();
  const dateCols = ['f.start', 'f.end', 'f.eta', 'f.expiry', 'f.medical'];

  function csv() {
    const esc = (v: unknown) => `"${String(v ?? '').replace(/"/g, '""')}"`;
    const out = [r.body.columns.map((c) => esc(t(c))).join(','), ...r.body.rows.map((row) => row.map(esc).join(','))].join('\n');
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob(['﻿' + out], { type: 'text/csv;charset=utf-8' }));
    a.download = `${r.type}-report.csv`;
    a.click();
    URL.revokeObjectURL(a.href);
  }

  return (
    <article className="print-area card p-6 sm:p-8">
      <header className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 className="font-display text-2xl font-semibold">{r.title}</h2>
          <p className="mt-1 text-[13px] text-muted">{t('rep.generated', { date: new Date(r.created_at).toLocaleString(locale) })} · PolarOps</p>
        </div>
        <div className="no-print flex gap-2">
          <button className="btn-secondary" onClick={csv}><Download size={15} /> {t('rep.csv')}</button>
          <button className="btn-secondary" onClick={() => window.print()}><Printer size={15} /> {t('rep.print')}</button>
        </div>
      </header>

      <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
        {r.body.metrics.map((m) => (
          <div key={m.k} className="rounded-xl border border-line bg-surface2 p-4">
            <div className="font-display text-2xl font-semibold">{typeof m.v === 'number' ? m.v.toLocaleString(locale) : m.v}</div>
            <div className="mt-0.5 text-xs text-muted">{t(m.k)}</div>
          </div>
        ))}
      </div>

      {r.body.rows.length === 0 ? (
        <p className="mt-6 text-sm text-muted">{t('rep.empty_data')}</p>
      ) : (
        <div className="scroll-thin mt-6 overflow-x-auto rounded-xl border border-line">
          <table className="w-full min-w-[560px] text-left text-sm">
            <thead>
              <tr className="bg-surface2 text-[12px] uppercase tracking-wide text-muted">
                {r.body.columns.map((c) => <th key={c} className="px-3 py-2.5 font-semibold">{t(c)}</th>)}
              </tr>
            </thead>
            <tbody>
              {r.body.rows.map((row, i) => (
                <tr key={i} className="border-t border-line/70">
                  {row.map((cell, j) => {
                    const col = r.body.columns[j];
                    const isEnum = col === 'f.status' || col === 'f.severity' || col === 'f.priority';
                    const val = isEnum ? tv(cell) : dateCols.includes(col) && cell ? new Date(cell + 'T00:00:00').toLocaleDateString(locale) : cell || '—';
                    return <td key={j} className="px-3 py-2.5">{val}</td>;
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {r.ai_feedback && (
        <section className="mt-6 rounded-xl border border-accent/30 bg-accent-soft p-5">
          <h3 className="flex items-center gap-2 font-display text-lg font-semibold"><Sparkles size={17} className="text-accent" /> {t('rep.ai_title')}</h3>
          <Markdown text={r.ai_feedback} className="mt-2 text-[14.5px] leading-6" />
          <p className="mt-3 text-xs text-muted">{t('rep.ai_note')}</p>
        </section>
      )}
      {aiFailed && (
        <p className="mt-6 flex items-start gap-2 text-sm text-warn"><AlertCircle size={16} className="mt-0.5 shrink-0" /> {t('rep.ai_fail')}</p>
      )}
    </article>
  );
}

export function ReportsClient() {
  const { t, locale, tv } = useI18n();
  const supabase = useMemo(() => createClient(), []);
  const [type, setType] = useState('expedition');
  const [exp, setExp] = useState('');
  const [withAi, setWithAi] = useState(false);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState('');
  const [current, setCurrent] = useState<Report | null>(null);
  const [aiFailed, setAiFailed] = useState(false);
  const [exps, setExps] = useState<{ id: string; name: string }[]>([]);
  const [history, setHistory] = useState<Report[]>([]);

  const loadHistory = useCallback(async () => {
    const { data } = await supabase.from('reports').select('id,type,title,created_at,ai_feedback,body').order('created_at', { ascending: false }).limit(20);
    setHistory((data as Report[]) ?? []);
  }, [supabase]);

  useEffect(() => {
    loadHistory();
    supabase.from('expeditions').select('id,name').order('name').then(({ data }) => setExps(data ?? []));
  }, [loadHistory, supabase]);

  async function generate(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setErr('');
    setAiFailed(false);
    try {
      const res = await fetch('/api/reports', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ type, expeditionId: type === 'expedition' || !exp ? null : exp, withAi, locale }),
      });
      if (res.status === 429) setErr(t('err.rate'));
      else if (!res.ok) {
        const j = await res.json().catch(() => ({}));
        setErr(t('err.generic') + (process.env.NODE_ENV !== 'production' && j.detail ? ` (${j.detail})` : ''));
      } else {
        const j = await res.json();
        setCurrent(j.report);
        setAiFailed(!!j.aiError);
        loadHistory();
      }
    } catch {
      setErr(t('err.network'));
    }
    setBusy(false);
  }

  return (
    <div>
      <PageHeader title={t('rep.title')} sub={t('rep.sub')} />

      <form onSubmit={generate} className="card no-print grid gap-5 p-6 md:grid-cols-2">
        <div>
          <label className="label">{t('rep.type')}</label>
          <select className="input" value={type} onChange={(e) => setType(e.target.value)}>
            {TYPES.map((x) => <option key={x} value={x}>{t(`rt.${x}`)}</option>)}
          </select>
        </div>
        <div>
          <label className="label">{t('rep.scope')}</label>
          <select className="input" value={exp} onChange={(e) => setExp(e.target.value)} disabled={type === 'expedition'}>
            <option value="">{t('rep.all')}</option>
            {exps.map((x) => <option key={x.id} value={x.id}>{x.name}</option>)}
          </select>
        </div>
        <label className="flex cursor-pointer items-start gap-3 rounded-xl border border-line bg-surface2 p-4 md:col-span-2">
          <input type="checkbox" className="mt-1 h-4 w-4 accent-[rgb(var(--c-primary))]" checked={withAi} onChange={(e) => setWithAi(e.target.checked)} />
          <span>
            <span className="flex items-center gap-1.5 text-sm font-medium"><Sparkles size={15} className="text-accent" /> {t('rep.ai_check')}</span>
            <span className="mt-1 block text-[13px] leading-5 text-muted">{t('rep.ai_hint')}</span>
          </span>
        </label>
        {err && <p role="alert" className="text-sm text-danger md:col-span-2">{err}</p>}
        <div className="md:col-span-2">
          <button className="btn-primary" disabled={busy}>
            {busy ? <Loader2 size={16} className="animate-spin" /> : <FileText size={16} />} {busy ? t('rep.generating') : t('rep.generate')}
          </button>
        </div>
      </form>

      {current && <div className="mt-6"><ReportView r={current} aiFailed={aiFailed} /></div>}

      <section className="no-print mt-10">
        <h2 className="mb-3 font-display text-lg font-semibold">{t('rep.history')}</h2>
        {history.length === 0 ? (
          <p className="text-sm text-muted">{t('rep.none')}</p>
        ) : (
          <ul className="card divide-y divide-line">
            {history.map((h) => (
              <li key={h.id} className="flex items-center justify-between gap-3 px-5 py-3.5">
                <div className="min-w-0">
                  <p className="truncate text-sm font-medium">{h.title}</p>
                  <p className="text-xs text-muted">{new Date(h.created_at).toLocaleString(locale)}{h.ai_feedback ? ' · AI' : ''}</p>
                </div>
                <button className="btn-secondary !py-1.5" onClick={() => { setCurrent(h); setAiFailed(false); window.scrollTo({ top: 0, behavior: 'smooth' }); }}>{t('rep.open')}</button>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
