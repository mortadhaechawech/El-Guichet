import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { ShopView } from '@/views/ShopView';
import { ItemListJsonLd } from '@/components/seo/JsonLd';
import { products, localized } from '@/lib/catalog';
import { absolute } from '@/lib/seo';
import { PREFIXED_LOCALES, ROUTES, isLocale, localizedPath } from '@/i18n';
import { buildMetadata, samePath, pageMeta } from '@/lib/seo';

export function generateStaticParams() {
  return PREFIXED_LOCALES.map((locale) => ({ locale }));
}

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  if (!isLocale(locale)) return {};
  return buildMetadata({
    locale,
    title: pageMeta(locale, 'shop').title,
    description: pageMeta(locale, 'shop').description,
    pathsByLocale: samePath(ROUTES.shop),
  });
}

export default async function Page({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  return (
    <>
      <ShopView />
      <ItemListJsonLd
        name={pageMeta(locale, 'shop').title}
        url={absolute(localizedPath(locale, ROUTES.shop))}
        items={products.map((p) => ({
          name: localized(p.name, locale),
          url: absolute(localizedPath(locale, `${ROUTES.product}/${p.slug}`)),
        }))}
      />
    </>
  );
}
