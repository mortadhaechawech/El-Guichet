import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { CategoryView } from '@/views/CategoryView';
import { PREFIXED_LOCALES, ROUTES, isLocale, localizedPath } from '@/i18n';
import { categories, getCategoryBySlug, localized, productsInCategory } from '@/lib/catalog';
import { absolute, buildMetadata, categoryMeta, samePath } from '@/lib/seo';
import { ItemListJsonLd } from '@/components/seo/JsonLd';

export function generateStaticParams() {
  return PREFIXED_LOCALES.flatMap((locale) => categories.map((c) => ({ locale, slug: c.slug })));
}

export const dynamicParams = false;

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string; slug: string }>;
}): Promise<Metadata> {
  const { locale, slug } = await params;
  const category = getCategoryBySlug(slug);
  if (!isLocale(locale) || !category) return {};
  const meta = categoryMeta(locale, category);
  return buildMetadata({
    locale,
    title: meta.title,
    description: meta.description,
    pathsByLocale: samePath(`${ROUTES.category}/${category.slug}`),
    ogImage: `/og/categorie-${category.slug}.png`,
  });
}

export default async function Page({ params }: { params: Promise<{ locale: string; slug: string }> }) {
  const { locale, slug } = await params;
  const category = getCategoryBySlug(slug);
  if (!isLocale(locale) || !category) notFound();

  const url = absolute(localizedPath(locale, `${ROUTES.category}/${category.slug}`));

  return (
    <>
      <CategoryView category={category} />
      <ItemListJsonLd
        name={localized(category.name, locale)}
        url={url}
        items={productsInCategory(category.id).map((p) => ({
          name: localized(p.name, locale),
          url: absolute(localizedPath(locale, `${ROUTES.product}/${p.slug}`)),
        }))}
      />
    </>
  );
}
