/* PORTFOLIO ASSISTANT: what a question is about.

   A question has a subject ("chats") and a frame around it ("did she work
   with …", "any experience in …", "а …?"). The frame is the same for every
   subject, so it is described once here and never decides the answer itself.

   SUBJECTS lists the nouns of each subject, the most specific first: "a mobile
   banking app" is about banking. A new subject needs one line here and an
   answer in data/assistant/answers.mjs.

     over  cases whose names use the same words: "admin panels" in general
           wins over the AI Management Platform
     home  the case that tells the story of the subject: "What was the problem
           with the chats?"
   Questions come normalised by matcher.js, with a space at both ends.       */
(function () {
  const PA = globalThis.PortfolioAssistant = globalThis.PortfolioAssistant || {};
  const POLLS = 'perlem-polls-reactions', PLATFORM = 'ai-management-platform', REDESIGN = 'multibank-main-screen';

  const SUBJECTS = [
    { id: 'chats', over: [POLLS], home: POLLS,
      en: /\b(group |school |class )?chats?\b(?!-?bot)|\bmessag(es?|ing)\b|\bmessengers?\b|\bcommunicat\S* between\b|\b(communication|conversational|conversation) (features?|tools?|products?|apps?|platforms?|interfaces?)/,
      ru: / чат(ы|а|у|е|ов|ам|ами|ах|ом|ик\S*)? | мессендж\S*| переписк\S*| сообщени\S*| (функци|инструмент|сервис|продукт)\S* (для )?(общени|коммуникаци)\S*| коммуникационн\S* (функци|сервис|продукт)\S*/ },
    { id: 'design3d', en: /\b3-?d\b|three-dimensional|cinema ?4-?d|\bblender\b/, ru: / 3-?[dд]\S*| тр[её]хмерн\S*|cinema ?4-?d/ },
    { id: 'motion', en: /\banimat\S*|\bmotion\b|\bvideos?\b|micro-?interactions?|after ?effects/, ru: / анимаци\S*| анимир\S*| моушн\S*| моушен\S*| видео\S*| ролик\S*| микроанимаци\S*/ },
    { id: 'mentoring', en: /\bjuniors?\b|\bmentor\S*|\bcoach\S*|\b(less experienced|younger) designers|\b(trained|training|taught|teach|teaches|teaching|onboard\S*)\b(?= (other|new|people|any|some|colleagues|designers|her|the team|team))/, ru: / джун\S*| наставни\S*| ментор\S*| (обуч(ала|ает|ать)|учила|учит)\S*(?= (ли |она )*(кого|люд|коллег|друг|нов|дизайн))/ },
    { id: 'freelance', en: /\bfreelanc\S*|\bself-employed\b|\bfor herself\b|\bprivate (clients|customers|orders)\b|\btilda\b/, ru: / фриланс\S*| (на|сама) себя | сайт\S* на заказ| тильд\S*/ },
    { id: 'negMarketing', en: /\bemails?\b(?= (design|campaign|newsletter|template))|\b(design|designed|made|create|created|make) (any |some )?(emails?|newsletters?|ads?|banners?|adverts?)\b|\badvertis\S*|\bad campaigns?|\bbanners?\b|newsletters?/, ru: / реклам\S*| рассылк\S*| баннер\S*| (для )?соцсет\S*/ },
    { id: 'visualComms', en: /graphic design|\bmarketing\b|\bvisual (design|communications?|identity)\b|\bpresentations?\b|\bpitch decks?\b|\bbranding\b|\billustrat(ions?|ing)\b/, ru: / маркетинг\S*| презентаци\S*| графическ\S*| айдентик\S*| брендинг\S*| визуальн\S* (коммуникаци|стил|дизайн|материал)\S*| иллюстраци\S*/ },
    { id: 'designSystems', en: /design systems?|(ui|component|components|pattern) (kits?|librar\S*)|\bcomponents?\b|design tokens?/, ru: / дизайн[ -]?систем\S*| (ui|юай)[ -]?кит\S*| (библиотек\S* )?компонент\S*/ },
    { id: 'admin', over: [PLATFORM], home: PLATFORM,
      en: /\badmin(istration|istrative|istrator)?s?\b( (panels?|interfaces?|tools?|systems?|consoles?|dashboards?))?|back-? ?office|\binternal (tools?|systems?|products?|platforms?)|\btools? for (employees|staff|internal use|the team|operators)|\bdashboards?\b|control panels?/,
      ru: / админ(к|ок |ск|истратор)\S*| админ[ -]?панел\S*| бэк-?офис\S*| внутренн\S* (инструмент|систем|сервис|продукт)\S*| дашборд\S*| панел\S* управлени\S*/ },
    { id: 'webAnalytics', en: /\b(web |product |google )?analytics\b/, ru: / (веб[- ]?)?аналитик(а|ой|у|е|и) / },
    { id: 'research', over: [REDESIGN],
      en: /\b(user |ux |customer |discovery )?research\b|\b(user |customer |in-depth )?interviews?\b|usability|\ba\/?b[ -]?test\S*|\b(talk|talks|talked|talking|spoke|speak) (to|with) (real |actual |the |her )?(users?|customers?|clients?)|\bdata-?(driven|informed)?\b|\bhypothes\S*|\bvalidat\S*|\b(with|on) (real |actual )?(users|customers)\b|\bcustomer development\b|\bsurveys?\b|\bdiscovery\b|\b(relies|rely) on (numbers|metrics|data)/,
      ru: / исследовани\S*| интервью | юзабилити\S*| [aа]\/?[bб][ -]?тест\S*| (общал|говорил|разговаривал)\S* с (реальн\S* )?(пользовател|клиент)\S*| (с|на) (реальн\S* )?пользовател(ями|ях) | каст-?дев\S*| (с )?данны(ми|х|е) | гипотез\S*| опрашива\S*| опрос(ы|ов|ами)? / },
    { id: 'ai', en: /\bai\b(-(powered|assisted|based|driven))?|artificial intelligence|\bllms?\b|\bchat-?bots?\b|machine learning|\bneural\b|chatgpt|\bgenerative\b|\bgpt\b/, ru: / (ии|ai)(-\S+)? | искусственн\S* интеллект\S*| нейросет\S*| нейронк\S*| chatgpt | чат-?бот\S*| машинн\S* обучени\S*| языков\S* модел\S*/ },
    { id: 'banking', tag: true, en: /(?<!multi)(?<!multi-)bank(s|ing)?\b|\bfin-?tech\b|\bfinanc(e|ial)\b|\bpayments?\b|\baccounts?\b/, ru: / (онлайн-|интернет-|нео)?банк(а|е|у|ом|и|ов|ах|овск\S*|инг\S*)? | финтех\S*| fin-?tech | финанс\S*| плат[её]ж\S*| счет(а|ами|ов|ах) / },
    { id: 'eduProducts', tag: true, en: /\bed-?tech\b|\beducation(al)? (products?|platforms?|apps?|tools?|services?|software|sector|industry|field)|\b(in|with) education\b|\bschools?\b|\be-?learning\b|\blearning (products?|platforms?|apps?|tools?|management)|\blms\b|\b(kids|children)\b|\bteachers?\b|\bstudents?\b/, ru: / эдтех\S*| едтех\S*| ed-?tech | образовательн\S*| (сфер\S* |област\S* )образовани\S*| школ(а|ы|е|у|ам|ами|ах)? | детей | учител\S*| ученик\S*| онлайн-?(обучени|курс|школ)\S*/ },
    { id: 'web', en: /\bweb(sites?| ?apps?| applications?| interfaces?| products?| platforms?| services?| design)?\b|\bdesktop\b|\bbrowser-based\b|\bsaas\b/, ru: / веб\S*| web\S*| десктоп\S*| (для|на) компьютер\S*| браузерн\S*/ },
    { id: 'mobile', tag: true, en: /\bmobile\b|\bios\b|\bandroid\b|\biphones?\b|\bnative apps?\b|\bsmartphones?\b/, ru: / мобил(ьн|к)\S*| ios | андроид\S*| android | айфон\S*| iphone | смартфон\S*| нативн\S* приложени\S*/ },
  ];

  /* Next to a subject, but not the same thing. A related topic in the knowledge base is no proof of these,
     so they have replies of their own: not confirmed, and what the closest confirmed experience is.
     near: the subject whose follow-ups fit. */
  const ADJACENT = [
    { id: 'nearLiveChat', near: 'chats',
      en: /\b(live|support|customer support|customer service|helpdesk|help desk|customer care) ?-?(chats?|messag\S*|widgets?)|\bchats? (support|widgets?)|\b(chats?|messag\S*)\b.* (for|with|in|to) (the |a |our )?(customer|client|user)?s? ?(support|service|care)\b|\b(help ?desk|call cent(er|re)|contact cent(er|re)|ticketing|support (tickets?|tools?|platforms?|portals?|agents?|desk))\b|\bcustomer (support|service|care)\b|\blive (support|help)\b/,
      ru: / (онлайн|лайв|live)[ -]?чат\S*| чат\S* (техподдержк|поддержк|с поддержк|для поддержк|службы поддержк|с оператор|для клиентск|на сайт)\S*| (техподдержк|техническ\S* поддержк|служб\S* поддержк|клиентск\S* (поддержк|сервис)|колл?-?[ -]?центр|контакт-?[ -]?центр|хелпдеск|тикет)\S*| поддержк\S* (клиент|пользовател|покупател)\S*/ },
    { id: 'nearChatbots', near: 'ai',
      en: /\bchat-? ?bots?\b|\bbots?\b|\b(virtual|conversational|digital) (assistants?|agents?|ai|bots?)\b|\bconversational (ui|ux|design)\b|\bchatgpt-?(like|style)/,
      ru: / чат-? ?бот\S*| бот(ы|а|ов|ами|ах|ом|у)? | (виртуальн|цифров)\S* (ассистент|помощник|бот)\S*| диалогов\S* (интерфейс|систем|агент|ии)\S*/ },
    { id: 'nearVoice', near: 'ai', en: /\bvoice[ -]?(assistants?|agents?|ai|bots?|interfaces?|ui|ux|user interfaces?|control\S*|based)\b|\balexa\b|\bsiri\b/, ru: / голосов\S* (ассистент|помощник|бот|интерфейс|управлени)\S*| (алис(а|у|ы|е)|siri|alexa) / },
    { id: 'nearCalls', near: 'chats',
      en: /\b(video|voice|audio)[ -]?(calls?|calling|chats?|conferenc\S*|messages?|messaging)\b|\b(phone|group) (calls?|calling)\b|\b(voip|telephony|video meetings?|webinars?|live ?stream\S*)\b/,
      ru: / (видео|аудио)[ -]?(звон|связ|чат|конференц|встреч)\S*| (голосов|видео)\S* (звонк|вызов|сообщени|чат)\S*| звонк\S*| вебинар\S*| стриминг\S*| телефони\S*/ },
    { id: 'nearModels', near: 'ai',
      en: /\b(train(ed|ing|s)?|fine-?tun\S*|develop(ed|ing|s)?|built|build|building|creat(ed|ing|e)|cod(ed|ing)|program(med|ming)?)\b.* (llms?|(ai|ml|language|machine learning|neural)( \S+)? (models?|networks?|algorithms?)|neural networks?|machine learning)|\b(machine learning|ml|ai|data) (engineer|engineering|scientist|science|development|developer)\b|\b(train(ed|ing|s)?|fine[ -]?tun\S*) (the |some |any |custom )?models?\b|\bdeep learning\b|\bcomputer vision\b|\bmachine learning\b/,
      ru: / (обуч|дообуч|разработ|разрабат|созда|писа|программир)\S*( \S+){0,2} (модел|нейросет|нейронн|llm|алгоритм)\S*| машинн\S* обучени\S*| data ?science | дата-?[ -]?(сайентист|сайенс)\S*| компьютерн\S* зрени\S*/ },
    { id: 'nearFinance', near: 'banking',
      en: /\b(trading|stock|broker\S*|invest(ing|ments?|or)?|wealth|crypto\S*|insur\S*|mortgages?|loans?|lending|credit (cards?|scoring)|pos terminals?|payment (gateways?|terminals?|processing|systems?|providers?)|acquiring|accounting|bookkeeping|tax(es)?|payroll|pension|budgeting|personal finance|(retail|consumer|private|investment|internet) bank\S*|neobanks?)\b(?=.*(app|apps|product|products|platform|platforms|interface|interfaces|experience|bank|service|services|tool|tools|project|projects|design)?)/,
      ru: / (инвестици|инвест|трейдинг|брокер|биржев|крипт|страхов|ипотек|ипотечн|кредит|займ|эквайринг|бухгалтер|налог|розничн|необанк|пенсионн)\S*| плат[её]жн\S* (шлюз|терминал|систем)\S*| личн\S* финанс\S*/ },
    { id: 'nearLearning', near: 'eduProducts',
      en: /\b(lms|learning management|corporate (training|learning|education)|universit(y|ies)|higher education|language learning|online courses?|course platforms?|moocs?|bootcamps?|test prep|exam prep|educational games?|learning games?)\b/,
      ru: / lms | (корпоративн|высш)\S* (обучени|образовани)\S*| (университет|вуз|институт)\S*| изучени\S* (\S+ )?язык\S*| онлайн-?[ -]?(курс|обучени|школ)\S*| (обучающ|образовательн|развивающ)\S* игр\S*/ },
    { id: 'nearBusinessSystems', near: 'admin',
      en: /\b(crms?|erps?|bi (tools?|systems?|dashboards?)|business intelligence|warehouse|inventory|logistics|supply chain|hr (systems?|platforms?|tools?|software)|procurement|cms|project management (tools?|software))\b/,
      ru: / (crm|erp|срм|црм|bi|cms|wms)(-\S+)? | (складск|логистическ|кадров)\S* (систем|сервис|продукт|платформ|учет)\S*| систем\S* (учета|управлени\S* (склад|персонал|проект))\S*/ },
    { id: 'nearDevices', near: 'mobile',
      en: /\b(smart ?watch(es)?|apple watch|watchos|wear os|wearables?|smart ?tvs?|tv (apps?|interfaces?)|car (interfaces?|dashboards?|apps?|displays?)|in-car|automotive|infotainment|kiosks?|vr|ar|xr|virtual reality|augmented reality|vision ?os|vision pro|smart home|iot)\b/,
      ru: / (смарт|умн\S* )-?час\S*| apple watch | (смарт|умн\S* )-?(тв|телевизор|дом)\S*| телевизор\S*| носим\S* устройств\S*| киоск\S*| (vr|ar|xr|вр)(-\S+)? | (виртуальн|дополненн)\S* реальност\S*| автомобильн\S* (интерфейс|приложени|экран)\S*| для (автомобил|машин|авто )\S*/ },
    { id: 'nearMobileCode', near: 'mobile',
      en: /\b(develop(ed|ing|s)?|cod(e|ed|ing)|program(med|ming)?|written|wrote)\b.* (mobile|ios|android|native|iphone)\b|\b(mobile|ios|android) (development|developer|coding|programming)\b|\b(swift(ui)?|kotlin|flutter|react native|jetpack compose)\b/,
      ru: / (разрабатыва|разработ|программир|кодил|писала код)\S* .*(мобильн|ios|android|андроид|айфон)\S*| (мобильн\S*|ios|android)[ -]?разработ\S*| (swift(ui)?|kotlin|flutter|react native) / },
    { id: 'nearDesignSystem', near: 'designSystems',
      en: /design systems?\b.* (from scratch|from zero|from the ground up|from nothing|alone|on her own|single-?handedly|by herself|herself)|\b(entire|whole|full|complete) design systems?|\b(found(ed)?|start(ed)?|launch(ed)?|establish(ed)?) (a|the|her own|any) (new )?design systems?/,
      ru: / дизайн[ -]?систем\S* .*(с нуля|с чистого листа|сама|в одиночку|самостоятельно|целиком|полностью) | (с нуля|целиком|полностью|сама|самостоятельно|в одиночку|всю|целую) .*дизайн[ -]?систем\S*/ },
    { id: 'nearThreeD', near: 'design3d',
      en: /\b(3-?d|three-dimensional)\b.*\b(games?|characters?|printing|print|vr|architect\S*|sculpt\S*|rendering|product (renders?|visuali\S*)|modell?ing|modell?er|artist)\b|\b(games?|characters?|vr)\b.* 3-?d\b|\b(unity|unreal|blender|maya|houdini|zbrush|3ds max)\b/,
      ru: / (3-?[dд]|тр[её]хмерн)\S*.* (игр|персонаж|печат|архитектур|моделировани|моделлер|скульпт|рендер)\S*| 3-?[dд]-?(печат|моделировани|моделлер|художни|персонаж)\S*| (unity|unreal|blender|блендер\S*|maya|houdini|zbrush) / },
    { id: 'nearBrand', near: 'visualComms',
      en: /\blogos?\b|\bpackag\S*|\bprint(ed)?\b|\brebrand\S*|\bbrand (guidelines|books?|strategy)|\bbrands? from scratch|\b(create|created|build|built|develop|developed|design|designed) (a |any |the |some )?(whole |full |complete |entire )?brands?\b/,
      ru: / логотип\S*| лого | упаковк\S*| полиграфи\S*| ребрендинг\S*| брендбук\S*| бренд(ы|а|ов)? (с нуля|целиком)| (создавала|разрабатывала|делала|проектировала) бренд\S*/ },
    { id: 'nearResearchMethods', near: 'research',
      en: /\b(eye[ -]?tracking|diary stud(y|ies)|card sorting|tree test(s|ing)?|ethnograph\S*|focus groups?|field stud(y|ies)|conjoint|jobs[ -]to[ -]be[ -]done|jtbd|heat ?maps?|kano)\b/,
      ru: / (айтрекинг|ай-трекинг|eye[ -]?tracking|jtbd|этнографи\S*|дневников\S* исследовани\S*|карточн\S* сортировк\S*|фокус-?[ -]?групп\S*|теплов\S* карт\S*|полев\S* исследовани\S*) / },
    { id: 'nearTeaching', near: 'mentoring',
      en: /\b(lectur\S*|(taught|teach|teaches|teaching|ran|run) (a |an |any |at |in |design |ux |some )*(courses?|class(es)?|universit\S*|schools?|workshops?|bootcamps?|design)\b|(public )?speaker at|conference (talks?|speaker))/,
      ru: / (преподава|лекци|лектор)\S*| (вела|ведет|проводила) (\S+ )?(курс|мастер-?класс|воркшоп|лекци)\S*| выступа\S* на конференци\S*/ },
  ];
  // Products and companies of others: knowing the subject doesn't mean having worked on them.
  const BRANDS = /\b(whatsapp|telegram|slack|intercom|zendesk|discord|viber|wechat|(facebook|fb) messenger|(microsoft|ms) teams|zoom|sberbank|sber|tinkoff|t-bank|alfa-?bank|revolut|monzo|n26|paypal|stripe|klarna|duolingo|coursera|udemy|moodle|google classroom|khan academy|skyeng|salesforce|hubspot|sap|openai|chatgpt|gemini|copilot|material design|fluent)\b| (ватсап|вотсап|телеграм|слак|вайбер|дискорд|сбер|тиньк|альфа-?банк|т-банк|райффайзен|скайэнг|фоксфорд|битрикс)\S*/;

  // Asking whether, what or how much she did. "How did she …?" is a question about a story, not about experience.
  const ASKS = [
    /^(?!.*\b(how (did|was|were)|why)\b).*(\b(she|she's|marina|marina's|her|hers)\b|\bexperienced?\b|\bbackground in\b|\bfamiliar\b|\bworked (on|with|in)\b|\bportfolio\b)|^ (any|some) |\bwe('re| are| need| build| have)\b/,
    /^(?! (почему|зачем) | как .*(ла|лась|ло) ).*( (она|марин\S*|ее|нее|ней|ей) | опыт\S* | портфолио | (работала|проектировала|делала|умеет|занималась|создавала|участвовала) )| (нам|у нас|мы) /,
  ];
  // What may stay around a subject in a short question: "And chats?", "Chat experience", "а с чатами?"
  const FILLER = new Set(`and or what about how so ok okay also then any some a an the to in on with for of at from her she marina marina's is are there has have did does do done work works worked working experience experienced product products app apps application applications feature features interface interfaces tool tools design designs designed designing designer ux ui please tell me show see more stuff portfolio example examples things project projects case cases part side software
    а и или что насчет как по с со в во на над о об про для у ли есть был была были она ее ней нее марина марины марине опыт опыта опытом работа работы работала работу делала делает проектировала проектирование проектирования создавала занималась умеет продукт продукты продуктов приложение приложения приложений функция функции функций интерфейс интерфейсы интерфейсов инструменты дизайн дизайна проект проекты проекта кейс кейсы портфолио пример примеры примеров покажи расскажи еще тоже ну какие какой какая каким какими можешь пожалуйста`.split(/\s+/));

  const rules = (subject) => [subject.en, subject.ru];
  const about = (subject, q) => rules(subject).some((rule) => rule.test(q));
  // One at a time, because neighbours share a space.
  const without = (subject, q) => rules(subject).reduce((text, rule) => {
    while (rule.test(text)) text = text.replace(rule, ' | ').replace(/ +/g, ' ');
    return text;
  }, q).replace(/\|/g, ' ');

  PA.subjects = {
    adjacent: (q) => ADJACENT.find((topic) => about(topic, q)) || null,
    // "nearChats" is the general reply next to "chats"; the topics above name their own subject.
    nearOf: (id) => ADJACENT.find((topic) => topic.id === id)?.near || (/^near[A-Z]/.test(id) && SUBJECTS.find((s) => `near${s.id[0].toUpperCase()}${s.id.slice(1)}` === id)?.id) || null,
    nearId: (id) => `near${id[0].toUpperCase()}${id.slice(1)}`,
    brand: (q) => BRANDS.test(q),
    split: (subject, q) => { const found = rules(subject).map((rule) => rule.exec(q)).find(Boolean); return [q.slice(0, found.index), ` ${q.slice(found.index + found[0].length)}`]; },
    find: (q) => SUBJECTS.find((subject) => about(subject, q)) || null,
    asks: (q) => ASKS.some((rule) => rule.test(q)),
    bare: (subject, q) => !/^ what (did|was|were) (the|a) /.test(q) && without(subject, q).split(/[\s/]+/).every((word) => !word || FILLER.has(word) || SUBJECTS.some((other) => about(other, ` ${word} `))),
    knows: (word) => SUBJECTS.some((subject) => about(subject, ` ${word} `)),
  };
})();
