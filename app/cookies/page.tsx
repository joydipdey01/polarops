import type { Metadata } from 'next';
import { LegalLayout } from '@/components/LegalLayout';
import { SUPPORT_EMAIL } from '@/lib/constants';

export const metadata: Metadata = { title: 'Cookie Policy' };

export default function CookiesPage() {
  return (
    <LegalLayout title="Cookie Policy">
      <p>
        This policy explains how PolarOps uses cookies and similar browser storage. In short: we use <strong>only essential
        cookies</strong> needed to run the service. We do not use advertising, analytics or cross-site tracking cookies.
      </p>

      <h2>What we store</h2>
      <table>
        <thead><tr><th>Name</th><th>Type</th><th>Purpose</th><th>Duration</th></tr></thead>
        <tbody>
          <tr><td><code>sb-…-auth-token</code></td><td>Cookie (essential)</td><td>Keeps you signed in securely (set by Supabase Auth).</td><td>Session / until you log out; refreshed automatically</td></tr>
          <tr><td><code>pl_locale</code></td><td>Cookie (essential)</td><td>Remembers your chosen language (English, Hindi or Bengali).</td><td>1 year</td></tr>
          <tr><td><code>pl_theme</code></td><td>Local storage</td><td>Remembers light or dark mode.</td><td>Until cleared</td></tr>
          <tr><td><code>pl_cookie_ok</code></td><td>Local storage</td><td>Remembers that you dismissed the cookie notice.</td><td>Until cleared</td></tr>
          <tr><td>Chat history</td><td>Session storage</td><td>Keeps your assistant conversation while the tab is open.</td><td>Until the tab is closed</td></tr>
        </tbody>
      </table>

      <h2>Why no consent banner with choices?</h2>
      <p>
        Essential cookies are strictly necessary to provide the service you request, so they do not require opt-in consent. If we
        ever add non-essential cookies, we will update this policy and ask for your consent first.
      </p>

      <h2>Managing cookies</h2>
      <p>
        You can delete or block cookies in your browser settings. Blocking essential cookies will prevent you from staying signed
        in. You can change language and theme any time from the site header or Settings.
      </p>

      <h2>Contact</h2>
      <p>Questions? Email <a href={`mailto:${SUPPORT_EMAIL}`}>{SUPPORT_EMAIL}</a>.</p>
    </LegalLayout>
  );
}
