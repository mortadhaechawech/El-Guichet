import type { Locale } from '@/i18n';

/**
 * Search copy: the title and description Google shows for each page.
 *
 * Kept apart from src/i18n/*.json, which holds what a visitor reads on the
 * page. The two serve different readers — a page heading is written for
 * someone who already arrived, a title is written for someone scanning a
 * results list — and conflating them is how sites end up with twenty pages
 * all titled "Boutique".
 *
 * ## How these were written
 *
 * From the queries Tunisians actually type, checked against what already
 * ranks for them (digidar.tn, subscribini.tn, abonnement.tn, digitals4u,
 * netflixtunisie.com.tn). Three things came out of that:
 *
 * 1. Every competitor title carries "en Tunisie" or "Tunisia". It is the
 *    qualifier people add, because the generic result is the brand's own site.
 * 2. "en dinars" is the second qualifier, because the real question behind the
 *    search is "can I even pay for this from here?" — the dinar is not freely
 *    convertible and a plain Tunisian card is refused abroad.
 * 3. Arabic queries are typed in derja, not MSA: people write خلّص ("pay",
 *    colloquial) far more than ادفع, and they leave the product name in Latin
 *    script. The Arabic copy below follows that, because matching the query
 *    matters more than register.
 *
 * ## Rules
 *
 * - One title per page. No two pages here share one.
 * - A title states what the page is, not every word someone might type.
 *   Repeating a keyword to catch more queries makes Google rewrite the title
 *   and makes the result read like spam, which costs more clicks than it wins.
 * - A description is a sentence a human would read, ~150 characters, naming
 *   the payment methods — that is the thing a visitor is actually unsure of.
 * - Never a price: prices live in the catalogue and change; a stale price in a
 *   description is a lie Google caches.
 * - Never a claim we cannot stand behind — no counts, no ratings, no years.
 */
export type MetaCopy = { title: string; description: string };
export type MetaByLocale = Record<Locale, MetaCopy>;

/** Pages with a fixed route. Product and category pages are below. */
export type PageId =
  | 'home'
  | 'shop'
  | 'howItWorks'
  | 'payment'
  | 'promos'
  | 'guides'
  | 'faq'
  | 'contact'
  | 'terms'
  | 'refund'
  | 'privacy'
  | 'notFound';

