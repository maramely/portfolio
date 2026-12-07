/* ============================================
   i18n — переключение EN / RU
   Как это работает:
   1. Каждый элемент с текстом, который должен
      переводиться, помечен data-i18n="ключ"
      (для alt картинок — data-i18n-alt, для aria-label — data-i18n-aria, для href — data-i18n-href)
   2. При переключении языка мы проходим по всем
      таким элементам и берём перевод из CONTENT
   3. Язык живёт в адресе: …/en или …/ru на главной,
      ?lang=en или ?lang=ru после переключения на других страницах
      (если страница открыта файлом — адрес не
      меняется, язык всё равно переключается).
      Переключатель меняет адрес без перезагрузки
      (history API). Если страницу открыли сразу
      по …/ru, открывается ru/index.html — он
      перекидывает на /?lang=ru, а здесь
      адрес возвращается к …/ru.
   4. Выбор ещё и запоминается в localStorage —
      на случай захода на адрес без языка.
   ============================================ */

const LANGS = ['en', 'ru'];
const LANG_IN_PATH = /\/(en|ru)\/?$/;

// Site root, e.g. "/" — the path without index.html or /en|/ru
function siteBase() {
  let path = location.pathname.replace(/index\.html$/, '').replace(LANG_IN_PATH, '/');
  if (!path.endsWith('/')) path += '/';
  return path;
}

function langFromUrl() {
  const fromPath = location.pathname.match(LANG_IN_PATH)?.[1];
  const fromQuery = new URLSearchParams(location.search).get('lang');
  return [fromPath, fromQuery].find((l) => LANGS.includes(l)) || null;
}

function languageUrl(lang) {
  const url = new URL(location.href);
  if (location.protocol.startsWith('http') && document.documentElement.dataset.page === 'home') {
    url.pathname = siteBase() + lang;
    url.searchParams.delete('lang');
  } else {
    url.searchParams.set('lang', lang);
  }
  return url;
}

function updateLanguageLinks() {
  document.querySelectorAll('.lang-switch__opt').forEach((option) => {
    option.href = languageUrl(option.dataset.lang).href;
  });
}

/* Job duration under role/dates: data-start="2025-03" data-end="2025-10|present".
   Months are counted inclusively, the first and the last one too (Mar–Oct = 8),
   like on LinkedIn; "present" is the current month. Shown as years and months, not rounded. */
function formatDuration(start, end, lang) {
  const [sy, sm] = start.split('-').map(Number);
  const now = new Date();
  const [ey, em] = end === 'present' ? [now.getFullYear(), now.getMonth() + 1] : end.split('-').map(Number);
  const total = (ey - sy) * 12 + (em - sm) + 1;
  const years = Math.floor(total / 12), months = total % 12;
  const parts = [];
  if (lang === 'ru') {
    const mod10 = years % 10, mod100 = years % 100;
    const word = mod10 === 1 && mod100 !== 11 ? 'год'
      : mod10 >= 2 && mod10 <= 4 && (mod100 < 12 || mod100 > 14) ? 'года' : 'лет';
    if (years) parts.push(`${years}\u00a0${word}`);
    if (months) parts.push(`${months}\u00a0мес.`);
  } else {
    if (years) parts.push(`${years}\u00a0${years === 1 ? 'yr' : 'yrs'}`);
    if (months) parts.push(`${months}\u00a0${months === 1 ? 'mo' : 'mos'}`);
  }
  return parts.join(' ');
}

/* ============================================
   TYPOGRAPH — non-breaking spaces, so lines don't end on a preposition,
   a dash doesn't start a line, a number stays with its unit and a short
   abbreviation isn't left alone on the last line.
   typograph(text, lang) works on a plain string; typographTree(root, lang)
   runs it over the text nodes of a subtree and leaves markup, attributes,
   <script>, <style>, <code> and SVG alone.
   ============================================ */
