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
};
