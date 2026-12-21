import type { Metadata } from 'next';
import { LegalView } from '@/views/LegalView';
import { PREFIXED_LOCALES, ROUTES, getDictionary, isLocale } from '@/i18n';
import { buildMetadata, samePath } from '@/lib/seo';

export function generateStaticParams() {
  return PREFIXED_LOCALES.map((locale) => ({ locale }));
}

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  if (!isLocale(locale)) return {};
  const dict = getDictionary(locale);
  return buildMetadata({
    locale,
    title: dict.legal.privacy.title,
    description: dict.legal.privacy.subtitle,
    pathsByLocale: samePath(ROUTES.privacy),
  });
}

export default function Page() {
  return (
    <LegalView id="privacy" />
  );
}
