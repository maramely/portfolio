/* PORTFOLIO ASSISTANT: what the chat may show and what it remembers.

   Every reply, prepared or later written by AI, passes cleanReply(): plain
   strings only, known projects only, links only by id from LINKS. The
   conversation stays in sessionStorage: this tab, until it is closed.     */
(function () {
  const PA = globalThis.PortfolioAssistant = globalThis.PortfolioAssistant || {};
  const KEY = 'portfolio-assistant', VERSION = 1, MAX = 50;

  // Paths from the site's root. cv: the address the site itself uses (nav.resumeHref).
  const LINKS = { about: '#about', experience: '#experience', contact: '#contact', aiProjects: '#ai-projects', projects: 'projects', cv: null };
  const isLink = (id) => Object.prototype.hasOwnProperty.call(LINKS, id);

  // The order of the catalogue (js/projects.js): newest first.
  const inCatalogueOrder = (projects) => {
    const order = (p) => (p.orderInYear == null ? Infinity : p.orderInYear);
    const compare = (a, b) => (a === b ? 0 : a < b ? -1 : 1);
    return [...projects].sort((a, b) => compare(b.endYear, a.endYear) || compare(order(a), order(b)) || compare(b.startYear, a.startYear));
  };

  const isText = (value) => typeof value === 'string' && value.length > 0 && value.length < 2000;
  const texts = (value) => (Array.isArray(value) ? value.filter(isText).slice(0, 12) : []);
  function cleanReply(reply, slugs) {
    if (!reply || typeof reply !== 'object' || !texts(reply.text).length) return null;
    const array = (value) => (Array.isArray(value) ? value : []);
    return {
      id: isText(reply.id) ? reply.id : 'reply',
      lang: reply.lang === 'ru' ? 'ru' : 'en',
      text: texts(reply.text), list: texts(reply.list), after: texts(reply.after),
      stats: array(reply.stats).filter((s) => Array.isArray(s) && isText(s[0]) && isText(s[1])).map((s) => [s[0], s[1]]).slice(0, 6),
      projects: array(reply.projects).filter((slug) => slugs.includes(slug)).slice(0, 6),
      source: slugs.includes(reply.source) ? reply.source : null,
      links: array(reply.links).filter((id) => typeof id === 'string' && isLink(id)),
      followUps: array(reply.followUps).filter((c) => c && isText(c.id) && isText(c.label)).map(({ id, label }) => ({ id, label })).slice(0, 3),
    };
  }

  // Without sessionStorage the conversation lasts until the page changes.
  const empty = () => ({ v: VERSION, open: false, turns: [] });
  function load(slugs) {
    try {
      const saved = JSON.parse(sessionStorage.getItem(KEY));
      if (!saved || saved.v !== VERSION || !Array.isArray(saved.turns)) return empty();
      const turns = saved.turns.slice(-MAX).filter((t) => t && isText(t.question)).map((t) => ({
        question: t.question.slice(0, 300), topicId: isText(t.topicId) ? t.topicId : null,
        lang: t.lang === 'ru' ? 'ru' : 'en', page: isText(t.page) ? t.page : '', reply: cleanReply(t.reply, slugs),
        failed: t.failed === true, shown: t.shown === 'ru' ? 'ru' : 'en',
      }));
      return { v: VERSION, open: saved.open === true, scroll: Number.isFinite(saved.scroll) ? saved.scroll : null, turns };
    } catch (error) { return empty(); }
  }
  function save(state) {
    if (state.turns.length > MAX) state.turns.splice(0, state.turns.length - MAX);
    try { sessionStorage.setItem(KEY, JSON.stringify(state)); } catch (error) { /* storage blocked or full */ }
  }

  Object.assign(PA, { LINKS, isLink, inCatalogueOrder, cleanReply, store: { KEY, load, save } });
})();
