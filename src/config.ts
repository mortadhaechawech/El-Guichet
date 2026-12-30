/**
 * elGuichet — single source of truth for everything the owner must fill in.
 *
 * Nothing in this file is secret: it is compiled into a fully static site, so
 * treat every value here as public. Never put a password, an API key or a card
 * number in it.
 *
 * Search this file for `TODO` to find every value that still needs a real one.
 */

/**
 * The site's own address — the ONE value to change when a real domain arrives.
 *
 * Everything that has to name the site absolutely derives from it: canonical
 * URLs, hreflang, the sitemap, robots.txt, Open Graph cards and every JSON-LD
 * `url`. Nothing else in the codebase may hard-code a domain.
 *
 * It must be the address Google actually serves, with the scheme and no
 * trailing slash. A canonical pointing at a domain that does not resolve is
 * worse than none at all: it tells Google the real page is a duplicate of a
 * page it cannot fetch, so nothing gets indexed.
 *
 * Moved from elguichet.vercel.app to the owner's own domain in December 2026,
 * by changing this one line: everything follows. The Vercel address still
 * serves the site, and www redirects to the apex, but neither is ever written
 * into a canonical, a sitemap entry or an Open Graph tag any more.
 *
 * A throwaway deployment (a Cloudflare `*.workers.dev` test, say) sets
 * `NEXT_PUBLIC_EG_SITE_URL` at build time and everything follows it instead.
 * That is deliberate and it is a safety measure, not a convenience: a test host
 * that kept writing `elguichet.com` into its canonicals would be telling Google
 * that the real pages are duplicates of a throwaway address. Setting this
 * variable is also the single signal that marks a build as a test — it switches
 * the whole site to noindex and silences IndexNow. Unset means production, so
 * forgetting it can never publish a test build's address.
 */
const SITE_URL_OVERRIDE = process.env.NEXT_PUBLIC_EG_SITE_URL?.trim().replace(/\/+$/, '');

export const SITE_URL = SITE_URL_OVERRIDE || 'https://elguichet.com';

/**
 * False on a throwaway deployment. Read it to keep a test host out of Google
 * rather than comparing domains by hand in three different places.
 */
export const IS_PRODUCTION_SITE = !SITE_URL_OVERRIDE;

export const SITE = {
  name: 'elGuichet',
  /** Used for canonical URLs, sitemap, hreflang and Open Graph. Derived — do not edit. */
  url: SITE_URL,
  /** Host only, for display. Derived — do not edit. */
  domain: new URL(SITE_URL).host,
  /** Shown in the footer. */
  madeBy: 'Made by Mortadha Echawech · KovaBrain',
  /** Country/currency the shop prices in. */
  currency: 'TND',
  currencyLabel: { fr: 'DT', ar: 'د.ت', en: 'TND' },
  locale: { fr: 'fr_TN', ar: 'ar_TN', en: 'en_TN' },
} as const;

/**
 * WhatsApp is the only ordering channel.
 *
 * `number` is digits only, international format with no `+` and no spaces,
 * because that is what the WhatsApp click-to-chat link requires: country code
 * then the 8 digits.
 * `display` is the same number formatted for humans — keep the two in step.
 */
export const WHATSAPP = {
  /** The business number. Every order link and every phone number on the site comes from here. */
  number: '21622205781',
  /** Shown to humans. */
  display: '+216 22 205 781',
  /*
   * The opening hours used to sit here, as "Tous les jours, 9h – 22h" with a
   * TODO nobody had answered: hours nobody had confirmed, shown to customers.
   * They now live in content/contact.json, edited from /admin/contact, and
   * start empty — see src/lib/contact.ts.
   */
} as const;

/**
 * Payment methods now live in content/payment-methods.json, edited from
 * /admin/paiements, and are read through src/lib/payments.ts.
 *
 * They were here until the owner needed to switch one on or off without a code
 * change. Nothing else moved: the WhatsApp number and the account details are
 * still configuration, not content.
 */
export type { PaymentMethod, PaymentMethodId } from '@/lib/payments';


/**
 * Social links. Set a value to `null` to hide that icon.
 * TODO — replace the placeholders with the real pages, or set them to `null`.
 */
/**
 * Social profiles. A null one is hidden everywhere — footer, contact page and
 * the Organization's `sameAs` — rather than shown as a dead or "coming soon"
 * link. Fill one in and it appears by itself.
 */
export const SOCIAL = {
  facebook: 'https://www.facebook.com/profile.php?id=61596246514597' as string | null,
  instagram: null as string | null,
  tiktok: null as string | null,
  linkedin: null as string | null,
} as const;

