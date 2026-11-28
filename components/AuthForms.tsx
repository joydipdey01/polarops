'use client';

import Link from 'next/link';
import { useState } from 'react';
import { useFormState, useFormStatus } from 'react-dom';
import { AlertCircle, CheckCircle2, Eye, EyeOff, Loader2 } from 'lucide-react';
import { useI18n } from '@/lib/i18n/client';
import {
  forgotPasswordAction, resendAction, resetPasswordAction, signInAction, signUpAction, verifyAction,
  type FormState,
} from '@/app/auth/actions';

type Action = (s: FormState, fd: FormData) => Promise<FormState>;
const init: FormState = {};

function Submit({ children }: { children: React.ReactNode }) {
  const { pending } = useFormStatus();
  return (
    <button type="submit" disabled={pending} className="btn-primary btn-lg w-full">
      {pending && <Loader2 size={16} className="animate-spin" />}
      {children}
    </button>
  );
}

function Notice({ state }: { state: FormState }) {
  const { t } = useI18n();
  if (state.error)
    return (
      <div role="alert" className="flex items-start gap-2 rounded-xl border border-danger/30 bg-danger/10 px-3.5 py-2.5 text-[13.5px] text-danger">
        <AlertCircle size={16} className="mt-0.5 shrink-0" /> {t(state.error)}
      </div>
    );
  if (state.message)
    return (
      <div role="status" className="flex items-start gap-2 rounded-xl border border-success/30 bg-success/10 px-3.5 py-2.5 text-[13.5px] text-success">
        <CheckCircle2 size={16} className="mt-0.5 shrink-0" /> {t(state.message)}
      </div>
    );
  return null;
}

function Field({ label, children, hint }: { label: string; children: React.ReactNode; hint?: string }) {
  return (
    <div>
      <label className="label">{label}</label>
      {children}
      {hint && <p className="mt-1.5 text-xs text-muted">{hint}</p>}
    </div>
  );
}

function PasswordInput({ name = 'password', autoComplete }: { name?: string; autoComplete: string }) {
  const { t } = useI18n();
  const [show, setShow] = useState(false);
  return (
    <div className="relative">
      <input name={name} type={show ? 'text' : 'password'} required minLength={8} maxLength={72} autoComplete={autoComplete} className="input pr-11" />
      <button
        type="button"
        aria-label={show ? t('auth.hide') : t('auth.show')}
        onClick={() => setShow((s) => !s)}
        className="absolute right-1.5 top-1/2 grid h-8 w-8 -translate-y-1/2 place-items-center rounded-lg text-muted hover:bg-primary-soft hover:text-ink"
      >
        {show ? <EyeOff size={16} /> : <Eye size={16} />}
      </button>
    </div>
  );
}

function useAct(action: Action) {
  return useFormState(action, init);
}

export function LoginForm({ next }: { next?: string }) {
  const { t } = useI18n();
  const [state, formAction] = useAct(signInAction);
  return (
    <form action={formAction} className="space-y-4">
      <Notice state={state} />
      <input type="hidden" name="next" value={next ?? ''} />
      <Field label={t('f.email')}><input name="email" type="email" required autoComplete="email" className="input" /></Field>
      <Field label={t('f.password')}><PasswordInput autoComplete="current-password" /></Field>
      <div className="text-right"><Link href="/forgot-password" className="text-[13px] text-accent hover:underline">{t('auth.forgot')}</Link></div>
      <Submit>{t('auth.login.btn')}</Submit>
      <p className="text-center text-sm text-muted">
        {t('auth.nohave')} <Link href="/signup" className="font-medium text-accent hover:underline">{t('nav.signup')}</Link>
      </p>
    </form>
  );
}

