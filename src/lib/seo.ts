import { withMethods } from '@/lib/payments';
import type { Metadata } from 'next';
import { SITE, VERIFICATION } from '@/config';
import { DEFAULT_LOCALE, LOCALES, LOCALE_META, localizedPath, type Locale } from '@/i18n';
import { CATEGORY_META, PAGE_META, PRODUCT_META, type MetaCopy, type PageId } from '@/data/seo';
import { PRODUCT_CONTENT } from '@/data/productContent';
import { fromPrice, localized, type ActivationMethod, type Category, type Product } from '@/lib/catalog';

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

/**
 * How wide a `<title>` may be before Google cuts it. Google measures pixels,
 * not characters, and the cut lands near 60 Latin characters.
 */
const TITLE_LIMIT = 60;

/** ` · elGuichet`, the suffix the layouts append through `title.template`. */
const BRAND_SUFFIX = ` · ${SITE.name}`;

/**
 * Appends the brand to a page title, but only while it fits.
 *
 * The layouts add ` · elGuichet` to every title through Next's
 * `title.template`. Twelve characters is cheap on `Payer ChatGPT Plus en
 * Tunisie, en dinars` and ruinous on the longest guide titles, where the cut
 * fell inside the brand and the result read `… et ses limites · elGui`. Worse,
 * on a title already at the limit the suffix pushes the keywords themselves
 * out of the visible part.
 *
 * So the suffix is earned, not automatic: a title that would overflow with it
 * goes out alone, as `title.absolute`, which bypasses the template. Google
 * often appends the site name itself anyway, and a whole headline beats a
 * truncated one with half a brand hanging off it.
 */
function withBrand(title: string): Metadata['title'] {
  return title.length + BRAND_SUFFIX.length <= TITLE_LIMIT ? title : { absolute: title };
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
    title: withBrand(title),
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

/**
 * The product page's <h1>, and the <title> it shares.
 *
 * One shape for every product — "<Name> en Tunisie, payé en dinars" — because
 * that is the phrase the searches actually take: "<produit> tunisie",
 * "abonnement <produit> tunisie", "<produit> prix tunisie". The page's own
 * copy carries what makes it different; the heading carries what makes it
 * findable, and the two do not have to be the same job.
 */
export function productHeading(locale: Locale, product: Product): string {
  // An explicit heading wins: the generated line below only agrees for a
  // masculine singular name.
  const override = PRODUCT_CONTENT[product.slug]?.heading;
  if (override) return override[locale];
  // A trailing qualifier in brackets — "Netflix (votre compte)", "Canva Pro
  // (personnel)" — exists to tell two shop entries apart, not because anyone
  // searches for it. Kept in the card, the breadcrumb and the WhatsApp message;
  // dropped here, where it would read as "Netflix (votre compte) en Tunisie".
  const name = localized(product.name, locale).replace(/\s*\([^)]*\)\s*$/, '');
  return {
    fr: `${name} en Tunisie, payé en dinars`,
    ar: `${name} في تونس، مخلّص بالدينار`,
    en: `${name} in Tunisia, paid in dinars`,
  }[locale];
}

/**
 * A delivery time the owner typed in /admin opens with its own preposition in
 * some of the catalogue ("Sous 24 heures", "في أقل من 24 ساعة") and not in the
 * rest ("1 à 6 heures"). The written copy used to supply one itself, which gave
 * "posé sur votre compte en Sous 24 heures" in French and the doubled "في في
 * أقل من 24 ساعة" in Arabic. The copy now writes a bare `{delai}` and this adds
 * the preposition only where the value lacks one, so either habit reads right
 * and the owner can keep editing these strings freely.
 */
const DELIVERY_LEAD: Record<Locale, RegExp> = {
  fr: /^(sous|en|dans|d’ici|moins de)\b/i,
  ar: /^(في|خلال|من|تحت)\s/,
  en: /^(within|in|under|less than)\b/i,
};

