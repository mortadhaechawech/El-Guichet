import type { Metadata } from 'next';
import { SITE } from '@/config';
import { DEFAULT_LOCALE, LOCALES, LOCALE_META, localizedPath, type Locale } from '@/i18n';

/** Absolute URL for a site-relative path. */
export const absolute = (path: string) => new URL(path, SITE.url).toString();

/**
 * Builds canonical + hreflang for one page in one locale.
 * `path` is the locale-less route, e.g. `/boutique`.
 */
export function alternates(locale: Locale, pathsByLocale: Record<Locale, string>) {
  const languages: Record<string, string> = {};
  for (const l of LOCALES) languages[LOCALE_META[l].hreflang] = absolute(localizedPath(l, pathsByLocale[l]));
  languages['x-default'] = absolute(localizedPath(DEFAULT_LOCALE, pathsByLocale[DEFAULT_LOCALE]));
  return { canonical: absolute(localizedPath(locale, pathsByLocale[locale])), languages };
}

export function buildMetadata({
  locale,
  title,
  description,
  pathsByLocale,
  ogImage,
  type = 'website',
  noIndex = false,
}: {
  locale: Locale;
  title: string;
  description: string;
  pathsByLocale: Record<Locale, string>;
  /** Defaults to the locale's own card, `/og/<locale>.png`. */
  ogImage?: string;
  type?: 'website' | 'article';
  noIndex?: boolean;
}): Metadata {
  const alt = alternates(locale, pathsByLocale);
  const image = absolute(ogImage ?? `/og/${locale}.png`);
  return {
    title,
    description,
    alternates: alt,
    robots: noIndex ? { index: false, follow: false } : undefined,
    openGraph: {
      type,
      title,
      description,
      url: alt.canonical,
      siteName: SITE.name,
      locale: SITE.locale[locale],
      images: [{ url: image, width: 1200, height: 630, alt: title }],
    },
    twitter: { card: 'summary_large_image', title, description, images: [image] },
  };
}

/** Same path in every locale — the common case. */
export const samePath = (p: string): Record<Locale, string> => ({ fr: p, ar: p, en: p });
