'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useCallback, useEffect, useRef, useState } from 'react';
import { Bot, Loader2, Mic, RotateCcw, Send, Sparkles, Square, Volume2, VolumeX, X } from 'lucide-react';
import { useI18n } from '@/lib/i18n/client';
import { localeMeta } from '@/lib/i18n';
import { Markdown, plainText } from '@/lib/md';

type Msg = { role: 'user' | 'assistant'; content: string; voice?: boolean };
const STORE = 'pl_chat_v1';

export function ChatWidget({ isAuthed }: { isAuthed: boolean }) {
  const { t, locale } = useI18n();
  const path = usePathname();
  const [open, setOpen] = useState(false);
  const [msgs, setMsgs] = useState<Msg[]>([]);
  const [input, setInput] = useState('');
  const [busy, setBusy] = useState(false);
  const [phase, setPhase] = useState<'idle' | 'recording' | 'transcribing'>('idle');
  const [err, setErr] = useState('');
  const [left, setLeft] = useState<number | null>(null);
  const [blocked, setBlocked] = useState(false);
  const [speak, setSpeak] = useState(false);
  const scroller = useRef<HTMLDivElement>(null);
  const recorder = useRef<MediaRecorder | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const sendRef = useRef<(text: string, viaVoice?: boolean) => Promise<void>>(async () => {});

  // restore session history
  useEffect(() => {
    try {
      const raw = sessionStorage.getItem(STORE);
      if (raw) setMsgs(JSON.parse(raw));
      if (!isAuthed && sessionStorage.getItem(STORE + '_blocked')) setBlocked(true);
    } catch {}
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // once the user is logged in, lift the guest limit completely
  useEffect(() => {
    if (isAuthed) {
      setBlocked(false);
      setLeft(null);
      setErr('');
      try { sessionStorage.removeItem(STORE + '_blocked'); } catch {}
    }
  }, [isAuthed]);
  useEffect(() => {
    try {
      sessionStorage.setItem(STORE, JSON.stringify(msgs.slice(-30)));
    } catch {}
    scroller.current?.scrollTo({ top: scroller.current.scrollHeight, behavior: 'smooth' });
  }, [msgs, busy, phase]);

  const speakText = useCallback(
    (text: string) => {
      if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
      window.speechSynthesis.cancel();
      const u = new SpeechSynthesisUtterance(plainText(text));
      u.lang = localeMeta(locale).speech;
      u.rate = 1;
      window.speechSynthesis.speak(u);
    },
    [locale],
  );

  const send = useCallback(
    async (text: string, viaVoice = false) => {
      const content = text.trim().slice(0, 2000);
      if (!content || busy) return;
      setErr('');
      const next: Msg[] = [...msgs, { role: 'user', content, voice: viaVoice }];
      setMsgs(next);
      setInput('');
      setBusy(true);
      try {
        const res = await fetch('/api/ai/chat', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ messages: next.slice(-10).map(({ role, content }) => ({ role, content })), locale, path }),
        });
        const j = await res.json().catch(() => ({}));
        if (res.status === 429 && j.error === 'guest_limit' && !isAuthed) {
          setBlocked(true);
          try { sessionStorage.setItem(STORE + '_blocked', '1'); } catch {}
          setLeft(0);
        } else if (res.status === 429) setErr(t('err.rate'));
        else if (!res.ok) setErr(t('chat.error'));
        else {
          setMsgs((m) => [...m, { role: 'assistant', content: j.reply }]);
          if (typeof j.remaining === 'number') setLeft(j.remaining);
          if (viaVoice || speak) speakText(j.reply);
        }
      } catch {
        setErr(t('err.network'));
      }
      setBusy(false);
    },
    [busy, msgs, locale, path, speak, speakText, t, isAuthed],
  );

  useEffect(() => {
    sendRef.current = send;
  }, [send]);

  async function startRec() {
    setErr('');
    if (!navigator.mediaDevices?.getUserMedia || typeof MediaRecorder === 'undefined') return setErr(t('chat.mic_unsupported'));
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const mime = ['audio/webm;codecs=opus', 'audio/webm', 'audio/mp4'].find((m) => MediaRecorder.isTypeSupported(m));
      const mr = new MediaRecorder(stream, mime ? { mimeType: mime } : undefined);
      const chunks: Blob[] = [];
      mr.ondataavailable = (e) => e.data.size && chunks.push(e.data);
      mr.onstop = async () => {
        stream.getTracks().forEach((tr) => tr.stop());
        if (timer.current) clearTimeout(timer.current);
        const type = mr.mimeType || 'audio/webm';
        const blob = new Blob(chunks, { type });
        if (blob.size < 1200) return setPhase('idle');
        setPhase('transcribing');
        try {
          const fd = new FormData();
          fd.append('audio', new File([blob], type.includes('mp4') ? 'voice.m4a' : 'voice.webm', { type }));
          fd.append('locale', locale);
          const res = await fetch('/api/ai/transcribe', { method: 'POST', body: fd });
          const j = await res.json().catch(() => ({}));
          setPhase('idle');
          if (res.status === 429 && j.error === 'guest_limit' && !isAuthed) setBlocked(true);
          else if (res.status === 429) setErr(t('err.rate'));
          else if (!res.ok || !j.text) setErr(t('chat.stt_fail'));
          else await sendRef.current(j.text, true);
        } catch {
          setPhase('idle');
          setErr(t('err.network'));
        }
      };
      recorder.current = mr;
      mr.start();
      setPhase('recording');
      timer.current = setTimeout(() => mr.state === 'recording' && mr.stop(), 60000);
    } catch {
      setErr(t('chat.mic_denied'));
    }
  }
  const stopRec = () => recorder.current?.state === 'recording' && recorder.current.stop();

  function reset() {
    window.speechSynthesis?.cancel();
    setMsgs([]);
    setErr('');
    try { sessionStorage.removeItem(STORE); } catch {}
  }

  const isBlocked = blocked && !isAuthed;
  const suggestions = [t('chat.s1'), t('chat.s2'), t('chat.s3')];

  return (
    <div className="no-print">
      {!open && (
        <button
          onClick={() => setOpen(true)}
          aria-label={t('chat.open')}
          className="group fixed bottom-[max(1.25rem,env(safe-area-inset-bottom))] right-4 z-40 sm:right-5 flex items-center gap-3 rounded-full border border-line bg-surface py-2 pl-2 pr-2 shadow-lift transition duration-300 hover:-translate-y-0.5 sm:pr-5"
        >
          <span className="relative grid h-11 w-11 place-items-center rounded-full bg-primary text-primary-fg">
            <Bot size={21} />
            <span className="absolute right-0 top-0 h-3 w-3 rounded-full border-2 border-surface bg-success" />
          </span>
          <span className="hidden text-left sm:block">
            <span className="block text-[13.5px] font-semibold leading-4">{t('chat.open')}</span>
            <span className="block text-[11.5px] text-muted">English · हिन्दी · বাংলা</span>
          </span>
        </button>
      )}

      {open && (
        <section
          role="dialog"
          aria-label={t('chat.title')}
          className="fixed inset-x-3 bottom-[max(0.75rem,env(safe-area-inset-bottom))] z-50 flex h-[min(640px,calc(100dvh-24px))] animate-pop-in flex-col overflow-hidden rounded-3xl border border-line bg-surface shadow-lift sm:inset-x-auto sm:bottom-5 sm:right-5 sm:w-[400px]"
        >
          <header className="flex items-center gap-3 bg-primary px-4 py-3.5 text-primary-fg">
            <span className="grid h-10 w-10 place-items-center rounded-xl bg-white/15"><Bot size={20} /></span>
            <div className="min-w-0 flex-1">
              <h2 className="text-[15px] font-semibold leading-5">{t('chat.title')}</h2>
              <p className="flex items-center gap-1.5 text-[11.5px] opacity-85">
                <span className="h-1.5 w-1.5 rounded-full bg-success" /> {t('chat.status')}
              </p>
            </div>
            <button
              className="grid h-8 w-8 place-items-center rounded-lg hover:bg-white/15"
              onClick={() => { setSpeak((s) => { if (s) window.speechSynthesis?.cancel(); return !s; }); }}
              title={speak ? t('chat.speak_on') : t('chat.speak_off')}
              aria-label={speak ? t('chat.speak_on') : t('chat.speak_off')}
            >
              {speak ? <Volume2 size={17} /> : <VolumeX size={17} />}
            </button>
            <button className="grid h-8 w-8 place-items-center rounded-lg hover:bg-white/15" onClick={reset} title={t('chat.clear')} aria-label={t('chat.clear')}><RotateCcw size={16} /></button>
            <button className="grid h-8 w-8 place-items-center rounded-lg hover:bg-white/15" onClick={() => setOpen(false)} aria-label={t('chat.close')}><X size={18} /></button>
          </header>

          {!isAuthed && (
            <div className="flex items-center gap-3 border-b border-line bg-accent-soft px-4 py-2.5">
              <Sparkles size={16} className="shrink-0 text-accent" />
              <div className="min-w-0 flex-1">
                <p className="text-[12.5px] font-semibold leading-4">{t('chat.guest.title')}</p>
                <p className="truncate text-[11.5px] text-muted">{left !== null && left > 0 ? t('chat.left', { n: left }) : t('chat.guest.sub')}</p>
              </div>
              <Link href="/signup" onClick={() => setOpen(false)} className="btn-primary !px-3 !py-1.5 text-[12.5px]">{t('nav.signup')}</Link>
            </div>
          )}

          <div ref={scroller} className="chat-scroll flex-1 space-y-3 overflow-y-auto bg-surface2 px-4 py-4" aria-live="polite">
            <div className="max-w-[88%] rounded-2xl rounded-bl-md border border-line bg-surface px-3.5 py-2.5 text-[14px] leading-6">{t('chat.welcome')}</div>
            {msgs.length === 0 && (
              <div className="flex flex-wrap gap-2 pt-1">
                {suggestions.map((s) => (
                  <button key={s} onClick={() => send(s)} disabled={isBlocked || busy} className="rounded-full border border-line bg-surface px-3 py-1.5 text-[12.5px] text-ink/80 transition hover:border-accent hover:text-accent disabled:opacity-50">
                    {s}
                  </button>
                ))}
              </div>
            )}
            {msgs.map((m, i) =>
              m.role === 'user' ? (
                <div key={i} className="ml-auto flex max-w-[84%] items-center gap-2 rounded-2xl rounded-br-md bg-primary px-3.5 py-2.5 text-[14px] leading-6 text-primary-fg">
                  {m.voice && <Mic size={13} className="shrink-0 opacity-80" aria-label={t('chat.voice')} />}
                  <span className="whitespace-pre-wrap break-words">{m.content}</span>
                </div>
              ) : (
                <div key={i} className="max-w-[90%] rounded-2xl rounded-bl-md border border-line bg-surface px-3.5 py-2.5 text-[14px] leading-6">
                  <Markdown text={m.content} />
                </div>
              ),
            )}
            {(busy || phase === 'transcribing') && (
              <div className="flex w-fit items-center gap-2 rounded-2xl rounded-bl-md border border-line bg-surface px-3.5 py-2.5 text-[13px] text-muted">
                {phase === 'transcribing' ? t('chat.transcribing') : t('chat.thinking')}
                <span className="flex gap-0.5">
                  {[0, 1, 2].map((d) => <span key={d} className="h-1.5 w-1.5 animate-dots rounded-full bg-accent" style={{ animationDelay: `${d * 160}ms` }} />)}
                </span>
              </div>
            )}
            {isBlocked && (
              <div className="rounded-2xl border border-accent/30 bg-accent-soft p-4 text-center">
                <p className="text-[13.5px] font-medium">{t('chat.limit')}</p>
                <Link href="/signup" onClick={() => setOpen(false)} className="btn-primary mt-3 w-full">{t('nav.signup')}</Link>
                <Link href="/login" onClick={() => setOpen(false)} className="mt-2 block text-[13px] text-accent hover:underline">{t('nav.login')}</Link>
              </div>
            )}
            {err && <p role="alert" className="text-center text-[12.5px] text-danger">{err}</p>}
          </div>

          <form
            className="flex items-end gap-2 border-t border-line bg-surface p-3"
            onSubmit={(e) => { e.preventDefault(); send(input); }}
          >
            {phase === 'recording' ? (
              <div className="flex h-11 flex-1 items-center gap-3 rounded-xl border border-danger/30 bg-danger/10 px-3.5 text-[13.5px] text-danger">
                <span className="relative flex h-2.5 w-2.5"><span className="absolute inline-flex h-full w-full animate-ping2 rounded-full bg-danger" /><span className="relative h-2.5 w-2.5 rounded-full bg-danger" /></span>
                {t('chat.listening')}
              </div>
            ) : (
              <textarea
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={(e) => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); send(input); } }}
                rows={1}
                maxLength={2000}
                disabled={isBlocked}
                placeholder={t('chat.placeholder')}
                aria-label={t('chat.placeholder')}
                className="input max-h-28 min-h-[44px] flex-1 resize-none py-[11px]"
              />
            )}
            {phase === 'recording' ? (
              <button type="button" onClick={stopRec} className="btn h-11 w-11 shrink-0 bg-danger !p-0 text-white" aria-label={t('chat.stop')} title={t('chat.stop')}><Square size={16} fill="currentColor" /></button>
            ) : (
              <>
                <button type="button" onClick={startRec} disabled={isBlocked || busy || phase !== 'idle'} className="btn-secondary h-11 w-11 shrink-0 !p-0" aria-label={t('chat.mic')} title={t('chat.mic')}>
                  {phase === 'transcribing' ? <Loader2 size={17} className="animate-spin" /> : <Mic size={17} />}
                </button>
                <button type="submit" disabled={isBlocked || busy || !input.trim()} className="btn-primary h-11 w-11 shrink-0 !p-0" aria-label={t('chat.send')} title={t('chat.send')}><Send size={17} /></button>
              </>
            )}
          </form>
        </section>
      )}
    </div>
  );
}
