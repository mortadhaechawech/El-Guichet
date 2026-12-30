import type { Locale } from '@/i18n';

export type HowBlock = {
  /** Matches an `howItWorks.*Title` key in the dictionaries. */
  titleKey: string;
  icon: string;
  intro: string;
  points: string[];
};

/**
 * The body of /comment-ca-marche, in the three languages.
 *
 * It lives here rather than in the JSON dictionaries because these are
 * paragraphs, not labels: keeping them together makes them easy to proofread
 * and to keep in step across languages.
 */
const CONTENT: Record<Locale, HowBlock[]> = {
  fr: [
    {
      titleKey: 'howItWorks.orderingTitle',
      icon: 'whatsapp',
      intro:
        'Tout passe par WhatsApp. Le site ne prend aucun paiement et n’enregistre aucune commande : il sert à choisir, puis à ouvrir la conversation avec le bon message déjà écrit.',
      points: [
        'Choisissez le service et la formule sur sa fiche produit.',
        'Le bouton « Commander sur WhatsApp » ouvre la discussion avec un message pré-rempli : produit, formule, prix et référence de commande.',
        'Relisez ce message, modifiez-le si besoin, puis envoyez-le.',
        'Nous confirmons le montant exact en dinars et le moyen de paiement.',
      ],
    },
    {
      titleKey: 'howItWorks.ownAccountTitle',
      icon: 'shield',
      intro:
        'Pour un abonnement, le compte reste le vôtre du début à la fin. Nous réglons simplement la facture à votre place, depuis un moyen de paiement international.',
      points: [
        'Vous créez vous-même votre compte chez le service, ou vous utilisez celui que vous avez déjà.',
        'Vous nous communiquez uniquement l’adresse e-mail liée à ce compte.',
        'Nous effectuons le paiement, et l’abonnement devient actif sur votre compte.',
        'Vous gardez le contrôle total : résiliation, changement de formule, renouvellement.',
      ],
    },
    {
      titleKey: 'howItWorks.giftCardTitle',
      icon: 'gift',
      intro:
        'Pour une carte cadeau, vous recevez un code officiel que vous saisissez vous-même. Nous n’avons jamais besoin d’accéder à votre compte.',
      points: [
        'Indiquez la valeur souhaitée et la région de votre compte : un code ne se crédite que sur un compte de la même région.',
        'Après confirmation du paiement, nous vous envoyons le code sur WhatsApp.',
        'Vous le saisissez dans l’application ou sur le site officiel du service.',
        'Le solde est crédité immédiatement sur votre compte.',
      ],
    },
    {
      titleKey: 'howItWorks.timingTitle',
      icon: 'clock',
      intro:
        'Les délais dépendent du type de produit. Celui qui s’applique à votre commande est écrit sur la fiche du produit, avant que vous ne commandiez.',
      points: [
        'Cartes cadeaux : généralement dans l’heure qui suit la confirmation du paiement.',
        'Abonnements sur votre compte : le plus souvent entre une et six heures.',
        'Certains services vérifient le paiement de leur côté, ce qui peut porter le délai à 24 heures.',
        'Les frais de comptes développeurs et les factures cloud suivent le calendrier de la plateforme concernée.',
      ],
    },
    {
      titleKey: 'howItWorks.rulesTitle',
      icon: 'lock',
      intro:
        'Il est aussi utile de dire ce que nous ne proposons pas. Ces règles ne changent pas, quelle que soit la demande.',
      points: [
        'Pas de comptes partagés, ni de « places » dans un abonnement familial revendu.',
        'Pas de flux de chaînes de télévision, pas de contenu piraté.',
        'Pas de clés de licence revendues ni de logiciels crackés.',
        'Jamais de mot de passe : ni sur ce site, ni sur WhatsApp. Nous ne vous en demanderons pas.',
        'Aucun numéro de carte bancaire ni pièce d’identité ne nous est nécessaire.',
      ],
    },
  ],
  ar: [
    {
      titleKey: 'howItWorks.orderingTitle',
      icon: 'whatsapp',
      intro:
        'كل شيء يمرّ عبر واتساب. الموقع لا يقبض أي دفع ولا يسجّل أي طلب: دوره أن تختار، ثم يفتح لك المحادثة برسالة جاهزة.',
      points: [
        'اختر الخدمة والصيغة من بطاقة المنتج.',
        'زرّ «اطلب عبر واتساب» يفتح المحادثة برسالة معبّأة مسبقًا: المنتج والصيغة والسعر ومرجع الطلب.',
        'اقرأ الرسالة، عدّلها إن لزم، ثم أرسلها.',
        'نؤكّد لك المبلغ الدقيق بالدينار وطريقة الدفع.',
      ],
    },
    {
      titleKey: 'howItWorks.ownAccountTitle',
      icon: 'shield',
      intro:
        'في حالة الاشتراك، الحساب يبقى حسابك من البداية إلى النهاية. نحن نخلّص الفاتورة عنك فقط، عبر وسيلة دفع دولية.',
      points: [
        'تنشئ حسابك بنفسك لدى الخدمة، أو تستعمل الحساب الذي لديك.',
        'تعطينا فقط عنوان البريد الإلكتروني المرتبط بذلك الحساب.',
        'نقوم بالدفع، فيصبح الاشتراك فعّالًا على حسابك.',
        'تحتفظ بالتحكّم الكامل: الإلغاء، تغيير الصيغة، التجديد.',
      ],
    },
    {
      titleKey: 'howItWorks.giftCardTitle',
      icon: 'gift',
      intro:
        'في حالة بطاقة الهدية، تستلم رمزًا رسميًا تُدخله بنفسك. لا نحتاج أبدًا إلى الدخول إلى حسابك.',
      points: [
        'حدّد القيمة المطلوبة ومنطقة حسابك: الرمز لا يُشحن إلا على حساب من نفس المنطقة.',
        'بعد تأكيد الدفع، نرسل لك الرمز عبر واتساب.',
        'تُدخله في التطبيق أو في الموقع الرسمي للخدمة.',
        'يُضاف الرصيد فورًا إلى حسابك.',
      ],
    },
    {
      titleKey: 'howItWorks.timingTitle',
      icon: 'clock',
      intro:
        'المدّة تختلف حسب نوع المنتج. المدّة التي تخصّ طلبك مكتوبة في بطاقة المنتج، قبل أن تطلب.',
      points: [
        'بطاقات الهدايا: عادةً في ظرف ساعة من تأكيد الدفع.',
        'الاشتراكات على حسابك: غالبًا بين ساعة وستّ ساعات.',
        'بعض الخدمات تتحقّق من الدفع من جهتها، ممّا قد يرفع المدّة إلى 24 ساعة.',
        'معاليم حسابات المطوّرين وفواتير السحابة تتبع رزنامة المنصّة المعنيّة.',
      ],
    },
    {
      titleKey: 'howItWorks.rulesTitle',
      icon: 'lock',
      intro: 'من المفيد أيضًا أن نقول ما لا نقدّمه. هذه القواعد لا تتغيّر مهما كان الطلب.',
      points: [
        'لا حسابات مشتركة، ولا «مقاعد» في اشتراك عائلي معاد بيعه.',
        'لا بثّ قنوات تلفزية، ولا محتوى مقرصن.',
        'لا مفاتيح تراخيص معاد بيعها ولا برامج مكسورة.',
        'لا كلمة سرّ أبدًا: لا على هذا الموقع ولا عبر واتساب. لن نطلبها منك.',
        'لا نحتاج أي رقم بطاقة بنكية ولا بطاقة هويّة.',
      ],
    },
  ],
  en: [
    {
      titleKey: 'howItWorks.orderingTitle',
      icon: 'whatsapp',
      intro:
        'Everything goes through WhatsApp. The site takes no payment and records no order: its job is to help you choose, then open the conversation with the right message already written.',
      points: [
        'Pick the service and the plan on its product page.',
        'The “Order on WhatsApp” button opens the chat with a prefilled message: product, plan, price and order reference.',
        'Read it over, change it if you like, then send it.',
        'We confirm the exact amount in dinars and the payment method.',
      ],
    },
    {
      titleKey: 'howItWorks.ownAccountTitle',
      icon: 'shield',
      intro:
        'For a subscription, the account is yours from start to finish. We simply settle the bill on your behalf, from an international payment method.',
      points: [
        'You create your own account with the service, or use the one you already have.',
        'You give us only the email address linked to that account.',
        'We make the payment, and the subscription becomes active on your account.',
        'You keep full control: cancel, change plan, renew.',
      ],
    },
    {
      titleKey: 'howItWorks.giftCardTitle',
      icon: 'gift',
      intro:
        'For a gift card, you receive an official code that you enter yourself. We never need access to your account.',
      points: [
        'Tell us the value you want and your account region: a code only redeems on an account in the same region.',
        'Once the payment is confirmed, we send you the code on WhatsApp.',
        'You enter it in the app or on the service’s official site.',
        'The balance is credited to your account immediately.',
      ],
    },
    {
      titleKey: 'howItWorks.timingTitle',
      icon: 'clock',
      intro:
        'Timing depends on the type of product. The time that applies to your order is written on the product page, before you order.',
      points: [
        'Gift cards: usually within the hour after the payment is confirmed.',
        'Subscriptions on your account: most often between one and six hours.',
        'Some services verify the payment on their side, which can push it to 24 hours.',
        'Developer account fees and cloud invoices follow the schedule of the platform concerned.',
      ],
    },
    {
      titleKey: 'howItWorks.rulesTitle',
      icon: 'lock',
      intro: 'It is worth saying what we do not offer. These rules do not change, whatever the request.',
      points: [
        'No shared accounts, and no resold “seats” in a family subscription.',
        'No television channel streams, no pirated content.',
        'No resold licence keys and no cracked software.',
        'Never a password: not on this site, not on WhatsApp. We will not ask for one.',
        'We need no card number and no ID document.',
      ],
    },
  ],
};

export const getHowItWorks = (locale: Locale): HowBlock[] => CONTENT[locale] ?? CONTENT.fr;
