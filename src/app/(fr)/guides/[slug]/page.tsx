import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { GuideView } from '@/views/GuideView';
import { GUIDES, getGuide } from '@/data/guides';
import { getGuideBody } from '@/content/guides/registry';
import { ROUTES, getDictionary, localizedPath, route } from '@/i18n';
import { absolute, buildMetadata, samePath } from '@/lib/seo';
import { ArticleJsonLd, BreadcrumbJsonLd } from '@/components/seo/JsonLd';

export function generateStaticParams() {
  return GUIDES.map((g) => ({ slug: g.slug }));
}

export const dynamicParams = false;

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const guide = getGuide(slug);
  if (!guide) return {};
  return buildMetadata({
    locale: 'fr',
    title: guide.title.fr,
    description: guide.excerpt.fr,
    pathsByLocale: samePath(`${ROUTES.guides}/${guide.slug}`),
    type: 'article',
  });
}

export default async function Page({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const guide = getGuide(slug);
  const Body = getGuideBody(slug, 'fr');
  if (!guide || !Body) notFound();

  const dict = getDictionary('fr');
  const url = absolute(localizedPath('fr', `${ROUTES.guides}/${guide.slug}`));

  return (
    <>
      <GuideView guide={guide}>
        <Body />
      </GuideView>
      <ArticleJsonLd
        headline={guide.title.fr}
        description={guide.excerpt.fr}
        url={url}
        datePublished={guide.published}
        dateModified={guide.updated}
        image="/og/fr.png"
      />
      <BreadcrumbJsonLd
        items={[
          { name: dict.nav.home, url: absolute(route('fr', 'home')) },
          { name: dict.nav.guides, url: absolute(route('fr', 'guides')) },
          { name: guide.title.fr, url },
        ]}
      />
    </>
  );
}
