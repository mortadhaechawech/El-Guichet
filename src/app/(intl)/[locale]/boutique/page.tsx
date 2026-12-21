import type { Metadata } from 'next';
import { ShopView } from '@/views/ShopView';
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
    title: dict.shop.title,
    description: dict.shop.subtitle,
    pathsByLocale: samePath(ROUTES.shop),
  });
}

export default function Page() {
  return (
    <ShopView />
  );
}