/** Prefixed when the value opens with none of the above. */
const DELIVERY_PREPOSITION: Record<Locale, string> = { fr: 'en ', ar: 'في ', en: 'within ' };

function deliveryPhrase(delay: string, locale: Locale): string {
  const value = delay.trim();
  if (!value) return '';
  if (!DELIVERY_LEAD[locale].test(value)) return DELIVERY_PREPOSITION[locale] + value;
  // Already a phrase. Arabic has no capitals; the other two land mid-sentence,
  // so "Sous 24 heures" has to lose its capital.
  return locale === 'ar' ? value : value.charAt(0).toLowerCase() + value.slice(1);
}

/**
 * Fills `{prix}` and `{delai}` in written copy from the catalogue.
 *
 * The brief asks every description to carry the real price and the real
 * delivery time. Writing either into the string would freeze it: the owner sets
 * prices in /admin, and a description still boasting last month's figure is
 * worse than none. `{prix}` is the cheapest plan's price, the same "from"
 * figure the card and the Offer already advertise.
 */
function applyProduct(copy: MetaCopy, locale: Locale, product: Product): MetaCopy {
  const price = fromPrice(product);
  const delay = deliveryPhrase(localized(product.deliveryTime, locale), locale);
  const fill = (text: string) =>
    text.replace(/\{prix\}/g, price === null ? '' : String(price)).replace(/\{delai\}/g, delay);
  return { title: fill(copy.title), description: fill(copy.description) };
}

export function productMeta(locale: Locale, product: Product): MetaCopy {
  const written = PRODUCT_META[product.slug]?.[locale];
  if (written) return applyMethods(applyProduct(written, locale, product), locale);
  const name = localized(product.name, locale);
  // Three activation methods are published, so a gift/not-gift branch would
  // describe a download-panel page as "activated on your own account", which
  // is false.
  const method = product.activationMethod;
  const pay = {
    fr: 'en dinars tunisiens par D17, Flouci, virement ou Wafacash',
    ar: 'بالدينار التونسي عبر D17 أو Flouci أو تحويل بنكي أو Wafacash',
    en: 'in Tunisian dinars with D17, Flouci, bank transfer or Wafacash',
  };
  const describe: Record<Locale, Record<ActivationMethod, string>> = {
    fr: {
      'gift-card-code': `Code ${name} officiel livré contre un paiement ${pay.fr}.`,
      'own-account': `${name} réglé ${pay.fr}, activé sur votre propre compte.`,
      credentials: `${name} réglé ${pay.fr} : vos identifiants de connexion vous sont envoyés.`,
      'download-panel': `${name} réglé ${pay.fr} : accès à un panneau de téléchargement à votre nom, avec un quota quotidien.`,
    },
    ar: {
      'gift-card-code': `كود ${name} رسمي يتسلّم مقابل خلاص ${pay.ar}.`,
      'own-account': `${name} يتخلّص ${pay.ar}، ويتفعّل على حسابك الشخصي.`,
      credentials: `${name} يتخلّص ${pay.ar}: بيانات الدخول تُرسل إليك.`,
      'download-panel': `${name} يتخلّص ${pay.ar}: لوحة تحميل باسمك، بسقف يومي.`,
    },
    en: {
      'gift-card-code': `An official ${name} code delivered against a payment ${pay.en}.`,
      'own-account': `${name} paid ${pay.en}, activated on your own account.`,
      credentials: `${name} paid ${pay.en}: your login details are sent to you.`,
      'download-panel': `${name} paid ${pay.en}: a download panel in your name, with a daily quota.`,
    },
  };
  const fallback: Record<Locale, MetaCopy> = {
    fr: {
      title: `${name} en Tunisie, payé en dinars`,
      description: describe.fr[method],
    },
    ar: {
      title: `${name} في تونس بالدينار`,
      description: describe.ar[method],
    },
    en: {
      title: `${name} in Tunisia, paid in dinars`,
      description: describe.en[method],
    },
  };
  return applyMethods(fallback[locale], locale);
}
