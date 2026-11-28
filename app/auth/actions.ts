'use server';

import { redirect } from 'next/navigation';
import { cookies } from 'next/headers';
import { z } from 'zod';
import { createClient, isConfigured } from '@/lib/supabase/server';
import { clientId, rateLimit } from '@/lib/ratelimit';
import { LOCALE_COOKIE, isLocale } from '@/lib/i18n';

export type FormState = { error?: string; message?: string };

const email = z.string().trim().toLowerCase().email('err.email').max(254, 'err.email');
const password = z
  .string()
  .min(8, 'err.password')
  .max(72, 'err.password')
  .regex(/[A-Za-z]/, 'err.password')
  .regex(/\d/, 'err.password');
const otp = z.string().trim().regex(/^\d{6,8}$/, 'err.code');

function safeNext(v: FormDataEntryValue | null): string {
  const s = typeof v === 'string' ? v : '';
  return s.startsWith('/') && !s.startsWith('//') && !s.includes('\\') ? s : '/dashboard';
}
const first = (r: { error: { issues: { message: string }[] } }) => r.error.issues[0]?.message ?? 'err.generic';
const str = (fd: FormData, k: string) => String(fd.get(k) ?? '');

function mapAuthError(err: { status?: number; code?: string; message?: string }, hadJoinCode = false): string {
  if (err.status === 429 || err.code === 'over_request_rate_limit' || err.code === 'over_email_send_rate_limit') return 'err.rate';
  if (err.code === 'otp_expired' || err.code === 'invalid_credentials') return err.code === 'otp_expired' ? 'err.code_invalid' : 'err.invalid_credentials';
  if (err.message?.includes('Database error')) return hadJoinCode ? 'err.joincode' : 'err.generic';
  return 'err.generic';
}

export async function signUpAction(_: FormState, fd: FormData): Promise<FormState> {
  if (!isConfigured()) return { error: 'err.config' };
  const parsed = z
    .object({
      fullName: z.string().trim().min(2, 'err.name').max(120, 'err.name'),
      email,
      password,
      organisation: z.string().trim().max(120, 'err.org'),
      joinCode: z.string().trim().max(16),
      terms: z.string().refine((v) => v === 'on', 'err.terms'),
    })
    .superRefine((v, ctx) => {
      if (!v.joinCode && v.organisation.length < 2) ctx.addIssue({ code: 'custom', message: 'err.org', path: ['organisation'] });
    })
    .safeParse({
      fullName: str(fd, 'fullName'),
      email: str(fd, 'email'),
      password: str(fd, 'password'),
      organisation: str(fd, 'organisation'),
      joinCode: str(fd, 'joinCode'),
      terms: str(fd, 'terms'),
    });
  if (!parsed.success) return { error: first(parsed) };

  const supabase = createClient();
  if ((await rateLimit(supabase, `signup:${clientId()}`, 6, 3600)) < 0) return { error: 'err.rate' };

  const loc = cookies().get(LOCALE_COOKIE)?.value;
  const { error } = await supabase.auth.signUp({
    email: parsed.data.email,
    password: parsed.data.password,
    options: {
      data: {
        full_name: parsed.data.fullName,
        organisation: parsed.data.organisation,
        join_code: parsed.data.joinCode,
        locale: isLocale(loc) ? loc : 'en',
      },
    },
  });
  if (error) return { error: mapAuthError(error, !!parsed.data.joinCode) };
  redirect(`/verify?email=${encodeURIComponent(parsed.data.email)}`);
}

export async function verifyAction(_: FormState, fd: FormData): Promise<FormState> {
  if (!isConfigured()) return { error: 'err.config' };
  const parsed = z.object({ email, token: otp }).safeParse({ email: str(fd, 'email'), token: str(fd, 'token') });
  if (!parsed.success) return { error: first(parsed) };

  const supabase = createClient();
  if ((await rateLimit(supabase, `verify:${clientId()}:${parsed.data.email}`, 10, 900)) < 0) return { error: 'err.rate' };

  const { error } = await supabase.auth.verifyOtp({ email: parsed.data.email, token: parsed.data.token, type: 'email' });
  if (error) return { error: error.code === 'otp_expired' || error.status === 403 ? 'err.code_invalid' : mapAuthError(error) };
  redirect('/dashboard');
}

