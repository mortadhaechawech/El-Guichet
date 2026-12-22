import type { Metadata } from 'next';
import { GuidesView } from '@/views/GuidesView';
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
    title: pageMeta(locale, 'guides').title,
    description: pageMeta(locale, 'guides').description,
    pathsByLocale: samePath(ROUTES.guides),
  });
}

export default function Page() {
  return (
    <GuidesView />
  );
}
