import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { HomeView } from '@/views/HomeView';
import { WebSiteJsonLd } from '@/components/seo/JsonLd';
import { isLocale, PREFIXED_LOCALES } from '@/i18n';
import { buildMetadata, samePath, pageMeta } from '@/lib/seo';

export function generateStaticParams() {
  return PREFIXED_LOCALES.map((locale) => ({ locale }));
}

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  if (!isLocale(locale)) return {};
  return buildMetadata({
    locale,
    title: pageMeta(locale, 'home').title,
    description: pageMeta(locale, 'home').description,
    pathsByLocale: samePath('/'),
  });
}

export default async function Page({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  return (
    <>
      <HomeView locale={locale} />
      <WebSiteJsonLd locale={locale} />
    </>
  );
}
