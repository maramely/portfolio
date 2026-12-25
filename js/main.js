/* ============================================
   MAIN
   Переключатель темы. Начальная тема ставится
   ещё в <head> (см. index.html), здесь только
   обработка клика и запоминание выбора.
   ============================================ */

function initThemeToggle() {
  const root = document.documentElement;

  // two buttons on a page: one in the desktop header, one in the mobile bar
  const buttons = document.querySelectorAll('.theme-toggle');
  const sync = () => buttons.forEach((btn) => {
    const isDark = root.dataset.theme === 'dark';
    btn.setAttribute('aria-pressed', String(isDark));
    btn.setAttribute('aria-label', isDark ? 'Switch to light theme' : 'Switch to dark theme');
  });
  sync();

  buttons.forEach((btn) => {
    btn.addEventListener('click', () => {
      root.dataset.theme = root.dataset.theme === 'dark' ? 'light' : 'dark';
      try { localStorage.setItem('site-theme', root.dataset.theme); } catch (e) {}
      document.querySelector('meta[name="color-scheme"]')?.setAttribute('content', root.dataset.theme);
      document.querySelector('meta[name="theme-color"]')?.setAttribute('content', getComputedStyle(root).getPropertyValue('--color-bg').trim());
      sync();
    });
  });
}

document.addEventListener('DOMContentLoaded', initThemeToggle);

/* Sticky header: glass bar once the page is scrolled. Two thresholds
   (on past 24px, off above 8px) so small scroll jitter can't flip it,
   checked once per frame, and the class only changes when the state does. */
let syncStickyNav = () => {};

function initStickyNav() {
  const nav = document.querySelector('.nav');
  if (!nav) return;
  const ON = 24;
  const OFF = 8;
  let scrolled = window.scrollY > ON;
  let ticking = false;
  nav.classList.toggle('is-scrolled', scrolled);

  // state for the current position at once (after the page is put at an anchor)
  syncStickyNav = () => {
    scrolled = window.scrollY > ON;
    nav.classList.toggle('is-scrolled', scrolled);
  };

  const update = () => {
    ticking = false;
    const y = window.scrollY;
    const next = scrolled ? y >= OFF : y > ON;
    if (next === scrolled) return;
    scrolled = next;
    nav.classList.toggle('is-scrolled', scrolled);
  };

  window.addEventListener('scroll', () => {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(update);
  }, { passive: true });
}

document.addEventListener('DOMContentLoaded', initStickyNav);

/* Menu highlight follows the section in view (scroll-spy). A click
   highlights its item right away and the spy waits until the smooth
   scroll is over, so the pill doesn't flicker through the sections
   in between. */
let syncScrollSpy = () => {};

function initScrollSpy() {
  // the pill highlights top-level items only; a sub-item's section
  // (AI-Powered Projects under Portfolio) lights up its group's item
  const links = [...document.querySelectorAll('.nav__links > li > a[href^="#"]')];
  const topOf = (a) => a.closest('.nav__links > li').querySelector(':scope > a');
  const items = [...document.querySelectorAll('.nav__links a[href^="#"]')]
    .map((a) => ({ link: topOf(a), section: document.querySelector(a.getAttribute('href')) }))
    .filter((item) => item.section)
    .sort((a, b) => (a.section.compareDocumentPosition(b.section) & Node.DOCUMENT_POSITION_FOLLOWING ? -1 : 1));
  if (!items.length) return;
  const pill = document.querySelector('.nav__links');
  let lockedUntil = 0;

  const indicator = pill.querySelector('.nav__indicator');

  // slide the dark pill under the active link
  function placeIndicator() {
    const link = pill.querySelector('a[aria-current]');
    if (!indicator || !link) return;
    // position of the <li> inside the pill (the link itself sits at 0 in its <li>);
    // the whole <li>: Portfolio's chevron sits on the pill with its name
    indicator.style.setProperty('--ind-x', `${link.parentElement.offsetLeft}px`);
    indicator.style.setProperty('--ind-w', `${link.parentElement.offsetWidth}px`);
    pill.classList.add('has-indicator');
  }

  function setActive(link) {
    if (link.hasAttribute('aria-current')) return;
    links.forEach((l) => l.removeAttribute('aria-current'));
    link.setAttribute('aria-current', 'location');
    placeIndicator();
  }

  function update() {
    if (Date.now() < lockedUntil) return;
    const atBottom = window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 2;
    if (atBottom) return setActive(items[items.length - 1].link);
    const line = window.innerHeight * 0.35; // a section is "current" once its top passes this line
    let current = items[0];
    for (const item of items) {
      if (item.section.getBoundingClientRect().top <= line) current = item;
    }
    setActive(current.link);
  }

  [...document.querySelectorAll('.nav__links a[href^="#"]')].forEach((a) => a.addEventListener('click', () => {
    const link = topOf(a);
    setActive(link);
    lockedUntil = Date.now() + 900;
    setTimeout(update, 950);
  }));

  let ticking = false;
  window.addEventListener('scroll', () => {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(() => { ticking = false; update(); });
  }, { passive: true });
  update();
  syncScrollSpy = update; // after the page is put at an anchor, before it is shown

  // first placement without animation, then switch transitions on
  placeIndicator();
  requestAnimationFrame(() => requestAnimationFrame(() => pill.classList.add('is-ready')));

  // link widths change with the language, fonts and screen size
  new ResizeObserver(placeIndicator).observe(pill);
  links.forEach((l) => new ResizeObserver(placeIndicator).observe(l));
}

