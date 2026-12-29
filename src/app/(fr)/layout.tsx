import type { Metadata, Viewport } from 'next';
import type { ReactNode } from 'react';
import { AppShell } from '@/app/shell';
import { SITE } from '@/config';
import { getDictionary } from '@/i18n';
import { absolute, verificationMeta } from '@/lib/seo';
import { latinFontVariables } from '@/theme/fonts';

const dict = getDictionary('fr');

export const metadata: Metadata = {
  metadataBase: new URL(SITE.url),
  title: { default: `${SITE.name} — ${dict.brand.tagline}`, template: `%s · ${SITE.name}` },
  description: dict.footer.about,
  applicationName: SITE.name,
  icons: {
    icon: [
      { url: '/favicon.ico', sizes: '48x48' },
      { url: '/icon-96.png', sizes: '96x96', type: 'image/png' },
      { url: '/icon-192.png', sizes: '192x192', type: 'image/png' },
      { url: '/favicon-e.svg', type: 'image/svg+xml' },
    ],
    apple: '/apple-touch-icon.png',
  },
  manifest: '/site.webmanifest',
  alternates: { canonical: absolute('/') },
  verification: verificationMeta(),
};

export const viewport: Viewport = {
  themeColor: [
    { media: '(prefers-color-scheme: light)', color: '#FFFFFF' },
    { media: '(prefers-color-scheme: dark)', color: '#141A21' },
  ],
  width: 'device-width',
  initialScale: 1,
};

/** Root layout for French, which is served without a locale prefix. */
export default function FrLayout({ children }: { children: ReactNode }) {
  return (
    <AppShell locale="fr" fontClassName={latinFontVariables}>
      {children}
    </AppShell>
  );
}
