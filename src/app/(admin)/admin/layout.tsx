import type { Metadata, Viewport } from 'next';
import type { ReactNode } from 'react';
import InitColorSchemeScript from '@mui/material/InitColorSchemeScript';
import { LocaleProvider } from '@/components/providers/LocaleProvider';
import { ThemeRegistry } from '@/components/providers/ThemeRegistry';
import { AdminAuthProvider } from '@/components/admin/AdminAuth';
import { AdminLayout } from '@/components/admin/AdminLayout';
import { latinFontVariables } from '@/theme/fonts';

/**
 * The admin's own root layout.
 *
 * It is a third root alongside the French and the prefixed trees: same theme,
 * same fonts, same colour-scheme handling, but no public header, no footer, no
 * WhatsApp bar — and deliberately no analytics tag, so the owner's own editing
 * never shows up in the site's traffic.
 *
 * The admin is French-only. There is one person using it, and translating a
 * back office nobody else opens would be work with no reader.
 */
export const metadata: Metadata = {
  title: { default: 'Administration · elGuichet', template: '%s · Administration elGuichet' },
  description: "Espace d'administration d'elGuichet.",
  icons: {
    icon: [
      { url: '/favicon.ico', sizes: '48x48' },
      { url: '/icon-96.png', sizes: '96x96', type: 'image/png' },
      { url: '/icon-192.png', sizes: '192x192', type: 'image/png' },
      { url: '/favicon-e.svg', type: 'image/svg+xml' },
    ],
    apple: '/apple-touch-icon.png',
  },
  // Belt and braces with the X-Robots-Tag header: the admin is never indexed,
  // never archived, and is absent from sitemap.xml.
  robots: { index: false, follow: false, nocache: true, googleBot: { index: false, follow: false } },
};

export const viewport: Viewport = {
  themeColor: [
    { media: '(prefers-color-scheme: light)', color: '#FFFFFF' },
    { media: '(prefers-color-scheme: dark)', color: '#141A21' },
  ],
  width: 'device-width',
  initialScale: 1,
};

export default function AdminRootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="fr" dir="ltr" suppressHydrationWarning className={latinFontVariables}>
      <body>
        <InitColorSchemeScript
          attribute="data-color-scheme"
          modeStorageKey="elguichet-mode"
          colorSchemeStorageKey="elguichet-scheme"
          defaultMode="system"
        />
        <LocaleProvider locale="fr">
          <ThemeRegistry locale="fr">
            <AdminAuthProvider>
              <AdminLayout>{children}</AdminLayout>
            </AdminAuthProvider>
          </ThemeRegistry>
        </LocaleProvider>
      </body>
    </html>
  );
}
