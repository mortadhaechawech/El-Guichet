import type { Metadata } from 'next';
import { LegalView } from '@/views/LegalView';
import { PREFIXED_LOCALES, ROUTES, isLocale } from '@/i18n';
import { buildMetadata, samePath, pageMeta } from '@/lib/seo';

export function generateStaticParams() {
  return PREFIXED_LOCALES.map((locale) => ({ locale }));
}

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  if (!isLocale(locale)) return {};
  return buildMetadata({
    locale,
    title: pageMeta(locale, 'terms').title,
    description: pageMeta(locale, 'terms').description,
    pathsByLocale: samePath(ROUTES.terms),
  });
}

export default function Page() {
  return (
    <LegalView id="terms" />
  );
}
