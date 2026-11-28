import type { Metadata } from 'next';
import Link from 'next/link';
import { LegalLayout } from '@/components/LegalLayout';
import { SUPPORT_EMAIL } from '@/lib/constants';

export const metadata: Metadata = { title: 'Privacy Policy' };

export default function PrivacyPage() {
  return (
    <LegalLayout title="Privacy Policy">
      <p>
        PolarOps (“PolarOps”, “we”, “us”) is a platform for polar and remote-region expedition logistics, owned and operated by
        Joydip Dey. This Privacy Policy explains what personal data we collect, why, and the choices you have. By creating an
        account or using the service you agree to this policy.
      </p>

      <h2>1. Who is responsible for your data</h2>
      <p>
        Joydip Dey is the data controller (“data fiduciary” under India’s Digital Personal Data Protection Act, 2023). Contact:{' '}
        <a href={`mailto:${SUPPORT_EMAIL}`}>{SUPPORT_EMAIL}</a>.
      </p>

      <h2>2. Data we collect</h2>
      <ul>
        <li><strong>Account data:</strong> full name, email address, organisation name, role, preferred language, and a securely hashed password (we never see or store your plain-text password).</li>
        <li><strong>Operational data you enter:</strong> expeditions, cargo, inventory, personnel records (which may include names, roles, phone numbers, emergency contacts and medical-clearance dates), movements, incidents and generated reports. You are responsible for having a lawful basis and any required consent for personal data about other people that you enter.</li>
        <li><strong>AI assistant data:</strong> text you type, and short voice recordings you choose to send, plus the page you were on so the assistant can give relevant help.</li>
        <li><strong>Technical data:</strong> a one-way hash of your IP address used only for abuse prevention; standard server logs maintained by our hosting providers.</li>
        <li><strong>Cookies and local storage:</strong> essential only — see our <Link href="/cookies">Cookie Policy</Link>.</li>
      </ul>

      <h2>3. How we use data</h2>
      <ul>
        <li>To create and secure your account, including sending one-time verification and password-reset codes by email.</li>
        <li>To provide the platform features and keep your organisation’s data available to its members.</li>
        <li>To power the AI assistant and optional AI report suggestions.</li>
        <li>To prevent abuse, enforce usage limits and keep the service secure.</li>
        <li>To respond to support requests and, where legally required, to comply with the law.</li>
      </ul>
      <p>We do not sell your data, and we do not use it for advertising or profiling.</p>

      <h2>4. Service providers (processors)</h2>
      <table>
        <thead><tr><th>Provider</th><th>Purpose</th><th>Data involved</th></tr></thead>
        <tbody>
          <tr><td>Supabase</td><td>Database, authentication, email delivery orchestration</td><td>Account and operational data</td></tr>
          <tr><td>Groq</td><td>AI text responses and speech-to-text</td><td>Chat messages, voice recordings, and report data you ask the AI to review</td></tr>
          <tr><td>Email (SMTP) provider</td><td>Delivering one-time codes</td><td>Email address, code</td></tr>
          <tr><td>Hosting provider</td><td>Serving the website</td><td>Technical request data</td></tr>
        </tbody>
      </table>
      <p>
        Voice recordings are forwarded to the speech-to-text provider for transcription and are <strong>not stored</strong> by PolarOps.
        Chat messages are not saved to our database; they remain in your browser session. Please do not enter highly sensitive
        information (such as detailed medical records) into the AI assistant.
      </p>

      <h2>5. Data isolation and security</h2>
      <p>
        Operational data is separated per organisation using database row-level security. We use industry-standard safeguards including encryption in transit, hashed passwords and email
        verification. No system is perfectly secure; if we
        become aware of a breach affecting your data we will notify you as required by applicable law.
      </p>

      <h2>6. Sharing within your organisation</h2>
      <p>
        Members of your organisation workspace (people who join using your team join code) can see the operational data of that
        workspace. Share your join code only with trusted colleagues.
      </p>

      <h2>7. International transfers</h2>
      <p>
        Our providers may process data on servers outside your country. Where required, we rely on appropriate safeguards offered by those providers.
      </p>

      <h2>8. Retention</h2>
      <p>
        We keep account and operational data while your account is active. You may ask us to delete your account and associated
        data at any time; we will do so within a reasonable period unless the law requires us to keep certain records. Rate-limit
        counters are purged automatically after a short period.
      </p>

      <h2>9. Your rights</h2>
      <p>
        Depending on where you live (including under India’s DPDP Act 2023 and, where applicable, the GDPR), you may have the
        right to access, correct, delete or export your personal data, to withdraw consent, and to lodge a complaint with a
        data-protection authority. Email <a href={`mailto:${SUPPORT_EMAIL}`}>{SUPPORT_EMAIL}</a> to exercise these rights.
      </p>

      <h2>10. Children</h2>
      <p>PolarOps is intended for professional use and is not directed at children under 18. We do not knowingly collect their data.</p>

      <h2>11. Changes to this policy</h2>
      <p>We may update this policy from time to time. Material changes will be announced in the service. Continued use after an update means you accept it.</p>

      <h2>12. Contact</h2>
      <p>Questions or concerns? Email <a href={`mailto:${SUPPORT_EMAIL}`}>{SUPPORT_EMAIL}</a>.</p>
    </LegalLayout>
  );
}
