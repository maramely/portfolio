/* ============================================
   CASE — fills the case template from CASE
   (data/cases/<slug>.js) in the current language.

   Hooks in cases/*.html:
     data-case="key"          → text of CASE[lang][key]
     data-case-list="meta"    → <dl> with label / value pairs
     data-case-list="sections"→ story rows (label, title, text)
     data-case-list="results" → result cards (value, label)
     data-case-list="slides"  → figures from CASE.slides (images, videos)
     data-case-section="x"    → hidden when list x is empty
     data-case-cover          → the cover picture (CASE.cover), hidden without one
     data-case-facts          → the project overview cards, right under the cover
                                (without one, the overview opens the slide list)

   Image slides open in a lightbox, video slides don't.
   CASE.layout = 'canvas' → slides edge to edge in one rounded frame, no text
   between them.
   Every slide but the first loads lazily (videos start once near the screen).
   A video with playOnce: true starts when half of it is on screen, plays one
   time and stays on its last frame; until then the poster shows, so it needs
   one (the last frame works best). It doesn't run again this visit: not after
   scrolling back, not after a language switch.
   CASE.decor = { src, type } → a decorative looping video in [data-case-decor]
   after the last block (hidden from assistive tech, skipped on narrow screens
   by CSS, never shown if the browser can't play the format); shape: 'circle'
   cuts a round picture out of a video without a transparent background.
   CASE.cover = { src, width, height } → the picture in [data-case-cover], whole
   (src, width, height may be { ru, en }; alt: <textKey>.alt01); ratio ('3 / 2')
   and position crop a picture too tall for a cover.
   Next project, back link and <title> / meta: js/projects.js.
   Re-renders on 'langchange' (fired by js/i18n.js).
   ============================================ */

