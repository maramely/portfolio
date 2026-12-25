/* PORTFOLIO ASSISTANT: the questions offered as chips.
   Every one is { id, label } and leads to a prepared answer.              */
(function () {
  const PA = globalThis.PortfolioAssistant = globalThis.PortfolioAssistant || {};

  const STARTERS = ['intro', 'projects', 'experience', 'ai', 'skills', 'contact'];

  // Asked outside a case, a question has to name its project.
  const NAMED = {
    'multibank-main-screen:results': { en: 'What did the Multibank A/B test show?', ru: 'Что показал A/B-тест Мультибанка?' },
    'multibank:results': { en: 'Did the Multibank MVP meet its goals?', ru: 'Достиг ли целей MVP Мультибанка?' },
    'multibank:challenge': { en: 'What did Multibank users struggle with?', ru: 'С какими трудностями сталкивались пользователи Мультибанка?' },
    'multibank:role': { en: 'What was Marina’s role on the Multibank MVP?', ru: 'Какая роль была у Марины в MVP Мультибанка?' },
    'perlem-ai-review:reaction': { en: 'How did teachers react to AI review?', ru: 'Как учителя отреагировали на ИИ-проверку?' },
    'perlem-ai-review:control': { en: 'How do teachers control AI review?', ru: 'Как учитель контролирует ИИ-проверку?' },
    'perlem-student-statuses:results': { en: 'What did the assignment status test show?', ru: 'Что показал тест статусов заданий?' },
    'perlem-student-statuses:challenge': { en: 'Why were student deadlines hard to see?', ru: 'Почему ученикам было трудно заметить сроки заданий?' },
    'design-system-contribution:components': { en: 'Which design system components did Marina design?', ru: 'Какие компоненты дизайн-системы спроектировала Марина?' },
    'design-system-contribution:agent': { en: 'How does the design system’s AI agent work?', ru: 'Как работает ИИ-агент дизайн-системы?' },
    'ai-management-platform:process': { en: 'How was the AI Management Platform designed?', ru: 'Как проектировали систему управления ИИ?' },
    'perlem-polls-reactions:challenge': { en: 'What were users missing in school chats?', ru: 'Чего не хватало пользователям школьных чатов?' },
    'perlem-polls-reactions:polls': { en: 'How do polls in school chats work?', ru: 'Как устроены опросы в школьных чатах?' },
    'perlem-polls-reactions:results': { en: 'What happened after polls and reactions launched?', ru: 'Что было после запуска опросов и реакций?' },
    'ai-management-platform:challenge': { en: 'What problem did the AI Management Platform solve?', ru: 'Какую задачу решала система управления ИИ?' },
    'ai-management-platform:limits': { en: 'How do overlapping AI limits work?', ru: 'Что происходит, когда лимиты ИИ пересекаются?' },
    'design-system-contribution:process': { en: 'What rules did Marina define for design system components?', ru: 'Какие правила Марина задала для компонентов дизайн-системы?' },
    negWebsite: { en: 'What did Marina do for the NEG website?', ru: 'Что Марина сделала для сайта NEG?' },
  };
  const SHORT = {
    'multibank-main-screen': { en: 'Multibank redesign', ru: 'Редизайн Мультибанка' },
    multibank: { en: 'Multibank MVP', ru: 'MVP Мультибанка' },
    'perlem-ai-review': { en: 'AI review', ru: 'ИИ-проверка' },
  };
  const ABOUT = { en: (name) => `Tell me about ${name}`, ru: (name) => `Расскажи о проекте «${name}»` };
  const PLATFORM = 'ai-management-platform:overview', REDESIGN = 'multibank-main-screen:results';

  const AFTER = {
    intro: ['projects', 'experience', 'ai'],
    projects: ['impact', REDESIGN, PLATFORM],
    chats: ['perlem-polls-reactions:challenge', 'perlem-polls-reactions:polls', 'perlem-polls-reactions:results', 'perlemAreas'],
    web: ['admin', 'perlemProducts', 'negWebsite', 'mobile'],
    admin: [`ai-management-platform:challenge`, 'ai-management-platform:limits', 'collaboration'],
    banking: [REDESIGN, 'multibank:challenge', 'vtbOther'],
    eduProducts: ['perlem-ai-review:reaction', 'chats', 'perlem-student-statuses:challenge'],
    'tag:FinTech': ['multibank:challenge', 'multibank:results', REDESIGN],
    'tag:EdTech': ['perlem-ai-review:reaction', 'perlem-student-statuses:challenge', PLATFORM],
    'tag:B2B': ['impact', PLATFORM, REDESIGN],
    'tag:Mobile': ['mobile', REDESIGN, 'multibank:challenge'],
    'tag:Travel': ['guide-you:overview', 'projects'],
    'tag:B2C': ['guide-you:overview', 'neg-app:overview'],
    experience: ['workPerlem', 'workVtb', 'beforeDesign'],
    beforeDesign: ['toDesign', 'workPwc', 'workNovamedica'],
    workPwc: ['workNovamedica', 'toDesign', 'beforeDesign'],
    workNovamedica: ['workPwc', 'toDesign', 'negMarketing'],
    toDesign: ['designEducation', 'freelance', 'workNeg'],
    freelance: ['negWebsite', 'toDesign', 'projects'],
    designEducation: ['webAnalytics', 'toDesign', 'education'],
    employmentGaps: ['experience', 'freelance', 'beforeDesign'],
    ai: ['perlem-ai-review:control', 'design-system-contribution:agent', 'sideProjects'],
    skills: ['tools', 'designSystems', 'research'],
    contact: ['intro', 'projects', 'experience'],
    impact: [REDESIGN, 'perlem-ai-review:reaction', 'multibank:results'],
    designSystems: ['design-system-contribution:components', 'design-system-contribution:agent', 'vtbDesignSystem'],
    research: ['perlem-student-statuses:results', 'multibank:challenge', REDESIGN],
    leadership: ['mentoring', 'multibank:role', 'workVtb'],
    mentoring: ['leadership', 'motion', 'collaboration'],
    offTopic: ['projects', 'experience', 'skills'],
    directReports: ['mentoring', 'leadership', 'workVtb'],
    process: ['research', 'collaboration', 'impact'],
    collaboration: ['ai-management-platform:process', 'vtbTeam', 'design-system-contribution:process'],
    tools: ['ai', 'sideProjects'],
    education: ['designEducation', 'toDesign', 'experience'],
    sideProjects: ['ai', 'perlemAi', 'tools'],
    workVtb: ['vtbOther', 'vtbTeam', 'multibank:results', 'vtbDesignSystem'],
    vtbOther: ['vtbDesignSystem', 'visualComms', 'multibank:results'],
    vtbDesignSystem: ['designSystems', 'vtbOther', 'vtbTeam'],
    vtbTeam: ['collaboration', 'vtbOther', 'multibank:role'],
    motion: ['design3d', 'visualComms', 'perlemOther'],
    design3d: ['motion', 'visualComms', 'vtbOther'],
    visualComms: ['negMarketing', 'motion', 'design3d'],
    workPerlem: ['perlemProducts', 'perlemAreas', 'perlemOther', PLATFORM, 'designSystems'],
    perlemProducts: ['perlemAreas', 'mobile', 'collaboration'],
    perlemAreas: ['perlemProducts', 'perlem-ai-review:reaction', 'perlem-student-statuses:challenge'],
    mobile: [REDESIGN, 'perlemProducts', 'workVtb'],
    perlemOther: ['perlemAi', 'visualComms', 'motion'],
    perlemAi: ['sideProjects', 'ai', 'perlemOther'],
    workAntipoff: ['antipoffProjects', 'separateDev', 'guide-you:overview'],
    antipoffProjects: ['guide-you:overview', 'separateDev', 'workAntipoff'],
    separateDev: ['collaboration', 'antipoffProjects', 'vtbTeam'],
    workNeg: ['soleDesigner', 'negWebsite', 'negMarketing', 'neg-app:overview'],
    soleDesigner: ['negWebsite', 'negMarketing', 'neg-app:overview'],
    negMarketing: ['visualComms', 'motion', 'soleDesigner'],
    webAnalytics: ['negWebsite', 'designEducation', 'research'],
    negWebsite: ['webAnalytics', 'freelance', 'soleDesigner'],
    gap: ['contact', 'experience', 'intro'],
    demo: ['intro', 'projects'],
    hello: ['intro', 'projects', 'experience'],
  };

  // After an answer about one case: its own topics first, then the usual story.
  const STORY = {
    overview: ['challenge', 'process', 'results'], challenge: ['process', 'results', 'role'], process: ['results', 'challenge', 'role'],
    results: ['challenge', 'process', 'role'], role: ['employment', 'process', 'challenge', 'results'],
    employment: ['role', 'challenge', 'results', 'process', 'overview'], timing: ['employment', 'process', 'results'],
  };
  const COMMON = ['overview', 'challenge', 'process', 'results', 'role', 'employment', 'timing'];
  const STORY_FIRST = ['role', 'employment', 'timing'];

  // Next to a subject: first what is confirmed about it, then what usually follows.
  const after = (id) => {
    const near = PA.subjects.nearOf(id);
    return near ? [near, ...(AFTER[near] || [])] : AFTER[id] || [];
  };
  const isCase = (id) => id.includes(':') && !id.startsWith('tag:');
  const slugOf = (id) => (isCase(id) ? id.split(':')[0] : null);
  const exists = (id) => id.startsWith('tag:') || Boolean(PA.kb.answers.en[id]);

  function afterCase(id) {
    const [slug, facet] = id.split(':');
    const own = Object.keys(PA.kb.answers.en).filter((key) => key.startsWith(`${slug}:`)).map((key) => key.split(':')[1]).filter((f) => !COMMON.includes(f));
    const story = STORY[facet] || ['results', 'process', 'challenge', 'role'];
    return [...new Set([...(STORY_FIRST.includes(facet) ? [...story, ...own] : [...own, ...story]), 'overview'])]
      .filter((f) => f !== facet).map((f) => `${slug}:${f}`).filter(exists);
  }

  // Not asked yet first; at most two repeats when everything has been asked.
  function pick(ids, id, asked, count) {
    const unique = [...new Set(ids)].filter((next) => next !== id && exists(next));
    return [...unique.filter((next) => !asked.has(next)), ...unique.filter((next) => asked.has(next)).slice(0, 2)].slice(0, count);
  }

  // On a case page the chips stay with the case, until the visitor asks about something else.
  const STAY = ['demo', 'hello', 'fallback', 'gap', 'contact', 'tools', 'education', 'skills', 'leadership', 'mentoring', 'directReports'];
  function inCase(id, asked, page) {
    const home = [...afterCase(slugOf(id) === page ? id : `${page}:overview`), `${page}:overview`, `${page}:role`];
    const away = slugOf(id) === page || STAY.includes(id) ? [] : slugOf(id) ? afterCase(id) : after(id);
    if (!away.length) {
      const fresh = pick(home, id, asked, 3).filter((next) => !asked.has(next));
      return fresh.length >= 2 ? fresh : pick(home, id, asked, 2);
    }
    const others = pick(away.filter((next) => slugOf(next) !== page), id, asked, 2);
    return [...others, ...pick(home, id, asked, 3 - others.length)]; // and a way back to the open case
  }

  function anywhere(id, asked) {
    const own = isCase(id) ? afterCase(id) : after(id).filter(exists);
    const fresh = own.filter((next) => next !== id && !asked.has(next)).slice(0, 3);
    return fresh.length >= 2 ? fresh : [...new Set([...fresh, ...pick([...own, ...STARTERS], id, asked, 3)])].slice(0, 3);
  }

  // What continues the same topic, without the general questions that fill the row.
  const NO_TOPIC = ['contact', 'gap', 'directReports', 'demo', 'hello', 'fallback', 'offTopic'];
  const related = (id) => (NO_TOPIC.includes(id) ? [] : isCase(id) ? afterCase(id) : after(id).filter(exists));

  // near: the case the reader has in mind, so a question about it needs no name.
  function label(id, lang, near) {
    const slug = slugOf(id), { ask, cases } = PA.kb;
    if (!slug || slug === near) return (NAMED[id] && !slug ? NAMED[id] : { [lang]: ask[lang][id] })[lang];
    if (NAMED[id]) return NAMED[id][lang];
    const name = SHORT[slug] ? SHORT[slug][lang] : cases[slug].names[lang], question = ask[lang][id];
    return id.endsWith(':overview') ? ABOUT[lang](cases[slug].names[lang]) : `${name}: ${question[0].toLowerCase()}${question.slice(1)}`;
  }
  const chips = (ids, lang, near) => ids.map((id) => ({ id, label: label(id, lang, near) }));

  PA.related = related;
  PA.followUps = (id, { asked, page, lang, related: only = false }) => {
    const onCase = PA.hasCase(page);
    const ids = only ? pick(related(id), id, asked, 3) : onCase ? inCase(id, asked, page) : anywhere(id, asked);
    // Unless every chip is about the same case, each question names its project.
    const near = ids.every((next) => slugOf(next) === slugOf(ids[0])) ? slugOf(ids[0]) : null;
    // Away from its page, "the results" is clear only right after an answer about that case.
    return chips(ids, lang, near === slugOf(id) || near === page ? near : null);
  };
  PA.starters = (lang) => chips(STARTERS, lang, null);
  PA.caseStarters = (slug, lang) => chips(PA.kb.cases[slug].starters.map((facet) => `${slug}:${facet}`), lang, slug);
  PA.hasCase = (slug) => Boolean(slug && PA.kb.cases[slug]);
  PA.slugOf = slugOf;
})();
