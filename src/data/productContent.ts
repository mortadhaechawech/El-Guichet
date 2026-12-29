import type { Locale } from '@/i18n';

/**
 * The long-form copy of a product page: the 'what you get' paragraph and the
 * FAQ that carries the FAQPage markup.
 *
 * It lives here rather than in `content/products/*.json` on purpose. Those files
 * are what the owner edits in /admin, and they are meant to stay short enough to
 * fill in by hand: a name, a price, a delivery time. This is SEO prose in three
 * languages, written once against a source, so it sits beside `PRODUCT_META` in
 * `src/data/seo.ts` instead and leaves the CMS uncluttered.
 *
 * ## The rule every line here follows
 *
 * Each factual claim about a publisher's product was read on that publisher's
 * own site on the date in `checkedOn`, and the pages are listed in `sources`.
 * Nothing is written from memory. Where a page could not be read, the product
 * gets NO `included` paragraph at all rather than a plausible-sounding one —
 * see `canva-pro` and `supergrok` below, whose sites refuse automated access.
 *
 * A claim about elGuichet's own service (the price, the payment methods, the
 * delivery time, activation on the customer's own account) is not a claim about
 * the publisher and needs no external source: it comes from the catalogue.
 *
 * Prices are deliberately NOT quoted from the publisher. A foreign list price
 * dates fast, varies by country, and invites the reader to compare it with a
 * dinar price that includes our work. The dinar price comes from the catalogue.
 */
export type ProductFaqItem = {
  q: Record<Locale, string>;
  a: Record<Locale, string>;
};

export type ProductContent = {
  /**
   * Overrides the generated `<h1>`.
   *
   * The generated one reads "<nom> en Tunisie, payé en dinars", which only
   * agrees for a masculine singular name. "Carte cadeau Apple" is feminine and
   * "Frais développeur Google Play" is plural, so those get their own line
   * rather than a grammatically wrong one.
   */
  heading?: Record<Locale, string>;
  /**
   * The 'what you get' paragraph. Absent when no feature of the product could
   * be verified on the publisher's site.
   */
  included?: Record<Locale, string>;
  /** Pages the claims in `included` were read on. */
  sources?: string[];
  /** ISO date the sources were read. */
  checkedOn?: string;
  /** Four to six questions. Rendered, and emitted as FAQPage structured data. */
  faq: ProductFaqItem[];
};

