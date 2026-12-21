import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { ProductView } from '@/views/ProductView';
import { ROUTES, getDictionary, localizedPath, route } from '@/i18n';
import { fromPrice, getCategory, getProduct, localized, products } from '@/lib/catalog';
import { absolute, buildMetadata, samePath } from '@/lib/seo';
import { BreadcrumbJsonLd, ProductJsonLd } from '@/components/seo/JsonLd';

export function generateStaticParams() {
  return products.map((p) => ({ slug: p.slug }));
}

export const dynamicParams = false;

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const product = getProduct(slug);
  if (!product) return {};
  const dict = getDictionary('fr');
  return buildMetadata({
    locale: 'fr',
    title: `${product.name} — ${dict.common.price} ${dict.common.currency}`,
    description: localized(product.description, 'fr'),
    pathsByLocale: samePath(`${ROUTES.product}/${product.slug}`),
  });
}

export default async function Page({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const product = getProduct(slug);
  if (!product) notFound();

  const dict = getDictionary('fr');
  const category = getCategory(product.category);
  const url = absolute(localizedPath('fr', `${ROUTES.product}/${product.slug}`));

  return (
    <>
      <ProductView product={product} />
      <ProductJsonLd
        name={product.name}
        description={localized(product.description, 'fr')}
        url={url}
        price={fromPrice(product)}
        inStock={product.inStock}
        category={category ? localized(category.name, 'fr') : ''}
      />
      <BreadcrumbJsonLd
        items={[
          { name: dict.nav.home, url: absolute(route('fr', 'home')) },
          { name: dict.nav.shop, url: absolute(route('fr', 'shop')) },
          { name: product.name, url },
        ]}
      />
    </>
  );
}
