/* ============================================
   AI PROJECTS CAROUSEL — home page (css/style.css, .carousel)

   One project at a time; the whole card (cover, words, button) slides
   sideways: brisk when you move it (0.6 s, a long soft stop), slow on its own
   (1.2 s, a soft start and a soft stop), or it changes at once with
   "reduce motion". A press mid-move goes on from where the card is. Ways to move: the arrows on its sides (always on: it loops),
   the indicator under it, the ←/→ keys while focus is inside it, a swipe
   on touch screens.

   Loop without a jump: the track holds a copy of the last card before
   the first and of the first after the last. From the last project the
   card slides on to the copy of the first, and once it has stopped the
   track steps, unseen, to the real first one (and the same backwards).

   Autoplay: on to the next project every 10 s. It waits while the
   mouse moves over the carousel (not when the page is just scrolled under
   a resting cursor), while keyboard focus is inside it (the
   focus a mouse click leaves on a button doesn't count), during a swipe,
   while the carousel is off the screen or the tab is hidden; any manual
   move (arrow, dot, key, swipe) starts the 10 s over. With "reduce
   motion" there is no autoplay.

   The project on screen is the only one in the tab order (the others and
   the copies are inert and hidden from screen readers). Manual changes
   are announced ("Project 2 of 2: HDP Features Map"); automatic ones are
   not, so a screen reader isn't interrupted every 10 s.

   A new project is one more <li class="carousel__slide"> in index.html:
   the copies, the indicator and the labels are built from the slides.
   ============================================ */