export const PAGE_META: Record<PageId, MetaByLocale> = {
  home: {
    fr: {
      title: 'Payer ses abonnements en dinars depuis la Tunisie',
      description:
        'ChatGPT, Netflix, Spotify, Canva, cartes cadeaux : réglez en dinars par {paiements}. Sur votre propre compte, sans carte internationale.',
    },
    ar: {
      title: 'خلّص اشتراكاتك بالدينار من تونس',
      description:
        'ChatGPT وNetflix وSpotify وCanva وبطاقات الهدايا: خلّص بالدينار عبر {paiements}، على حسابك الشخصي ودون بطاقة دولية.',
    },
    en: {
      title: 'Pay for your subscriptions in dinars from Tunisia',
      description:
        'ChatGPT, Netflix, Spotify, Canva, gift cards: pay in dinars with {paiements}. On your own account, no international card.',
    },
  },
  shop: {
    fr: {
      title: 'Abonnements et cartes cadeaux en Tunisie, en dinars',
      description:
        'Le catalogue complet : outils IA, streaming, formation, services développeurs et cartes cadeaux gaming, tous payables en dinars tunisiens.',
    },
    ar: {
      title: 'اشتراكات وبطاقات هدايا في تونس بالدينار',
      description:
        'الكتالوغ الكامل: أدوات الذكاء الاصطناعي والبثّ والتكوين وخدمات المطوّرين وبطاقات الألعاب، الكل يتخلّص بالدينار التونسي.',
    },
    en: {
      title: 'Subscriptions and gift cards in Tunisia, in dinars',
      description:
        'The full catalogue: AI tools, streaming, training, developer services and gaming gift cards, all payable in Tunisian dinars.',
    },
  },
  howItWorks: {
    fr: {
      title: 'Comment commander et payer en dinars',
      description:
        'De la commande WhatsApp au paiement en dinars puis à l’activation : chaque étape expliquée, avec les délais réels et ce que nous ne faisons jamais.',
    },
    ar: {
      title: 'كيفاش تطلب وتخلّص بالدينار',
      description:
        'من الطلب عبر واتساب إلى الخلاص بالدينار ثم التفعيل: كل مرحلة مشروحة، بالآجال الحقيقية وبما لا نقوم به أبدًا.',
    },
    en: {
      title: 'How to order and pay in dinars',
      description:
        'From the WhatsApp order to paying in dinars and activation: every step explained, with real delivery times and what we never do.',
    },
  },
  payment: {
    fr: {
      title: 'Payer par {paiements}',
      description:
        'Régler en dinars tunisiens par {paiements}, sans carte bancaire internationale. Les coordonnées exactes et le détail de chaque méthode.',
    },
    ar: {
      title: 'الخلاص بـ {paiements}',
      description:
        'الخلاص بالدينار التونسي عبر {paiements}، دون بطاقة بنكية دولية. المعطيات الكاملة وتفاصيل كل طريقة.',
    },
    en: {
      title: 'Pay by {paiements}',
      description:
        'Paying in Tunisian dinars with {paiements}, without an international bank card. The exact details and how each method works.',
    },
  },
  guides: {
    fr: {
      title: 'Guides : payer un service étranger depuis la Tunisie',
      description:
        'Pourquoi une carte tunisienne est refusée, ce qu’est la carte technologique, et comment régler ChatGPT, Netflix ou Spotify en dinars.',
    },
    ar: {
      title: 'أدلّة: كيفاش تخلّص خدمة أجنبية من تونس',
      description:
        'علاش البطاقة التونسية تتردّ، شنوّة البطاقة التكنولوجية، وكيفاش تخلّص ChatGPT أو Netflix أو Spotify بالدينار.',
    },
    en: {
      title: 'Guides: paying for a foreign service from Tunisia',
      description:
        'Why a Tunisian card gets declined, what the technology card is, and how to pay for ChatGPT, Netflix or Spotify in dinars.',
    },
  },
  promos: {
    fr: {
      title: 'Promotions en cours sur les abonnements, en dinars',
      description:
        'Les abonnements et cartes cadeaux à prix réduit du moment, réglables en dinars tunisiens par {paiements}, sans carte internationale.',
    },
    ar: {
      title: 'التخفيضات الجارية على الاشتراكات، بالدينار',
      description:
        'الاشتراكات وبطاقات الهدايا بأسعار مخفّضة حاليًا، تُخلّص بالدينار التونسي عبر {paiements}، دون بطاقة دولية.',
    },
    en: {
      title: 'Current deals on subscriptions, in dinars',
      description:
        'Subscriptions and gift cards on offer right now, payable in Tunisian dinars with {paiements}, no international card.',
    },
  },
  faq: {
    fr: {
      title: 'Questions fréquentes sur le paiement en dinars',
      description:
        'Délais, sécurité du compte, remboursement, mot de passe, marques : les réponses aux questions qu’on nous pose avant de commander.',
    },
    ar: {
      title: 'أسئلة مكرّرة حول الخلاص بالدينار',
      description:
        'الآجال، أمان الحساب، الترجيع، كلمة السرّ، العلامات التجارية: إجابات على الأسئلة اللي تتسألنا قبل الطلب.',
    },
    en: {
      title: 'Frequently asked questions about paying in dinars',
      description:
        'Delivery times, account safety, refunds, passwords, trademarks: answers to what people ask us before ordering.',
    },
  },
  contact: {
    fr: {
      title: 'Nous contacter sur WhatsApp',
      description:
        'WhatsApp est le canal le plus rapide pour une question, un devis ou une commande. Horaires et coordonnées.',
    },
    ar: {
      title: 'اتصل بينا على واتساب',
      description: 'واتساب هو أسرع قناة لأي سؤال أو تسعيرة أو طلب. التوقيت ومعطيات الاتصال.',
    },
    en: {
      title: 'Contact us on WhatsApp',
      description: 'WhatsApp is the fastest channel for a question, a quote or an order. Opening hours and contact details.',
    },
  },
  terms: {
    fr: {
      title: 'Conditions générales',
      description: 'Les règles du service : ce que nous vendons, ce que nous refusons, et les responsabilités de chacun.',
    },
    ar: {
      title: 'الشروط العامة',
      description: 'قواعد الخدمة: شنوّة نبيعو، شنوّة نرفضو، ومسؤوليات كل طرف.',
    },
    en: {
      title: 'Terms and conditions',
      description: 'The rules of the service: what we sell, what we refuse, and each side’s responsibilities.',
    },
  },
  refund: {
    fr: {
      title: 'Politique de remboursement',
      description: 'Quand un remboursement est possible et quand il ne l’est pas, expliqué sans détour avant que vous commandiez.',
    },
    ar: {
      title: 'سياسة الترجيع',
      description: 'وقتاش الترجيع ممكن ووقتاش ما ينجّمش، مشروح بوضوح قبل ما تطلب.',
    },
    en: {
      title: 'Refund policy',
      description: 'When a refund is possible and when it is not, stated plainly before you order.',
    },
  },
  privacy: {
    fr: {
      title: 'Politique de confidentialité',
      description:
        'Ce que ce site collecte — et surtout ce qu’il ne collecte pas : jamais de mot de passe, jamais de numéro de carte.',
    },
    ar: {
      title: 'سياسة الخصوصية',
      description: 'شنوّة يجمع هذا الموقع — وقبل كل شيء شنوّة ما يجمعش: عمرنا ما نطلبو كلمة سرّ ولا رقم بطاقة.',
    },
    en: {
      title: 'Privacy policy',
      description: 'What this site collects — and above all what it does not: never a password, never a card number.',
    },
  },
  notFound: {
    fr: { title: 'Page introuvable', description: 'Cette page n’existe pas ou a été déplacée.' },
    ar: { title: 'الصفحة غير موجودة', description: 'هذه الصفحة ما تعاودش موجودة ولا تنقلت.' },
    en: { title: 'Page not found', description: 'This page does not exist or has moved.' },
  },
};

