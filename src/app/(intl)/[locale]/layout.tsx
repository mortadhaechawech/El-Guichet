import type { Metadata, Viewport } from 'next';
import type { ReactNode } from 'react';
import { notFound } from 'next/navigation';
import { AppShell } from '@/app/shell';
import { SITE } from '@/config';
import { PREFIXED_LOCALES, getDictionary, isLocale, localizedPath } from '@/i18n';
import { absolute, verificationMeta } from '@/lib/seo';
import { intlFontVariables } from '@/theme/fonts-arabic';

/** Only `/ar` and `/en` are generated here; French lives at the root. */
export function generateStaticParams() {
  return PREFIXED_LOCALES.map((locale) => ({ locale }));
}

export const dynamicParams = false;

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  if (!isLocale(locale)) return {};
  const dict = getDictionary(locale);
  return {
    metadataBase: new URL(SITE.url),
    title: { default: `${SITE.name} — ${dict.brand.tagline}`, template: `%s · ${SITE.name}` },
    description: dict.footer.about,
    applicationName: SITE.name,
    icons: { icon: [{ url: '/favicon-e.svg', type: 'image/svg+xml' }, { url: '/favicon.ico', sizes: '48x48' }], apple: '/apple-touch-icon.png' },
    manifest: '/site.webmanifest',
    alternates: { canonical: absolute(localizedPath(locale, '/')) },
    verification: verificationMeta(),
  };
}

export const viewport: Viewport = {
  themeColor: [
    { media: '(prefers-color-scheme: light)', color: '#FFFFFF' },
    { media: '(prefers-color-scheme: dark)', color: '#141A21' },
  ],
  width: 'device-width',
  initialScale: 1,
};

export default async function IntlLayout({
  children,
  params,
}: {
  children: ReactNode;
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  if (!isLocale(locale) || locale === 'fr') notFound();
  return (
    <AppShell locale={locale} fontClassName={intlFontVariables}>
      {children}
    </AppShell>
  );
}
