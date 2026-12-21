import type { Metadata } from 'next';
import { GuidesView } from '@/views/GuidesView';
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
    title: dict.guides.title,
    description: dict.guides.subtitle,
    pathsByLocale: samePath(ROUTES.guides),
  });
}

export default function Page() {
  return (
    <GuidesView />
  );
}