export async function resendAction(_: FormState, fd: FormData): Promise<FormState> {
  if (!isConfigured()) return { error: 'err.config' };
  const parsed = z.object({ email }).safeParse({ email: str(fd, 'email') });
  if (!parsed.success) return { error: first(parsed) };
  const kind = str(fd, 'kind') === 'recovery' ? 'recovery' : 'signup';

  const supabase = createClient();
  if ((await rateLimit(supabase, `resend:${clientId()}:${parsed.data.email}`, 4, 900)) < 0) return { error: 'err.rate' };

  const { error } =
    kind === 'signup'
      ? await supabase.auth.resend({ type: 'signup', email: parsed.data.email })
      : await supabase.auth.resetPasswordForEmail(parsed.data.email);
  if (error) return { error: mapAuthError(error) };
  return { message: 'auth.resent' };
}

export async function signInAction(_: FormState, fd: FormData): Promise<FormState> {
  if (!isConfigured()) return { error: 'err.config' };
  const parsed = z
    .object({ email, password: z.string().min(1, 'err.password').max(72, 'err.password') })
    .safeParse({ email: str(fd, 'email'), password: str(fd, 'password') });
  if (!parsed.success) return { error: first(parsed) };

  const supabase = createClient();
  if ((await rateLimit(supabase, `login:${clientId()}:${parsed.data.email}`, 10, 900)) < 0) return { error: 'err.rate' };

  const { error } = await supabase.auth.signInWithPassword({ email: parsed.data.email, password: parsed.data.password });
  if (error) {
    if (error.code === 'email_not_confirmed') redirect(`/verify?email=${encodeURIComponent(parsed.data.email)}`);
    return { error: mapAuthError(error) };
  }
  redirect(safeNext(fd.get('next')));
}

export async function forgotPasswordAction(_: FormState, fd: FormData): Promise<FormState> {
  if (!isConfigured()) return { error: 'err.config' };
  const parsed = z.object({ email }).safeParse({ email: str(fd, 'email') });
  if (!parsed.success) return { error: first(parsed) };

  const supabase = createClient();
  if ((await rateLimit(supabase, `forgot:${clientId()}:${parsed.data.email}`, 4, 900)) < 0) return { error: 'err.rate' };

  const { error } = await supabase.auth.resetPasswordForEmail(parsed.data.email);
  if (error && (error.status === 429 || error.code === 'over_email_send_rate_limit')) return { error: 'err.rate' };
  // Always continue, so we never reveal whether an account exists for this email
  redirect(`/reset-password?email=${encodeURIComponent(parsed.data.email)}`);
}

export async function resetPasswordAction(_: FormState, fd: FormData): Promise<FormState> {
  if (!isConfigured()) return { error: 'err.config' };
  const parsed = z
    .object({ email, token: otp, password })
    .safeParse({ email: str(fd, 'email'), token: str(fd, 'token'), password: str(fd, 'password') });
  if (!parsed.success) return { error: first(parsed) };

  const supabase = createClient();
  if ((await rateLimit(supabase, `reset:${clientId()}:${parsed.data.email}`, 10, 900)) < 0) return { error: 'err.rate' };

  const { error: otpError } = await supabase.auth.verifyOtp({
    email: parsed.data.email,
    token: parsed.data.token,
    type: 'recovery',
  });
  if (otpError) return { error: otpError.code === 'otp_expired' || otpError.status === 403 ? 'err.code_invalid' : mapAuthError(otpError) };

  const { error } = await supabase.auth.updateUser({ password: parsed.data.password });
  if (error) return { error: mapAuthError(error) };
  redirect('/dashboard');
}

export async function signOutAction() {
  if (isConfigured()) {
    const supabase = createClient();
    await supabase.auth.signOut();
  }
  redirect('/login');
}
