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
];

export const getGuide = (slug: string) => GUIDES.find((g) => g.slug === slug);
export const sortedGuides = () => [...GUIDES].sort((a, b) => b.published.localeCompare(a.published));
