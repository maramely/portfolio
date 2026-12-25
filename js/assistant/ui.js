/* PORTFOLIO ASSISTANT: the chat window. Loaded by loader.js on first use.

   It knows nothing about where answers come from: it asks a provider
   (see provider-demo.js) and draws the Reply as text, never as HTML.      */
(function () {
  const PA = globalThis.PortfolioAssistant;
  const TIMEOUT = 8000, MAX_LENGTH = 300; // ms, characters
  const SKIP = ['repeat', 'fallback', 'offTopic', 'hello']; // don't change what the talk is about
  const html = document.documentElement;
  const small = matchMedia('(max-width: 720px), (max-height: 500px)');
  const hasKeyboard = matchMedia('(hover: hover) and (pointer: fine)');
  const ICONS = {
    close: 'M6 6l12 12M18 6L6 18',
    reset: 'M12 5H8a4 4 0 0 0-4 4v7a4 4 0 0 0 4 4h7a4 4 0 0 0 4-4v-4M18 3v6M15 6h6',
    send: 'M12 19V5M6 11l6-6 6 6',
    out: 'M7 17 17 7M8 7h9v9', // the arrow of the site's .pill--out
  };

  // Local checks only: ?simulate=error,timeout,ok decides how the next replies go.
  if (/^(localhost|127\.0\.0\.1)$/.test(location.hostname)) {
    const faults = (new URLSearchParams(location.search).get('simulate') || '').split(',').filter(Boolean);
    if (faults.length) PA.nextFault = () => { const next = faults.shift(); return next === 'ok' ? null : next; };
  }

  function el(tag, className, text) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text != null) node.textContent = text;
    return node;
  }
  function icon(name) {
    const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg'), path = document.createElementNS(svg.namespaceURI, 'path');
    svg.setAttribute('viewBox', '0 0 24 24');
    svg.setAttribute('aria-hidden', 'true');
    path.setAttribute('d', ICONS[name]);
    svg.append(path);
    return svg;
  }
  const pick = (value, lang) => (value && typeof value === 'object' ? value[lang] || value.en : value);
  const tidy = (text, lang) => (typeof typograph === 'function' ? typograph(text, lang) : text).replace(/(\p{L})-(?=\p{L})/gu, '$1\u2011');

  PA.createChat = function createChat({ button, mode, base, setOpen, lang }) {
    if (PA.chat) return PA.chat;
    const provider = PA.demo;
    const projects = PA.inCatalogueOrder(PROJECTS.filter((p) => p.ready));
    const bySlug = new Map(projects.map((p) => [p.slug, p]));
    // A project hidden on the site is hidden here, whatever the knowledge file says.
    const slugs = Object.keys(PA.kb.cases).filter((slug) => bySlug.has(slug));
    const slug = (html.dataset.page === 'case' && slugs.find((s) => location.pathname.replace(/\.html$/, '').endsWith(`/${s}`))) || null;
    const page = slug || html.dataset.page || 'home';
    const t = () => PA.strings[lang()];
    let state = PA.store.load(slugs), job = null;

    /* ---------- The window ---------- */
    const dialog = el('dialog', 'pa-window');
    dialog.id = 'pa-window';
    dialog.tabIndex = -1;
    ['data-no-typograph', 'data-no-dots'].forEach((name) => dialog.setAttribute(name, ''));
    dialog.setAttribute('aria-labelledby', 'pa-title');
    const title = el('h2', 'pa-title');
    title.id = 'pa-title';
    const iconButton = (name) => { const b = el('button', 'pa-icon'); b.type = 'button'; b.append(icon(name)); return b; };
    const reset = iconButton('reset'), close = iconButton('close'), header = el('header', 'pa-header');
    header.append(title, reset, close);
    const log = el('div', 'pa-log'), status = el('p', 'visually-hidden');
    log.tabIndex = 0;
    log.setAttribute('role', 'region');
    status.setAttribute('role', 'status');
    const form = el('form', 'pa-form'), input = el('input', 'pa-input'), send = el('button', 'pa-send');
    Object.assign(input, { type: 'text', name: 'question', maxLength: MAX_LENGTH, autocomplete: 'off', enterKeyHint: 'send' });
    send.type = 'submit';
    send.append(icon('send'));
    form.append(input, send);
    const tip = el('span', 'pa-tip'); // its words are the button's aria-label
    tip.setAttribute('aria-hidden', 'true');
    dialog.append(header, log, form, status, tip);
    button.before(dialog);
    button.setAttribute('aria-controls', dialog.id);

    /* ---------- Tooltips of the icon buttons ---------- */
    const TIP_DELAY = 200, TIP_GAP = 8; // ms, px
    let tipFor = null, tipTimer = 0;
    const tipShown = () => tip.classList.contains('is-on');
    function hideTip() { clearTimeout(tipTimer); tip.classList.remove('is-on'); }
    function dropTip() { hideTip(); tipFor = null; }
    // Fixed, so the window's rounded edge doesn't cut it; kept inside the window and the screen.
    function showTip(control) {
      hideTip();
      tipFor = control;
      tip.textContent = control.getAttribute('aria-label');
      const at = control.getBoundingClientRect(), box = dialog.getBoundingClientRect(), above = control === send;
      const left = Math.max(box.left, 0) + TIP_GAP, right = Math.min(box.right, html.clientWidth) - TIP_GAP - tip.offsetWidth;
      tip.style.left = `${Math.max(left, Math.min(at.left + (at.width - tip.offsetWidth) / 2, right))}px`;
      tip.style.top = `${above ? at.top - TIP_GAP - tip.offsetHeight : at.bottom + TIP_GAP}px`;
      tip.classList.toggle('is-above', above);
      tip.classList.add('is-on');
    }
    // By position, because a disabled Send button gets no pointer events of its own.
    function hoverTip(event) {
      if (event.pointerType === 'touch') return;
      const control = [reset, close, send].find((b) => {
        const r = b.getBoundingClientRect();
        return r.width && event.clientX >= r.left && event.clientX < r.right && event.clientY >= r.top && event.clientY < r.bottom;
      }) || null;
      if (control === tipFor) return;
      hideTip();
      tipFor = control;
      if (control) tipTimer = setTimeout(() => showTip(control), TIP_DELAY);
    }
    [header, form].forEach((part) => {
      part.addEventListener('pointermove', hoverTip);
      part.addEventListener('pointerleave', dropTip);
    });
    [reset, close, send].forEach((b) => {
      b.addEventListener('focus', () => { if (b.matches(':focus-visible')) showTip(b); });
      b.addEventListener('blur', dropTip);
      b.addEventListener('pointerdown', hideTip);
      b.addEventListener('click', hideTip);
    });
    // Escape puts away an open tooltip first; the next one closes the chat.
    document.addEventListener('keydown', (event) => {
      if (event.key !== 'Escape' || !tipShown()) return;
      event.preventDefault();
      event.stopPropagation();
      hideTip();
    }, true);
    addEventListener('resize', dropTip);

    /* ---------- Messages ---------- */
    function link(text, href, newTab) {
      // The arrow keeps to the last word, so it never starts a line of its own.
      const a = el('a', 'pa-link'), cut = text.lastIndexOf(' ') + 1, end = el('span', 'pa-link__end', text.slice(cut)), arrow = icon('out');
      arrow.setAttribute('class', 'icon');
      end.append(arrow);
      a.append(text.slice(0, cut), end);
      a.href = href;
      if (newTab) { a.target = '_blank'; a.rel = 'noopener'; }
      return a;
    }
    function linkTo(id, language) {
      const text = PA.strings[language].links[id];
      // The home page may be open as /en or /ru, so its own sections need no address.
      const inPage = html.dataset.page === 'home' && String(PA.LINKS[id]).startsWith('#');
      if (id !== 'cv') {
        const a = link(text, (inPage ? '' : base) + PA.LINKS[id]);
        a.dataset.link = id;
        return a;
      }
      const a = link(text, base + CONTENT[language]['nav.resumeHref'].replace(/^(\.\.?\/)+/, ''), true);
      a.append(el('span', 'visually-hidden', ` (${PA.strings[language].newTab})`));
      return a;
    }
    function card(project, language) {
      const a = el('a', 'pa-card'), cover = el('span', 'pa-card__cover'), text = el('span', 'pa-card__text'), img = el('img');
      a.href = `${base}cases/${project.slug}`;
      Object.assign(img, { loading: 'lazy', decoding: 'async', width: project.coverWidth, height: project.coverHeight, alt: pick(project.coverAlt, language) || '' });
      if (project.coverPosition) img.style.objectPosition = project.coverPosition;
      img.addEventListener('error', () => img.remove());
      img.src = base + pick(project.cover, language);
      const name = el('span', 'pa-card__title', tidy(pick(project.title, language), language));
      const meta = el('span', 'pa-card__meta', `${pick(project.company, language)} · ${project.year}`);
      a.setAttribute('aria-label', `${pick(project.title, language)}, ${pick(project.company, language)}, ${project.year}`);
      cover.append(img);
      text.append(name, meta);
      a.append(cover, text);
      return a;
    }
    const list = (items, className, draw) => {
      const ul = el('ul', className);
      ul.setAttribute('role', 'list');
      items.forEach((item) => { const li = el('li'); li.append(...[draw(item)].flat()); ul.append(li); });
      return ul;
    };
    function answer(reply) {
      const box = el('div', 'pa-message pa-message--answer'), language = reply.lang, say = (text) => tidy(text, language);
      box.lang = language;
      box.append(...reply.text.map((text) => el('p', null, say(text))));
      if (reply.stats.length) box.append(list(reply.stats, 'pa-stats', ([value, label]) => [el('strong', null, value.replace(/ /g, '\u00a0')), ` ${say(label)}`]));
      if (reply.list.length) box.append(list(reply.list, 'pa-list', say));
      box.append(...reply.after.map((text) => el('p', null, say(text))));
      if (reply.projects.length) box.append(list(reply.projects.map((s) => bySlug.get(s)), 'pa-cards', (project) => card(project, language)));
      const links = reply.links.filter((id) => !(id === 'projects' && html.dataset.page === 'projects')).map((id) => linkTo(id, language));
      if (reply.source && reply.source !== slug) links.unshift(link(tidy(`${PA.strings[language].caseLink} ${pick(bySlug.get(reply.source).title, language)}`, language), `${base}cases/${reply.source}`));
      if (links.length) box.append(list(links, 'pa-links', (a) => a));
      return box;
    }
    function waiting(turn) {
      const text = PA.strings[turn.lang].loading[turn.kind || 'general'];
      const p = el('p', 'pa-message pa-message--answer pa-message--waiting', tidy(text, turn.lang)), dots = el('span', 'pa-dots');
      p.lang = turn.lang;
      dots.setAttribute('aria-hidden', 'true');
      dots.append(el('i'), el('i'), el('i'));
      p.append(dots);
      return p;
    }
    function failure(turn) {
      const box = el('div', 'pa-message pa-message--answer'), again = el('button', 'pa-chip', t().retry);
      again.type = 'button';
      again.addEventListener('click', () => { if (!job) { request(turn); focusBack(); } });
      box.append(el('p', null, tidy(t().error, lang())), again);
      return box;
    }
    function chip(label, onClick) {
      const b = el('button', 'pa-chip', tidy(label, /[а-яё]/i.test(label) ? 'ru' : 'en'));
      b.type = 'button';
      b.addEventListener('click', () => { if (!job) onClick(b); });
      return b;
    }
    const question = ({ id, label }) => chip(label, () => ask(label, id));
    // "Ask about this project" opens three questions in its own place.
    const aboutCase = () => chip(t().aboutCase, (b) => {
      const three = PA.caseStarters(slug, lang()).map(question);
      b.replaceWith(...three);
      three[0].focus({ preventScroll: true });
    });

    /* ---------- What has been said ---------- */
    const answered = () => state.turns.filter((turn) => turn.reply && !SKIP.includes(turn.reply.id));
    function context() {
      const here = answered().filter((turn) => turn.page === page), last = here[here.length - 1];
      return {
        context: { page: slug, last: last ? PA.slugOf(last.reply.id) : null, asked: new Set(answered().map((turn) => turn.reply.id)), projects: projects.filter((p) => slugs.includes(p.slug)) },
        history: here.map((turn) => ({ question: turn.question, id: turn.reply.id })), // this page only: a new page is a new subject
      };
    }
    function suggestions() {
      const last = state.turns[state.turns.length - 1];
      if (!last) return [...(slug ? [aboutCase()] : []), ...PA.starters(lang()).map(question)];
      if (!last.reply || job) return [];
      const talk = answered(), subject = talk.length ? talk[talk.length - 1].reply.id : 'hello';
      const next = (onCase) => PA.followUps(subject, { asked: context().context.asked, page: onCase, lang: lang() });
      if (last.page !== page) return [...(slug ? [aboutCase()] : []), ...next(null).slice(0, slug ? 2 : 3).map(question)];
      if (last.shown === lang()) return last.reply.followUps.map(question);
      return next(slug).map(question); // the language of the page has changed
    }

    /* ---------- Drawing ---------- */
    function drawTurn(turn) {
      const node = el('div', 'pa-turn'), asked = el('p', 'pa-message pa-message--question');
      asked.append(el('span', 'visually-hidden', `${t().you} `), tidy(turn.question, turn.lang));
      node.append(asked, turn.reply ? answer(turn.reply) : turn === (job && job.turn) ? waiting(turn) : failure(turn));
      turn.node = node;
      return node;
    }
    function drawWelcome() {
      const box = el('div', 'pa-message pa-message--answer');
      box.append(el('p', null, t().greeting), el('p', 'pa-welcome', tidy(t().welcome, lang())));
      return box;
    }
    let welcome, chips;
    function drawChips() {
      const items = suggestions(), next = el('div', `pa-chips${state.turns.length ? '' : ' pa-chips--first'}`);
      next.setAttribute('role', 'group');
      next.setAttribute('aria-label', t().suggestions);
      next.append(...items);
      next.hidden = !items.length;
      if (chips && chips.isConnected) chips.replaceWith(next); else log.append(next);
      chips = next;
    }
    function drawTexts() {
      const text = t();
      dialog.lang = lang();
      title.textContent = text.title;
      input.placeholder = text.placeholder;
      input.setAttribute('aria-label', text.input);
      log.setAttribute('aria-label', text.log);
      [[reset, text.reset], [close, text.close], [send, text.send]].forEach(([b, name]) => { b.setAttribute('aria-label', name); });
      dropTip();
      const fresh = drawWelcome();
      if (welcome) welcome.replaceWith(fresh);
      welcome = fresh;
    }
    function draw() {
      drawTexts();
      log.replaceChildren(welcome, ...state.turns.map(drawTurn));
      chips = null;
      drawChips();
      sync();
    }
    function sync() {
      send.disabled = Boolean(job) || !input.value.trim();
      reset.hidden = !state.turns.length;
      log.querySelectorAll('.pa-turn .pa-chip').forEach((b) => { b.disabled = Boolean(job); });
    }
    const save = () => PA.store.save({ ...state, turns: state.turns.map(({ node, ...turn }) => turn) });
    // The last question at the top if its answer is long, otherwise the end of the conversation.
    function showLatest() {
      const last = state.turns[state.turns.length - 1];
      if (last && last.node) log.scrollTop = last.node.offsetTop - 16;
    }

    /* ---------- Asking ---------- */
    function ask(text, topicId) {
      const said = text.trim().slice(0, MAX_LENGTH);
      if (job || !said) return;
      const turn = { question: said, topicId: topicId || null, lang: PA.langOf(said, lang()), page, reply: null };
      state.turns.push(turn);
      request(turn);
      focusBack();
    }
    function request(turn) {
      const controller = new AbortController(), mine = { turn, controller };
      job = mine;
      delete turn.failed;
      turn.page = page;
      const { context: about, history } = context();
      const query = { question: turn.question, topicId: turn.topicId, lang: lang(), context: about, history, signal: controller.signal };
      turn.kind = provider.kind(query);
      const old = turn.node, node = drawTurn(turn);
      if (old && old.isConnected) old.replaceWith(node); else log.insertBefore(node, chips);
      node.classList.add('is-new');
      drawChips();
      sync();
      showLatest();
      status.textContent = `${PA.strings[turn.lang].loading[turn.kind]}…`;
      save();
      const finish = (reply) => {
        if (job !== mine) return; // cancelled or already finished: a late reply changes nothing
        clearTimeout(limit);
        job = null;
        controller.abort();
        turn.reply = PA.cleanReply(reply, slugs);
        if (turn.reply) turn.shown = turn.reply.lang; else turn.failed = true;
        const atEnd = log.scrollHeight - log.scrollTop - log.clientHeight < 60, before = turn.node;
        before.replaceWith(drawTurn(turn));
        turn.node.classList.add('is-answered');
        drawChips();
        sync();
        if (atEnd) showLatest(); // unless the visitor has scrolled up to read
        status.lang = turn.reply ? turn.reply.lang : lang();
        status.textContent = turn.reply ? [...turn.reply.text, ...turn.reply.stats.map((s) => s.join(' ')), ...turn.reply.list, ...turn.reply.after].join(' ') : t().error;
        save();
      };
      const limit = setTimeout(() => finish(null), TIMEOUT);
      provider.ask(query).then(finish, () => finish(null));
    }
    function cancel() {
      if (!job) return;
      const { controller } = job;
      job = null;
      controller.abort();
    }
    // Back to typing, but a tap on a chip must not open the phone's keyboard.
    function focusBack() {
      if (document.activeElement === input) return;
      (hasKeyboard.matches ? input : log).focus({ preventScroll: true });
    }
    form.addEventListener('submit', (event) => {
      event.preventDefault();
      if (job || !input.value.trim()) return; // the draft stays
      const text = input.value;
      input.value = '';
      ask(text);
    });
    input.addEventListener('input', sync);
    reset.addEventListener('click', () => {
      cancel();
      state.turns = [];
      status.textContent = '';
      save();
      draw();
      log.scrollTop = 0;
      focusBack();
    });

    /* ---------- Opening and closing ---------- */
    // Full screen it is a modal dialog; in the corner the page behind stays usable.
    function show() {
      if (small.matches) {
        if (!dialog.open) dialog.showModal();
        html.classList.add('pa-locked');
      } else dialog.setAttribute('open', '');
      fit();
    }
    function hide() {
      dropTip();
      if (dialog.matches(':modal')) { dialog.close(); } else dialog.removeAttribute('open');
      html.classList.remove('pa-locked');
      ['--pa-height', '--pa-top'].forEach((name) => dialog.style.removeProperty(name));
    }
    function openChat({ focus = true } = {}) {
      if (dialog.open) return;
      state.open = true;
      setOpen(true);
      show();
      if (focus) {
        showLatest();
        (hasKeyboard.matches ? input : dialog).focus({ preventScroll: true });
      }
      save();
    }
    function closeChat({ focus = true } = {}) {
      if (!dialog.open) return;
      hide();
      state.open = false;
      setOpen(false);
      if (focus) button.focus({ preventScroll: true });
      save();
    }
    close.addEventListener('click', () => closeChat());
    dialog.addEventListener('cancel', (event) => { event.preventDefault(); closeChat(); });
    dialog.addEventListener('keydown', (event) => {
      if (event.key !== 'Escape' || event.isComposing) return;
      event.preventDefault();
      closeChat();
    });
    button.addEventListener('keydown', (event) => { if (event.key === 'Escape') closeChat(); });
    // On a phone the chat covers the page, so a link closes it to show where it leads.
    // Contact closes it at any width: the window would cover the ways to get in touch.
    log.addEventListener('click', (event) => {
      const a = event.target.closest('a');
      if (a && !a.target && (small.matches || a.dataset.link === 'contact') && !event.metaKey && !event.ctrlKey) closeChat({ focus: false });
    });
    small.addEventListener('change', () => {
      if (!dialog.open) return;
      const focused = dialog.contains(document.activeElement) ? document.activeElement : null;
      hide();
      show();
      if (focused) focused.focus({ preventScroll: true });
    });

    // The full-screen chat fits the part of the screen the keyboard leaves free: iOS shrinks
    // and pans the visual viewport and leaves the page as it is.
    const view = window.visualViewport;
    function fit() {
      if (!view || !dialog.open || !small.matches || view.scale > 1.01) return;
      const atEnd = log.scrollHeight - log.scrollTop - log.clientHeight < 40;
      dialog.style.setProperty('--pa-height', `${Math.round(view.height)}px`);
      dialog.style.setProperty('--pa-top', `${Math.max(0, Math.round(view.offsetTop))}px`);
      dialog.classList.toggle('has-keyboard', html.clientHeight - view.height > 120);
      if (atEnd) log.scrollTop = log.scrollHeight;
    }
    if (view) ['resize', 'scroll'].forEach((name) => view.addEventListener(name, fit));

    /* ---------- The page around it ---------- */
    document.addEventListener('langchange', () => {
      const top = log.scrollTop;
      drawTexts();
      state.turns.forEach((turn) => { if (!turn.reply && turn !== (job && job.turn)) turn.node.replaceWith(drawTurn(turn)); });
      drawChips();
      sync();
      log.scrollTop = top;
    });
    addEventListener('pagehide', () => { state.scroll = dialog.open ? log.scrollTop : null; save(); });
    // Back or Forward may bring this page back as it was: take over what was said since.
    addEventListener('pageshow', (event) => {
      if (!event.persisted) return;
      cancel();
      state = PA.store.load(slugs);
      draw();
      if (state.open && !small.matches) { setOpen(true); show(); showLatest(); }
      else { hide(); setOpen(false); }
      resume();
    });
    // A question left without a reply by a page change is asked again.
    function resume() {
      const last = state.turns[state.turns.length - 1];
      if (last && !last.reply && !last.failed) request(last);
    }

    draw();
    resume();
    PA.chat = {
      toggle: () => (dialog.open ? closeChat() : openChat()),
      // After a page change: as it was, without taking the focus. Phones show the page.
      restore() {
        if (small.matches) { state.open = false; save(); return; }
        const { scroll } = state;
        dialog.classList.add('is-restored');
        openChat({ focus: false });
        if (Number.isFinite(scroll)) log.scrollTop = scroll; else showLatest();
      },
      destroy() { cancel(); hide(); dialog.remove(); },
    };
    return PA.chat;
  };
})();
