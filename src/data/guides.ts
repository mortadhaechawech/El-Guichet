import type { Locale } from '@/i18n';

export type Guide = {
  slug: string;
  /** ISO dates; `updated` falls back to `published`. */
  published: string;
  updated?: string;
  readingMinutes: number;
  icon: string;
  accentColor: string;
  /** Product slug this guide is about, shown as a call to action. */
  relatedProduct?: string;
  title: Record<Locale, string>;
  excerpt: Record<Locale, string>;
};

/**
 * The guide index. The body of each guide lives in
 * `src/content/guides/<slug>.<locale>.mdx`; this file only holds the metadata
 * the listing and the SEO tags need.
 *
 * To add a guide: add an entry here, then create the three MDX files.
 */
export const GUIDES: Guide[] = [
  {
    slug: 'payer-chatgpt-plus-en-tunisie',
    published: '2026-12-21',
    readingMinutes: 4,
    icon: 'sparkles',
    accentColor: '#10A37F',
    relatedProduct: 'chatgpt-plus',
    title: {
      fr: 'Comment payer ChatGPT Plus en Tunisie',
      ar: 'كيف تدفع ChatGPT Plus من تونس',
      en: 'How to pay for ChatGPT Plus in Tunisia',
    },
    excerpt: {
      fr: 'Pourquoi une carte tunisienne est souvent refusée, et comment régler votre abonnement en dinars sans jamais partager votre mot de passe.',
      ar: 'لماذا تُرفض البطاقة التونسية في الغالب، وكيف تخلّص اشتراكك بالدينار دون مشاركة كلمة سرّك أبدًا.',
      en: 'Why a Tunisian card is often declined, and how to pay for your subscription in dinars without ever sharing your password.',
    },
  },
  {
    slug: 'cartes-cadeaux-mode-emploi',
    published: '2026-12-21',
    readingMinutes: 5,
    icon: 'gift',
    accentColor: '#FFAB00',
    relatedProduct: 'steam-wallet',
    title: {
      fr: 'Cartes cadeaux : mode d’emploi et pièges à éviter',
      ar: 'بطاقات الهدايا: طريقة الاستعمال والأخطاء التي يجب تجنّبها',
      en: 'Gift cards: how they work and what to watch out for',
    },
    excerpt: {
      fr: 'Région du compte, valeur du code, délai de livraison : tout ce qu’il faut vérifier avant de commander une carte Steam, PSN, Xbox, Google Play ou Apple.',
      ar: 'منطقة الحساب وقيمة الرمز ومدّة التسليم: كل ما يجب التحقّق منه قبل طلب بطاقة Steam أو PSN أو Xbox أو Google Play أو Apple.',
      en: 'Account region, code value, delivery time: everything to check before ordering a Steam, PSN, Xbox, Google Play or Apple card.',
    },
  },
  {
    slug: 'payer-netflix-en-tunisie',
    published: '2026-12-21',
    readingMinutes: 4,
    icon: 'play',
    accentColor: '#E50914',
    relatedProduct: 'netflix',
    title: {
      fr: 'Comment payer Netflix en Tunisie',
      ar: 'كيفاش تخلّص Netflix من تونس',
      en: 'How to pay for Netflix in Tunisia',
    },
    excerpt: {
      fr: 'Pourquoi votre carte est refusée, pourquoi un compte partagé finit toujours par se bloquer, et comment régler en dinars sur votre propre compte.',
      ar: 'علاش البطاقة متاعك تتردّ، علاش الحساب المشترك يتسدّ في الآخر، وكيفاش تخلّص بالدينار على حسابك الشخصي.',
      en: 'Why your card is declined, why a shared account always ends up blocked, and how to pay in dinars on your own account.',
    },
  },
  {
    slug: 'payer-spotify-premium-en-tunisie',
    published: '2026-12-21',
    readingMinutes: 3,
    icon: 'music',
    accentColor: '#1ED760',
    relatedProduct: 'spotify-premium',
    title: {
      fr: 'Payer Spotify Premium en Tunisie',
      ar: 'خلّص Spotify Premium من تونس',
      en: 'Paying for Spotify Premium in Tunisia',
    },
    excerpt: {
      fr: 'Individual, Duo ou Family : lequel vous concerne, ce qu\u2019un Family revendu vous fait risquer, et comment garder vos playlists intactes.',
      ar: 'Individual ولا Duo ولا Family: أنهو يخصّك، شنوّة تخاطر بيه في Family مُعاد بيعو، وكيفاش تحافظ على قوائمك.',
      en: 'Individual, Duo or Family: which one applies, what a resold Family risks, and how to keep your playlists untouched.',
    },
  },
  {
    slug: 'carte-technologique-tunisie',
    published: '2026-12-21',
    readingMinutes: 5,
    icon: 'bank',
    accentColor: '#1E6FD9',
    title: {
      fr: 'La carte technologique : ce qu\u2019elle permet et ses limites',
      ar: 'البطاقة التكنولوجية: شنوّة تنجّم تعمل وشنوّة حدودها',
      en: 'The technology card: what it allows and where it stops',
    },
    excerpt: {
      fr: 'La voie officielle pour payer un service étranger depuis la Tunisie, son plafond annuel, et les cas où elle ne suffit pas.',
      ar: 'الطريق الرسمية باش تخلّص خدمة أجنبية من تونس، السقف السنوي متاعها، والحالات اللي ما تكفيش فيها.',
      en: 'The official route to pay for a foreign service from Tunisia, its annual ceiling, and when it is not enough.',
    },
  },
  {
    slug: 'payer-en-dinars-d17-flouci',
    published: '2026-12-21',
    readingMinutes: 4,
    icon: 'wallet',
    accentColor: '#5B4EE8',
    title: {
      fr: 'D17, Flouci, virement, Wafacash : payer en dinars',
      ar: 'D17 وFlouci والتحويل وWafacash: الخلاص بالدينار',
      en: 'D17, Flouci, transfer, Wafacash: paying in dinars',
    },
    excerpt: {
      fr: 'Les quatre moyens de paiement acceptés, comment se déroule une commande, et les quatre choses que nous ne vous demanderons jamais.',
      ar: 'أربع وسائل خلاص مقبولة، كيفاش يمشي الطلب، وأربع حاجات عمرنا ما نطلبوهم منك.',
      en: 'The four payment methods we accept, how an order goes, and the four things we will never ask you for.',
    },
  },
];

export const getGuide = (slug: string) => GUIDES.find((g) => g.slug === slug);
export const sortedGuides = () => [...GUIDES].sort((a, b) => b.published.localeCompare(a.published));
