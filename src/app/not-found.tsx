import type { Metadata } from 'next';
import { AppShell } from '@/app/shell';
import { NotFoundView } from '@/views/NotFoundView';
import { SITE } from '@/config';
import { getDictionary } from '@/i18n';
import { latinFontVariables } from '@/theme/fonts';

const dict = getDictionary('fr');

export const metadata: Metadata = {
  metadataBase: new URL(SITE.url),
  title: `${dict.notFound.title} · ${SITE.name}`,
  description: dict.notFound.subtitle,
  icons: {
    icon: [
      { url: '/favicon.ico', sizes: '48x48' },
      { url: '/icon-96.png', sizes: '96x96', type: 'image/png' },
      { url: '/icon-192.png', sizes: '192x192', type: 'image/png' },
      { url: '/favicon-e.svg', type: 'image/svg+xml' },
    ],
    apple: '/apple-touch-icon.png',
  },
  robots: { index: false, follow: false },
};

/**
 * The global 404, exported as `out/404.html`.
 *
 * Both route groups are root layouts, so this page renders its own `<html>`
 * through `AppShell`. It is served for any unknown path, including under
 * `/ar` and `/en`, so it uses the default language and links back to the
 * French root.
 */
export default function NotFound() {
  return (
    <AppShell locale="fr" fontClassName={latinFontVariables}>
      <NotFoundView />
    </AppShell>
  );
}
