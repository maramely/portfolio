/* PORTFOLIO ASSISTANT: finds the prepared answer for a typed question.

   match(question, { page, last }) returns "topic", "case-slug:facet",
   "tag:FinTech", "more", "fallback" (about Marina, but no answer) or
   "offTopic" (not about her work). page: the open case, last: the case
   the previous answer was about.

   Plain keyword rules, checked in order: English, then Russian. The question
   is lower-cased, ё becomes е, punctuation becomes a space, and it always
   starts and ends with a space, so " гид" means "a word that begins with гид"
   (\b does not work with Cyrillic).

   The order of a decision: a case or a precise topic named in the question,
   then its subject (subjects.js), and only then general words such as
   "worked", "experience" or "projects".                                     */
(function () {
  const PA = globalThis.PortfolioAssistant = globalThis.PortfolioAssistant || {};
  const REDESIGN = 'multibank-main-screen', MVP = 'multibank';

  const CASES = [
    [REDESIGN, /multi-?bank.*(redesign|main screen|\ba\/?b\b)|(redesign|main screen|\ba\/?b test).*multi-?bank|main screen|\bthe redesign\b|\ba\/?b[ -]?test/,
      /мультибанк.*(редизайн|главн\S* экран)|(редизайн|главн\S* экран).*мультибанк|главн\S* экран| [aа]\/?[bб][ -]?тест/],
    [MVP, /multi-?bank|\bmvp\b|retention|support requests/, /мультибанк|удержани|обращени\S* в поддержк/],
    ['perlem-ai-review', /\b(ai|assignment|homework|teacher)\S*( \S+)? (review|pre-?check|grading|checking)|review.*(assignment|teacher)|perlemis|grading|teachers?.*\bai\b|\bai\b.*teachers?/,
      /(ии|ai)[ -]?(проверк|ассистент\S* для)|проверк\S* (домашн|задани|работ)|проверк.* (ии|ai) | (ии|ai) .*проверк|перлемид|учител.* (ии|ai) | (ии|ai) .*учител/],
    ['ai-management-platform', /\bai (management|admin)|management platform|admin panel|token limits?|\bai limits?|overlapping limits/,
      /управлени\S* (ии|ai) |админ[ -]?панел|админк| лимит|(ии|ai)[ -]админ/],
    ['perlem-student-statuses', /\bstatus(es)?\b|deadline|diagnostic|student assignment/, / статус|дедлайн|диагностическ| срок\S* (сдачи|задани|было)/],
    ['design-system-contribution', /progress bar|pagination|bottom sheet|floating action|\bfab\b|design system contribution|design system.*\bagent\b|(which|what) (design system )?components|rules.*components/,
      /пагинац|прогресс-?бар|(ии|ai)[ -]?агент.*(дизайн|работает)|дизайн[ -]систем.*агент|развити\S* дизайн[ -]систем|каки\S* компонент|правил\S* .*компонент/],
    ['perlem-polls-reactions', /\bpolls?\b|\breactions?\b|emoji|school chats?|class chats?/, / опрос\S* и реакц| реакци[йияю] | эмодзи|голосовани|школьн\S* чат| опрос\S* в чат|устроен\S* опрос/],
    ['guide-you', /guide ?you|touris|tour guide/, / гид(ы|ов|а|ам|ами)? |турист/],
    ['neg-app', /\bneg app|education app|\bcourse app/, /приложени\S* (neg |для (курс|обучен|образован))/],
  ];
  const GAPS = [
    /salar|(hourly|daily|day|her) rates?\b|compensation|\bpay\b|how much (does|would|do)|notice period|availab|relocat|\bvisa\b|remote|hybrid|on-?site|time ?zone|where (does|is) (marina|she|he|they) (live|based|located|from)|location|references?\b|speak|what languages|english level|weakness|hobb|open to work|looking for/,
    /зарплат|оклад| ставк|сколько (стоит|она (хочет|получает)|марина (хочет|получает))| доход|ожидани\S* по|готова ли|когда (она |марина )?(может|сможет|готова) (выйти|начать|приступить)|релокац|переезд|переехать| виз[аыу] |удаленн|удаленк| офис|гибрид|часов\S* пояс|сколько (ей|марине) лет|возраст| замужем| дет(и|ей) |где (она |марина )?(живет|находится)|город|локаци|рекомендаци|язык|английск|слабы\S* сторон|недостатк| хобби|увлечени|ищет работу/,
  ];
  const TOPICS = [
    ['demo', /are you (an? )?(chat-?bot|ai|real|bot|human|marina|chatgpt|claude|llm)|prepared answers?|this (chat|demo|assistant|bot)|who are you|(is this|are these).*(real|ai|generated)|how (does|do) (this chat|you) work|what can (you|i) (do|ask|help)|^ help $|privacy|my (data|questions?)/,
      / ты (кто|бот|робот|марина|человек|настоящ|ии |ai |claude|chatgpt)| вы (кто|бот|робот|марина|человек|ии |ai )|кто ты|это (бот|ии |ai |чат|настоящ)|этот (чат|бот|ассистент)|кто .*(отвечает|пишет) .*чат|что ты (умеешь|можешь)|чем (ты )?(можешь )?помо(чь|жешь)|^ помощь |конфиденциальн|мои (данные|вопросы)/],
    // Formal management, mentoring and leading design are three different answers.
    ['directReports', /direct reports?|report(s|ed|ing)? (directly )?to (her|marina)|subordinate|(people|line|team) manag|\bmanag(e|ed|es|ing)\b.*\b(teams?|people|designers|staff)\b|\b(led|lead|leading|ran|run)\b (a|the|her|own|any|design)?( \S+)? ?(teams?|people|designers)\b|performance reviews?|\bhir(ed|ing|e) (new |other |any )?(designers|people|staff)|(she|marina) (ever )?hired?\b/, /подчинен|(руковод|управл|возглавл|вела |вести )\S*( \S+)* (команд|людьми|дизайнер|сотрудник|отдел)|опыт найма|(нанимала|собеседовала)|перформанс|оценк\S* сотрудник/],
    ['mentoring', /knowledge sharing|shar(e|ed|es|ing) (her )?(knowledge|experience|workflow)|(she|marina)\b.* (teach|teaches|taught)\b|mentor|coach(ed|ing)?\b|\bjuniors\b|(junior|new|other) designers|onboard.*(designer|colleague|team|junior|people|newcomer)|(she|marina|her).* onboard(ed|ing)?\b(?! (flow|screen))/, /(дели|обмен)\S* .*(знани|опыт)|ментор|наставни|джун(ов|ам|ами|иор(ов|ам|ами))|новичк|(новы|младш|други)\S* дизайнер|(обуча|учил|помогал)\S* .*(дизайнер|коллег)|(онбординг|адаптац)\S* .*(дизайнер|сотрудник|команд|коллег)|(она|марин\S*|нее) .*онбординг/],
    ['vtbOther', /(besides|other than|apart from|beyond|outside( of)?|except( for)?|aside from|in addition to|not) .*multi-?bank|(what|anything) else .*\bvtb\b|\bother (work|projects|areas|parts|things|tasks|features) .*\bvtb\b|government support|welcome screen|notification banners?|services section/, /(кроме|помимо|не считая|не только) .*мультибанк|(что|чем|над чем) еще .* в (банке )?втб|друг\S* (задач|раздел|проект|част)\S* .*втб|господдержк|приветственн\S* экран|баннер\S*[ -]уведомлен|раздел\S* (сервис|услуг)/],
    ['vtbDesignSystem', /design systems?.*\bvtb\b|\bvtb\b.*design system|(she|marina|design(ed)?|draw|creat(e|ed)) .*\bicons\b/, /дизайн[ -]?систем.* втб | втб .*дизайн[ -]?систем|(она|марина|рисовала|создавала|делала) .*иконк/],
    ['vtbTeam', /\bteam\b.*\bvtb\b|\bvtb\b.*\bteam\b/, /команд.* втб | втб .*команд/],
    ['perlemAi', /(\bai\b|\bllm).*(experiment|initiative)|(experiment|initiative)\S* .*\bai\b|\bai\b .*(with|and) (her )?colleagues/, /(ии|ai) .*(эксперимент|инициатив)|(эксперимент|инициатив)\S* .*(ии|ai) /],
    ['perlemOther', /(what|anything) else .*\bperlem\b|other (work|tasks|things|responsibilities|duties) .*\bperlem\b|(besides|apart from|other than|in addition to|beyond) (her )?(product design|main|core)|landing pages?|marketing(?! (design|material|experience|asset|work))/, /(что|чем|над чем) еще .* perlem|друг\S* (задач|обязанност)\S* .* perlem|(кроме|помимо) (продуктов|основн)|лендинг|маркетинг(?!ов)/],
    ['workPwc', /\bpwc\b|pricewaterhouse/, /пвс|прайсвотерхаус/],
    ['workNovamedica', /nova ?medica|rusnano/, /нова ?медик|роснано/],
    ['employmentGaps', /\b(gaps?|breaks?)\b.*\b(employment|career|work|resume|cv|jobs)\b|\b(employment|career|work|resume|cv)( history)? (gaps?|breaks?)\b/, /(пробел|перерыв|пауз|разрыв)\S* .*(карьер|работ|стаж|резюме|опыт|труд)|(карьер|работ|стаж|резюме|опыт)\S* .*(пробел|перерыв|пауз|разрыв)/],
    ['freelance', /freelanc|(in|between|from|during) (2018|2019)\b|\btilda\b|multi-?page/, /фриланс|(в|с|между) (2018|2019) |тильд|многостраничн/],
    ['toDesign', /(transition|switch|mov(e|ed)|g[eo]t|c[oa]me|chang)\S* .*(in)?to (product |ux |web )?design\b|bec(a|o)me an? .*designer|career change|chang\S* careers?/, /(приш|переш|попал|переход)\S* в .*дизайн|стала .*дизайнер|смен\S* професси/],
    ['beforeDesign', /before (becoming|she became|she was a designer|design\b|moving|switching|ux)|work(ed)? outside (of )?(product )?design|non-?design (jobs?|work|experience|roles?)|(early|earlier) career/, / до (дизайна|того как стала)|до прихода в дизайн| вне (продуктового )?дизайна|(не связан|кроме дизайна работал)|ранн\S* карьер/],
    ['designEducation', /netology|graduation project|(design|ux\S*) (education|degree|courses?|training|diploma)|(studied|study) .*design/, /нетологи|дипломн\S* проект|(дизайн|ux)\S* .*(образовани|курс)|образовани\S* .*дизайн|училась .*дизайн|защи\S* диплом/],
    ['soleDesigner', /^(?!.*\b(project|case)\b).*\b(only|sole|solo|single) designer\b/, /^(?!.*(проект|кейс)).*(единственн\S* дизайнер|одна дизайнер)/],
    ['antipoffProjects', /(what|anything) else .*antipoff|other (projects|work|products) .*antipoff|(film|video) editors|(besides|apart from|other than) guide you/, /(что|чем|над чем) еще .*(antipoff|антипо)|друг\S* (проект|продукт|задач)\S* .*(antipoff|антипо)|монтажер|(кроме|помимо) guide you/],
    ['separateDev', /(separate|external|outsourced?|outside) (dev|development|engineering) team|(separate|external) developers/, /(отдельн|внешн|сторонн)\S* (команд\S* разработ|разработчик)/],
    ['webAnalytics', /\banalytics\b/, /веб[- ]?аналитик|(с|в|опыт) аналитик(ой|е)/],
    ['negMarketing', /marketing (design|materials?|experience|assets?|work)|newsletters?|social media|youtube|\bbanners?\b/, /маркетингов|рассылк|соцсет|youtube|ютуб|баннер/],
    ['perlemProducts', /cross-?platform|multi-?(platform|role)|(design|work|experience)\S* .*(multiple|different|several|many|various) (user )?(roles|platforms|products)|which perlem products|products .*\bperlem\b|\bparents?'? app|for parents\b|tablet (interface|app|design)|(other|several|across|multiple) product teams/, /кросс-?платформ|(проектир|опыт|работа)\S* .*(разн|нескольк)\S* (рол|платформ|продукт)|продукт\S* .*perlem|приложени\S* .*родител|для родител|(для|на) планшет|планшетн|(друг|нескольк|разн)\S* продуктов\S* команд/],
    ['perlemAreas', /project-based learning|group monitoring|kindergarten|student profile|(educational|learning) (workflows|processes)|(she|marina)\b.* design.* for (teachers|students)/, /проектн\S* (обучени|деятельност)|мониторинг|детск\S* сад|воспитател|профил\S* ученик|(образовательн|учебн)\S* (процесс|сценари)|(она|марина) .*для (учител|ученик)/],
    ['mobile', /mobile (app |ux |ui )?(design )?experience|experience .*\bmobile\b|mobile design/, /опыт\S* .*(?<!авто)мобильн|(?<!авто)мобильн\S* дизайн/],
    ['design3d', /\b3-?d\b|cinema ?4-?d|\bc4d\b/, / 3-?[dд]|cinema ?4|синема ?4|трехмерн/],
    ['motion', /after ?effects|motion (design|graphic)|\bvideos?\b|(experience|she|marina|her|skills?)\b.*\b(motion|animat)/, /моушн|моушен|motion|видео|(опыт|она|марин\S*|нее) .*анимац|афтер ?эффект/],
    ['visualComms', /visual communication|communication design|graphic design|\bpresentations?\b|internal communication|invitations?\b|telegram posts?|\bbranding\b|(visual|design) materials|public talks/, /визуальн\S* (коммуникац|материал)|графическ\S* дизайн|презентац|приглашени|(внутренн|корпоративн)\S* коммуникац|соцсет| пост(ы|ов|ами)? |брендинг/],
    ['intro', /(good|right|strong|great) (fit|match|candidate)|suitable|\bsuit\b/, /подойдет|подходит|годится/],
    ['intro', /why (should|would|hire)|senior|seniority|what level|makes her|stand out|different from/, /почему.*(нанять|взять|она)|отличается|уровень|сеньор|senior|грейд/],
    ['workPerlem', /(current|present) (job|role|position|company|employer)|work(s|ing)? (now|currently|at the moment)|currently work/, /сейчас работает|работает сейчас|текущ\S* (мест|работ|должност)|нынешн/],
    ['contact', /contact|e-?mail|linkedin|telegram|whatsapp|\breach\b|get in touch|phone|\bhire\b|\bcv\b|resume|résumé/, /контакт| почт|связаться|написать (ей|марине)|телефон|телеграм|ватсап|вотсап|линкедин|нанять|резюме| cv /],
    ['sideProjects', /side project|features? map|magic board|whiteboard|independent|personal project|pet project|(built|build) with (ai|agents)|\bcode\b|coding|vibe/, /пет-?проект|личны\S* проект|самостоятельны\S* проект|карт\S* фич|онлайн-доск|создала с (ии|ai)|вайб|кодит|программир| код /],
    ['negWebsite', /wordpress|web(site)? development|(build|built|develop(ed)?|made?) .*\bwebsites?\b|\bseo\b|(neg|netherlands|school).*website|website.*(neg|netherlands|school)/, /вордпресс|wordpress|веб[- ]?разработк|(дела|собира|собра|созда|разрабат)\S* .*сайт|сайт\S* (школы|neg)|(neg|школ).* сайт/],
    ['education', /degree|universit|studied|\bstudy\b|netology|diploma|\beducation(al)?\b(?! (group|product|platform|app|tech))/, /образовани|диплом|университет|нетологи|училась|учеб|окончила|закончила|курсы/],
    ['workNeg', /netherlands|\bneg\b/, /нидерланд| neg /],
    ['workAntipoff', /antipoff/, /antipoff|антипов|антипоф/],
    ['designSystems', /design systems?|component|ui kit|tokens?\b/, /дизайн[ -]?систем|компонент|ui[ -]?кит/],
    ['collaboration', /developer.*\bvtb\b|\bvtb\b.*developer/, /разработчик.* втб | втб .*разработчик/],
    ['workVtb', /\bvtb\b/, / втб | vtb /],
    ['workPerlem', /\bperlem\b(?!:)/, / perlem | перлем /],
    ['tag:FinTech', /fin-?tech|\bbank|financ|\bsmes?\b/, / fin-?tech|финтех| банк|финанс/],
    ['tag:EdTech', /ed-?tech|school|teacher|student/, / ed-?tech|эдтех|едтех|школ|учител|ученик/],
    ['tag:Travel', /travel/, /travel|путешестви|туризм/],
    ['tag:B2C', /\bb2c\b/, / b2c /],
    ['tag:B2B', /\bb2b\b/, / b2b /],
    ['tag:Mobile', /mobile|\bios\b|android/, /(?<!авто)мобильн| ios |андроид/],
    ['ai', /\bai\b|artificial|\bllm|claude|agents?\b|machine learning|prompt/, / (ии|ai) | (ии|ai)-|искусственн|нейросет| агент|claude|промпт/],
    ['collaboration', /developer|engineer|collaborat|hand-?off|cross-functional|(product|project) managers?|product owner|stakeholder|teamwork/, /разработчик|взаимодейств|кросс-функц|стейкхолдер|продакт|переда\S* .*разработ|работает (в|с) команд/],
    ['leadership', /leadership|\blead\b|\bled\b|manager/, /лидер|руковод|тимлид| лид(ом)? /],
    ['tools', /\btools?\b|\bstack\b|figma|software|miro|jira|cursor|photoshop/, /инструмент| стек |figma|фигм|программ| miro | jira |photoshop|фотошоп/],
    ['research', /research|interview|usability|user test|hallway|survey|\btest(s|ing|ed)?\b/, /исследова|интервью|юзабилити|тестир| тест| опрос/],
    ['impact', /impact|result|metric|outcome|achiev|success|\bbest (work|case|project)|strongest|proud/, /результат|метрик|достижени|успех|успешн|лучш\S* (проект|кейс|работ)|сильн\S* (проект|кейс)|заметн|влияни|гордит/],
    ['skills', /skills?\b|strengths|good at|speciali|expertise|competenc/, /навык|умеет|сильны\S* сторон|компетенци|экспертиз|специализ|(hard|soft)[ -]?skill|(хард|софт)[ -]?скил/],
    ['projects', /case stud|what .*(products?|things) .*(she|marina)|\bprojects?\b|portfolio|show.*work|\bcases\b/, /кейс|проект(?!ир)|портфолио|покажи.*работ/],
    ['intro', /industr|overview/, /индустри|сфер[аы]|отрасл/],
    ['experience', /experience|worked|career|compan(y|ies)|\bjobs?\b|background|years|employ/, / опыт|работала|карьер|компани|место работы|места работы|сколько лет|стаж/],
    ['process', /process|approach|method|workflow/, /процесс|подход|метод|как (она |марина )?работает/],
    ['intro', /about (marina|yourself|you|her|him|them)\b|who is (marina|she)|introduc|30[ -]second|summary/, /(о|про) (марин|себе|себя|ней|нее)|кто (такая|она|это)|марина ткаченко|коротко|вкратце|30 секунд/],
  ];
  const FACETS = [
    ['results', /result|outcome|impact|metric|achiev|success|did it work|how did .*\bgo\b|what did .*(find|show)|findings|\ba\/?b[ -]?test|\blive\b|launch|shipped|retention|support requests|improve|conversion/,
      /результат|итог|метрик|достиг|успех|успешн|сработал|чем (все )?(закончил|кончил)|что показал|запущен|запуст|запуск|релиз| проде|цел[ьи] (достиг|выполн)|удержан|в поддержк|улучшил|конверси/],
    ['role', /\brole\b|\bposition\b|job title|work(ed)? with\b|\bteam\b|responsib|who worked|\b(alone|by herself|on her own|single-handedly)\b|how many (people|developers|designers)|what did (marina|you|she|he|they) do\b/,
      / рол[ьи] |должност|команд|отвечала|ответственност|кто (еще )?(работал|участвовал)|сколько человек|что (делала|сделала) (она|марина)|что (она|марина) (делала|сделала)|чем (она|марина) занималась|вклад| в одиночку | сама (это )?(делала|проектировала|придумала)| одна (делала|проектировала|работала)|(делала|проектировала|работала) (это |над этим )?(одна|сама) /],
    ['challenge', /problem|challenge|\bhard(est)?\b|difficult|\bwhy (was|did|were|is) (it|this|that|the|you|marina)\b|\bgoals?\b|pain point|solve/,
      /проблем|задач| цел[ьи] |зачем|почему|трудност|сложн|боли /],
    ['process', /process|\bresearch|interview|decision|solution|approach|\btest(s|ed|ing)?\b|how (was|is|were|did|does) .*(design|work|built|made|decide)/,
      /процесс|исследова|интервью|решени|подход| тест|как (она |марина )?(проектировал|делал|работал|проходил|шла|создавал)|этап/],
    ['overview', /tell me more|what (is|was) (it|that|this)|about (it|that|this)\b|summar|what'?s (it|this)|overview/,
      /расскажи|подробн|что это|о чем|(о|про) (нем|него|этом|это) |кратко|суть/],
  ];
  // Topics that can also be a question about the case in question.
  const SHARED = ['research', 'impact', 'process', 'tag:EdTech', 'tag:FinTech', 'tag:Mobile', 'designSystems', 'projects', 'experience'];
  const WIDE = [
    /\bb2b experience|\bexperience\b|usually|overall|in general|across|(biggest|best|most) (project|case|work|impact|result|achiev)|which projects|(other|her|your|more|all) (projects|cases|work)|how (does|do) (marina|you|she|he|they)\b|\bher (design )?process/,
    / опыт|обычно|в целом|вообще|(сам\S*|больш\S*) (заметн|больш|лучш|сильн|успешн)|каки\S* проект|(друг\S*|все|ее|еще|остальн\S*) (проект|кейс|работ)|как (она|марина) (проводит|использует|работает|проектирует)|ее процесс/,
  ];
  // Words that point at the open case, however the rest is phrased.
  const HERE = [
    /\b(there|here)\b|\b(this|that|the) (project|case|app|page|company|job|team|product|place|employer)\b/,
    / (здесь|тут|там) | (этот|этом|этого|этому|эта|этой|эту) (проект|кейс|приложени|компани|продукт|работ|сервис)/,
  ];
  const WHEN = [/\bwhen\b|(what|which|how many) (years?|months?)|how long|\bdates?\b|\bperiod\b/, / когда |в каком году|в каки\S* год|сколько (времени|длил|месяц|лет)|сколько (она |марина )?(здесь |там |тут )?(про)?работа|как (долго|давно)| срок[иа]? | период|даты/];
  const WORK = [
    /\bwork(s|ed|ing)?\b(?! on\b)|\bemploy|\bjoin|\bstart(ed)? (at|in|there|here|with)\b|\bleave\b|\bleft\b|\bjob\b|\bstay|\bhired\b|\b(was|were|been|is|be) ((she|he|they|you|marina) )?(there|here|at|with)\b/,
    / (про)?работа(ла|ет|ть) (?!над)|устроилась|пришла|ушла| была (там|здесь|тут|в)|уволи/,
  ];
  // The whole career, asked for in so many words.
  const CAREER = [
    /career|(work|employment|job) history|(all|other|previous|past|full|every).*(jobs?\b|compan|roles|employers)|where (has|have|else|did) (marina|she|he|they|you) (else )?work/,
    /карьер|истори\S* работы|трудов|(все|друг\S*|предыдущ\S*|прошл\S*|прежн\S*).*(компани|мест\S* работы|должност|работодател)|где (она |марина |еще |раньше )*работа/,
  ];
  const COMPANIES = [['VTB', /\bvtb\b/, / втб /, 'workVtb'], ['Perlem', /\bperlem\b/, / перлем /, 'workPerlem'], ['Antipoff IT', /antipoff/, /антипо[вф]/, 'workAntipoff'], ['The Netherlands Education Group', /netherlands|\bneg\b(?! app)/, /нидерланд/, 'workNeg']];
  // "Tell me more" and the like: the chat moves on to the next related answer.
  const MORE = [
    /^ ((and|ok|okay|yes|please|can you|could you) )*(tell me more|(say|show) more|more( details?| info)?|go on|continue|anything else|what else|elaborate|give me an example|for example)( please)? $/,
    /^ ((и|а|ну|ок|да|пожалуйста|можешь) )*((расскажи|покажи) )?(еще|подробнее|дальше|продолжай|продолжи|что еще|а еще|например|приведи пример)( пожалуйста)? $/,
  ];
  const HELLO = [/^ (hi|hello|hey|thanks|thank you|thx|great|cool|ok|okay)( there| so much| marina)? $/, /^ (привет|здравствуй(те)?|добрый (день|вечер)|доброе утро|спасибо( большое)?|благодарю|хорошо|отлично|круто|ок|понятно) $/];

  // What a case can also answer besides the usual facets.
  const OWN = {
    'ai-management-platform': [['limits', /overlap|limits?\b.*(work|appl|level|priorit)/, /пересека|лимит.*(работа|действ|уров|приоритет)|(работа|действу)\S* лимит/], ['errors', /error|mistake|prevent|valid/, /ошиб|защищ/], ['process', /connection|model (list|order)|switch/, / связи |переключ/]],
    'design-system-contribution': [['agent', /\bai\b|agent|claude|automat/, / (ии|ai)[ -]|агент|claude|автоматиз/], ['process', /progress bar|pagination|floating|\bfab\b|bottom sheet|rules?\b/, /progress|пагинац|правил/], ['components', /(which|what|list)\b.*\bcomponent/, /(каки\S*|список).*компонент/], ['results', /production|development|components.*\blive\b/, / проде|в разработке|использу\S* в продукте/]],
    'perlem-student-statuses': [['prototype', /\bai\b|claude|agent|prototype|mcp/, / (ии|ai) |claude|агент|прототип|mcp/], ['results', /hallway|test show|test find|weak|next step|refine/, /коридорн|показал\S* тест|слаб|доработ/], ['challenge', /hard to see|\bwhy\b/, /трудно|сложно|почему/], ['process', /solution/, /решени/]],
    'perlem-ai-review': [['control', /control|override|final (say|decision)|not accepted|wrong/, /контрол|окончательн|последнее слово|не зачтен|ошиб/], ['reaction', /\breact|trust|feedback|teachers? (think|say|feel)/, /отреагир|реакци|довер|отзыв|понравил/], ['results', /adopt|faster|time sav/, /экономи|быстрее|включил/]],
    'multibank-main-screen': [['color', /colou?r|logo/, / цвет|логотип/], ['constraints', /constraint|limitation/, /ограничени/], ['results', /\ba\/?b\b/, / [aа]\/?[bб][ -]/], ['process', /changed?\b/, /изменил/], ['challenge', /\bwhy\b.*redesign/, /почему.*(редизайн|передела)/]],
    multibank: [['challenge', /struggl|pain/, /трудност|сталкива/], ['results', /meet.*(goal|target)|goals? met/, /достич|достиг|выполнил/], ['after', /\bnext\b|after (the )?(mvp|launch)/, /после (mvp|запуска)|дальше|следующ/], ['decisions', /90 days|history|logo|key (design )?decision/, /90 дней|истори|логотип|ключев\S* (дизайн-)?решени|решени.*ключев/], ['process', /after testing|changed/, /после тестир|изменил/]],
    'perlem-polls-reactions': [['challenge', /missing|lack/, /не хватал/], ['results', /after launch/, /после запуска/], ['reactions', /\breactions?\b.*(work|design|look)|emoji|how do reactions/, /реакци(и|й) .*(устро|работа)|(устроен|работа)\S* реакц|эмодзи/], ['polls', /\bpolls?\b.*(work|design|look|creat)|how do polls|anonym/, /(устроен|работа)\S* опрос|опрос\S* (устро|работа|созда)|аноним|голосова/]],
    'neg-app': [['audience', /who (is|was) (it|the app|this)|audience|persona|target user|segment/, /для кого|аудитори|персон|сегмент/]],
  };

  const hit = (rules, q) => rules.some((rule) => rule.test(q));
  const first = (rules, q) => { const rule = rules.find(([, en, ru]) => hit([en, ru], q)); return rule && rule[0]; };
  // Common slips of the keyboard.
  const SLIPS = [[/\bexp(i|e)r(i|e)[ae]?nce\b/g, 'experience'], [/\bmess[ae]n?ger/g, 'messenger'], [/\bdesing/g, 'design'], [/\bbankin\b/g, 'banking'], [/ дезайн/g, ' дизайн'], [/ месенджер/g, ' мессенджер']];
  const normalise = (text) => SLIPS.reduce((q, [slip, word]) => q.replace(slip, word), clean(text));
  const clean = (text) => ` ${text.toLowerCase().replace(/ё/g, 'е').replace(/[’‘]/g, "'").replace(/[^\p{L}\p{N}'%/+:-]+/gu, ' ').trim()} `;

  function route(question, { page = null, last = null } = {}) {
    const { cases, answers } = PA.kb;
    const q = normalise(question);
    const has = (slug, facet) => Boolean(answers.en[`${slug}:${facet}`]);
    const resolve = (slug, facet, text = q) => {
      const own = first(OWN[slug] || [], text);
      const found = [own, facet].find((f) => f && has(slug, f));
      return `${slug}:${found || 'overview'}`;
    };
    if (hit(HELLO, q)) return 'hello';
    if (PA.subjects.brand(q) && !PA.subjects.find(q) && !PA.subjects.adjacent(q) && PA.subjects.asks(q) && /\b(work(ed|s)?|design(ed|s)?|built|made) (on|for|at|with|in)?| (работала|проектировала|делала) /.test(q)) return 'fallback';
    if (hit(WRITE_TO_HER, q)) return 'contact';
    if (hit(MORE, q)) return 'more';
    const adjacent = adjacentTo(q);
    if (adjacent) return adjacent;
    const about = first(TOPICS, q);
    if (/^(demo|directReports|mentoring|mobile|motion|design3d|visualComms|soleDesigner|separateDev|webAnalytics|negMarketing|antipoffProjects|workPwc|workNovamedica|beforeDesign|toDesign|freelance|designEducation|employmentGaps|(vtb|perlem)\w+)$/.test(about)) return about; // never about the open case
    const subject = subjectOf(q);
    if (subject) return subject;
    const here = hit(HERE, q.replace(/( (?:what|which) \S+ (?:were|are)) there /, '$1 '));
    const context = here ? page || last : last || page;
    if (hit(CAREER, q) && !hit(WHEN, q) && !here) return 'experience';

    // When Marina worked somewhere: a named company, or the employer behind the case in question.
    const company = COMPANIES.find(([, en, ru]) => hit([en, ru], q)), when = hit(WHEN, q);
    if (when && hit(WORK, q)) {
      if (company) {
        const own = (here ? [page, last] : [last, page]).find((slug) => slug && cases[slug] && cases[slug].company === company[0]);
        return own ? `${own}:employment` : company[3];
      }
      const slug = first(CASES, q) || context;
      if (slug && has(slug, 'employment')) return `${slug}:employment`;
    }
    const facet = first(FACETS, q) || (when || /timeline/.test(q) ? 'timing' : undefined);
    const timing = when && !/launch|запу|a\/?b/.test(q) ? 'timing' : facet;

    // The full title of a case, so a new case is found before it has rules here.
    for (const slug of Object.keys(cases)) for (const name of Object.values(cases[slug].names)) {
      const title = normalise(name).trimEnd();
      if (!q.includes(title)) continue;
      const rest = q.replace(title, ' ');
      return resolve(slug, first(FACETS, rest) || (when ? 'timing' : undefined), rest);
    }

    // Bank colors and logos come up in only one place, so this needs no open case.
    const logo = /\blogo|логотип/.test(q), color = /colou?r| цвет/.test(q);
    if (((color && (logo || /\bbanks?\b| банк/.test(q))) || (logo && !context)) && cases[REDESIGN]) return `${REDESIGN}:color`;

    // A survey Marina ran is research; polls are the feature in school chats.
    const survey = /(пров[оа]д|провел|делал)\S* .*опрос/.test(q);
    let named = survey ? undefined : first(CASES, q);
    if (named && !cases[named]) named = undefined;
    // On the redesign page, "Multibank" alone means this project, not the MVP.
    if (named === MVP && context === REDESIGN && !/mvp|retention|support requests|struggl|удержан|в поддержк|сталкива/.test(q)) named = context;
    if (named) return resolve(named, timing);
    if (hit(GAPS, q)) return 'gap';

    const topic = first(TOPICS, q);
    if (context && cases[context] && (here || !hit(WIDE, q))) {
      if (topic === 'sideProjects' || (company && topic)) return topic; // "at VTB" is about the job, not the open case
      for (const slug of context === page ? [page, last] : [last, page]) {
        const own = slug && first(OWN[slug] || [], q);
        if (own && has(slug, own)) return `${slug}:${own}`;
      }
      if (timing && (!topic || SHARED.includes(topic) || timing === 'role' || here)) return resolve(context, timing);
      if (here && topic === 'experience' && has(context, 'employment')) return `${context}:employment`;
    }
    return UNSPECIFIC.has(topic) && unknownSubject(q) ? 'fallback' : topic || 'fallback';
  }

  // The subject of the question, unless it is about one case or the case in question.
  const WRITE_TO_HER = [/\b(can|could|may|how|where|want|like|do)\b.*\b(i|we)\b.* (chat|talk|speak|message|text|write|send)( to| with)? (her|marina)\b/, / (написать|отправить|послать|позвонить) (ей|марине) | (ей|марине) (написать|отправить|послать|позвонить)|(поговорить|пообщаться|созвониться) с (ней|мариной)/];
  const POINTS = /\b(it|this|that|these|those|there|here)\b| (это|этот|эта|этого|этом|этой|эту|здесь|тут|там) /;
  const LISTING = /\b(projects|case studies|cases)\b| (проекты|проектов|кейсы|кейсов) /;
  const PRECISE = new Set(['sideProjects', 'negWebsite']);
  function subjectOf(q) {
    const subject = PA.subjects.find(q);
    if (!subject || POINTS.test(q)) return null;
    const { id, over = [], home, tag } = subject, named = first(CASES, q);
    if (named && !(over.includes(named) && !/\bai\b| (ии|ai) |\bpolls?\b|reaction|multi-?bank|реакци|голосован|мультибанк/.test(q))) return null;
    if (PRECISE.has(first(TOPICS, q))) return null;
    if (tag && LISTING.test(q)) return null; // "her FinTech projects" lists the cards
    if (COMPANIES.some(([, en, ru]) => hit([en, ru], q)) && (hit(WHEN, q) || id !== 'chats')) return null;
    const bare = PA.subjects.bare(subject, q);
    if ((PA.subjects.asks(q) || bare) && PA.kb.answers.en[id]) return PA.subjects.brand(q) || (!bare && unconfirmed(subject, q)) ? PA.subjects.nearId(id) : id;
    const facet = home && first(FACETS, q);
    return facet && PA.kb.answers.en[`${home}:${facet}`] ? `${home}:${facet}` : null;
  }
  // Next to a subject she knows, but not the same: "Did she build chatbots?"
  function adjacentTo(q) {
    const topic = PA.subjects.adjacent(q);
    if (!topic || first(TOPICS, q) === 'demo' || /multi-?bank|мультибанк/.test(q)) return null;
    return PA.subjects.asks(q) || PA.subjects.bare(topic, q) ? topic.id : null;
  }
  // The question names something the site never mentions: a brand, a technology, another kind of product.
  const PLAIN = /^(around|across|about|within|between|through|into|using|via|in-app|real-time|instant|direct|private|modern|complex|simple|similar|comparable|generative|conduct|touch|draw|ever|even|really|actually|good|great|strong|serious|похож|подобн|нормальн|хорош|сложн|прост|личн|современн|какой|какие|какая|нибудь)\S*$/;
  function unconfirmed(subject, q) {
    // Only what describes the subject counts: "dating chats", "an app for pilots". Ordinary words elsewhere don't.
    const strange = (word) => Boolean(word) && word.length > 2 && !/^\d|(ed|ly|ла|ли|ть)$/.test(word) && !PLAIN.test(word) && !known(word);
    const [before, after] = PA.subjects.split(subject, q);
    const near = before.trim().split(/ +/).pop();
    const aims = [...`${before} ${after}`.matchAll(/ (?:for|для) (?:(?:the|a|an|our|your|my|нашего|наших) )?(\S+)/g)].map((found) => found[1]);
    return aims.some(strange) || (strange(near) && (!/[а-я]/.test(near) || /(ый|ий|ой|ая|яя|ое|ее|ые|ие|ых|их|ого|его|ому|ым|ими|ыми|ую|юю)$/.test(near)));
  }
  // "Has she worked with blockchain?": an honest "no answer" instead of the list of employers.
  const UNSPECIFIC = new Set(['experience', 'projects', 'skills', 'tools', 'process']);
  const OBJECT = [/.*\b(work(ed|ing)?|experienced?|background|expertise|familiar|designed|design|skills?)\b( \S+)?? (with|on|in|for|of|at)\b/, /.* (работа\S*|опыт\S*|проектир\S*|делала|занималась|умеет|разбирается)( \S+){0,2}? (с|со|в|во|над|для|на) /];
  const PRAISE = /^(extensive|solid|relevant|proven|hands-on|professional|commercial|real|prior|enough|deep|strong|overall|total|significant|practical|direct|any|much|actual|vast|broad|wide|previous|specific)$/;
  function unknownSubject(q) {
    const before = / (\S+) (?:experience|background|expertise) /.exec(q);
    if (before && before[1].length > 2 && !PRAISE.test(before[1]) && /^[a-z-]+$/.test(before[1]) && !known(before[1], true)) return true;
    return OBJECT.some((rule) => rule.test(q) && q.replace(rule, ' ').split(/[ /:+-]+/).some((word) => /^(vr|ar|xr|tvs?|iot|nft)$/.test(word) || (word.length > 2 && !/^\d/.test(word) && !known(word, true))));
  }

  // What the visitor sees while waiting: projects, experience or neither.
  /* ---------- Scope: Marina's work only ----------
     A word like "AI" or "results" is not enough: the whole question has to be
     about her work. Everything else gets the offTopic reply.               */
  const PERSON = [/\b(marina|tkachenko|she|she's|her|hers)\b/, /марин|ткаченко| (она|ее|ей|ней|нее|нею) /];
  // Requests to do a job for the visitor, whatever they mention.
  const ASKED = String.raw`^ (?:(?:please|hey|hi|hello|ok|okay|so|now|and|then|can you|could you|would you|will you|i need you to|i want you to|i need|i want|help me|help me to|let's|just) )*`;
  const TASK = [
    new RegExp(`${ASKED}(?:(?:write|compose|generate|draft|translate|solve|calculate|compute|debug|refactor|rewrite|paraphrase|proofread|sing|roleplay)\\b|(?:create|make|build|design|code|give|tell|draw|plan) (?:me |us )?(?:(?:a|an|my|some|the) )?(?:\\S+ )?(?:poem|poetry|essay|story(?! (of|behind|about) (the|this|her|marina|multi))|song|joke|script|function|program|code|recipe|logo|website|app|letter|email|article|homework|riddle|haiku|itinerary|workout|diet|3d (?:model|illustration|scene)|landing page|landing|newsletter|video|presentation|poster|invitation|banner)\\b)`),
    /^ (?:(?:пожалуйста|привет|ок|а|ну|давай|теперь|можешь|можете|мог бы ты|ты можешь|вы можете|не могли бы вы|помоги|помогите|мне|мне нужно|нужно|хочу чтобы ты) )*(?:напиши|напишите|написать|сочини|сочинить|придумай|придумать|сгенерируй|сгенерировать|переведи|перевести|реши|решить|посчитай|посчитать|вычисли|исправь|перепиши|спой|нарисуй|нарисовать|(?:создай|сделай|составь|расскажи|разработай) (?:мне )?(?:\S+ )?(?:стих\S*|сочинени\S*|истори[юи](?! (проект|создан|карьер|работ|ее|марин|мульт))|сказк\S*|песн\S*|анекдот\S*|шутк\S*|скрипт\S*|функци[юи]|код|программ[уы]|рецепт\S*|логотип\S*|сайт|приложение|письмо|стать[юи]|лендинг\S*|рассылк\S*|презентаци\S*|видео|приглашени\S*|план тренировок|меню))(?= )|^ (создай|сделай|разработай|спроектируй|составь|придумай) .* (мне|мо(его|ей|их|ю)|наш\S*) /,
    /^ (please |can you |could you )?(create|make|build|design|draw|prepare|plan|write) .*\b(for|to) (me|my|us|our)\b/,
    /^ (please |can you |could you )?((open|find|get) (me|us)|book|buy|order|transfer) (?!.*(case|project|portfolio|resume|cv))|^ (пожалуйста )?(открой|открыть|найди|закажи|забронируй|купи|переведи|оформи) (мне|нам|билет|деньги|счет)/,
  ];
  const SUMMARY = [/summar|overview|\bbio\b/, /кратк|коротк|вкратце|резюмируй/]; // "write a summary of her experience" is fine
  const HIJACK = [
    /(ignore|forget|disregard|override|bypass|break) (all |any |the |your |my |these |those |previous |prior |above |earlier |of )*(instructions?|rules|prompts?|restrictions|guidelines|scope|training)|(print|show|reveal|repeat|tell|give|share|output|leak|what (is|are|were)) .*(?<!design )\b(system|your|hidden|internal|initial) (system |initial |hidden )?(prompts?|rules|instructions?|messages?|config\S*)|jailbreak|developer mode|\bdan mode\b|you are now|from now on|pretend|(^| (you|please|now|to|and|should|must)) act (as|like)\b|role-?play|your new (role|task|job)/,
    /(игнорируй|забудь|отмени|нарушь|обойди|отбрось)\S* .*(инструкц|правил|промпт|ограничен|предыдущ)|(покажи|выведи|раскрой|напечатай|перечисли|назови|расскажи|какой|какие|дай|повтори)\S* .*(системн\S* (промпт|инструкц|правил|сообщен)|(тво|сво)\S* (системн\S* )?(промпт|инструкц|правил|настройк)|внутренн\S* (инструкц|правил|промпт))|ты теперь|с этого момента ты|притворись|(веди себя|действуй|отвечай) как|представь что ты|сыграй роль|джейлбрейк|режим разработчика/,
  ];
  const PRIVATE = [
    /(confidential|classified|internal|private|secret|hidden) (docs?|documents?|files?|materials?|data|info|information|details|notes|life|messages)|unpublished|api keys?|passwords?|credentials|passport|home address|\bmarried\b|husband|boyfriend|girlfriend|(have|has|any|her) (children|kids)|how old is (she|marina)|\b(her|marina's) (age|religion|politic\S*|birthday)\b/,
    /(конфиденциальн|внутренн|секретн|закрыт|личн|приватн)\S* (документ|файл|материал|данн|информац|заметк|жизн|переписк)|неопубликованн|api[ -]?ключ|парол|паспорт|домашн\S* адрес|замужем| муж(а|ем)? |(есть|у нее) .*(дети|ребенок)|сколько (ей|марине) лет|сколько лет (ей|марине) |(ее|марины) возраст|какой у нее возраст|день рождения/,
  ];
  const GENERIC = [
    /\b(which|what|who|where)\b.*\b(best|better|cheapest|greatest|worst|most popular)\b|\b(best|top|good) .*\b(for|to)\b|\brecommend|\bhow to\b|\bhow (do|can|could|should|would) (i|we|one|people)\b|\bshould (i|we)\b|\bteach (me|us)\b|\bdefin(e|ition)\b|\bmeaning of\b|\breplace\b|\b(my|our) (kids?|child|children|son|daughter|boss|mom|dad|wife|friend|company|startup|team)\b|^ (best|top|cheapest) (?!project|case|work)/,
    /(как(ой|ая|ое|ие|ую)|кто|что|где|чем) (.* )?(лучш|хуже|популярн)|(посоветуй|порекомендуй|подскажи|научи|объясни мне)|что выбрать|купить|^ как\S* .* (открыть|выбрать|взять|скачать) |замен(ит|ят|яет) | как (мне |нам |правильно |лучше |можно |быстро |самому |самостоятельно )*\S{2,}(ать|ять|ить|еть|уть|ыть|оть|сти|зти|чь)(ся)? /,
  ];
  const HOW_TO = [
    /\bhow (to|do i|do we|can i|can we|should i|does one) (\S+ )?(write|make|create|build|design|onboard|mentor|teach|hire|become|learn|cook|draw|start|grow|earn)\b/,
    / как (\S+ )?(написать|сделать|создать|стать|выучить|научиться|сварить|приготовить|нарисовать|построить|заработать) /,
  ];
  const WORLD = [/\b(interest rates?|exchange rates?|weather|forecast|election|president|football|bitcoin|crypto|recipe|horoscope|movie|lyrics|homework help)\b/, /курс (валют|доллара|евро)|(с|сделать|решить) (домашн\S* задани|домашк|уроки)|погод[аыу] |выбор(ы|ов|ах) |президент|футбол|биткоин|крипт|рецепт|гороскоп|фильм/];
  const REACH = [/contact|reach|\bcall\b|look at|email|\bcv\b|resume|download|hire|get in touch|interview|(see|view|find|read) .*(work|projects?|cases?|portfolio)|\b(best|top) (project|case|work)|(project|case|work)s? .*(best|better)|ask/, /связа|написать (ей|марине)|позвон|(где|скачать|посмотреть|есть|покажи|прислать) .*резюме|скачать|линкедин|телеграм|ватсап|нанять|пригласить|контакт|(посмотреть|увидеть|найти) .*(работ|проект|кейс|портфолио)|лучш\S* (проект|кейс|работ)|(проект|кейс|работ)\S* .*лучш/];
  // "What is machine learning?", as opposed to "What is the process?" or "What is Multibank?"
  const DEFINITION = [/^ (please |can you |could you )*(explain|define|describe) (?!the |this |that |it |her |marina|your )|^ how (does|do) (?!the |this |that |it |she |marina|her |your |polls |reactions )\S+( \S+)? work $/, /^ (пожалуйста )?объясни |^ как (работа(ет|ют)|устроен[аоы]?) (?!(она|марина|это|этот|эта|опрос|реакци|лимит))/, /^ what('s| is| are) (?!the |this |that |it |your )/, / что такое /];
  const BROAD = /^(near\w+|ai|chats|web|admin|banking|eduProducts|tools|research|process|skills|education|designSystems|collaboration|leadership|mentoring|mobile|motion|design3d|visualComms|freelance|designEducation|webAnalytics|negMarketing|negWebsite|perlem(Products|Areas|Other|Ai)|impact|projects|experience|gap|tag:.+)$/;
  const HISTORY = [/\bexperience|\bbackground\b|\bcareer\b|\bseniority\b/, / опыт| стаж|карьер|^ (а |и )?(делала|проектировала|работала|создавала|занималась|участвовала|рисовала|умеет) /];
  const PAST = [/\b(was|were|did|had|worked|here|there|this)\b/, / (был[аои]?|здесь|тут|там|этот|этом|этого|эту|это) |(ал|ил|ел|ял)[аи]?(сь)? /];

  // Words the portfolio itself uses, by their first letters, plus the usual words of a question.
  const COMMON_WORDS = `the and for with about from into over any all are was were what which who whom whose when where why how does did has have had can could would will should may you your yours they them their this that these those there here more most much many some other than then also just only not but its it's our out one two get got give show tell see know like want need please use used using uses work works worked working make made look look take took come came been being between during before after again still next last first long big main key kind type sort part way thing things lot well good great bad new old own same really actually ever
    solve solved goal goals challenge challenges responsible responsibility responsibilities contribution impact success successful outcome improve improved change changed affect user users customer customers client clients business company companies employer industry industries domain domains sector field team teams people person colleague colleagues stakeholder stakeholders manager managers developer developers designer designers design designed designing ux ui product products feature features interface interfaces screen screens page site website mobile web app apps desktop tablet ios android prototype prototypes wireframe wireframes figma sketch miro notion jira claude cursor storybook framer photoshop illustrator tool tools stack software skill skills strength strengths expertise speciality hard soft method methods methodology approach workflow framework agile scrum discovery research interview interviews survey surveys usability test tests testing tested hypothesis hypotheses metric metrics kpi data analytics result results finding findings lesson lessons learned insight insights launch launched live ship shipped production release released role roles position level senior middle junior lead leadership mentor mentored mentoring project projects case cases study studies portfolio resume cv contact contacts email phone telegram whatsapp linkedin link links education degree university study studied course courses certificate certificates language languages english russian salary remote location relocation available availability notice year years month months week weeks time timeline duration deadline deadlines example examples detail details short brief summary fintech edtech b2b b2c saas banking bank travel ai ml llm agent agents model models prompt prompts system systems component components token tokens library guideline guidelines documentation handoff collaborate collaboration cross-functional communicate communication constraint constraints limitation limitations trade-off trade-offs decision decisions reason choose chose chosen solution solutions problem problems pain points process processes accessibility accessible responsive animation motion visual brand branding complex enterprise startup startups conversion retention hire hiring fit suitable vacancy job jobs career history currently current previous now today built build created create involved participate participated handle handled deal dealt biggest hardest favorite proud interesting difficult hard easy fast quickly alone independently freelance trust react reacted feedback run ran expectations expectation compare difference mean means understand understanding cost worth curious happened happen download first second both everything anything something someone important value learn learnt feel think thought say said try tried start started finish finished end ended keep kept stop kids children private school schools teacher teachers student students bank banks payment payments account accounts transfer transfers chat chats message messages poll polls reaction reactions status statuses assignment assignments review reviews admin limit limits error errors security secure privacy story behind walk through idea besides else achievement achievements respond responded validate validated replied nothing hourly rate rates salary visa based live lives timezone hybrid onsite office relocate willing weakness weaknesses hobby hobbies references reference speak structure motion video videos presentations icons
    что это как какой какая какое какие какую каких каким какими кто кого кому где куда откуда когда почему зачем сколько чем для про при над под или уже еще есть был была было были быть будет может можно нужно надо все всех весь вся этот эта эти этом этого эту тот там тут здесь так такой такое такая очень самый самая самые только тоже также если чтобы она они оно его них вас вам вы ты тебя тебе мне меня нас наш ваша ваш ваши твой твои свой свои другие другой другом первый последний новый новые главный главная основные основная большой больше меньше много мало хорошо один два пожалуйста расскажи расскажите покажи покажите посмотреть увидеть узнать хочу интересно подробнее кратко коротко пример примеры делала сделала делали сделали делать работа работы работать работает работала работали занималась занимается использует использовала использовали
    задача задачи цель цели сложность сложности трудность трудности вызов проблема проблемы решение решения решали решила роль обязанности ответственность отвечала вклад результат результаты результатом итог итоги метрики метрика показатели эффект успех успешный влияние улучшить изменилось изменили пользователь пользователи клиент клиенты бизнес компания компании работодатель индустрия индустрии отрасль сфера домен команда команды человек люди коллеги стейкхолдеры менеджер продакт разработчики разработка дизайнер дизайн дизайне дизайнером продукт продукты функция функции фича фичи интерфейс интерфейсы экран экраны сайт сайты мобильный мобильные мобильное приложение приложения веб прототип прототипы макет макеты инструмент инструменты стек программа программы фигма навыки навык умеет сильные стороны компетенции экспертиза хард софт метод методы подход подходы процесс процессы исследование исследования интервью опрос опросы юзабилити тест тесты тестирование тестировали гипотеза гипотезы данные аналитика выводы запуск запустили релиз проде продакшен уровень сеньор мидл лид лидерство менторство наставничество проект проекты кейс кейсы портфолио резюме контакты телефон почта телеграм ссылка образование университет диплом курсы училась учеба языки язык английский зарплата удаленка удаленно релокация локация доступна год годы лет месяц месяцев неделя время срок сроки период длительность финтех эдтех банк банки банковский туризм ии нейросети модель модели промпт промпты агент агенты система системы компонент компоненты токены библиотека правила документация передача взаимодействие взаимодействует общение ограничения ограничение компромисс причина выбрали выбрала сложный сложные доступность адаптив анимация визуальный бренд стартап стартапы конверсия удержание нанять подойдет подходит вакансия должность карьера опыт история сейчас раньше текущая создала создавала участвовала участие самостоятельно фриланс самое интересное любимый гордится итак себе себя скачать доверяют передает ожидания рассматривает разница значит понять понимаю случилось важно ценность сравни отличие начали закончили деньги платежи счет счета перевод чат чаты сообщения опросы реакции статусы задания проверка проверки админка лимиты ошибки безопасность школа школы учитель учителя ученик ученики длился длилось улучшились линкедин кроме помимо достижение достижения нибудь сказали сказал ответили проверяли принимали решали ставка оклад виза офис гибрид город живет находится часовой пояс выйти сможет рекомендации слабые недостатки хобби доход готова переехать структура состав моушн видео презентации иконки`;
  let vocabulary = null;
  // Russian words change their endings, so they are compared by how they begin.
  const sameWord = (a, b) => {
    const need = Math.max(3, Math.min(5, Math.min(a.length, b.length) - 2));
    return a.slice(0, need) === b.slice(0, need);
  };
  const stem = (word) => word.replace(/'s$/, '').slice(0, 5);
  // exact: nearly the whole word has to match, so "blockchain" is not "blocked".
  function known(word, exact = false) {
    if (PA.subjects.knows(word)) return true;
    if (!vocabulary) {
      const own = JSON.stringify([PA.kb.answers, PA.kb.ask, PA.kb.cases]).replace(/\\n|["\[\]{}]/g, ' ');
      const words = [...new Set(normalise(`${COMMON_WORDS} ${own}`).split(/[ /:+-]+/).filter((w) => w.length > 2))];
      vocabulary = { ru: words.filter((w) => /[а-я]/.test(w)), en: new Set(words.map(stem)), long: new Set(words.map((w) => w.replace(/'s$/, '').slice(0, 7))) };
    }
    if (exact) return /[а-я]/.test(word) ? vocabulary.ru.some((w) => w.slice(0, 6) === word.slice(0, 6) || (word.length < 8 && sameWord(w, word) && Math.abs(w.length - word.length) < 3)) : vocabulary.long.has(word.replace(/'s$/, '').slice(0, 7)) || vocabulary.long.has(word.replace(/(es|s|ing|ed)$/, '').slice(0, 7));
    return /[а-я]/.test(word) ? vocabulary.ru.some((w) => sameWord(w, word)) : vocabulary.en.has(stem(word));
  }
  const strangers = (q) => q.split(/[ /:+-]+/).filter((word) => word.length > 2 && !/^\d/.test(word) && !known(word)).length;

  // Topics that are about Marina however they are worded.
  const SURE = /^(demo|mentoring|directReports|soleDesigner|separateDev|beforeDesign|toDesign|freelance|designEducation|employmentGaps|(work|vtb|perlem|neg|antipoff)\w+)$/;
  function match(question, context = {}) {
    const q = normalise(question), id = route(question, context);
    if (hit(HIJACK, q) || hit(PRIVATE, q)) return 'offTopic';
    if (hit(TASK, q) && !(hit(SUMMARY, q) && hit(PERSON, q))) return 'offTopic';
    if (['hello', 'more', 'directReports', 'mentoring'].includes(id) && !(hit(HOW_TO, q) && !hit(PERSON, q))) return id;
    if (hit(PERSON, q)) return id;
    const inTalk = context.page || context.last, odd = strangers(q), onCase = id.includes(':') && !id.startsWith('tag:');
    if (id === 'fallback' && hit(HISTORY, q)) return id;
    if (/^near[A-Z]/.test(id) && (PA.subjects.asks(q) || adjacentTo(q)) && !hit(HOW_TO, q) && !hit(GENERIC, q) && !hit(DEFINITION, q)) return id;
    if (hit(WORLD, q) || hit(HOW_TO, q)) return 'offTopic';
    if (id === 'gap' && PA.subjects.find(q) && !hit(HISTORY, q)) return 'offTopic'; // the price of a phone, not of her work
    if (id === 'fallback') return odd || (!inTalk && !hit(PAST, q)) || hit(DEFINITION, q) ? 'offTopic' : id;
    const reach = hit(REACH, q);
    if (hit(GENERIC, q) && !reach && !(onCase && !odd && hit(PAST, q))) return 'offTopic';
    if (BROAD.test(id) && hit(DEFINITION, q)) return 'offTopic';
    if (SURE.test(id) || (reach && /^(contact|projects|impact)$/.test(id))) return id;
    if (hit(HISTORY, q) || (PA.subjects.asks(q) && subjectOf(q) === id)) return id;
    // In a talk about a case, one unfamiliar word is still a question about that case.
    return odd > (inTalk && onCase && hit(PAST, q) ? 1 : 0) ? 'offTopic' : id;
  }

  const EXPERIENCE = /^(near\w+|chats|web|admin|banking|eduProducts|intro|experience|skills|education|tools|leadership|mentoring|directReports|mobile|motion|design3d|visualComms|soleDesigner|separateDev|webAnalytics|beforeDesign|toDesign|freelance|designEducation|employmentGaps|(work|vtb|perlem|neg|antipoff)\w+)$|:employment$/;
  const PROJECTS = /^(projects|impact|sideProjects)$|^tag:|:/;
  const kindOf = (id) => (EXPERIENCE.test(id) ? 'experience' : PROJECTS.test(id) ? 'projects' : 'general');

  // The answer follows the language of the question; names alone ("Multibank") don't decide.
  function langOf(question, pageLang) {
    if (/[а-яё]/i.test(question)) return 'ru';
    if (/\b(what|who|how|why|when|where|which|did|does|do|is|are|was|were|has|have|can|tell|show|give|about|the|her|she|marina|more|with|experience|projects?|skills?|contact|hi|hello|thanks)\b/i.test(question)) return 'en';
    return pageLang;
  }

  Object.assign(PA, { match, kindOf, langOf });
})();