export function SignupForm() {
  const { t } = useI18n();
  const [state, formAction] = useAct(signUpAction);
  return (
    <form action={formAction} className="space-y-4">
      <Notice state={state} />
      <Field label={t('f.fullname')}><input name="fullName" required maxLength={120} autoComplete="name" className="input" /></Field>
      <Field label={t('f.email')}><input name="email" type="email" required autoComplete="email" className="input" /></Field>
      <Field label={t('f.password')} hint={t('auth.pw.hint')}><PasswordInput autoComplete="new-password" /></Field>
      <Field label={t('f.org')}><input name="organisation" maxLength={120} autoComplete="organization" className="input" /></Field>
      <Field label={t('f.joincode')} hint={t('f.joincode.hint')}><input name="joinCode" maxLength={16} className="input uppercase tracking-widest" autoComplete="off" /></Field>
      <label className="flex items-start gap-2.5 text-[13.5px] leading-5 text-muted">
        <input type="checkbox" name="terms" required className="mt-0.5 h-4 w-4 rounded border-line accent-[rgb(var(--c-primary))]" />
        <span>
          {t('auth.agree1')}{' '}
          <Link href="/terms" target="_blank" className="text-accent underline underline-offset-2">{t('foot.terms')}</Link>{' '}
          {t('auth.and')}{' '}
          <Link href="/privacy" target="_blank" className="text-accent underline underline-offset-2">{t('foot.privacy')}</Link>
        </span>
      </label>
      <Submit>{t('auth.signup.btn')}</Submit>
      <p className="text-center text-sm text-muted">
        {t('auth.have')} <Link href="/login" className="font-medium text-accent hover:underline">{t('nav.login')}</Link>
      </p>
    </form>
  );
}

function CodeInput() {
  return (
    <input
      name="token" required inputMode="numeric" pattern="\d{6,8}" maxLength={8} autoComplete="one-time-code" placeholder="••••••"
      className="input text-center font-mono text-2xl tracking-[.5em]"
    />
  );
}

export function ResendButton({ email, kind }: { email: string; kind: 'signup' | 'recovery' }) {
  const { t } = useI18n();
  const [state, formAction] = useAct(resendAction);
  return (
    <form action={formAction} className="mt-4 space-y-3 text-center">
      <input type="hidden" name="email" value={email} />
      <input type="hidden" name="kind" value={kind} />
      <Notice state={state} />
      <ResendSubmit label={t('auth.resend')} />
    </form>
  );
}
function ResendSubmit({ label }: { label: string }) {
  const { pending } = useFormStatus();
  return (
    <button type="submit" disabled={pending} className="text-sm font-medium text-accent hover:underline disabled:opacity-60">
      {label}
    </button>
  );
}

export function VerifyForm({ email }: { email: string }) {
  const { t } = useI18n();
  const [state, formAction] = useAct(verifyAction);
  return (
    <>
      <form action={formAction} className="space-y-4">
        <Notice state={state} />
        <input type="hidden" name="email" value={email} />
        <Field label={t('auth.code')}><CodeInput /></Field>
        <Submit>{t('auth.verify.btn')}</Submit>
      </form>
      <ResendButton email={email} kind="signup" />
    </>
  );
}

export function ForgotForm() {
  const { t } = useI18n();
  const [state, formAction] = useAct(forgotPasswordAction);
  return (
    <form action={formAction} className="space-y-4">
      <Notice state={state} />
      <Field label={t('f.email')}><input name="email" type="email" required autoComplete="email" className="input" /></Field>
      <Submit>{t('auth.forgot.btn')}</Submit>
      <p className="text-center text-sm"><Link href="/login" className="text-accent hover:underline">{t('auth.back')}</Link></p>
    </form>
  );
}

export function ResetForm({ email }: { email: string }) {
  const { t } = useI18n();
  const [state, formAction] = useAct(resetPasswordAction);
  return (
    <>
      <form action={formAction} className="space-y-4">
        <Notice state={state} />
        <input type="hidden" name="email" value={email} />
        <Field label={t('auth.code')}><CodeInput /></Field>
        <Field label={t('auth.newpass')} hint={t('auth.pw.hint')}><PasswordInput autoComplete="new-password" /></Field>
        <Submit>{t('auth.reset.btn')}</Submit>
      </form>
      <ResendButton email={email} kind="recovery" />
    </>
  );
}
