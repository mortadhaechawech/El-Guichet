import { CONTACT, WHATSAPP } from '@/config';
import { withMethods } from '@/lib/payments';
import type { Locale } from '@/i18n';

export type LegalSection = { heading: string; paragraphs?: string[]; bullets?: string[] };
export type LegalDocId = 'terms' | 'refund' | 'privacy';
export type LegalDoc = { updated: string; sections: LegalSection[] };

/** Bump this when the wording changes; it is shown as "last updated". */
export const LEGAL_UPDATED = '2026-12-29';

const FR: Record<LegalDocId, LegalSection[]> = {
  terms: [
    {
      heading: 'Qui vend',
      paragraphs: [
        'Le vendeur est elGuichet, un service indépendant exploité par une personne, et non une société enregistrée. Nous ne publions donc ni matricule fiscal, ni registre du commerce, ni adresse de local : il n’y en a pas, et nous préférons le dire plutôt que d’afficher des mentions empruntées.',
        `Deux canaux permettent de nous joindre : le WhatsApp ${WHATSAPP.display}, par lequel passent les commandes, et l’adresse ${CONTACT.email}, à laquelle nous répondons sous 24 heures. Les questions et les réclamations peuvent emprunter l’un ou l’autre, et chacun garde une trace écrite de vos échanges avec nous.`,
      ],
    },
    {
      heading: 'Objet du service',
      paragraphs: [
        'elGuichet est un service d’intermédiation de paiement. Nous réglons pour vous, auprès de plateformes internationales, des abonnements personnels et des cartes cadeaux officielles, et vous nous remboursez en dinars tunisiens par un moyen de paiement local.',
        'Nous ne sommes ni éditeur, ni revendeur agréé, ni représentant des services concernés. Les noms de ces services sont cités à titre descriptif, pour indiquer ce que votre commande permet de payer.',
      ],
    },
    {
      heading: 'Ce que nous vendons, et ce que nous ne vendons pas',
      paragraphs: ['Le périmètre est volontairement étroit, et il ne varie pas :'],
      bullets: [
        'Abonnements personnels activés sur votre propre compte, que vous conservez.',
        'Cartes cadeaux officielles, livrées sous forme de code à saisir vous-même.',
        'Règlement de factures nominatives : frais de compte développeur, hébergement, nom de domaine, services cloud.',
        'Nous ne vendons pas de comptes partagés, pas de places dans un abonnement familial, pas d’abonnement à des flux de chaînes de télévision, pas de clés de licence revendues et pas de logiciels modifiés.',
      ],
    },
    {
      heading: 'Commande et confirmation',
      paragraphs: [
        'Aucune commande n’est conclue sur ce site. Le bouton de commande ouvre une conversation WhatsApp avec un message pré-rempli que vous restez libre de modifier ou de ne pas envoyer.',
        'La commande n’existe qu’à partir du moment où nous confirmons, dans cette conversation, le produit, le montant en dinars et le délai. Un prix affiché sur le site qui s’avérerait erroné ou obsolète ne nous engage pas : seul le montant confirmé par écrit fait foi.',
      ],
    },
    {
      heading: 'Vos obligations',
      bullets: [
        'Les informations que vous nous donnez doivent être exactes, en particulier l’adresse e-mail du compte et la région de ce compte.',
        'Le compte sur lequel l’abonnement est activé doit vous appartenir.',
        'Vous devez respecter les conditions d’utilisation du service concerné. Nous ne pouvons pas contourner une restriction géographique, une limite d’âge ou une suspension de compte.',
        'Ne nous envoyez jamais de mot de passe, de numéro de carte bancaire ou de pièce d’identité. Nous n’en avons pas besoin et nous ne les demanderons pas.',
      ],
    },
    {
      heading: 'Prix et paiement',
      paragraphs: [
        'Les prix sont indiqués en dinars tunisiens, toutes charges comprises de notre côté. Le règlement se fait par {paiements}, directement auprès du prestataire concerné. Aucun paiement n’est encaissé sur ce site, qui ne contient ni passerelle de paiement, ni champ de carte bancaire.',
        'Pour les factures variables — cloud, hébergement, nom de domaine — le prix est calculé sur le montant exact de votre facture et vous est confirmé avant tout paiement.',
      ],
    },
    {
      heading: 'Livraison',
      paragraphs: [
        'Le délai indiqué sur chaque fiche produit est une estimation de bonne foi, fondée sur le fonctionnement habituel de la plateforme concernée. Un délai dépassé ne vaut pas annulation automatique : écrivez-nous, nous vous dirons où en est la commande.',
      ],
    },
    {
      heading: 'Responsabilité',
      paragraphs: [
        'Notre responsabilité est limitée au montant de la commande concernée. Nous ne sommes pas responsables d’une suspension de votre compte par la plateforme, d’une modification de ses tarifs ou de ses conditions, ni de l’indisponibilité de son service.',
      ],
    },
    {
      heading: 'Modification des conditions',
      paragraphs: [
        'Ces conditions peuvent être modifiées. La version applicable à une commande est celle en ligne au moment où nous vous confirmons cette commande. La date de dernière mise à jour est indiquée en haut de cette page.',
      ],
    },
  ],
  refund: [
    {
      heading: 'Le principe',
      paragraphs: [
        'La règle est simple : si nous n’avons pas pu exécuter votre commande, vous êtes remboursé intégralement. Si nous l’avons exécutée, le remboursement dépend de ce qui a déjà été livré.',
      ],
    },
    {
      heading: 'Remboursement intégral',
      bullets: [
        'Nous ne pouvons pas réaliser la commande, pour quelque raison que ce soit.',
        'Le produit s’avère indisponible après votre paiement.',
        'Vous annulez avant que nous ayons effectué le paiement chez la plateforme ou envoyé le code.',
        'Nous nous sommes trompés : mauvaise formule, mauvaise valeur, mauvaise région de notre fait.',
      ],
    },
    {
      heading: 'Pas de remboursement',
      paragraphs: [
        'Nos produits sont numériques : une fois le code envoyé ou l’abonnement activé, aucun retour n’est possible. Les remboursements décrits plus haut concernent les commandes que nous n’avons pas encore exécutées.',
        'Un code de carte cadeau déjà envoyé ne peut pas être remboursé : il est utilisable immédiatement et nous n’avons aucun moyen de vérifier qu’il ne l’a pas été. Vérifiez la région et la valeur avant de commander.',
      ],
      bullets: [
        'Code de carte cadeau déjà transmis.',
        'Abonnement activé et fonctionnel, lorsque vous changez d’avis.',
        'Région de compte erronée que vous nous avez indiquée.',
        'Compte suspendu ou fermé par la plateforme pour un motif qui lui est propre.',
        'Changement d’avis après activation.',
      ],
    },
    {
      heading: 'Comment demander un remboursement',
      paragraphs: [
        'Écrivez-nous sur WhatsApp avec votre référence de commande. Nous examinons la demande et répondons sous 48 heures. Lorsque le remboursement est dû, il est effectué par le même moyen que votre paiement, dans un délai de 7 jours ouvrables après accord.',
      ],
    },
    {
      heading: 'Si un code ne fonctionne pas',
      paragraphs: [
        'Signalez-le-nous sans l’avoir partagé publiquement. Dans la très grande majorité des cas, il s’agit d’une non-correspondance de région. Si le code est bien de la bonne région et refuse d’être crédité, nous le vérifions auprès du fournisseur et le remplaçons si le défaut est confirmé.',
      ],
    },
    {
      heading: 'Pendant combien de temps',
      paragraphs: [
        'Lorsqu’une durée de garantie est indiquée sur la fiche d’un produit, elle court à compter de l’activation. Pendant toute cette période, un service qui cesse de fonctionner est remis en état ou remplacé dans les conditions ci-dessous. Lorsque la fiche n’indique aucune durée, la garantie est de 7 jours à compter de l’activation.',
        'La durée qui s’applique est celle affichée sur la fiche au moment de votre commande, même si elle change ensuite.',
      ],
    },
    {
      heading: 'Si le service ne fonctionne pas après activation',
      paragraphs: [
        'Un abonnement payé qui ne s’active pas, qui s’arrête tout seul ou qui n’ouvre pas la formule commandée n’est pas votre problème : c’est le nôtre. Écrivez-nous sur WhatsApp avec votre référence.',
      ],
      bullets: [
        'Signalez le défaut pendant la période de garantie, et dans les 7 jours après l’avoir constaté.',
        'Nous répondons sous 48 heures et vérifions auprès de la plateforme.',
        'Défaut confirmé : nous remettons d’abord le service en état, ou le remplaçons par une activation équivalente.',
        'Si le remplacement est impossible, vous êtes remboursé au prorata de la période non utilisée, sous 7 jours ouvrables après accord.',
        'Un blocage dû à la plateforme elle-même (compte suspendu, règle de pays) n’ouvre pas droit à remboursement, mais nous vous disons ce que nous voyons.',
      ],
    },
  ],
  privacy: [
    {
      heading: 'Mesure d’audience',
      paragraphs: [
        'Nous comptons les visites avec Umami, un outil de mesure sans cookie, hébergé dans l’Union européenne. Il enregistre la page vue, le pays, le type d’appareil et le site d’où vous venez, sans adresse IP conservée, sans identifiant, et sans rien qui permette de vous suivre d’une visite à l’autre ou d’un site à l’autre.',
        'Nous y ajoutons un seul événement : le clic sur un bouton de commande WhatsApp, avec le produit et la formule concernés. Il nous sert à voir ce qui intéresse, jamais à savoir qui a cliqué.',
        'Il n’y a sur ce site aucun cookie publicitaire, aucun pixel de réseau social, aucun outil de reciblage et aucune revente de données. Nous n’en voulons pas, et un site qui n’en a pas n’a pas besoin de vous demander votre consentement.',
      ],
    },
    {
      heading: 'Ce que ce site collecte',
      paragraphs: [
        'Rien. Ce site est entièrement statique : il n’a ni base de données, ni compte utilisateur, ni formulaire qui enregistre quoi que ce soit, ni mouchard publicitaire. Aucune mesure d’audience n’est active par défaut.',
        'Les champs du formulaire de commande — prénom, e-mail du compte, moyen de paiement — ne sont jamais envoyés à un serveur. Ils servent uniquement à composer, dans votre navigateur, le texte du message WhatsApp. Si vous n’envoyez pas ce message, ces informations disparaissent en fermant l’onglet.',
      ],
    },
    {
      heading: 'Ce que ce site ne vous demandera jamais',
      bullets: [
        'Un mot de passe. Il n’existe aucun champ de mot de passe sur ce site.',
        'Un numéro de carte bancaire ou un code de sécurité.',
        'Un numéro de carte d’identité ou de passeport.',
      ],
    },
    {
      heading: 'Stockage local',
      paragraphs: [
        'Votre choix de thème clair ou sombre est conservé dans le stockage local de votre navigateur, sur votre appareil. Ce n’est pas un cookie, ce n’est pas envoyé au serveur, et cela ne permet de vous identifier d’aucune manière. Vider les données de votre navigateur l’efface.',
      ],
    },
    {
      heading: 'Ce que nous recevons par WhatsApp',
      paragraphs: [
        'Quand vous nous écrivez, nous recevons votre numéro WhatsApp et le contenu de vos messages, dans l’application WhatsApp. Ces échanges relèvent de la politique de confidentialité de WhatsApp. Nous conservons une commande le temps nécessaire à son exécution et au suivi d’une éventuelle réclamation, puis nous la supprimons.',
      ],
    },
    {
      heading: 'Hébergement',
      paragraphs: [
        'Le site est publié sous forme de fichiers statiques sur un hébergeur de pages web. Comme tout serveur web, celui-ci consigne techniquement les requêtes qu’il reçoit, dont les adresses IP, à des fins de sécurité et de fonctionnement. Nous n’accédons pas à ces journaux pour en tirer un profil de visiteur.',
      ],
    },
    {
      heading: 'Vos droits',
      paragraphs: [
        `Puisque nous ne détenons que la conversation WhatsApp, vous pouvez à tout moment nous demander de supprimer un échange nous concernant. Écrivez-nous sur WhatsApp ou à ${CONTACT.email} : la demande est traitée sous 30 jours.`,
      ],
    },
  ],
};