const NBSP = ' ';
const TYPO_SHORT = {
  ru: new Set(('в к с у о и а но на по за из от до во ко со об не ни же бы ли да ' +
    'как что для при про над под без или').split(' ')),
  en: new Set(['a', 'i', 'of', 'to', 'in', 'on'])
};
const IS_DASH = /^[—–]$/;
const IS_NUMBER = /^\d+(?:[.,]\d+)?(?:[–-]\d+)?[+%]?$/; // 10, 1,5, 6+, 40%, 21–30
const IS_ABBR = /^(?:[A-ZА-ЯЁ]{2,4}|[A-ZА-ЯЁ]{1,3}\/[A-ZА-ЯЁ]{1,3})$/; // ПО, ЕС, СНГ, UX/UI
const HAS_WORD = /[\p{L}\d]/u;
const OPENING = /^[«„“"'(\[]+/;
const CLOSING = /[»“”"')\].,:;!?…]+$/;

// How many real words a token holds (it may already be glued with NBSP).
// One- and two-letter prepositions don't count: "и в EdTech" stays one short
// piece, so neither "и" nor "в" is left at the end of a line.
const isTiny = (part) => part.replace(OPENING, '').length <= 2 && !/\d/.test(part);
const wordsIn = (token) => token.split(NBSP).filter((part) => HAS_WORD.test(part) && !isTiny(part)).length;

function isShortWord(token, lang) {
  const word = token.split(NBSP).pop().replace(OPENING, '');
  if (lang === 'en') return word === 'I' || (word !== 'I' && TYPO_SHORT.en.has(word.toLowerCase()));
  return TYPO_SHORT.ru.has(word.toLowerCase());
}

function typograph(text, lang) {
  if (!text) return text;
  // number ranges stay on one line: "3–4", "2020–2021" (a word joiner after the dash)
  text = text.replace(/(\d)([–—])(?=\d)/g, '$1$2\u2060');
  if (!/\s/.test(text)) return text;
  // ["", " ", "word", " ", "word", …]: even = tokens, odd = whitespace runs
  const parts = text.split(/([ \t\n\r]+)/);
  const tokens = parts.filter((_, i) => i % 2 === 0);
  const n = tokens.length;
  if (n < 2) return text;

  // candidate joins between token i and i + 1, by priority
  const candidates = [];
  for (let i = 0; i < n - 1; i++) {
    const left = tokens[i], right = tokens[i + 1];
    if (!left || !right) continue; // leading / trailing whitespace
    const lastLeft = left.split(NBSP).pop();
    if (IS_DASH.test(right.split(NBSP)[0])) candidates.push([1, i]);        // word —
    else if (isShortWord(left, lang)) candidates.push([1, i]);              // в работе
    else if (IS_NUMBER.test(lastLeft.replace(OPENING, '')) && HAS_WORD.test(right)) candidates.push([2, i]); // 10 лет
    else if (lang === 'ru' && IS_ABBR.test(right.split(NBSP)[0].replace(CLOSING, ''))) candidates.push([3, i]); // разработке ПО
  }
  // higher priority first; inside one priority from the right, so in "и в EdTech"
  // the preposition sticks to the word it belongs to
  candidates.sort((a, b) => a[0] - b[0] || b[1] - a[1]);

  const glued = new Array(n - 1).fill(false);
  const groupSize = (i) => { // words in the group around token i
    let size = wordsIn(tokens[i]);
    for (let j = i - 1; j >= 0 && glued[j]; j--) size += wordsIn(tokens[j]);
    for (let j = i; j < n - 1 && glued[j]; j++) size += wordsIn(tokens[j + 1]);
    return size;
  };
  candidates.forEach(([, i]) => {
    // never more than two words in one unbreakable piece
    if (groupSize(i) + groupSize(i + 1) <= 2) glued[i] = true;
  });

  return parts.map((part, k) => (k % 2 === 1 && glued[(k - 1) / 2] ? NBSP : part)).join('');
}

const TYPO_SKIP = 'script, style, code, pre, textarea, svg, [data-no-typograph]';

function typographTree(root, lang) {
  const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, {
    acceptNode: (node) => (node.parentElement?.closest(TYPO_SKIP) ? NodeFilter.FILTER_REJECT : NodeFilter.FILTER_ACCEPT)
  });
  const nodes = [];
  while (walker.nextNode()) nodes.push(walker.currentNode);

  nodes.forEach((node, i) => {
    let text = typograph(node.data, lang);
    // joins across inline elements: "эффектом в <span>EdTech</span>",
    // "<span>UX/UI-дизайнер</span> <span>— Нетология</span>"
    const next = nodes[i + 1]?.data.trimStart() || '';
    const block = (el) => el?.closest('p, li, dd, dt, h1, h2, h3, h4, h5, h6, figcaption, a, button');
    if (/[ \t\n\r]+$/.test(text) && block(node.parentElement) === block(nodes[i + 1]?.parentElement)) {
      const lastWord = text.trimEnd().split(/[ \t\n\r]+/).pop();
      if ((lastWord && isShortWord(lastWord, lang)) || IS_DASH.test(next[0] || '')) {
        text = text.replace(/[ \t\n\r]+$/, NBSP);
      }
    }
    // the last two words of a paragraph go together, so its last line is
    // never a single word (only when they are short enough to fit any screen)
    const own = block(node.parentElement);
    if (own?.matches(LAST_LINE_BLOCKS) && own !== block(nodes[i + 1]?.parentElement)) {
      text = glueLastWords(text, own);
    }
    if (text !== node.data) node.data = text;
  });
}

const LAST_LINE_BLOCKS = 'p, dd, .case-sec__list li';
const LAST_PAIR_MAX = 280; // px: the glued pair still fits the narrowest phone (320px minus side padding)
let measureCtx = null;

// width of a string in the element's font (canvas, no layout)
function textWidth(str, el) {
  measureCtx ||= document.createElement('canvas').getContext('2d');
  const style = getComputedStyle(el);
  measureCtx.font = `${style.fontWeight} ${style.fontSize} ${style.fontFamily}`;
  return measureCtx.measureText(str).width;
}

function glueLastWords(text, el) {
  const match = text.match(/^([\s\S]*?)([^ \t\n\r]+)[ \t\n\r]+([^ \t\n\r]+)([ \t\n\r]*)$/);
  if (!match) return text;
  const [, head, before, last, tail] = match;
  if (IS_DASH.test(before.split(NBSP).pop())) return text;         // "— Нетология": space after a dash stays
  if (wordsIn(before) + wordsIn(last) > 2) return text;             // never more than two words in one piece
  if (textWidth(`${before} ${last}`, el) > LAST_PAIR_MAX) return text;
  return head + before + NBSP + last + tail;
}

function applyLanguage(lang, { push = false } = {}) {
  document.documentElement.lang = lang;

  document.querySelectorAll('[data-i18n]').forEach((el) => {
    const key = el.getAttribute('data-i18n');
    const value = CONTENT[lang]?.[key];
    if (typeof value === 'string') el.textContent = typograph(value, lang);
  });

  document.querySelectorAll('[data-i18n-alt]').forEach((el) => {
    const value = CONTENT[lang]?.[el.getAttribute('data-i18n-alt')];
    if (value) el.alt = value;
  });

  document.querySelectorAll('[data-i18n-aria]').forEach((el) => {
    const value = CONTENT[lang]?.[el.getAttribute('data-i18n-aria')];
    if (value) el.setAttribute('aria-label', value);
  });

  // a link to a file per language; the path is from the site root
  document.querySelectorAll('[data-i18n-href]').forEach((el) => {
    const value = CONTENT[lang]?.[el.getAttribute('data-i18n-href')];
    if (value) el.setAttribute('href', (document.documentElement.dataset.root || '') + value);
  });

  document.querySelectorAll('[data-start]').forEach((el) => {
    el.textContent = formatDuration(el.dataset.start, el.dataset.end, lang);
  });

  document.querySelectorAll('.lang-switch__opt').forEach((opt) => {
    const active = opt.dataset.lang === lang;
    if (active) opt.setAttribute('aria-current', 'true');
    else opt.removeAttribute('aria-current');
  });

  if (location.protocol.startsWith('http')) {
    const home = document.documentElement.dataset.page === 'home';
    // Non-home pages keep the entry URL on load, including old .html aliases.
    const url = push || home ? languageUrl(lang).href : location.href;
    const addressChanged = url !== location.href;
    if (addressChanged || history.state?.lang !== lang) {
      try {
        history[push && addressChanged ? 'pushState' : 'replaceState']({ ...history.state, lang }, '', url);
      } catch (e) { /* keep the current address */ }
    }
  }
  updateLanguageLinks();

  try { localStorage.setItem('site-lang', lang); } catch (e) {}

  // let page scripts re-render language-dependent content (js/case.js)
  document.dispatchEvent(new CustomEvent('langchange', { detail: { lang } }));

  // static text that doesn't go through data-i18n, and joins across inline tags
  if (document.body) typographTree(document.body, lang);
  // and one look for every separator dot inside a line of text, now and
  // in whatever is drawn later
  if (document.body) {
    dotsTree(document.body);
    if (dotsWatch && !dotsWatch.on) {
      dotsWatch.on = true;
      dotsWatch.observe(document.body, { childList: true, subtree: true });
    }
  }
  document.documentElement.classList.remove('is-localizing');
}

/* ============================================
   SEPARATOR DOTS — "Senior Product Designer · Fintech", "2025 • Perlem",
   "01 · Problem & context", "Team · 8 people": a " · " or " • " between
   two parts of a line, wherever it comes from (the markup, content.js, a
   page script), becomes the same small drawn dot (css/style.css,
   .text-dot): 3px, in the colour of its line, 6px aside. Screen readers
   still read the "·". The line may break after the dot, never before it.
   Not in SVG (the "SCROLL DOWN •" ring), code or form fields.
   ============================================ */
const DOT_SKIP = 'script, style, svg, code, pre, textarea, [data-no-dots], .text-dot';
const DOT_RE = /[ \t\u00a0]+[·•][ \t\u00a0]+/g;
const HAS_DOT = /[ \t\u00a0]+[·•][ \t\u00a0]+/;

function dotsTree(root) {
  const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, {
    acceptNode: (node) => (
      !node.parentElement?.closest(DOT_SKIP) && HAS_DOT.test(node.data)
        ? NodeFilter.FILTER_ACCEPT : NodeFilter.FILTER_REJECT
    )
  });
  const nodes = [];
  while (walker.nextNode()) nodes.push(walker.currentNode);

  nodes.forEach((node) => {
    const parts = node.data.split(DOT_RE);
    const fragment = document.createDocumentFragment();
    parts.forEach((part, i) => {
      if (i) {
        const dot = document.createElement('span');
        dot.className = 'text-dot';
        dot.textContent = '\u00a0·\u00a0'; // no-break spaces: not collapsed, so it reads "a · b"
        fragment.append(dot, document.createElement('wbr'));
      }
      if (part) fragment.append(part);
    });
    node.replaceWith(fragment);
  });
}