(function () {
  if (typeof CASE === 'undefined') return;

  const IMAGE_DIR = `../images/cases/${CASE.slug}/`;
  // pictures, videos and posters carry the same ?v= as the scripts and styles
  // (the one version in the page's <script src="…?v=">), so after a file is
  // replaced and the version bumped, browsers fetch the new copy
  const ASSET_VERSION = document.currentScript && new URL(document.currentScript.src).searchParams.get('v');
  const asset = (path) => IMAGE_DIR + path + (ASSET_VERSION ? `?v=${ASSET_VERSION}` : '');

  // non-breaking spaces from js/i18n.js (typograph), in the page language
  const typo = (text) => (typeof typograph === 'function' ? typograph(text, document.documentElement.lang) : text);

  const el = (tag, cls, text) => {
    const node = document.createElement(tag);
    if (cls) node.className = cls;
    if (text != null) node.textContent = typo(text);
    return node;
  };

  // interface strings shared by all cases (data/content.js)
  const ui = (lang, key) => (typeof CONTENT !== 'undefined' && CONTENT[lang]?.[key]) || key;

  // small line icons for text blocks (24×24, drawn with currentColor);
  // to change a drawing, change it here
  const ICONS = {
    // target with an arrow in the centre
    target: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round">'
      + '<path d="M14.6 5.3A8.5 8.5 0 1 0 18.7 9.4"/><circle cx="11" cy="13" r="4.5"/>'
      + '<path d="M11 13 20 4"/><path d="M19 5V2M19 5h3M17 7V4M17 7h3"/></svg>',
    arrow: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round">'
      + '<path d="M4 12h16M14 6l6 6-6 6"/></svg>',
    // people: who something is for
    users: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round">'
      + '<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75"/></svg>',
    // rings: what something applies to
    aim: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round">'
      + '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1.5"/></svg>',
    // dial: how much
    gauge: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round">'
      + '<path d="m12 14 4-4"/><path d="M3.34 19a10 10 0 1 1 17.32 0"/></svg>',
    // pie: how something is shared
    pie: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round">'
      + '<path d="M21.21 15.89A10 10 0 1 1 8 2.83"/><path d="M22 12A10 10 0 0 0 12 2v10z"/></svg>'
  };

  // decorative: the text next to it says the same
  const icon = (name) => {
    const span = el('span', 'case-icon');
    span.setAttribute('aria-hidden', 'true');
    span.innerHTML = ICONS[name] || '';
    return span;
  };

  /* ---------- Lightbox: images only (videos are never opened) ----------
     A native <dialog> shown as modal: it keeps focus inside, makes the page
     behind inert and closes on Esc. On top: a × button, click on the
     backdrop closes, page scroll is locked, focus goes back to the slide. */
  const lightbox = (() => {
    const dialog = el('dialog', 'lightbox');
    const scroller = el('div', 'lightbox__scroll');
    const image = el('img', 'lightbox__img');
    const close = el('button', 'lightbox__close icon-btn');
    close.type = 'button';
    close.innerHTML = '<svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18"/></svg>';
    scroller.append(image);
    dialog.append(scroller, close);
    const zoom = CASE.mediaControls ? el('button', 'lightbox__size', '100%') : null;
    if (zoom) {
      zoom.type = 'button';
      zoom.hidden = true;
      dialog.classList.add('lightbox--interactive');
      dialog.prepend(zoom);
      scroller.setAttribute('role', 'region');
    }
    let trigger = null;

    function setActualSize(active) {
      if (!zoom) return;
      dialog.classList.toggle('lightbox--actual-size', active);
      zoom.setAttribute('aria-pressed', String(active));
      scroller.tabIndex = active ? 0 : -1;
      scroller.scrollTo(0, 0);
    }

    function updateZoomAvailability() {
      if (!zoom || !dialog.open || !image.complete || !image.naturalWidth) return;
      image.style.setProperty('--lightbox-image-width', `${image.naturalWidth}px`);
      if (!dialog.classList.contains('lightbox--actual-size')) {
        zoom.hidden = image.naturalWidth <= image.clientWidth + 1;
      }
    }

    if (zoom) {
      zoom.addEventListener('click', () => {
        setActualSize(!dialog.classList.contains('lightbox--actual-size'));
        updateZoomAvailability();
        if (zoom.hidden) close.focus();
      });
      image.addEventListener('load', updateZoomAvailability);
      window.addEventListener('resize', updateZoomAvailability);
    }

    // Clean-up runs right away instead of waiting for the dialog's own
    // 'close' event (it is async and can be skipped on a fast reopen).
    function cleanup() {
      document.documentElement.classList.remove('is-scroll-locked');
      setActualSize(false);
      if (zoom) zoom.hidden = true;
      image.removeAttribute('src');
      const back = trigger;
      trigger = null;
      back?.focus();
    }

    function hide() {
      if (dialog.open) dialog.close();
      cleanup();
    }

    close.addEventListener('click', hide);
    // a click anywhere except on the picture (or the × button) closes it
    dialog.addEventListener('click', (e) => {
      if (e.target !== image && !close.contains(e.target) && !zoom?.contains(e.target)) hide();
    });
    // Esc
    dialog.addEventListener('cancel', (e) => {
      e.preventDefault();
      hide();
    });
    // any other way the dialog gets closed
    dialog.addEventListener('close', () => {
      if (!dialog.open && trigger) cleanup();
    });

    document.addEventListener('DOMContentLoaded', () => document.body.append(dialog));

    return {
      open(img, button, lang) {
        trigger = button;
        if (zoom) {
          image.style.setProperty('--lightbox-image-width', `${img.naturalWidth || Number(img.getAttribute('width')) || 1}px`);
          const label = ui(lang, `${CASE.textKey}.media.actualSize`);
          zoom.setAttribute('aria-label', label);
          zoom.title = label;
          scroller.setAttribute('aria-label', ui(lang, `${CASE.textKey}.media.imageArea`));
          setActualSize(false);
        }
        image.src = img.dataset.full || img.currentSrc || img.src; // a close-up opens the whole screen
        image.alt = img.alt;
        dialog.setAttribute('aria-label', img.alt);
        close.setAttribute('aria-label', ui(lang, 'case.close'));
        document.documentElement.classList.add('is-scroll-locked');
        dialog.showModal();
        scroller.scrollTop = 0;
        updateZoomAvailability();
        close.focus();
      }
    };
  })();

  const pausedDemonstrations = new Set();

  /* Text block above a slide (from data/content.js, in the current language):
       <textKey>.secNN.label  — section label above the heading ("01 · About");
                                without it the block number is shown, unless
                                CASE.numbered is false
       <textKey>.secNN.title  — section heading (no heading → just a caption)
       <textKey>.secNN.body   — paragraphs
       <textKey>.secNN.list   — bullet list
       <textKey>.secNN.facts  — "label: value" pairs
       <textKey>.secNN.qa     — interview: [{ stage, question, answer, quote, tags }]
       <textKey>.secNN.hypotheses — a static table: [{ id, text, status, statusLabel }],
                                status is 'confirmed' or 'partial';
                                hypothesesTitle — a small heading above it
       <textKey>.secNN.stats  — number cards: [{ value, unit, label, title, tags, quotes }];
                                unit ("of 7 teachers") goes under the number, title and
                                tags (["H1", "H3"]) to the foot of the card, quotes are
                                short quotes after the text; all of them are optional;
                                statsTitle — a small heading above them
       <textKey>.secNN.insights — insight → decision pairs: [{ insight, decision }]
       <textKey>.secNN.progress — a change between two numbers:
                                { from: { value, label }, to: { value, label } }
       <textKey>.secNN.quote  — a highlighted quote: { text, author }, or a list of them
       <textKey>.secNN.outro  — paragraphs after the cards
       <textKey>.secNN.columns — short blocks side by side, a line above each:
                                [{ num, title, text, lines }]; num ("01") is optional,
                                text is a paragraph or a list of paragraphs,
                                lines are short items, one per line, no markers;
                                columnsVariant: 'cards' — cards with a number badge;
                                'rows' — one block per row, number and
                                title on the left, text on the right; 'goals' — a
                                vertical list with an icon instead of the number;
                                columnsMarker: an icon name from ICONS (e.g. 'target')
                                shown before each block instead of its number
       <textKey>.secNN.flow   — blocks in their own order, after the quote, when the
                                order above doesn't fit: [{ p }, { callout }, { lead }, { note }, { sub }, { list }, { stats }, { quote }]
       <textKey>.secNN.note   — a short note in small type at the end
     In a list and in a column's text, **text** is bold. <textKey>.capNN — a caption under picture NN (a list: one per line). */
  // **text** is bold in authored lists and columns.
  function rich(node, value) {
    value.split(/\*\*(.+?)\*\*/).forEach((part, i) => {
      if (part) node.append(i % 2 ? el('strong', null, part) : typo(part));
    });
    return node;
  }

  function listBlock(items) {
    const ul = el('ul', 'case-sec__list');
    items.forEach((item) => ul.append(rich(el('li'), item)));
    return ul;
  }

  function sectionBlock(number, get) {
    const key = `${CASE.textKey}.sec${number}`;
    const title = get(`${key}.title`);
    const body = get(`${key}.body`) || [];
    const list = get(`${key}.list`) || [];
    const facts = get(`${key}.facts`) || [];
    const label = get(`${key}.label`);
    const qa = get(`${key}.qa`) || [];
    const stats = get(`${key}.stats`) || [];
    const outro = get(`${key}.outro`) || [];
    const note = get(`${key}.note`);
    const columns = get(`${key}.columns`) || [];
    const hypotheses = get(`${key}.hypotheses`) || [];
    const insights = get(`${key}.insights`) || [];
    const progress = get(`${key}.progress`);
    const quote = get(`${key}.quote`);
    const flow = get(`${key}.flow`) || [];
    if (!label && !title && !body.length && !list.length && !facts.length && !qa.length && !hypotheses.length
      && !stats.length && !outro.length && !note && !columns.length && !insights.length && !progress && !quote && !flow.length) return null;

    const sec = el('div', title || label ? 'case-sec' : 'case-sec case-sec--caption');
    if (stats.length > 2 || columns.length || qa.length || hypotheses.length || insights.length) sec.classList.add('case-sec--wide'); // grids need the full width
    if (label) sec.append(el('p', 'case-sec__num', label));
    else if (title && CASE.numbered !== false) sec.append(el('p', 'case-sec__num', number));
    if (title) sec.append(el('h3', 'case-sec__title', title));
    const text = el('div', 'case-sec__body');
    body.forEach((p) => text.append(el('p', null, p)));

    if (list.length) text.append(listBlock(list));

    if (facts.length) {
      const dl = el('dl', 'case-sec__facts');
      facts.forEach((fact) => {
        const i = fact.indexOf(': ');
        const row = el('div', 'case-sec__fact');
        row.append(el('dt', null, fact.slice(0, i)), el('dd', null, fact.slice(i + 2)));
        dl.append(row);
      });
      text.append(dl);
    }

    // "H1, H3 · Confirmed" → the ids as plain text and the status as a tag.
    // The status keeps its own words (colour is never the only signal);
    // an unknown status stays plain text, as before.
    const QA_STATUS = {
      'подтверждено': 'confirmed', 'confirmed': 'confirmed',
      'частично подтверждено': 'partial', 'partially confirmed': 'partial'
    };
    const qaTags = (tags) => {
      const p = el('p', 'case-qa__tags');
      const [ids, statusText] = tags.split(/\s+·\s+/);
      const status = statusText && QA_STATUS[statusText.trim().toLowerCase()];
      if (!status) {
        p.textContent = typo(tags);
        return p;
      }
      const badge = el('span', 'case-qa__status', statusText);
      badge.dataset.status = status;
      p.append(el('span', 'case-qa__ids', ids), badge);
      return p;
    };

    if (qa.length) {
      const ol = el('ol', 'case-qa');
      let stage = null;
      qa.forEach(({ stage: itemStage, question, answer, quote, tags }) => {
        if (itemStage && itemStage !== stage) {
          stage = itemStage;
          ol.append(el('li', 'case-qa__stage', stage));
        }
        const item = el('li', 'case-qa__item');
        item.append(el('p', 'case-qa__question', question));
        if (answer) item.append(el('p', 'case-qa__answer', answer));
        if (quote) item.append(el('blockquote', 'case-qa__quote', quote));
        if (tags) item.append(qaTags(tags));
        ol.append(item);
      });
      text.append(ol);
    }

    const quoteBlock = ({ text: quoteText, author }) => {
      const figure = el('figure', 'case-quote');
      figure.append(el('blockquote', null, quoteText));
      if (author) figure.append(el('figcaption', null, author));
      return figure;
    };

    // H1, H2… as small pills
    const tagList = (tags) => {
      const span = el('span', 'case-tags');
      tags.forEach((tag) => span.append(el('span', 'case-tag', tag)));
      return span;
    };

    if (hypotheses.length) {
      const subtitle = get(`${key}.hypothesesTitle`);
      if (subtitle) text.append(el('h4', 'case-sec__sub', subtitle));
      const ul = el('ul', 'case-hyp');
      hypotheses.forEach(({ id: hypId, text: hypText, status, statusLabel }) => {
        const row = el('li', 'case-hyp__row');
        row.append(el('span', 'case-tag', hypId), el('span', 'case-hyp__text', hypText));
        const badge = el('span', 'case-hyp__status', statusLabel);
        badge.dataset.status = status;
        row.append(badge);
        ul.append(row);
      });
      text.append(ul);
    }

    const statsBlock = (items) => {
      const ul = el('ul', 'case-stats');
      ul.dataset.count = String(items.length);
      items.forEach(({ value, unit, label: statLabel, title: statTitle, tags, quotes }) => {
        const card = el('li', 'case-stats__card');
        card.append(el('span', 'case-stats__value', value));
        if (unit) card.append(el('span', 'case-stats__unit', unit));
        card.append(el('span', 'case-stats__label', statLabel));
        (quotes || []).forEach((line) => card.append(quoteBlock({ text: line })));
        if (statTitle || tags?.length) {
          const foot = el('span', 'case-stats__foot');
          if (statTitle) foot.append(el('span', 'case-stats__title', statTitle));
          if (tags?.length) foot.append(tagList(tags));
          card.append(foot);
        }
        ul.append(card);
      });
      return ul;
    };

    if (stats.length) {
      const subtitle = get(`${key}.statsTitle`);
      if (subtitle) text.append(el('h4', 'case-sec__sub', subtitle));
      text.append(statsBlock(stats));
    }

    if (columns.length) {
      const ul = el('ul', 'case-columns');
      ul.dataset.count = String(columns.length);
      const variant = get(`${key}.columnsVariant`); // e.g. 'rows' → .case-columns--rows
      if (variant) ul.classList.add(`case-columns--${variant}`);
      const marker = get(`${key}.columnsMarker`);
      columns.forEach(({ num, title: colTitle, text: colText, lines }) => {
        const col = el('li', 'case-columns__item');
        if (marker) col.append(icon(marker));
        else if (num) col.append(el('span', 'case-columns__num', num));
        if (colTitle) col.append(el('h4', 'case-columns__title', colTitle));
        [].concat(colText || []).forEach((p) => col.append(rich(el('p', 'case-columns__text'), p)));
        if (lines?.length) {
          const ul = el('ul', 'case-columns__lines');
          lines.forEach((line) => ul.append(el('li', null, line)));
          col.append(ul);
        }
        ul.append(col);
      });
      text.append(ul);
    }

    if (insights.length) {
      const ul = el('ul', 'case-flow');
      insights.forEach(({ insight, decision }) => {
        const row = el('li', 'case-flow__row');
        const cell = (name, cellText, modifier) => {
          const box = el('div', `case-flow__cell${modifier}`);
          box.append(el('p', 'case-flow__label', ui(document.documentElement.lang, name)), el('p', 'case-flow__text', cellText));
          return box;
        };
        const arrow = icon('arrow');
        arrow.classList.add('case-flow__arrow');
        row.append(cell('case.insight', insight, ''), arrow, cell('case.decision', decision, ' case-flow__cell--decision'));
        ul.append(row);
      });
      text.append(ul);
    }

    if (progress) {
      const box = el('div', 'case-progress');
      const point = ({ value, label: pointLabel }) => {
        const span = el('span', 'case-progress__point');
        span.append(el('span', 'case-progress__value', value), el('span', 'case-progress__label', pointLabel));
        return span;
      };
      const line = el('span', 'case-progress__line');
      line.setAttribute('aria-hidden', 'true');
      box.append(point(progress.from), line, point(progress.to));
      text.append(box);
    }

    [].concat(quote || []).forEach((item) => text.append(quoteBlock(item)));

    flow.forEach((block) => {
      if (Array.isArray(block.p)) {
        const paragraph = el('p');
        block.p.forEach((part) => {
          if (typeof part === 'string') {
            paragraph.append(typo(part));
          } else {
            const link = el('a', 'case-sec__anchor', part.label);
            link.setAttribute('href', part.href);
            paragraph.append(link);
          }
        });
        text.append(paragraph);
      } else if (block.p) text.append(el('p', null, block.p));
      if (block.callout) text.append(el('p', 'case-callout', block.callout));
      if (block.lead) text.append(el('p', 'case-sec__lead', block.lead));
      if (block.note) text.append(el('p', 'case-sec__note case-sec__note--body', block.note));
      if (block.sub) text.append(el('h4', 'case-sec__sub', block.sub));
      if (block.list) text.append(listBlock(block.list));
      if (block.stats) text.append(statsBlock(block.stats));
      if (block.quote) text.append(quoteBlock(block.quote));
    });

    outro.forEach((p) => text.append(el('p', null, p)));
    if (note) text.append(el('p', 'case-sec__note', note));

    if (text.children.length) sec.append(text); // a heading alone: nothing below it
    return sec;
  }

  /* ---------- Project overview (two cards, under the cover) ----------
     <textKey>.overview: { name, description } — the description is the case lead
       under the title (render()), unless the case has a lead of its own
     <textKey>.facts:    [{ kind, label, value, metrics? }], kind is one of
       company · product · platform · role · team · year · outcome · tags
     Layout (css/case.css): one card with the short facts in a row
     (company · role · platform · year) and the team below it as chips under
     "Team · 8 people"; then the outcome: metrics ([{ value, label }]) as stat
     cards side by side, or the value as plain text in a card.
     Not shown: product (the title and lead say it), tags (the project card has
     them), company when the eyebrow above the title already names it.
     A missing fact simply leaves no column; no outcome — no card. */
  const OVERVIEW_STRIP = ['company', 'role', 'platform', 'year', 'dates', 'team', 'roles'];

  function overview(facts, t, lang) {
    const of = (kind) => facts.filter((fact) => fact.kind === kind && fact.value);
    const root = el('section', 'case-overview');
    root.setAttribute('aria-label', ui(lang, 'case.overview'));

    const eyebrow = String(t.eyebrow || '').trim().toLowerCase();
    const strip = el('dl', 'case-overview__strip');
    OVERVIEW_STRIP.forEach((kind) => {
      of(kind)
        .filter((fact) => kind !== 'company' || fact.value.trim().toLowerCase() !== eyebrow)
        .forEach((fact) => {
          const item = el('div', `case-overview__item case-overview__item--${kind}`);
          if (kind === 'team' || kind === 'roles') { // roles: the user groups as chips, the same row as the team
            item.classList.add('case-overview__item--team');
            const team = teamValue(fact.value);
            item.append(el('dt', 'case-overview__label', teamLabel(fact.label, team.total, lang)), team.dd);
          } else {
            // a fact is a short value in a narrow cell, not a paragraph: the
            // prepositions and dashes are glued above (el → typo), but the page
            // pass must not glue its last two words — "Мобильное приложение"
            // in one unbreakable piece runs out of a half-width cell on a phone
            const dd = el('dd', 'case-overview__value', fact.value);
            dd.setAttribute('data-no-typograph', '');
            // dates: "designed … · launched …", each date in one piece;
            // the dot between them is drawn in CSS and drops when they wrap
            if (kind === 'dates') dd.replaceChildren(...fact.value.split(' · ').flatMap((part, i) => [i ? ' ' : '', el('span', 'case-overview__date', part)]));
            item.append(el('dt', 'case-overview__label', fact.label), dd);
          }
          strip.append(item);
        });
    });
    if (strip.children.length) root.append(strip);

    of('outcome').forEach((fact) => {
      const result = el('dl', 'case-overview__result');
      const row = el('div');
      row.append(el('dt', 'case-overview__label', fact.label));
      if (fact.metrics?.length) {
        result.classList.add('case-overview__result--metrics');
        const dd = el('dd', 'case-overview__metrics');
        fact.metrics.forEach(({ value, label }) => {
          const metric = el('p', 'case-overview__metric');
          metric.append(el('span', 'case-overview__metric-value', value), el('span', 'case-overview__metric-label', label));
          dd.append(metric);
        });
        row.append(dd);
      } else {
        row.append(el('dd', 'case-overview__text', fact.value));
      }
      result.append(row);
      root.append(result);
    });

    return root;
  }

  // "1 продакт, 1 бизнес-аналитик, …" → one chip per group, the number in semibold;
  // total: everyone the groups count (0 when a group has no number)
  function teamValue(value) {
    const dd = el('dd', 'case-overview__value');
    let total = 0;
    value.split(/,\s+/).forEach((group) => {
      const span = el('span', 'case-overview__group');
      const m = group.match(/^(\d+)\s+(.+)$/);
      if (m) {
        total += Number(m[1]);
        span.append(el('span', 'case-overview__count', m[1]), document.createTextNode(` ${typo(m[2])}`));
      } else {
        span.textContent = typo(group);
        total = NaN;
      }
      dd.append(span);
    });
    return { dd, total: Number.isNaN(total) ? 0 : total };
  }

  // "Команда · 8 человек" / "Team · 8 people" (case.people in data/content.js)
  function teamLabel(label, total, lang) {
    const forms = typeof CONTENT !== 'undefined' ? CONTENT[lang]?.['case.people'] : null;
    if (!total || !forms) return label;
    const word = forms[new Intl.PluralRules(lang).select(total)] || forms.other;
    return `${label} · ${total}\u00a0${word}`;
  }

  // playOnce videos that have already started; slides are rebuilt on a language switch
  const playedOnce = new Set();

  /* ---------- Diagrams: explanatory schemes in HTML (not pictures) ----------
     A slide { id, type: 'diagram', diagram: 'path' | 'groups' | 'counts' | 'bars' | 'months' } takes its text
     from <textKey>.dgNN in data/content.js, so it follows the language and the
     theme, reflows on phones and never opens in the lightbox.
     path   — steps on the left, what happens on the right, joined by one line:
              { title, steps: [{ title, text }], stops: [[ stop… ]], note, independentColumns? }
              a stop is { note, sub, panel?, details?, tags? }, { hint } (small muted line)
              or { prio, name, state, label }: state 'warn' | 'ok' | 'idle';
              the first and the last stops end the line
     groups — a 2×2 grid of panels (4 columns on very wide, 1 on phones) and a rule:
              { title, groups: [{ icon, term, title, items: [[name, sub?]], note }],
                rule: { title, text, ladder: [low … high], ladderNote, after } }
     counts — a compact table of counts on one card: groups in rows, what is compared in columns:
              { title, corner, columns: [title…], rows: [{ label, note?, values: [[count, 'of 87']…] }] }
     bars   — a few periods compared on one scale that starts at zero; the last bar is the accent one:
              { title, subtitle?, change?, bars: [{ label, dates?, value (number), text (as shown) }], note?, source? }
     months — a monthly trend from zero, the same figures in a table for screen readers; columns on wide
              screens, horizontal bars on phones. The last month is the accent one:
              { lead: { value, label }, change?: { value, label }, subtitle, columns: [title…],
                periods: [{ short, name, value (number), text, cells: [text…], partial? }
                          | { gap: true, name, note }], note?, extra?: { value, label }, source? } */
  let countsId = 0; // unique ids: a language switch builds the new slides next to the old ones
  const diagrams = {
    months(data) {
      const fig = el('div', 'case-dg case-months');
      const figure = ({ value, label }, mod) => {
        const box = el('p', `case-months__figure case-months__figure--${mod}`);
        box.append(el('b', null, value), ' ', el('span', null, label));
        return box;
      };
      const head = el('div', 'case-months__head');
      head.append(figure(data.lead, 'lead'));
      if (data.change) head.append(figure(data.change, 'change'));
      const subtitle = el('p', 'case-months__subtitle', data.subtitle);
      subtitle.id = `months-${++countsId}`;

      // the chart shows every figure; screen readers get the same figures as a table
      const max = Math.max(...data.periods.map(({ value }) => value || 0));
      const chart = el('div', 'case-months__chart');
      chart.setAttribute('aria-hidden', 'true');
      const table = el('table');
      table.setAttribute('aria-labelledby', subtitle.id);
      const headRow = el('tr');
      data.columns.forEach((name) => {
        const cell = el('th', null, name);
        cell.scope = 'col';
        headRow.append(cell);
      });
      const thead = el('thead');
      thead.append(headRow);
      const tbody = el('tbody');

      data.periods.forEach(({ gap, short, name, note, value, text, cells, partial }) => {
        const item = el('div', 'case-months__item');
        const month = el('span', 'case-months__month', gap ? `${name}\u00a0·` : partial ? `${short}*` : short);
        const track = el('span', 'case-months__track');
        const row = el('tr');
        if (gap) {
          item.classList.add('case-months__item--gap');
          month.append(' ', el('span', null, note));
          const cell = el('td', null, `${name}\u00a0· ${note}`);
          cell.colSpan = data.columns.length;
          row.append(cell);
        } else {
          if (partial) item.classList.add('case-months__item--partial');
          item.style.setProperty('--share', value / max);
          track.append(el('span', 'case-months__bar'), el('b', 'case-months__value', text));
          const th = el('th', null, partial ? `${name}*` : name);
          th.scope = 'row';
          row.append(th, ...[text, ...cells].map((cell) => el('td', null, cell)));
        }
        item.append(month, track);
        chart.append(item);
        tbody.append(row);
      });
      table.append(thead, tbody);
      // hidden through a wrapper: a table itself ignores the 1px size
      const spoken = el('div', 'visually-hidden');
      spoken.append(table);

      fig.append(head, subtitle, chart, spoken);
      if (data.note) fig.append(el('p', 'case-months__note', data.note));
      if (data.extra) fig.append(figure(data.extra, 'extra'));
      if (data.source) fig.append(el('p', 'case-bars__source', data.source));
      return fig;
    },
    bars(data) {
      const fig = el('figure', 'case-dg case-bars');
      if (!data.bars.some(({ dates }) => dates)) fig.classList.add('case-bars--short'); // one-line names
      const head = el('figcaption', 'case-bars__head');
      const heading = el('span', 'case-bars__heading');
      heading.append(el('span', 'case-dg__title', data.title));
      if (data.subtitle) heading.append(el('span', 'case-bars__subtitle', data.subtitle));
      head.append(heading);
      if (data.change) head.append(el('span', 'case-bars__change', data.change));
      const max = Math.max(...data.bars.map(({ value }) => value));
      const list = el('ul', 'case-bars__list');
      data.bars.forEach(({ label, dates, value, text }) => {
        const row = el('li', 'case-bars__row');
        const name = el('div', 'case-bars__name');
        name.append(el('span', 'case-bars__label', label));
        if (dates) name.append(el('span', 'case-bars__dates', dates));
        const track = el('div', 'case-bars__track');
        const bar = el('span', 'case-bars__bar');
        bar.setAttribute('aria-hidden', 'true');
        bar.style.setProperty('--share', value / max);
        track.append(bar, el('b', 'case-bars__value', text));
        row.append(name, track);
        list.append(row);
      });
      fig.append(head, list);
      if (data.note) fig.append(el('p', 'case-bars__note', data.note));
      if (data.source) fig.append(el('p', 'case-bars__source', data.source));
      return fig;
    },
    counts(data) {
      const fig = el('div', 'case-dg');
      const title = el('p', 'case-dg__title', data.title);
      title.id = `counts-${++countsId}`;
      const table = el('table', 'case-counts');
      table.setAttribute('aria-labelledby', title.id);
      const head = el('tr');
      const body = el('tbody');
      const th = (text, scope) => {
        const cell = el('th', null, text);
        cell.scope = scope;
        return cell;
      };
      // the group column has no visible name: the title says what the rows are
      const corner = th('', 'col');
      corner.append(el('span', 'visually-hidden', data.corner));
      head.append(corner, ...data.columns.map((name) => th(name, 'col')));
      data.rows.forEach(({ label, note, values }) => {
        const row = el('tr');
        const name = th(label, 'row');
        if (note) name.append(' ', el('span', 'case-counts__note', note)); // e.g. "estimated"
        row.append(name, ...values.map(([count, total]) => {
          const cell = el('td');
          cell.append(el('b', null, count), '\u00a0', el('span', 'case-counts__total', total));
          return cell;
        }));
        body.append(row);
      });
      const thead = el('thead');
      thead.append(head);
      table.append(thead, body);
      const panel = el('div', 'case-counts__panel');
      panel.append(table);
      fig.append(title, panel);
      return fig;
    },
    path(data) {
      const fig = el('figure', 'case-dg case-path');
      if (data.end) fig.classList.add(`case-path--end-${data.end}`); // 'late': the path ends on an overdue state, not on success
      if (data.title) fig.append(el('figcaption', 'case-dg__title', data.title));
      const grid = el('div', 'case-path__grid');
      const explanations = data.independentColumns ? el('div', 'case-path__explanations') : grid;
      const route = data.independentColumns ? el('div', 'case-path__route') : grid;
      if (data.independentColumns) grid.append(explanations, route);
      const steps = data.steps || [];
      const stops = data.stops || [];
      const count = Math.max(steps.length, stops.length);
      for (let i = 0; i < count; i++) {
        const step = steps[i];
        if (step) {
          const s = el('div', 'case-path__step');
          s.append(el('span', 'case-dg__num', String(i + 1)), el('p', 'case-path__h', step.title), el('p', 'case-path__p', step.text));
          explanations.append(s);
        }
        const stop = el('div', 'case-path__stop');
        if (i === 0) stop.classList.add('case-path__stop--start');
        if (i === count - 1) stop.classList.add('case-path__stop--end');
        if (!step && !data.independentColumns) stop.classList.add('case-path__stop--unpaired');
        (stops[i] || []).forEach((part) => {
          if (part.hint) { stop.append(el('p', 'case-path__hint', part.hint)); return; }
          if (part.note) {
            const n = part.panel ? el('div', 'case-path__item') : el('p', 'case-path__note');
            n.append(part.panel ? el('span', 'case-path__name', part.note) : el('b', null, part.note));
            [].concat(part.sub || []).forEach((line) => n.append(el('span', part.panel ? 'case-path__hint' : null, line)));
            if (part.details?.length) {
              const details = el('dl', 'case-path__details');
              part.details.forEach(([label, description]) => {
                const entry = el('div');
                entry.append(el('dt', null, label), el('dd', 'case-path__hint', description));
                details.append(entry);
              });
              n.append(details);
            }
            if (part.tags?.length) {
              const tags = el('ul', 'case-path__tags');
              part.tags.forEach((tag) => tags.append(el('li', null, tag)));
              n.append(tags);
            }
            stop.append(n);
            return;
          }
          const item = el('div', `case-path__item case-path__item--${part.state || 'idle'}`);
          if (part.prio) item.append(el('span', 'case-path__prio', part.prio));
          item.append(el('span', 'case-path__name', part.name));
          if (part.label) item.append(el('span', `case-state case-state--${part.state || 'idle'}`, part.label));
          stop.append(item);
        });
        if (stop.querySelector('.case-path__item')) stop.classList.add('case-path__stop--item');
        route.append(stop);
      }
      fig.append(grid);
      if (data.note) fig.append(el('p', 'case-dg__foot', data.note));
      return fig;
    },
    groups(data) {
      const fig = el('figure', 'case-dg case-groups');
      if (data.title) fig.append(el('figcaption', 'case-dg__title', data.title));
      const grid = el('div', 'case-groups__grid');
      (data.groups || []).forEach((g, i) => {
        const box = el('section', 'case-groups__box');
        const head = el('p', 'case-groups__head');
        head.append(el('span', 'case-groups__num', String(i + 1)), el('span', null, g.term));
        if (g.icon) head.append(icon(g.icon));
        const list = el('ul', 'case-groups__list');
        (g.items || []).forEach(([name, sub]) => {
          const li = el('li');
          li.append(el('b', null, name));
          if (sub) li.append(el('span', null, sub));
          list.append(li);
        });
        box.append(head, el('p', 'case-groups__title', g.title), list);
        if (g.note) box.append(el('p', 'case-groups__note', g.note));
        grid.append(box);
      });
      fig.append(grid);
      const rule = data.rule;
      if (rule) {
        const r = el('div', 'case-groups__rule');
        r.append(el('p', 'case-groups__rule-title', rule.title), el('p', 'case-groups__rule-text', rule.text));
        if (rule.ladder?.length) {
          const ladder = el('ol', 'case-ladder');
          rule.ladder.forEach((step) => ladder.append(el('li', 'case-ladder__step', step)));
          r.append(ladder);
          if (rule.ladderNote) r.append(el('p', 'case-ladder__note', rule.ladderNote));
        }
        if (rule.after) r.append(el('p', 'case-groups__rule-after', rule.after));
        fig.append(r);
      }
      return fig;
    }
  };

  const renderers = {
    meta(list, items) {
      items.forEach(({ label, value }) => {
        const row = el('div', 'case-meta__item');
        row.append(el('dt', 'case-meta__label', label), el('dd', 'case-meta__value', value));
        list.append(row);
      });
    },

    sections(list, items) {
      items.forEach(({ label, title, text }) => {
        const row = el('article', 'case-story__row');
        const head = el('div', 'case-story__head');
        head.append(el('p', 'label', label), el('h2', 'case-story__title', title));
        row.append(head, el('p', 'case-story__text', text));
        list.append(row);
      });
    },

    results(list, items) {
      items.forEach(({ value, label }) => {
        const card = el('li', 'case-result');
        card.append(el('span', 'case-result__value', value), el('span', 'case-result__label', label));
        list.append(card);
      });
    },

    slides(list, slides, t, lang) {
      const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      const text = (key) => (typeof CONTENT !== 'undefined' ? CONTENT[lang]?.[key] : null);

      // Project overview above the first slide (see overview() below)
      const facts = text(`${CASE.textKey}.facts`) || [];
      if (facts.length) {
        const block = overview(facts, t, lang);
        // a page can give the overview its own place above the slides
        const host = document.querySelector('[data-case-facts]');
        if (host) {
          host.replaceChildren(block);
        } else {
          const item = el('li', 'case-facts-wrap');
          item.append(block);
          list.append(item);
        }
      }
      document.querySelectorAll('[data-case-facts]').forEach((host) => { host.hidden = !facts.length; });
      list.classList.toggle('case-canvas', CASE.layout === 'canvas');

      slides.forEach((slide, index) => {
        const first = index === 0;
        const { type: types, label, id, ...file } = typeof slide === 'string' ? { src: slide } : slide;
        // src / width / height / type may differ per language: { ru: '…', en: '…' }
        // (a video in one language, a picture in the other: type: { ru: 'image', en: 'video' });
        // a language without its own file falls back to en
        const pick = (value) => (value && typeof value === 'object' ? value[lang] ?? value.en ?? value.ru : value);
        const type = pick(types);
        const fallback = (value) => (value && typeof value === 'object' ? value.en : null);
        const src = pick(file.src) || '';
        const width = pick(file.width);
        const height = pick(file.height);
        // text keys use the block id, or the number the file name starts with
        const number = id || src.match(/^\d+/)?.[0] || src.replace(/\.[a-z0-9]+$/i, '');
        const item = el('li', 'case-slide');
        const card = el('div', 'case-shot');

        // authored text above the card (videos have none, unless withText: true)
        const section = type === 'video' && !file.withText ? null : sectionBlock(number, text);

        // a text block without a picture
        if (type === 'text') {
          if (!section) return;
          item.classList.add('case-slide--text');
          item.append(section);
          list.append(item);
          return;
        }
        if (section) item.append(section);

        // beside: 480 — the text on the left, a small picture (up to that many px) on the right
        // without the card around it; one under the other on narrow screens
        if (file.beside) {
          item.classList.add('case-slide--beside');
          item.style.setProperty('--beside-max', `${file.beside}px`);
          card.classList.add('case-shot--bare');
        }

        // same card as images; never opened in a lightbox
        const videoCard = (shot, videoSrc, videoWidth, videoHeight, poster, labelKey, playOnce) => {
          const video = document.createElement('video');
          video.muted = true;
          video.setAttribute('muted', ''); // iOS Safari needs the attribute to autoplay
          video.loop = !playOnce;
          video.playsInline = true;
          if (videoWidth) video.width = videoWidth;
          if (videoHeight) video.height = videoHeight;
          if (poster) video.poster = asset(poster);
          if (reduceMotion) {
            video.controls = true; // shows the poster; the visitor starts it when they want
          }
          // the file is attached only when the slide comes near the screen,
          // then it plays while it is on screen and pauses when it leaves
          let loaded = false;
          const load = () => {
            if (loaded) return;
            loaded = true;
            video.preload = reduceMotion ? 'none' : 'metadata';
            video.src = asset(videoSrc);
          };
          // playOnce: left the screen midway → carries on when it returns;
          // finished, or already run before a language switch → stays as it is
          let startedHere = false;
          const play = () => {
            if (pausedDemonstrations.has(videoSrc)) return;
            if (playOnce) {
              if (video.ended || (playedOnce.has(videoSrc) && !startedHere)) return;
              playedOnce.add(videoSrc);
              startedHere = true;
            }
            load();
            video.play().catch(() => {});
          };
          if ((first && !playOnce) || !('IntersectionObserver' in window)) {
            load();
            if (!reduceMotion) { video.autoplay = true; video.play().catch(() => {}); }
          } else {
            new IntersectionObserver((entries) => {
              if (entries.some((e) => e.isIntersecting) && !playedOnce.has(videoSrc)) load();
            }, { rootMargin: '600px 0px' }).observe(video);
            if (!reduceMotion) {
              const threshold = playOnce ? 0.5 : 0.25;
              new IntersectionObserver((entries) => {
                entries.forEach((e) => {
                  if (e.isIntersecting && e.intersectionRatio >= threshold) play();
                  else video.pause();
                });
              }, { threshold }).observe(video);
            }
          }
          const aria = labelKey ? text(labelKey) : null;
          if (aria) video.setAttribute('aria-label', aria);
          shot.classList.add('case-shot--video');
          shot.append(video);
          if (CASE.mediaControls && !reduceMotion) {
            const control = el('button', 'case-video-toggle icon-btn');
            control.type = 'button';
            const updateControl = () => {
              const label = ui(lang, `${CASE.textKey}.media.${video.paused ? 'play' : 'pause'}`);
              control.setAttribute('aria-label', label);
              control.title = label;
              control.innerHTML = video.paused
                ? '<svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><path d="m9 6 9 6-9 6z"/></svg>'
                : '<svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M9 6v12M15 6v12"/></svg>';
            };
            video.addEventListener('play', updateControl);
            video.addEventListener('pause', updateControl);
            control.addEventListener('click', () => {
              if (video.paused) {
                pausedDemonstrations.delete(videoSrc);
                play();
              } else {
                pausedDemonstrations.add(videoSrc);
                video.pause();
              }
            });
            updateControl();
            shot.append(control);
          }
          return shot;
        };

        // an HTML diagram on the same card as a picture; no lightbox, no zoom
        if (type === 'diagram') {
          const data = text(`${CASE.textKey}.dg${number}`);
          const build = diagrams[file.diagram];
          if (!data || !build) return;
          card.classList.add('case-shot--diagram');
          if (file.diagram === 'counts') card.classList.add('case-shot--bare');
          card.append(build(data));
          const caption = text(`${CASE.textKey}.cap${number}`);
          [].concat(caption || []).forEach((line) => card.append(el('p', 'case-shot__caption', line)));
          item.append(card);
          list.append(item);
          return;
        }

        // an image card: the picture is a button that opens the lightbox
        // fullSrc: the picture is a close-up of this file, and the lightbox opens the whole of it
        const imageCard = (shot, imgSrc, imgWidth, imgHeight, imgNumber, fallbackSrc, labelKey = 'case.zoom', fullSrc = '') => {
          const img = new Image();
          if (imgWidth && imgHeight) { img.width = imgWidth; img.height = imgHeight; } // reserves the space while loading
          img.src = asset(imgSrc);
          if (fullSrc) img.dataset.full = asset(fullSrc);
          img.alt = text(`${CASE.textKey}.alt${imgNumber}`) || `${t.slideAlt} ${imgNumber}`;
          img.loading = first ? 'eager' : 'lazy';
          if (first) img.fetchPriority = 'high';
          img.decoding = 'async';
          // the image is a button, so it opens in the lightbox with mouse or keyboard
          const zoom = el('button', 'case-shot__zoom');
          zoom.type = 'button';
          zoom.setAttribute('aria-label', `${ui(lang, labelKey)}: ${img.alt}`);
          zoom.addEventListener('click', () => lightbox.open(img, zoom, lang));
          zoom.append(img);
          // a missing language version → the en file; no file at all → a numbered
          // placeholder of the same size
          img.addEventListener('error', () => {
            if (fallbackSrc && fallbackSrc !== imgSrc && !img.dataset.fallback) {
              img.dataset.fallback = 'en';
              img.src = asset(fallbackSrc);
              return;
            }
            shot.classList.add('is-missing');
            shot.dataset.number = imgNumber;
            zoom.remove();
          });
          shot.append(zoom);
          const caption = text(`${CASE.textKey}.cap${imgNumber}`);
          [].concat(caption || []).forEach((line) => shot.append(el('p', 'case-shot__caption', line)));
          return shot;
        };

        // Media and its `.details` (a list or paragraphs) share one card.
        const details = file.details && text(`${CASE.textKey}.sec${number}.details`);
        if (details) {
          const media = el('div', 'case-shot__media');
          const isList = Array.isArray(details);
          const notes = isList ? listBlock(details) : el('div', 'case-shot__details');
          if (!isList) {
            if (details.title) notes.append(el('h4', 'case-sec__sub', details.title));
            [].concat(details.body || []).forEach((paragraph) => notes.append(el('p', null, paragraph)));
            if (details.groups) {
              notes.classList.add('case-shot__spec');
              details.groups.forEach(({ title, rows }) => {
                const group = el('div', 'case-shot__spec-group');
                const values = el('dl', 'case-shot__spec-values');
                rows.forEach(([name, value]) => values.append(el('dt', null, name), el('dd', null, value)));
                group.append(el('h4', null, title), values);
                notes.append(group);
              });
            }
          }
          card.classList.add('case-shot--with-details');
          if (file.roomy) card.classList.add('case-shot--roomy');
          if (file.details !== 'above') card.classList.add('case-pair');
          if (file.device) media.classList.add(`case-shot__media--${file.device}`); // 'phone': a thin device frame drawn around the screen
          if (file.mediaMaxWidth) media.style.setProperty('--shot-media-max', `${file.mediaMaxWidth}px`);
          if (type === 'video') videoCard(media, src, width, height, pick(file.poster), label, file.playOnce);
          else imageCard(media, src, width, height, number, fallback(file.src));
          if (file.details === 'after') card.append(media, notes);
          else card.append(notes, media);
          item.append(card);
          list.append(item);
          return;
        }

        if (type === 'video') {
          item.append(videoCard(card, src, width, height, pick(file.poster), label, file.playOnce));
          [].concat(text(`${CASE.textKey}.cap${number}`) || []).forEach((line) => card.append(el('p', 'case-shot__caption', line)));
          list.append(item);
          return;
        }

        // two pictures side by side in the width of one (one column on phones);
        // images: [{ id, src, width, height, full? }], alt keys use each image's id;
        // full — the whole screen for a close-up: it opens in the lightbox;
        // an image with type 'video' (may be per language) also takes poster, label, playOnce
        if (type === 'pair') {
          const pair = el('div', 'case-pair');
          // tile: '4 / 3' — each picture on a tile of this proportion, pressed to the top,
          // its bottom fading out; the whole picture opens in the lightbox
          if (file.tile) {
            pair.classList.add('case-pair--tiles');
            pair.style.setProperty('--tile-ratio', file.tile);
          }
          // even: true — standard cards, but the widths follow the proportions of the pictures,
          // so two pictures of different shape are equally tall and shown whole
          if (file.even) pair.classList.add('case-pair--even');
          (file.images || []).forEach((image) => {
            const imgSrc = pick(image.src) || '';
            pair.append(pick(image.type) === 'video'
              ? videoCard(el('div', 'case-shot'), imgSrc, pick(image.width), pick(image.height), pick(image.poster), image.label, image.playOnce)
              : imageCard(el('div', 'case-shot'), imgSrc, pick(image.width), pick(image.height),
                image.id || imgSrc.match(/^\d+/)?.[0], fallback(image.src), file.tile || image.full ? 'case.openImage' : undefined, pick(image.full)));
          });
          if (file.even) {
            (file.images || []).forEach((image, i) => {
              pair.children[i].style.setProperty('--shot-ratio', (pick(image.width) / pick(image.height)).toFixed(4));
            });
          }
          item.append(pair);
          list.append(item);
          return;
        }

        // whole screens in device frames on one card, side by side on wide screens, one
        // under another below; images: [{ id, src, width, height, device }] with device
        // 'tablet' or 'phone', alt and caption keys use each image's id
        if (type === 'devices') {
          card.classList.add('case-shot--devices');
          (file.images || []).forEach((image) => {
            const media = el('div', `case-shot__media case-shot__media--${image.device}`);
            media.style.setProperty('--shot-ratio', (pick(image.width) / pick(image.height)).toFixed(4));
            card.append(imageCard(media, pick(image.src) || '', pick(image.width), pick(image.height),
              image.id, fallback(image.src)));
          });
          item.append(card);
          list.append(item);
          return;
        }

        // one mockup stays in view while short captions scroll past and switch its states;
        // steps text: <textKey>.stepsNN = { title, steps: [{ title, text, link? }] };
        // images: [{ id, src, phone, width, height, phoneWidth, phoneHeight, bars? }].
        // On narrow or low screens and with reduced motion: the same states as pictures in order
        if (type === 'scrolly') {
          const data = text(`${CASE.textKey}.steps${number}`);
          if (!data) return;
          item.append(scrolly(file, data, { pick, text, imageCard, fallback, lang }));
          list.append(item);
          return;
        }

        // narrow: '70%' — a tall picture takes only this share of the column on desktop
        if (file.narrow) {
          card.classList.add('case-shot--narrow');
          card.style.setProperty('--shot-max', file.narrow);
        }
        item.append(imageCard(card, src, width, height, number, fallback(file.src)));

        // mobile: [{ id, src, width, height }] — on phones these pictures, one under
        // another, replace the wide one (e.g. a row of forms becomes a column);
        // each opens in the lightbox on its own, alt keys use each id
        if (Array.isArray(file.mobile) && file.mobile.length) {
          card.classList.add('case-shot--wide-only');
          const stackCard = el('div', 'case-shot case-shot--stack');
          const stack = el('div', 'case-stack');
          file.mobile.forEach((image) => {
            const part = imageCard(el('div'), pick(image.src) || '', pick(image.width), pick(image.height),
              image.id, fallback(image.src));
            part.querySelector('.case-shot__caption')?.remove();
            stack.append(...part.childNodes);
          });
          stackCard.append(stack);
          const caption = text(`${CASE.textKey}.cap${number}`);
          [].concat(caption || []).forEach((line) => stackCard.append(el('p', 'case-shot__caption', line)));
          item.append(stackCard);
        }
        list.append(item);
      });
    }
  };

  // the slide type 'scrolly' (see above); bars: Progress Bar fills in % of the picture,
  // [left, top, width, height], drawn in from the left as that state appears
  function scrolly(file, data, { pick, text, imageCard, fallback, lang }) {
    const root = el('div', 'case-scrolly');
    if (data.title) root.append(el('h4', 'case-dg__title', data.title));
    const grid = el('div', 'case-scrolly__grid');
    const stage = el('div', 'case-shot case-scrolly__stage');
    const screen = el('button', 'case-shot__zoom case-scrolly__screen');
    screen.type = 'button';
    const steps = el('ol', 'case-scrolly__steps');
    let current = -1;

    const layers = file.images.map((image, i) => {
      const layer = el('span', 'case-scrolly__layer');
      const img = new Image();
      img.width = image.width; img.height = image.height;
      img.loading = 'lazy'; img.decoding = 'async';
      img.src = asset(pick(image.src));
      img.alt = text(`${CASE.textKey}.alt${image.id}`) || '';
      layer.append(img);
      (image.bars || []).forEach(([left, top, width, height]) => {
        const bar = el('span', 'case-scrolly__bar');
        Object.assign(bar.style, { left: `${left}%`, top: `${top}%`, width: `${width}%`, height: `${height}%` });
        layer.append(bar);
      });
      screen.append(layer);

      const step = el('li', 'case-scrolly__step');
      const still = imageCard(el('div', 'case-shot case-scrolly__still'), pick(image.src), image.width, image.height, image.id, fallback(image.src));
      const stillImg = still.querySelector('img');
      if (image.phone && stillImg) {
        const picture = el('picture');
        const source = el('source');
        source.media = '(max-width: 720px)';
        source.srcset = asset(pick(image.phone));
        source.width = image.phoneWidth; source.height = image.phoneHeight;
        stillImg.replaceWith(picture);
        picture.append(source, stillImg);
      }
      const { title, text: body, link } = data.steps[i];
      const caption = el('div', 'case-scrolly__caption');
      caption.append(el('span', 'case-dg__num', String(i + 1)), el('h5', 'case-path__h', title), el('p', 'case-path__p', body));
      if (link) {
        const more = el('p', 'case-path__p');
        const a = el('a', 'case-sec__anchor', link.label);
        a.href = link.href;
        more.append(a);
        caption.append(more);
      }
      step.append(still, caption);
      steps.append(step);
      return { layer, img, step };
    });

    const show = (index) => {
      if (index === current) return;
      layers.forEach(({ layer, img, step }, i) => {
        layer.classList.toggle('is-active', i === index);
        layer.classList.toggle('is-previous', i === current); // stays under the new one while it fades in
        layer.setAttribute('aria-hidden', String(i !== index));
        step.classList.toggle('is-active', i === index);
        if (i === index) screen.setAttribute('aria-label', `${ui(lang, 'case.zoom')}: ${img.alt}`);
      });
      current = index;
    };
    show(0);
    screen.addEventListener('click', () => lightbox.open(layers[current].img, screen, lang));
    // the caption crossing the middle of the screen picks the state
    if ('IntersectionObserver' in window) {
      const io = new IntersectionObserver((entries) => {
        const hit = entries.filter((entry) => entry.isIntersecting).pop();
        if (hit) show(layers.findIndex(({ step }) => step === hit.target));
      }, { rootMargin: '-50% 0px -50% 0px' });
      layers.forEach(({ step }) => io.observe(step));
    }
    stage.append(screen);
    grid.append(stage, steps);
    root.append(grid);
    return root;
  }

  /* Language switch on an already rendered case: build the new slides aside,
     let the pictures now on screen load and decode, then swap them in at once,
     so a card never shows empty for a moment; the slide at the top of the screen
     keeps its place */
  let swapId = 0;
  function swapSlides(list, items, t, lang) {
    const id = ++swapId;
    const next = list.cloneNode(false);
    renderers.slides(next, items, t, lang);
    // card by card: a language may have a video where the other has a picture
    const oldShots = [...list.querySelectorAll('.case-shot')];
    const onScreen = [...next.querySelectorAll('.case-shot')].filter((shot, i) => {
      const box = oldShots[i]?.getBoundingClientRect();
      return box && box.bottom > 0 && box.top < innerHeight;
    });
    const ready = onScreen.map((shot) => {
      const img = shot.querySelector('img');
      if (img) img.loading = 'eager';
      const poster = shot.querySelector('video')?.poster;
      const picture = img || (poster ? Object.assign(new Image(), { src: poster }) : null);
      return picture?.decode().catch(() => {});
    });
    const timeout = new Promise((resolve) => setTimeout(resolve, 1500));
    Promise.race([Promise.all(ready), timeout]).then(() => {
      if (id !== swapId) return; // a newer switch is on its way
      // texts in the other language differ in length: keep the slide that was
      // at the top of the screen in the same place
      const slidesNow = [...list.children];
      const anchor = slidesNow.findIndex((slide) => slide.getBoundingClientRect().bottom > 0);
      const anchorTop = anchor >= 0 ? slidesNow[anchor].getBoundingClientRect().top : 0;
      list.replaceChildren(...next.childNodes);
      const same = list.children[anchor];
      if (same) window.scrollBy({ top: same.getBoundingClientRect().top - anchorTop, behavior: 'instant' });
    });
  }

  function render(lang) {
    const own = CASE[lang] || CASE.en;
    // the overview's one line is the case lead when the case has none of its own
    const intro = typeof CONTENT !== 'undefined' ? CONTENT[lang]?.[`${CASE.textKey}.overview`] : null;
    const t = own.lead || !intro?.description ? own : { ...own, lead: intro.description };

    document.querySelectorAll('[data-case]').forEach((node) => {
      const value = t[node.dataset.case];
      if (value != null) node.textContent = typo(value);
      node.hidden = !value; // empty text → no empty block on the page
    });

    document.querySelectorAll('[data-case-list]').forEach((list) => {
      const key = list.dataset.caseList;
      const items = key === 'slides' ? CASE.slides || [] : t[key] || [];
      if (key === 'slides' && list.children.length) swapSlides(list, items, t, lang);
      else {
        list.replaceChildren();
        renderers[key]?.(list, items, t, lang);
      }
      document.querySelectorAll(`[data-case-section="${key}"]`)
        .forEach((section) => { section.hidden = items.length === 0; });
    });

    document.querySelectorAll('[data-case-cover]').forEach((cover) => {
      if (CASE.cover) renderCover(cover, lang);
      else cover.hidden = true;
    });
  }

  // Only the latest language may replace the cover, and only after decode.
  let coverVersion = 0;
  function renderCover(cover, lang) {
    const version = ++coverVersion;
    const pick = (value) => (value && typeof value === 'object' ? value[lang] ?? value.en : value);
    const img = new Image();
    img.width = pick(CASE.cover.width);
    img.height = pick(CASE.cover.height);
    img.alt = (typeof CONTENT !== 'undefined' && CONTENT[lang]?.[`${CASE.textKey}.alt01`]) || '';
    img.fetchPriority = 'high';
    if (CASE.cover.ratio) {
      img.style.aspectRatio = CASE.cover.ratio;
      img.style.objectFit = 'cover';
      img.style.objectPosition = CASE.cover.position || 'center';
    }
    const old = cover.querySelector('img');
    const src = new URL(asset(pick(CASE.cover.src)), document.baseURI).href;
    if (old?.src === src) { old.alt = img.alt; return; }
    img.src = src;
    if (!old) { cover.append(img); return; }
    img.decode().then(() => {
      if (version === coverVersion) old.replaceWith(img);
    }).catch(() => { /* Keep the current cover if the replacement fails. */ });
  }

  /* Decorative video at the end of the case (e.g. an animated logo with a
     transparent background). Muted, looped, inline; plays only while on screen,
     not at all with reduced motion; no block if the format isn't supported. */
  function renderDecor() {
    const host = document.querySelector('[data-case-decor]');
    if (!host) return;
    const decor = CASE.decor;
    const video = document.createElement('video');
    if (!decor || !video.canPlayType(decor.type || '')) {
      host.hidden = true;
      return;
    }
    video.muted = true;
    video.setAttribute('muted', '');
    video.loop = true;
    video.playsInline = true;
    video.preload = 'none';
    video.setAttribute('aria-hidden', 'true');
    video.tabIndex = -1;
    if (decor.width) video.width = decor.width;
    if (decor.height) video.height = decor.height;
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let loaded = false;
    const load = () => {
      if (loaded) return;
      loaded = true;
      video.preload = reduceMotion ? 'auto' : 'metadata';
      video.src = asset(decor.src);
    };
    // reduced motion: no playback; show the last frame, where the logo is complete
    // (the first frame of such an animation is often empty)
    if (reduceMotion) {
      // a webm often reports its duration only after more of the file has loaded
      let parked = false;
      const park = () => {
        if (parked || !Number.isFinite(video.duration)) return;
        parked = true;
        video.currentTime = Math.max(0, video.duration - 0.05);
      };
      ['loadedmetadata', 'durationchange', 'canplaythrough'].forEach((type) => video.addEventListener(type, park));
    }
    host.classList.toggle('case-decor--circle', decor.shape === 'circle');
    host.replaceChildren(video);
    host.hidden = false;
    if (!('IntersectionObserver' in window)) { load(); return; }
    new IntersectionObserver((entries) => {
      entries.forEach((e) => {
        if (!e.isIntersecting) { video.pause(); return; }
        load();
        if (!reduceMotion) video.play().catch(() => {});
      });
    }, { rootMargin: '200px 0px' }).observe(host);
  }

  document.addEventListener('DOMContentLoaded', renderDecor);
  document.addEventListener('langchange', (e) => render(e.detail.lang));
  // fallback if i18n didn't run
  document.addEventListener('DOMContentLoaded', () => render(document.documentElement.lang || 'en'));
})();
