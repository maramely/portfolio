/* PORTFOLIO ASSISTANT: the Demo provider. Prepared answers, no network.

   A provider is one function:
     ask({ question, topicId, context, history, lang, signal }) -> Promise<Reply>
     context  { page, last, asked, projects }   history  [{ question, id }]
     Reply    { id, lang, text, list, after, stats, projects, source, links, followUps }
   projects and source are case slugs, links are ids from store.js: a provider
   never supplies an address or HTML. An AI provider will have the same shape. */
(function () {
  const PA = globalThis.PortfolioAssistant = globalThis.PortfolioAssistant || {};
  const MINIMUM = 1500; // ms, so an answer never flashes in
  const CARDS = 4;

  // For a related topic without a reply of its own: the closest confirmed work, then what it doesn't settle.
  const CLOSEST = {
    en: ['Here’s the closest example from Marina’s work.', 'The portfolio doesn’t cover the specific case you mention.'],
    ru: ['Вот самый близкий пример из работы Марины.', 'О конкретном случае из вашего вопроса в портфолио не рассказано.'],
  };
  function nearest(id, lang) {
    const own = PA.kb.answers[lang][PA.subjects.nearOf(id)], [lead, note] = CLOSEST[lang];
    const [opening, ...rest] = own.text;
    return { ...own, text: [lead, opening.replace(/^(Yes|Да)[.,] /, ''), ...rest], after: [...(own.after || []), note] };
  }

  function find({ question, topicId, context, history }) {
    const id = topicId || PA.match(question, context);
    const last = history.length ? history[history.length - 1].id : null;
    if (id === 'more') {
      if (!last) return PA.hasCase(context.page) ? `${context.page}:overview` : 'intro';
      return PA.followUps(last, { asked: context.asked, page: context.page, lang: 'en' })[0].id;
    }
    // Asked twice in a row: offer to go deeper, if the topic has more to it.
    return id === last && !topicId && PA.related(id).length > 1 ? 'repeat' : id;
  }

  function answer(request) {
    const { context, history } = request, { kb } = PA;
    const lang = request.topicId ? request.lang : PA.langOf(request.question, request.lang);
    const id = find(request);
    const tag = id.startsWith('tag:') ? id.slice(4) : null;
    let prepared = kb.answers[lang][id] || (PA.subjects.nearOf(id) && nearest(id, lang));
    if (tag) {
      const slugs = context.projects.filter((p) => kb.cases[p.slug] && (p.tags || []).includes(tag)).map((p) => p.slug);
      prepared = { text: [kb.only[lang].replace('{tag}', tag)], projects: slugs.slice(0, CARDS), links: ['projects'] };
    } else if (id === 'projects') {
      prepared = { ...prepared, projects: context.projects.slice(0, CARDS).map((p) => p.slug) };
    }
    const slug = PA.slugOf(id), overview = slug && id.endsWith(':overview');
    const last = history.length ? history[history.length - 1].id : null;
    const from = id === 'repeat' ? last : id;
    const followUps = id === 'fallback'
      ? (PA.hasCase(context.page) ? PA.caseStarters(context.page, lang).slice(0, 2).concat(PA.starters(lang)[0]) : PA.starters(lang).slice(0, 3))
      : PA.followUps(from, { related: id === 'repeat', asked: new Set([...context.asked, from]), page: context.page, lang });
    return {
      ...prepared, id, lang, followUps,
      projects: overview ? [slug] : prepared.projects || [],
      source: slug && !overview ? slug : null,
    };
  }

  PA.demo = {
    // The topic is known at once, so the waiting message can fit the question.
    kind: (request) => PA.kindOf(find(request)),
    ask: (request) => new Promise((resolve, reject) => {
      const fault = PA.nextFault ? PA.nextFault() : null; // local checks only, see ui.js
      if (fault === 'timeout') return;
      const timer = setTimeout(() => {
        try {
          if (fault) throw new Error('Simulated failure');
          resolve(answer(request));
        } catch (error) { reject(error); }
      }, MINIMUM);
      request.signal.addEventListener('abort', () => { clearTimeout(timer); reject(new Error('Cancelled')); });
    }),
  };
  PA.demo.answer = answer;
})();
