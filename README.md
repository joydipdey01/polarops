# PolarOps

Integrated Polar Expedition Logistics & Asset Management platform.
Next.js 14 (App Router) · TypeScript · Tailwind · Supabase (Auth + Postgres + RLS) · Groq (chat + voice).
**License:** All rights reserved — source is public for viewing only (see `LICENSE`).
© Joydip Dey. Support / permissions: deyjoydip12@gmail.com

> Suggested GitHub topics: `nextjs` `typescript` `supabase` `tailwindcss` `groq` `logistics` `expedition` `ai-assistant`

## Features
- Email + password accounts with **email OTP verification** (no confirmation links), OTP password reset, log in / log out
- Dashboard: expeditions, cargo, inventory, personnel, movements, emergency incidents, reports, settings
- Reports with an **"Also receive AI guide suggestions"** checkbox (Groq), print/PDF + CSV export
- AI assistant (guests get a capped number of messages and are nudged to sign up), **voice input** (Groq Whisper) and optional spoken replies
- English (default) / Hindi / Bengali for both UI and AI; light & dark mode
- Privacy Policy, Cookie Policy, Terms & Conditions, cookie notice
- Security: row-level security per organisation, server-side validation (zod), DB-backed rate limiting, hashed IPs, strict security headers/CSP

## 1. Install
```bash
npm install
cp .env.example .env.local     # then fill in the 3 keys
```

## 2. Supabase
1. Create a project at supabase.com. Copy **Project URL** and **anon public key** into `.env.local`.
2. **SQL Editor → New query →** paste all of `supabase/schema.sql` → Run.
3. **Authentication → Providers → Email:** enable, keep **Confirm email ON**. Set *Minimum password length* 8.
4. **Authentication → Emails → Templates** (OTP instead of links):
   - *Confirm signup* → paste `supabase/email-templates/confirm-signup.html`, subject `Your PolarOps verification code: {{ .Token }}`
   - *Reset password* → paste `supabase/email-templates/reset-password.html`, subject `Your PolarOps password reset code: {{ .Token }}`
   (They use `{{ .Token }}` — the 6-digit code — not `{{ .ConfirmationURL }}`.)
5. **Authentication → Emails → SMTP Settings (Gmail):** enable custom SMTP
   - Host `smtp.gmail.com`, Port `465`, Username = your Gmail address, Password = a **Google App Password**
     (Google Account → Security → 2-Step Verification on → App passwords)
   - Sender email = same Gmail, Sender name `PolarOps`
   - Gmail caps around 500 emails/day; move to Resend/Brevo/Postmark SMTP when you grow.
6. **Authentication → URL Configuration:** Site URL = your production URL.
7. Recommended: **Auth → Attack Protection →** enable leaked-password protection and CAPTCHA if you see abuse.

## 3. Groq
Create a key at console.groq.com/keys → `GROQ_API_KEY`. Defaults: `llama-3.3-70b-versatile` (chat) and `whisper-large-v3-turbo` (voice); override via env if needed.

## 4. Run / deploy
```bash
npm run dev          # http://localhost:3000
npm run build && npm start
```
Deploy to Vercel: import the repo, add the same env vars (set `NEXT_PUBLIC_SITE_URL` to your domain).

## How the rate limiting works
`public.rate_limit_hit()` (Postgres, SECURITY DEFINER) counts hits per key and window. Used for: guest chat (6 / 24 h per hashed IP), chat bursts, sign-up, login, OTP verify/resend, password reset, reports and AI usage. It fails closed on error.

## Teams
The first user to sign up creates an organisation and becomes admin. They share the **team join code** (Settings) so colleagues enter it at sign-up to join the same workspace. All data is isolated per organisation with RLS.

## Before you launch — checklist
- Have the legal pages reviewed by a lawyer (they are good-faith templates; governing law is set to India).
- Add your real production domain to Supabase URL config; keep `.env.local` out of git.
- Test the full flow once: sign up → OTP email → dashboard → add data → report with AI → voice chat.

## Troubleshooting
- **"permission denied for table …":** run `supabase/fix-permissions.sql` in the SQL Editor (already included at the end of `schema.sql`).
- **"Something went wrong" when saving data:** open `https://YOUR-SITE/api/health`. All of `supabaseEnv`, `schema`, `signedIn`, `profile` should be `true`.
  If `schema` is false, run `supabase/schema.sql` again (it is safe to re-run; it also repairs accounts created earlier).
- The error text now shows a short technical reason in brackets, e.g. `(permission denied…)`; send that to support if it persists.
- Day mode is the default; users switch to night mode with the moon icon or in Settings.
- After changing env vars on Vercel, redeploy.
- 
