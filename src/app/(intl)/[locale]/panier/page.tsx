import type { Metadata } from 'next';
import { CartView } from '@/views/CartView';
import { PREFIXED_LOCALES, ROUTES, isLocale } from '@/i18n';
import { buildMetadata, samePath, pageMeta } from '@/lib/seo';

export function generateStaticParams() {
  return PREFIXED_LOCALES.map((locale) => ({ locale }));
}

/* noindex, for the reason given in the French route. */
export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  if (!isLocale(locale)) return {};
  return buildMetadata({
    locale,
    title: pageMeta(locale, 'cart').title,
    description: pageMeta(locale, 'cart').description,
    pathsByLocale: samePath(ROUTES.cart),
    noIndex: true,
  });
}

export default function Page() {
  return <CartView />;
}
