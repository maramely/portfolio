/* PORTFOLIO ASSISTANT: the only file every page loads.

   It reads the mode from data/assistant/config.json and draws the button.
   The chat itself loads on first use, or at once if it was open on the
   previous page. "off", an unknown mode or a missing config: nothing is
   drawn and nothing else loads.                                           */
(function () {
  const script = document.currentScript, html = document.documentElement;
  const base = new URL('../../', script.src).href, version = new URL(script.src).search;
  const PA = globalThis.PortfolioAssistant = globalThis.PortfolioAssistant || {};
  const TEXT = {
    en: { tip: 'Ask about Marina’s work', label: 'Ask a question', close: 'Close chat' },
    ru: { tip: 'Спросить о работе Марины', label: 'Задать вопрос', close: 'Закрыть чат' },
  };
  const FILES = ['data/assistant/strings.js', 'data/assistant/knowledge.js', 'js/assistant/store.js', 'js/assistant/subjects.js', 'js/assistant/matcher.js', 'js/assistant/follow-ups.js', 'js/assistant/provider-demo.js', 'js/assistant/ui.js'];
  const touch = matchMedia('(hover: none)');
  const lang = () => (html.lang === 'ru' ? 'ru' : 'en');
  const session = {
    get(key) { try { return sessionStorage.getItem(key); } catch (error) { return null; } },
    set(key, value) { try { sessionStorage.setItem(key, value); } catch (error) { /* storage blocked */ } },
  };
  let button = null, label, tip, loading = null, open = false, mode = null;

  const stylesheet = (path) => new Promise((resolve, reject) => {
    const link = document.createElement('link');
    link.rel = 'stylesheet';
    link.href = base + path + version;
    link.onload = resolve;
    link.onerror = () => { link.remove(); reject(new Error(path)); };
    document.head.append(link);
  });
  const code = (path) => new Promise((resolve, reject) => {
    const file = document.createElement('script');
    file.async = false; // in order
    file.src = base + path + version;
    file.onload = resolve;
    file.onerror = () => { file.remove(); reject(new Error(path)); };
    document.head.append(file);
  });
  function loadChat() {
    loading = loading || Promise.all([stylesheet('css/assistant.css'), ...FILES.map(code)])
      .then(() => PA.createChat({ button, mode, base, setOpen, lang }))
      .catch((error) => { loading = null; throw error; }); // the next click tries again
    return loading;
  }

  function syncText() {
    const text = TEXT[lang()];
    label.textContent = text.label;
    tip.textContent = text.tip;
    button.setAttribute('aria-label', open ? text.close : touch.matches ? text.label : text.tip);
  }
  // Closed by touch, not with a key: the button keeps its focus but shows no focus ring.
  let touched = false;
  function setOpen(value) {
    open = value;
    button.classList.toggle('is-touched', !open && touched);
    button.classList.toggle('is-open', open);
    button.setAttribute('aria-expanded', String(open));
    fold();
    syncText();
  }

  // Touch screens have no tooltip: once per visit the button shows its label,
  // then folds to a circle on the first scroll or after six seconds.
  function fold() { button.classList.remove('is-labelled'); }
  function unfold() {
    if (!touch.matches || session.get('portfolio-assistant-label')) return;
    session.set('portfolio-assistant-label', 'shown');
    button.classList.add('is-labelled');
    setTimeout(fold, 6000);
    const from = scrollY;
    addEventListener('scroll', function onScroll() {
      if (Math.abs(scrollY - from) < 24) return;
      removeEventListener('scroll', onScroll);
      fold();
    }, { passive: true });
  }

  // Never over the footer's text.
  function keepOffFooter() {
    const footer = document.querySelector('.site-footer');
    if (!footer) return;
    let frame = 0;
    const update = () => {
      frame = 0;
      html.style.setProperty('--pa-lift', `${Math.max(0, Math.round(html.clientHeight - footer.getBoundingClientRect().top))}px`);
    };
    const queue = () => { frame = frame || requestAnimationFrame(update); };
    addEventListener('scroll', queue, { passive: true });
    addEventListener('resize', queue);
    if (typeof ResizeObserver === 'function') new ResizeObserver(queue).observe(document.body);
    update();
  }

  async function draw() {
    if (button) return;
    button = document.createElement('button');
    button.type = 'button';
    button.className = 'pa-button';
    button.setAttribute('aria-haspopup', 'dialog');
    button.setAttribute('aria-expanded', 'false');
    button.innerHTML = '<span class="pa-button__label" data-no-typograph></span><span class="pa-button__icon" aria-hidden="true"><svg class="pa-button__chat" viewBox="0 0 24 24"><path d="M13.4 4.55A8.3 8.3 0 0 0 4.1 16.55l-.95 3.3a.9.9 0 0 0 1.1 1.1l3.25-1A8.3 8.3 0 0 0 19.5 10.9"/><path class="pa-button__spark" d="M18.5 2.1c.45 2.15 1.3 3 3.4 3.4-2.1.45-2.95 1.3-3.4 3.4-.45-2.1-1.3-2.95-3.4-3.4 2.1-.4 2.95-1.25 3.4-3.4z"/></svg><svg class="pa-button__close" viewBox="0 0 24 24"><path d="M6.5 6.5l11 11M17.5 6.5l-11 11"/></svg></span><span class="pa-button__tip" aria-hidden="true" data-no-typograph></span>';
    [label, tip] = [button.querySelector('.pa-button__label'), button.querySelector('.pa-button__tip')];
    syncText();
    const warm = () => { loadChat().catch(() => {}); };
    button.addEventListener('pointerenter', warm, { once: true });
    // The icon greets a mouse once per hover and finishes even if the mouse leaves.
    button.addEventListener('pointerenter', (event) => {
      if (event.pointerType !== 'mouse' || open || button.classList.contains('is-greeting')) return;
      button.classList.add('is-greeting');
      setTimeout(() => button.classList.remove('is-greeting'), 460);
    });
    button.addEventListener('focus', warm, { once: true });
    button.addEventListener('click', () => {
      button.classList.add('is-loading');
      loadChat().then((chat) => chat.toggle(), () => {}).finally(() => button.classList.remove('is-loading'));
    });
    addEventListener('pointerdown', (event) => { touched = event.pointerType !== 'mouse'; }, { capture: true, passive: true });
    addEventListener('keydown', () => { touched = false; button.classList.remove('is-touched'); }, true);
    button.addEventListener('blur', () => button.classList.remove('is-touched'));
    document.addEventListener('langchange', syncText);
    try { await stylesheet('css/assistant-button.css'); } catch (error) { button = null; return; }
    if (mode !== 'demo') { button = null; return; }
    document.body.append(button);
    keepOffFooter();
    unfold();
    const saved = session.get('portfolio-assistant');
    if (saved && saved.includes('"open":true')) loadChat().then((chat) => chat.restore(), () => {});
  }

  async function readMode() {
    try {
      const response = await fetch(`${base}data/assistant/config.json`, { cache: 'no-cache' });
      const { mode: value } = await response.json();
      return value === 'demo' ? 'demo' : 'off';
    } catch (error) { return 'off'; }
  }
  // The mode seen on the previous page draws the button without a wait; the config still decides.
  function start() {
    mode = session.get('portfolio-assistant-mode');
    if (mode === 'demo') draw();
    readMode().then((current) => {
      mode = current;
      session.set('portfolio-assistant-mode', current);
      if (current === 'demo') draw();
      else if (button) { if (PA.chat) PA.chat.destroy(); button.remove(); }
    });
  }
  if (session.get('portfolio-assistant-mode') === 'demo') start();
  else if (document.readyState === 'complete') start();
  else addEventListener('load', start, { once: true });
})();
