import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { ProductView } from '@/views/ProductView';
import { ROUTES, localizedPath } from '@/i18n';
import { fromPrice, getCategory, getProduct, isListable, localized, products } from '@/lib/catalog';
import { absolute, buildMetadata, productMeta, samePath } from '@/lib/seo';
import { FaqJsonLd, ProductJsonLd } from '@/components/seo/JsonLd';
import { PRODUCT_CONTENT } from '@/data/productContent';

export function generateStaticParams() {
  return products.map((p) => ({ slug: p.slug }));
}

export const dynamicParams = false;

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const product = getProduct(slug);
  if (!product) return {};
  const meta = productMeta('fr', product);
  return buildMetadata({
    locale: 'fr',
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

export default async function Page({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const product = getProduct(slug);
  if (!product) notFound();

  const category = getCategory(product.category);
  const url = absolute(localizedPath('fr', `${ROUTES.product}/${product.slug}`));

  return (
    <>
      <ProductView product={product} />
      <ProductJsonLd
        name={localized(product.name, 'fr')}
        description={localized(product.description, 'fr')}
        url={url}
        image={`/og/produit-${product.slug}.png`}
        price={fromPrice(product)}
        stock={product.stock}
        warranty={product.warranty}
        category={category ? localized(category.name, 'fr') : ''}
      />
      {/*
        FAQPage, emitted from the route rather than the view: ProductView is a
        client component, and structured data belongs with the page’s other
        head-level output. Absent when the product carries no FAQ.
      */}
      {PRODUCT_CONTENT[product.slug]?.faq.length ? (
        <FaqJsonLd
          items={PRODUCT_CONTENT[product.slug]!.faq.map((item) => ({ q: item.q['fr'], a: item.a['fr'] }))}
        />
      ) : null}
    </>
  );
}
