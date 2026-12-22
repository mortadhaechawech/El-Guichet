import type { Metadata } from 'next';
import { HowItWorksView } from '@/views/HowItWorksView';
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
    title: pageMeta(locale, 'howItWorks').title,
    description: pageMeta(locale, 'howItWorks').description,
    pathsByLocale: samePath(ROUTES.howItWorks),
  });
}

export default function Page() {
  return (
    <HowItWorksView />
  );
}
