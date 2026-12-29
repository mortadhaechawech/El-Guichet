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
    slug: 'payer-en-dinars-en-tunisie',
    published: '2026-12-21',
    readingMinutes: 4,
    icon: 'wallet',
    accentColor: '#5B4EE8',
    title: {
      fr: 'Payer en dinars en Tunisie : les moyens acceptés',
      ar: 'الخلاص بالدينار في تونس: الوسائل المقبولة',
      en: 'Paying in dinars in Tunisia: the methods we accept',
    },
    excerpt: {
      fr: 'Les moyens de paiement acceptés, comment se déroule une commande, et les quatre choses que nous ne vous demanderons jamais.',
      ar: 'وسائل الخلاص المقبولة، كيفاش يمشي الطلب، وأربع حاجات عمرنا ما نطلبوهم منك.',
      en: 'The payment methods we accept, how an order goes, and the four things we will never ask you for.',
    },
  },
  {
    slug: 'payer-claude-pro-en-tunisie',
    published: '2026-12-29',
    readingMinutes: 4,
    icon: 'sparkles',
    accentColor: '#D97757',
    relatedProduct: 'claude-pro',
    title: {
      fr: 'Comment payer Claude Pro en Tunisie',
      ar: 'كيفاش تخلّص Claude Pro في تونس',
      en: 'How to pay for Claude Pro in Tunisia',
    },
    excerpt: {
      fr: 'Claude Code est compris dans le plan Pro, et c\'est la raison la plus fréquente de s\'abonner. Comment régler en dinars, sur votre propre compte.',
      ar: 'Claude Code مشمول في خطّة Pro، وهذا أكثر سبب للاشتراك. كيفاش تخلّص بالدينار، على حسابك إنت.',
      en: 'Claude Code is included in the Pro plan, and that is the most common reason to subscribe. How to pay in dinars, on your own account.',
    },
  },
  {
    slug: 'payer-google-ai-pro-en-tunisie',
    published: '2026-12-29',
    readingMinutes: 4,
    icon: 'sparkles',
    accentColor: '#4285F4',
    relatedProduct: 'google-ai-pro',
    title: {
      fr: 'Comment payer Google AI Pro en Tunisie',
      ar: 'كيفاش تخلّص Google AI Pro في تونس',
      en: 'How to pay for Google AI Pro in Tunisia',
    },
    excerpt: {
      fr: 'Gemini élargi, 5 To de stockage et YouTube Premium Lite dans un seul abonnement : ce qu\'il remplace, et le piège du quota au renouvellement.',
      ar: 'Gemini موسّع و5 تيرابايت تخزين وYouTube Premium Lite في اشتراك واحد: شنوّة يعوّض، وفخّ الحصّة وقت التجديد.',
      en: 'Expanded Gemini, 5 TB of storage and YouTube Premium Lite in one subscription: what it replaces, and the quota trap at renewal.',
    },
  },
  {
    slug: 'payer-supergrok-en-tunisie',
    published: '2026-12-29',
    readingMinutes: 3,
    icon: 'sparkles',
    accentColor: '#1C252E',
    relatedProduct: 'supergrok',
    title: {
      fr: 'Comment payer SuperGrok en Tunisie',
      ar: 'كيفاش تخلّص SuperGrok في تونس',
      en: 'How to pay for SuperGrok in Tunisia',
    },
    excerpt: {
      fr: 'xAI ne publie pas ses conditions sans connexion : ce que nous pouvons vous confirmer, ce que nous ne pouvons pas, et comment payer en dinars.',
      ar: 'xAI ما تنشرش شروطها بلا تصنيت: شنوّة نجّمو نأكّدوهولك، وشنوّة لا، وكيفاش تخلّص بالدينار.',
      en: 'xAI does not publish its terms without signing in: what we can confirm, what we cannot, and how to pay in dinars.',
    },
  },
  {
    slug: 'payer-canva-pro-en-tunisie',
    published: '2026-12-29',
    readingMinutes: 4,
    icon: 'palette',
    accentColor: '#00C4CC',
    relatedProduct: 'canva-pro',
    title: {
      fr: 'Comment payer Canva Pro en Tunisie',
      ar: 'كيفاش تخلّص Canva Pro في تونس',
      en: 'How to pay for Canva Pro in Tunisia',
    },
    excerpt: {
      fr: 'Vos designs et votre kit de marque sont attachés au compte : pourquoi l\'abonnement doit être posé sur le vôtre, et comment payer en dinars.',
      ar: 'تصاميمك وكيت العلامة مربوطين بالحساب: علاش الاشتراك لازم يتحطّ على حسابك إنت، وكيفاش تخلّص بالدينار.',
      en: 'Your designs and brand kit are attached to the account: why the subscription must go on yours, and how to pay in dinars.',
    },
  },
  {
    slug: 'payer-capcut-pro-en-tunisie',
    published: '2026-12-29',
    readingMinutes: 3,
    icon: 'play',
    accentColor: '#000000',
    relatedProduct: 'capcut-pro',
    title: {
      fr: 'Comment payer CapCut Pro en Tunisie',
      ar: 'كيفاش تخلّص CapCut Pro في تونس',
      en: 'How to pay for CapCut Pro in Tunisia',
    },
    excerpt: {
      fr: '1 To de stockage et 1 200 crédits d\'IA par mois : ce que CapCut annonce, ce qu\'il tait sur le filigrane, et comment régler en dinars.',
      ar: '1 تيرابايت تخزين و1200 رصيد ذكاء اصطناعي في الشهر: شنوّة تعلن CapCut، وشنوّة تسكت عليه في العلامة المائية، وكيفاش تخلّص بالدينار.',
      en: '1 TB of storage and 1,200 AI credits a month: what CapCut announces, what it leaves unsaid about the watermark, and how to pay in dinars.',
    },
  },
  {
    slug: 'payer-youtube-premium-en-tunisie',
    published: '2026-12-29',
    readingMinutes: 4,
    icon: 'play',
    accentColor: '#FF0000',
    relatedProduct: 'youtube-premium',
    title: {
      fr: 'Comment payer YouTube Premium en Tunisie',
      ar: 'كيفاش تخلّص YouTube Premium في تونس',
      en: 'How to pay for YouTube Premium in Tunisia',
    },
    excerpt: {
      fr: 'YouTube Music est compris, YouTube TV ne l\'est pas : ce que Google documente vraiment, et comment payer en dinars sur votre compte.',
      ar: 'YouTube Music مشمول وYouTube TV لا: شنوّة توثّقو Google فعلاً، وكيفاش تخلّص بالدينار على حسابك.',
      en: 'YouTube Music is included, YouTube TV is not: what Google actually documents, and how to pay in dinars on your account.',
    },
  },
  {
    slug: 'payer-linkedin-premium-en-tunisie',
    published: '2026-12-29',
    readingMinutes: 4,
    icon: 'briefcase',
    accentColor: '#0A66C2',
    relatedProduct: 'linkedin-premium',
    title: {
      fr: 'Comment payer LinkedIn Premium en Tunisie',
      ar: 'كيفاش تخلّص LinkedIn Premium في تونس',
      en: 'How to pay for LinkedIn Premium in Tunisia',
    },
    excerpt: {
      fr: 'Cinq InMail par mois, 365 jours de visites de profil, 25 000 cours : les seuls chiffres que LinkedIn publie, et comment payer en dinars.',
      ar: 'خمس InMail في الشهر، و365 يوم من زيارات البروفايل، و25 ألف دورة: الأرقام الوحيدة اللي تنشرها LinkedIn، وكيفاش تخلّص بالدينار.',
      en: 'Five InMails a month, 365 days of profile views, 25,000 courses: the only numbers LinkedIn publishes, and how to pay in dinars.',
    },
  },
];

export const getGuide = (slug: string) => GUIDES.find((g) => g.slug === slug);
export const sortedGuides = () => [...GUIDES].sort((a, b) => b.published.localeCompare(a.published));