export const PRODUCT_CONTENT: Record<string, ProductContent> = {
  'chatgpt-plus': {
    checkedOn: '2026-12-29',
    sources: ['https://chatgpt.com/pricing'],
    included: {
      fr: 'L’abonnement Plus ouvre les modèles de raisonnement avancés d’OpenAI, un volume de messages et d’envois de fichiers supérieur à celui du compte gratuit, la recherche approfondie, une mémoire et un contexte étendus, les projets et les tâches planifiées, les actions sur vos applications et vos fichiers, ainsi que la voix avec vidéo en direct. OpenAI précise que des limites d’usage s’appliquent sans en publier le chiffre exact : elles dépendent du modèle et de la longueur de vos conversations.',
      ar: 'اشتراك Plus يفتح نماذج الاستدلال المتقدّمة من OpenAI، وعدد رسائل وملفات أكبر من الحساب المجاني، والبحث المعمّق، وذاكرة وسياق موسّعين، والمشاريع والمهامّ المجدولة، وتنفيذ إجراءات على تطبيقاتك وملفاتك، والصوت مع فيديو مباشر. تذكر OpenAI أنّ حدود استعمال تنطبق دون نشر رقم دقيق: تتغيّر حسب النموذج وطول محادثاتك.',
      en: 'The Plus subscription opens OpenAI’s advanced reasoning models, a higher message and file-upload allowance than the free account, deep research, expanded memory and context, projects and scheduled tasks, agentic actions across your apps and files, and voice with live video. OpenAI states that usage limits apply without publishing the exact figure: they depend on the model and on how long your conversations are.',
    },
    faq: [
      {
        q: {
          fr: 'Faut-il me donner mon mot de passe ChatGPT ?',
          ar: 'هل يلزم أن نعطيكم كلمة سرّ ChatGPT؟',
          en: 'Do I have to give you my ChatGPT password?',
        },
        a: {
          fr: 'Non, jamais. Nous ne demandons jamais votre mot de passe sur ce site. L’activation se fait sur votre propre compte OpenAI, à partir de l’adresse e-mail qui lui est associée. Vous gardez le contrôle du compte du début à la fin.',
          ar: 'لا، أبدًا. لا نطلب كلمة سرّك أبدًا في هذا الموقع. التفعيل يتمّ على حسابك الشخصي في OpenAI انطلاقًا من البريد الإلكتروني المرتبط به. الحساب يبقى تحت سيطرتك من البداية إلى النهاية.',
          en: 'No, never. We never ask for your password on this site. Activation happens on your own OpenAI account, using the email address attached to it. You keep control of the account from start to finish.',
        },
      },
      {
        q: {
          fr: 'Pourquoi ma carte bancaire tunisienne est-elle refusée par OpenAI ?',
          ar: 'علاش بطاقتي البنكية التونسية مرفوضة عند OpenAI؟',
          en: 'Why does OpenAI decline my Tunisian bank card?',
        },
        a: {
          fr: 'La plupart des cartes émises en Tunisie ne portent pas d’autorisation de paiement en devise sur internet, et le prélèvement d’OpenAI est en dollars. Le paiement échoue alors au moment du renouvellement, souvent sans explication. C’est précisément ce que ce service contourne : vous payez en dinars, nous réglons en devise.',
          ar: 'أغلب البطاقات الصادرة في تونس ما عندهاش ترخيص للخلاص بالعملة الأجنبية على الإنترنت، وخصم OpenAI يتمّ بالدولار. فالخلاص يفشل وقت التجديد، وغالبًا دون تفسير. هذا بالضبط ما يحلّه هذا الخدمة: إنت تخلّص بالدينار، وإحنا نخلّصو بالعملة.',
          en: 'Most cards issued in Tunisia carry no authorisation for online payments in foreign currency, and OpenAI charges in dollars. The payment then fails at renewal, often with no explanation. That is exactly what this service works around: you pay in dinars, we pay in currency.',
        },
      },
      {
        q: {
          fr: 'Mon historique et mes conversations sont-ils conservés ?',
          ar: 'هل يتمّ الاحتفاظ بسجلّي ومحادثاتي؟',
          en: 'Are my history and conversations kept?',
        },
        a: {
          fr: 'Oui, puisque rien ne change de compte. L’abonnement est ajouté au compte que vous utilisez déjà : vos conversations, vos projets et vos réglages restent en place. Nous ne créons pas de nouveau compte et nous ne touchons pas à son contenu.',
          ar: 'إي، خاطر الحساب ما يتبدّلش. الاشتراك يتزاد للحساب اللي راك تستعملو: محادثاتك ومشاريعك وإعداداتك يبقاو كيما هوما. ما نعملوش حساب جديد وما نمسّوش محتواه.',
          en: 'Yes, because nothing changes account. The subscription is added to the account you already use: your conversations, your projects and your settings stay where they are. We do not create a new account and we do not touch its contents.',
        },
      },
      {
        q: {
          fr: 'Que se passe-t-il à la fin du mois ?',
          ar: 'شنوّة يصير في آخر الشهر؟',
          en: 'What happens at the end of the month?',
        },
        a: {
          fr: 'Rien d’automatique. L’abonnement que vous avez payé couvre la durée choisie, puis s’arrête. Il n’y a pas de prélèvement récurrent de notre côté : vous nous recontactez par WhatsApp quand vous voulez le prolonger.',
          ar: 'ما يصير حتى شيء تلقائي. الاشتراك اللي خلّصتو يغطّي المدّة اللي اخترتها وبعدها يتوقّف. ما ثمّة حتى خصم متكرّر من عندنا: ترجع تكلّمنا على WhatsApp وقتلي تحبّ تمدّدو.',
          en: 'Nothing automatic. The subscription you paid for covers the period you chose, then stops. There is no recurring charge on our side: you contact us again on WhatsApp whenever you want to extend it.',
        },
      },
      {
        q: {
          fr: 'Puis-je utiliser Plus sur plusieurs appareils ?',
          ar: 'نجّم نستعمل Plus على أكثر من جهاز؟',
          en: 'Can I use Plus on several devices?',
        },
        a: {
          fr: 'Oui. L’abonnement suit le compte, pas l’appareil : vous vous connectez avec le même compte OpenAI sur téléphone, ordinateur et web. OpenAI ne publie pas de limite de nombre d’appareils pour un compte individuel.',
          ar: 'إي. الاشتراك يتبع الحساب موش الجهاز: تتصنّت بنفس حساب OpenAI على التليفون والكمبيوتر والويب. OpenAI ما تنشرش حدّ لعدد الأجهزة لحساب فردي.',
          en: 'Yes. The subscription follows the account, not the device: you sign in with the same OpenAI account on phone, computer and the web. OpenAI publishes no device-count limit for an individual account.',
        },
      },
    ],
  },

  'claude-pro': {
    checkedOn: '2026-12-29',
    sources: ['https://claude.com/pricing'],
    included: {
      fr: 'Claude Pro comprend Claude Code, l’outil en ligne de commande d’Anthropic, que le plan gratuit n’ouvre pas du tout : c’est la raison la plus fréquente de prendre Pro. S’y ajoutent un volume d’usage supérieur au gratuit, calculé par tranches de cinq heures et par semaine, les projets, l’accès à davantage de modèles Claude, Claude dans Chrome et dans Microsoft 365, ainsi que la planification et la délégation de tâches. Anthropic exprime les limites en multiples du plan gratuit plutôt qu’en nombre de messages, et indique que la fenêtre de contexte va jusqu’à un million de jetons selon le modèle.',
      ar: 'Claude Pro يشمل Claude Code، أداة سطر الأوامر متاع Anthropic، اللي الخطّة المجانية ما تفتحهاش بالمرّة: وهذا أكثر سبب باش يتاخذ Pro. ويتزاد ليه حجم استعمال أكبر من المجاني، محسوب بشرائح خمس ساعات وبالأسبوع، والمشاريع، والوصول لعدد أكبر من نماذج Claude، وClaude في Chrome وفي Microsoft 365، وكذلك جدولة المهامّ وتفويضها. Anthropic تعبّر على الحدود بمضاعفات الخطّة المجانية موش بعدد رسائل، وتذكر أنّ نافذة السياق توصل لمليون وحدة حسب النموذج.',
      en: 'Claude Pro includes Claude Code, Anthropic’s command-line tool, which the free plan does not open at all: it is the most common reason to take Pro. Added to it are a higher usage allowance than free, counted in five-hour windows and per week, projects, access to more Claude models, Claude in Chrome and in Microsoft 365, and handing off and scheduling tasks. Anthropic expresses the limits as multiples of the free plan rather than as a message count, and states that the context window goes up to one million tokens depending on the model.',
    },
    faq: [
      {
        q: {
          fr: 'Claude Code est-il vraiment inclus dans Claude Pro ?',
          ar: 'هل Claude Code مشمول فعلاً في Claude Pro؟',
          en: 'Is Claude Code really included in Claude Pro?',
        },
        a: {
          fr: 'Oui. La page tarifaire d’Anthropic liste Claude Code parmi les éléments du plan Pro, et son tableau comparatif le marque indisponible sur le plan gratuit. C’est la différence que cherchent la plupart des développeurs qui prennent Pro.',
          ar: 'إي. صفحة الأسعار متاع Anthropic تحطّ Claude Code ضمن عناصر خطّة Pro، وجدول المقارنة متاعها يعلّمو غير متوفّر في الخطّة المجانية. وهذا هو الفرق اللي يلوّج عليه أغلب المطوّرين اللي ياخذو Pro.',
          en: 'Yes. Anthropic’s pricing page lists Claude Code among the Pro plan’s items, and its comparison table marks it unavailable on the free plan. That is the difference most developers who take Pro are after.',
        },
      },
      {
        q: {
          fr: 'Quelle est la différence avec le plan Max ?',
          ar: 'شنوّة الفرق مع خطّة Max؟',
          en: 'What is the difference from the Max plan?',
        },
        a: {
          fr: 'Anthropic chiffre l’écart en multiples : là où Pro vaut une fois la limite de référence, Max en vaut cinq, par tranche de cinq heures comme à la semaine. Max ajoute par ailleurs un accès prioritaire aux heures de forte affluence, que Pro n’a pas. Nous activons Pro ; dites-nous si vous voulez Max.',
          ar: 'Anthropic تحسب الفرق بالمضاعفات: Pro يساوي مرّة واحدة الحدّ المرجعي، وMax يساوي خمس مرّات، سواء في شريحة الخمس ساعات ولاّ في الأسبوع. وMax يزيد وصول بالأولوية في ساعات الذروة، وهذا ما عندوش Pro. إحنا نفعّلو Pro؛ قلّنا كان تحبّ Max.',
          en: 'Anthropic puts the gap in multiples: where Pro is worth one times the reference limit, Max is worth five, both per five-hour window and per week. Max also adds priority access at high-traffic times, which Pro does not have. We activate Pro; tell us if you want Max.',
        },
      },
      {
        q: {
          fr: 'L’abonnement est-il posé sur mon compte Claude existant ?',
          ar: 'هل الاشتراك يتحطّ على حسابي الموجود في Claude؟',
          en: 'Is the subscription put on my existing Claude account?',
        },
        a: {
          fr: 'Oui. Vous nous donnez l’adresse e-mail du compte, jamais le mot de passe, et Pro y est activé. Vos conversations et vos projets restent intacts, et le compte reste le vôtre.',
          ar: 'إي. تعطينا البريد الإلكتروني متاع الحساب، موش كلمة السرّ أبدًا، وPro يتفعّل فيه. محادثاتك ومشاريعك يبقاو كيما هوما، والحساب يبقى متاعك.',
          en: 'Yes. You give us the account’s email address, never the password, and Pro is activated on it. Your conversations and projects stay intact, and the account stays yours.',
        },
      },
      {
        q: {
          fr: 'Combien de messages puis-je envoyer par jour ?',
          ar: 'قدّاش من رسالة نجّم نبعث في النهار؟',
          en: 'How many messages can I send a day?',
        },
        a: {
          fr: 'Anthropic ne publie pas de chiffre. Sa page indique que la vitesse à laquelle on atteint une limite dépend du modèle utilisé, de la longueur des conversations et de la taille des fichiers envoyés. Nous ne donnerons donc pas de nombre que l’éditeur lui-même ne donne pas.',
          ar: 'Anthropic ما تنشرش رقم. صفحتها تذكر أنّ سرعة الوصول للحدّ تتوقّف على النموذج المستعمل وطول المحادثات وحجم الملفّات المبعوثة. فما نعطيوش رقم اللي الناشر روحو ما يعطيهش.',
          en: 'Anthropic publishes no figure. Its page states that how fast you reach a limit depends on the model you use, how long your chats are and how large your files are. So we will not quote a number the publisher itself does not give.',
        },
      },
      {
        q: {
          fr: 'Puis-je payer douze mois d’un coup ?',
          ar: 'نجّم نخلّص اثناش شهر دفعة وحدة؟',
          en: 'Can I pay for twelve months at once?',
        },
        a: {
          fr: 'Oui, la formule 12 mois existe sur cette page et revient moins cher que douze mensualités. Le paiement se fait en une fois, en dinars, par les moyens listés sur notre page Paiement.',
          ar: 'إي، صيغة 12 شهر موجودة في هذه الصفحة وتجي أرخص من اثناش دفعة شهرية. الخلاص يتمّ مرّة وحدة، بالدينار، بالوسائل المذكورة في صفحة الخلاص متاعنا.',
          en: 'Yes, the 12-month option is on this page and works out cheaper than twelve monthly payments. You pay once, in dinars, through the methods listed on our Payment page.',
        },
      },
    ],
  },

  'google-ai-pro': {
    checkedOn: '2026-12-29',
    sources: [
      'https://one.google.com/about/google-ai-plans/',
      'https://gemini.google/subscriptions/',
    ],
    included: {
      fr: 'Google AI Pro réunit deux choses que l’on achète d’ordinaire séparément : l’accès élargi à Gemini, avec des limites d’usage quatre fois plus hautes que le plan gratuit selon Google, et 5 To de stockage partagés entre Gmail, Drive et Photos. Gemini arrive aussi dans Gmail, Docs, Sheets, Slides et Drive. S’y ajoutent 1 000 crédits Google Flow, 200 unités de calcul par mois sur Colab, et le forfait individuel YouTube Premium Lite, que Google décrit comme la plupart des vidéos sans publicité, hors ligne et en arrière-plan.',
      ar: 'Google AI Pro يجمع زوز حاجات تتشرى عادةً كلّ وحدة بوحدها: وصول موسّع لـ Gemini، بحدود استعمال أربع مرّات أعلى من الخطّة المجانية حسب Google، و5 تيرابايت تخزين مشتركة بين Gmail وDrive وPhotos. وGemini يوصل زادة لـ Gmail وDocs وSheets وSlides وDrive. ويتزاد 1000 رصيد Google Flow، و200 وحدة حساب في الشهر على Colab، وباقة YouTube Premium Lite الفردية، اللي Google توصفها بأغلب الفيديوهات دون إشهار وبلا إنترنت وفي الخلفية.',
      en: 'Google AI Pro brings together two things normally bought separately: expanded access to Gemini, with usage limits four times higher than the free plan according to Google, and 5 TB of storage shared across Gmail, Drive and Photos. Gemini also arrives in Gmail, Docs, Sheets, Slides and Drive. Added to it are 1,000 Google Flow credits, 200 compute units a month on Colab, and the individual YouTube Premium Lite plan, which Google describes as most videos ad-free, offline and in the background.',
    },
    faq: [
      {
        q: {
          fr: 'Le stockage de 5 To est-il partagé avec mon Gmail actuel ?',
          ar: 'هل تخزين 5 تيرابايت مشترك مع Gmail متاعي الحالي؟',
          en: 'Is the 5 TB storage shared with my current Gmail?',
        },
        a: {
          fr: 'Oui. Google indique que les 5 To couvrent Gmail, Drive et Photos ensemble, sur le compte Google que vous utilisez déjà. Le quota remplace celui dont vous disposez aujourd’hui, il ne s’y ajoute pas.',
          ar: 'إي. Google تذكر أنّ الـ5 تيرابايت تغطّي Gmail وDrive وPhotos مع بعضهم، على حساب Google اللي راك تستعملو. الحصّة تعوّض اللي عندك اليوم، ما تتزادش عليها.',
          en: 'Yes. Google states the 5 TB covers Gmail, Drive and Photos together, on the Google account you already use. The quota replaces the one you have today, it is not added to it.',
        },
      },
      {
        q: {
          fr: 'YouTube Premium Lite, est-ce le même que YouTube Premium ?',
          ar: 'YouTube Premium Lite، هو نفسو YouTube Premium؟',
          en: 'Is YouTube Premium Lite the same as YouTube Premium?',
        },
        a: {
          fr: 'Non, c’est la formule allégée. Google la présente comme donnant la plupart des vidéos sans publicité, hors ligne et en arrière-plan. Si vous voulez YouTube Premium complet, avec YouTube Music, c’est un abonnement distinct que nous vendons également.',
          ar: 'لا، هي الصيغة المخفّفة. Google تقدّمها على أساس أنّها تعطي أغلب الفيديوهات دون إشهار وبلا إنترنت وفي الخلفية. كان تحبّ YouTube Premium الكامل، مع YouTube Music، فهو اشتراك منفصل نبيعوه زادة.',
          en: 'No, it is the lighter plan. Google presents it as giving most videos ad-free, offline and in the background. If you want full YouTube Premium, with YouTube Music, that is a separate subscription we also sell.',
        },
      },
      {
        q: {
          fr: 'Gemini fonctionne-t-il en arabe ?',
          ar: 'هل Gemini يخدم بالعربي؟',
          en: 'Does Gemini work in Arabic?',
        },
        a: {
          fr: 'Google ne publie pas, sur ses pages d’abonnement, la liste des langues par fonctionnalité, et certaines nouveautés sont annoncées en anglais et aux États-Unis d’abord. Nous ne garantissons donc pas une fonctionnalité précise en arabe : l’abonnement est le même que celui vendu partout.',
          ar: 'Google ما تنشرش، في صفحات الاشتراك متاعها، قائمة اللغات حسب كلّ ميزة، وبعض الجديد يتعلن بالإنڤليزي وفي أمريكا الأوّل. فما نضمنوش ميزة معيّنة بالعربي: الاشتراك هو نفسو اللي يتباع في كلّ بلاصة.',
          en: 'Google does not publish, on its subscription pages, a list of languages feature by feature, and some new features are announced in English and in the United States first. So we do not guarantee any specific feature in Arabic: the subscription is the same one sold everywhere.',
        },
      },
      {
        q: {
          fr: 'Sur quel compte l’abonnement est-il activé ?',
          ar: 'على أنهو حساب يتفعّل الاشتراك؟',
          en: 'Which account is the subscription activated on?',
        },
        a: {
          fr: 'Sur le vôtre. Vous nous donnez l’adresse Gmail concernée, sans mot de passe, et l’abonnement y est posé. C’est important ici plus qu’ailleurs : le stockage et les documents sont liés au compte, ils ne se transfèrent pas.',
          ar: 'على حسابك إنت. تعطينا عنوان Gmail المعني، بلا كلمة سرّ، والاشتراك يتحطّ فيه. وهذا مهمّ هنا أكثر من بلايص أخرى: التخزين والوثائق مربوطين بالحساب، وما يتنقلوش.',
          en: 'On yours. You give us the Gmail address concerned, with no password, and the subscription is put on it. That matters more here than elsewhere: the storage and the documents are tied to the account, they do not transfer.',
        },
      },
      {
        q: {
          fr: 'Que deviennent mes fichiers si je ne renouvelle pas ?',
          ar: 'شنوّة يصير لملفّاتي كان ما جدّدتش؟',
          en: 'What happens to my files if I do not renew?',
        },
        a: {
          fr: 'Vos fichiers ne sont pas supprimés du jour au lendemain, mais le quota redescend à celui du compte gratuit, et Google applique alors ses propres règles de dépassement. Si vous stockez plus que le gratuit ne permet, prévoyez de renouveler ou de faire de la place avant l’échéance.',
          ar: 'ملفّاتك ما تتمسحش من نهار لنهار، أما الحصّة ترجع لحصّة الحساب المجاني، وGoogle تطبّق ساعتها قواعدها في التجاوز. كان راك تخزّن أكثر ممّا يسمح بيه المجاني، خمّم باش تجدّد ولاّ تخلّي بلاصة قبل الأجل.',
          en: 'Your files are not deleted overnight, but the quota drops back to the free account’s, and Google then applies its own over-quota rules. If you store more than free allows, plan to renew or make room before the term ends.',
        },
      },
    ],
  },

  // No `included` paragraph: x.ai and grok.com both refuse automated reading
  // (HTTP 403 on x.ai/grok, x.ai/pricing, x.ai/news and help.x.com; grok.com
  // serves a logged-out placeholder with no plan, price or feature on it).
  // Checked 2026-12-29. Writing a feature list from memory is exactly what the
  // brief forbids, so this page carries only what our own catalogue can vouch
  // for. Add the paragraph the day a readable official page exists.
  supergrok: {
    faq: [
      {
        q: {
          fr: 'Que comprend exactement SuperGrok ?',
          ar: 'شنوّة يشمل SuperGrok بالضبط؟',
          en: 'What exactly does SuperGrok include?',
        },
        a: {
          fr: 'xAI ne publie pas de page tarifaire lisible publiquement : le détail des fonctionnalités n’apparaît qu’une fois connecté. Nous préférons ne rien affirmer plutôt que de décrire un contenu que nous n’avons pas pu vérifier. Demandez-nous par WhatsApp et nous vous dirons ce que l’offre couvre au moment de votre commande.',
          ar: 'xAI ما تنشرش صفحة أسعار تتقرا علنًا: تفاصيل الميزات ما تبانش كان بعد ما تتصنّت. نفضّلو ما نأكّدو حتى شيء على ما نوصفو محتوى ما نجّمناش نتثبّتو منّو. اسألنا على WhatsApp ونقولولك شنوّة يغطّي العرض وقت طلبك.',
          en: 'xAI publishes no publicly readable pricing page: the feature detail only appears once you are signed in. We would rather state nothing than describe something we could not verify. Ask us on WhatsApp and we will tell you what the offer covers at the time of your order.',
        },
      },
      {
        q: {
          fr: 'L’abonnement est-il posé sur mon compte X ou sur un compte Grok ?',
          ar: 'هل الاشتراك يتحطّ على حساب X متاعي ولاّ على حساب Grok؟',
          en: 'Is the subscription put on my X account or a Grok account?',
        },
        a: {
          fr: 'Sur le compte que vous utilisez déjà pour Grok, quel qu’il soit. Dites-nous lequel au moment de la commande : comme pour tous nos abonnements, l’activation se fait sur votre propre compte, sans mot de passe.',
          ar: 'على الحساب اللي راك تستعملو لـ Grok، مهما كان. قلّنا أنهو واحد وقت الطلب: كيما كلّ الاشتراكات متاعنا، التفعيل يتمّ على حسابك الشخصي، بلا كلمة سرّ.',
          en: 'On the account you already use for Grok, whichever it is. Tell us which one when you order: as with all our subscriptions, activation happens on your own account, without a password.',
        },
      },
      {
        q: {
          fr: 'Pourquoi payer en dinars plutôt que directement ?',
          ar: 'علاش نخلّص بالدينار موش مباشرةً؟',
          en: 'Why pay in dinars rather than directly?',
        },
        a: {
          fr: 'Parce que le prélèvement de xAI est en devise, et que la plupart des cartes tunisiennes ne portent pas d’autorisation de paiement en devise sur internet. Vous réglez en dinars par D17, Flouci, virement ou Wafacash, et nous payons l’éditeur.',
          ar: 'خاطر خصم xAI بالعملة الأجنبية، وأغلب البطاقات التونسية ما عندهاش ترخيص للخلاص بالعملة على الإنترنت. إنت تخلّص بالدينار عبر D17 ولاّ Flouci ولاّ تحويل بنكي ولاّ Wafacash، وإحنا نخلّصو الناشر.',
          en: 'Because xAI charges in foreign currency, and most Tunisian cards carry no authorisation for online payments in currency. You pay in dinars by D17, Flouci, bank transfer or Wafacash, and we pay the publisher.',
        },
      },
      {
        q: {
          fr: 'Combien de temps avant l’activation ?',
          ar: 'قدّاش من وقت قبل التفعيل؟',
          en: 'How long before activation?',
        },
        a: {
          fr: 'Le délai annoncé pour ce produit est indiqué sur cette page, dans l’encadré livraison, et il court à partir de la validation de votre paiement, pas de votre message. Vous recevez une confirmation par WhatsApp une fois l’abonnement actif.',
          ar: 'الأجل المعلن لهذا المنتج مذكور في هذه الصفحة، في خانة التسليم، ويبدا من وقت تأكيد خلاصك، موش من وقت رسالتك. تتوصّل بتأكيد على WhatsApp كيف يولّي الاشتراك فعّال.',
          en: 'The stated delay for this product is shown on this page, in the delivery box, and it runs from when your payment is confirmed, not from your message. You get a confirmation on WhatsApp once the subscription is active.',
        },
      },
    ],
  },

  // No `included` paragraph: canva.com answers HTTP 403 to automated reading on
  // /pricing/, /pro/, /help/canva-pro-features/ and /help/about-canva-pro/.
  // Checked 2026-12-29. Canva Pro's seat count, storage figure and feature list
  // are therefore unverified, and none is written here. Add the paragraph the
  // day the page can be read.
  'canva-pro': {
    faq: [
      {
        q: {
          fr: 'Combien de personnes un abonnement Canva Pro couvre-t-il ?',
          ar: 'قدّاش من شخص يغطّي اشتراك Canva Pro؟',
          en: 'How many people does one Canva Pro subscription cover?',
        },
        a: {
          fr: 'Canva ne laisse pas ses pages d’aide être lues automatiquement, et nous ne reprendrons pas un chiffre de mémoire. Canva Pro est vendu comme un abonnement individuel ; si vous avez besoin de plusieurs sièges, dites-le-nous par WhatsApp avant de commander et nous vérifierons l’offre en cours.',
          ar: 'Canva ما تخلّيش صفحات المساعدة متاعها تتقرا تلقائيًا، وإحنا ما ناخذوش رقم من الذاكرة. Canva Pro يتباع كاشتراك فردي؛ كان تحتاج أكثر من مقعد، قلّنا على WhatsApp قبل ما تطلب ونتثبّتو في العرض الجاري.',
          en: 'Canva does not let its help pages be read automatically, and we will not repeat a figure from memory. Canva Pro is sold as an individual subscription; if you need several seats, tell us on WhatsApp before ordering and we will check the current offer.',
        },
      },
      {
        q: {
          fr: 'Mes designs déjà créés restent-ils accessibles ?',
          ar: 'هل التصاميم اللي عملتهم قبل يبقاو متوفّرين؟',
          en: 'Do the designs I have already made stay accessible?',
        },
        a: {
          fr: 'Oui, puisque l’abonnement est activé sur votre propre compte Canva. Vos dossiers, vos modèles et vos marques restent en place. Nous ne créons pas de compte et nous n’ouvrons pas vos projets.',
          ar: 'إي، خاطر الاشتراك يتفعّل على حسابك الشخصي في Canva. مجلّداتك وقوالبك وعلاماتك يبقاو كيما هوما. ما نعملوش حساب وما نحلّوش مشاريعك.',
          en: 'Yes, because the subscription is activated on your own Canva account. Your folders, templates and brands stay where they are. We do not create an account and we do not open your projects.',
        },
      },
      {
        q: {
          fr: 'Que se passe-t-il pour mes exports si je ne renouvelle pas ?',
          ar: 'شنوّة يصير لصادراتي كان ما جدّدتش؟',
          en: 'What happens to my exports if I do not renew?',
        },
        a: {
          fr: 'Les fichiers que vous avez déjà téléchargés restent sur votre appareil, ils vous appartiennent. En revanche, les éléments et fonctions réservés à l’abonnement cessent d’être disponibles dans l’éditeur. Les règles exactes de Canva sur ce point sont sur son site, que nous ne pouvons pas citer ici faute d’avoir pu le lire.',
          ar: 'الملفّات اللي نزّلتهم يبقاو في جهازك، هوما متاعك. أما العناصر والوظائف المحجوزة للاشتراك ما تبقاش متوفّرة في المحرّر. القواعد الدقيقة متاع Canva في هذه النقطة موجودة في موقعها، اللي ما نجّموش نستشهدو بيه هنا خاطر ما قريناهش.',
          en: 'Files you have already downloaded stay on your device, they are yours. The elements and functions reserved for the subscription, however, stop being available in the editor. Canva’s exact rules on this are on its site, which we cannot quote here for not having been able to read it.',
        },
      },
      {
        q: {
          fr: 'Puis-je payer en dinars sans carte internationale ?',
          ar: 'نجّم نخلّص بالدينار بلا بطاقة دولية؟',
          en: 'Can I pay in dinars without an international card?',
        },
        a: {
          fr: 'C’est tout l’objet de ce service. Vous réglez le prix affiché sur cette page en dinars, par D17, Flouci, virement ou Wafacash, et nous nous chargeons du paiement en devise auprès de Canva.',
          ar: 'هذا هو كامل هدف هذه الخدمة. إنت تخلّص الثمن المعروض في هذه الصفحة بالدينار، عبر D17 ولاّ Flouci ولاّ تحويل بنكي ولاّ Wafacash، وإحنا نتكلّفو بالخلاص بالعملة عند Canva.',
          en: 'That is the whole point of this service. You pay the price shown on this page in dinars, by D17, Flouci, bank transfer or Wafacash, and we take care of paying Canva in currency.',
        },
      },
    ],
  },

  'capcut-pro': {
    checkedOn: '2026-12-29',
    sources: ['https://www.capcut.com/pricing'],
    included: {
      fr: 'Le plan Pro de CapCut donne 1 To d’espace de stockage et 1 200 crédits d’intelligence artificielle par mois, utilisables pour la génération vidéo, avec la possibilité d’en acheter davantage. Il ouvre l’ensemble des modèles premium et l’accès aux fonctions d’IA. CapCut annonce par ailleurs un essai gratuit de sept jours pour les nouveaux comptes, sans carte bancaire, dont la disponibilité varie selon la région et la plateforme. La page de CapCut ne précise ni politique de filigrane ni limite de résolution à l’export : nous ne promettons donc rien sur ces deux points.',
      ar: 'خطّة Pro متاع CapCut تعطي 1 تيرابايت مساحة تخزين و1200 رصيد ذكاء اصطناعي في الشهر، يتستعملو في توليد الفيديو، مع إمكانية شراء المزيد. وتفتح كلّ القوالب المدفوعة والوصول لوظائف الذكاء الاصطناعي. وCapCut تعلن زادة تجربة مجانية سبعة أيّام للحسابات الجديدة، بلا بطاقة بنكية، وتوفّرها يتغيّر حسب المنطقة والمنصّة. صفحة CapCut ما تحدّدش لا سياسة العلامة المائية ولا حدّ الدقّة في التصدير: فما نوعدو بحتّى شيء في هاتين النقطتين.',
      en: 'CapCut’s Pro plan gives 1 TB of storage space and 1,200 artificial-intelligence credits a month, usable for video generation, with the option to buy more. It opens all the premium templates and access to the AI features. CapCut also announces a seven-day free trial for new accounts, with no bank card, whose availability varies by region and platform. CapCut’s page states neither a watermark policy nor an export resolution limit: so we promise nothing on those two points.',
    },
    faq: [
      {
        q: {
          fr: 'Le filigrane CapCut disparaît-il avec Pro ?',
          ar: 'هل العلامة المائية متاع CapCut تتمسح مع Pro؟',
          en: 'Does the CapCut watermark go away with Pro?',
        },
        a: {
          fr: 'La page tarifaire de CapCut ne dit rien du filigrane, ni dans un sens ni dans l’autre. Nous ne l’affirmerons donc pas. Ce que l’abonnement ouvre de façon documentée, ce sont les modèles premium, les fonctions d’IA, 1 To de stockage et 1 200 crédits mensuels.',
          ar: 'صفحة الأسعار متاع CapCut ما تقول حتى شيء على العلامة المائية، لا في اتّجاه ولا في الآخر. فما نأكّدوهاش. اللي يفتحو الاشتراك بشكل موثّق هو القوالب المدفوعة ووظائف الذكاء الاصطناعي و1 تيرابايت تخزين و1200 رصيد شهري.',
          en: 'CapCut’s pricing page says nothing about the watermark, either way. So we will not claim it. What the subscription documentably opens is the premium templates, the AI features, 1 TB of storage and 1,200 monthly credits.',
        },
      },
      {
        q: {
          fr: 'À quoi servent les 1 200 crédits ?',
          ar: 'شنوّة يخدمو بيه الـ1200 رصيد؟',
          en: 'What are the 1,200 credits for?',
        },
        a: {
          fr: 'Ils alimentent les fonctions de génération vidéo par IA, facturées à la seconde de vidéo produite. Une fois épuisés, CapCut propose d’en acheter. Le montage classique, lui, ne consomme pas de crédits.',
          ar: 'يموّلو وظائف توليد الفيديو بالذكاء الاصطناعي، اللي تتحسب بالثانية متاع الفيديو المنتج. كيف يوفاو، CapCut تعرض شراء المزيد. أما المونتاج العادي ما يستهلكش أرصدة.',
          en: 'They feed the AI video-generation features, billed by the second of video produced. Once used up, CapCut offers to buy more. Ordinary editing does not consume credits.',
        },
      },
      {
        q: {
          fr: 'Je suis déjà en essai gratuit, puis-je enchaîner ?',
          ar: 'راني في التجربة المجانية، نجّم نكمّل مباشرةً؟',
          en: 'I am already on the free trial, can I carry straight on?',
        },
        a: {
          fr: 'Oui. L’abonnement est activé sur votre compte CapCut existant et prend le relais. Dites-nous simplement à quelle date l’essai se termine pour que l’activation tombe au bon moment.',
          ar: 'إي. الاشتراك يتفعّل على حسابك الموجود في CapCut ويواصل بعدها. قلّنا كان برك في أنهي تاريخ تسالي التجربة باش التفعيل يجي في الوقت المناسب.',
          en: 'Yes. The subscription is activated on your existing CapCut account and takes over. Just tell us the date the trial ends so the activation lands at the right moment.',
        },
      },
      {
        q: {
          fr: 'L’abonnement marche-t-il sur mobile et sur ordinateur ?',
          ar: 'هل الاشتراك يخدم على التليفون وعلى الكمبيوتر؟',
          en: 'Does the subscription work on mobile and on desktop?',
        },
        a: {
          fr: 'L’abonnement est attaché à votre compte CapCut, et vous vous y connectez sur les plateformes où l’application existe. CapCut précise que la disponibilité de certaines offres varie selon la plateforme et le canal de facturation ; nous ne garantissons donc pas une fonction précise sur un appareil précis.',
          ar: 'الاشتراك مربوط بحسابك في CapCut، وتتصنّت بيه على المنصّات اللي فيها التطبيق موجود. CapCut تحدّد أنّ توفّر بعض العروض يتغيّر حسب المنصّة وقناة الفوترة؛ فما نضمنوش ميزة معيّنة على جهاز معيّن.',
          en: 'The subscription is attached to your CapCut account, and you sign in with it on the platforms where the app exists. CapCut states that the availability of some offers varies by platform and billing channel; so we do not guarantee a specific feature on a specific device.',
        },
      },
    ],
  },

  'spotify-premium': {
    checkedOn: '2026-12-29',
    sources: ['https://www.spotify.com/premium/'],
    included: {
      fr: 'Spotify décrit le forfait Premium Individual comme un compte unique, sans publicité, avec téléchargement pour l’écoute hors ligne, lecture dans l’ordre que vous voulez et sauts illimités — là où le compte gratuit impose l’aléatoire et un nombre de sauts limité. Spotify annonce une qualité sans perte allant jusqu’à 24 bits et 44,1 kHz, et une compatibilité avec plus de 2 000 appareils. Les formules Duo et Famille existent aussi chez Spotify, mais exigent une même adresse de résidence ; nous vendons ici le compte individuel.',
      ar: 'Spotify توصف باقة Premium Individual على أساس حساب وحيد، بلا إشهار، مع التنزيل للاستماع بلا إنترنت، والتشغيل بالترتيب اللي تحبّو وتخطّي بلا حدود — في حين الحساب المجاني يفرض العشوائي وعدد تخطّيات محدود. وSpotify تعلن جودة بلا فقدان توصل لـ24 بت و44.1 كيلوهرتز، وتوافق مع أكثر من 2000 جهاز. صيغ Duo وFamille موجودة زادة عند Spotify، أما تستلزم نفس عنوان الإقامة؛ وإحنا نبيعو هنا الحساب الفردي.',
      en: 'Spotify describes the Premium Individual plan as a single account, ad-free, with downloads for offline listening, playback in any order you like and unlimited skips — where the free account imposes shuffle and a capped number of skips. Spotify announces lossless quality up to 24-bit and 44.1 kHz, and compatibility with over 2,000 devices. Duo and Family plans also exist at Spotify, but require a shared residential address; what we sell here is the individual account.',
    },
    faq: [
      {
        q: {
          fr: 'Est-ce un compte individuel ou une place dans un plan Famille ?',
          ar: 'هل هو حساب فردي ولاّ بلاصة في باقة عائلية؟',
          en: 'Is this an individual account or a slot in a Family plan?',
        },
        a: {
          fr: 'Un compte individuel, sur votre propre profil Spotify. Nous ne vendons pas de place dans un plan Famille partagé : ces places tombent dès que le gestionnaire du plan change d’adresse ou retire un membre, et vous perdez l’abonnement sans recours.',
          ar: 'حساب فردي، على بروفايلك الشخصي في Spotify. ما نبيعوش بلاصة في باقة عائلية مشتركة: هذيكة البلايص تطيح كيف صاحب الباقة يبدّل العنوان ولاّ ينحّي عضو، وتخسر الاشتراك بلا حلّ.',
          en: 'An individual account, on your own Spotify profile. We do not sell slots in a shared Family plan: those slots fall the moment the plan manager changes address or removes a member, and you lose the subscription with no recourse.',
        },
      },
      {
        q: {
          fr: 'Mes playlists et mes titres likés sont-ils conservés ?',
          ar: 'هل قوائم التشغيل والأغاني المحبوبة يتحفظو؟',
          en: 'Are my playlists and liked songs kept?',
        },
        a: {
          fr: 'Oui, intégralement. L’abonnement est ajouté au compte que vous écoutez déjà : playlists, bibliothèque, historique et recommandations restent les vôtres. Rien n’est migré et rien n’est créé.',
          ar: 'إي، الكلّ. الاشتراك يتزاد للحساب اللي راك تسمع بيه: قوائم التشغيل والمكتبة والسجلّ والتوصيات يبقاو متاعك. ما ثمّة حتى شيء يتنقل وحتى شيء يتعمل من جديد.',
          en: 'Yes, in full. The subscription is added to the account you already listen on: playlists, library, history and recommendations stay yours. Nothing is migrated and nothing is created.',
        },
      },
      {
        q: {
          fr: 'Combien d’appareils puis-je utiliser ?',
          ar: 'قدّاش من جهاز نجّم نستعمل؟',
          en: 'How many devices can I use?',
        },
        a: {
          fr: 'Spotify annonce une compatibilité avec plus de 2 000 appareils et ne publie pas, sur sa page Premium, de limite de nombre d’écoutes simultanées pour un compte individuel. Un compte individuel reste toutefois destiné à une seule personne à la fois.',
          ar: 'Spotify تعلن توافق مع أكثر من 2000 جهاز وما تنشرش، في صفحة Premium متاعها، حدّ لعدد الاستماعات المتزامنة لحساب فردي. أما الحساب الفردي يبقى موجّه لشخص واحد في نفس الوقت.',
          en: 'Spotify announces compatibility with over 2,000 devices and does not publish, on its Premium page, a limit on simultaneous streams for an individual account. An individual account is still meant for one person at a time.',
        },
      },
      {
        q: {
          fr: 'Puis-je écouter sans connexion internet ?',
          ar: 'نجّم نسمع بلا إنترنت؟',
          en: 'Can I listen without an internet connection?',
        },
        a: {
          fr: 'Oui, c’est l’une des différences avec le compte gratuit. Spotify indique que Premium permet de télécharger des milliers de titres, et propose une sauvegarde hors ligne automatique. Utile sur un trajet ou là où le réseau est mauvais.',
          ar: 'إي، وهذا واحد من الفروق مع الحساب المجاني. Spotify تذكر أنّ Premium يخلّيك تنزّل آلاف الأغاني، وتعرض نسخة احتياطية تلقائية بلا إنترنت. مفيدة في الطريق ولاّ في بلايص الشبكة فيها ضعيفة.',
          en: 'Yes, and it is one of the differences from the free account. Spotify states that Premium lets you download thousands of songs, and offers an automatic offline backup. Useful on a commute or where the network is poor.',
        },
      },
      {
        q: {
          fr: 'Le prix en dinars correspond-il au prix affiché par Spotify ?',
          ar: 'هل الثمن بالدينار يقابل الثمن المعروض عند Spotify؟',
          en: 'Does the dinar price match the price Spotify shows?',
        },
        a: {
          fr: 'Non, et ce serait trompeur de le prétendre. Le prix affiché par Spotify varie selon le pays, hors taxes, et ne comprend pas le paiement en devise que nous effectuons pour vous. Le prix en dinars de cette page est notre prix, tout compris.',
          ar: 'لا، وقول العكس يكون تضليل. الثمن المعروض عند Spotify يتغيّر حسب البلاد، بلا أداءات، وما يشملش الخلاص بالعملة اللي نعملوه عوضك. الثمن بالدينار في هذه الصفحة هو ثمننا، كلّ شيء داخل فيه.',
          en: 'No, and it would be misleading to claim so. The price Spotify shows varies by country, before tax, and does not include the currency payment we make for you. The dinar price on this page is our price, all in.',
        },
      },
    ],
  },

  netflix: {
    checkedOn: '2026-12-29',
    sources: ['https://help.netflix.com/en/node/24926'],
    included: {
      fr: 'Nous réglons la facture du forfait Netflix que vous avez choisi, sur votre propre compte. Netflix propose aujourd’hui trois forfaits : Standard avec publicité, en 1080p sur deux appareils à la fois ; Standard, sans publicité, en 1080p sur deux appareils, avec la possibilité d’ajouter un membre supplémentaire ; et Premium, sans publicité, en 4K avec HDR sur quatre appareils à la fois, téléchargeable sur six appareils, avec jusqu’à deux membres supplémentaires et le son spatial. Netflix indique que le forfait Basic est supprimé. Dites-nous lequel vous voulez au moment de la commande.',
      ar: 'إحنا نخلّصو فاتورة باقة Netflix اللي اخترتها، على حسابك الشخصي. Netflix تعرض اليوم ثلاث باقات: Standard بإشهار، بدقّة 1080p على جهازين في نفس الوقت؛ وStandard، بلا إشهار، بدقّة 1080p على جهازين، مع إمكانية زيادة عضو إضافي؛ وPremium، بلا إشهار، بدقّة 4K مع HDR على أربعة أجهزة في نفس الوقت، والتنزيل على ستّة أجهزة، مع حتّى عضوين إضافيين والصوت المكاني. وNetflix تذكر أنّ باقة Basic تمّ حذفها. قلّنا أنهي وحدة تحبّ وقت الطلب.',
      en: 'We pay the bill for the Netflix plan you chose, on your own account. Netflix currently offers three plans: Standard with ads, in 1080p on two devices at a time; Standard, ad-free, in 1080p on two devices, with the option to add one extra member; and Premium, ad-free, in 4K with HDR on four devices at a time, downloadable on six devices, with up to two extra members and spatial audio. Netflix states the Basic plan has been discontinued. Tell us which one you want when you order.',
    },
    faq: [
      {
        q: {
          fr: 'Vendez-vous un profil sur un compte partagé ?',
          ar: 'هل تبيعو بروفايل في حساب مشترك؟',
          en: 'Do you sell a profile on a shared account?',
        },
        a: {
          fr: 'Non. Nous payons la facture de votre propre compte Netflix. Un profil sur un compte partagé peut disparaître du jour au lendemain, et Netflix applique des règles de foyer qui rendent ces montages instables. Ici, le compte est le vôtre.',
          ar: 'لا. إحنا نخلّصو فاتورة حسابك الشخصي في Netflix. البروفايل في حساب مشترك ينجّم يتفقد من نهار لنهار، وNetflix تطبّق قواعد البيت اللي تخلّي هذيكة التركيبات غير مستقرّة. هنا، الحساب متاعك إنت.',
          en: 'No. We pay the bill for your own Netflix account. A profile on a shared account can vanish overnight, and Netflix applies household rules that make such arrangements unstable. Here, the account is yours.',
        },
      },
      {
        q: {
          fr: 'Quelle différence entre Standard et Premium ?',
          ar: 'شنوّة الفرق بين Standard وPremium؟',
          en: 'What is the difference between Standard and Premium?',
        },
        a: {
          fr: 'Netflix situe la différence sur trois points : la résolution, 1080p contre 4K avec HDR ; le nombre d’appareils simultanés, deux contre quatre ; et le nombre de membres supplémentaires possibles, un contre deux. Premium ajoute aussi le son spatial.',
          ar: 'Netflix تحطّ الفرق في ثلاث نقاط: الدقّة، 1080p مقابل 4K مع HDR؛ وعدد الأجهزة المتزامنة، زوز مقابل أربعة؛ وعدد الأعضاء الإضافيين الممكنين، واحد مقابل زوز. وPremium يزيد زادة الصوت المكاني.',
          en: 'Netflix puts the difference on three points: resolution, 1080p against 4K with HDR; simultaneous devices, two against four; and how many extra members are possible, one against two. Premium also adds spatial audio.',
        },
      },
      {
        q: {
          fr: 'Le forfait avec publicité vaut-il le coup ?',
          ar: 'هل الباقة بالإشهار تسوى؟',
          en: 'Is the plan with ads worth it?',
        },
        a: {
          fr: 'C’est le moins cher, et Netflix lui donne la même résolution 1080p et le même nombre de deux appareils que Standard. La seule différence documentée est la présence de publicité. Si elle ne vous gêne pas, c’est le choix économique.',
          ar: 'هي الأرخص، وNetflix تعطيها نفس الدقّة 1080p ونفس عدد الجهازين كيما Standard. الفرق الوحيد الموثّق هو وجود الإشهار. كان ما يزعجكش، فهو الخيار الاقتصادي.',
          en: 'It is the cheapest, and Netflix gives it the same 1080p resolution and the same two devices as Standard. The only documented difference is the presence of ads. If they do not bother you, it is the economical choice.',
        },
      },
      {
        q: {
          fr: 'Puis-je changer de forfait en cours d’abonnement ?',
          ar: 'نجّم نبدّل الباقة في وسط الاشتراك؟',
          en: 'Can I change plan mid-subscription?',
        },
        a: {
          fr: 'Le changement se fait dans les réglages de votre compte Netflix, puisque le compte est le vôtre. Ce que nous avons payé couvre le forfait commandé ; si vous montez en gamme, la différence est à régler, et il suffit de nous le dire.',
          ar: 'التبديل يتمّ في إعدادات حسابك في Netflix، خاطر الحساب متاعك. اللي خلّصناه يغطّي الباقة المطلوبة؛ كان طلعت لباقة أعلى، الفرق لازم يتخلّص، ويكفي تقلّنا.',
          en: 'The change is made in your Netflix account settings, since the account is yours. What we paid covers the plan ordered; if you move up a tier, the difference is payable, and you only need to tell us.',
        },
      },
      {
        q: {
          fr: 'Combien de temps après le paiement ?',
          ar: 'قدّاش من وقت بعد الخلاص؟',
          en: 'How long after payment?',
        },
        a: {
          fr: 'Le délai indiqué sur cette page court à partir de la validation du paiement. Netflix facture par mois civil sur votre compte : nous vous disons la date de prochaine échéance une fois le règlement effectué, pour que vous sachiez quand nous recontacter.',
          ar: 'الأجل المذكور في هذه الصفحة يبدا من وقت تأكيد الخلاص. Netflix تفوتر بالشهر على حسابك: نقولولك تاريخ الاستحقاق الجاي كيف يتمّ الخلاص، باش تعرف وقتاش ترجع تكلّمنا.',
          en: 'The delay shown on this page runs from when the payment is confirmed. Netflix bills monthly on your account: we tell you the next due date once payment is made, so you know when to contact us again.',
        },
      },
    ],
  },

  'youtube-premium': {
    checkedOn: '2026-12-29',
    sources: ['https://support.google.com/youtube/answer/6308116'],
    included: {
      fr: 'Google décrit YouTube Premium comme la suppression des publicités avant et pendant les vidéos, ainsi que des bannières et des annonces de recherche. L’application YouTube Music est incluse, sans publicité, hors ligne et en déplacement. S’y ajoutent le téléchargement de vidéos et de playlists pour une lecture sans connexion, la lecture en arrière-plan sur mobile, active par défaut, la qualité vidéo 1080p Premium, un son à 256 kbit/s sur les clips musicaux, l’incrustation d’image et la reprise de lecture d’un appareil à l’autre. Google précise que YouTube TV, les chaînes Primetime, les adhésions de chaîne et le NFL Sunday Ticket ne sont pas compris.',
      ar: 'Google توصف YouTube Premium على أساس حذف الإشهار قبل الفيديوهات وأثناءها، وكذلك اللافتات وإعلانات البحث. تطبيق YouTube Music مشمول، بلا إشهار وبلا إنترنت وفي التنقّل. ويتزاد تنزيل الفيديوهات وقوائم التشغيل للمشاهدة بلا اتّصال، والتشغيل في الخلفية على التليفون، وهو مفعّل افتراضيًا، وجودة فيديو 1080p Premium، وصوت بـ256 كيلوبت/ثانية على الكليبات الموسيقية، وتراكب الصورة، ومواصلة المشاهدة من جهاز لآخر. وGoogle تحدّد أنّ YouTube TV وقنوات Primetime وعضويات القنوات وNFL Sunday Ticket ما همّاش مشمولين.',
      en: 'Google describes YouTube Premium as removing the ads before and during videos, along with banner and search ads. The YouTube Music app is included, ad-free, offline and on the go. Added to it are downloads of videos and playlists for watching without a connection, background play on mobile, on by default, 1080p Premium video quality, 256 kbps audio on music videos, picture-in-picture, and continuing playback across devices. Google states that YouTube TV, Primetime channels, channel memberships and NFL Sunday Ticket are not included.',
    },
    faq: [
      {
        q: {
          fr: 'YouTube Music est-il vraiment inclus ?',
          ar: 'هل YouTube Music مشمول فعلاً؟',
          en: 'Is YouTube Music really included?',
        },
        a: {
          fr: 'Oui. La page d’aide de Google consacre une section à l’application YouTube Music « incluse avec Premium », et précise qu’elle s’écoute sans publicité, hors ligne et en déplacement. Inutile donc de prendre les deux abonnements séparément.',
          ar: 'إي. صفحة المساعدة متاع Google فيها قسم كامل على تطبيق YouTube Music «المشمول مع Premium»، وتحدّد أنّو يتسمع بلا إشهار وبلا إنترنت وفي التنقّل. فما ثمّاش داعي تاخذ الزوز اشتراكات كلّ وحدة بوحدها.',
          en: 'Yes. Google’s help page devotes a section to the YouTube Music app “included with Premium”, and states it plays ad-free, offline and on the go. So there is no need to take both subscriptions separately.',
        },
      },
      {
        q: {
          fr: 'La lecture en arrière-plan fonctionne-t-elle écran éteint ?',
          ar: 'هل التشغيل في الخلفية يخدم والشاشة مطفية؟',
          en: 'Does background play work with the screen off?',
        },
        a: {
          fr: 'Google indique que la lecture en arrière-plan est disponible sur les applications mobiles YouTube, YouTube Music et YouTube Kids pour un compte Premium, et qu’elle est réglée sur « Toujours activée » par défaut. Le réglage peut être limité au casque ou désactivé.',
          ar: 'Google تذكر أنّ التشغيل في الخلفية متوفّر في تطبيقات YouTube وYouTube Music وYouTube Kids على التليفون لحساب Premium، وأنّو مضبوط على «مفعّل دائمًا» افتراضيًا. والإعداد ينجّم يتحدّد بالسمّاعات ولاّ يتعطّل.',
          en: 'Google states that background play is available on the YouTube, YouTube Music and YouTube Kids mobile apps for a Premium account, and that it is set to “Always on” by default. The setting can be limited to headphones or turned off.',
        },
      },
      {
        q: {
          fr: 'Les publicités disparaissent-elles vraiment toutes ?',
          ar: 'هل الإشهارات الكلّ تتمسح فعلاً؟',
          en: 'Do all the ads really disappear?',
        },
        a: {
          fr: 'Presque. Google précise que les publicités avant et pendant les vidéos disparaissent, ainsi que les bannières et annonces de recherche, mais que les placements intégrés par les créateurs eux-mêmes peuvent subsister, de même que des annonces sur les chaînes Primetime et pendant certains directs.',
          ar: 'تقريبًا. Google تحدّد أنّ الإشهارات قبل الفيديوهات وأثناءها تتمسح، وكذلك اللافتات وإعلانات البحث، أما الإدراجات اللي يحطّوها صنّاع المحتوى بأنفسهم ينجّمو يبقاو، وكذلك إعلانات في قنوات Primetime وفي بعض البثّ المباشر.',
          en: 'Almost. Google states that ads before and during videos go, along with banner and search ads, but that placements the creators embed themselves may remain, as may ads on Primetime channels and during some live events.',
        },
      },
      {
        q: {
          fr: 'Sur combien d’appareils puis-je l’utiliser ?',
          ar: 'على قدّاش من جهاز نجّم نستعملو؟',
          en: 'On how many devices can I use it?',
        },
        a: {
          fr: 'Google décrit la lecture sans publicité comme disponible sur l’ensemble des appareils et plateformes donnant accès à YouTube, téléviseurs connectés et consoles compris, et ne publie pas de limite de nombre d’appareils sur cette page.',
          ar: 'Google توصف التشغيل بلا إشهار على أساس أنّو متوفّر على كلّ الأجهزة والمنصّات اللي فيها YouTube، بما فيهم التلفزات الذكية والكونسولات، وما تنشرش حدّ لعدد الأجهزة في هذه الصفحة.',
          en: 'Google describes ad-free playback as available across all devices and platforms with access to YouTube, smart TVs and consoles included, and publishes no device-count limit on that page.',
        },
      },
      {
        q: {
          fr: 'Faut-il un compte Google séparé ?',
          ar: 'هل يلزم حساب Google منفصل؟',
          en: 'Do I need a separate Google account?',
        },
        a: {
          fr: 'Non. L’abonnement est activé sur le compte Google que vous utilisez déjà pour YouTube, afin que votre historique, vos abonnements aux chaînes et vos playlists restent en place. Vous nous donnez l’adresse, jamais le mot de passe.',
          ar: 'لا. الاشتراك يتفعّل على حساب Google اللي راك تستعملو لـ YouTube، باش سجلّك واشتراكاتك في القنوات وقوائم التشغيل يبقاو كيما هوما. تعطينا العنوان، موش كلمة السرّ أبدًا.',
          en: 'No. The subscription is activated on the Google account you already use for YouTube, so your history, channel subscriptions and playlists stay in place. You give us the address, never the password.',
        },
      },
    ],
  },

  'linkedin-premium': {
    checkedOn: '2026-12-29',
    sources: [
      'https://premium.linkedin.com/careers/career',
      'https://premium.linkedin.com/careers/compare-plans',
    ],
    included: {
      fr: 'LinkedIn chiffre Premium Career sur quelques points précis : cinq crédits InMail par mois, qui permettent d’écrire à un recruteur hors de votre réseau ; la liste des personnes ayant consulté votre profil sur les 365 derniers jours, avec navigation anonyme ; et l’accès à LinkedIn Learning, que LinkedIn annonce à plus de 25 000 cours. S’y ajoutent des fonctions assistées par IA — analyse de votre adéquation à une offre, aide à la rédaction du profil, relecture des messages, coaching dans Learning — ainsi que des filtres de recherche avancés. LinkedIn note que certaines de ces fonctions ne sont pas disponibles partout.',
      ar: 'LinkedIn تحدّد Premium Career في نقاط دقيقة: خمس أرصدة InMail في الشهر، تخلّيك تكتب لمسؤول توظيف برّا شبكتك؛ وقائمة الناس اللي شافو بروفايلك في آخر 365 يوم، مع تصفّح مجهول؛ والوصول لـ LinkedIn Learning، اللي LinkedIn تعلنو بأكثر من 25 ألف دورة. ويتزادو وظائف بمساعدة الذكاء الاصطناعي — تحليل مدى ملاءمتك لعرض شغل، ومساعدة في تحرير البروفايل، ومراجعة الرسائل، وتدريب في Learning — وكذلك فلاتر بحث متقدّمة. وLinkedIn تلاحظ أنّ بعض هذه الوظائف ما همّاش متوفّرين في كلّ بلاصة.',
      en: 'LinkedIn puts firm numbers on Premium Career: five InMail credits a month, which let you write to a recruiter outside your network; the list of people who viewed your profile over the past 365 days, with anonymous browsing; and access to LinkedIn Learning, which LinkedIn states holds over 25,000 courses. Added to it are AI-assisted features — an assessment of your fit for a job post, profile writing help, a message proofreader, coaching inside Learning — along with advanced search filters. LinkedIn notes that some of these features are not available everywhere.',
    },
    faq: [
      {
        q: {
          fr: 'Combien d’InMail puis-je envoyer par mois ?',
          ar: 'قدّاش من InMail نجّم نبعث في الشهر؟',
          en: 'How many InMails can I send a month?',
        },
        a: {
          fr: 'Cinq par mois sur Premium Career, selon LinkedIn. Ils servent à écrire directement à des personnes hors de votre réseau, recruteurs compris. LinkedIn précise qu’à la résiliation, les crédits InMail expirent à la fin du cycle de facturation.',
          ar: 'خمسة في الشهر في Premium Career، حسب LinkedIn. يخدمو باش تكتب مباشرةً لناس برّا شبكتك، بما فيهم مسؤولي التوظيف. وLinkedIn تحدّد أنّو وقت الإلغاء، أرصدة InMail تنتهي في آخر دورة الفوترة.',
          en: 'Five a month on Premium Career, according to LinkedIn. They let you write directly to people outside your network, recruiters included. LinkedIn states that on cancellation, InMail credits expire at the end of the billing cycle.',
        },
      },
      {
        q: {
          fr: 'Career ou Business, lequel me faut-il ?',
          ar: 'Career ولاّ Business، أنهي وحدة تلزمني؟',
          en: 'Career or Business, which do I need?',
        },
        a: {
          fr: 'Career vise la recherche d’emploi : InMail vers les recruteurs, visiteurs du profil, Learning. Business vise le développement commercial et la prospection. LinkedIn ne publie pas le détail tarifaire de Business sur ses pages publiques ; dites-nous votre besoin et nous vous orienterons.',
          ar: 'Career موجّهة للّي يلوّج على خدمة: InMail لمسؤولي التوظيف، وزوّار البروفايل، وLearning. وBusiness موجّهة للتطوير التجاري والتنقيب. LinkedIn ما تنشرش تفاصيل أسعار Business في صفحاتها العمومية؛ قلّنا حاجتك ونوجّهوك.',
          en: 'Career is aimed at job hunting: InMail to recruiters, profile viewers, Learning. Business is aimed at business development and prospecting. LinkedIn does not publish Business pricing detail on its public pages; tell us your need and we will point you.',
        },
      },
      {
        q: {
          fr: 'Puis-je voir qui a consulté mon profil depuis longtemps ?',
          ar: 'نجّم نشوف شكون شاف بروفايلي من مدّة؟',
          en: 'Can I see who viewed my profile a while back?',
        },
        a: {
          fr: 'LinkedIn annonce 365 jours d’historique des visiteurs sur Premium Career, avec les tendances et les analyses associées, là où un compte gratuit n’en montre qu’une fraction. L’abonnement permet aussi de consulter des profils de façon anonyme.',
          ar: 'LinkedIn تعلن 365 يوم من سجلّ الزوّار في Premium Career، مع الاتّجاهات والتحاليل المرتبطة بيهم، في حين الحساب المجاني ما يوريش كان جزء صغير. والاشتراك يخلّيك زادة تشوف بروفايلات بشكل مجهول.',
          en: 'LinkedIn states 365 days of viewer history on Premium Career, with the associated trends and insights, where a free account shows only a fraction. The subscription also lets you view profiles anonymously.',
        },
      },
      {
        q: {
          fr: 'LinkedIn Learning est-il compris, et en quelle langue ?',
          ar: 'هل LinkedIn Learning مشمول، وبأنهي لغة؟',
          en: 'Is LinkedIn Learning included, and in which language?',
        },
        a: {
          fr: 'Learning est compris, avec plus de 25 000 cours selon LinkedIn. En revanche, LinkedIn note que certaines fonctions Premium ne sont pas disponibles dans toutes les langues ni dans tous les pays, et ne publie pas le détail par langue : nous ne garantissons donc rien sur ce point.',
          ar: 'Learning مشمول، بأكثر من 25 ألف دورة حسب LinkedIn. أما LinkedIn تلاحظ أنّ بعض وظائف Premium ما همّاش متوفّرين بكلّ اللغات ولا في كلّ البلدان، وما تنشرش التفاصيل حسب اللغة: فما نضمنو حتى شيء في هذه النقطة.',
          en: 'Learning is included, with over 25,000 courses according to LinkedIn. LinkedIn does note, however, that some Premium features are not available in every language or country, and publishes no per-language detail: so we guarantee nothing on that point.',
        },
      },
      {
        q: {
          fr: 'L’abonnement apparaît-il sur mon profil public ?',
          ar: 'هل الاشتراك يبان في بروفايلي العمومي؟',
          en: 'Does the subscription show on my public profile?',
        },
        a: {
          fr: 'LinkedIn affiche un badge Premium sur les profils abonnés. C’est le fonctionnement normal du service, pas quelque chose que nous ajoutons ou retirons : l’abonnement est posé sur votre profil tel que LinkedIn le prévoit.',
          ar: 'LinkedIn توري شارة Premium على البروفايلات المشتركة. وهذا هو السير العادي للخدمة، موش حاجة نزيدوها ولاّ ننحّيوها: الاشتراك يتحطّ على بروفايلك كيما LinkedIn تحدّد.',
          en: 'LinkedIn shows a Premium badge on subscribed profiles. That is the service working as normal, not something we add or remove: the subscription is placed on your profile as LinkedIn intends.',
        },
      },
    ],
  },
  'carte-apple': {
    heading: {
      fr: 'Carte cadeau Apple en Tunisie, payée en dinars',
      ar: 'بطاقة هدية Apple في تونس، مخلّصة بالدينار',
      en: 'Apple gift card in Tunisia, paid in dinars',
    },
    checkedOn: '2026-12-29',
    sources: ['https://www.apple.com/shop/gift-cards', 'https://support.apple.com/en-us/HT201209'],
    included: {
      fr: 'Le crédit va sur le solde de votre compte Apple. Apple précise que ses cartes cadeaux servent uniquement à acheter des produits et services auprès d’Apple : applications, achats intégrés, abonnements, iCloud, Apple Music, et le matériel vendu par Apple. Apple indique qu’elles ne sont ni échangeables chez les revendeurs, ni contre des espèces, et qu’il n’y a ni revente, ni remboursement, ni échange, sauf obligation légale. Certains achats peuvent exiger qu’une carte bancaire soit enregistrée sur le compte. Le code à 16 chiffres se saisit depuis l’App Store, par l’icône du compte puis « Utiliser un code-cadeau ».',
      ar: 'الرصيد يمشي لرصيد حسابك في Apple. وApple تحدّد أنّ بطاقات الهدية متاعها تخدم برك في شراء منتجات وخدمات من Apple: تطبيقات ومشتريات داخل التطبيقات واشتراكات وiCloud وApple Music، والعتاد اللي تبيعو Apple. وApple تقول إلّي ما يتبدّلوش عند الموزّعين ولا بالفلوس، وما فمّاش لا إعادة بيع ولا استرجاع ولا تبديل، إلّا كان القانون يفرضو. وبعض المشتريات تنجّم تتطلّب بطاقة بنكية مسجّلة في الحساب. الكود متاع 16 رقم يتكتب من App Store، من أيقونة الحساب ثمّ «استعمال كود هدية».',
      en: 'The credit goes to your Apple Account balance. Apple states that its gift cards are used only to buy products and services from Apple: apps, in-app purchases, subscriptions, iCloud, Apple Music, and the hardware Apple sells. Apple says they are not redeemable at resellers or for cash, and that there is no resale, refund or exchange, except as required by law. Some purchases may require a credit card on file. The 16-digit code is entered from the App Store, via the account icon then "Redeem Code".',
    },
    faq: [
      {
        q: {
          fr: 'La carte marche-t-elle sur un compte Apple tunisien ?',
          ar: 'هل البطاقة تخدم على حساب Apple تونسي؟',
          en: 'Does the card work on a Tunisian Apple account?',
        },
        a: {
          fr: 'Les cartes Apple sont rattachées à une boutique. Apple écrit que ses cartes cadeaux ne sont pas disponibles dans tous les pays ou régions, et la carte américaine porte la mention « valable uniquement pour les transactions aux États-Unis dans les propriétés Apple ». Dites-nous sur quelle boutique est votre compte avant de commander : nous vous donnons la bonne carte, ou nous vous disons que nous ne l’avons pas.',
          ar: 'بطاقات Apple مربوطة بمتجر. Apple تكتب إلّي بطاقات الهدية متاعها موش متوفّرة في كلّ البلدان والمناطق، والبطاقة الأمريكية فيها «صالحة برك للمعاملات في أمريكا في ممتلكات Apple». قلّنا على أنهو متجر حسابك قبل ما تطلب: نعطيوك البطاقة الصحيحة، ولاّ نقولولك إلّي ما عندناش.',
          en: 'Apple cards are tied to a storefront. Apple writes that its gift cards are not available in every country or region, and the US card is marked "valid only for U.S. transactions in Apple properties". Tell us which storefront your account is on before ordering: we give you the right card, or we tell you we do not have it.',
        },
      },
      {
        q: {
          fr: 'Puis-je payer un abonnement avec ?',
          ar: 'نجّم نخلّص اشتراك بيها؟',
          en: 'Can I pay for a subscription with it?',
        },
        a: {
          fr: 'Oui, le solde du compte Apple sert aux abonnements souscrits chez Apple, iCloud et Apple Music compris. Apple ajoute que certains achats peuvent malgré tout exiger qu’une carte bancaire soit enregistrée sur le compte.',
          ar: 'إيه، رصيد حساب Apple يخدم في الاشتراكات المأخوذة عند Apple، بما فيهم iCloud وApple Music. وApple تزيد تقول إلّي بعض المشتريات تنجّم برغم هذا تتطلّب بطاقة بنكية مسجّلة في الحساب.',
          en: 'Yes, the Apple Account balance covers subscriptions taken out with Apple, iCloud and Apple Music included. Apple adds that some purchases may still require a credit card on file.',
        },
      },
      {
        q: {
          fr: 'Le crédit expire-t-il ?',
          ar: 'هل الرصيد يسالي؟',
          en: 'Does the credit expire?',
        },
        a: {
          fr: 'Les pages d’Apple que nous avons lues ne mentionnent aucune date d’expiration. Nous n’en affirmerons donc ni l’existence ni l’absence : ce que nous pouvons dire, c’est qu’Apple n’en annonce pas.',
          ar: 'صفحات Apple اللي قريناهم ما يذكروش حتى تاريخ انتهاء. فما نأكّدوش لا وجودو ولا غيابو: اللي نجّمو نقولوه هو أنّ Apple ما تعلنش واحد.',
          en: 'The Apple pages we read mention no expiry date. So we will claim neither that there is one nor that there is not: what we can say is that Apple does not announce one.',
        },
      },
      {
        q: {
          fr: 'Et si je me trompe de carte ?',
          ar: 'وكان غلطت في البطاقة؟',
          en: 'What if I buy the wrong card?',
        },
        a: {
          fr: 'Apple indique qu’il n’y a ni revente, ni remboursement, ni échange, sauf obligation légale : une carte de la mauvaise boutique est donc difficilement récupérable. C’est pour cela que nous vous demandons la boutique de votre compte avant d’envoyer le code, et non après.',
          ar: 'Apple تقول إلّي ما فمّاش لا إعادة بيع ولا استرجاع ولا تبديل، إلّا كان القانون يفرضو: فبطاقة من المتجر الغالط صعيب باش تتعوّض. وعلى هذا نسألوك على متجر حسابك قبل ما نبعثو الكود، موش من بعد.',
          en: 'Apple states there is no resale, refund or exchange, except as required by law: a card for the wrong storefront is therefore hard to recover. That is why we ask which storefront your account is on before we send the code, not after.',
        },
      },
    ],
  },
  'carte-google-play': {
    heading: {
      fr: 'Carte cadeau Google Play en Tunisie, payée en dinars',
      ar: 'بطاقة هدية Google Play في تونس، مخلّصة بالدينار',
      en: 'Google Play gift card in Tunisia, paid in dinars',
    },
    checkedOn: '2026-12-29',
    sources: ['https://support.google.com/googleplay/answer/3422734'],
    included: {
      fr: 'Google décrit ces cartes comme un moyen prépayé, converti en solde Google Play et utilisable pour des achats dans le Play Store. Le point décisif est écrit noir sur blanc : le pays ou la région indiqué dans votre compte Google Play doit correspondre à celui où la carte est proposée, et une carte ne se charge et ne s’utilise que dans le pays et la devise où elle a été achetée. Google ajoute que si vous changez de pays dans Play, le solde déjà chargé n’est pas transféré. Les cartes ne sont ni remboursables ni transférables sauf obligation légale, et une demande de remboursement se fait auprès du revendeur, à sa discrétion. Elles ne peuvent pas servir de moyen de paiement familial, et leur usage est réservé aux personnes ayant l’âge requis dans leur région.',
      ar: 'Google توصف هاذي البطاقات على أساسها وسيلة مدفوعة مسبقًا، تتحوّل لرصيد Google Play ويتستعمل في مشتريات في Play Store. والنقطة الحاسمة مكتوبة بالواضح: البلاد ولاّ المنطقة المذكورة في حسابك في Google Play لازم تطابق اللي البطاقة معروضة فيها، والبطاقة ما تتشحنش وما تتستعملش كان في البلاد والعملة اللي تشرات فيهم. وGoogle تزيد تقول إلّي كان بدّلت بلاد في Play، الرصيد المشحون ما يتنقلش. والبطاقات لا تتردّ ولا تتنقل إلّا كان القانون يفرضو، وطلب الاسترجاع يتعمل عند الموزّع وبتقديرو. وما تنجّمش تخدم كوسيلة خلاص عائلية، واستعمالها محجوز للّي عندهم السنّ المطلوب في منطقتهم.',
      en: 'Google describes these cards as a prepaid means, converted into Google Play balance and usable for purchases in the Play Store. The decisive point is written plainly: the country or region listed in your Google Play account must match the one where the card is offered, and a card may only be redeemed and used in the country and currency in which it was purchased. Google adds that if you change your Play country, the balance already redeemed is not transferred. Cards are neither refundable nor transferable unless required by law, and a refund request goes to the retailer, at its discretion. They cannot serve as a family payment method, and their use is reserved for people who meet the age requirement in their region.',
    },
    faq: [
      {
        q: {
          fr: 'Quelle carte pour mon compte ?',
          ar: 'أنهي بطاقة لحسابي؟',
          en: 'Which card for my account?',
        },
        a: {
          fr: 'Celle du pays de votre compte Google Play, sans exception : Google écrit que le pays du compte doit correspondre à celui où la carte est proposée. Vérifiez-le dans les réglages de Play et dites-le-nous au moment de la commande. Une carte d’un autre pays ne se chargera pas.',
          ar: 'اللي من بلاد حسابك في Google Play، بلا استثناء: Google تكتب إلّي بلاد الحساب لازم تطابق اللي البطاقة معروضة فيها. تثبّت منها في إعدادات Play وقلّنا وقت الطلب. بطاقة من بلاد أخرى ما تتشحنش.',
          en: 'The one for your Google Play account’s country, without exception: Google writes that the account country must match the one where the card is offered. Check it in Play’s settings and tell us when you order. A card from another country will not redeem.',
        },
      },
      {
        q: {
          fr: 'Si je change le pays de mon compte, mon solde suit-il ?',
          ar: 'كان بدّلت بلاد حسابي، هل رصيدي يتبعني؟',
          en: 'If I change my account country, does my balance follow?',
        },
        a: {
          fr: 'Non. Google précise que le solde Play déjà chargé n’est pas transféré quand vous changez de pays. Dépensez-le avant de changer, ou vous le perdez de vue.',
          ar: 'لا. Google تحدّد إلّي رصيد Play المشحون ما يتنقلش كي تبدّل بلاد. اصرفو قبل ما تبدّل، وإلّا تخسّرو.',
          en: 'No. Google states that Play balance already redeemed is not transferred when you change country. Spend it before you change, or you lose sight of it.',
        },
      },
      {
        q: {
          fr: 'Le solde expire-t-il ?',
          ar: 'هل الرصيد يسالي؟',
          en: 'Does the balance expire?',
        },
        a: {
          fr: 'Google n’annonce pas d’expiration générale, mais sa page liste des exceptions par pays. Le solde promotionnel, lui, peut porter sa propre date d’expiration. Pour une carte ordinaire achetée pour votre pays, Google ne pose pas de date.',
          ar: 'Google ما تعلنش انتهاء عامّ، أما صفحتها تسرد استثناءات حسب البلاد. أما الرصيد الترويجي ينجّم يكون عندو تاريخ انتهاء خاصّ بيه. وبالنسبة لبطاقة عادية مشراة لبلادك، Google ما تحطّش تاريخ.',
          en: 'Google announces no general expiry, but its page lists exceptions by country. Promotional balance, however, can carry its own expiry date. For an ordinary card bought for your country, Google sets no date.',
        },
      },
      {
        q: {
          fr: 'Puis-je m’en servir comme moyen de paiement familial ?',
          ar: 'نجّم نستعملها كوسيلة خلاص عائلية؟',
          en: 'Can I use it as a family payment method?',
        },
        a: {
          fr: 'Non, Google l’exclut explicitement : les cartes cadeaux ne sont pas éligibles comme moyen de paiement familial. Le solde reste attaché au compte qui a chargé le code.',
          ar: 'لا، Google تستثنيها صراحةً: بطاقات الهدية موش مؤهّلة كوسيلة خلاص عائلية. الرصيد يبقى مربوط بالحساب اللي شحن الكود.',
          en: 'No, Google excludes it explicitly: gift cards are not eligible as a family payment method. The balance stays attached to the account that redeemed the code.',
        },
      },
    ],
  },
  'psn': {
    checkedOn: '2026-12-29',
    sources: ['https://www.playstation.com/en-us/support/store/redeem-ps-store-voucher-code/'],
    included: {
      fr: 'Le code à 12 chiffres crédite votre portefeuille PlayStation Store, que vous dépensez ensuite en jeux, extensions, monnaies de jeu, consommables, apparences et passes de saison. Sony est explicite sur la contrainte : le code doit être de la même région que votre compte, et sur les cartes physiques un drapeau imprimé indique le pays. Sony précise aussi qu’il n’est pas possible de transférer des fonds ou du contenu d’un compte à un autre, et qu’un code ne s’utilise qu’une fois. Les recharges sur un compte enfant se font depuis le compte du gestionnaire familial. Certains bons d’abonnement peuvent exiger un moyen de paiement valide sur le compte.',
      ar: 'الكود متاع 12 رقم يشحن محفظتك في PlayStation Store، وبعدها تصرفها في ألعاب وإضافات وعملات داخل اللعبة ومستهلكات ومظاهر وتذاكر موسم. وSony واضحة في الشرط: الكود لازم يكون من نفس منطقة حسابك، وفي البطاقات المادية فمّة علم مطبوع يبيّن البلاد. وSony تحدّد زادة إلّي ما ينجّمش يتنقل لا رصيد ولا محتوى من حساب لحساب، وإلّي الكود ما يتستعملش كان مرّة. وشحن حساب طفل يتعمل من حساب مسؤول العائلة. وبعض بونات الاشتراك تنجّم تتطلّب وسيلة خلاص صالحة في الحساب.',
      en: 'The 12-digit code credits your PlayStation Store wallet, which you then spend on games, add-ons, in-game currencies, consumables, skins and season passes. Sony is explicit about the constraint: the code must be for the same region as your account, and physical cards carry a printed flag showing the country. Sony also states that funds and content cannot be transferred between accounts, and that a code can only be used once. Top-ups on a child account are redeemed from the family manager’s account. Some subscription vouchers may require a valid payment method on the account.',
    },
    faq: [
      {
        q: {
          fr: 'Quelle région dois-je demander ?',
          ar: 'أنهي منطقة لازم نطلب؟',
          en: 'Which region should I ask for?',
        },
        a: {
          fr: 'Celle de votre compte PlayStation, que Sony pose comme condition. Elle se lit dans les informations du compte, et sur une carte physique elle est imprimée sous forme de drapeau. Dites-nous laquelle avant la commande : un code d’une autre région ne se chargera pas.',
          ar: 'متاع حسابك في PlayStation، وSony تحطّها كشرط. تتقرا في معلومات الحساب، وفي البطاقة المادية تكون مطبوعة على شكل علم. قلّنا أنهي وحدة قبل الطلب: كود من منطقة أخرى ما يتشحنش.',
          en: 'Your PlayStation account’s, which Sony sets as a condition. It is shown in the account information, and on a physical card it is printed as a flag. Tell us which before ordering: a code from another region will not redeem.',
        },
      },
      {
        q: {
          fr: 'Comment saisir le code ?',
          ar: 'كيفاش نكتب الكود؟',
          en: 'How do I enter the code?',
        },
        a: {
          fr: 'En ligne depuis votre profil, puis « Utiliser un code ». Sur PS5, par le menu « … » puis « Utiliser un code ». Sur PS4, par « Utiliser des codes » dans le menu latéral. Depuis l’application, par le menu puis « Utiliser un code ». Il est aussi possible de le saisir au moment du paiement.',
          ar: 'أونلاين من بروفايلك، ثمّ «استعمال كود». على PS5، من قائمة «…» ثمّ «استعمال كود». على PS4، من «استعمال الأكواد» في القائمة الجانبية. ومن التطبيق، من القائمة ثمّ «استعمال كود». وينجّم زادة يتكتب وقت الخلاص.',
          en: 'Online from your profile, then "Redeem Code". On PS5, via the "…" menu then "Redeem Code". On PS4, via "Redeem Codes" in the side menu. From the app, via the menu then "Redeem Code". It can also be entered at checkout.',
        },
      },
      {
        q: {
          fr: 'Puis-je transférer le solde vers un autre compte ?',
          ar: 'نجّم ننقّل الرصيد لحساب آخر؟',
          en: 'Can I move the balance to another account?',
        },
        a: {
          fr: 'Non. Sony écrit qu’il n’est pas possible de transférer des fonds ou du contenu entre comptes. Le solde reste sur le compte qui a chargé le code, et un code ne se charge qu’une seule fois.',
          ar: 'لا. Sony تكتب إلّي ما ينجّمش يتنقل لا رصيد ولا محتوى بين الحسابات. الرصيد يبقى في الحساب اللي شحن الكود، والكود ما يتشحنش كان مرّة.',
          en: 'No. Sony writes that funds and content cannot be transferred between accounts. The balance stays on the account that redeemed the code, and a code redeems only once.',
        },
      },
      {
        q: {
          fr: 'Et pour le compte de mon enfant ?',
          ar: 'وبالنسبة لحساب ولدي؟',
          en: 'What about my child’s account?',
        },
        a: {
          fr: 'Sony indique que les recharges de portefeuille sur un compte enfant doivent être effectuées depuis le compte du gestionnaire familial. Chargez donc le code sur votre compte et gérez la dépense de là.',
          ar: 'Sony تقول إلّي شحن المحفظة في حساب طفل لازم يتعمل من حساب مسؤول العائلة. فاشحن الكود في حسابك وسيّر المصروف من غادي.',
          en: 'Sony states that wallet top-ups on a child account must be redeemed from the family manager’s account. So redeem the code on your account and manage the spending from there.',
        },
      },
    ],
  },
  'steam-wallet': {
    checkedOn: '2026-12-29',
    sources: ['https://store.steampowered.com/digitalgiftcards/'],
    included: {
      fr: 'Valve décrit ses cartes Steam comme des bons à charger sur un compte Steam pour l’achat de jeux, de logiciels, de matériel et de tout autre article achetable sur Steam. Le crédit arrive sur le portefeuille du compte, et de là vous choisissez : un jeu plein tarif, plusieurs petits titres pendant les soldes, du contenu additionnel. Le chargement se fait depuis la page « Utiliser une carte cadeau » du compte. La page que nous avons lue ne mentionne ni date d’expiration, ni règle de région, ni condition de remboursement : nous ne promettons donc rien là-dessus.',
      ar: 'Valve توصف بطاقات Steam متاعها على أساسها بونات تتشحن في حساب Steam لشراء الألعاب والبرامج والعتاد وأيّ حاجة أخرى تتشرى في Steam. الرصيد يوصل لمحفظة الحساب، ومن غادي إنت تختار: لعبة بثمنها الكامل، ولاّ عديد العناوين الصغار في التخفيضات، ولاّ محتوى إضافي. والشحن يتعمل من صفحة «استعمال بطاقة هدية» في الحساب. والصفحة اللي قريناها ما تذكرش لا تاريخ انتهاء ولا قاعدة منطقة ولا شرط استرجاع: فما نوعدو بحتّى شيء في هذا.',
      en: 'Valve describes its Steam cards as vouchers to redeem on a Steam account for the purchase of games, software, hardware and any other item you can buy on Steam. The credit lands in the account wallet, and from there you choose: one full-price game, several small titles during a sale, extra content. Redemption is done from the account’s "Redeem a gift card" page. The page we read mentions no expiry date, no region rule and no refund condition: so we promise nothing on those.',
    },
    faq: [
      {
        q: {
          fr: 'Le code marche-t-il sur mon compte Steam ?',
          ar: 'هل الكود يخدم على حسابي في Steam؟',
          en: 'Will the code work on my Steam account?',
        },
        a: {
          fr: 'La page de Valve que nous avons lue ne pose aucune règle de région pour les cartes Steam, contrairement à Google Play ou PlayStation qui l’écrivent noir sur blanc. Nous ne l’affirmerons donc ni dans un sens ni dans l’autre : dites-nous le pays de votre compte au moment de la commande et nous vous confirmerons avant de prendre le paiement.',
          ar: 'صفحة Valve اللي قريناها ما تحطّ حتى قاعدة منطقة لبطاقات Steam، على خلاف Google Play ولاّ PlayStation اللي يكتبوها بالواضح. فما نأكّدوهاش لا في اتّجاه ولا في الآخر: قلّنا بلاد حسابك وقت الطلب ونأكّدولك قبل ما ناخذو الخلاص.',
          en: 'The Valve page we read sets no region rule for Steam cards, unlike Google Play or PlayStation which write theirs plainly. So we will not claim it either way: tell us your account’s country when you order and we will confirm before taking payment.',
        },
      },
      {
        q: {
          fr: 'Puis-je acheter du matériel avec ?',
          ar: 'نجّم نشري عتاد بيه؟',
          en: 'Can I buy hardware with it?',
        },
        a: {
          fr: 'Valve l’écrit : les cartes servent à l’achat de jeux, de logiciels, de matériel et de tout autre article achetable sur Steam. C’est l’un des crédits les plus larges du lot.',
          ar: 'Valve تكتبها: البطاقات تخدم في شراء الألعاب والبرامج والعتاد وأيّ حاجة أخرى تتشرى في Steam. وهذا من أوسع الأرصدة في القائمة.',
          en: 'Valve writes it: the cards are for the purchase of games, software, hardware and any other item you can buy on Steam. It is one of the broadest credits of the lot.',
        },
      },
      {
        q: {
          fr: 'Dois-je tout dépenser d’un coup ?',
          ar: 'لازم نصرف الكلّ مرّة؟',
          en: 'Do I have to spend it all at once?',
        },
        a: {
          fr: 'Non, le crédit reste sur le portefeuille du compte et se dépense au fil de l’eau. Beaucoup chargent avant les soldes saisonnières de Steam pour acheter plusieurs titres d’un même solde.',
          ar: 'لا، الرصيد يبقى في محفظة الحساب ويتصرف شويّة بشويّة. وبرشة يشحنو قبل تخفيضات Steam الموسمية باش يشريو عديد العناوين من نفس الرصيد.',
          en: 'No, the credit stays in the account wallet and is spent over time. Many top up before Steam’s seasonal sales to buy several titles from one balance.',
        },
      },
      {
        q: {
          fr: 'Comment charger le code ?',
          ar: 'كيفاش نشحن الكود؟',
          en: 'How do I redeem the code?',
        },
        a: {
          fr: 'Depuis votre compte Steam, par la page « Utiliser une carte cadeau ». Valve précise qu’un code peut être chargé à tout moment, vous n’êtes donc pas pressé.',
          ar: 'من حسابك في Steam، من صفحة «استعمال بطاقة هدية». وValve تحدّد إلّي الكود ينجّم يتشحن في أيّ وقت، فراك موش مستعجل.',
          en: 'From your Steam account, via the "Redeem a gift card" page. Valve states a code can be redeemed at any time, so there is no rush.',
        },
      },
    ],
  },
  'xbox': {
    /* Pas de paragraphe « ce qui est inclus » : xbox.com/gift-card répond 404 et la page de support de Xbox ne sert qu’un gabarit vide, de même que la boutique Microsoft (503). Aucune caractéristique n’a pu être vérifiée. */
    checkedOn: '2026-12-29',
    faq: [
      {
        q: {
          fr: 'Que contient exactement la carte ?',
          ar: 'شنوّة فيها البطاقة بالضبط؟',
          en: 'What exactly does the card contain?',
        },
        a: {
          fr: 'Nous ne l’écrirons pas ici tant que nous ne l’aurons pas lu chez Microsoft. La page xbox.com dédiée aux cartes cadeaux répond 404, la page d’aide de Xbox ne renvoie qu’un gabarit vide et la boutique Microsoft était indisponible. Plutôt que de recopier ce que nous croyons savoir, nous vous le confirmons sur WhatsApp avant que vous ne payiez.',
          ar: 'ما نكتبوهاش هنا قبل ما نقراوها عند Microsoft. صفحة xbox.com المخصّصة لبطاقات الهدية تجاوب 404، وصفحة المساعدة متاع Xbox ما ترجّعش كان قالب فارغ، ومتجر Microsoft كان غير متوفّر. وعوض ما ننسخو اللي نظنّوه، نأكّدوهولك على WhatsApp قبل ما تخلّص.',
          en: 'We will not write it here until we have read it at Microsoft. The xbox.com gift card page answers 404, Xbox’s help page returns only an empty shell and the Microsoft store was unavailable. Rather than copy what we think we know, we confirm it to you on WhatsApp before you pay.',
        },
      },
      {
        q: {
          fr: 'La carte dépend-elle du pays du compte ?',
          ar: 'هل البطاقة تتوقّف على بلاد الحساب؟',
          en: 'Does the card depend on the account’s country?',
        },
        a: {
          fr: 'C’est la règle chez Google Play et PlayStation, qui l’écrivent explicitement. Pour Xbox, nous n’avons pas pu lire la page de Microsoft qui le dirait. Nous vous demandons donc le pays de votre compte Microsoft au moment de la commande, et nous vérifions avant d’envoyer un code.',
          ar: 'هاذي القاعدة عند Google Play وPlayStation، اللي يكتبوها صراحةً. أمّا بالنسبة لـ Xbox، ما نجّمناش نقراو صفحة Microsoft اللي تقولها. فنسألوك على بلاد حسابك في Microsoft وقت الطلب، ونتثبّتو قبل ما نبعثو كود.',
          en: 'That is the rule at Google Play and PlayStation, which write it explicitly. For Xbox, we could not read the Microsoft page that would say so. So we ask for your Microsoft account’s country when you order, and we check before sending a code.',
        },
      },
      {
        q: {
          fr: 'Pourquoi passer par vous plutôt que payer directement ?',
          ar: 'علاش نعدّي عندكم عوض ما نخلّص مباشرةً؟',
          en: 'Why go through you rather than pay directly?',
        },
        a: {
          fr: 'Parce que Microsoft prélève en devise et qu’une carte bancaire tunisienne ordinaire est à usage national : le paiement international y est désactivé par défaut, logo Visa ou Mastercard compris. Vous payez en dinars, nous vous envoyons le code.',
          ar: 'خاطر Microsoft تخصم بالعملة الأجنبية والبطاقة البنكية التونسية العادية للاستعمال الوطني: الخلاص الدولي فيها مطفي افتراضيًا، حتى بشعار Visa ولاّ Mastercard. إنت تخلّص بالدينار، وإحنا نبعثولك الكود.',
          en: 'Because Microsoft charges in foreign currency and an ordinary Tunisian bank card is for domestic use: international payment on it is off by default, Visa or Mastercard logo included. You pay in dinars, we send you the code.',
        },
      },
      {
        q: {
          fr: 'Vous demandez mon mot de passe Microsoft ?',
          ar: 'تطلبو كلمة السرّ متاع Microsoft؟',
          en: 'Do you ask for my Microsoft password?',
        },
        a: {
          fr: 'Jamais. Vous recevez un code, vous le chargez vous-même sur votre compte. Ce site n’a aucun champ de mot de passe et nous ne vous en demanderons pas davantage sur WhatsApp.',
          ar: 'أبدًا. إنت تاخذ كود وتشحنو بروحك على حسابك. هذا الموقع ما فيهش حتى خانة كلمة سرّ وما نطلبوهاش منّك حتى على WhatsApp.',
          en: 'Never. You receive a code and redeem it yourself on your account. This site has no password field and we will not ask for one on WhatsApp either.',
        },
      },
    ],
  },
  'apple-developer-program': {
    checkedOn: '2026-12-29',
    sources: ['https://developer.apple.com/programs/'],
    included: {
      fr: 'L’adhésion annuelle ouvre ce que le compte gratuit ne donne pas : la distribution de vos applications et de vos biens et services numériques sur les plateformes Apple, la gestion des builds de test avec TestFlight — où Apple annonce jusqu’à 10 000 testeurs externes —, le suivi de vos analyses et rapports de ventes, la configuration des outils marketing de l’App Store, et l’accès au support technique au niveau du code auprès des ingénieurs d’Apple. Apple indique que l’App Store permet aux utilisateurs de 175 régions de découvrir et télécharger vos applications. L’inscription se fait en tant qu’individu ou au nom d’une organisation.',
      ar: 'العضوية السنوية تفتح اللي ما يعطيهش الحساب المجاني: توزيع تطبيقاتك وسلعك وخدماتك الرقمية على منصّات Apple، وتسيير بنايات التجربة بـ TestFlight — وين Apple تعلن حتى 10 آلاف مجرّب خارجي —، ومتابعة تحليلاتك وتقارير مبيعاتك، وضبط أدوات التسويق متاع App Store، والوصول للدعم التقني على مستوى الكود عند مهندسي Apple. وApple تقول إلّي App Store يخلّي المستعملين في 175 منطقة يكتشفو تطبيقاتك وينزّلوها. والتسجيل يتعمل كفرد ولاّ باسم مؤسّسة.',
      en: 'The annual membership opens what the free account does not give: distributing your apps and your digital goods and services on Apple platforms, managing test builds with TestFlight — where Apple announces up to 10,000 external testers —, tracking your analytics and sales reports, configuring App Store marketing features, and code-level technical support from Apple experts. Apple states that the App Store lets users in 175 regions discover and download your apps. You enrol as an individual or on behalf of an organisation.',
    },
    faq: [
      {
        q: {
          fr: 'Le compte développeur gratuit ne suffit-il pas ?',
          ar: 'حساب المطوّر المجاني ما يكفيش؟',
          en: 'Is the free developer account not enough?',
        },
        a: {
          fr: 'Il suffit pour apprendre et tester sur votre propre appareil, pas pour publier. Apple limite l’équipe personnelle gratuite à 10 identifiants d’app qui expirent au bout de sept jours, à 3 appareils enregistrés eux aussi pour sept jours, et à 3 applications installées par appareil. Pour mettre une application sur l’App Store, l’adhésion est obligatoire.',
          ar: 'يكفي باش تتعلّم وتجرّب على جهازك إنت، موش باش تنشر. Apple تحدّد الفريق الشخصي المجاني بـ10 معرّفات تطبيق تساليلهم المدّة بعد سبعة أيّام، و3 أجهزة مسجّلة هوما زادة لسبعة أيّام، و3 تطبيقات منصّبة في كلّ جهاز. وباش تحطّ تطبيق في App Store، العضوية إجبارية.',
          en: 'It is enough to learn and test on your own device, not to publish. Apple limits the free personal team to 10 App IDs that expire after seven days, 3 registered devices also good for seven days, and 3 apps installed per device. To put an app on the App Store, membership is required.',
        },
      },
      {
        q: {
          fr: 'Combien de testeurs avec TestFlight ?',
          ar: 'قدّاش من مجرّب مع TestFlight؟',
          en: 'How many testers with TestFlight?',
        },
        a: {
          fr: 'Apple annonce jusqu’à 10 000 testeurs externes invités sur un build de test. C’est de loin ce qui change le plus par rapport au compte gratuit, où le test se fait appareil par appareil et expire au bout d’une semaine.',
          ar: 'Apple تعلن حتى 10 آلاف مجرّب خارجي مدعوّين على بناية تجربة. وهذا بالفرق الكبير أكثر حاجة تتبدّل مقارنةً بالحساب المجاني، وين التجربة تتعمل جهاز بجهاز وتسالي بعد جمعة.',
          en: 'Apple announces up to 10,000 external testers invited to a test build. That is by far the biggest change from the free account, where testing happens device by device and expires after a week.',
        },
      },
      {
        q: {
          fr: 'Est-ce un abonnement ou un paiement unique ?',
          ar: 'هذا اشتراك ولاّ خلاص مرّة وحدة؟',
          en: 'Is it a subscription or a one-off payment?',
        },
        a: {
          fr: 'Apple présente l’adhésion comme annuelle. Elle est donc à reconduire chaque année tant que vos applications doivent rester sur l’App Store. Nous vous prévenons avant l’échéance si vous nous le demandez.',
          ar: 'Apple تقدّم العضوية على أساسها سنوية. فلازم تتجدّد كلّ عام باش تبقى تطبيقاتك في App Store. ونحذّروك قبل الأجل كان طلبت منّا.',
          en: 'Apple presents the membership as annual. So it must be renewed each year for as long as your apps need to stay on the App Store. We will warn you before it runs out if you ask us to.',
        },
      },
      {
        q: {
          fr: 'L’adhésion est-elle posée sur mon compte Apple ?',
          ar: 'هل العضوية تتحطّ على حسابي في Apple؟',
          en: 'Is the membership set up on my Apple account?',
        },
        a: {
          fr: 'Oui, sur le vôtre, celui qui portera vos applications, vos certificats et vos rapports de ventes. Nous ne demandons jamais votre mot de passe : ce site n’a aucun champ de mot de passe.',
          ar: 'إيه، على حسابك إنت، اللي باش يحمل تطبيقاتك وشهاداتك وتقارير مبيعاتك. وما نطلبوش كلمة سرّك أبدًا: هذا الموقع ما فيهش حتى خانة كلمة سرّ.',
          en: 'Yes, on yours, the one that will carry your apps, your certificates and your sales reports. We never ask for your password: this site has no password field.',
        },
      },
    ],
  },
  'compte-developpeur-google-play': {
    heading: {
      fr: 'Frais développeur Google Play en Tunisie, payés en dinars',
      ar: 'معلوم مطوّر Google Play في تونس، مخلّص بالدينار',
      en: 'Google Play developer fee in Tunisia, paid in dinars',
    },
    checkedOn: '2026-12-29',
    sources: ['https://support.google.com/googleplay/android-developer/answer/6112435'],
    included: {
      fr: 'Google présente ces frais comme uniques, pas comme un abonnement : une seule inscription ouvre le compte Play Console. Sa page pose trois conditions nettes. Il faut avoir au moins 18 ans. Google n’accepte pas les cartes prépayées, et précise que l’acceptation des cartes varie selon le lieu — ce qui est exactement le mur sur lequel butent les développeurs tunisiens. Et si les informations d’identité fournies se révèlent non valides, Google ne rembourse pas les frais d’inscription. Pour les comptes personnels, Google ajoute qu’il faut remplir les exigences de test des applications et vérifier l’accès à un appareil Android depuis l’application mobile Play Console avant de pouvoir publier.',
      ar: 'Google تقدّم هاذي المعاليم على أساسها مرّة وحدة، موش اشتراك: تسجيل واحد يحلّ حساب Play Console. وصفحتها تحطّ ثلاثة شروط واضحين. لازمك على الأقلّ 18 عام. وGoogle ما تقبلش البطاقات المدفوعة مسبقًا، وتحدّد إلّي قبول البطاقات يتغيّر حسب البلاصة — وهذا بالضبط الحيط اللي يضربو فيه المطوّرين التوانسة. وكان معلومات الهوية المعطاة تبان غير صالحة، Google ما تردّش معاليم التسجيل. وبالنسبة للحسابات الشخصية، Google تزيد تقول إلّي لازم تكمّل متطلّبات تجربة التطبيقات وتتثبّت من الوصول لجهاز Android من تطبيق Play Console للتليفون قبل ما تنجّم تنشر.',
      en: 'Google presents this fee as one-time, not as a subscription: a single registration opens the Play Console account. Its page sets three clear conditions. You must be at least 18. Google does not accept prepaid cards, and states that card acceptance varies by location — which is exactly the wall Tunisian developers hit. And if the identity information provided turns out to be invalid, Google does not refund the registration fee. For personal accounts, Google adds that you must complete the app testing requirements and verify access to an Android device from the Play Console mobile app before you can publish.',
    },
    faq: [
      {
        q: {
          fr: 'Faut-il payer chaque année ?',
          ar: 'لازم تخلّص كلّ عام؟',
          en: 'Do you have to pay every year?',
        },
        a: {
          fr: 'Non. Google écrit que c’est des frais d’inscription uniques. Contrairement à l’adhésion Apple, qui est annuelle, une seule inscription suffit pour garder le compte Play Console.',
          ar: 'لا. Google تكتب إلّي هاذي معاليم تسجيل مرّة وحدة. وعلى خلاف عضوية Apple، اللي هي سنوية، تسجيل واحد يكفي باش تحافظ على حساب Play Console.',
          en: 'No. Google writes that it is a one-time registration fee. Unlike Apple’s membership, which is annual, a single registration is enough to keep the Play Console account.',
        },
      },
      {
        q: {
          fr: 'Pourquoi ma carte est-elle refusée ?',
          ar: 'علاش بطاقتي مرفوضة؟',
          en: 'Why is my card declined?',
        },
        a: {
          fr: 'Google énumère les cartes qu’il accepte et exclut explicitement les cartes prépayées, en ajoutant que l’acceptation varie selon le lieu. Une carte tunisienne ordinaire est par ailleurs à usage national, le paiement international y étant désactivé par défaut. C’est ce point précis que nous réglons.',
          ar: 'Google تسرد البطاقات اللي تقبلها وتستثني صراحةً البطاقات المدفوعة مسبقًا، وتزيد تقول إلّي القبول يتغيّر حسب البلاصة. والبطاقة التونسية العادية زادة للاستعمال الوطني، والخلاص الدولي فيها مطفي افتراضيًا. وهاذي بالضبط النقطة اللي نحلّوها.',
          en: 'Google lists the cards it accepts and explicitly excludes prepaid cards, adding that acceptance varies by location. An ordinary Tunisian card is also for domestic use, with international payment off by default. That precise point is what we solve.',
        },
      },
      {
        q: {
          fr: 'Et si mes informations d’identité sont rejetées ?',
          ar: 'وكان معلومات هويتي مرفوضة؟',
          en: 'What if my identity information is rejected?',
        },
        a: {
          fr: 'Google est net là-dessus : si ces informations ne sont pas valides, les frais d’inscription ne sont pas remboursés. Préparez donc des informations exactes et cohérentes avec vos documents avant de commander. Nous payons les frais, nous ne pouvons pas valider votre identité à votre place.',
          ar: 'Google واضحة في هذا: كان هاذي المعلومات موش صالحة، معاليم التسجيل ما تتردّش. فحضّر معلومات صحيحة ومتناسقة مع وثائقك قبل ما تطلب. إحنا نخلّصو المعاليم، أما ما نجّموش نصادقو على هويتك بدالك.',
          en: 'Google is blunt about it: if that information is invalid, the registration fee is not refunded. So prepare accurate information consistent with your documents before ordering. We pay the fee; we cannot validate your identity for you.',
        },
      },
      {
        q: {
          fr: 'Puis-je publier tout de suite après l’inscription ?',
          ar: 'نجّم ننشر طول بعد التسجيل؟',
          en: 'Can I publish right after registering?',
        },
        a: {
          fr: 'Pas pour un compte personnel. Google impose d’abord de remplir les exigences de test des applications et de vérifier l’accès à un appareil Android depuis l’application mobile Play Console. Le compte est ouvert, la publication vient après ces étapes, qui sont les vôtres.',
          ar: 'موش بالنسبة لحساب شخصي. Google تفرض الأوّل تكمّل متطلّبات تجربة التطبيقات وتتثبّت من الوصول لجهاز Android من تطبيق Play Console للتليفون. الحساب يتحلّ، والنشر يجي بعد هاذي الخطوات، وهي متاعك إنت.',
          en: 'Not for a personal account. Google first requires you to complete the app testing requirements and verify access to an Android device from the Play Console mobile app. The account is open; publishing comes after those steps, which are yours to take.',
        },
      },
    ],
  },
  'github-copilot': {
    checkedOn: '2026-12-29',
    sources: ['https://github.com/features/copilot/plans'],
    included: {
      fr: 'GitHub annonce pour le plan Pro la complétion de code et les suggestions de modification suivante en illimité, l’accès à Copilot dans le cloud et à la revue de code, le choix du modèle, et un montant de crédits mensuels inclus. La distinction qui compte au quotidien est celle-ci : GitHub précise que la complétion et les suggestions de modification suivante ne consomment pas de crédits — autrement dit l’usage le plus courant ne grignote pas votre quota. Les crédits servent au reste, GitHub indiquant qu’un crédit vaut un centime de dollar. Les plans supérieurs se distinguent par un volume d’usage inclus plus élevé et l’accès aux modèles premium.',
      ar: 'GitHub تعلن في خطّة Pro إكمال الكود واقتراحات التعديل التالي بلا حدود، والوصول لـ Copilot في السحابة ولمراجعة الكود، واختيار النموذج، ومبلغ أرصدة شهرية مشمول. والفرق اللي يهمّ في اليومي هو هذا: GitHub تحدّد إلّي الإكمال واقتراحات التعديل التالي ما يستهلكوش أرصدة — يعني الاستعمال الأكثر شيوعًا ما يناقصش في حصّتك. والأرصدة تخدم في الباقي، وGitHub تقول إلّي الرصيد يساوي سنتيم دولار. والخطط الأعلى تتميّز بحجم استعمال مشمول أكبر وبالوصول للنماذج المدفوعة.',
      en: 'GitHub announces for the Pro plan unlimited code completion and next edit suggestions, access to Copilot in the cloud and to code review, model selection, and an amount of monthly credits included. The distinction that matters day to day is this: GitHub states that completion and next edit suggestions do not consume credits — in other words the most common use does not eat into your quota. Credits cover the rest, GitHub stating that one credit is worth one US cent. The higher plans differ by a larger included usage volume and access to premium models.',
    },
    faq: [
      {
        q: {
          fr: 'La complétion consomme-t-elle mes crédits ?',
          ar: 'هل الإكمال يستهلك أرصدتي؟',
          en: 'Does completion use up my credits?',
        },
        a: {
          fr: 'Non, et c’est le point le plus utile à connaître. GitHub écrit que la complétion de code et les suggestions de modification suivante ne consomment pas de crédits. Vous pouvez donc coder toute la journée sans surveiller un compteur ; les crédits servent aux autres usages.',
          ar: 'لا، وهاذي أنفع نقطة تعرفها. GitHub تكتب إلّي إكمال الكود واقتراحات التعديل التالي ما يستهلكوش أرصدة. فتنجّم تكتب كود طول النهار بلا ما تراقب عدّاد؛ والأرصدة تخدم في الاستعمالات الأخرى.',
          en: 'No, and it is the most useful thing to know. GitHub writes that code completion and next edit suggestions do not consume credits. So you can code all day without watching a meter; credits are for the other uses.',
        },
      },
      {
        q: {
          fr: 'Que vaut un crédit ?',
          ar: 'قدّاش يساوي الرصيد؟',
          en: 'What is a credit worth?',
        },
        a: {
          fr: 'GitHub l’écrit : un crédit d’IA vaut un centime de dollar. Le plan Pro inclut un montant mensuel de crédits, et il est possible d’en acheter davantage.',
          ar: 'GitHub تكتبها: رصيد ذكاء اصطناعي يساوي سنتيم دولار. وخطّة Pro فيها مبلغ أرصدة شهري، وينجّم الواحد يشري زيادة.',
          en: 'GitHub writes it: one AI credit is worth one US cent. The Pro plan includes a monthly amount of credits, and more can be bought.',
        },
      },
      {
        q: {
          fr: 'Copilot fonctionne-t-il si j’écris mes instructions en français ou en arabe ?',
          ar: 'هل Copilot يخدم كان كتبت التعليمات بالفرنسي ولاّ بالعربي؟',
          en: 'Does Copilot work if I write my prompts in French or Arabic?',
        },
        a: {
          fr: 'GitHub prévient que la qualité baisse quand les instructions ne sont pas en anglais ou sont grammaticalement incorrectes, et que les locuteurs non anglophones peuvent connaître une qualité de service moindre. C’est GitHub qui l’écrit, pas nous.',
          ar: 'GitHub تحذّر إلّي الجودة تنقص كي التعليمات ما تكونش بالإنڤليزي ولاّ تكون غالطة نحويًا، وإلّي غير الناطقين بالإنڤليزي ينجّمو يلقاو جودة خدمة أقلّ. وGitHub هي اللي تكتبها، موش إحنا.',
          en: 'GitHub warns that quality drops when prompts are not in English or are grammatically incorrect, and that non-English speakers may experience a lower quality of service. GitHub writes that, not us.',
        },
      },
      {
        q: {
          fr: 'Pro, Pro+ ou Max ?',
          ar: 'Pro ولاّ Pro+ ولاّ Max؟',
          en: 'Pro, Pro+ or Max?',
        },
        a: {
          fr: 'Pro couvre l’usage quotidien. Au-dessus, GitHub vend surtout du volume : Pro+ annonce plus de quatre fois l’usage inclus de Pro, Max environ 2,9 fois celui de Pro+, et Pro+ ouvre en plus les modèles premium. Dites-nous votre rythme et nous vous orienterons.',
          ar: 'Pro يغطّي الاستعمال اليومي. وفوقو، GitHub تبيع بالأساس حجم: Pro+ تعلن أكثر من أربع مرّات الاستعمال المشمول متاع Pro، وMax تقريبًا 2.9 مرّة متاع Pro+، وPro+ تفتح زيادة النماذج المدفوعة. قلّنا نسقك ونوجّهوك.',
          en: 'Pro covers day-to-day use. Above it, GitHub mostly sells volume: Pro+ announces over four times Pro’s included usage, Max about 2.9 times Pro+’s, and Pro+ additionally opens the premium models. Tell us your pace and we will point you.',
        },
      },
    ],
  },
  'coursera-plus': {
    checkedOn: '2026-12-29',
    sources: ['https://www.coursera.org/courseraplus'],
    included: {
      fr: 'Coursera annonce un accès illimité à plus de 10 000 cours, projets, spécialisations et programmes de certificats professionnels, avec des travaux pratiques et des projets conçus par des professionnels du secteur, et un nombre de certificats sans limite. Deux exclusions sont écrites noir sur blanc et méritent d’être connues avant d’acheter : Coursera Plus ne comprend ni les diplômes ni les programmes MasterTrack, et certains cours, spécialisations et certificats professionnels en sont également exclus. Le badge Coursera Plus sur la page d’un cours indique s’il est couvert. Coursera annonce par ailleurs une garantie de remboursement de 14 jours sur la formule annuelle, en précisant qu’un certificat obtenu dans cette fenêtre est révoqué en cas de remboursement.',
      ar: 'Coursera تعلن وصول بلا حدود لأكثر من 10 آلاف دورة ومشروع وتخصّص وبرنامج شهادة مهنية، مع أشغال تطبيقية ومشاريع صمّموها مهنيّين في القطاع، وعدد شهادات بلا حدّ. وفمّة استثناءين مكتوبين بالواضح ويستاهلو تتعرفهم قبل ما تشري: Coursera Plus ما فيهش لا الشهادات الجامعية ولا برامج MasterTrack، وبعض الدورات والتخصّصات والشهادات المهنية مستثنيين زادة. وشارة Coursera Plus في صفحة الدورة تبيّن كان مغطّاة. وCoursera تعلن زادة ضمان استرجاع 14 يوم في الصيغة السنوية، وتحدّد إلّي الشهادة المتحصّل عليها في هاذي النافذة تتلغى كان صار استرجاع.',
      en: 'Coursera announces unlimited access to more than 10,000 courses, projects, specialisations and professional certificate programmes, with hands-on labs and projects built by industry professionals, and an unlimited number of certificates. Two exclusions are written plainly and are worth knowing before you buy: Coursera Plus includes neither degrees nor MasterTrack Certificate programmes, and certain courses, specialisations and professional certificates are excluded too. The Coursera Plus badge on a course page shows whether it is covered. Coursera also announces a 14-day money-back guarantee on the annual plan, stating that a certificate earned within that window is revoked if a refund is issued.',
    },
    faq: [
      {
        q: {
          fr: 'Tous les cours sont-ils compris ?',
          ar: 'هل كلّ الدورات مشمولين؟',
          en: 'Is every course included?',
        },
        a: {
          fr: 'Non, et Coursera l’écrit : certains cours, spécialisations et certificats professionnels sont exclus, et les diplômes comme les programmes MasterTrack n’en font pas partie. Vérifiez le badge Coursera Plus sur la page du cours qui vous intéresse. Si vous visez un programme précis, donnez-nous son nom avant de payer et nous regarderons ensemble.',
          ar: 'لا، وCoursera تكتبها: بعض الدورات والتخصّصات والشهادات المهنية مستثنيين، والشهادات الجامعية وبرامج MasterTrack ما همّاش جزء منو. تثبّت من شارة Coursera Plus في صفحة الدورة اللي تهمّك. وكان تستهدف برنامج معيّن، اعطينا اسمو قبل ما تخلّص ونشوفو مع بعضنا.',
          en: 'No, and Coursera writes it: certain courses, specialisations and professional certificates are excluded, and degrees and MasterTrack programmes are not part of it. Check the Coursera Plus badge on the page of the course you want. If you are after a specific programme, give us its name before paying and we will look together.',
        },
      },
      {
        q: {
          fr: 'Combien de certificats puis-je obtenir ?',
          ar: 'قدّاش من شهادة نجّم ناخذ؟',
          en: 'How many certificates can I earn?',
        },
        a: {
          fr: 'Coursera annonce un nombre illimité de certificats sur les contenus couverts. C’est l’intérêt principal de la formule par rapport à l’achat d’un cours à l’unité.',
          ar: 'Coursera تعلن عدد شهادات بلا حدود في المحتويات المغطّاة. وهذا هو الفائدة الرئيسية متاع الصيغة مقارنةً بشراء دورة بالوحدة.',
          en: 'Coursera announces an unlimited number of certificates on the covered content. That is the plan’s main point compared with buying a single course.',
        },
      },
      {
        q: {
          fr: 'Mes certificats restent-ils si j’arrête ?',
          ar: 'هل شهاداتي تبقى كان وقّفت؟',
          en: 'Do my certificates stay if I stop?',
        },
        a: {
          fr: 'La seule règle que Coursera écrit sur ce point concerne le remboursement : un certificat obtenu pendant la fenêtre de 14 jours est révoqué si vous demandez un remboursement. Pour un abonnement mené à son terme, la page ne pose pas de condition. Nous n’en inventerons pas.',
          ar: 'القاعدة الوحيدة اللي تكتبها Coursera في هاذي النقطة تخصّ الاسترجاع: الشهادة المتحصّل عليها في نافذة الـ14 يوم تتلغى كان طلبت استرجاع. وبالنسبة لاشتراك مكمّل لآخرو، الصفحة ما تحطّش شرط. وما نخترعوش واحد.',
          en: 'The only rule Coursera writes on this concerns refunds: a certificate earned during the 14-day window is revoked if you request a refund. For a subscription carried to term, the page sets no condition. We will not invent one.',
        },
      },
      {
        q: {
          fr: 'L’offre est-elle disponible depuis la Tunisie ?',
          ar: 'هل العرض متوفّر من تونس؟',
          en: 'Is the offer available from Tunisia?',
        },
        a: {
          fr: 'La seule exclusion de pays que Coursera écrit sur sa page vise les résidents de l’Inde. Coursera ajoute qu’en dehors des États-Unis, la devise et les tarifs locaux s’appliquent — ce qui, pour vous, n’a pas d’incidence : vous payez en dinars et nous posons l’abonnement sur votre compte.',
          ar: 'الاستثناء الوحيد متاع بلاد اللي تكتبو Coursera في صفحتها يخصّ المقيمين في الهند. وCoursera تزيد تقول إلّي برّا أمريكا، العملة والأسعار المحلّية تتطبّق — وهذا، بالنسبة ليك، ما عندو حتى أثر: إنت تخلّص بالدينار وإحنا نحطّو الاشتراك على حسابك.',
          en: 'The only country exclusion Coursera writes on its page covers residents of India. Coursera adds that outside the United States, local currency and pricing apply — which, for you, makes no difference: you pay in dinars and we put the subscription on your account.',
        },
      },
    ],
  },
  'datacamp-premium': {
    checkedOn: '2026-12-29',
    sources: ['https://www.datacamp.com/pricing'],
    included: {
      fr: 'DataCamp annonce pour Premium l’accès à plus de 810 cours, les parcours carrière et compétences, les certificats et les certifications, les programmes orientés employabilité, et ses programmes d’IA, Python, SQL, Power BI et R. S’y ajoutent les projets de code pas à pas, les exercices de pratique courts, les sessions de code en direct, les concours, les évaluations de compétences, un profil professionnel et un portfolio à partager, l’apprentissage sur mobile, l’ensemble des aide-mémoire et tutoriels, et un support client prioritaire. Ce que Premium ne comprend pas est tout aussi clair : les parcours personnalisés, le tableau de bord d’administration, la gestion de licences, les rapports de performance d’équipe, l’authentification unique et les intégrations LMS restent réservés aux formules d’équipe et d’entreprise.',
      ar: 'DataCamp تعلن في Premium الوصول لأكثر من 810 دورة، والمسارات المهنية ومسارات المهارات، والشهادات، والبرامج الموجّهة للتوظيف، وبرامجها في الذكاء الاصطناعي وPython وSQL وPower BI وR. ويتزادو مشاريع الكود خطوة بخطوة، وتمارين التطبيق القصيرة، وحصص الكود المباشر، والمسابقات، وتقييمات المهارات، وبروفايل مهني وبورتفوليو للمشاركة، والتعلّم على التليفون، وكلّ أوراق المراجعة والدروس، ودعم عملاء بالأولوية. واللي ما فيهش Premium واضح بالقدّ نفسو: المسارات المخصّصة، ولوحة الإدارة، وتسيير التراخيص، وتقارير أداء الفريق، والدخول الموحّد، وتكاملات LMS يبقاو محجوزين لصيغ الفرق والمؤسّسات.',
      en: 'DataCamp announces for Premium access to over 810 courses, the career and skill tracks, certificates and certifications, employment-ready programmes, and its AI, Python, SQL, Power BI and R programmes. Added to that are step-by-step coding projects, bite-size practice exercises, live code-alongs, competitions, skill assessments, a professional profile and a portfolio to share, learning on mobile, all the cheat sheets and tutorials, and priority customer support. What Premium does not include is just as clear: custom tracks, the admin dashboard, licence management, team performance reports, single sign-on and LMS integrations stay reserved for the team and enterprise plans.',
    },
    faq: [
      {
        q: {
          fr: 'Les certifications sont-elles comprises ?',
          ar: 'هل الشهادات مشمولة؟',
          en: 'Are the certifications included?',
        },
        a: {
          fr: 'Oui. DataCamp liste pour Premium les certificats et les certifications qu’il présente comme reconnues dans le secteur, ainsi que les programmes orientés employabilité. Les évaluations de compétences sont également comprises.',
          ar: 'إيه. DataCamp تسرد في Premium الشهادات والاعتمادات اللي تقدّمها على أساسها معترف بيها في القطاع، وكذلك البرامج الموجّهة للتوظيف. وتقييمات المهارات مشمولة زادة.',
          en: 'Yes. For Premium, DataCamp lists the certificates and the certifications it presents as industry-leading, along with the employment-ready programmes. Skill assessments are included too.',
        },
      },
      {
        q: {
          fr: 'Puis-je mettre mon abonnement en pause ?',
          ar: 'نجّم نحبس اشتراكي مؤقّتًا؟',
          en: 'Can I pause my subscription?',
        },
        a: {
          fr: 'DataCamp distingue les deux cas : la mise en pause est possible pour un abonnement mensuel, pas pour un abonnement annuel. Si vous pensez devoir interrompre, prenez-en compte au moment de choisir la formule.',
          ar: 'DataCamp تفرّق بين الحالتين: الحبس المؤقّت ممكن في الاشتراك الشهري، موش في الاشتراك السنوي. وكان تظنّ إلّي باش تحتاج تقطع، احسبها وقت اختيار الصيغة.',
          en: 'DataCamp distinguishes the two cases: pausing is possible on a monthly subscription, not on an annual one. If you think you may need to break off, factor that in when you pick the plan.',
        },
      },
      {
        q: {
          fr: 'Premium donne-t-il un tableau de bord pour mon équipe ?',
          ar: 'هل Premium يعطي لوحة إدارة لفريقي؟',
          en: 'Does Premium give a dashboard for my team?',
        },
        a: {
          fr: 'Non. DataCamp range explicitement le tableau de bord d’administration, la gestion de licences et les rapports de performance d’équipe hors de Premium. Pour plusieurs personnes, c’est une formule d’équipe qu’il faut, dites-le-nous.',
          ar: 'لا. DataCamp تحطّ صراحةً لوحة الإدارة وتسيير التراخيص وتقارير أداء الفريق برّا Premium. وباش تكون لعديد الناس، لازمك صيغة فريق، قلّنا.',
          en: 'No. DataCamp explicitly places the admin dashboard, licence management and team performance reports outside Premium. For several people you need a team plan — tell us.',
        },
      },
      {
        q: {
          fr: 'Faut-il installer quelque chose ?',
          ar: 'لازم تنصّب حاجة؟',
          en: 'Do I need to install anything?',
        },
        a: {
          fr: 'DataCamp fonctionne dans le navigateur et suggère Chrome, Safari ou Firefox ; il annonce aussi l’apprentissage sur mobile. Rien à installer pour commencer.',
          ar: 'DataCamp يخدم في المتصفّح ويقترح Chrome ولاّ Safari ولاّ Firefox؛ ويعلن زادة التعلّم على التليفون. ما فمّاش شنوّة تنصّب باش تبدا.',
          en: 'DataCamp runs in the browser and suggests Chrome, Safari or Firefox; it also announces learning on mobile. Nothing to install to get started.',
        },
      },
    ],
  },
  'udemy-cours': {
    /* Pas de paragraphe « ce qui est inclus » : udemy.com, ses conditions et son centre d’aide répondent tous 403 à la lecture automatique. La durée d’accès à un cours acheté n’a pas pu être vérifiée. */
    checkedOn: '2026-12-29',
    faq: [
      {
        q: {
          fr: 'Combien de temps garde-t-on accès à un cours acheté ?',
          ar: 'قدّاش من وقت يبقى الواحد عندو وصول لدورة مشراة؟',
          en: 'How long do you keep access to a bought course?',
        },
        a: {
          fr: 'Nous ne l’écrirons pas sans l’avoir lu chez Udemy : udemy.com, ses conditions d’utilisation et son centre d’aide refusent tous la lecture automatique. La durée d’accès figure sur la page du cours et dans les conditions d’Udemy ; lisez-les, ou envoyez-nous le lien du cours et nous regarderons avec vous avant que vous ne payiez.',
          ar: 'ما نكتبوهاش قبل ما نقراوها عند Udemy: udemy.com وشروط الاستعمال متاعو ومركز المساعدة، الكلّ يرفض القراءة التلقائية. ومدّة الوصول موجودة في صفحة الدورة وفي شروط Udemy؛ اقراهم، ولاّ ابعثلنا رابط الدورة ونشوفو معاك قبل ما تخلّص.',
          en: 'We will not write it without having read it at Udemy: udemy.com, its terms of use and its help centre all refuse automated reading. The access period is on the course page and in Udemy’s terms; read them, or send us the course link and we will look with you before you pay.',
        },
      },
      {
        q: {
          fr: 'Le cours est-il acheté sur mon compte ?',
          ar: 'هل الدورة تتشرى على حسابي؟',
          en: 'Is the course bought on my account?',
        },
        a: {
          fr: 'Oui, sur le vôtre, celui qui portera votre progression, vos notes et votre attestation. Vous nous donnez l’adresse e-mail du compte et le lien du cours, jamais votre mot de passe.',
          ar: 'إيه، على حسابك إنت، اللي باش يحمل تقدّمك وملاحظاتك وشهادتك. تعطينا البريد الإلكتروني متاع الحساب ورابط الدورة، موش كلمة سرّك أبدًا.',
          en: 'Yes, on yours, the one that will carry your progress, your notes and your certificate of completion. You give us the account’s email address and the course link, never your password.',
        },
      },
      {
        q: {
          fr: 'Les prix d’Udemy changent tout le temps, que se passe-t-il ?',
          ar: 'أسعار Udemy تتبدّل كلّ وقت، شنوّة يصير؟',
          en: 'Udemy prices change constantly — what happens?',
        },
        a: {
          fr: 'Envoyez-nous le lien du cours : nous regardons son prix au moment de la commande et nous vous disons ce que cela donne en dinars avant que vous ne payiez quoi que ce soit. Rien n’est engagé tant que vous n’avez pas confirmé.',
          ar: 'ابعثلنا رابط الدورة: نشوفو ثمنها وقت الطلب ونقولولك شنوّة تعطي بالدينار قبل ما تخلّص حتى شيء. وما فمّاش حتى التزام قبل ما تأكّد.',
          en: 'Send us the course link: we look at its price when you order and tell you what that comes to in dinars before you pay anything. Nothing is committed until you confirm.',
        },
      },
      {
        q: {
          fr: 'Pourquoi ma carte est-elle refusée sur Udemy ?',
          ar: 'علاش بطاقتي مرفوضة في Udemy؟',
          en: 'Why is my card declined on Udemy?',
        },
        a: {
          fr: 'Udemy prélève en devise, et une carte bancaire tunisienne ordinaire est à usage national : le paiement international y est désactivé par défaut, logo Visa ou Mastercard compris. C’est votre banque qui refuse, pas Udemy.',
          ar: 'Udemy تخصم بالعملة الأجنبية، والبطاقة البنكية التونسية العادية للاستعمال الوطني: الخلاص الدولي فيها مطفي افتراضيًا، حتى بشعار Visa ولاّ Mastercard. وبنكك هو اللي يرفض، موش Udemy.',
          en: 'Udemy charges in foreign currency, and an ordinary Tunisian bank card is for domestic use: international payment on it is off by default, Visa or Mastercard logo included. It is your bank that declines, not Udemy.',
        },
      },
    ],
  },
  'manus-ai': {
    /* Pas de paragraphe « ce qui est inclus » : manus.im sert une page cliente vide à la lecture automatique, son centre d’aide répond 404 et docs.manus.im ne résout pas. Aucune caractéristique n’a pu être vérifiée. */
    checkedOn: '2026-12-29',
    faq: [
      {
        q: {
          fr: 'Que contient l’abonnement exactement ?',
          ar: 'شنوّة فيه الاشتراك بالضبط؟',
          en: 'What exactly does the subscription include?',
        },
        a: {
          fr: 'Nous ne le décrirons pas ici. La page tarifaire de manus.im ne renvoie qu’un gabarit vide à la lecture automatique, son centre d’aide répond 404 et son site de documentation ne résout pas. Nous préférons vous dire que nous n’avons pas pu le vérifier et vous le confirmer sur WhatsApp au moment de la commande, plutôt que de recopier un article de presse.',
          ar: 'ما نوصفوهش هنا. صفحة الأسعار متاع manus.im ما ترجّعش كان قالب فارغ للقراءة التلقائية، ومركز المساعدة متاعو يجاوب 404، وموقع التوثيق ما يتحلّش. نفضّلو نقولولك إلّي ما نجّمناش نتثبّتو ونأكّدوهولك على WhatsApp وقت الطلب، عوض ما ننسخو مقال صحفي.',
          en: 'We will not describe it here. The manus.im pricing page returns only an empty shell to automated reading, its help centre answers 404 and its documentation site does not resolve. We would rather tell you we could not verify it and confirm it to you on WhatsApp when you order, than copy a news article.',
        },
      },
      {
        q: {
          fr: 'L’abonnement est-il posé sur mon compte ?',
          ar: 'هل الاشتراك يتحطّ على حسابي؟',
          en: 'Is the subscription set up on my account?',
        },
        a: {
          fr: 'Oui, sur celui que vous utilisez déjà. Vous nous donnez son adresse e-mail, jamais son mot de passe. Vos travaux et votre historique restent en place.',
          ar: 'إيه، على اللي راك تستعملو. تعطينا بريدو الإلكتروني، موش كلمة سرّو أبدًا. وأشغالك وسجلّك يبقاو كيما هوما.',
          en: 'Yes, on the one you already use. You give us its email address, never its password. Your work and your history stay in place.',
        },
      },
      {
        q: {
          fr: 'Pourquoi ne puis-je pas payer directement ?',
          ar: 'علاش ما نجّمش نخلّص مباشرةً؟',
          en: 'Why can I not pay directly?',
        },
        a: {
          fr: 'Parce que le prélèvement se fait en devise et qu’une carte bancaire tunisienne ordinaire est à usage national : le paiement international y est désactivé par défaut. L’échec arrive souvent au renouvellement, un mois après une inscription qui semblait avoir réussi.',
          ar: 'خاطر الخصم يتعمل بالعملة الأجنبية والبطاقة البنكية التونسية العادية للاستعمال الوطني: الخلاص الدولي فيها مطفي افتراضيًا. والفشل يجي غالبًا وقت التجديد، شهر بعد تسجيل بان أنّو نجح.',
          en: 'Because the charge is in foreign currency and an ordinary Tunisian bank card is for domestic use: international payment on it is off by default. The failure often comes at renewal, a month after a sign-up that looked successful.',
        },
      },
      {
        q: {
          fr: 'Quel est le délai ?',
          ar: 'شنوّة هو الأجل؟',
          en: 'What is the delay?',
        },
        a: {
          fr: 'Le délai annoncé figure sur cette fiche et court à partir de la validation du paiement, pas de votre message. Si une question sur le contenu de l’offre vous retient, posez-la avant de payer : nous répondrons avec ce que nous savons, et nous dirons ce que nous ignorons.',
          ar: 'الأجل المعلن موجود في هاذي الفيشة ويبدا من وقت تأكيد الخلاص، موش من وقت رسالتك. وكان عندك سؤال على محتوى العرض وحابسك، اسألو قبل ما تخلّص: نجاوبوك باللي نعرفوه، ونقولولك شنوّة ما نعرفوهش.',
          en: 'The stated delay is on this page and runs from when the payment is confirmed, not from your message. If a question about what the offer covers is holding you back, ask it before paying: we will answer with what we know, and say what we do not.',
        },
      },
    ],
  },
  'nordvpn': {
    /* Pas de paragraphe « ce qui est inclus » : nordvpn.com répond 403 sur ses pages tarifaire et fonctionnalités, et son centre d’aide 404. Ni le nombre d’appareils simultanés ni le nombre de serveurs n’ont pu être vérifiés. */
    checkedOn: '2026-12-29',
    faq: [
      {
        q: {
          fr: 'Sur combien d’appareils puis-je l’utiliser ?',
          ar: 'على قدّاش من جهاز نجّم نستعملو؟',
          en: 'On how many devices can I use it?',
        },
        a: {
          fr: 'Nous ne donnerons pas de chiffre sans l’avoir lu chez Nord : nordvpn.com refuse la lecture automatique de sa page tarifaire comme de sa page de fonctionnalités, et son centre d’aide répond 404. Le nombre figure sur la page de l’éditeur ; consultez-la, ou demandez-nous de le confirmer sur WhatsApp avant que vous ne payiez.',
          ar: 'ما نعطيوش رقم قبل ما نقراوه عند Nord: nordvpn.com يرفض القراءة التلقائية لصفحة الأسعار متاعو وصفحة الوظائف، ومركز المساعدة متاعو يجاوب 404. والعدد موجود في صفحة الناشر؛ شوفها، ولاّ اطلب منّا نأكّدوهولك على WhatsApp قبل ما تخلّص.',
          en: 'We will not give a figure without having read it at Nord: nordvpn.com refuses automated reading of both its pricing page and its features page, and its help centre answers 404. The number is on the publisher’s page; check it there, or ask us to confirm it on WhatsApp before you pay.',
        },
      },
      {
        q: {
          fr: 'L’abonnement est-il sur mon compte ?',
          ar: 'هل الاشتراك على حسابي؟',
          en: 'Is the subscription on my account?',
        },
        a: {
          fr: 'Oui, sur le vôtre, celui depuis lequel vous installerez les applications. Vous nous donnez son adresse e-mail, jamais son mot de passe. Ce site n’a aucun champ de mot de passe.',
          ar: 'إيه، على حسابك إنت، اللي باش تنصّب منّو التطبيقات. تعطينا بريدو الإلكتروني، موش كلمة سرّو أبدًا. هذا الموقع ما فيهش حتى خانة كلمة سرّ.',
          en: 'Yes, on yours, the one you will install the apps from. You give us its email address, never its password. This site has no password field.',
        },
      },
      {
        q: {
          fr: 'Est-ce légal en Tunisie ?',
          ar: 'هل هذا قانوني في تونس؟',
          en: 'Is it legal in Tunisia?',
        },
        a: {
          fr: 'Nous ne donnons pas de conseil juridique, et nous ne prétendrons pas trancher une question de droit. Ce que nous vendons est un abonnement à un service commercial, réglé en dinars et activé sur votre compte ; l’usage que vous en faites vous appartient et reste soumis à la loi applicable.',
          ar: 'ما نعطيوش استشارة قانونية، وما ندّعيوش إلّي نحسمو مسألة قانون. اللي نبيعوه هو اشتراك في خدمة تجارية، مخلّص بالدينار ومفعّل على حسابك؛ والاستعمال اللي تعملو بيه متاعك إنت ويبقى خاضع للقانون المنطبق.',
          en: 'We do not give legal advice, and we will not pretend to settle a question of law. What we sell is a subscription to a commercial service, paid in dinars and activated on your account; what you do with it is yours and remains subject to applicable law.',
        },
      },
      {
        q: {
          fr: 'Pourquoi ma carte est-elle refusée ?',
          ar: 'علاش بطاقتي مرفوضة؟',
          en: 'Why is my card declined?',
        },
        a: {
          fr: 'Le prélèvement se fait en devise, et une carte bancaire tunisienne ordinaire est à usage national : le paiement international y est désactivé par défaut, logo Visa ou Mastercard compris. C’est ce point précis que ce service règle.',
          ar: 'الخصم يتعمل بالعملة الأجنبية، والبطاقة البنكية التونسية العادية للاستعمال الوطني: الخلاص الدولي فيها مطفي افتراضيًا، حتى بشعار Visa ولاّ Mastercard. وهاذي بالضبط النقطة اللي تحلّها هذه الخدمة.',
          en: 'The charge is in foreign currency, and an ordinary Tunisian bank card is for domestic use: international payment on it is off by default, Visa or Mastercard logo included. That precise point is what this service solves.',
        },
      },
    ],
  },
  'envato': {
    checkedOn: '2026-12-29',
    sources: ['https://elements.envato.com/pricing'],
    included: {
      fr: 'Envato annonce des téléchargements illimités sur plus de 30 millions de ressources créatives, sous réserve de sa politique d’usage raisonnable, qui interdit notamment les scripts et les robots de téléchargement de masse. Chaque plan ajoute des crédits d’intelligence artificielle mensuels, utilisables pour les images, vidéos, voix off, musiques et graphismes générés. Le point qui change tout, et qu’Envato écrit explicitement, est la licence : elle est commerciale et à vie sur les ressources téléchargées comme sur les générations d’IA. Envato précise qu’après résiliation vous ne pouvez plus utiliser les éléments dans de nouveaux projets, mais que les usages déjà sous licence restent couverts pour toujours. L’accès court jusqu’à la date du prochain paiement, et Envato indique ne pas rembourser les abonnements résiliés. L’abonnement est individuel ; au-delà, ce sont les formules équipe.',
      ar: 'Envato تعلن تنزيلات بلا حدود على أكثر من 30 مليون مورد إبداعي، مع مراعاة سياسة الاستعمال المعقول متاعها، اللي تمنع بالخصوص السكريبتات وروبوتات التنزيل الجماعي. وكلّ خطّة تزيد أرصدة ذكاء اصطناعي شهرية، تتستعمل في الصور والفيديوهات والتعليق الصوتي والموسيقى والغرافيك المولّد. والنقطة اللي تبدّل الكلّ، واللي Envato تكتبها صراحةً، هي الرخصة: تجارية ومدى الحياة على الموارد المنزّلة وعلى توليدات الذكاء الاصطناعي. وEnvato تحدّد إلّي بعد الإلغاء ما تنجّمش تستعمل العناصر في مشاريع جديدة، أما الاستعمالات اللي عندها رخصة تبقى مغطّاة للأبد. والوصول يمشي حتى لتاريخ الخلاص الجاي، وEnvato تقول إلّي ما تردّش الاشتراكات الملغاة. والاشتراك فردي؛ وفوقو، فمّة صيغ الفرق.',
      en: 'Envato announces unlimited downloads across over 30 million creative assets, subject to its Fair Use Policy, which notably bars scripts and bots for mass downloading. Each plan adds monthly artificial-intelligence credits, usable for generated images, videos, voiceovers, music and graphics. The point that changes everything, and which Envato writes explicitly, is the licence: it is commercial and lifetime, on downloaded assets as on AI generations. Envato states that after you unsubscribe you can no longer use items in new projects, but that any existing licensed uses stay covered forever. Access runs until the date of your next payment, and Envato says it does not refund cancelled subscriptions. The subscription is for an individual; beyond that there are the team plans.',
    },
    faq: [
      {
        q: {
          fr: 'Si j’arrête, dois-je retirer ce que j’ai déjà utilisé ?',
          ar: 'كان وقّفت، لازم ننحّي اللي استعملتو؟',
          en: 'If I stop, must I remove what I have already used?',
        },
        a: {
          fr: 'Non, et c’est la meilleure raison de prendre un mois quand on a un projet à finir. Envato écrit que les usages déjà sous licence restent couverts pour toujours. En revanche, vous ne pouvez plus utiliser les éléments dans de nouveaux projets après la résiliation.',
          ar: 'لا، وهذا أحسن سبب باش تاخذ شهر كي يكون عندك مشروع تكمّلو. Envato تكتب إلّي الاستعمالات اللي عندها رخصة تبقى مغطّاة للأبد. أما ما تنجّمش تبقى تستعمل العناصر في مشاريع جديدة بعد الإلغاء.',
          en: 'No, and it is the best reason to take a month when you have a project to finish. Envato writes that existing licensed uses stay covered forever. You can no longer use items in new projects after cancelling, however.',
        },
      },
      {
        q: {
          fr: 'Les téléchargements sont-ils vraiment illimités ?',
          ar: 'هل التنزيلات فعلاً بلا حدود؟',
          en: 'Are downloads really unlimited?',
        },
        a: {
          fr: 'Envato répond que, sous réserve de sa politique d’usage raisonnable, aucune limite ne s’applique aux téléchargements de ressources. Cette politique interdit en revanche les scripts et les robots de téléchargement de masse. Les outils d’IA, eux, sont bornés par des crédits mensuels selon le plan.',
          ar: 'Envato تجاوب إلّي، مع مراعاة سياسة الاستعمال المعقول متاعها، ما فمّاش حتى حدّ ينطبق على تنزيل الموارد. أما هاذي السياسة تمنع السكريبتات وروبوتات التنزيل الجماعي. وأدوات الذكاء الاصطناعي محدودة بأرصدة شهرية حسب الخطّة.',
          en: 'Envato answers that, subject to its Fair Use Policy, no limits apply to downloads of stock assets. That policy does bar scripts and bots for mass downloading. The AI tools, for their part, are bounded by monthly credits depending on the plan.',
        },
      },
      {
        q: {
          fr: 'Puis-je m’en servir pour un client ?',
          ar: 'نجّم نستعملو لحريف؟',
          en: 'Can I use it for a client?',
        },
        a: {
          fr: 'Envato annonce une licence commerciale à vie sur l’ensemble des ressources téléchargées et des générations d’IA. Pour un usage précis ou inhabituel, lisez la licence d’Envato elle-même : c’est le document qui fait foi, pas notre page.',
          ar: 'Envato تعلن رخصة تجارية مدى الحياة على كلّ الموارد المنزّلة وتوليدات الذكاء الاصطناعي. وبالنسبة لاستعمال معيّن ولاّ غير عادي، اقرا رخصة Envato روحها: هي الوثيقة اللي تعتمد، موش صفحتنا.',
          en: 'Envato announces a lifetime commercial licence on all downloaded assets and AI generations. For a specific or unusual use, read Envato’s licence itself: that is the document that counts, not our page.',
        },
      },
      {
        q: {
          fr: 'Et si je résilie en milieu de mois ?',
          ar: 'وكان ألغيت في وسط الشهر؟',
          en: 'What if I cancel mid-month?',
        },
        a: {
          fr: 'Envato indique que l’accès court jusqu’à la date de votre prochain paiement, et qu’il ne rembourse pas les abonnements résiliés. Vous gardez donc le temps déjà payé, sans remboursement du reliquat.',
          ar: 'Envato تقول إلّي الوصول يمشي حتى لتاريخ الخلاص الجاي متاعك، وإلّي ما تردّش الاشتراكات الملغاة. فتحافظ على الوقت اللي خلّصتو، بلا استرجاع للباقي.',
          en: 'Envato states that access runs until the date of your next payment, and that it does not refund cancelled subscriptions. So you keep the time already paid for, with no refund of the remainder.',
        },
      },
    ],
  },
  'figma-professional': {
    checkedOn: '2026-12-29',
    sources: ['https://www.figma.com/pricing/'],
    included: {
      fr: 'Figma annonce pour Professional des fichiers et des projets illimités pour une équipe, des bibliothèques de design partagées à l’échelle de l’équipe, et l’inspection avancée du mode Développement avec son serveur MCP. Les crédits d’IA sont attachés au type de siège : Figma annonce 3 000 crédits par mois pour un siège complet, et 500 par mois pour un siège Développement comme pour un siège Collaboration. Figma définit ce que couvre chaque siège : le siège complet donne l’accès entier à tous les produits Figma, le siège Développement ouvre le mode Développement avec FigJam, Figma Slides, Figma Buzz et Figma Specs, et le siège Collaboration ces quatre derniers. Les dossiers privés, l’administration centralisée et l’authentification unique relèvent des formules supérieures.',
      ar: 'Figma تعلن في Professional ملفّات ومشاريع بلا حدود لفريق واحد، ومكتبات تصميم مشتركة على مستوى الفريق، والفحص المتقدّم لوضع التطوير مع سيرفر MCP متاعو. وأرصدة الذكاء الاصطناعي مربوطة بنوع المقعد: Figma تعلن 3000 رصيد في الشهر للمقعد الكامل، و500 في الشهر لمقعد التطوير وكذلك لمقعد التعاون. وFigma تحدّد شنوّة يغطّي كلّ مقعد: المقعد الكامل يعطي الوصول الكامل لكلّ منتجات Figma، ومقعد التطوير يفتح وضع التطوير مع FigJam وFigma Slides وFigma Buzz وFigma Specs، ومقعد التعاون يفتح هاذي الأربعة الأخيرة. والمجلّدات الخاصّة والإدارة المركزية والدخول الموحّد يرجعو للصيغ الأعلى.',
      en: 'For Professional, Figma announces unlimited files and projects for a single team, team-wide design libraries, and advanced Dev Mode inspection with its MCP Server. AI credits are attached to the seat type: Figma announces 3,000 credits a month for a Full seat, and 500 a month for a Dev seat as for a Collab seat. Figma defines what each seat covers: the Full seat gives full access to all Figma products, the Dev seat opens Dev Mode with FigJam, Figma Slides, Figma Buzz and Figma Specs, and the Collab seat those last four. Private folders, centralised administration and single sign-on belong to the higher plans.',
    },
    faq: [
      {
        q: {
          fr: 'Quel type de siège me faut-il ?',
          ar: 'أنهي نوع مقعد يلزمني؟',
          en: 'Which seat type do I need?',
        },
        a: {
          fr: 'Si vous dessinez, c’est le siège complet : Figma écrit qu’il donne l’accès entier à tous les produits Figma, avec 3 000 crédits d’IA par mois. Le siège Développement sert à lire et inspecter, le siège Collaboration à participer dans FigJam, Slides, Buzz et Specs. Dites-nous votre rôle au moment de la commande.',
          ar: 'كان راك ترسم، فهو المقعد الكامل: Figma تكتب إلّي يعطي الوصول الكامل لكلّ منتجات Figma، مع 3000 رصيد ذكاء اصطناعي في الشهر. ومقعد التطوير يخدم في القراءة والفحص، ومقعد التعاون في المشاركة في FigJam وSlides وBuzz وSpecs. قلّنا دورك وقت الطلب.',
          en: 'If you design, it is the Full seat: Figma writes that it gives full access to all Figma products, with 3,000 AI credits a month. The Dev seat is for reading and inspecting, the Collab seat for taking part in FigJam, Slides, Buzz and Specs. Tell us your role when you order.',
        },
      },
      {
        q: {
          fr: 'Combien de fichiers puis-je créer ?',
          ar: 'قدّاش من ملفّ نجّم نعمل؟',
          en: 'How many files can I create?',
        },
        a: {
          fr: 'Figma annonce des fichiers et des projets illimités pour une équipe sur Professional. C’est la différence la plus nette avec le plan gratuit, dont les limites se font sentir dès le deuxième vrai projet.',
          ar: 'Figma تعلن ملفّات ومشاريع بلا حدود لفريق واحد في Professional. وهذا أوضح فرق مع الخطّة المجانية، اللي حدودها تبان من ثاني مشروع حقيقي.',
          en: 'Figma announces unlimited files and projects for one team on Professional. It is the sharpest difference from the free plan, whose limits bite from the second real project onwards.',
        },
      },
      {
        q: {
          fr: 'Et si j’épuise mes crédits d’IA ?',
          ar: 'وكان كمّلت أرصدة الذكاء الاصطناعي؟',
          en: 'What if I run out of AI credits?',
        },
        a: {
          fr: 'Figma propose un complément de crédits, achetable pour toute l’équipe, avec un règlement à l’usage ou par abonnement. Le reste de Figma continue de fonctionner sans crédits.',
          ar: 'Figma تقترح أرصدة إضافية، تتشرى للفريق الكلّ، مع خلاص حسب الاستعمال ولاّ باشتراك. وبقية Figma تواصل تخدم بلا أرصدة.',
          en: 'Figma offers an AI credits add-on, purchasable for the whole team, payable as you go or by subscription. The rest of Figma keeps working without credits.',
        },
      },
      {
        q: {
          fr: 'Professional donne-t-il l’authentification unique ?',
          ar: 'هل Professional يعطي الدخول الموحّد؟',
          en: 'Does Professional give single sign-on?',
        },
        a: {
          fr: 'Non. Figma range l’authentification unique, les dossiers privés, l’administration centralisée et les journaux d’activité du côté des formules Organization et Enterprise. Pour une personne seule ou une petite équipe, Professional est la formule prévue.',
          ar: 'لا. Figma تحطّ الدخول الموحّد والمجلّدات الخاصّة والإدارة المركزية وسجلّات النشاط في جهة صيغ Organization وEnterprise. وبالنسبة لشخص وحدو ولاّ فريق صغير، Professional هي الصيغة المقصودة.',
          en: 'No. Figma places single sign-on, private folders, centralised administration and activity logs on the Organization and Enterprise side. For one person or a small team, Professional is the plan intended.',
        },
      },
    ],
  },
  'notion-business': {
    checkedOn: '2026-12-29',
    sources: ['https://www.notion.com/pricing'],
    included: {
      fr: 'Notion facture Business au siège et annonce, pour chacun, 1 500 crédits standard et 500 crédits sélectionnés par mois, qui alimentent Notion AI et l’agent Notion. La formule porte l’historique de page à 90 jours, contre 30 sur Plus et 7 sur le plan gratuit, et accepte des fichiers jusqu’à 5 Go. Elle ouvre la prise de notes automatique, la bibliothèque de compétences, la recherche d’entreprise sur des outils tiers, la vérification en deux étapes, l’export du workspace entier en HTML, Markdown et CSV, l’export PDF, l’API publique, les webhooks, les sites personnalisés, les graphiques et les formulaires. Notion réserve en revanche l’authentification unique SAML, le provisionnement SCIM, le journal d’audit et les agents personnalisés à la formule Enterprise.',
      ar: 'Notion تفوتر Business بالمقعد وتعلن، لكلّ واحد، 1500 رصيد عادي و500 رصيد مختار في الشهر، يموّلو Notion AI ووكيل Notion. والصيغة تطلّع سجلّ الصفحات لـ90 يوم، مقابل 30 في Plus و7 في الخطّة المجانية، وتقبل ملفّات حتى 5 ڤيڤا. وتفتح تدوين الملاحظات التلقائي، ومكتبة المهارات، والبحث المؤسّسي في أدوات خارجية، والتحقّق بخطوتين، وتصدير مساحة الخدمة كاملة بصيغ HTML وMarkdown وCSV، والتصدير PDF، وواجهة البرمجة العمومية، وWebhooks، والمواقع المخصّصة، والرسوم البيانية، والاستمارات. أما Notion تحجز الدخول الموحّد SAML، وتزويد SCIM، وسجلّ التدقيق، والوكلاء المخصّصين لصيغة Enterprise.',
      en: 'Notion bills Business per seat and announces, for each one, 1,500 Standard credits and 500 Select credits a month, which feed Notion AI and the Notion agent. The plan raises page history to 90 days, against 30 on Plus and 7 on the free plan, and accepts files up to 5 GB. It opens the automatic notetaker, the skills library, enterprise search across third-party tools, two-step verification, exporting the entire workspace as HTML, Markdown and CSV, PDF export, the public API, webhooks, custom sites, charts and forms. Notion reserves SAML single sign-on, SCIM provisioning, the audit log and custom agents for the Enterprise plan.',
    },
    faq: [
      {
        q: {
          fr: 'Les crédits d’IA sont-ils par siège ou par workspace ?',
          ar: 'أرصدة الذكاء الاصطناعي بالمقعد ولاّ بمساحة الخدمة؟',
          en: 'Are AI credits per seat or per workspace?',
        },
        a: {
          fr: 'Par siège. Notion écrit que chaque siège Business et Enterprise vient avec ses deux types de crédits mensuels : 1 500 crédits standard et 500 crédits sélectionnés. Deux personnes, donc deux fois ce volume.',
          ar: 'بالمقعد. Notion تكتب إلّي كلّ مقعد Business وEnterprise يجي معاه نوعين الأرصدة الشهرية متاعو: 1500 رصيد عادي و500 رصيد مختار. زوز أشخاص، يعني مرّتين هذا الحجم.',
          en: 'Per seat. Notion writes that every Business and Enterprise seat comes with its two types of monthly credits: 1,500 Standard credits and 500 Select credits. Two people, therefore twice that volume.',
        },
      },
      {
        q: {
          fr: 'Combien de temps puis-je remonter dans l’historique ?',
          ar: 'قدّاش من وقت نجّم نرجع في السجلّ؟',
          en: 'How far back can I go in the history?',
        },
        a: {
          fr: 'Notion annonce 90 jours d’historique de page sur Business, contre 30 jours sur Plus et 7 jours sur le plan gratuit. C’est souvent la raison la plus concrète de passer à Business quand on travaille à plusieurs sur les mêmes pages.',
          ar: 'Notion تعلن 90 يوم سجلّ صفحات في Business، مقابل 30 يوم في Plus و7 أيّام في الخطّة المجانية. وهذا غالبًا أكثر سبب ملموس باش تطلع لـ Business كي تخدمو عديد على نفس الصفحات.',
          en: 'Notion announces 90 days of page history on Business, against 30 days on Plus and 7 days on the free plan. It is often the most concrete reason to move to Business when several people work on the same pages.',
        },
      },
      {
        q: {
          fr: 'Puis-je être remboursé si je change d’avis ?',
          ar: 'نجّم ناخذ استرجاع كان بدّلت رأيي؟',
          en: 'Can I get a refund if I change my mind?',
        },
        a: {
          fr: 'Notion annonce un remboursement intégral si vous rétrogradez dans les trois jours suivant une souscription mensuelle, ou dans les trente jours suivant une souscription annuelle. C’est Notion qui applique cette règle, pas nous : nous posons l’abonnement, les conditions restent les siennes.',
          ar: 'Notion تعلن استرجاع كامل كان نزّلت الصيغة في الثلاثة أيّام اللي بعد اشتراك شهري، ولاّ في الثلاثين يوم اللي بعد اشتراك سنوي. وNotion هي اللي تطبّق هاذي القاعدة، موش إحنا: إحنا نحطّو الاشتراك، والشروط تبقى متاعها.',
          en: 'Notion announces a full refund if you downgrade within three days of signing up for monthly billing, or within thirty days of signing up for annual billing. Notion applies that rule, not us: we set up the subscription, the terms stay theirs.',
        },
      },
      {
        q: {
          fr: 'Business donne-t-il l’authentification SAML ?',
          ar: 'هل Business يعطي الدخول SAML؟',
          en: 'Does Business give SAML sign-on?',
        },
        a: {
          fr: 'Non. Notion range l’authentification unique SAML, le provisionnement SCIM, le journal d’audit et les agents personnalisés du côté d’Enterprise. Business donne en revanche la vérification en deux étapes.',
          ar: 'لا. Notion تحطّ الدخول الموحّد SAML وتزويد SCIM وسجلّ التدقيق والوكلاء المخصّصين في جهة Enterprise. أما Business يعطي التحقّق بخطوتين.',
          en: 'No. Notion places SAML single sign-on, SCIM provisioning, the audit log and custom agents on the Enterprise side. Business does give two-step verification.',
        },
      },
    ],
  },
  'gamma-app': {
    checkedOn: '2026-12-29',
    sources: ['https://help.gamma.app/en/articles/8077107-how-can-i-upgrade-my-gamma-subscription', 'https://help.gamma.app/en/articles/11594955-what-options-does-gamma-offer-for-business'],
    included: {
      fr: 'Gamma facture à l’utilisateur et distingue ses formules par le volume de crédits mensuels et par ce qu’elles débloquent. Plus annonce 1 500 crédits par mois, le retrait du badge « Made with Gamma » sur les contenus partagés et exportés, la génération de 100 diapositives en une seule consigne et jusqu’à 100 000 jetons d’entrée pour la génération initiale. Pro monte à 4 000 crédits, ajoute l’accès à l’API, la protection par mot de passe, la publication de dix sites multipages sur vos propres domaines, des statistiques détaillées et les modèles d’images premium. Ultra atteint 20 000 crédits, cent sites et les polices personnalisées. Sur les formules payantes, les crédits se reportent jusqu’au double du quota mensuel, des crédits supplémentaires s’achètent, et Gamma précise que les crédits achetés restent valables un an après une résiliation.',
      ar: 'Gamma تفوتر بالمستعمل وتفرّق بين صيغها بحجم الأرصدة الشهرية وباللي تفتحو. Plus تعلن 1500 رصيد في الشهر، وتنحية شارة «Made with Gamma» من المحتويات المشتركة والمصدّرة، وتوليد 100 شريحة بتعليمة وحدة، وحتى 100 ألف رمز إدخال للتوليد الأوّلي. وPro تطلع لـ4000 رصيد، وتزيد الوصول للواجهة البرمجية، والحماية بكلمة سرّ، ونشر عشرة مواقع متعدّدة الصفحات على نطاقاتك إنت، وإحصائيات مفصّلة، ونماذج الصور المدفوعة. وUltra توصل لـ20 ألف رصيد، ومية موقع، والخطوط المخصّصة. وفي الصيغ المدفوعة، الأرصدة تتنقل حتى لضعف الحصّة الشهرية، وتتشرى أرصدة إضافية، وGamma تحدّد إلّي الأرصدة المشراة تبقى صالحة عام بعد الإلغاء.',
      en: 'Gamma bills per user and separates its plans by monthly credit volume and by what they unlock. Plus announces 1,500 credits a month, removal of the "Made with Gamma" badge from shared and exported content, generating 100 slides in a single prompt, and up to 100,000 input tokens for the initial generation. Pro rises to 4,000 credits and adds API access, password protection, publishing ten multi-page sites to your own domains, detailed analytics and the premium image models. Ultra reaches 20,000 credits, a hundred sites and custom fonts. On the paid plans, credits roll over up to double the monthly quota, extra credits can be bought, and Gamma states that purchased credits remain valid for one year after a cancellation.',
    },
    faq: [
      {
        q: {
          fr: 'Le badge « Made with Gamma » disparaît-il ?',
          ar: 'هل شارة «Made with Gamma» تتمسح؟',
          en: 'Does the "Made with Gamma" badge go away?',
        },
        a: {
          fr: 'Oui, et dès la formule Plus : Gamma écrit que le badge est retiré des contenus partagés et exportés. C’est souvent la première raison de passer au payant quand la présentation part chez un client.',
          ar: 'إيه، ومن صيغة Plus: Gamma تكتب إلّي الشارة تتنحّى من المحتويات المشتركة والمصدّرة. وهذا غالبًا أوّل سبب باش تطلع للمدفوع كي العرض يمشي لحريف.',
          en: 'Yes, and from the Plus plan onwards: Gamma writes that the badge is removed from shared and exported content. It is often the first reason to go paid when the deck goes out to a client.',
        },
      },
      {
        q: {
          fr: 'Mes crédits non utilisés sont-ils perdus ?',
          ar: 'هل أرصدتي اللي ما استعملتهاش تتخسّر؟',
          en: 'Are my unused credits lost?',
        },
        a: {
          fr: 'Non sur les formules payantes : Gamma indique que les crédits se reportent jusqu’au double de votre quota mensuel. Au-delà, ils cessent de s’accumuler. Gamma ajoute que les crédits achetés restent valables un an après une résiliation.',
          ar: 'لا في الصيغ المدفوعة: Gamma تقول إلّي الأرصدة تتنقل حتى لضعف حصّتك الشهرية. وفوق هذا، تحبس تتراكم. وGamma تزيد تقول إلّي الأرصدة المشراة تبقى صالحة عام بعد الإلغاء.',
          en: 'Not on the paid plans: Gamma states that credits roll over up to double your monthly quota. Beyond that they stop accumulating. Gamma adds that purchased credits remain valid for a year after a cancellation.',
        },
      },
      {
        q: {
          fr: 'Puis-je publier sur mon propre domaine ?',
          ar: 'نجّم ننشر على نطاقي إنت؟',
          en: 'Can I publish to my own domain?',
        },
        a: {
          fr: 'À partir de Pro, que Gamma décrit comme permettant de publier jusqu’à dix sites multipages sur vos propres domaines, avec protection par mot de passe et statistiques détaillées. Ultra porte ce nombre à cent.',
          ar: 'من Pro، اللي Gamma توصفو على أساسو يخلّيك تنشر حتى عشرة مواقع متعدّدة الصفحات على نطاقاتك إنت، مع حماية بكلمة سرّ وإحصائيات مفصّلة. وUltra تطلّع العدد لمية.',
          en: 'From Pro, which Gamma describes as letting you publish up to ten multi-page sites to your own domains, with password protection and detailed analytics. Ultra raises that number to a hundred.',
        },
      },
      {
        q: {
          fr: 'La facturation est-elle par personne ?',
          ar: 'هل الفوترة بالشخص؟',
          en: 'Is billing per person?',
        },
        a: {
          fr: 'Oui. Gamma écrit que les abonnements sont par utilisateur, et donne l’exemple de deux utilisateurs sur Plus facturés le double. Dites-nous combien vous êtes au moment de la commande.',
          ar: 'إيه. Gamma تكتب إلّي الاشتراكات بالمستعمل، وتعطي مثال زوز مستعملين في Plus يتفوترو بالضعف. قلّنا قدّاش راكم وقت الطلب.',
          en: 'Yes. Gamma writes that subscriptions are per user, and gives the example of two users on Plus being billed double. Tell us how many of you there are when you order.',
        },
      },
    ],
  },
  'runway-ml': {
    checkedOn: '2026-12-29',
    sources: ['https://runway.com/pricing'],
    included: {
      fr: 'Runway annonce pour Standard 625 crédits par mois, jusqu’à trois projets, cinq générations en parallèle, l’agrandissement en 4K, 20 Go de stockage, et surtout l’absence de filigrane — ce que la plateforme écrit explicitement. Pro monte à 2 250 crédits, cinq projets, quinze générations en parallèle, l’agrandissement 4K sans limite, un kit de marque, un clonage de voix personnalisé et 100 Go de stockage, avec la possibilité d’acheter des crédits à tout moment. Un point à connaître avant de choisir : sur Standard comme sur Pro, Runway précise que les crédits non utilisés ne se reportent pas au mois suivant ; seul le plan Max en reporte, et pour un mois. Le coût en crédits de chaque modèle est publié à la seconde de vidéo produite.',
      ar: 'Runway تعلن في Standard 625 رصيد في الشهر، وحتى ثلاثة مشاريع، وخمس توليدات بالتوازي، والتكبير بـ4K، و20 ڤيڤا تخزين، وقبل كلّ شيء غياب العلامة المائية — وهذا تكتبو المنصّة صراحةً. وPro تطلع لـ2250 رصيد، وخمسة مشاريع، وخمسطاش توليدة بالتوازي، والتكبير 4K بلا حدّ، وكيت علامة، واستنساخ صوت مخصّص، و100 ڤيڤا تخزين، مع إمكانية شراء أرصدة في أيّ وقت. ونقطة لازم تعرفها قبل ما تختار: في Standard كيما في Pro، Runway تحدّد إلّي الأرصدة اللي ما تستعملهمش ما يتنقلوش للشهر الجاي؛ وخطّة Max برك هي اللي تنقّل، ولشهر واحد. وتكلفة كلّ نموذج بالأرصدة منشورة بالثانية من الفيديو المنتج.',
      en: 'For Standard, Runway announces 625 credits a month, up to three projects, five parallel generations, 4K upscaling, 20 GB of storage, and above all no watermarks — which the platform writes explicitly. Pro rises to 2,250 credits, five projects, fifteen parallel generations, unlimited 4K upscaling, one Brand Kit, one custom voice clone and 100 GB of storage, with the option to top up credits at any time. One point to know before choosing: on Standard as on Pro, Runway states that unused credits do not roll over to the next month; only the Max plan rolls them over, and for one month. Each model’s credit cost is published per second of video produced.',
    },
    faq: [
      {
        q: {
          fr: 'Y a-t-il un filigrane sur mes vidéos ?',
          ar: 'فمّة علامة مائية على فيديوهاتي؟',
          en: 'Is there a watermark on my videos?',
        },
        a: {
          fr: 'Runway écrit « sans filigrane » dès la formule Standard. C’est l’un des rares éditeurs de notre catalogue à l’affirmer noir sur blanc : pour CapCut, par exemple, la page ne dit rien et nous ne promettons donc rien.',
          ar: 'Runway تكتب «بلا علامة مائية» من صيغة Standard. وهي من الناشرين القلائل في كاتالوڤنا اللي يأكّدوها بالواضح: أمّا CapCut، مثلاً، صفحتو ما تقول حتى شيء وفما نوعدوش بحتّى شيء.',
          en: 'Runway writes "no watermarks" from the Standard plan onwards. It is one of the few publishers in our catalogue to state it plainly: for CapCut, for instance, the page says nothing and so we promise nothing.',
        },
      },
      {
        q: {
          fr: 'Mes crédits non utilisés se reportent-ils ?',
          ar: 'هل أرصدتي اللي ما استعملتهاش تتنقل؟',
          en: 'Do my unused credits roll over?',
        },
        a: {
          fr: 'Non sur Standard et sur Pro : Runway précise que les crédits ne se reportent pas. Seul le plan Max reporte les crédits inutilisés, et pour un mois seulement. Prévoyez donc votre mois en conséquence.',
          ar: 'لا في Standard وفي Pro: Runway تحدّد إلّي الأرصدة ما يتنقلوش. وخطّة Max برك هي اللي تنقّل الأرصدة اللي ما تستعملتش، ولشهر واحد برك. فخمّم في شهرك على هذا الأساس.',
          en: 'No on Standard and on Pro: Runway states that credits do not roll over. Only the Max plan rolls unused credits over, and for one month only. So plan your month accordingly.',
        },
      },
      {
        q: {
          fr: 'Combien de générations en même temps ?',
          ar: 'قدّاش من توليدة في نفس الوقت؟',
          en: 'How many generations at once?',
        },
        a: {
          fr: 'Runway annonce cinq générations en parallèle sur Standard et quinze sur Pro. Quand on itère sur un plan, c’est ce chiffre qui décide du temps passé à attendre.',
          ar: 'Runway تعلن خمس توليدات بالتوازي في Standard وخمسطاش في Pro. وكي تكون تعاود في لقطة، هذا الرقم هو اللي يحدّد الوقت اللي تقعد تستنّى فيه.',
          en: 'Runway announces five parallel generations on Standard and fifteen on Pro. When you are iterating on a shot, that figure is what decides how long you spend waiting.',
        },
      },
      {
        q: {
          fr: 'Puis-je utiliser les vidéos commercialement ?',
          ar: 'نجّم نستعمل الفيديوهات تجاريًا؟',
          en: 'Can I use the videos commercially?',
        },
        a: {
          fr: 'La page tarifaire de Runway ne dit rien des conditions de licence, ni pendant l’abonnement ni après. Nous ne l’affirmerons donc pas. Si l’usage commercial est décisif pour vous, lisez les conditions de Runway avant de commander : c’est le document qui fait foi.',
          ar: 'صفحة الأسعار متاع Runway ما تقول حتى شيء على شروط الرخصة، لا في الاشتراك ولا من بعدو. فما نأكّدوهاش. وكان الاستعمال التجاري حاسم بالنسبة ليك، اقرا شروط Runway قبل ما تطلب: هي الوثيقة اللي تعتمد.',
          en: 'Runway’s pricing page says nothing about licence terms, neither during the subscription nor after. So we will not claim it. If commercial use is decisive for you, read Runway’s terms before ordering: that is the document that counts.',
        },
      },
    ],
  },
  'factory-ai': {
    checkedOn: '2026-12-29',
    sources: ['https://factory.com/pricing'],
    included: {
      fr: 'Factory présente son plan Pro comme donnant, pour une personne, des agents de développement logiciel complets : l’application de bureau, la ligne de commande et le SDK, avec l’accès à l’ensemble des modèles. Au-dessus, l’éditeur vend du volume plutôt que des fonctions : Plus annonce environ cinq fois l’usage de Pro et Max environ dix fois, sans que la page chiffre ce que cet usage représente en valeur absolue. Les formules d’équipe ajoutent une facturation centralisée jusqu’à dix sièges, et les formules supérieures l’authentification unique, le provisionnement SAML et SCIM, la non-conservation des données et les journaux d’audit. Nous reprenons ici ce que Factory écrit sur sa page tarifaire, qui est servie depuis factory.com.',
      ar: 'Factory تقدّم خطّة Pro متاعها على أساسها تعطي، لشخص واحد، وكلاء تطوير برمجيات كاملين: تطبيق سطح المكتب وسطر الأوامر وSDK، مع الوصول لكلّ النماذج. وفوقها، الناشر يبيع حجم موش وظائف: Plus تعلن تقريبًا خمس مرّات استعمال Pro وMax تقريبًا عشر مرّات، بلا ما الصفحة تحسب شنوّة يمثّل هذا الاستعمال بالقيمة المطلقة. وصيغ الفرق تزيد فوترة مركزية حتى عشرة مقاعد، والصيغ الأعلى تزيد الدخول الموحّد وتزويد SAML وSCIM وعدم الاحتفاظ بالبيانات وسجلّات التدقيق. وإحنا ناخذو هنا اللي تكتبو Factory في صفحة الأسعار متاعها، اللي تتخدم من factory.com.',
      en: 'Factory presents its Pro plan as giving one person complete software development agents: the desktop app, the command line and the SDK, with full model availability. Above that, the publisher sells volume rather than features: Plus announces about five times Pro’s usage and Max about ten times, without the page putting a figure on what that usage is in absolute terms. The team plans add centralised billing for up to ten seats, and the higher plans add single sign-on, SAML and SCIM provisioning, zero data retention and audit logging. We report here what Factory writes on its pricing page, which is served from factory.com.',
    },
    faq: [
      {
        q: {
          fr: 'Qu’est-ce que Pro donne que le gratuit ne donne pas ?',
          ar: 'شنوّة يعطي Pro واللي المجاني ما يعطيهش؟',
          en: 'What does Pro give that free does not?',
        },
        a: {
          fr: 'Factory décrit le plan gratuit comme fonctionnant avec votre propre inférence, c’est-à-dire vos propres clés et votre propre facture de modèle. Pro inclut l’inférence et ouvre l’ensemble des modèles, avec l’application de bureau, la ligne de commande et le SDK.',
          ar: 'Factory توصف الخطّة المجانية على أساسها تخدم بالاستدلال متاعك إنت، يعني مفاتيحك إنت وفاتورة النموذج متاعك إنت. وPro فيها الاستدلال وتفتح كلّ النماذج، مع تطبيق سطح المكتب وسطر الأوامر وSDK.',
          en: 'Factory describes the free plan as running on your own inference — that is, your own keys and your own model bill. Pro includes the inference and opens all the models, with the desktop app, the command line and the SDK.',
        },
      },
      {
        q: {
          fr: 'Que veut dire « cinq fois l’usage de Pro » ?',
          ar: 'شنوّة تعني «خمس مرّات استعمال Pro»؟',
          en: 'What does "five times Pro’s usage" mean?',
        },
        a: {
          fr: 'Factory exprime ses plans supérieurs en multiples de Pro sans publier de plafond chiffré. Nous ne traduirons donc pas cela en nombre de requêtes ou de jetons : l’éditeur ne le fait pas, et un chiffre inventé ne vous aiderait pas à choisir.',
          ar: 'Factory تعبّر على خططها الأعلى بمضاعفات Pro بلا ما تنشر سقف برقم. فما نترجموهاش لعدد طلبات ولا رموز: الناشر ما يعملهاش، ورقم مخترع ما يعاونكش باش تختار.',
          en: 'Factory expresses its higher plans in multiples of Pro without publishing a numeric cap. So we will not translate that into a number of requests or tokens: the publisher does not, and an invented figure would not help you choose.',
        },
      },
      {
        q: {
          fr: 'Est-ce facturé par personne ?',
          ar: 'هل الفوترة بالشخص؟',
          en: 'Is it billed per person?',
        },
        a: {
          fr: 'Oui, Factory présente Pro, Plus et Max comme des formules par individu. La formule Teams ajoute une facturation centralisée jusqu’à dix sièges. Dites-nous combien vous êtes au moment de la commande.',
          ar: 'إيه، Factory تقدّم Pro وPlus وMax على أساسهم صيغ بالفرد. وصيغة Teams تزيد فوترة مركزية حتى عشرة مقاعد. قلّنا قدّاش راكم وقت الطلب.',
          en: 'Yes, Factory presents Pro, Plus and Max as per-individual plans. The Teams plan adds centralised billing for up to ten seats. Tell us how many of you there are when you order.',
        },
      },
      {
        q: {
          fr: 'L’abonnement est-il posé sur mon compte ?',
          ar: 'هل الاشتراك يتحطّ على حسابي؟',
          en: 'Is the subscription set up on my account?',
        },
        a: {
          fr: 'Oui, sur le vôtre, celui depuis lequel vous lancez l’agent sur vos dépôts. Vous nous donnez son adresse e-mail, jamais votre mot de passe, et jamais un jeton d’accès à vos dépôts.',
          ar: 'إيه، على حسابك إنت، اللي منّو تشغّل الوكيل على مستودعاتك. تعطينا بريدو الإلكتروني، موش كلمة سرّك أبدًا، ولا جوان وصول لمستودعاتك.',
          en: 'Yes, on yours, the one you run the agent on your repositories from. You give us its email address, never your password, and never an access token to your repositories.',
        },
      },
    ],
  },
  'freepik-premium': {
    /* Pas de paragraphe « ce qui est inclus » : freepik.com/premium répond 403 et sa page tarifaire comme son article d’aide redirigent vers magnific.com, un autre produit. Aucune caractéristique n’a pu être vérifiée. */
    checkedOn: '2026-12-29',
    faq: [
      {
        q: {
          fr: 'Combien de téléchargements par jour ?',
          ar: 'قدّاش من تنزيل في النهار؟',
          en: 'How many downloads a day?',
        },
        a: {
          fr: 'Nous ne donnerons pas de chiffre sans l’avoir lu chez Freepik. Sa page Premium répond 403 à la lecture automatique, et sa page tarifaire comme son article d’aide redirigent vers magnific.com, un autre produit. Consultez la page de Freepik, ou demandez-nous de la vérifier sur WhatsApp avant que vous ne payiez.',
          ar: 'ما نعطيوش رقم قبل ما نقراوه عند Freepik. صفحة Premium متاعو تجاوب 403 للقراءة التلقائية، وصفحة الأسعار متاعو وكذلك مقال المساعدة يوجّهو لـ magnific.com، منتج آخر. شوف صفحة Freepik، ولاّ اطلب منّا نتثبّتو منها على WhatsApp قبل ما تخلّص.',
          en: 'We will not give a figure without having read it at Freepik. Its Premium page answers 403 to automated reading, and its pricing page and help article both redirect to magnific.com, a different product. Check Freepik’s page, or ask us to verify it on WhatsApp before you pay.',
        },
      },
      {
        q: {
          fr: 'Puis-je utiliser les ressources pour un client ?',
          ar: 'نجّم نستعمل الموارد لحريف؟',
          en: 'Can I use the assets for a client?',
        },
        a: {
          fr: 'C’est une question de licence, et la licence de Freepik est le seul document qui fasse foi. Nous ne la résumerons pas de mémoire : lisez-la sur le site de Freepik avant de commander si l’usage commercial est décisif pour vous.',
          ar: 'هاذي مسألة رخصة، ورخصة Freepik هي الوثيقة الوحيدة اللي تعتمد. وما نلخّصوهاش من الذاكرة: اقراها في موقع Freepik قبل ما تطلب كان الاستعمال التجاري حاسم بالنسبة ليك.',
          en: 'That is a licence question, and Freepik’s licence is the only document that counts. We will not summarise it from memory: read it on Freepik’s site before ordering if commercial use is decisive for you.',
        },
      },
      {
        q: {
          fr: 'L’abonnement est-il sur mon compte ?',
          ar: 'هل الاشتراك على حسابي؟',
          en: 'Is the subscription on my account?',
        },
        a: {
          fr: 'Oui, sur celui que vous utilisez déjà, avec vos collections et votre historique de téléchargements. Vous nous donnez son adresse e-mail, jamais son mot de passe.',
          ar: 'إيه، على اللي راك تستعملو، بمجموعاتك وسجلّ التنزيلات متاعك. تعطينا بريدو الإلكتروني، موش كلمة سرّو أبدًا.',
          en: 'Yes, on the one you already use, with your collections and your download history. You give us its email address, never its password.',
        },
      },
      {
        q: {
          fr: 'Pourquoi ma carte est-elle refusée ?',
          ar: 'علاش بطاقتي مرفوضة؟',
          en: 'Why is my card declined?',
        },
        a: {
          fr: 'Le prélèvement se fait en devise, et une carte bancaire tunisienne ordinaire est à usage national : le paiement international y est désactivé par défaut. L’échec se produit souvent au renouvellement, en plein projet.',
          ar: 'الخصم يتعمل بالعملة الأجنبية، والبطاقة البنكية التونسية العادية للاستعمال الوطني: الخلاص الدولي فيها مطفي افتراضيًا. والفشل يصير غالبًا وقت التجديد، في وسط مشروع.',
          en: 'The charge is in foreign currency, and an ordinary Tunisian bank card is for domestic use: international payment on it is off by default. The failure often happens at renewal, in the middle of a project.',
        },
      },
    ],
  },
  'quillbot-premium': {
    /* Pas de paragraphe « ce qui est inclus » : quillbot.com et son centre d’aide répondent tous deux 403 à la lecture automatique. Aucune caractéristique n’a pu être vérifiée. */
    checkedOn: '2026-12-29',
    faq: [
      {
        q: {
          fr: 'Que débloque Premium exactement ?',
          ar: 'شنوّة يفتح Premium بالضبط؟',
          en: 'What exactly does Premium unlock?',
        },
        a: {
          fr: 'Nous ne l’écrirons pas ici : quillbot.com et son centre d’aide répondent tous deux 403 à la lecture automatique, donc nous n’avons rien pu vérifier chez l’éditeur. Posez-nous la question sur WhatsApp avant de payer et nous vous répondrons avec ce que nous savons, en disant ce que nous ignorons.',
          ar: 'ما نكتبوهاش هنا: quillbot.com ومركز المساعدة متاعو، الزوز يجاوبو 403 للقراءة التلقائية، فما نجّمنا نتثبّتو من حتى شيء عند الناشر. اسألنا على WhatsApp قبل ما تخلّص ونجاوبوك باللي نعرفوه، ونقولولك شنوّة ما نعرفوهش.',
          en: 'We will not write it here: quillbot.com and its help centre both answer 403 to automated reading, so we could verify nothing at the publisher. Ask us on WhatsApp before paying and we will answer with what we know, saying what we do not.',
        },
      },
      {
        q: {
          fr: 'Cela fonctionne-t-il en français et en arabe ?',
          ar: 'هل يخدم بالفرنسي وبالعربي؟',
          en: 'Does it work in French and Arabic?',
        },
        a: {
          fr: 'Les langues prises en charge figurent sur le site de QuillBot, que nous n’avons pas pu lire. Nous ne les listerons donc pas de mémoire. Vérifiez sur le site, ou dites-nous la langue de vos textes et nous regarderons avec vous.',
          ar: 'اللغات المدعومة موجودة في موقع QuillBot، اللي ما نجّمناش نقراوه. فما نسردوهمش من الذاكرة. تثبّت في الموقع، ولاّ قلّنا لغة نصوصك ونشوفو معاك.',
          en: 'The supported languages are on QuillBot’s site, which we could not read. So we will not list them from memory. Check on the site, or tell us the language of your texts and we will look with you.',
        },
      },
      {
        q: {
          fr: 'L’abonnement est-il posé sur mon compte ?',
          ar: 'هل الاشتراك يتحطّ على حسابي؟',
          en: 'Is the subscription set up on my account?',
        },
        a: {
          fr: 'Oui, sur le vôtre, avec vos documents et votre historique. Vous nous donnez son adresse e-mail, jamais son mot de passe : ce site n’a aucun champ de mot de passe.',
          ar: 'إيه، على حسابك إنت، بوثائقك وسجلّك. تعطينا بريدو الإلكتروني، موش كلمة سرّو أبدًا: هذا الموقع ما فيهش حتى خانة كلمة سرّ.',
          en: 'Yes, on yours, with your documents and your history. You give us its email address, never its password: this site has no password field.',
        },
      },
      {
        q: {
          fr: 'Pourquoi passer par vous ?',
          ar: 'علاش نعدّي عندكم؟',
          en: 'Why go through you?',
        },
        a: {
          fr: 'Parce que le prélèvement se fait en devise et qu’une carte bancaire tunisienne ordinaire est à usage national : le paiement international y est désactivé par défaut, logo Visa ou Mastercard compris. Vous payez en dinars, nous activons l’abonnement.',
          ar: 'خاطر الخصم يتعمل بالعملة الأجنبية والبطاقة البنكية التونسية العادية للاستعمال الوطني: الخلاص الدولي فيها مطفي افتراضيًا، حتى بشعار Visa ولاّ Mastercard. إنت تخلّص بالدينار، وإحنا نفعّلو الاشتراك.',
          en: 'Because the charge is in foreign currency and an ordinary Tunisian bank card is for domestic use: international payment on it is off by default, Visa or Mastercard logo included. You pay in dinars, we activate the subscription.',
        },
      },
    ],
  },
};