document.addEventListener('DOMContentLoaded', initScrollSpy);

/* Mobile menu (the compact header, up to 1100px). The panel is the same
   markup as the desktop header, so the links, language switch and
   scroll-spy work unchanged here. */
function initMobileMenu() {
  const nav = document.querySelector('.nav');
  const burger = nav?.querySelector('.nav__burger');
  const panel = burger && document.getElementById(burger.getAttribute('aria-controls'));
  if (!panel) return;
  const root = document.documentElement;
  const mobile = window.matchMedia('(max-width: 1100px)');
  const isOpen = () => nav.classList.contains('is-open');

  function setOpen(open, returnFocus) {
    if (open === isOpen()) return;
    // a classic scrollbar disappears with the scroll lock: keep its width
    document.body.style.paddingRight = open ? `${window.innerWidth - root.clientWidth}px` : '';
    nav.classList.toggle('is-open', open);
    if (!open) collapse();
    root.classList.toggle('menu-open', open);
    burger.setAttribute('aria-expanded', String(open));
    // js/i18n.js reads this key, so the label stays right after a language switch
    const key = open ? 'nav.menuClose' : 'nav.menuOpen';
    burger.setAttribute('data-i18n-aria', key);
    const label = CONTENT[root.lang]?.[key];
    if (label) burger.setAttribute('aria-label', label);
    if (returnFocus) burger.focus({ preventScroll: true });
  }

  burger.addEventListener('click', () => setOpen(!isOpen(), true));

  // Portfolio's row (.nav__toggle): a tap anywhere on it opens or closes
  // its two items; closed again whenever the menu closes
  const toggles = [...panel.querySelectorAll('.nav__toggle')];
  toggles.forEach((btn) => {
    btn.addEventListener('click', () => {
      btn.setAttribute('aria-expanded', String(btn.getAttribute('aria-expanded') !== 'true'));
    });
  });
  const collapse = () => toggles.forEach((btn) => btn.setAttribute('aria-expanded', 'false'));

  // any item closes the menu; the language switch keeps it open to show the result
  panel.addEventListener('click', (e) => {
    if (!e.target.closest('a:not(.lang-switch__opt)')) return;
    setOpen(false, true);
    // the browser's jump to an anchor drops focus: give it back after the jump
    setTimeout(() => burger.focus({ preventScroll: true }));
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && isOpen()) setOpen(false, true);
  });

  document.addEventListener('pointerdown', (e) => {
    if (isOpen() && !nav.contains(e.target)) setOpen(false, false);
  });

  // keyboard focus left the header
  nav.addEventListener('focusout', (e) => {
    if (e.relatedTarget && !nav.contains(e.relatedTarget)) setOpen(false, false);
  });

  mobile.addEventListener('change', () => { if (!mobile.matches) setOpen(false, false); });
  window.addEventListener('pagehide', () => setOpen(false, false));
}

document.addEventListener('DOMContentLoaded', initMobileMenu);

/* Portfolio's sub-menu in the full header (from 1101px): opens on hover
   (a mouse), on a click or Enter on the chevron, closes on Escape (focus
   back to the chevron), a click elsewhere or focus leaving it. The compact
   header has its own full-row button (.nav__toggle, initMobileMenu). */
