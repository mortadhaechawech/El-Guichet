import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { PromosView } from '@/views/PromosView';
import { PREFIXED_LOCALES, ROUTES, isLocale } from '@/i18n';
import { buildMetadata, samePath, pageMeta } from '@/lib/seo';
import { promoProducts } from '@/lib/catalog';

export function generateStaticParams() {
  return PREFIXED_LOCALES.map((locale) => ({ locale }));
}

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  if (!isLocale(locale)) return {};
  return {
    ...buildMetadata({
      locale,
      title: pageMeta(locale, 'promos').title,
      description: pageMeta(locale, 'promos').description,
      pathsByLocale: samePath(ROUTES.promos),
    }),
    // See the French page: an empty deals page is not worth indexing.
    ...(promoProducts().length ? {} : { robots: { index: false, follow: true } }),
  };
}

export default async function Page({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  return <PromosView />;
}