const AR: Record<LegalDocId, LegalSection[]> = {
  terms: [
    {
      heading: 'من يبيع',
      paragraphs: [
        'البائع هو elGuichet، خدمة مستقلّة يديرها شخص واحد، وليست شركة مسجّلة. لذلك لا ننشر معرّفًا جبائيًا ولا سجلًّا تجاريًا ولا عنوان محلّ: لا وجود لها، ونفضّل قول ذلك على عرض بيانات مستعارة.',
        `توجد وسيلتان للاتصال بنا: واتساب ${WHATSAPP.display}، ومنه تمرّ الطلبات، والبريد الإلكتروني ${CONTACT.email}، ونردّ عليه في ظرف 24 ساعة. الأسئلة والشكاوى يمكن أن تمرّ من إحداهما أو الأخرى، وكلتاهما تحفظ أثرًا مكتوبًا لمراسلاتك معنا.`,
      ],
    },
    {
      heading: 'موضوع الخدمة',
      paragraphs: [
        'elGuichet خدمة وساطة في الدفع. نخلّص عنك، لدى منصّات دولية، اشتراكات شخصية وبطاقات هدايا رسمية، وأنت تسدّد لنا بالدينار التونسي عبر وسيلة دفع محليّة.',
        'لسنا ناشرًا ولا موزّعًا معتمدًا ولا ممثّلًا للخدمات المعنيّة. أسماء هذه الخدمات مذكورة للوصف فقط، للدلالة على ما يسمح طلبك بخلاصه.',
      ],
    },
    {
      heading: 'ما نبيعه وما لا نبيعه',
      paragraphs: ['النطاق ضيّق عن قصد، ولا يتغيّر:'],
      bullets: [
        'اشتراكات شخصية تُفعَّل على حسابك أنت، وتبقى لك.',
        'بطاقات هدايا رسمية، تُسلَّم في شكل رمز تُدخله بنفسك.',
        'خلاص فواتير اسمية: معاليم حساب مطوّر، استضافة، اسم نطاق، خدمات سحابية.',
        'لا نبيع حسابات مشتركة، ولا مقاعد في اشتراك عائلي، ولا بثّ قنوات تلفزية، ولا مفاتيح تراخيص معاد بيعها، ولا برامج معدَّلة.',
      ],
    },
    {
      heading: 'الطلب والتأكيد',
      paragraphs: [
        'لا يُبرم أي طلب على هذا الموقع. زرّ الطلب يفتح محادثة واتساب برسالة معبّأة مسبقًا تبقى حرًّا في تعديلها أو في عدم إرسالها.',
        'لا يوجد الطلب إلّا من اللحظة التي نؤكّد فيها، في تلك المحادثة، المنتج والمبلغ بالدينار والمدّة. السعر المعروض على الموقع إذا تبيّن أنه خاطئ أو قديم فهو لا يُلزمنا: المبلغ المؤكَّد كتابيًا وحده هو المعتمد.',
      ],
    },
    {
      heading: 'واجباتك',
      bullets: [
        'المعلومات التي تعطينا إيّاها يجب أن تكون صحيحة، خاصّة البريد الإلكتروني للحساب ومنطقته.',
        'الحساب الذي يُفعَّل عليه الاشتراك يجب أن يكون ملكك.',
        'عليك احترام شروط استعمال الخدمة المعنيّة. لا يمكننا الالتفاف على قيد جغرافي أو حدّ عمري أو تعليق حساب.',
        'لا ترسل لنا أبدًا كلمة سرّ أو رقم بطاقة بنكية أو بطاقة هويّة. لا نحتاجها ولن نطلبها.',
      ],
    },
    {
      heading: 'الأسعار والدفع',
      paragraphs: [
        'الأسعار بالدينار التونسي، شاملة لكل ما يخصّنا. يتمّ الخلاص عبر {paiements}، مباشرةً لدى المزوّد المعني. لا يُحصَّل أي دفع على هذا الموقع، الذي لا يحتوي بوّابة دفع ولا خانة بطاقة بنكية.',
        'أمّا الفواتير المتغيّرة — سحابة، استضافة، اسم نطاق — فيُحتسب سعرها على المبلغ الدقيق لفاتورتك ويُؤكَّد لك قبل أي دفع.',
      ],
    },
    {
      heading: 'التسليم',
      paragraphs: [
        'المدّة المذكورة في كل بطاقة منتج تقدير بحسن نيّة، مبني على السير المعتاد للمنصّة المعنيّة. تجاوز المدّة لا يعني إلغاءً تلقائيًا: راسلنا ونخبرك بوضعية الطلب.',
      ],
    },
    {
      heading: 'المسؤولية',
      paragraphs: [
        'مسؤوليتنا محدودة بمبلغ الطلب المعني. لسنا مسؤولين عن تعليق حسابك من طرف المنصّة، ولا عن تغيير أسعارها أو شروطها، ولا عن انقطاع خدمتها.',
      ],
    },
    {
      heading: 'تعديل الشروط',
      paragraphs: [
        'يمكن تعديل هذه الشروط. النسخة المنطبقة على طلب ما هي المنشورة وقت تأكيدنا لذلك الطلب. تاريخ آخر تحديث مذكور أعلى هذه الصفحة.',
      ],
    },
  ],
  refund: [
    {
      heading: 'المبدأ',
      paragraphs: [
        'القاعدة بسيطة: إذا لم نتمكّن من تنفيذ طلبك، يُسترجع لك المبلغ كاملًا. وإذا نفّذناه، فالاسترجاع يتوقّف على ما تمّ تسليمه فعلًا.',
      ],
    },
    {
      heading: 'استرجاع كامل',
      bullets: [
        'لم نتمكّن من تنفيذ الطلب، لأي سبب كان.',
        'تبيّن أن المنتج غير متوفّر بعد دفعك.',
        'ألغيت الطلب قبل أن نقوم بالدفع لدى المنصّة أو نرسل الرمز.',
        'أخطأنا نحن: صيغة خاطئة، قيمة خاطئة، منطقة خاطئة بسببنا.',
      ],
    },
    {
      heading: 'لا استرجاع',
      paragraphs: [
        'منتجاتنا رقميّة: بمجرّد إرسال الرمز أو تفعيل الاشتراك، لا يمكن إرجاعه. والاستردادات المذكورة أعلاه تخصّ الطلبات التي لم ننفّذها بعد.',
        'رمز بطاقة هدية تمّ إرساله لا يمكن استرجاعه: فهو قابل للاستعمال فورًا ولا وسيلة لدينا للتحقّق من أنه لم يُستعمل. تحقّق من المنطقة والقيمة قبل الطلب.',
      ],
      bullets: [
        'رمز بطاقة هدية سبق إرساله.',
        'اشتراك مُفعّل ويشتغل، في صورة تغييرك لرأيك.',
        'منطقة حساب خاطئة أعلمتنا بها أنت.',
        'حساب علّقته أو أغلقته المنصّة لسبب يخصّها.',
        'تغيير رأي بعد التفعيل.',
      ],
    },
    {
      heading: 'كيف تطلب الاسترجاع',
      paragraphs: [
        'راسلنا عبر واتساب مع مرجع طلبك. ندرس المطلب ونجيب في ظرف 48 ساعة. وعندما يكون الاسترجاع مستحقًّا، يتمّ بنفس وسيلة دفعك، في أجل 7 أيام عمل بعد الموافقة.',
      ],
    },
    {
      heading: 'مدّة الضمان',
      paragraphs: [
        'إذا ذُكرت مدّة ضمان في صفحة المنتج، فهي تبدأ من وقت التفعيل. طوال هذه المدّة، كلّ خدمة تتوقّف عن العمل نُعيدها إلى العمل أو نعوّضها وفق الشروط أسفله. وإذا لم تذكر الصفحة أيّ مدّة، فالضمان 7 أيّام من وقت التفعيل.',
        'المدّة المعتمدة هي المعروضة في صفحة المنتج وقت طلبك، حتّى إن تغيّرت بعد ذلك.',
      ],
    },
    {
      heading: 'إذا لم تشتغل الخدمة بعد التفعيل',
      paragraphs: [
        'اشتراك خلّصته ولم يتفعّل، أو توقّف من تلقاء نفسه، أو لم يفتح الصيغة التي طلبتها، ليس مشكلتك: هو مشكلتنا. راسلنا على واتساب مع مرجع طلبك.',
      ],
      bullets: [
        'أبلغنا بالعطل خلال مدّة الضمان، وفي ظرف 7 أيّام من ملاحظته.',
        'نجاوبك في ظرف 48 ساعة ونتحقّق لدى المنصّة.',
        'إذا تأكّد العطل: نُصلح الخدمة أوّلًا، أو نعوّضها بتفعيل مكافئ.',
        'إذا تعذّر التعويض، نرجّع لك المبلغ على قدر المدّة غير المستعملة، في ظرف 7 أيّام عمل بعد الاتّفاق.',
        'التعطيل الصادر عن المنصّة نفسها (حساب موقوف، قاعدة بلد) لا يفتح حقّ الإرجاع، لكنّنا نقول لك ما نراه.',
      ],
    },
    {
      heading: 'إذا لم يعمل الرمز',
      paragraphs: [
        'أعلمنا دون أن تنشره علنًا. في الأغلبية الساحقة من الحالات تكون المسألة عدم تطابق في المنطقة. وإذا كان الرمز من المنطقة الصحيحة ورفض الشحن، نتحقّق منه لدى المزوّد ونعوّضه إذا تأكّد العيب.',
      ],
    },
  ],
  privacy: [
    {
      heading: 'قياس الزيارات',
      paragraphs: [
        'نعدّ الزيارات بأداة Umami، وهي أداة قياس بلا كعكات (cookies)، مستضافة في الاتّحاد الأوروبي. تسجّل الصفحة المزارة والبلد ونوع الجهاز والموقع الذي جئت منه، دون الاحتفاظ بعنوان IP، ودون معرّف، ودون أي شيء يسمح بتتبّعك من زيارة إلى أخرى أو من موقع إلى آخر.',
        'ونضيف إليها حدثًا واحدًا: الضغط على زرّ الطلب عبر واتساب، مع المنتج والصيغة المعنيّين. يفيدنا لمعرفة ما يهمّ الناس، لا لمعرفة من ضغط.',
        'لا توجد في هذا الموقع أي كعكة إشهاريّة، ولا بكسل شبكات اجتماعيّة، ولا أداة إعادة استهداف، ولا بيع للمعطيات. لا نريدها، وموقع بلا هذا كلّه ليس بحاجة إلى طلب موافقتك.',
      ],
    },
    {
      heading: 'ما يجمعه هذا الموقع',
      paragraphs: [
        'لا شيء. هذا الموقع ثابت بالكامل: لا قاعدة بيانات له، ولا حساب مستخدم، ولا نموذج يسجّل أي شيء، ولا متعقّب إعلاني. ولا يوجد أي قياس للجمهور مفعَّل بشكل افتراضي.',
        'خانات نموذج الطلب — الاسم، بريد الحساب، وسيلة الدفع — لا تُرسل أبدًا إلى أي خادم. تستعمل فقط لتركيب نصّ رسالة واتساب داخل متصفّحك. وإذا لم ترسل تلك الرسالة، تختفي هذه المعلومات بمجرّد غلق النافذة.',
      ],
    },
    {
      heading: 'ما لن يطلبه منك هذا الموقع أبدًا',
      bullets: [
        'كلمة سرّ. لا توجد أي خانة لكلمة السرّ في هذا الموقع.',
        'رقم بطاقة بنكية أو رمز أمان.',
        'رقم بطاقة هويّة أو جواز سفر.',
      ],
    },
    {
      heading: 'التخزين المحلي',
      paragraphs: [
        'اختيارك للوضع الفاتح أو الداكن يُحفظ في التخزين المحلي لمتصفّحك، على جهازك. ليس كعكة (cookie)، ولا يُرسل إلى الخادم، ولا يسمح بالتعرّف عليك بأي شكل. إفراغ بيانات متصفّحك يمحوه.',
      ],
    },
    {
      heading: 'ما نستلمه عبر واتساب',
      paragraphs: [
        'عندما تراسلنا، نستلم رقم واتساب الخاص بك ومحتوى رسائلك، داخل تطبيق واتساب. هذه المراسلات تخضع لسياسة خصوصية واتساب. نحتفظ بالطلب المدّة اللازمة لتنفيذه ومتابعة أي شكوى محتملة، ثم نحذفه.',
      ],
    },
    {
      heading: 'الاستضافة',
      paragraphs: [
        'يُنشر الموقع في شكل ملفّات ثابتة لدى مستضيف صفحات ويب. وكأي خادم ويب، يسجّل هذا المستضيف تقنيًا الطلبات التي يستلمها، ومنها عناوين IP، لأغراض الأمان والتشغيل. نحن لا نطّلع على هذه السجلّات لاستخراج ملفّ تعريفي للزائر.',
      ],
    },
    {
      heading: 'حقوقك',
      paragraphs: [
        `بما أننا لا نحتفظ إلّا بمحادثة واتساب، يمكنك في أي وقت أن تطلب منّا حذف مراسلة تخصّك. راسلنا عبر واتساب أو على ${CONTACT.email}: يُعالَج المطلب في ظرف 30 يومًا.`,
      ],
    },
  ],
};

