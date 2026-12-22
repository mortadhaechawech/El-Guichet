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
 * To move to elguichet.tn later: point the domain at the Vercel project, wait
 * for the certificate, then change this one line. Everything follows, and the
 * old address keeps working because Vercel redirects it.
 */
export const SITE_URL = 'https://elguichet.vercel.app';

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
 * because that is what wa.me links require: country code then the 8 digits.
 * `display` is the same number formatted for humans — keep the two in step.
 */
export const WHATSAPP = {
  /** The business number. Every order link and every phone number on the site comes from here. */
  number: '21622205781',
  /** Shown to humans. */
  display: '+216 22 205 781',
  /** Opening hours shown next to the button. TODO: confirm. */
  hours: {
    fr: 'Tous les jours, 9h – 22h',
    ar: 'كل يوم، من 9 صباحًا إلى 10 مساءً',
    en: 'Every day, 9am – 10pm',
  },
} as const;

/**
 * Payment methods shown on /moyens-de-paiement and offered in the order form.
 *
 * `details` is rendered verbatim, so put the account numbers here and nowhere
 * else. Set `enabled: false` to hide a method everywhere without deleting it.
 */
export const PAYMENT_METHODS = [
  {
    id: 'd17',
    enabled: true,
    icon: 'phone',
    accent: '#00A651',
    label: { fr: 'D17 (La Poste)', ar: 'D17 (البريد التونسي)', en: 'D17 (Tunisian Post)' },
    summary: {
      fr: 'Paiement mobile instantané depuis l’application D17.',
      ar: 'دفع فوري عبر تطبيق D17.',
      en: 'Instant mobile payment from the D17 app.',
    },
    /** TODO: real D17 / e-DINAR phone number or wallet identifier. */
    details: { fr: 'TODO — numéro D17', ar: 'TODO — رقم D17', en: 'TODO — D17 number' },
  },
  {
    id: 'flouci',
    enabled: false,
    icon: 'wallet',
    accent: '#5B4EE8',
    label: { fr: 'Flouci', ar: 'فلوسي', en: 'Flouci' },
    summary: {
      fr: 'Transfert depuis votre portefeuille Flouci.',
      ar: 'تحويل من محفظة فلوسي.',
      en: 'Transfer from your Flouci wallet.',
    },
    /** TODO: real Flouci number. */
    details: { fr: 'TODO — numéro Flouci', ar: 'TODO — رقم فلوسي', en: 'TODO — Flouci number' },
  },
  {
    id: 'bank',
    enabled: false,
    icon: 'bank',
    accent: '#1E6FD9',
    label: { fr: 'Virement / versement bancaire', ar: 'تحويل أو إيداع بنكي', en: 'Bank transfer / deposit' },
    summary: {
      fr: 'Virement en ligne ou versement au guichet de la banque.',
      ar: 'تحويل إلكتروني أو إيداع في شباك البنك.',
      en: 'Online transfer or a deposit at the bank counter.',
    },
    /** TODO: real bank name, account holder and RIB/IBAN. */
    details: {
      fr: 'TODO — banque, titulaire du compte et RIB',
      ar: 'TODO — البنك، صاحب الحساب و RIB',
      en: 'TODO — bank, account holder and RIB',
    },
  },
  {
    id: 'wafacash',
    enabled: false,
    icon: 'cash',
    accent: '#D4A017',
    label: { fr: 'Wafacash', ar: 'وفا كاش', en: 'Wafacash' },
    summary: {
      fr: 'Dépôt en espèces dans une agence Wafacash.',
      ar: 'إيداع نقدي في وكالة وفا كاش.',
      en: 'Cash deposit at a Wafacash branch.',
    },
    /** TODO: real beneficiary name and city for the Wafacash transfer. */
    details: {
      fr: 'TODO — nom du bénéficiaire et ville',
      ar: 'TODO — اسم المستفيد والمدينة',
      en: 'TODO — beneficiary name and city',
    },
  },
] as const;

export type PaymentMethod = (typeof PAYMENT_METHODS)[number];
export type PaymentMethodId = PaymentMethod['id'];

/**
 * Social links. Set a value to `null` to hide that icon.
 * TODO — replace the placeholders with the real pages, or set them to `null`.
 */
export const SOCIAL = {
  facebook: null as string | null, // TODO e.g. 'https://facebook.com/elguichet.tn'
  instagram: null as string | null, // TODO e.g. 'https://instagram.com/elguichet.tn'
  tiktok: null as string | null, // TODO
  linkedin: null as string | null, // TODO
} as const;

/** Contact details shown on /contact. */
export const CONTACT = {
  /** TODO: real support address, or leave as-is to show WhatsApp only. */
  email: null as string | null, // TODO e.g. 'contact@elguichet.tn'
  /** TODO: city shown in the Organization JSON-LD. */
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