function initNavDropdown() {
  const wide = window.matchMedia('(min-width: 1101px)');
  const canHover = window.matchMedia('(hover: hover)');

  document.querySelectorAll('.nav__group').forEach((group) => {
    const btn = group.querySelector('.nav__expand');
    if (!btn) return;
    let timer = 0;
    const set = (open) => {
      clearTimeout(timer);
      btn.setAttribute('aria-expanded', String(open));
    };
    const isOpen = () => btn.getAttribute('aria-expanded') === 'true';
    wide.addEventListener('change', () => set(false));

    // a mouse has already opened it by hovering, so its click keeps it
    // open; a keyboard (Enter, Space) or a touch toggles it
    btn.addEventListener('click', (e) => set(e.pointerType === 'mouse' ? true : !isOpen()));

    group.addEventListener('pointerenter', (e) => {
      if (wide.matches && canHover.matches && e.pointerType === 'mouse') set(true);
    });
    group.addEventListener('pointerleave', (e) => {
      if (!wide.matches || e.pointerType !== 'mouse') return;
      clearTimeout(timer);
      timer = setTimeout(() => btn.setAttribute('aria-expanded', 'false'), 200);
    });

    group.addEventListener('keydown', (e) => {
      if (e.key !== 'Escape' || !wide.matches || !isOpen()) return;
      set(false);
      btn.focus();
    });

    group.addEventListener('focusout', (e) => {
      if (wide.matches && !group.contains(e.relatedTarget)) set(false);
    });

    document.addEventListener('pointerdown', (e) => {
      if (wide.matches && isOpen() && !group.contains(e.target)) set(false);
    });

    // an item was chosen: the list goes away
    group.querySelector('.nav__sub')?.addEventListener('click', (e) => {
      if (wide.matches && e.target.closest('a')) set(false);
    });
  });
}

document.addEventListener('DOMContentLoaded', initNavDropdown);


/* Opening a page with an anchor (index.html#projects): js/i18n.js rewrites
   the address to …/en#projects before the browser jumps to the anchor,
   and that cancels the jump. Make it ourselves, without animation. Fonts
   and pictures that arrive later may move the target: put it back once,
   unless the visitor has started scrolling. */
function placeAtAnchor() {
  const root = document.documentElement;
  if (!root.classList.contains('is-anchoring')) return;
  root.classList.remove('is-anchoring');
  let target = null;
  try { target = document.getElementById(decodeURIComponent(location.hash.slice(1))); } catch (e) {}
  if (!target) return;
  const place = () => target.scrollIntoView({ behavior: 'instant', block: 'start' });
  place();

  const top = target.getBoundingClientRect().top;
  let touched = false;
  const stop = () => { touched = true; };
  ['wheel', 'touchstart', 'keydown', 'pointerdown'].forEach((type) => window.addEventListener(type, stop, { once: true, passive: true }));
  const loaded = new Promise((resolve) => (document.readyState === 'complete' ? resolve() : window.addEventListener('load', resolve, { once: true })));
  Promise.all([loaded, document.fonts ? document.fonts.ready : null]).then(() => {
    if (!touched && Math.abs(target.getBoundingClientRect().top - top) > 1) place();
  });
}

/* Set the anchor and header state before enabling scroll reveal. The styled
   shell can already be visible. On back / forward, let the browser restore
   the saved position first and fall back to restoring it after 0.8 s. */
const SCROLL_KEY = `scroll:${location.pathname}${location.search}`;
window.addEventListener('pagehide', () => {
  try { sessionStorage.setItem(SCROLL_KEY, String(Math.round(window.scrollY))); } catch (e) {}
});

function finishBoot() {
  const show = () => requestAnimationFrame(() => {
    placeAtAnchor();
    syncStickyNav();
    syncScrollSpy();
    void document.querySelector('.nav')?.offsetHeight; // apply the header state before transitions return
    document.documentElement.classList.remove('is-booting');
    document.dispatchEvent(new Event('pageready'));
  });
  const nav = performance.getEntriesByType?.('navigation')[0];
  let saved = 0;
  try { saved = Number(sessionStorage.getItem(SCROLL_KEY)) || 0; } catch (e) {}
  if (nav?.type !== 'back_forward' || history.scrollRestoration !== 'auto' || !saved) {
    show();
    return;
  }
  const start = performance.now();
  const wait = () => {
    const target = Math.min(saved, document.documentElement.scrollHeight - window.innerHeight);
    if (Math.abs(window.scrollY - target) < 2) return show();
    if (performance.now() - start > 800) {
      window.scrollTo({ top: target, behavior: 'instant' });
      return show();
    }
    requestAnimationFrame(wait);
  };
  requestAnimationFrame(wait);
}

document.addEventListener('DOMContentLoaded', finishBoot);

/* ============================================
   HERO GLASS — одноразовая сборка стеклянной
   композиции. Фрагменты стартуют разбросанными,
   размытыми, прозрачными и повёрнутыми, затем по
   слоям (пятна → карточка → её содержимое →
   парящие элементы) долетают на место за ~1.7 с.
   Переключатель включается в последние полсекунды
   и встаёт на место вместе с последним элементом —
   после этого всё статично. Финальное состояние —
   обычный вид разметки, поэтому без JS и при
   «уменьшении движения» он виден сразу.
   ============================================ */