const EN: Record<LegalDocId, LegalSection[]> = {
  terms: [
    {
      heading: 'Who sells',
      paragraphs: [
        'The seller is elGuichet, an independent service run by one person, not a registered company. We therefore publish no tax number, no trade register entry and no business address: there are none, and we would rather say so than display borrowed credentials.',
        `There are two ways to reach us: WhatsApp ${WHATSAPP.display}, which is how orders are placed, and ${CONTACT.email}, which we answer within 24 hours. Questions and complaints may go through either, and both keep a written record of your dealings with us.`,
      ],
    },
    {
      heading: 'What the service is',
      paragraphs: [
        'elGuichet is a payment intermediation service. We settle personal subscriptions and official gift cards on your behalf with international platforms, and you reimburse us in Tunisian dinars through a local payment method.',
        'We are not a publisher, an authorised reseller or a representative of the services concerned. Their names are used descriptively, to say what your order lets you pay for.',
      ],
    },
    {
      heading: 'What we sell, and what we do not',
      paragraphs: ['The scope is deliberately narrow, and it does not change:'],
      bullets: [
        'Personal subscriptions activated on your own account, which stays yours.',
        'Official gift cards, delivered as a code you enter yourself.',
        'Settlement of named invoices: developer account fees, hosting, domain names, cloud services.',
        'We do not sell shared accounts, seats in a family subscription, television channel streams, resold licence keys or modified software.',
      ],
    },
    {
      heading: 'Ordering and confirmation',
      paragraphs: [
        'No order is concluded on this site. The order button opens a WhatsApp conversation with a prefilled message that you remain free to edit, or not to send.',
        'The order exists only from the moment we confirm, in that conversation, the product, the amount in dinars and the timing. A price shown on the site that turns out to be wrong or out of date does not bind us: only the amount confirmed in writing applies.',
      ],
    },
    {
      heading: 'Your obligations',
      bullets: [
        'The information you give us must be accurate, in particular the account email address and the account region.',
        'The account the subscription is activated on must be yours.',
        'You must respect the terms of use of the service concerned. We cannot work around a geographic restriction, an age limit or a suspended account.',
        'Never send us a password, a card number or an ID document. We do not need them and we will not ask.',
      ],
    },
    {
      heading: 'Prices and payment',
      paragraphs: [
        'Prices are in Tunisian dinars, with everything on our side included. Payment is made by {paiements}, directly with the provider concerned. No payment is taken on this site, which has no payment gateway and no card field.',
        'For variable invoices — cloud, hosting, domain name — the price is worked out from the exact amount of your invoice and confirmed to you before any payment.',
      ],
    },
    {
      heading: 'Delivery',
      paragraphs: [
        'The time shown on each product page is a good-faith estimate, based on how the platform concerned usually behaves. A missed estimate is not an automatic cancellation: message us and we will tell you where the order stands.',
      ],
    },
    {
      heading: 'Liability',
      paragraphs: [
        'Our liability is limited to the amount of the order concerned. We are not responsible for your account being suspended by the platform, for changes to its prices or terms, or for its service being unavailable.',
      ],
    },
    {
      heading: 'Changes to these terms',
      paragraphs: [
        'These terms may change. The version that applies to an order is the one online when we confirm that order. The date of the last update is shown at the top of this page.',
      ],
    },
  ],
  refund: [
    {
      heading: 'The principle',
      paragraphs: [
        'The rule is simple: if we could not carry out your order, you are refunded in full. If we did carry it out, a refund depends on what has already been delivered.',
      ],
    },
    {
      heading: 'Full refund',
      bullets: [
        'We could not carry out the order, for any reason.',
        'The product turns out to be unavailable after you paid.',
        'You cancel before we have paid the platform or sent the code.',
        'We got it wrong: wrong plan, wrong value, wrong region through our own mistake.',
      ],
    },
    {
      heading: 'No refund',
      paragraphs: [
        'Our products are digital: once the code has been sent or the subscription activated, there is no return. The refunds described above apply to orders we have not yet carried out.',
        'A gift card code that has already been sent cannot be refunded: it is usable immediately and we have no way to verify that it has not been used. Check the region and the value before ordering.',
      ],
      bullets: [
        'A gift card code already sent.',
        'A subscription that is active and working, when you change your mind.',
        'A wrong account region that you gave us.',
        'An account suspended or closed by the platform for its own reasons.',
        'A change of mind after activation.',
      ],
    },
    {
      heading: 'How to ask for a refund',
      paragraphs: [
        'Message us on WhatsApp with your order reference. We look at the request and reply within 48 hours. Where a refund is due, it is made by the same method as your payment, within 7 working days of agreement.',
      ],
    },
    {
      heading: 'How long the guarantee runs',
      paragraphs: [
        'Where a guarantee period is shown on a product page, it runs from activation. Throughout that period, a service that stops working is put right or replaced on the terms below. Where the page shows no period, the guarantee is 7 days from activation.',
        'The period that applies is the one shown on the product page when you ordered, even if it changes later.',
      ],
    },
    {
      heading: 'If the service does not work after activation',
      paragraphs: [
        'A subscription you paid for that will not activate, stops on its own, or does not open the plan you ordered is not your problem: it is ours. Write to us on WhatsApp with your reference.',
      ],
      bullets: [
        'Report the fault within the guarantee period, and within 7 days of noticing it.',
        'We answer within 48 hours and check with the platform.',
        'Fault confirmed: we first put the service right, or replace it with an equivalent activation.',
        'Where replacement is impossible, you are refunded pro rata for the unused period, within 7 working days of agreement.',
        'A block coming from the platform itself (suspended account, country rule) gives no right to a refund, but we tell you what we can see.',
      ],
    },
    {
      heading: 'If a code does not work',
      paragraphs: [
        'Tell us without having shared it publicly. In the great majority of cases it is a region mismatch. If the code is from the right region and will not redeem, we check it with the supplier and replace it if the fault is confirmed.',
      ],
    },
  ],
  privacy: [
    {
      heading: 'Audience measurement',
      paragraphs: [
        'We count visits with Umami, a cookieless analytics tool hosted in the European Union. It records the page viewed, the country, the device type and the site you came from, with no IP address kept, no identifier, and nothing that could follow you from one visit to the next or from one site to another.',
        'We add a single event to it: the click on a WhatsApp order button, with the product and plan concerned. It tells us what people are interested in, never who clicked.',
        'This site carries no advertising cookie, no social network pixel, no retargeting tool and no data resale. We do not want any, and a site without them has no need to ask for your consent.',
      ],
    },
    {
      heading: 'What this site collects',
      paragraphs: [
        'Nothing. This site is entirely static: it has no database, no user account, no form that records anything, and no advertising tracker. No analytics are active by default.',
        'The order form fields — name, account email, payment method — are never sent to a server. They are used only to compose the text of the WhatsApp message, in your browser. If you do not send that message, the information disappears when you close the tab.',
      ],
    },
    {
      heading: 'What this site will never ask you for',
      bullets: [
        'A password. There is no password field anywhere on this site.',
        'A card number or a security code.',
        'An identity card or passport number.',
      ],
    },
    {
      heading: 'Local storage',
      paragraphs: [
        'Your choice of light or dark theme is kept in your browser’s local storage, on your device. It is not a cookie, it is not sent to the server, and it cannot identify you in any way. Clearing your browser data erases it.',
      ],
    },
    {
      heading: 'What we receive on WhatsApp',
      paragraphs: [
        'When you message us, we receive your WhatsApp number and the content of your messages, inside the WhatsApp app. Those exchanges are covered by WhatsApp’s own privacy policy. We keep an order for as long as it takes to carry it out and to deal with any complaint, then we delete it.',
      ],
    },
    {
      heading: 'Hosting',
      paragraphs: [
        'The site is published as static files with a web page host. Like any web server, it technically logs the requests it receives, including IP addresses, for security and operational purposes. We do not read those logs to build a profile of visitors.',
      ],
    },
    {
      heading: 'Your rights',
      paragraphs: [
        `Since the only thing we hold is the WhatsApp conversation, you can ask us at any time to delete an exchange concerning you. Message us on WhatsApp or at ${CONTACT.email}: the request is handled within 30 days.`,
      ],
    },
  ],
};

const DOCS: Record<Locale, Record<LegalDocId, LegalSection[]>> = { fr: FR, ar: AR, en: EN };

export function getLegal(locale: Locale, id: LegalDocId): LegalDoc {
  const sections = (DOCS[locale] ?? DOCS.fr)[id].map((section) => ({
    ...section,
    paragraphs: section.paragraphs?.map((paragraph) => withMethods(paragraph, locale)),
    bullets: section.bullets?.map((bullet) => withMethods(bullet, locale)),
  }));
  return { updated: LEGAL_UPDATED, sections };
}
