/* ============================================
   COUNT-UP — prominent figures rise from zero once,
   when their block first comes into view.

   BLOCKS lists the metric blocks and, in each, the
   elements that hold a figure. All figures of a block
   move together (DURATION, ease-out). Only the first
   number of a value moves: in "11 of 12", "−37.8%" or
   "~3,400" the sign, the unit and the total stay still.
   Decimal and thousands separators come from the value
   itself, so each language keeps its own.

   The page always holds the final values. While a figure
   is moving, the final one keeps its place invisibly and
   the moving one lies over it, so nothing shifts; screen
   readers get the final value all along. With reduced
   motion, or if this script doesn't run, nothing changes.
   A language switch doesn't play a block again.
   ============================================ */

(function () {
  if (!('IntersectionObserver' in window) || !('MutationObserver' in window)) return;
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
  if (reduced.matches) return;

  const DURATION = 500;
  const BLOCKS = {
    '.case-counts': 'td b',
    '.case-overview__metrics': '.case-overview__metric-value',
    '.case-stats': '.case-stats__value',
    '.case-progress': '.case-progress__value',
    '.case-results__grid': '.case-result__value'
  };
  const REDRAWN = '.case-gallery__list, [data-case-facts], .case-results__grid';
  const selector = Object.keys(BLOCKS).join(', ');
  const easeOut = (x) => 1 - (1 - x) ** 3;

  // "3,400" / "3 400" (groups of three), "37.8" / "37,8", "72"
  const NUMBER = {
    en: /\d{1,3}(?:,\d{3})+(?:\.\d+)?|\d+(?:\.\d+)?/,
    ru: /\d{1,3}(?:[ \u00a0\u202f]\d{3})+(?!\d)(?:,\d+)?|\d+(?:,\d+)?/
  };

  function parse(value) {
    const lang = document.documentElement.lang === 'ru' ? 'ru' : 'en';
    const match = value.match(NUMBER[lang]);
    if (!match) return null;
    const mark = lang === 'ru' ? ',' : '.';
    const [whole, fraction = ''] = match[0].split(mark);
    const group = whole.match(/\D/)?.[0] || '';
    const target = Number(`${whole.replace(/\D/g, '')}.${fraction || 0}`);
    const format = (n) => {
      const [int, dec] = n.toFixed(fraction.length).split('.');
      const grouped = group ? int.replace(/\B(?=(\d{3})+$)/g, group) : int;
      return dec ? grouped + mark + dec : grouped;
    };
    return { target, format, text: match[0], before: value.slice(0, match.index), after: value.slice(match.index + match[0].length) };
  }

  const span = (text, style) => {
    const node = document.createElement('span');
    node.textContent = text;
    Object.assign(node.style, style);
    return node;
  };

  // the final value stays for screen readers; the picture of it gets a moving number
  function prepare(element) {
    const value = element.textContent;
    const number = parse(value);
    if (!number) return null;
    const nodes = [...element.childNodes];
    const spoken = span(value);
    spoken.className = 'visually-hidden';
    const slot = span('', { position: 'relative', display: 'inline-block' });
    const place = span(number.text, { visibility: 'hidden' });
    const moving = span(number.format(0), {
      position: 'absolute', top: '0', whiteSpace: 'nowrap',
      // a number with something after it stays next to it; a lone one starts where it will stand
      ...(number.after || element.matches('td b') ? { right: '0' } : { left: '0' })
    });
    slot.append(place, moving);
    const shown = span('');
    shown.setAttribute('aria-hidden', 'true');
    shown.append(number.before, slot, number.after);
    element.style.fontVariantNumeric = 'tabular-nums';
    element.replaceChildren(spoken, shown);
    return {
      draw: (progress) => { moving.textContent = number.format(number.target * progress); },
      finish: () => element.replaceChildren(...nodes)
    };
  }

  const played = new Set();     // blocks already shown, by their order on the page
  const waiting = new Map();    // block → { key, figures }

  function finish(block) {
    const item = waiting.get(block);
    if (!item) return;
    waiting.delete(block);
    io.unobserve(block);
    played.add(item.key);
    item.figures.forEach((figure) => figure.finish());
  }

  function play(block) {
    const item = waiting.get(block);
    if (!item || item.started) return;
    item.started = true;
    played.add(item.key);
    io.unobserve(block);
    const end = setTimeout(() => finish(block), DURATION + 700); // a tab in the background gets no frames
    let start;
    const frame = (now) => {
      if (!waiting.has(block)) return;
      start ??= now;
      const progress = Math.min((now - start) / DURATION, 1);
      if (progress === 1) { clearTimeout(end); finish(block); return; }
      item.figures.forEach((figure) => figure.draw(easeOut(progress)));
      requestAnimationFrame(frame);
    };
    requestAnimationFrame(frame);
  }

  // a little inside the screen, so the block has begun to fade in (js/reveal.js)
  const io = new IntersectionObserver((entries) => {
    entries.forEach(({ target, isIntersecting }) => { if (isIntersecting) play(target); });
  }, { rootMargin: '0px 0px -15% 0px' });

  function scan() {
    waiting.forEach((item, block) => { if (!block.isConnected) { io.unobserve(block); waiting.delete(block); } });
    document.querySelectorAll(selector).forEach((block, key) => {
      if (played.has(key) || waiting.has(block)) return;
      if (block.getBoundingClientRect().bottom < 0) { played.add(key); return; } // opened below it
      const figures = [...block.querySelectorAll(BLOCKS[Object.keys(BLOCKS).find((name) => block.matches(name))])]
        .map(prepare).filter(Boolean);
      if (!figures.length) return;
      waiting.set(block, { key, figures });
      io.observe(block);
    });
  }

  function init() {
    scan();
    const mo = new MutationObserver(scan);
    document.querySelectorAll(REDRAWN).forEach((list) => mo.observe(list, { childList: true }));
    const finishAll = () => [...waiting.keys()].forEach(finish);
    window.addEventListener('beforeprint', finishAll);
    reduced.addEventListener('change', (e) => { if (e.matches) finishAll(); });
  }

  // the page is in place and about to be shown (js/main.js), as in js/reveal.js
  document.addEventListener('pageready', init, { once: true });
})();
