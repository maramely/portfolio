/* ============================================
   PROJECTS — cards, links between pages and page
   meta, all from PROJECTS (data/projects.js).
   Only projects with ready: true are shown.

   Every page says where the site root is and what
   it is: <html data-root="../" data-page="case">
     data-page: home | projects | case

   Hooks:
     data-projects="featured" → home cards (featured, max 4)
     data-projects="all"      → every ready project
     data-project-next        → link to the next case (cyclic);
                                its title goes to [data-project-next-title]
     data-project-next-section→ hidden while there is
                                no other ready project
     data-crumbs              → the breadcrumbs, built here for the
                                page: Home / Product case studies on
                                projects.html, Home / Product case
                                studies / <case title> on a case.
                                Home is the home page's portfolio
                                section; the last level is plain text
     data-case-count          → stat card with the number of ready
                                projects; hidden while there are < 3
                                (label: stats.3.<plural form> in content.js)

   Way back: a card click on the home page or on
   projects.html remembers that page and its scroll
   (sessionStorage). A breadcrumb back to that page
   (Home or All projects) then gets it to restore
   the scroll; otherwise Home lands on the portfolio
   section and All projects at the top of the list.
   Re-renders on 'langchange' (fired by js/i18n.js).
   ============================================ */

(function () {
  if (typeof PROJECTS === 'undefined') return;

  const ROOT = document.documentElement.dataset.root || '';
  const PAGE = document.documentElement.dataset.page || '';
  const FEATURED_MAX = 4;
  const RETURN_KEY = 'projects-return';   // { page, y } — set by a card click
  const RESTORE_KEY = 'projects-restore'; // { page, y } — set by a breadcrumb back to that page

  // The agreed order within an end year takes precedence over the start year.
  const byDate = (a, b) => (b.endYear ?? 0) - (a.endYear ?? 0)
    || (a.orderInYear ?? Infinity) - (b.orderInYear ?? Infinity)
    || (b.startYear ?? 0) - (a.startYear ?? 0);
  const ready = PROJECTS.filter((p) => p.ready).sort(byDate);
  const caseHref = (p) => `${ROOT}cases/${p.slug}`;
  const text = (lang, key) => (typeof CONTENT !== 'undefined' && CONTENT[lang]?.[key]) || '';
  const pick = (value, lang) => (value && typeof value === 'object' ? value[lang] ?? value.en : value) || '';
  // covers carry the same ?v= as the scripts and styles (see js/case.js)
  const ASSET_VERSION = document.currentScript && new URL(document.currentScript.src).searchParams.get('v');
  const coverUrl = (project, lang) => ROOT + pick(project.cover, lang) + (ASSET_VERSION ? `?v=${ASSET_VERSION}` : '');

  const storage = {
    get(key) {
      try { return JSON.parse(sessionStorage.getItem(key)); } catch (e) { return null; }
    },
    set(key, value) {
      try { sessionStorage.setItem(key, JSON.stringify(value)); } catch (e) {}
    },
    remove(key) {
      try { sessionStorage.removeItem(key); } catch (e) {}
    }
  };

  // non-breaking spaces from js/i18n.js (typograph), in the page language
  const typo = (value) => (typeof typograph === 'function' ? typograph(value, document.documentElement.lang) : value);

  const el = (tag, cls, content) => {
    const node = document.createElement(tag);
    if (cls) node.className = cls;
    if (content != null) node.textContent = typo(content);
    return node;
  };

  const ARROW = '<svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M7 17 17 7M8 7h9v9"/></svg>';

  const pendingCovers = new WeakMap();
  const coverObserver = 'IntersectionObserver' in window ? new IntersectionObserver((entries, observer) => {
    entries.forEach(({ target, isIntersecting }) => {
      if (!isIntersecting) return;
      observer.unobserve(target);
      const load = pendingCovers.get(target);
      pendingCovers.delete(target);
      load?.();
    });
  }) : null;

  function card(project, lang, headingTag) {
    const item = el('li', 'project-item');
    const link = el('a', 'project-card');
    link.href = caseHref(project);

    const media = el('div', 'project-card__media');
    function coverImage(language, loading) {
      const image = new Image(pick(project.coverWidth, language), pick(project.coverHeight, language));
      image.alt = pick(project.coverAlt, language);
      if (project.coverPosition) image.style.objectPosition = project.coverPosition;
      image.loading = loading;
      image.decoding = 'async';
      if (loading === 'eager') image.fetchPriority = 'high';
      image.src = coverUrl(project, language);
      return image;
    }
    let img = coverImage(lang, 'lazy');
    let coverVersion = 0;
    media.append(img);

    const body = el('div', 'project-card__body');
    const head = el('div', 'project-card__head');
    const titles = el('div');
    // "2025 • Perlem": the year, then the company (the title then needs no
    // prefix); js/i18n.js draws the bullet as the site's separator dot
    const year = el('p', 'project-card__year');
    const title = el(headingTag, 'project-card__title');
    titles.append(year, title);
    head.append(titles);
    head.insertAdjacentHTML('beforeend', ARROW);
    body.append(head);

    // a card's short description has no final full stop (CLAUDE.md); the same text
    // keeps its stop in the page's meta description, so it is dropped only here
    const summary = el('p', 'project-card__summary');
    body.append(summary);

    let tags;
    if (project.tags?.length) {
      tags = el('ul', 'project-card__tags');
      project.tags.forEach((tag) => tags.append(el('li', 'tag', pick(tag, lang))));
      body.append(tags);
    }

    link.append(media, body);
    item.append(link);
    function updateText(language) {
      const meta = [project.year, pick(project.company, language)].filter(Boolean).join(' • ');
      year.textContent = typo(meta);
      year.hidden = !meta;
      title.textContent = typo(pick(project.cardTitle || project.title, language));
      const description = pick(project.summary, language).replace(/(?<!\.)\.$/, '');
      summary.textContent = typo(description);
      summary.hidden = !description;
      if (tags) {
        tags.setAttribute('aria-label', text(language, 'projects.tags') || 'Tags');
        project.tags.forEach((tag, i) => { tags.children[i].textContent = typo(pick(tag, language)); });
      }
    }

    updateText(lang);
    return {
      item,
      update(language) {
        updateText(language);
        const version = ++coverVersion;
        coverObserver?.unobserve(media);
        pendingCovers.delete(media);
        const url = new URL(coverUrl(project, language), document.baseURI).href;
        if (img.src === url) {
          img.alt = pick(project.coverAlt, language);
          return;
        }

        // Decode visible covers first. Offscreen covers can wait until they
        // enter the viewport without showing an empty slot.
        const load = () => {
          const next = coverImage(language, 'eager');
          next.decode().then(() => {
            if (version !== coverVersion) return;
            img.replaceWith(next);
            img = next;
          }).catch(() => { /* Keep the current cover if the replacement fails. */ });
        };
        const bounds = media.getBoundingClientRect();
        if (coverObserver && (bounds.top >= innerHeight || bounds.bottom <= 0)) {
          pendingCovers.set(media, load);
          coverObserver.observe(media);
        } else {
          load();
        }
      }
    };
  }

  const cardsByList = new WeakMap();
  function fillList(list, projects, lang, headingTag) {
    const current = cardsByList.get(list);
    if (current) {
      current.forEach((entry) => entry.update(lang));
      return;
    }
    const cards = projects.map((project) => card(project, lang, headingTag));
    cardsByList.set(list, cards);
    list.replaceChildren(...cards.map((entry) => entry.item));
    list.dataset.count = String(projects.length);
  }

  // "Next project": the one after the current case, the first after the last
  function nextProject() {
    const slug = typeof CASE !== 'undefined' ? CASE.slug : null;
    const index = ready.findIndex((p) => p.slug === slug);
    if (index === -1 || ready.length < 2) return null;
    return ready[(index + 1) % ready.length];
  }

  function currentProject() {
    const slug = typeof CASE !== 'undefined' ? CASE.slug : null;
    return PROJECTS.find((p) => p.slug === slug) || null;
  }

  function setMeta(selector, value) {
    const node = document.querySelector(selector);
    if (node && value) node.setAttribute('content', value);
  }

  // <title>, description and Open Graph text follow the language;
  // the preview picture is fixed in each page's HTML
  function updateMeta(lang) {
    const name = text(lang, 'nav.name');
    let title = '';
    let description = '';

    if (PAGE === 'case') {
      const project = currentProject();
      if (!project) return;
      title = pick(project.title, lang);
      description = pick(project.summary, lang);
    } else if (PAGE === 'projects') {
      title = text(lang, 'crumbs.cases'); // as its breadcrumb and the menu name it
      description = text(lang, 'work.title.1') + text(lang, 'work.title.2');
    } else {
      return;
    }

    const fullTitle = name ? `${title} — ${name}` : title;
    document.title = fullTitle;
    setMeta('meta[name="description"]', description);
    setMeta('meta[property="og:title"]', fullTitle);
    setMeta('meta[property="og:description"]', description);
    setMeta('meta[property="og:locale"]', lang === 'ru' ? 'ru_RU' : 'en_US');
  }

  function render(lang) {
    document.querySelectorAll('[data-projects]').forEach((list) => {
      const projects = list.dataset.projects === 'featured'
        ? ready.filter((p) => p.featured).slice(0, FEATURED_MAX)
        : ready;
      fillList(list, projects, lang, list.dataset.heading || 'h3');
    });

    const next = nextProject();
    document.querySelectorAll('[data-project-next]').forEach((link) => {
      if (!next) return;
      const title = pick(next.title, lang);
      link.href = caseHref(next);
      link.setAttribute('aria-label', `${text(lang, 'case.next') || 'Next project'}: ${title}`);
      link.querySelector('[data-project-next-title]').textContent = typo(title);
    });
    document.querySelectorAll('[data-project-next-section]').forEach((section) => {
      section.hidden = !next;
    });

    renderCrumbs(lang);

    renderCaseCount(lang);
    updateMeta(lang);
  }

  // Breadcrumbs: one list for every page of the portfolio; the levels
  // above the current page are links, the current page is plain text
  function renderCrumbs(lang) {
    const levels = [{ crumb: 'home', href: `${ROOT || './'}#projects`, label: text(lang, 'crumbs.home') }];
    const cases = { crumb: 'projects', href: `${ROOT}projects`, label: text(lang, 'crumbs.cases') };
    if (PAGE === 'projects') levels.push({ label: cases.label });
    else if (PAGE === 'case') {
      const project = currentProject();
      levels.push(cases, { label: project ? pick(project.title, lang) : '' });
    }
    document.querySelectorAll('[data-crumbs]').forEach((nav) => {
      const list = el('ol', 'crumbs__list');
      levels.forEach((level) => {
        const item = el('li', 'crumbs__item');
        if (level.href) {
          const link = el('a', 'crumbs__link', level.label);
          link.href = level.href;
          link.dataset.crumb = level.crumb;
          item.append(link);
        } else {
          const current = el('span', 'crumbs__current', level.label);
          current.setAttribute('aria-current', 'page');
          item.append(current);
        }
        list.append(item);
      });
      nav.replaceChildren(list);
    });
  }

  // "4 кейса / 5 кейсов / 21 кейс в портфолио": the number and its word
  const CASE_COUNT_MIN = 3;
  function renderCaseCount(lang) {
    const count = ready.length;
    const form = new Intl.PluralRules(lang).select(count); // one | few | many | other
    const label = text(lang, `stats.3.${form}`) || text(lang, 'stats.3.other') || text(lang, 'stats.3.many');
    document.querySelectorAll('[data-case-count]').forEach((stat) => {
      stat.hidden = count < CASE_COUNT_MIN;
      stat.querySelector('[data-case-count-value]').textContent = count;
      stat.querySelector('[data-case-count-label]').textContent = typo(label);
    });
    document.querySelectorAll('[data-company-count]').forEach((value) => {
      const companies = new Set([...document.querySelectorAll('.experience .timeline__company')].map((name) => name.textContent.trim()));
      if (companies.size) value.textContent = `${companies.size}+`; // "4+": the list isn't every company
    });
    // cards keep a running number (01, 02, …) and the grid knows how many are shown
    document.querySelectorAll('[data-stats]').forEach((grid) => {
      const shown = [...grid.children].filter((stat) => !stat.hidden);
      shown.forEach((stat, i) => {
        const index = stat.querySelector('.stat__index');
        if (index) index.textContent = String(i + 1).padStart(2, '0');
      });
      grid.dataset.count = String(shown.length);
    });
  }

  /* ---------- the way back ---------- */

  // home / projects.html: a card click remembers this page and its scroll
  function rememberOrigin() {
    if (PAGE !== 'home' && PAGE !== 'projects') return;
    document.addEventListener('click', (e) => {
      if (!e.target.closest('[data-projects] .project-card')) return;
      storage.set(RETURN_KEY, { page: PAGE, y: Math.round(window.scrollY) });
    });
  }

  // breadcrumbs: back to the page the visitor came from restores its scroll
  // (Home → the home page, Product case studies → projects.html)
  function setupCrumbs() {
    const origin = storage.get(RETURN_KEY);
    document.addEventListener('click', (e) => {
      const link = e.target.closest('[data-crumbs] a[data-crumb]');
      if (link && origin?.page === link.dataset.crumb) storage.set(RESTORE_KEY, origin);
    });
  }

  // home / projects.html: put the scroll back where it was
  function restoreScroll() {
    const saved = storage.get(RESTORE_KEY);
    if (!saved || saved.page !== PAGE) return;
    const apply = () => window.scrollTo({ top: saved.y, behavior: 'instant' });
    // now, and once more after load: the browser's own jump to #projects
    // and late fonts can move the page after the first call
    requestAnimationFrame(apply);
    window.addEventListener('load', () => {
      apply();
      storage.remove(RESTORE_KEY);
    }, { once: true });
  }

  if ('scrollRestoration' in history && storage.get(RESTORE_KEY)?.page === PAGE) {
    history.scrollRestoration = 'manual';
  }

  let rendered = false;
  document.addEventListener('langchange', (e) => {
    render(e.detail.lang);
    if (!rendered) restoreScroll();
    rendered = true;
  });
  document.addEventListener('DOMContentLoaded', () => {
    rememberOrigin();
    setupCrumbs();
    // fallback if i18n didn't run (it loads later, so give it its turn first)
    setTimeout(() => {
      if (rendered) return;
      render(document.documentElement.lang || 'en');
      restoreScroll();
      rendered = true;
    });
  });
})();
