import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { CategoryView } from '@/views/CategoryView';
import { ROUTES, localizedPath } from '@/i18n';
import { categories, getCategoryBySlug, localized, productsInCategory } from '@/lib/catalog';
import { absolute, buildMetadata, categoryMeta, samePath } from '@/lib/seo';
import { ItemListJsonLd } from '@/components/seo/JsonLd';

export function generateStaticParams() {
  return categories.map((c) => ({ slug: c.slug }));
}

export const dynamicParams = false;

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const category = getCategoryBySlug(slug);
  if (!category) return {};
  const meta = categoryMeta('fr', category);
  return buildMetadata({
    locale: 'fr',
    title: meta.title,
    description: meta.description,
    pathsByLocale: samePath(`${ROUTES.category}/${category.slug}`),
    ogImage: `/og/categorie-${category.slug}.png`,
  });
}

export default async function Page({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const category = getCategoryBySlug(slug);
  if (!category) notFound();

  const url = absolute(localizedPath('fr', `${ROUTES.category}/${category.slug}`));

  return (
    <>
      <CategoryView category={category} />
      <ItemListJsonLd
        name={localized(category.name, 'fr')}
        url={url}
        items={productsInCategory(category.id).map((p) => ({
          name: localized(p.name, 'fr'),
          url: absolute(localizedPath('fr', `${ROUTES.product}/${p.slug}`)),
        }))}
      />
    </>
  );
}