function assembleHeroGlass() {
  const scene = document.querySelector('.hero-glass');
  if (!scene || !document.documentElement.classList.contains('is-booting') || getComputedStyle(scene).display === 'none') return;
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  const pieces = [...scene.querySelectorAll('.hg__p')];
  const toggle = scene.querySelector('.hg__toggle');
  const rand = (min, max) => min + Math.random() * (max - min);
  const STAGE_DELAY = [0, 150, 420, 650]; // ms, by data stage (--s)

  // 1. scatter (the toggle also starts "off")
  toggle?.classList.add('is-off');
  pieces.forEach((el) => {
    const isOrb = el.classList.contains('hg__orb');
    el.style.transition = 'none';
    el.style.opacity = '0';
    el.style.scale = isOrb ? '0.4' : String(rand(0.5, 0.8));
    if (!isOrb) {
      el.style.translate = `${rand(-40, 40)}cqw ${rand(-30, 30)}cqw`;
      el.style.rotate = `${rand(-25, 25)}deg`;
      el.style.filter = 'blur(10px)';
    }
  });

  // 2. next frame: everything flies home, layer by layer
  requestAnimationFrame(() => {
    requestAnimationFrame(() => {
      const FLY = 900;    // ms each piece takes to land
      const SWITCH = 550; // ms the toggle knob takes (see .hg__toggle::after)
      let end = 0;        // when the last piece lands

      pieces.forEach((el) => {
        const stage = Number(getComputedStyle(el).getPropertyValue('--s')) || 0;
        const delay = STAGE_DELAY[stage] + (stage >= 2 ? Math.round(rand(0, 200)) : 0);
        const ease = stage === 3 ? 'cubic-bezier(0.34, 1.4, 0.64, 1)' : 'var(--ease)';
        el.style.transition = ['translate', 'rotate', 'scale', 'filter', 'opacity']
          .map((prop) => `${prop} ${FLY}ms ${ease} ${delay}ms`)
          .join(', ');
        ['opacity', 'scale', 'translate', 'rotate', 'filter'].forEach((prop) => { el.style[prop] = ''; });
        end = Math.max(end, delay + FLY);
      });

      // 3. the toggle switches on during the last beat, so its knob
      //    settles at the same moment as the last piece
      setTimeout(() => toggle?.classList.remove('is-off'), end - SWITCH);

      // 4. done — drop the transitions; nothing animates after this
      setTimeout(() => pieces.forEach((el) => { el.style.transition = ''; }), end + 50);
    });
  });
}

document.addEventListener('DOMContentLoaded', assembleHeroGlass);

/* Toolkit: a chip widens on hover, and that must not push a chip to the next
   row (the page below would jump). Rows are worked out with room for one open
   chip (css/style.css), then pinned with explicit line breaks. The last row
   never holds a single chip if the row before it can give one away. */
function pinToolRows() {
  document.querySelectorAll('.tools__chips').forEach((list) => {
    list.querySelectorAll('.tools__break').forEach((el) => el.remove());
    list.classList.remove('is-set');
    const chips = [...list.querySelectorAll('.tool')];
    const starts = chips.filter((chip, i) => i && chip.offsetTop > chips[i - 1].offsetTop);
    const lastChip = chips.length - 1;
    if (starts.at(-1) === chips[lastChip] && !starts.includes(chips[lastChip - 1])) starts[starts.length - 1] = chips[lastChip - 1];
    starts.forEach((chip) => {
      const br = document.createElement('li');
      br.className = 'tools__break';
      br.setAttribute('aria-hidden', 'true');
      chip.before(br);
    });
    list.classList.add('is-set');
  });
}

if (document.querySelector('.tools__chips')) {
  let lastWidth = window.innerWidth;
  pinToolRows();
  document.fonts?.ready.then(pinToolRows);
  window.addEventListener('resize', () => {
    if (window.innerWidth === lastWidth) return;
    lastWidth = window.innerWidth;
    pinToolRows();
  });
}

/* Endless CSS loops (the spinning badge in the hero, the heart in the
   footer) pause while they are off the screen (css/style.css, .is-offscreen),
   so the browser has no animation work on those frames of a scroll */
function initOffscreenPause() {
  if (!('IntersectionObserver' in window)) return;
  const loops = document.querySelectorAll('.scroll-badge, .icon--heart');
  if (!loops.length) return;
  const observer = new IntersectionObserver((entries) => {
    entries.forEach((e) => e.target.classList.toggle('is-offscreen', !e.isIntersecting));
  });
  loops.forEach((el) => observer.observe(el));
}

document.addEventListener('DOMContentLoaded', initOffscreenPause);

/* Earlier career, the accordion under Experience: closed by default,
   the whole row is a button (css/style.css, .career) */
function initEarlierCareer() {
  const toggle = document.querySelector('.career__toggle');
  const panel = toggle && document.getElementById(toggle.getAttribute('aria-controls'));
  if (!panel) return;
  toggle.addEventListener('click', () => {
    const open = toggle.getAttribute('aria-expanded') !== 'true';
    toggle.setAttribute('aria-expanded', String(open));
    panel.classList.toggle('is-open', open);
  });
}

document.addEventListener('DOMContentLoaded', initEarlierCareer);
