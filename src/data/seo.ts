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
  | 'cart'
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
  /*
   * The cart is noindex, so this is the browser tab and nothing else: there is
   * no query to rank for, and the page is empty for a crawler by definition.
   */
  cart: {
    fr: {
      title: 'Votre panier',
      description: 'Les abonnements et cartes cadeaux que vous avez retenus, avec le total en dinars, à commander sur WhatsApp.',
    },
    ar: {
      title: 'سلّتك',
      description: 'الاشتراكات وبطاقات الهدايا اللي اخترتهم، مع المجموع بالدينار، للطلب على WhatsApp.',
    },
    en: {
      title: 'Your cart',
      description: 'The subscriptions and gift cards you picked, with the total in dinars, to order on WhatsApp.',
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
      title: 'ChatGPT Plus en Tunisie, payé en dinars',
      description:
        'Abonnement ChatGPT Plus à partir de {prix} DT, réglé en dinars par {paiements}. Activation sur votre propre compte OpenAI {delai}, sans carte internationale.',
    },
    ar: {
      title: 'ChatGPT Plus في تونس، مخلّص بالدينار',
      description:
        'اشتراك ChatGPT Plus من {prix} دينار، يتخلّص بالدينار عبر {paiements}. التفعيل على حسابك الشخصي في OpenAI {delai}، بلا بطاقة دولية.',
    },
    en: {
      title: 'ChatGPT Plus in Tunisia, paid in dinars',
      description:
        'A ChatGPT Plus subscription from {prix} DT, paid in dinars with {paiements}. Activated on your own OpenAI account {delai}, no international card.',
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
      title: 'Claude Pro en Tunisie, payé en dinars',
      description:
        'Claude Pro avec Claude Code inclus, à partir de {prix} DT en dinars par {paiements}. Posé sur votre compte Claude {delai} : nous ne demandons jamais votre mot de passe.',
    },
    ar: {
      title: 'Claude Pro في تونس، مخلّص بالدينار',
      description:
        'Claude Pro مع Claude Code مشمول، من {prix} دينار بالدينار عبر {paiements}. يتحطّ على حسابك في Claude {delai}: ما نطلبوش كلمة سرّك أبدًا.',
    },
    en: {
      title: 'Claude Pro in Tunisia, paid in dinars',
      description:
        'Claude Pro with Claude Code included, from {prix} DT in dinars with {paiements}. Put on your Claude account {delai}: we never ask for your password.',
    },
  },
  'google-ai-pro': {
    fr: {
      title: 'Google AI Pro en Tunisie, payé en dinars',
      description:
        'Google AI Pro et ses 5 To de stockage à partir de {prix} DT, en dinars par {paiements}. Activé sur votre compte Google {delai}, YouTube Premium Lite compris.',
    },
    ar: {
      title: 'Google AI Pro في تونس، مخلّص بالدينار',
      description:
        'Google AI Pro و5 تيرابايت تخزين من {prix} دينار، بالدينار عبر {paiements}. يتفعّل على حساب Google متاعك {delai}، وYouTube Premium Lite مشمول.',
    },
    en: {
      title: 'Google AI Pro in Tunisia, paid in dinars',
      description:
        'Google AI Pro and its 5 TB of storage from {prix} DT, in dinars with {paiements}. Activated on your Google account {delai}, YouTube Premium Lite included.',
    },
  },
  supergrok: {
    fr: {
      title: 'SuperGrok en Tunisie, payé en dinars',
      description:
        'Abonnement SuperGrok à partir de {prix} DT, réglé en dinars par {paiements}. Activation sur votre propre compte {delai}, sans carte en devise.',
    },
    ar: {
      title: 'SuperGrok في تونس، مخلّص بالدينار',
      description:
        'اشتراك SuperGrok من {prix} دينار، يتخلّص بالدينار عبر {paiements}. التفعيل على حسابك الشخصي {delai}، بلا بطاقة بالعملة الأجنبية.',
    },
    en: {
      title: 'SuperGrok in Tunisia, paid in dinars',
      description:
        'A SuperGrok subscription from {prix} DT, paid in dinars with {paiements}. Activated on your own account {delai}, with no foreign-currency card.',
    },
  },
  'canva-pro': {
    fr: {
      title: 'Canva Pro en Tunisie, payé en dinars',
      description:
        'Canva Pro à partir de {prix} DT, réglé en dinars par {paiements}. Activé sur votre propre compte Canva {delai} : vos designs et vos dossiers restent en place.',
    },
    ar: {
      title: 'Canva Pro في تونس، مخلّص بالدينار',
      description:
        'Canva Pro من {prix} دينار، يتخلّص بالدينار عبر {paiements}. يتفعّل على حسابك الشخصي في Canva {delai}: تصاميمك ومجلّداتك يبقاو كيما هوما.',
    },
    en: {
      title: 'Canva Pro in Tunisia, paid in dinars',
      description:
        'Canva Pro from {prix} DT, paid in dinars with {paiements}. Activated on your own Canva account {delai}: your designs and folders stay where they are.',
    },
  },
  'capcut-pro': {
    fr: {
      title: 'CapCut Pro en Tunisie, payé en dinars',
      description:
        'CapCut Pro à partir de {prix} DT, en dinars par {paiements} : 1 To de stockage et 1 200 crédits IA par mois, activés sur votre compte CapCut {delai}.',
    },
    ar: {
      title: 'CapCut Pro في تونس، مخلّص بالدينار',
      description:
        'CapCut Pro من {prix} دينار، بالدينار عبر {paiements}: 1 تيرابايت تخزين و1200 رصيد ذكاء اصطناعي في الشهر، يتفعّلو على حسابك في CapCut {delai}.',
    },
    en: {
      title: 'CapCut Pro in Tunisia, paid in dinars',
      description:
        'CapCut Pro from {prix} DT, in dinars with {paiements}: 1 TB of storage and 1,200 AI credits a month, activated on your CapCut account {delai}.',
    },
  },
  'linkedin-premium': {
    fr: {
      title: 'LinkedIn Premium en Tunisie, payé en dinars',
      description:
        'LinkedIn Premium à partir de {prix} DT, en dinars par {paiements} : 5 InMail par mois, visiteurs sur 365 jours et LinkedIn Learning, sur votre profil {delai}.',
    },
    ar: {
      title: 'LinkedIn Premium في تونس، مخلّص بالدينار',
      description:
        'LinkedIn Premium من {prix} دينار، بالدينار عبر {paiements}: 5 InMail في الشهر، وزوّار على 365 يوم، وLinkedIn Learning، على بروفايلك {delai}.',
    },
    en: {
      title: 'LinkedIn Premium in Tunisia, paid in dinars',
      description:
        'LinkedIn Premium from {prix} DT, in dinars with {paiements}: 5 InMails a month, 365 days of viewers and LinkedIn Learning, on your profile {delai}.',
    },
  },
  'spotify-premium': {
    fr: {
      title: 'Spotify Premium en Tunisie, payé en dinars',
      description:
        'Spotify Premium Individual à partir de {prix} DT, en dinars par {paiements}. Compte individuel sur votre profil, jamais une place en plan Famille. Actif {delai}.',
    },
    ar: {
      title: 'Spotify Premium في تونس، مخلّص بالدينار',
      description:
        'Spotify Premium Individual من {prix} دينار، بالدينار عبر {paiements}. حساب فردي على بروفايلك، موش بلاصة في باقة عائلية. يولّي فعّال {delai}.',
    },
    en: {
      title: 'Spotify Premium in Tunisia, paid in dinars',
      description:
        'Spotify Premium Individual from {prix} DT, in dinars with {paiements}. An individual account on your own profile, never a Family-plan slot. Live {delai}.',
    },
  },
  'youtube-premium': {
    fr: {
      title: 'YouTube Premium en Tunisie, payé en dinars',
      description:
        'YouTube Premium à partir de {prix} DT en dinars par {paiements} : vidéos sans publicité, lecture en arrière-plan et YouTube Music, sur votre compte Google {delai}.',
    },
    ar: {
      title: 'YouTube Premium في تونس، مخلّص بالدينار',
      description:
        'YouTube Premium من {prix} دينار بالدينار عبر {paiements}: فيديوهات بلا إشهار، وتشغيل في الخلفية، وYouTube Music، على حساب Google متاعك {delai}.',
    },
    en: {
      title: 'YouTube Premium in Tunisia, paid in dinars',
      description:
        'YouTube Premium from {prix} DT in dinars with {paiements}: ad-free videos, background play and YouTube Music, on your Google account {delai}.',
    },
  },
  netflix: {
    fr: {
      title: 'Netflix en Tunisie, payé en dinars',
      description:
        'Nous réglons votre facture Netflix en dinars à partir de {prix} DT, par {paiements}. Votre propre compte, le forfait que vous choisissez, réglé {delai}.',
    },
    ar: {
      title: 'Netflix في تونس، مخلّص بالدينار',
      description:
        'إحنا نخلّصو فاتورة Netflix متاعك بالدينار من {prix} دينار، عبر {paiements}. حسابك إنت، والباقة اللي تختارها، يتخلّصو {delai}.',
    },
    en: {
      title: 'Netflix in Tunisia, paid in dinars',
      description:
        'We pay your Netflix bill in dinars from {prix} DT, with {paiements}. Your own account, the plan you choose, settled {delai}.',
    },
  },
  'coursera-plus': {
    fr: {
      title: 'Coursera Plus en Tunisie, payé en dinars',
      description:
        'Coursera Plus à partir de {prix} DT en dinars par {paiements}. Plus de 10 000 cours et certificats illimités, sur votre propre compte, {delai}.',
    },
    ar: {
      title: 'Coursera Plus في تونس، مخلّص بالدينار',
      description:
        'Coursera Plus من {prix} دينار بالدينار عبر {paiements}. أكثر من 10 آلاف دورة وشهادات بلا حدود، على حسابك إنت، {delai}.',
    },
    en: {
      title: 'Coursera Plus in Tunisia, paid in dinars',
      description:
        'Coursera Plus from {prix} DT in dinars with {paiements}. Over 10,000 courses and unlimited certificates, on your own account, {delai}.',
    },
  },
  'udemy-cours': {
    fr: {
      title: 'Achat de cours Udemy en Tunisie, payé en dinars',
      description:
        'Cours Udemy à partir de {prix} DT, réglé en dinars par {paiements}. Le cours est acheté sur votre propre compte Udemy, {delai}, sans partager votre mot de passe.',
    },
    ar: {
      title: 'شراء دورة Udemy في تونس، مخلّص بالدينار',
      description:
        'دورة Udemy من {prix} دينار، مخلّصة بالدينار عبر {paiements}. الدورة تتشرى على حسابك إنت في Udemy، {delai}، بلا ما تشارك كلمة سرّك.',
    },
    en: {
      title: 'Udemy course purchase in Tunisia, paid in dinars',
      description:
        'Udemy course from {prix} DT, paid in dinars with {paiements}. The course is bought on your own Udemy account, {delai}, without sharing your password.',
    },
  },
  'github-copilot': {
    fr: {
      title: 'GitHub Copilot en Tunisie, payé en dinars',
      description:
        'GitHub Copilot Pro à partir de {prix} DT en dinars par {paiements}. Complétion de code illimitée, crédits mensuels inclus. Posé sur votre compte GitHub {delai}.',
    },
    ar: {
      title: 'GitHub Copilot في تونس، مخلّص بالدينار',
      description:
        'GitHub Copilot Pro من {prix} دينار بالدينار عبر {paiements}. إكمال كود بلا حدود، وأرصدة شهرية مشمولة. يتحطّ على حسابك في GitHub {delai}.',
    },
    en: {
      title: 'GitHub Copilot in Tunisia, paid in dinars',
      description:
        'GitHub Copilot Pro from {prix} DT in dinars with {paiements}. Unlimited code completion, monthly credits included. Set up on your GitHub account {delai}.',
    },
  },
  'compte-developpeur-google-play': {
    fr: {
      title: 'Frais développeur Google Play en Tunisie, en dinars',
      description:
        'Frais d’inscription Google Play à {prix} DT, réglés en dinars par {paiements}. Google n’accepte pas les cartes prépayées : nous payons pour vous, compte ouvert {delai}.',
    },
    ar: {
      title: 'معلوم مطوّر Google Play في تونس، بالدينار',
      description:
        'معلوم التسجيل في Google Play بـ{prix} دينار، مخلّص بالدينار عبر {paiements}. Google ما تقبلش البطاقات المدفوعة مسبقًا: إحنا نخلّصو عليك، والحساب يتحلّ {delai}.',
    },
    en: {
      title: 'Google Play developer fee in Tunisia, in dinars',
      description:
        'Google Play registration fee at {prix} DT, paid in dinars with {paiements}. Google does not accept prepaid cards: we pay for you, account opened {delai}.',
    },
  },
  'apple-developer-program': {
    fr: {
      title: 'Apple Developer Program en Tunisie, payé en dinars',
      description:
        'Adhésion Apple Developer Program à {prix} DT, réglée en dinars par {paiements}. Publiez sur l’App Store, testez avec TestFlight. Posé sur votre compte {delai}.',
    },
    ar: {
      title: 'Apple Developer Program في تونس، مخلّص بالدينار',
      description:
        'عضوية Apple Developer Program بـ{prix} دينار، مخلّصة بالدينار عبر {paiements}. انشر في App Store وجرّب بـ TestFlight. يتحطّ على حسابك {delai}.',
    },
    en: {
      title: 'Apple Developer Program in Tunisia, paid in dinars',
      description:
        'Apple Developer Program membership at {prix} DT, paid in dinars with {paiements}. Publish on the App Store, test with TestFlight. Set up on your account {delai}.',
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
      title: 'Steam Wallet en Tunisie, payé en dinars',
      description:
        'Code Steam Wallet à partir de {prix} DT, réglé en dinars par {paiements}. Livré {delai} et crédité sur votre propre compte Steam, à dépenser comme vous voulez.',
    },
    ar: {
      title: 'Steam Wallet في تونس، مخلّص بالدينار',
      description:
        'كود Steam Wallet من {prix} دينار، مخلّص بالدينار عبر {paiements}. يوصلك {delai} ويتشحن على حسابك إنت في Steam، تصرفو كيما تحبّ.',
    },
    en: {
      title: 'Steam Wallet in Tunisia, paid in dinars',
      description:
        'Steam Wallet code from {prix} DT, paid in dinars with {paiements}. Delivered {delai} and credited to your own Steam account, to spend as you like.',
    },
  },
  'psn': {
    fr: {
      title: 'PlayStation Network en Tunisie, payé en dinars',
      description:
        'Carte PSN à partir de {prix} DT, réglée en dinars par {paiements}. Code à 12 chiffres {delai}. Le code doit être de la même région que votre compte : précisez-la.',
    },
    ar: {
      title: 'PlayStation Network في تونس، مخلّص بالدينار',
      description:
        'بطاقة PSN من {prix} دينار، مخلّصة بالدينار عبر {paiements}. كود 12 رقم {delai}. الكود لازم يكون من نفس منطقة حسابك: حدّدها.',
    },
    en: {
      title: 'PlayStation Network in Tunisia, paid in dinars',
      description:
        'PSN card from {prix} DT, paid in dinars with {paiements}. 12-digit code {delai}. The code must be for the same region as your account: tell us which.',
    },
  },
  'xbox': {
    fr: {
      title: 'Xbox en Tunisie, payé en dinars',
      description:
        'Carte Xbox à partir de {prix} DT, réglée en dinars par {paiements}. Code livré {delai} et chargé sur votre propre compte Microsoft. Dites-nous le pays du compte.',
    },
    ar: {
      title: 'Xbox في تونس، مخلّص بالدينار',
      description:
        'بطاقة Xbox من {prix} دينار، مخلّصة بالدينار عبر {paiements}. الكود يوصل {delai} ويتشحن على حسابك إنت في Microsoft. قلّنا بلاد الحساب.',
    },
    en: {
      title: 'Xbox in Tunisia, paid in dinars',
      description:
        'Xbox card from {prix} DT, paid in dinars with {paiements}. Code delivered {delai} and redeemed on your own Microsoft account. Tell us the account’s country.',
    },
  },
  'carte-google-play': {
    fr: {
      title: 'Carte cadeau Google Play en Tunisie, payée en dinars',
      description:
        'Carte Google Play à partir de {prix} DT, réglée en dinars par {paiements}. Code {delai}. Le pays de votre compte Play doit correspondre à celui de la carte : dites-le-nous avant.',
    },
    ar: {
      title: 'بطاقة هدية Google Play في تونس، مخلّصة بالدينار',
      description:
        'بطاقة Google Play من {prix} دينار، مخلّصة بالدينار عبر {paiements}. الكود {delai}. بلاد حسابك في Play لازم تطابق بلاد البطاقة: قلّنا قبل.',
    },
    en: {
      title: 'Google Play gift card in Tunisia, paid in dinars',
      description:
        'Google Play card from {prix} DT, paid in dinars with {paiements}. Code {delai}. Your Play account country must match the card’s: tell us which before you order.',
    },
  },
  'carte-apple': {
    fr: {
      title: 'Carte cadeau Apple en Tunisie, payée en dinars',
      description:
        'Carte cadeau Apple à partir de {prix} DT, réglée en dinars par {paiements}. Code envoyé {delai}, crédité sur le solde de votre compte Apple : App Store, iCloud, Apple Music.',
    },
    ar: {
      title: 'بطاقة هدية Apple في تونس، مخلّصة بالدينار',
      description:
        'بطاقة هدية Apple من {prix} دينار، مخلّصة بالدينار عبر {paiements}. الكود يوصلك {delai}، ويتزاد لرصيد حسابك في Apple: App Store وiCloud وApple Music.',
    },
    en: {
      title: 'Apple Gift Card in Tunisia, paid in dinars',
      description:
        'Apple Gift Card from {prix} DT, paid in dinars with {paiements}. Code sent {delai}, credited to your Apple Account balance: App Store, iCloud, Apple Music.',
    },
  },
  'datacamp-premium': {
    fr: {
      title: 'DataCamp Premium en Tunisie, payé en dinars',
      description:
        'DataCamp Premium à partir de {prix} DT en dinars par {paiements}. Plus de 810 cours, parcours carrière, certifications et projets guidés, sur votre compte {delai}.',
    },
    ar: {
      title: 'DataCamp Premium في تونس، مخلّص بالدينار',
      description:
        'DataCamp Premium من {prix} دينار بالدينار عبر {paiements}. أكثر من 810 دورة ومسارات مهنية وشهادات ومشاريع موجّهة، على حسابك {delai}.',
    },
    en: {
      title: 'DataCamp Premium in Tunisia, paid in dinars',
      description:
        'DataCamp Premium from {prix} DT in dinars with {paiements}. Over 810 courses, career tracks, certifications and guided projects, on your account {delai}.',
    },
  },
  'manus-ai': {
    fr: {
      title: 'Manus AI en Tunisie, payé en dinars',
      description:
        'Manus AI à partir de {prix} DT en dinars par {paiements}. Abonnement posé sur votre propre compte {delai} : nous ne demandons jamais votre mot de passe.',
    },
    ar: {
      title: 'Manus AI في تونس، مخلّص بالدينار',
      description:
        'Manus AI من {prix} دينار بالدينار عبر {paiements}. الاشتراك يتحطّ على حسابك إنت {delai}: ما نطلبوش كلمة سرّك أبدًا.',
    },
    en: {
      title: 'Manus AI in Tunisia, paid in dinars',
      description:
        'Manus AI from {prix} DT in dinars with {paiements}. Subscription set up on your own account {delai}: we never ask for your password.',
    },
  },
  'nordvpn': {
    fr: {
      title: 'NordVPN en Tunisie, payé en dinars',
      description:
        'NordVPN à partir de {prix} DT en dinars par {paiements}. Abonnement activé sur votre propre compte {delai}, sans jamais partager votre mot de passe.',
    },
    ar: {
      title: 'NordVPN في تونس، مخلّص بالدينار',
      description:
        'NordVPN من {prix} دينار بالدينار عبر {paiements}. الاشتراك يتفعّل على حسابك إنت {delai}، بلا ما تشارك كلمة سرّك أبدًا.',
    },
    en: {
      title: 'NordVPN in Tunisia, paid in dinars',
      description:
        'NordVPN from {prix} DT in dinars with {paiements}. Subscription activated on your own account {delai}, without ever sharing your password.',
    },
  },
  'envato': {
    fr: {
      title: 'Envato en Tunisie, payé en dinars',
      description:
        'Envato Elements à partir de {prix} DT en dinars par {paiements}. Téléchargements illimités et licence commerciale à vie sur ce que vous téléchargez. Compte {delai}.',
    },
    ar: {
      title: 'Envato في تونس، مخلّص بالدينار',
      description:
        'Envato Elements من {prix} دينار بالدينار عبر {paiements}. تنزيلات بلا حدود ورخصة تجارية مدى الحياة على اللي تنزّلو. الحساب {delai}.',
    },
    en: {
      title: 'Envato in Tunisia, paid in dinars',
      description:
        'Envato Elements from {prix} DT in dinars with {paiements}. Unlimited downloads and a lifetime commercial licence on what you download. Account {delai}.',
    },
  },
  'figma-professional': {
    fr: {
      title: 'Figma Professional en Tunisie, payé en dinars',
      description:
        'Figma Professional à partir de {prix} DT en dinars par {paiements}. Fichiers et projets illimités, bibliothèques d’équipe, crédits d’IA inclus. Sur votre compte {delai}.',
    },
    ar: {
      title: 'Figma Professional في تونس، مخلّص بالدينار',
      description:
        'Figma Professional من {prix} دينار بالدينار عبر {paiements}. ملفّات ومشاريع بلا حدود، ومكتبات فريق، وأرصدة ذكاء اصطناعي. على حسابك {delai}.',
    },
    en: {
      title: 'Figma Professional in Tunisia, paid in dinars',
      description:
        'Figma Professional from {prix} DT in dinars with {paiements}. Unlimited files and projects, team libraries, AI credits included. On your account {delai}.',
    },
  },
  'notion-business': {
    fr: {
      title: 'Notion Business en Tunisie, payé en dinars',
      description:
        'Notion Business à partir de {prix} DT en dinars par {paiements}. Crédits d’IA par siège, 90 jours d’historique de page, export du workspace. Sur votre compte {delai}.',
    },
    ar: {
      title: 'Notion Business في تونس، مخلّص بالدينار',
      description:
        'Notion Business من {prix} دينار بالدينار عبر {paiements}. أرصدة ذكاء اصطناعي لكلّ مقعد، و90 يوم سجلّ صفحات، وتصدير مساحة الخدمة. على حسابك {delai}.',
    },
    en: {
      title: 'Notion Business in Tunisia, paid in dinars',
      description:
        'Notion Business from {prix} DT in dinars with {paiements}. AI credits per seat, 90 days of page history, workspace export. On your account {delai}.',
    },
  },
  'gamma-app': {
    fr: {
      title: 'Gamma en Tunisie, payé en dinars',
      description:
        'Gamma à partir de {prix} DT en dinars par {paiements}. Crédits mensuels, badge « Made with Gamma » retiré, jusqu’à 100 diapositives d’un coup. Compte {delai}.',
    },
    ar: {
      title: 'Gamma في تونس، مخلّص بالدينار',
      description:
        'Gamma من {prix} دينار بالدينار عبر {paiements}. أرصدة شهرية، وشارة «Made with Gamma» تتنحّى، وحتى 100 شريحة بضربة. الحساب {delai}.',
    },
    en: {
      title: 'Gamma in Tunisia, paid in dinars',
      description:
        'Gamma from {prix} DT in dinars with {paiements}. Monthly credits, the "Made with Gamma" badge removed, up to 100 slides in one go. Account {delai}.',
    },
  },
  'runway-ml': {
    fr: {
      title: 'Runway en Tunisie, payé en dinars',
      description:
        'Runway à partir de {prix} DT en dinars par {paiements}. Crédits mensuels, sans filigrane, agrandissement 4K. Posé sur votre propre compte {delai}.',
    },
    ar: {
      title: 'Runway في تونس، مخلّص بالدينار',
      description:
        'Runway من {prix} دينار بالدينار عبر {paiements}. أرصدة شهرية، بلا علامة مائية، وتكبير 4K. يتحطّ على حسابك إنت {delai}.',
    },
    en: {
      title: 'Runway in Tunisia, paid in dinars',
      description:
        'Runway from {prix} DT in dinars with {paiements}. Monthly credits, no watermarks, 4K upscaling. Set up on your own account {delai}.',
    },
  },
  'factory-ai': {
    fr: {
      title: 'Factory AI en Tunisie, payé en dinars',
      description:
        'Factory AI (Droid) à partir de {prix} DT en dinars par {paiements}. Bureau, ligne de commande et SDK, tous les modèles. Posé sur votre compte {delai}.',
    },
    ar: {
      title: 'Factory AI في تونس، مخلّص بالدينار',
      description:
        'Factory AI (Droid) من {prix} دينار بالدينار عبر {paiements}. سطح المكتب وسطر الأوامر وSDK، وكلّ النماذج. يتحطّ على حسابك {delai}.',
    },
    en: {
      title: 'Factory AI in Tunisia, paid in dinars',
      description:
        'Factory AI (Droid) from {prix} DT in dinars with {paiements}. Desktop, command line and SDK, full model availability. Set up on your account {delai}.',
    },
  },
  'freepik-premium': {
    fr: {
      title: 'Freepik Premium en Tunisie, payé en dinars',
      description:
        'Freepik Premium à partir de {prix} DT en dinars par {paiements}. Abonnement posé sur votre propre compte {delai} : nous ne demandons jamais votre mot de passe.',
    },
    ar: {
      title: 'Freepik Premium في تونس، مخلّص بالدينار',
      description:
        'Freepik Premium من {prix} دينار بالدينار عبر {paiements}. الاشتراك يتحطّ على حسابك إنت {delai}: ما نطلبوش كلمة سرّك أبدًا.',
    },
    en: {
      title: 'Freepik Premium in Tunisia, paid in dinars',
      description:
        'Freepik Premium from {prix} DT in dinars with {paiements}. Subscription set up on your own account {delai}: we never ask for your password.',
    },
  },
  'quillbot-premium': {
    fr: {
      title: 'QuillBot Premium en Tunisie, payé en dinars',
      description:
        'QuillBot Premium à {prix} DT en dinars par {paiements}. Abonnement posé sur votre propre compte {delai} : nous ne demandons jamais votre mot de passe.',
    },
    ar: {
      title: 'QuillBot Premium في تونس، مخلّص بالدينار',
      description:
        'QuillBot Premium بـ{prix} دينار بالدينار عبر {paiements}. الاشتراك يتحطّ على حسابك إنت {delai}: ما نطلبوش كلمة سرّك أبدًا.',
    },
    en: {
      title: 'QuillBot Premium in Tunisia, paid in dinars',
      description:
        'QuillBot Premium at {prix} DT in dinars with {paiements}. Subscription set up on your own account {delai}: we never ask for your password.',
    },
  },
};
