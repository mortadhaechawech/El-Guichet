import productsJson from '@/data/products.json';
import categoriesJson from '@/data/categories.json';
import type { Locale } from '@/i18n';

/**
 * Availability, as three states rather than a yes/no.
 *
 * Every product used to say "En stock", because the only other value a boolean
 * offered was "Rupture", and nothing in between. "on-request" covers what this
 * shop actually does for a slow supply — the order is taken, the delay is
 * agreed on WhatsApp — without either promising immediate delivery or turning
 * the customer away.
 */
export type StockStatus = 'in' | 'out' | 'on-request';

/**
 * A commercial guarantee: how long we undertake to put a subscription back in
 * working order. A product without one advertises nothing — there is no
 * "0 mois" and no empty badge, because a guarantee shown is a guarantee owed.
 */
export type Warranty = { value: number; unit: 'day' | 'month' };

/**
 * The duration in words. Not a template: Arabic marks one, two, a few (3-10)
 * and many (11+) with different forms, and "6 شهر" reads as broken to a native
 * speaker. French "mois" is invariable where "jour" is not.
 */
export function warrantyDuration(w: Warranty, locale: Locale): string {
  const n = w.value;
  if (locale === 'ar') {
    if (n === 1) return w.unit === 'month' ? 'شهر واحد' : 'يوم واحد';
    if (n === 2) return w.unit === 'month' ? 'شهران' : 'يومان';
    if (n <= 10) return `${n} ${w.unit === 'month' ? 'أشهر' : 'أيام'}`;
    return `${n} ${w.unit === 'month' ? 'شهرًا' : 'يومًا'}`;
  }
  if (locale === 'en') return `${n} ${w.unit}${n > 1 ? 's' : ''}`;
  return w.unit === 'month' ? `${n} mois` : `${n} jour${n > 1 ? 's' : ''}`;
}

/** Whether the one-click order button makes sense for this product. */
export function isOrderable(stock: StockStatus): boolean {
  return stock !== 'out';
}

export type Localized = { fr: string; ar: string; en: string };

/**
 * How the thing we sell actually reaches the buyer.
 *
 * `download-panel` is the fourth, and it exists because four products were
 * described as a subscription "on your own account" when the supplier
 * delivers no account at all: a private download panel keyed to the buyer's
 * e-mail, with a daily quota. Folding that into `own-account` told people
 * they would own something they do not, and folding it into `credentials`
 * promised login details for the brand's own service. It needed its own name.
 */
export type ActivationMethod = 'own-account' | 'gift-card-code' | 'credentials' | 'download-panel';

export type Badge = 'bestseller' | 'new' | 'promo' | null;

export type Plan = {
  label: Localized;
  /** 0 for one-off purchases (a gift card value, a one-time fee). */
  durationMonths: number;
  /** 0 means "not published yet" — the UI shows "price on request". */
  priceTND: number;
  oldPriceTND?: number;
  /**
   * What this formula costs us at the supplier, in dinars. Private.
   *
   * It lives on the plan and not on the product because the cost follows the
   * duration: Freepik is 15 DT a month and 70 DT a year, and a single figure
   * per product could express neither.
   *
   * It never reaches a visitor. `scripts/build-catalog.mjs` copies an explicit
   * list of fields into `src/data/products.json`, and this one is not on it, so
   * the public bundle cannot carry it even by accident — the omission is the
   * safeguard, and `npm run test:prix` fails if it ever appears. The admin
   * reads it straight from `content/products/*.json` through the authenticated
   * GitHub API, which is the only place it exists.
   */
  purchaseCost?: number;
};

export type Product = {
  id: string;
  slug: string;
  /**
   * Translated, like `description`.
   *
   * It was a single string until seven of the twenty names turned out to carry
   * a French word — "Carte cadeau Google Play", "Netflix (votre compte)" — which
   * then appeared untranslated inside Arabic and English pages and WhatsApp
   * messages. Stripping the qualifier was not an option: "Carte cadeau Google
   * Play" and "Frais développeur Google Play" would both have become
   * "Google Play".
   */
  name: Localized;
  category: string;
  description: Localized;
  plans: Plan[];
  deliveryTime: Localized;
  activationMethod: ActivationMethod;
  stock: StockStatus;
  badge: Badge;
  /**
   * The region a code is valid in, written as it should appear: "USA · USD".
   * Only a card product needs one, and only the owner knows it, so nothing is
   * guessed here — left empty the badge simply does not appear on the art.
   */
  region: string | null;
  featured: boolean;
  /** Hidden products stay in the repo and in the CMS, but never reach the site. */
  hidden: boolean;
  icon: string;
  accentColor: string;
  /** Position in the shop. Lower comes first. Set in the CMS. */
  order: number;
  /** Optional uploaded image, served from /uploads. Takes precedence over everything. */
  image?: string;
  /** Absent means no guarantee is advertised for this product. */
  warranty?: Warranty;
  /** True while no plan of this product carries a price. Derived at build time. */
  priceTodo?: boolean;
  /**
   * True when the single plan is a quote, not a price we failed to fill in.
   * `paiement-cloud-hebergement-domaine` is billed on the customer's own
   * invoice, so it has no number by design and must stay in the shop.
   */
  quoteOnly?: boolean;
};

export type Category = {
  id: string;
  slug: string;
  icon: string;
  accentColor: string;
  name: Localized;
  description: Localized;
  /**
   * The paragraphs the category page opens with, one entry per paragraph.
   *
   * `description` is one line and does double duty as the meta description,
   * so it cannot carry this. Without `intro` a category page was the hero,
   * a product grid and two link blocks — 240 words at the median, thin for
   * a page meant to rank on a query as broad as "cartes cadeaux Tunisie".
   *
   * Optional on purpose: TV & IPTV has none, and a category added later
   * renders exactly as before until someone writes its copy.
   */
  intro?: { fr: string[]; ar: string[]; en: string[] };
};