/**
 * Per-category search copy, keyed by the category id in categories.json.
 *
 * A category page answers a broader query than a product page ("abonnement IA
 * Tunisie" rather than "ChatGPT Plus Tunisie"), so the title names the family
 * and the description names the services inside it — those brand names are
 * what makes the page findable for someone who has not settled on one yet.
 */
export const CATEGORY_META: Record<string, MetaByLocale> = {
  ai: {
    fr: {
      title: 'Abonnements IA en Tunisie, payés en dinars',
      description:
        'ChatGPT Plus, Claude Pro, Google AI Pro et SuperGrok réglés en dinars par {paiements}, activés sur votre propre compte.',
    },
    ar: {
      title: 'اشتراكات الذكاء الاصطناعي في تونس بالدينار',
      description:
        'ChatGPT Plus وClaude Pro وGoogle AI Pro وSuperGrok تتخلّص بالدينار عبر {paiements}، وتتفعّل على حسابك الشخصي.',
    },
    en: {
      title: 'AI subscriptions in Tunisia, paid in dinars',
      description:
        'ChatGPT Plus, Claude Pro, Google AI Pro and SuperGrok paid in dinars with {paiements}, activated on your own account.',
    },
  },
  design: {
    fr: {
      title: 'Canva Pro et LinkedIn Premium en Tunisie',
      description:
        'Les outils de design et de productivité payés en dinars tunisiens, sans carte internationale, sur votre compte existant.',
    },
    ar: {
      title: 'Canva Pro وLinkedIn Premium في تونس',
      description: 'أدوات التصميم والإنتاجية تتخلّص بالدينار التونسي، دون بطاقة دولية، على حسابك الموجود.',
    },
    en: {
      title: 'Canva Pro and LinkedIn Premium in Tunisia',
      description:
        'Design and productivity tools paid in Tunisian dinars, no international card, on the account you already have.',
    },
  },
  media: {
    fr: {
      title: 'Netflix, Spotify et YouTube Premium en Tunisie',
      description:
        'Vos abonnements streaming réglés en dinars par {paiements} — sur votre propre compte, jamais un compte partagé.',
    },
    ar: {
      title: 'Netflix وSpotify وYouTube Premium في تونس',
      description:
        'اشتراكات البثّ تتخلّص بالدينار عبر {paiements} — على حسابك الشخصي، موش حساب مشترك.',
    },
    en: {
      title: 'Netflix, Spotify and YouTube Premium in Tunisia',
      description:
        'Your streaming subscriptions paid in dinars with {paiements} — on your own account, never a shared one.',
    },
  },
  learning: {
    fr: {
      title: 'Coursera et Udemy depuis la Tunisie, en dinars',
      description:
        'Payez un cours ou un abonnement de formation en dinars tunisiens, sans carte bancaire internationale ni plafond en devises.',
    },
    ar: {
      title: 'Coursera وUdemy من تونس بالدينار',
      description: 'خلّص دورة أو اشتراك تكوين بالدينار التونسي، دون بطاقة بنكية دولية ولا سقف بالعملة الصعبة.',
    },
    en: {
      title: 'Coursera and Udemy from Tunisia, in dinars',
      description:
        'Pay for a course or a training subscription in Tunisian dinars, with no international bank card and no currency allowance.',
    },
  },
  dev: {
    fr: {
      title: 'Payer AWS, Google Play ou Apple depuis la Tunisie',
      description:
        'Frais développeur, hébergement, nom de domaine et GitHub Copilot réglés en dinars, sur vos propres comptes professionnels.',
    },
    ar: {
      title: 'خلّص AWS أو Google Play أو Apple من تونس',
      description: 'معاليم المطوّرين والاستضافة واسم النطاق وGitHub Copilot تتخلّص بالدينار، على حساباتك المهنية الخاصة.',
    },
    en: {
      title: 'Pay AWS, Google Play or Apple from Tunisia',
      description:
        'Developer fees, hosting, domain names and GitHub Copilot paid in dinars, on your own professional accounts.',
    },
  },
  gaming: {
    fr: {
      title: 'Cartes cadeaux Steam, PSN, Xbox et Google Play',
      description:
        'Codes officiels livrés en dinars tunisiens, à recharger sur votre propre compte. Pas de clé revendue, pas de compte partagé.',
    },
    ar: {
      title: 'بطاقات Steam وPSN وXbox وGoogle Play',
      description: 'أكواد رسمية تتسلّم بالدينار التونسي، تشحنها على حسابك الشخصي. لا مفاتيح مُعاد بيعها ولا حسابات مشتركة.',
    },
    en: {
      title: 'Steam, PSN, Xbox and Google Play gift cards',
      description:
        'Official codes delivered against Tunisian dinars, to top up your own account. No resold keys, no shared accounts.',
    },
  },
};

