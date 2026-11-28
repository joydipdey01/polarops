import type { Metadata } from 'next';
import Link from 'next/link';
import { LegalLayout } from '@/components/LegalLayout';
import { SUPPORT_EMAIL } from '@/lib/constants';

export const metadata: Metadata = { title: 'Terms & Conditions' };

export default function TermsPage() {
  return (
    <LegalLayout title="Terms & Conditions">
      <p>
        These Terms govern your use of PolarOps (the “Service”), owned and operated by Joydip Dey (“we”, “us”). By creating an
        account or using the Service you agree to these Terms and our <Link href="/privacy">Privacy Policy</Link>.
      </p>

      <h2>1. Eligibility and accounts</h2>
      <ul>
        <li>You must be at least 18 and able to enter a binding agreement. If you use the Service for an organisation, you confirm you have authority to do so.</li>
        <li>Provide accurate information and verify your email with the one-time code we send.</li>
        <li>Keep your credentials and team join code confidential. You are responsible for activity under your account.</li>
      </ul>

      <h2>2. Your data</h2>
      <p>
        You retain ownership of the data you enter. You grant us a limited licence to host, process and display it solely to
        operate the Service for you and your organisation. You are responsible for the accuracy and legality of your data,
        including having any required consent for personal data about other individuals.
      </p>

      <h2>3. Acceptable use</h2>
      <ul>
        <li>Do not attempt to access other organisations’ data, probe or disrupt the Service, bypass rate limits, or reverse engineer it.</li>
        <li>Do not upload unlawful, infringing or malicious content, or use the Service to harm others.</li>
        <li>Do not use automated means to overload the AI assistant or other features.</li>
      </ul>
      <p>We may suspend or terminate accounts that violate these rules.</p>

      <h2>4. AI assistant and AI suggestions</h2>
      <p>
        The AI assistant and AI report suggestions are generated automatically and may be incomplete or inaccurate. They are
        advisory only and are not professional, safety, medical or legal advice. Always verify against your own data, procedures
        and qualified personnel before acting.
      </p>

      <h2>5. Not an emergency service</h2>
      <p>
        <strong>PolarOps is a logging and coordination tool. It does not contact emergency services, monitor incidents in real
        time, or guarantee availability.</strong> In any life-threatening situation, follow your emergency plan and contact the
        relevant rescue coordination centre or emergency services directly.
      </p>

      <h2>6. Availability and changes</h2>
      <p>
        We work to keep the Service available but do not guarantee uninterrupted or error-free operation. Remote-region
        connectivity is outside our control. We may modify, add or discontinue features, and will give reasonable notice of
        material changes where practicable.
      </p>

      <h2>7. Free usage and limits</h2>
      <p>
        Certain features, including the guest AI assistant, are subject to usage limits to protect the Service. We may introduce
        paid plans in future; we will notify you before any charges apply to your account.
      </p>

      <h2>8. Intellectual property</h2>
      <p>
        The Service, its design, code and branding are owned by Joydip Dey and protected by law. All rights reserved. These Terms
        give you a limited, non-exclusive, non-transferable right to use the Service; they do not transfer any ownership.
      </p>

      <h2>9. Disclaimers and limitation of liability</h2>
      <p>
        The Service is provided “as is” and “as available”. To the maximum extent permitted by law, we disclaim all implied
        warranties and are not liable for indirect, incidental or consequential losses, loss of data, profits or operational
        decisions made using the Service. Our total liability for any claim is limited to the amount you paid us for the Service in
        the 12 months before the claim (or INR 1,000 if you paid nothing).
      </p>

      <h2>10. Termination</h2>
      <p>
        You may stop using the Service and request deletion of your account at any time. We may suspend or terminate access for
        breach of these Terms or to protect the Service.
      </p>

      <h2>11. Governing law</h2>
      <p>
        These Terms are governed by the laws of India. Subject to applicable law, the courts in India shall have jurisdiction over
        any dispute.
      </p>

      <h2>12. Changes to these Terms</h2>
      <p>We may update these Terms. Continued use after changes take effect means you accept the updated Terms.</p>

      <h2>13. Contact</h2>
      <p>Questions or problems? Email <a href={`mailto:${SUPPORT_EMAIL}`}>{SUPPORT_EMAIL}</a>.</p>
    </LegalLayout>
  );
}
