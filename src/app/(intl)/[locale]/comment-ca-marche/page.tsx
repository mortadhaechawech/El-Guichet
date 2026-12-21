import type { Metadata } from 'next';
import { HowItWorksView } from '@/views/HowItWorksView';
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
    title: dict.howItWorks.title,
    description: dict.howItWorks.subtitle,
    pathsByLocale: samePath(ROUTES.howItWorks),
  });
}

export default function Page() {
  return (
    <HowItWorksView />
  );
}
