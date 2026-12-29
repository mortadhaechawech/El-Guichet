import fr from './fr.json';
import ar from './ar.json';
import en from './en.json';

export const LOCALES = ['fr', 'ar', 'en'] as const;
export type Locale = (typeof LOCALES)[number];

/** French is the default and is served at the site root, with no prefix. */
export const DEFAULT_LOCALE: Locale = 'fr';

/** Locales that get a URL prefix (`/ar/...`, `/en/...`). */
export const PREFIXED_LOCALES = LOCALES.filter((l) => l !== DEFAULT_LOCALE);

export const LOCALE_META: Record<Locale, { label: string; nativeLabel: string; dir: 'ltr' | 'rtl'; htmlLang: string; hreflang: string }> = {
  fr: { label: 'Français', nativeLabel: 'Français', dir: 'ltr', htmlLang: 'fr', hreflang: 'fr' },
  ar: { label: 'Arabic', nativeLabel: 'العربية', dir: 'rtl', htmlLang: 'ar', hreflang: 'ar' },
  en: { label: 'English', nativeLabel: 'English', dir: 'ltr', htmlLang: 'en', hreflang: 'en' },
};

const DICTS = { fr, ar, en } as const;
export type Dictionary = typeof fr;

export function getDictionary(locale: Locale): Dictionary {
  return DICTS[locale] as Dictionary;
}

/** `t(dict, 'home.hero.title')` — dot path lookup, falls back to the key. */
export function translate(dict: Dictionary, path: string): string {
  const v = path.split('.').reduce<unknown>((acc, k) => (acc && typeof acc === 'object' ? (acc as Record<string, unknown>)[k] : undefined), dict);
  return typeof v === 'string' ? v : path;
}

/** Prefixes an app-relative path with the locale segment. */
export function localizedPath(locale: Locale, path: string): string {
  const clean = path === '/' ? '/' : `/${path.replace(/^\/|\/$/g, '')}/`;
  return locale === DEFAULT_LOCALE ? clean : `/${locale}${clean === '/' ? '/' : clean}`;
}

export function isLocale(v: string): v is Locale {
  return (LOCALES as readonly string[]).includes(v);
}

/**
 * Route slugs.
 *
 * One slug set for every language, so a page has exactly one path per locale
 * and the language switcher can always stay on the same page. French is the
 * default language of the shop, so the French wording is the canonical one.
 */
export const ROUTES = {
  home: '/',
  shop: '/boutique',
  product: '/boutique',
  /** A real, indexable page per category — not a `?c=` filter on the shop. */
  category: '/boutique/categorie',
  howItWorks: '/comment-ca-marche',
  payment: '/moyens-de-paiement',
  guides: '/guides',
  /** Only linked from the menu while at least one product is on offer. */
  promos: '/promotions',
  faq: '/faq',
  contact: '/contact',
  terms: '/conditions',
  refund: '/remboursement',
  privacy: '/confidentialite',
  /** The cart. Static like every other page — it reads localStorage, nothing else. */
  cart: '/panier',
  design: '/design',
} as const;

export type RouteKey = keyof typeof ROUTES;

/** The canonical path for a route in a locale. */
export function route(locale: Locale, key: RouteKey, ...rest: string[]): string {
  const base = ROUTES[key];
  const suffix = rest.length ? `/${rest.join('/')}` : '';
  return localizedPath(locale, `${base}${suffix}`);
}

/** The locale-less path, for building hreflang sets. */
export function rawPath(key: RouteKey, ...rest: string[]): string {
  const base = ROUTES[key];
  return rest.length ? `${base}/${rest.join('/')}` : base;
}