(function () {
  const root = document.querySelector('[data-carousel]');
  if (!root) return;

  const viewport = root.querySelector('.carousel__viewport');
  const track = root.querySelector('.carousel__track');
  const slides = [...track.children];
  const prev = root.querySelector('[data-carousel-prev]');
  const next = root.querySelector('[data-carousel-next]');
  const dotsBox = root.querySelector('[data-carousel-dots]');
  const status = root.querySelector('[data-carousel-status]');
  if (slides.length < 2) return; // one project: a plain card, nothing to switch

  const DELAY = 10000;
  // a move you make yourself: 0.6 s, under way in the first frame (about
  // 10px, so the press is answered at once), a gentle pick-up and a long,
  // soft slowing to rest, without a hard stop. The autoplay takes its time,
  // a soft start and a soft stop
  const MANUAL = { ms: 600, ease: 'cubic-bezier(0.25, 0.1, 0.1, 1)' };
  const AUTO = { ms: 1200, ease: 'cubic-bezier(0.65, 0, 0.35, 1)' };
  const still = window.matchMedia('(prefers-reduced-motion: reduce)');
  const count = slides.length;

  const text = (key) => {
    const lang = document.documentElement.lang;
    return (typeof CONTENT !== 'undefined' && CONTENT[lang]?.[key]) || '';
  };
  const nameOf = (slide) => slide.querySelector('.project-card__title')?.textContent.trim() || '';

  /* ---------- the loop's copies ---------- */
  const copy = (slide) => {
    const c = slide.cloneNode(true);
    c.classList.add('carousel__slide--copy');
    c.inert = true;
    c.setAttribute('aria-hidden', 'true');
    c.querySelectorAll('img').forEach((img) => { img.loading = 'eager'; });
    return c;
  };
  track.prepend(copy(slides[count - 1]));
  track.append(copy(slides[0]));

  // index: the real project (0…count-1); pos: its place on the track, where
  // 0 is the copy of the last and count + 1 the copy of the first
  let index = 0;
  let pos = 1;
  let moving = false;

  /* ---------- indicator, stop button ---------- */
  const dots = slides.map((slide, i) => {
    const dot = document.createElement('button');
    dot.type = 'button';
    dot.className = 'carousel__dot';
    dot.addEventListener('click', () => { go(i); restart(); });
    return dot;
  });

  dotsBox.append(...dots);

  function label() {
    root.setAttribute('role', 'region');
    root.setAttribute('aria-roledescription', text('ai.carousel') || 'carousel');
    const heading = document.querySelector('#ai-projects .section-title');
    if (heading) root.setAttribute('aria-label', heading.textContent.trim());
    slides.forEach((slide, i) => {
      slide.setAttribute('role', 'group');
      slide.setAttribute('aria-roledescription', text('ai.slide') || 'slide');
      slide.setAttribute('aria-label', `${i + 1} / ${count}: ${nameOf(slide)}`);
      dots[i].setAttribute('aria-label', nameOf(slide));
    });
  }

  const position = (i) => (text('ai.position') || 'Project {n} of {total}: {name}')
    .replace('{n}', i + 1).replace('{total}', count).replace('{name}', nameOf(slides[i]));

  /* ---------- moving ---------- */
  function place(p, animate) {
    pos = p;
    if (!animate) root.classList.add('is-jumping');
    root.style.setProperty('--carousel-index', pos);
    if (!animate) {
      void track.offsetWidth; // apply the position before transitions come back
      root.classList.remove('is-jumping');
    }
  }

  // where the track stands right now, in cards (fractional mid-move)
  function now() {
    const shift = new DOMMatrixReadOnly(getComputedStyle(track).transform).m41;
    const gap = parseFloat(getComputedStyle(track).columnGap) || 0;
    const card = track.children[0].getBoundingClientRect().width + gap;
    return card ? -shift / card : pos;
  }

  // a new move while one is still on: the track is held exactly where it is
  // (no jump to the end of the unfinished move) and, if that move was
  // heading for a copy at either end, the hold is put one loop over, on the
  // same picture, so the next move has a card to go to
  function hold() {
    clearTimeout(settleTimer);
    let p = now();
    if (pos === count + 1) { p -= count; pos = 1; }
    else if (pos === 0) { p += count; pos = count; }
    moving = false;
    const dest = pos;
    place(p, false);
    pos = dest;
    return p;
  }

  // after the slide: from a copy, step unseen to the real card. Normally on
  // transitionend; a timer a little past the move's end covers a transition
  // the browser ended without that event (and waits if it is in fact still on)
  let settleTimer = 0;
  function settle() {
    clearTimeout(settleTimer);
    if (track.getAnimations?.().some((a) => a.playState === 'running')) {
      settleTimer = setTimeout(settle, 100);
      return;
    }
    moving = false;
    if (pos === 0) place(count, false);
    else if (pos === count + 1) place(1, false);
  }

  track.addEventListener('transitionend', (e) => {
    if (e.target === track && e.propertyName === 'transform') settle();
  });

  // to project i; step: +1 / -1 for the arrows (they may pass the ends),
  // undefined for a dot (straight there); announce for manual moves; auto
  // for the autoplay's slow move
  function go(i, { step, announce = true, auto = false } = {}) {
    let target;
    if (moving) hold(); // a quick second press: on from where the card is
    if (step) {
      target = pos + step;
      index = (index + step + count) % count;
    } else {
      index = Math.max(0, Math.min(count - 1, i));
      target = index + 1;
    }
    const speed = auto ? AUTO : MANUAL;
    root.style.setProperty('--carousel-duration', `${speed.ms}ms`);
    root.style.setProperty('--carousel-ease', speed.ease);
    const animate = !still.matches && Math.abs(now() - target) > 0.001;
    moving = animate;
    place(target, animate);
    if (animate) settleTimer = setTimeout(settle, speed.ms + 150);
    else settle();

    slides.forEach((slide, n) => {
      const shown = n === index;
      slide.inert = !shown;
      slide.setAttribute('aria-hidden', String(!shown));
    });
    dots.forEach((dot, n) => {
      if (n === index) dot.setAttribute('aria-current', 'true');
      else dot.removeAttribute('aria-current');
    });
    if (status) status.textContent = announce ? position(index) : '';
  }

  prev.addEventListener('click', () => { go(0, { step: -1 }); restart(); });
  next.addEventListener('click', () => { go(0, { step: 1 }); restart(); });

  root.addEventListener('keydown', (e) => {
    if (e.target.closest('input, textarea, select, [contenteditable]')) return;
    if (e.key === 'ArrowLeft') { go(0, { step: -1 }); restart(); e.preventDefault(); }
    else if (e.key === 'ArrowRight') { go(0, { step: 1 }); restart(); e.preventDefault(); }
  });

  /* ---------- autoplay ---------- */
  let timer = 0;
  let hovered = false;
  let focused = false;
  let dragging = false;
  let visible = false;

  const canPlay = () => !still.matches && !hovered && !focused && !dragging && visible && !document.hidden;

  function halt() {
    clearTimeout(timer);
    timer = 0;
  }

  // the 10 s start over (after any move, or when nothing holds it any more)
  function restart() {
    halt();
    if (canPlay()) timer = setTimeout(() => { go(0, { step: 1, announce: false, auto: true }); restart(); }, DELAY);
  }

  // hover = the mouse actually moving over it. Browsers also report the
  // pointer "entering" when the page is scrolled under a cursor left in the
  // middle of the screen; that is not someone reading the card, so it
  // doesn't count, and a scroll of the page ends the pause
  root.addEventListener('pointermove', (e) => {
    if (e.pointerType !== 'mouse' || hovered || (!e.movementX && !e.movementY)) return;
    hovered = true;
    halt();
  });
  root.addEventListener('pointerleave', (e) => {
    if (e.pointerType !== 'mouse' || !hovered) return;
    hovered = false;
    restart();
  });
  window.addEventListener('scroll', () => {
    if (!hovered) return;
    hovered = false;
    restart();
  }, { passive: true });
  // keyboard focus only: a mouse click leaves focus on the arrow or dot it
  // pressed (Chrome), and that must not hold the autoplay once the pointer
  // has gone; Tab into the carousel, though, and it waits for you
  root.addEventListener('focusin', (e) => {
    if (!e.target.matches(':focus-visible')) return;
    focused = true;
    halt();
  });
  root.addEventListener('focusout', (e) => {
    if (root.contains(e.relatedTarget) && e.relatedTarget.matches(':focus-visible')) return;
    if (!focused) return;
    focused = false;
    restart();
  });
  document.addEventListener('visibilitychange', () => (document.hidden ? halt() : restart()));
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      if (visible) restart(); else halt();
    }, { threshold: 0.35 }).observe(root);
  } else {
    visible = true;
  }
  still.addEventListener('change', () => (still.matches ? halt() : restart()));

  /* ---------- swipe (touch and pen; a mouse uses the arrows) ----------
     The card follows the finger sideways; vertical moves stay the page's
     scroll (touch-action: pan-y). Let go past a fifth of the width, or
     with a quick flick, and it moves on; otherwise it settles back. */
  let start = null;

  viewport.addEventListener('pointerdown', (e) => {
    if (e.pointerType === 'mouse' || !e.isPrimary) return;
    // caught mid-move: the finger takes the card where it is
    let base = 0;
    if (moving) {
      const p = hold();
      const gap = parseFloat(getComputedStyle(track).columnGap) || 0;
      base = (pos - p) * (track.children[0].getBoundingClientRect().width + gap);
      root.classList.add('is-dragging');
      root.style.setProperty('--carousel-index', pos);
      root.style.setProperty('--carousel-drag', `${base}px`);
    }
    start = { x: e.clientX, y: e.clientY, t: performance.now(), id: e.pointerId, dx: 0, base, horizontal: null };
    dragging = true;
    halt();
  });

  viewport.addEventListener('pointermove', (e) => {
    if (!start || e.pointerId !== start.id) return;
    const dx = e.clientX - start.x;
    const dy = e.clientY - start.y;
    if (start.horizontal === null) {
      if (Math.abs(dx) < 8 && Math.abs(dy) < 8) return;
      start.horizontal = Math.abs(dx) > Math.abs(dy);
      if (!start.horizontal) { letGo(); start = null; dragging = false; restart(); return; }
      viewport.setPointerCapture(e.pointerId);
      root.classList.add('is-dragging');
    }
    start.dx = dx;
    root.style.setProperty('--carousel-drag', `${start.base + dx}px`);
  });

  // the card the finger held goes back to its place (or on, in go())
  function letGo() {
    if (!start || !start.base) return;
    root.style.setProperty('--carousel-duration', `${MANUAL.ms}ms`);
    root.style.setProperty('--carousel-ease', MANUAL.ease);
    root.classList.remove('is-dragging');
    root.style.setProperty('--carousel-drag', '0px');
    moving = true;
    settleTimer = setTimeout(settle, MANUAL.ms + 150);
  }

  function release(e) {
    if (!start || e.pointerId !== start.id) return;
    const { dx, t, horizontal } = start;
    if (!horizontal) letGo();
    start = null;
    dragging = false;
    if (horizontal) {
      root.style.setProperty('--carousel-duration', `${MANUAL.ms}ms`);
      root.style.setProperty('--carousel-ease', MANUAL.ease);
      root.classList.remove('is-dragging');
      root.style.setProperty('--carousel-drag', '0px');
      const fast = Math.abs(dx) / (performance.now() - t) > 0.5;
      if (Math.abs(dx) > viewport.clientWidth / 5 || (fast && Math.abs(dx) > 30)) go(0, { step: dx < 0 ? 1 : -1 });
      // a swipe is not a click on the card's link: the click this very
      // gesture may still fire is swallowed, and only that one
      const swallow = (c) => { c.preventDefault(); c.stopPropagation(); };
      viewport.addEventListener('click', swallow, { capture: true });
      setTimeout(() => viewport.removeEventListener('click', swallow, { capture: true }), 0);
    }
    restart();
  }

  viewport.addEventListener('pointerup', release);
  viewport.addEventListener('pointercancel', (e) => {
    if (!start || e.pointerId !== start.id) return;
    letGo();
    start = null;
    dragging = false;
    root.classList.remove('is-dragging');
    root.style.setProperty('--carousel-drag', '0px');
    restart();
  });

  // a focus ring for the keyboard only: after a click or a tap the arrows
  // and dots keep no ring, even where the browser would show one
  root.addEventListener('pointerdown', () => { root.dataset.input = 'pointer'; });
  root.addEventListener('keydown', () => { root.dataset.input = 'keys'; }, true);

  /* ---------- one composition for every project ----------
     The cards' text blocks get the height of the tallest one (the spare
     room goes under the description, css/style.css), so the year and the
     title start, and the button sits, at the same place on every slide,
     whatever the length of the description in this language. */
  const bodies = [...track.querySelectorAll('.project-card__body')];
  function equalize() {
    bodies.forEach((b) => { b.style.minHeight = ''; });
    const tallest = Math.max(...bodies.map((b) => b.offsetHeight));
    bodies.forEach((b) => { b.style.minHeight = `${tallest}px`; });
  }
  let sizing = 0;
  window.addEventListener('resize', () => {
    cancelAnimationFrame(sizing);
    sizing = requestAnimationFrame(equalize);
  });
  if (document.fonts) document.fonts.ready.then(equalize);

  // labels follow the language (js/i18n.js fires 'langchange')
  document.addEventListener('langchange', () => { label(); equalize(); });

  root.classList.add('is-ready');
  label();
  equalize();
  place(1, false);
  go(0, { announce: false });
})();
