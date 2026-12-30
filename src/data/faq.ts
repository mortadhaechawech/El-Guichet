import { withMethods } from '@/lib/payments';
import type { Locale } from '@/i18n';

export type FaqItem = { q: string; a: string };

/**
 * The FAQ lives in TypeScript rather than JSON so the answers can stay long
 * and readable. To add a question, add one entry to each of the three arrays —
 * they are kept in the same order on purpose.
 */
const FAQ: Record<Locale, FaqItem[]> = {
  fr: [
    {
      q: 'Dois-je donner mon mot de passe ?',
      a: "Non, jamais. Pour un abonnement activé sur votre compte, nous n’avons besoin que de l’adresse e-mail liée à ce compte. Ce site ne contient aucun champ de mot de passe, et nous ne vous en demanderons pas non plus sur WhatsApp.",
    },
    {
      q: 'Comment se passe le paiement ?',
      a: "Vous choisissez votre produit, vous ouvrez WhatsApp avec le bouton de commande, et nous vous confirmons le montant en dinars. Vous payez ensuite par {paiements}, puis vous nous envoyez le reçu. Aucun paiement n’est encaissé sur le site lui-même.",
    },
    {
      q: 'Combien de temps faut-il pour recevoir ma commande ?',
      a: "Les codes de cartes cadeaux partent généralement dans l’heure. Les abonnements activés sur votre compte demandent le plus souvent entre une et six heures, parfois jusqu’à 24 heures pour les services qui vérifient le paiement de leur côté. Le compte à rebours part de la validation de votre paiement, pas de l’envoi du message : comptez 1 à 24 h après cette validation. Le délai propre à chaque produit est indiqué sur sa fiche.",
    },
    {
      q: 'Quels moyens de paiement acceptez-vous ?',
      a: "Nous acceptons {paiements_et}. La liste ci-dessus est celle des moyens réellement actifs : elle est tenue à jour depuis l’administration du site, donc elle ne promet jamais un moyen que nous ne pouvons pas encaisser. Les coordonnées exactes vous sont données sur WhatsApp au moment de la commande, jamais affichées publiquement.",
    },
    {
      q: 'Pourquoi devez-vous me demander une preuve de paiement ?',
      a: "Parce qu’aucun paiement n’est encaissé sur ce site : vous payez depuis votre propre application bancaire, et nous n’avons aucun moyen automatique de savoir que le virement est arrivé. La capture d’écran, avec votre référence de commande, nous permet de rapprocher votre paiement de votre commande et de lancer la livraison sans vous faire attendre. Elle part par WhatsApp et ne transite jamais par ce site : il n’y a aucun champ d’envoi de fichier ici.",
    },
    {
      q: 'Est-ce que ce sont des comptes partagés ?',
      a: "Non. Nous ne vendons que des abonnements personnels activés sur votre propre compte, et des cartes cadeaux officielles. Nous ne proposons ni comptes partagés, ni abonnements à des flux de chaînes de télévision, ni clés de licence revendues.",
    },
    {
      q: 'Puis-je garder mon compte après l’abonnement ?',
      a: "Oui, c’est le principe. Le compte est le vôtre avant et après : nous réglons simplement la facture. Vous pouvez résilier, changer de formule ou nous demander de renouveler, comme vous voulez.",
    },
    {
      q: 'Que faire si le code de ma carte cadeau ne fonctionne pas ?',
      a: "Le plus souvent, c’est une question de région : un code acheté pour une région ne se crédite que sur un compte de cette même région. Indiquez-nous la région de votre compte au moment de la commande. Si le code est bien de la bonne région et qu’il ne fonctionne pas, écrivez-nous : nous le vérifions avec le fournisseur.",
    },
    {
      q: 'Puis-je être remboursé ?',
      a: "Un code de carte cadeau déjà envoyé ne peut pas être remboursé, parce qu’il est immédiatement utilisable. Si nous n’avons pas pu réaliser la commande, vous êtes remboursé intégralement. Le détail est sur la page Politique de remboursement.",
    },
    {
      q: 'Les prix affichés sont-ils les prix finaux ?',
      a: "Oui. Le prix affiché est en dinars tunisiens et correspond au total à payer, sans frais de change ajoutés ensuite. Pour les factures variables (cloud, hébergement, nom de domaine), le prix est calculé sur le montant exact de votre facture et vous est confirmé avant paiement.",
    },
    {
      q: 'Êtes-vous affiliés à ChatGPT, Netflix, Spotify ou aux autres marques ?',
      a: "Non. elGuichet est un service tunisien indépendant. Les marques citées appartiennent à leurs propriétaires respectifs, et nous ne sommes affiliés à aucun d’eux, ni sponsorisés, ni mandatés par eux. Aucun logo de marque n’est affiché sur ce site : les visuels sont les nôtres, et le nom du service est écrit en toutes lettres pour que vous sachiez ce que vous achetez. Nous sommes un revendeur indépendant : nous payons pour vous un abonnement personnel sur votre propre compte, ou nous vous fournissons une carte cadeau officielle.",
    },
  ],
  ar: [
    {
      q: 'هل يجب أن أعطي كلمة سرّي؟',
      a: 'لا، أبدًا. بالنسبة لاشتراك يُفعَّل على حسابك، نحتاج فقط إلى عنوان البريد الإلكتروني المرتبط بذلك الحساب. هذا الموقع لا يحتوي على أي خانة لكلمة السرّ، ولن نطلبها منك عبر واتساب أيضًا.',
    },
    {
      q: 'كيف يتمّ الدفع؟',
      a: 'تختار منتجك، تفتح واتساب عبر زرّ الطلب، ونؤكّد لك المبلغ بالدينار. ثم تدفع عبر {paiements}، وترسل لنا الوصل. لا يُحصَّل أي دفع عبر الموقع نفسه.',
    },
    {
      q: 'كم من الوقت يلزم لاستلام طلبي؟',
      a: 'رموز بطاقات الهدايا تُرسل عادةً في ظرف ساعة. الاشتراكات المفعَّلة على حسابك تستغرق غالبًا بين ساعة وستّ ساعات، وأحيانًا إلى 24 ساعة للخدمات التي تتحقّق من الدفع من جهتها. المدّة تُحتسب من لحظة التثبّت من دفعك لا من لحظة إرسال الرسالة: من ساعة إلى 24 ساعة بعد ذلك التثبّت. ومدّة كل منتج مذكورة في بطاقته.',
    },
    {
      q: 'ما هي وسائل الدفع التي تقبلونها؟',
      a: 'نقبل {paiements_et}. القائمة أعلاه هي الوسائل المفعّلة فعلًا: تُحدَّث من لوحة إدارة الموقع، فلا نَعِد أبدًا بوسيلة لا يمكننا قبض المبلغ عبرها. أما التفاصيل الدقيقة فتُعطى لك عبر واتساب عند الطلب، ولا تُعرض علنًا.',
    },
    {
      q: 'لماذا تطلبون منّي إثبات الدفع؟',
      a: 'لأنّ الموقع لا يقبض أيّ مبلغ: أنت تدفع من تطبيق بنكك، وليس لدينا أيّ وسيلة آلية لمعرفة وصول التحويل. لقطة الشاشة، ومعها مرجع طلبك، تمكّننا من ربط دفعك بطلبك وإطلاق التسليم دون انتظار. تُرسل عبر واتساب ولا تمرّ بهذا الموقع أبدًا: لا يوجد هنا أيّ حقل لإرسال ملف.',
    },
    {
      q: 'هل هي حسابات مشتركة؟',
      a: 'لا. نبيع فقط اشتراكات شخصية تُفعَّل على حسابك أنت، وبطاقات هدايا رسمية. لا نقدّم حسابات مشتركة ولا بثّ قنوات تلفزية ولا مفاتيح تراخيص معاد بيعها.',
    },
    {
      q: 'هل يمكنني الاحتفاظ بحسابي بعد الاشتراك؟',
      a: 'نعم، هذا هو المبدأ. الحساب حسابك قبل وبعد: نحن نخلّص الفاتورة فقط. يمكنك إلغاء الاشتراك أو تغيير الصيغة أو طلب التجديد منّا، كما تشاء.',
    },
    {
      q: 'ماذا أفعل إذا لم يعمل رمز بطاقة الهدية؟',
      a: 'في أغلب الحالات تكون المسألة متعلّقة بالمنطقة: رمز مشترى لمنطقة معيّنة لا يُشحن إلا على حساب من نفس المنطقة. أعلمنا بمنطقة حسابك عند الطلب. وإذا كان الرمز من المنطقة الصحيحة ولم يعمل، راسلنا ونتحقّق منه مع المزوّد.',
    },
    {
      q: 'هل يمكنني استرجاع المبلغ؟',
      a: 'رمز بطاقة هدية تمّ إرساله لا يمكن استرجاعه، لأنه قابل للاستعمال فورًا. أمّا إذا لم نتمكّن من تنفيذ الطلب، فيُسترجع لك المبلغ كاملًا. التفاصيل في صفحة سياسة الاسترجاع.',
    },
    {
      q: 'هل الأسعار المعروضة نهائية؟',
      a: 'نعم. السعر المعروض بالدينار التونسي وهو المبلغ الجملي المطلوب، دون مصاريف صرف تُضاف لاحقًا. أمّا الفواتير المتغيّرة (سحابة، استضافة، اسم نطاق) فيُحتسب سعرها على المبلغ الدقيق لفاتورتك ويُؤكَّد لك قبل الدفع.',
    },
    {
      q: 'هل أنتم تابعون لـ ChatGPT أو Netflix أو Spotify أو غيرها من العلامات؟',
      a: 'لا. elGuichet خدمة تونسية مستقلّة. العلامات التجارية المذكورة ملك لأصحابها، ولسنا تابعين لأيٍّ منها ولا مدعومين ولا مفوَّضين منها. لا يُعرض أيّ شعار لعلامة تجارية على هذا الموقع: الصور من صنعنا، واسم الخدمة مكتوب بالحروف حتى تعرف ما تشتريه. نحن بائع مستقلّ: ندفع عنك اشتراكًا شخصيًا على حسابك الخاص، أو نوفّر لك بطاقة هدية رسمية.',
    },
  ],
  en: [
    {
      q: 'Do I have to give you my password?',
      a: 'No, never. For a subscription activated on your account we only need the email address linked to that account. This site has no password field anywhere, and we will not ask for one on WhatsApp either.',
    },
    {
      q: 'How does payment work?',
      a: 'You pick your product, open WhatsApp with the order button, and we confirm the amount in dinars. You then pay by {paiements} and send us the receipt. No payment is taken on the site itself.',
    },
    {
      q: 'How long does an order take?',
      a: 'Gift card codes usually go out within the hour. Subscriptions activated on your account most often take between one and six hours, and occasionally up to 24 hours for services that verify the payment on their side. The clock starts when your payment is confirmed, not when you send the message: 1 to 24 hours after that confirmation. Each product’s own time is shown on its page.',
    },
    {
      q: 'Which payment methods do you accept?',
      a: 'We accept {paiements_et}. That list is the methods actually in service: it is kept up to date from the site\u2019s admin area, so it never promises one we cannot be paid through. The exact details are given to you on WhatsApp when you order, never shown publicly.',
    },
    {
      q: 'Why do you need proof of payment?',
      a: 'Because no payment is taken on this site: you pay from your own banking app, and we have no automatic way of knowing the transfer has arrived. The screenshot, together with your order reference, lets us match your payment to your order and start the delivery without keeping you waiting. It goes through WhatsApp and never passes through this site \u2014 there is no file upload field here.',
    },
    {
      q: 'Are these shared accounts?',
      a: 'No. We sell only personal subscriptions activated on your own account, and official gift cards. We do not offer shared accounts, television channel streams or resold licence keys.',
    },
    {
      q: 'Do I keep my account after the subscription?',
      a: 'Yes, that is the whole point. The account is yours before and after; we simply settle the bill. You can cancel, change plan, or ask us to renew, as you prefer.',
    },
    {
      q: 'What if my gift card code does not work?',
      a: 'Most often it is a region mismatch: a code bought for one region only redeems on an account in that same region. Tell us your account region when you order. If the code is from the right region and still fails, message us and we will check it with the supplier.',
    },
    {
      q: 'Can I get a refund?',
      a: 'A gift card code that has already been sent cannot be refunded, because it is usable immediately. If we could not carry out the order, you are refunded in full. The details are on the Refund policy page.',
    },
    {
      q: 'Are the prices shown the final prices?',
      a: 'Yes. The price shown is in Tunisian dinars and is the total to pay, with no exchange fees added later. For variable invoices (cloud, hosting, domain name) the price is worked out from the exact amount of your invoice and confirmed before you pay.',
    },
    {
      q: 'Are you affiliated with ChatGPT, Netflix, Spotify or the other brands?',
      a: 'No. elGuichet is an independent Tunisian service. The brands mentioned belong to their respective owners, and we are not affiliated with, sponsored by or authorised by any of them. No brand logo is shown on this site: the artwork is our own, and the name of the service is written out so you know what you are buying. We are an independent reseller: we pay for a personal subscription on your own account, or we supply an official gift card.',
    },
  ],
};

export const getFaq = (locale: Locale): FaqItem[] =>
  (FAQ[locale] ?? FAQ.fr).map((item) => ({
    ...item,
    q: withMethods(item.q, locale),
    a: withMethods(item.a, locale),
  }));