/**
 * Per-product search copy, keyed by slug.
 *
 * A product missing from this map falls back to the template in
 * `src/lib/seo.ts`, which is correct but generic — a new product added from
 * /admin is findable immediately and can be given its own copy later.
 */
export const PRODUCT_META: Record<string, MetaByLocale> = {
  'chatgpt-plus': {
    fr: {
      title: 'Payer ChatGPT Plus en Tunisie, en dinars',
      description:
        'Réglez ChatGPT Plus en dinars par {paiements}. Activation sur votre propre compte OpenAI, sans carte internationale.',
    },
    ar: {
      title: 'خلّص ChatGPT Plus من تونس بالدينار',
      description:
        'خلّص اشتراك ChatGPT Plus بالدينار التونسي عبر {paiements}. التفعيل على حسابك الشخصي في OpenAI، دون بطاقة دولية.',
    },
    en: {
      title: 'Pay for ChatGPT Plus in Tunisia, in dinars',
      description:
        'Pay for ChatGPT Plus in Tunisian dinars with {paiements}. Activated on your own OpenAI account, no international card.',
    },
  },
  'chatgpt-go': {
    fr: {
      title: 'Payer ChatGPT Go en Tunisie, en dinars',
      description:
        'Réglez ChatGPT Go en dinars par {paiements}. La formule payante la moins chère d’OpenAI, activée sur votre propre compte, sans carte internationale.',
    },
    ar: {
      title: 'خلّص ChatGPT Go من تونس بالدينار',
      description:
        'خلّص اشتراك ChatGPT Go بالدينار التونسي عبر {paiements}. أرخص صيغة مدفوعة من OpenAI، مفعّلة على حسابك الشخصي، دون بطاقة دولية.',
    },
    en: {
      title: 'Pay for ChatGPT Go in Tunisia, in dinars',
      description:
        'Pay for ChatGPT Go in Tunisian dinars with {paiements}. OpenAI’s cheapest paid plan, activated on your own account, no international card.',
    },
  },
  'microsoft-365': {
    fr: {
      title: 'Payer Microsoft 365 en Tunisie, en dinars',
      description:
        'Abonnement Microsoft 365 Personnel ou Famille réglé en dinars par {paiements}. Word, Excel, PowerPoint et 1 To OneDrive sur votre propre compte, sans carte internationale.',
    },
    ar: {
      title: 'خلّص Microsoft 365 من تونس بالدينار',
      description:
        'اشتراك Microsoft 365 صيغة Personnel أو Famille بالدينار التونسي عبر {paiements}. Word وExcel وPowerPoint و1 تيرابايت OneDrive على حسابك الشخصي، دون بطاقة دولية.',
    },
    en: {
      title: 'Pay for Microsoft 365 in Tunisia, in dinars',
      description:
        'Microsoft 365 Personal or Family paid in Tunisian dinars with {paiements}. Word, Excel, PowerPoint and 1 TB of OneDrive on your own account, no international card.',
    },
  },
  'free-fire-diamants': {
    fr: {
      title: 'Recharger des diamants Free Fire en Tunisie, en dinars',
      description:
        'Diamants Free Fire crédités sur votre compte, réglés en dinars par {paiements}. Vous donnez votre identifiant de joueur, jamais votre mot de passe.',
    },
    ar: {
      title: 'شحن ألماس Free Fire من تونس بالدينار',
      description:
        'ألماس Free Fire يُشحن على حسابك، بالدينار التونسي عبر {paiements}. تعطينا معرّف اللاعب فقط، ولا كلمة سرّك أبدًا.',
    },
    en: {
      title: 'Top up Free Fire diamonds in Tunisia, in dinars',
      description:
        'Free Fire diamonds credited to your account, paid in Tunisian dinars with {paiements}. You give your player ID, never your password.',
    },
  },
  'claude-pro': {
    fr: {
      title: 'Payer Claude Pro en Tunisie, en dinars',
      description:
        'L’abonnement Claude Pro d’Anthropic réglé en dinars tunisiens par {paiements}, activé sur le compte que vous utilisez déjà.',
    },
    ar: {
      title: 'خلّص Claude Pro من تونس بالدينار',
      description:
        'اشتراك Claude Pro من Anthropic يتخلّص بالدينار التونسي عبر {paiements}، ويتفعّل على الحساب اللي تستعملو.',
    },
    en: {
      title: 'Pay for Claude Pro in Tunisia, in dinars',
      description:
        'Anthropic’s Claude Pro subscription paid in Tunisian dinars with {paiements}, activated on the account you already use.',
    },
  },
  'google-ai-pro': {
    fr: {
      title: 'Google AI Pro (Gemini) en Tunisie, en dinars',
      description:
        'Gemini Advanced et le stockage Google One réglés en dinars par {paiements}, activés sur votre propre compte Google.',
    },
    ar: {
      title: 'Google AI Pro (Gemini) في تونس بالدينار',
      description: 'Gemini Advanced وتخزين Google One يتخلّصو بالدينار عبر {paiements}، ويتفعّلو على حسابك في Google.',
    },
    en: {
      title: 'Google AI Pro (Gemini) in Tunisia, in dinars',
      description:
        'Gemini Advanced and Google One storage paid in dinars with {paiements}, activated on your own Google account.',
    },
  },
  supergrok: {
    fr: {
      title: 'Payer SuperGrok (xAI) en Tunisie, en dinars',
      description:
        'L’abonnement SuperGrok réglé en dinars tunisiens par {paiements}, activé sur votre propre compte xAI.',
    },
    ar: {
      title: 'خلّص SuperGrok من تونس بالدينار',
      description: 'اشتراك SuperGrok يتخلّص بالدينار التونسي عبر {paiements}، ويتفعّل على حسابك في xAI.',
    },
    en: {
      title: 'Pay for SuperGrok (xAI) in Tunisia, in dinars',
      description:
        'The SuperGrok subscription paid in Tunisian dinars with {paiements}, activated on your own xAI account.',
    },
  },
  'canva-pro': {
    fr: {
      title: 'Payer Canva Pro en Tunisie, en dinars',
      description:
        'Canva Pro réglé en dinars tunisiens par {paiements}, activé sur votre propre compte. Sans carte bancaire internationale.',
    },
    ar: {
      title: 'خلّص Canva Pro من تونس بالدينار',
      description: 'Canva Pro يتخلّص بالدينار التونسي عبر {paiements}، ويتفعّل على حسابك الشخصي. دون بطاقة بنكية دولية.',
    },
    en: {
      title: 'Pay for Canva Pro in Tunisia, in dinars',
      description:
        'Canva Pro paid in Tunisian dinars with {paiements}, activated on your own account. No international bank card.',
    },
  },
  'linkedin-premium': {
    fr: {
      title: 'LinkedIn Premium en Tunisie, payé en dinars',
      description:
        'Votre abonnement LinkedIn Premium réglé en dinars par {paiements}, sur votre propre profil LinkedIn.',
    },
    ar: {
      title: 'LinkedIn Premium في تونس بالدينار',
      description: 'اشتراك LinkedIn Premium يتخلّص بالدينار عبر {paiements}، على حسابك الشخصي في LinkedIn.',
    },
    en: {
      title: 'LinkedIn Premium in Tunisia, paid in dinars',
      description:
        'Your LinkedIn Premium subscription paid in dinars with {paiements}, on your own LinkedIn profile.',
    },
  },
  'spotify-premium': {
    fr: {
      title: 'Spotify Premium en Tunisie, payé en dinars',
      description:
        'Spotify Premium Individual réglé en dinars par {paiements}, sur votre propre compte. Jamais un compte partagé.',
    },
    ar: {
      title: 'Spotify Premium في تونس بالدينار',
      description: 'Spotify Premium Individual يتخلّص بالدينار عبر {paiements}، على حسابك الشخصي. موش حساب مشترك.',
    },
    en: {
      title: 'Spotify Premium in Tunisia, paid in dinars',
      description:
        'Spotify Premium Individual paid in dinars with {paiements}, on your own account. Never a shared account.',
    },
  },
  'youtube-premium': {
    fr: {
      title: 'YouTube Premium en Tunisie, payé en dinars',
      description:
        'YouTube Premium et YouTube Music réglés en dinars tunisiens par {paiements}, activés sur votre propre compte Google.',
    },
    ar: {
      title: 'YouTube Premium في تونس بالدينار',
      description: 'YouTube Premium وYouTube Music يتخلّصو بالدينار التونسي عبر {paiements}، ويتفعّلو على حسابك في Google.',
    },
    en: {
      title: 'YouTube Premium in Tunisia, paid in dinars',
      description:
        'YouTube Premium and YouTube Music paid in Tunisian dinars with {paiements}, activated on your own Google account.',
    },
  },
  netflix: {
    fr: {
      title: 'Netflix en Tunisie sur votre propre compte',
      description:
        'Nous réglons votre facture Netflix en dinars, avec le forfait que vous choisissez. Pas de compte partagé : le profil reste entièrement le vôtre.',
    },
    ar: {
      title: 'Netflix في تونس على حسابك الشخصي',
      description:
        'نخلّصولك فاتورة Netflix بالدينار، بالصيغة اللي تختارها. موش حساب مشترك: الحساب يبقى متاعك وحدك.',
    },
    en: {
      title: 'Netflix in Tunisia on your own account',
      description:
        'We settle your Netflix bill in dinars, on the plan you choose. Not a shared account: the profile stays entirely yours.',
    },
  },
  'coursera-plus': {
    fr: {
      title: 'Coursera Plus en Tunisie, payé en dinars',
      description:
        'L’abonnement Coursera Plus réglé en dinars tunisiens par {paiements}, sur votre propre compte Coursera.',
    },
    ar: {
      title: 'Coursera Plus في تونس بالدينار',
      description: 'اشتراك Coursera Plus يتخلّص بالدينار التونسي عبر {paiements}، على حسابك في Coursera.',
    },
    en: {
      title: 'Coursera Plus in Tunisia, paid in dinars',
      description:
        'The Coursera Plus subscription paid in Tunisian dinars with {paiements}, on your own Coursera account.',
    },
  },
  'udemy-cours': {
    fr: {
      title: 'Acheter un cours Udemy en Tunisie, en dinars',
      description:
        'Envoyez-nous le lien du cours : nous l’achetons sur votre propre compte Udemy et vous réglez en dinars par {paiements}.',
    },
    ar: {
      title: 'اشري دورة Udemy من تونس بالدينار',
      description:
        'ابعثلنا رابط الدورة: نشريوها على حسابك الشخصي في Udemy وانت تخلّص بالدينار عبر {paiements}.',
    },
    en: {
      title: 'Buy a Udemy course in Tunisia, in dinars',
      description:
        'Send us the course link: we buy it on your own Udemy account and you pay in dinars with {paiements}.',
    },
  },
  'github-copilot': {
    fr: {
      title: 'GitHub Copilot en Tunisie, payé en dinars',
      description:
        'L’abonnement GitHub Copilot réglé en dinars tunisiens, activé sur votre propre compte GitHub. Sans carte bancaire internationale.',
    },
    ar: {
      title: 'GitHub Copilot في تونس بالدينار',
      description: 'اشتراك GitHub Copilot يتخلّص بالدينار التونسي، ويتفعّل على حسابك في GitHub. دون بطاقة بنكية دولية.',
    },
    en: {
      title: 'GitHub Copilot in Tunisia, paid in dinars',
      description:
        'The GitHub Copilot subscription paid in Tunisian dinars, activated on your own GitHub account. No international bank card.',
    },
  },
  'compte-developpeur-google-play': {
    fr: {
      title: 'Frais développeur Google Play depuis la Tunisie',
      description:
        'Nous réglons les frais d’inscription Google Play Console en dinars, sur votre propre compte développeur. Publiez votre application sans carte en devises.',
    },
    ar: {
      title: 'معلوم مطوّر Google Play من تونس',
      description:
        'نخلّصو معلوم التسجيل في Google Play Console بالدينار، على حسابك الشخصي كمطوّر. انشر تطبيقك دون بطاقة بالعملة الصعبة.',
    },
    en: {
      title: 'Google Play developer fee from Tunisia',
      description:
        'We settle the Google Play Console registration fee in dinars, on your own developer account. Publish your app without a foreign-currency card.',
    },
  },
  'apple-developer-program': {
    fr: {
      title: 'Apple Developer Program depuis la Tunisie',
      description:
        'La cotisation annuelle Apple Developer réglée en dinars tunisiens, sur votre propre compte développeur Apple.',
    },
    ar: {
      title: 'Apple Developer Program من تونس',
      description: 'الاشتراك السنوي في Apple Developer يتخلّص بالدينار التونسي، على حسابك الشخصي كمطوّر في Apple.',
    },
    en: {
      title: 'Apple Developer Program from Tunisia',
      description:
        'The annual Apple Developer membership paid in Tunisian dinars, on your own Apple developer account.',
    },
  },
  'paiement-cloud-hebergement-domaine': {
    fr: {
      title: 'Payer AWS, un hébergement ou un domaine en dinars',
      description:
        'Facture AWS, hébergement web ou nom de domaine réglés en dinars tunisiens, sur vos propres comptes. Sans carte bancaire internationale.',
    },
    ar: {
      title: 'خلّص AWS أو استضافة أو نطاق بالدينار',
      description:
        'فاتورة AWS أو استضافة موقع أو اسم نطاق تتخلّص بالدينار التونسي، على حساباتك الخاصة. دون بطاقة بنكية دولية.',
    },
    en: {
      title: 'Pay AWS, hosting or a domain in dinars',
      description:
        'An AWS bill, web hosting or a domain name settled in Tunisian dinars, on your own accounts. No international bank card.',
    },
  },
  'steam-wallet': {
    fr: {
      title: 'Recharge Steam Wallet en Tunisie, en dinars',
      description:
        'Code officiel Steam Wallet livré contre un paiement en dinars par {paiements}, à créditer sur votre propre compte Steam.',
    },
    ar: {
      title: 'شحن Steam Wallet في تونس بالدينار',
      description:
        'كود Steam Wallet رسمي يتسلّم مقابل خلاص بالدينار عبر {paiements}، تشحنو على حسابك في Steam.',
    },
    en: {
      title: 'Steam Wallet top-up in Tunisia, in dinars',
      description:
        'An official Steam Wallet code delivered against a dinar payment with {paiements}, to credit to your own Steam account.',
    },
  },
  psn: {
    fr: {
      title: 'Carte PlayStation Network en Tunisie, en dinars',
      description:
        'Code PSN officiel livré contre un paiement en dinars tunisiens, à créditer sur votre propre compte PlayStation Network.',
    },
    ar: {
      title: 'بطاقة PlayStation Network في تونس بالدينار',
      description: 'كود PSN رسمي يتسلّم مقابل خلاص بالدينار التونسي، تشحنو على حسابك في PlayStation Network.',
    },
    en: {
      title: 'PlayStation Network card in Tunisia, in dinars',
      description:
        'An official PSN code delivered against a Tunisian dinar payment, to credit to your own PlayStation Network account.',
    },
  },
  xbox: {
    fr: {
      title: 'Carte Xbox en Tunisie, payée en dinars',
      description:
        'Code Xbox officiel livré contre un paiement en dinars par {paiements}, à créditer sur votre propre compte Xbox.',
    },
    ar: {
      title: 'بطاقة Xbox في تونس بالدينار',
      description: 'كود Xbox رسمي يتسلّم مقابل خلاص بالدينار عبر {paiements}، تشحنو على حسابك في Xbox.',
    },
    en: {
      title: 'Xbox card in Tunisia, paid in dinars',
      description:
        'An official Xbox code delivered against a dinar payment with {paiements}, to credit to your own Xbox account.',
    },
  },
  'carte-google-play': {
    fr: {
      title: 'Carte cadeau Google Play en Tunisie, en dinars',
      description:
        'Code Google Play officiel livré contre un paiement en dinars, à créditer sur votre propre compte pour vos applications et vos jeux.',
    },
    ar: {
      title: 'بطاقة Google Play في تونس بالدينار',
      description: 'كود Google Play رسمي يتسلّم مقابل خلاص بالدينار، تشحنو على حسابك باش تشري تطبيقات وألعاب.',
    },
    en: {
      title: 'Google Play gift card in Tunisia, in dinars',
      description:
        'An official Google Play code delivered against a dinar payment, to credit to your own account for apps and games.',
    },
  },
  'carte-apple': {
    fr: {
      title: 'Carte cadeau Apple en Tunisie, en dinars',
      description:
        'Code Apple officiel livré contre un paiement en dinars tunisiens, à créditer sur votre propre identifiant Apple.',
    },
    ar: {
      title: 'بطاقة Apple في تونس بالدينار',
      description: 'كود Apple رسمي يتسلّم مقابل خلاص بالدينار التونسي، تشحنو على معرّف Apple متاعك.',
    },
    en: {
      title: 'Apple gift card in Tunisia, in dinars',
      description:
        'An official Apple code delivered against a Tunisian dinar payment, to credit to your own Apple ID.',
    },
  },
};