/**
 * The catalogue the site renders.
 *
 * src/data/products.json is generated from content/products/*.json by
 * scripts/build-catalog.mjs, which runs before every build, dev server, type
 * check and lint. Edit the files in content/products (or use /admin), never
 * the generated file.
 *
 * Hidden products are not in this file at all. `scripts/build-catalog.mjs`
 * leaves them out, so they are absent from the bundle the browser downloads,
 * not merely filtered out of the screen — a filter would still ship every
 * name, description and price to anyone who reads the page source.
 *
 * `allProducts` is therefore "every product that is published", not "every
 * product that exists". The admin gets the real, whole list from GitHub via
 * listProducts(); this one is only its offline snapshot, and it says so.
 */
export const allProducts = productsJson as Product[];
/**
 * Kept as a distinct export, and still filtering, although the build already
 * removed the hidden ones. It costs nothing and means a product can never
 * reach the shop just because someone changed the build script.
 */
export const products = allProducts.filter((p) => !p.hidden);
export const categories = categoriesJson as Category[];

/**
 * Can a visitor actually order this?
 *
 * A plan with no price used to render "Prix à confirmer" and stay orderable,
 * which asked someone to commit to a purchase before being told what it costs.
 * A product is listed only once at least one plan carries a price — or once it
 * is explicitly a quote, which is a price answer, not a missing one.
 */
export const isListable = (p: Product) =>
  p.quoteOnly === true || p.plans.some((plan) => plan.priceTND > 0);

/**
 * The catalogue the shop, the categories, the home page and the sitemap show.
 *
 * Deliberately NOT the list `generateStaticParams` builds from: a product
 * pulled for want of a price keeps its page and answers 200, so the links
 * already out there — and the URLs Google has just been given — do not turn
 * into 404s. The page is `noindex` while it is unlisted, and the product
 * returns on its own the moment a price is saved in /admin.
 */
export const listedProducts = products.filter(isListable);

export const getProduct = (slug: string) => products.find((p) => p.slug === slug);

/**
 * The badge to show, or null.
 *
 * The admin editor writes the string `'none'` when the owner picks "no badge",
 * so the stored value is a sentinel and not a label. Rendered as it stood it
 * was looked up as a translation key, and sixteen cards printed the key itself
 * — `common.badges.none` — where a badge would have been. Anything that is not
 * one of the three real badges is treated as no badge.
 */
export function badgeOf(product: Product): Exclude<Badge, null> | null {
  const badge = typeof product.badge === 'string' ? product.badge.trim() : product.badge;
  return badge === 'bestseller' || badge === 'new' || badge === 'promo' ? badge : null;
}

export const getCategory = (id: string) => categories.find((c) => c.id === id);
export const getCategoryBySlug = (slug: string) => categories.find((c) => c.slug === slug);
export const productsInCategory = (id: string) => listedProducts.filter((p) => p.category === id);

/** Lowest published price across a product's plans, or null when none is set. */
export function fromPrice(product: Product): number | null {
  const priced = product.plans.filter((p) => p.priceTND > 0).map((p) => p.priceTND);
  return priced.length ? Math.min(...priced) : null;
}

/** True when any plan carries a struck-through old price. */
export function hasPromo(product: Product): boolean {
  return product.plans.some((p) => typeof p.oldPriceTND === 'number' && p.oldPriceTND > p.priceTND && p.priceTND > 0);
}

export function discountPercent(plan: Plan): number | null {
  if (!plan.oldPriceTND || plan.priceTND <= 0 || plan.oldPriceTND <= plan.priceTND) return null;
  return Math.round(((plan.oldPriceTND - plan.priceTND) / plan.oldPriceTND) * 100);
}

export const featuredProducts = () => listedProducts.filter((p) => p.featured);
export const promoProducts = () => listedProducts.filter(hasPromo);

export const localized = (v: Localized, locale: Locale) => v[locale] ?? v.fr;

/**
 * Prices are whole dinars in the data, so this formats without decimals unless
 * the value actually has them. Arabic uses Western digits, which is what
 * Tunisian price lists use in practice.
 */
export function formatPrice(value: number, locale: Locale): string {
  const n = new Intl.NumberFormat(locale === 'ar' ? 'ar-TN-u-nu-latn' : locale === 'en' ? 'en-TN' : 'fr-TN', {
    minimumFractionDigits: Number.isInteger(value) ? 0 : 2,
    maximumFractionDigits: 3,
  }).format(value);
  return n;
}

/**
 * The logo to draw for a product, or undefined to keep its illustration.
 *
 * Resolved here rather than baked into the catalogue so that /admin — which
 * reads content/products/*.json straight from GitHub, without this build step
 * — shows exactly what the shop shows.
 */
/**
 * The art a product shows, which is its category's and not its own.
 *
 * One illustration per category, carrying the product's name as text, says
 * what a product is without reproducing anybody's mark. A product keeps its
 * own `icon` and `accentColor` in the files — the admin still edits them, and
 * the admin list still shows them — but the shop no longer reads them.
 */
/**
 * The 3D box generated for a product by `npm run art`.
 *
 * A picture uploaded in /admin takes priority over it: see ProductArt. The
 * box carries the product's name and its category's colour and icon, and no
 * mark belonging to another company.
 */
export function productArt(slug: string): string {
  return `/art/${slug}.webp`;
}

export function categoryArt(categoryId: string): { icon: string; accentColor: string } {
  const c = getCategory(categoryId);
  return { icon: c?.icon ?? 'tag', accentColor: c?.accentColor ?? '#FA541C' };
}
