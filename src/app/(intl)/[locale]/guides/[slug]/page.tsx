import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { GuideView } from '@/views/GuideView';
import { GUIDES, getGuide } from '@/data/guides';
import { getGuideBody } from '@/content/guides/registry';
import { PREFIXED_LOCALES, ROUTES, getDictionary, isLocale, localizedPath, route } from '@/i18n';
import { absolute, buildMetadata, samePath } from '@/lib/seo';
import { ArticleJsonLd, BreadcrumbJsonLd } from '@/components/seo/JsonLd';

export function generateStaticParams() {
  return PREFIXED_LOCALES.flatMap((locale) => GUIDES.map((g) => ({ locale, slug: g.slug })));
}

export const dynamicParams = false;

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string; slug: string }>;
}): Promise<Metadata> {
  const { locale, slug } = await params;
  const guide = getGuide(slug);
  if (!isLocale(locale) || !guide) return {};
  return buildMetadata({
    locale,
    title: guide.title[locale],
    description: guide.excerpt[locale],
    pathsByLocale: samePath(`${ROUTES.guides}/${guide.slug}`),
    type: 'article',
  });
}

export default async function Page({ params }: { params: Promise<{ locale: string; slug: string }> }) {
  const { locale, slug } = await params;
  const guide = getGuide(slug);
  if (!isLocale(locale) || !guide) notFound();
  const Body = getGuideBody(slug, locale);
  if (!Body) notFound();

  const dict = getDictionary(locale);
  const url = absolute(localizedPath(locale, `${ROUTES.guides}/${guide.slug}`));

  return (
    <>
      <GuideView guide={guide}>
        <Body />
      </GuideView>
      <ArticleJsonLd
        headline={guide.title[locale]}
        description={guide.excerpt[locale]}
        url={url}
        datePublished={guide.published}
        dateModified={guide.updated}
        image={`/og/${locale}.png`}
      />
      <BreadcrumbJsonLd
        items={[
          { name: dict.nav.home, url: absolute(route(locale, 'home')) },
          { name: dict.nav.guides, url: absolute(route(locale, 'guides')) },
          { name: guide.title[locale], url },
        ]}
      />
    </>
  );
}
