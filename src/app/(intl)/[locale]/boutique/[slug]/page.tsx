import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { ProductView } from '@/views/ProductView';
import { PREFIXED_LOCALES, ROUTES, isLocale, localizedPath } from '@/i18n';
import { fromPrice, getCategory, getProduct, isListable, localized, products } from '@/lib/catalog';
import { absolute, buildMetadata, samePath, productMeta } from '@/lib/seo';
import { ProductJsonLd } from '@/components/seo/JsonLd';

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
  const meta = productMeta(locale, product);
  return buildMetadata({
    locale,
    title: meta.title,
    description: meta.description,
    pathsByLocale: samePath(`${ROUTES.product}/${product.slug}`),
    ogImage: `/og/produit-${product.slug}.png`,
    // Unlisted for want of a price: the page still answers 200 so no link
    // breaks, but Google is told to drop it rather than index a product
    // nobody can order. It comes back the moment a price is saved.
    noIndex: !isListable(product),
  });
}

export default async function Page({ params }: { params: Promise<{ locale: string; slug: string }> }) {
  const { locale, slug } = await params;
  const product = getProduct(slug);
  if (!isLocale(locale) || !product) notFound();

  const category = getCategory(product.category);
  const url = absolute(localizedPath(locale, `${ROUTES.product}/${product.slug}`));

  return (
    <>
      <ProductView product={product} />
      <ProductJsonLd
        name={localized(product.name, locale)}
        description={localized(product.description, locale)}
        url={url}
        image={`/og/produit-${product.slug}.png`}
        price={fromPrice(product)}
        stock={product.stock}
        warranty={product.warranty}
        category={category ? localized(category.name, locale) : ''}
      />
    </>
  );
}