/**
 * Contact details.
 *
 * `email` is the shop's official address and the second support channel after
 * WhatsApp. It is written here once and nowhere else: the footer, /contact, the
 * legal pages, the privacy policy, security.txt and the Organization JSON-LD
 * all read it from this line, so changing the address is a one-line edit and
 * cannot leave a stale copy behind.
 *
 * It is deliberately NOT nullable any more. It used to be `string | null` so
 * the site could run with WhatsApp alone, which also meant every place that
 * mentioned it had to carry a fallback — unworkable inside the legal text,
 * where a missing address would read as a gap in the terms.
 */
export const CONTACT = {
  /**
   * Official support address. Answered within 24 h — see `contact.emailReply`.
   *
   * Every page reads it from here: the footer, the contact page, the legal
   * documents in all three languages and the Organization JSON-LD. Changing
   * this line changes the address everywhere, which is why it was worth
   * centralising in the first place.
   */
  email: 'contact@elguichet.com',
  /** Shown in the Organization JSON-LD. */
  city: 'Tunis',
  country: 'TN',
} as const;

/**
 * Privacy-friendly analytics, off by default.
 *
 * When `enabled` is true the script host must also be added to `connect-src`
 * and `script-src` in `public/_headers`, otherwise the CSP will block it.
 */
/**
 * Analytics — Umami Cloud, cookieless.
 *
 * Umami sets no cookies and stores no personal data, so the site needs no
 * cookie banner. The free Hobby plan covers 100,000 events a month, which is
 * pageviews plus custom events plus each stored event property.
 *
 * Neither value below is secret: `websiteId` is a public identifier that has
 * to be in the page for the tracker to work at all, and it grants no read
 * access to the statistics. The dashboard link is NOT kept here — it lives in
 * your browser only, because /admin is reachable by anyone who knows the URL.
 *
 * Two different hosts are involved, and the CSP has to allow both:
 *   - the tracker FILE is served from cloud.umami.is  -> script-src
 *   - the tracker POSTs its data to gateway.umami.is  -> connect-src
 * The gateway is global; it routes to the right data region (ours is the EU)
 * from the website ID, so an EU site needs no `data-host-url` override.
 * Set `enabled` to false to remove the script from every page.
 */
export const ANALYTICS = {
  enabled: true,
  /** The Umami tracker file. Allowed in the public CSP's script-src. */
  scriptSrc: 'https://cloud.umami.is/script.js',
  /** Where the tracker sends data. Allowed in the public CSP's connect-src. */
  collectHost: 'https://gateway.umami.is',
  /** The Website ID from Umami, Settings → Websites. Public, not a secret. */
  websiteId: '73075de0-bf6e-42cf-aae0-1b2ac08bbf86',
} as const;

/**
 * Custom event names. Kept here so the admin, the code and the Umami dashboard
 * cannot drift apart. Umami caps event names at 50 characters.
 */
export const EVENTS = {
  /** A click on a product's "Commander sur WhatsApp" button. Carries product + plan. */
  order: 'commande-whatsapp',
  /** A click on a WhatsApp button that is not tied to a product. Carries a source. */
  contact: 'contact-whatsapp',
  /**
   * A click on "I have paid, send my proof". Counted apart from the order
   * click: the gap between the two is the share of orders that stall at the
   * payment step, which nothing else on a site without a checkout can show.
   */
  proof: 'preuve-whatsapp',
} as const;

/**
 * Search-engine ownership verification.
 *
 * Both values are PUBLIC tokens. They prove you control the site to Google and
 * Bing; they grant no access to anything and are safe in a static bundle.
 *
 * Google Search Console → Add property → URL prefix → "HTML tag". Google shows
 *   <meta name="google-site-verification" content="XXXX" />
 * Paste ONLY the content value (the XXXX) below, not the whole tag.
 *
 * Bing Webmaster Tools → Add site → "HTML Meta Tag". Same thing: paste only
 * the content value. If you import the site from Search Console instead, Bing
 * needs no tag at all and this can stay null.
 *
 * Leave a value as null and no tag is emitted for it.
 */
export const VERIFICATION = {
  /** TODO — paste the content value from Google Search Console. */
  google: null as string | null,
  /** TODO — paste the content value from Bing Webmaster Tools, or leave null and import from Google. */
  bing: null as string | null,
} as const;

/** Feature flags for sections that are built but intentionally empty. */
export const FEATURES = {
  /** Reviews are built but show an honest empty state until real ones exist. */
  reviews: true,
} as const;
