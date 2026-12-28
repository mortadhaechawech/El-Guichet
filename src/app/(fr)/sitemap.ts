import type { MetadataRoute } from 'next';
import { LOCALES, LOCALE_META, ROUTES, localizedPath, type Locale } from '@/i18n';
import { categories, listedProducts, promoProducts } from '@/lib/catalog';
import { GUIDES } from '@/data/guides';
import { LEGAL_UPDATED } from '@/data/legal';
import LASTMOD from '@/data/lastmod.json';
import { absolute } from '@/lib/seo';

/**
 * When each page's content last really changed, from git — see
 * scripts/build-lastmod.mjs. A key it does not hold yields no `lastmod`, which
 * is the right answer: Google ignores a lastmod it finds unreliable, and one
 * invented date would discredit the accurate ones alongside it.
 */
const changed = (key: string): string | undefined => (LASTMOD as Record<string, string>)[key];

/** Required with `output: 'export'`: emit this once at build time, as a file. */
export const dynamic = 'force-static';

/**
 * Every page, in every locale, each with the full hreflang set.
 *
 * `/design` is deliberately absent: it is a working reference, not a page for
 * visitors, and it is marked `noindex`.
 */
export default function sitemap(): MetadataRoute.Sitemap {
  const paths: { path: string; priority: number; changeFrequency: MetadataRoute.Sitemap[number]['changeFrequency']; lastModified?: string }[] = [
    { path: ROUTES.home, priority: 1, changeFrequency: 'weekly', lastModified: changed('home') },
    { path: ROUTES.shop, priority: 0.9, changeFrequency: 'weekly', lastModified: changed('shop') },
    { path: ROUTES.howItWorks, priority: 0.7, changeFrequency: 'monthly', lastModified: changed('howItWorks') },
    { path: ROUTES.payment, priority: 0.7, changeFrequency: 'monthly', lastModified: changed('payment') },
    // Listed only while it has something on it; an empty deals page is a thin
    // page, and asking Google to crawl one weekly is asking for nothing.
    ...(promoProducts().length
      ? [{ path: ROUTES.promos, priority: 0.8, changeFrequency: 'daily' as const, lastModified: changed('promos') }]
      : []),
    { path: ROUTES.guides, priority: 0.6, changeFrequency: 'weekly', lastModified: changed('guides') },
    { path: ROUTES.faq, priority: 0.6, changeFrequency: 'monthly', lastModified: changed('faq') },
    { path: ROUTES.contact, priority: 0.5, changeFrequency: 'yearly', lastModified: changed('contact') },
    { path: ROUTES.terms, priority: 0.3, changeFrequency: 'yearly', lastModified: LEGAL_UPDATED },
    { path: ROUTES.refund, priority: 0.3, changeFrequency: 'yearly', lastModified: LEGAL_UPDATED },
    { path: ROUTES.privacy, priority: 0.3, changeFrequency: 'yearly', lastModified: LEGAL_UPDATED },
    ...categories.map((c) => ({
      path: `${ROUTES.category}/${c.slug}`,
      priority: 0.85,
      changeFrequency: 'weekly' as const,
      lastModified: changed(`category:${c.slug}`),
    })),
    ...listedProducts.map((p) => ({
      path: `${ROUTES.product}/${p.slug}`,
      priority: 0.8,
      changeFrequency: 'weekly' as const,
      lastModified: changed(`product:${p.slug}`),
    })),
    ...GUIDES.map((g) => ({
      path: `${ROUTES.guides}/${g.slug}`,
      priority: 0.6,
      changeFrequency: 'monthly' as const,
      lastModified: g.updated ?? g.published,
    })),
  ];

  const languagesFor = (path: string) =>
    Object.fromEntries(LOCALES.map((l) => [LOCALE_META[l].hreflang, absolute(localizedPath(l, path))]));

  return paths.flatMap((entry) =>
    LOCALES.map((locale: Locale) => ({
      url: absolute(localizedPath(locale, entry.path)),
      lastModified: entry.lastModified ? new Date(entry.lastModified) : undefined,
      changeFrequency: entry.changeFrequency,
      priority: entry.priority,
      alternates: { languages: languagesFor(entry.path) },
    })),
  );
}
