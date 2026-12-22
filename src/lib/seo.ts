import { withMethods } from '@/lib/payments';
import type { Metadata } from 'next';
import { SITE, VERIFICATION } from '@/config';
import { DEFAULT_LOCALE, LOCALES, LOCALE_META, localizedPath, type Locale } from '@/i18n';
import { CATEGORY_META, PAGE_META, PRODUCT_META, type MetaCopy, type PageId } from '@/data/seo';
import { localized, type Category, type Product } from '@/lib/catalog';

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

/**
 * Ownership-verification tags for Google Search Console and Bing.
 *
 * Emitted on every page from the root layouts. Google only reads the one on
 * the URL you submit, but a site-wide tag survives you verifying a different
 * page later, and costs one short line of HTML.
 *
 * Returns undefined when neither token is set, so Next emits nothing at all
 * rather than an empty `verification` object.
 */
export function verificationMeta(): Metadata['verification'] {
  const google = VERIFICATION.google ?? undefined;
  // Bing's tag name is literally `msvalidate.01`; Next has no named slot for
  // it, so it goes through `other`.
  const other = VERIFICATION.bing ? { 'msvalidate.01': VERIFICATION.bing } : undefined;
  if (!google && !other) return undefined;
  return { ...(google ? { google } : {}), ...(other ? { other } : {}) };
}

/* ------------------------------------------------------------------ *
 * Search copy
 *
 * The strings live in src/data/seo.ts. These three helpers are the only
 * way a page should obtain a title or a description, so that a page added
 * later cannot quietly fall back to its on-page heading.
 * ------------------------------------------------------------------ */

/** Meta for a page with a fixed route. */
export const pageMeta = (locale: Locale, id: PageId): MetaCopy =>
  applyMethods(PAGE_META[id][locale], locale);

/** Meta for a category page, which always has hand-written copy. */
/**
 * Copy is written with a `{paiements}` placeholder instead of the method names,
 * so a title never advertises a way to pay that is switched off.
 */
function applyMethods(copy: MetaCopy, locale: Locale): MetaCopy {
  return {
    ...copy,
    title: withMethods(copy.title, locale),
    description: withMethods(copy.description, locale),
  };
}

export function categoryMeta(locale: Locale, category: Category): MetaCopy {
  const written = CATEGORY_META[category.id]?.[locale];
  if (written) return applyMethods(written, locale);
  // A category added without copy still gets something specific rather than
  // the site-wide default.
  const name = localized(category.name, locale);
  const fallback: Record<Locale, MetaCopy> = {
    fr: { title: `${name} en Tunisie, payés en dinars`, description: localized(category.description, locale) },
    ar: { title: `${name} في تونس بالدينار`, description: localized(category.description, locale) },
    en: { title: `${name} in Tunisia, paid in dinars`, description: localized(category.description, locale) },
  };
  return applyMethods(fallback[locale], locale);
}

/**
 * Meta for a product page.
 *
 * Hand-written copy wins. The fallback is for a product added from /admin:
 * it is generic but still carries the two qualifiers every Tunisian query
 * uses — the country and the currency — so a new product is findable the day
 * it goes live, and can be given its own copy afterwards.
 */
export function productMeta(locale: Locale, product: Product): MetaCopy {
  const written = PRODUCT_META[product.slug]?.[locale];
  if (written) return applyMethods(written, locale);
  const name = localized(product.name, locale);
  const gift = product.activationMethod === 'gift-card-code';
  const fallback: Record<Locale, MetaCopy> = {
    fr: {
      title: `${name} en Tunisie, payé en dinars`,
      description: gift
        ? `Code ${name} officiel livré contre un paiement en dinars tunisiens par D17, Flouci, virement ou Wafacash.`
        : `${name} réglé en dinars tunisiens par D17, Flouci, virement ou Wafacash, activé sur votre propre compte.`,
    },
    ar: {
      title: `${name} في تونس بالدينار`,
      description: gift
        ? `كود ${name} رسمي يتسلّم مقابل خلاص بالدينار التونسي عبر D17 أو Flouci أو تحويل بنكي أو Wafacash.`
        : `${name} يتخلّص بالدينار التونسي عبر D17 أو Flouci أو تحويل بنكي أو Wafacash، ويتفعّل على حسابك الشخصي.`,
    },
    en: {
      title: `${name} in Tunisia, paid in dinars`,
      description: gift
        ? `An official ${name} code delivered against a Tunisian dinar payment with D17, Flouci, bank transfer or Wafacash.`
        : `${name} paid in Tunisian dinars with D17, Flouci, bank transfer or Wafacash, activated on your own account.`,
    },
  };
  return applyMethods(fallback[locale], locale);
}