// text a page script draws later (case sections, cards) gets its dots too:
// whatever is added to the page is looked through once, after the frame
// it came in (its own dots are skipped, so this never loops)
let dotsQueue = [];
const dotsWatch = typeof MutationObserver === 'function' && new MutationObserver((records) => {
  records.forEach((r) => r.addedNodes.forEach((n) => { if (n.nodeType === 1 || n.nodeType === 3) dotsQueue.push(n); }));
  if (dotsQueue.length !== 0 && !dotsWatch.pending) {
    dotsWatch.pending = true;
    requestAnimationFrame(() => {
      dotsWatch.pending = false;
      const batch = dotsQueue;
      dotsQueue = [];
      batch.forEach((n) => {
        if (!n.isConnected) return;
        dotsTree(n.nodeType === 1 ? n : n.parentElement);
      });
    });
  }
});

function initLanguage() {
  // handlers first: the switch keeps working even if something below fails
  document.querySelectorAll('.lang-switch__opt').forEach((opt) => {
    opt.addEventListener('click', (e) => {
      if (e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      e.preventDefault();
      if (opt.dataset.lang !== document.documentElement.lang) {
        applyLanguage(opt.dataset.lang, { push: true });
      }
    });
  });

  // Entries without an explicit language keep the language they first opened in.
  window.addEventListener('popstate', (event) => {
    const lang = langFromUrl() || event.state?.lang;
    if (LANGS.includes(lang) && lang !== document.documentElement.lang) applyLanguage(lang);
    else updateLanguageLinks();
  });
  window.addEventListener('hashchange', updateLanguageLinks);

  let saved = null;
  try { saved = localStorage.getItem('site-lang'); } catch (e) {}
  applyLanguage(langFromUrl() || [history.state?.lang, saved, 'en'].find((lang) => LANGS.includes(lang)));
}

document.addEventListener('DOMContentLoaded', initLanguage);
