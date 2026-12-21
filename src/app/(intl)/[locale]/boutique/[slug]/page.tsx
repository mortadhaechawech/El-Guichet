import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { ProductView } from '@/views/ProductView';
import { PREFIXED_LOCALES, ROUTES, getDictionary, isLocale, localizedPath, route } from '@/i18n';
import { fromPrice, getCategory, getProduct, localized, products } from '@/lib/catalog';
import { absolute, buildMetadata, samePath } from '@/lib/seo';
import { BreadcrumbJsonLd, ProductJsonLd } from '@/components/seo/JsonLd';

export function generateStaticParams() {
  return PREFIXED_LOCALES.flatMap((locale) => products.map((p) => ({ locale, slug: p.slug })));
}

export const dynamicParams = false;

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string; slug: string }>;
}): Promise<Metadata> {
  const { locale, slug } = await params;
  const product = getProduct(slug);
  if (!isLocale(locale) || !product) return {};
  const dict = getDictionary(locale);
  return buildMetadata({
    locale,
    title: `${product.name} — ${dict.common.price} ${dict.common.currency}`,
    description: localized(product.description, locale),
    pathsByLocale: samePath(`${ROUTES.product}/${product.slug}`),
  });
}

export default async function Page({ params }: { params: Promise<{ locale: string; slug: string }> }) {
  const { locale, slug } = await params;
  const product = getProduct(slug);
  if (!isLocale(locale) || !product) notFound();

  const dict = getDictionary(locale);
  const category = getCategory(product.category);
  const url = absolute(localizedPath(locale, `${ROUTES.product}/${product.slug}`));

  return (
    <>
      <ProductView product={product} />
      <ProductJsonLd
        name={product.name}
        description={localized(product.description, locale)}
        url={url}
        price={fromPrice(product)}
        inStock={product.inStock}
        category={category ? localized(category.name, locale) : ''}
      />
      <BreadcrumbJsonLd
        items={[
          { name: dict.nav.home, url: absolute(route(locale, 'home')) },
          { name: dict.nav.shop, url: absolute(route(locale, 'shop')) },
          { name: product.name, url },
        ]}
      />
    </>
  );
}
