import type { Metadata, Viewport } from 'next';
import { Inter, Fraunces, Noto_Sans_Bengali, Noto_Sans_Devanagari } from 'next/font/google';
import './globals.css';
import { I18nProvider } from '@/lib/i18n/client';
import { getLocale } from '@/lib/i18n/server';
import { createClient, isConfigured } from '@/lib/supabase/server';
import { CookieBanner } from '@/components/CookieBanner';
import { ChatWidget } from '@/components/ChatWidget';
import { SITE_URL } from '@/lib/constants';

const inter = Inter({ subsets: ['latin'], variable: '--font-inter', display: 'swap' });
const fraunces = Fraunces({ subsets: ['latin'], variable: '--font-display', display: 'swap' });
const bn = Noto_Sans_Bengali({ subsets: ['bengali'], variable: '--font-bn', display: 'swap', preload: false });
const hi = Noto_Sans_Devanagari({ subsets: ['devanagari'], variable: '--font-hi', display: 'swap', preload: false });

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: { default: 'PolarOps — Polar expedition logistics & asset management', template: '%s · PolarOps' },
  description:
    'PolarOps is a secure platform for expedition planning, cargo tracking, inventory, personnel movement and emergency response — with a multilingual AI assistant.',
  applicationName: 'PolarOps',
  authors: [{ name: 'Joydip Dey' }],
  openGraph: {
    title: 'PolarOps',
    description: 'Plan every expedition. Track every kilogram. Protect every person.',
    type: 'website',
    siteName: 'PolarOps',
  },
  robots: { index: true, follow: true },
};

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  themeColor: '#F6F4EF',
};

const themeScript = `(function(){try{var t=localStorage.getItem('pl_theme');var d=t==='dark';if(d)document.documentElement.classList.add('dark')}catch(e){}})();`;

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const locale = getLocale();
  let isAuthed = false;
  if (isConfigured()) {
    try {
      const {
        data: { session },
      } = await createClient().auth.getSession();
      isAuthed = !!session;
    } catch {
      isAuthed = false;
    }
  }

  return (
    <html lang={locale} suppressHydrationWarning className={`${inter.variable} ${fraunces.variable} ${bn.variable} ${hi.variable}`}>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
        <noscript>
          <style>{'.reveal{opacity:1!important;transform:none!important}'}</style>
        </noscript>
      </head>
      <body>
        <I18nProvider locale={locale}>
          {children}
          <ChatWidget isAuthed={isAuthed} />
          <CookieBanner />
        </I18nProvider>
      </body>
    </html>
  );
}
