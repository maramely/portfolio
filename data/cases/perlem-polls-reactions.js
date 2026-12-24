/* ============================================
   CASE — Perlem · Polls and Reactions in Chats (2026)
   Тот же шаблон, что у ai-management-platform. Тексты, факты, alt
   и подписи — в data/content.js (case.perlemPolls.*),
   картинки — в images/cases/perlem-polls-reactions/.
   Картинки двух языков лежат в ru/ и en/: тексты в интерфейсе
   демонстрационные, вместо имён стоят роли.
   ============================================ */

// reduced motion: the final state as a still picture instead of the video
const stillMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

// Polls created in the first week: the one place to edit the count. Both languages
// read it, and the word after it agrees with the number (54 опроса, 55 опросов).
const FIRST_WEEK_POLLS = 54;

Object.entries({
  ru: { name: 'Результат', period: 'за первую неделю', forms: { one: 'опрос', few: 'опроса', many: 'опросов', other: 'опроса' } },
  en: { name: 'Outcome', period: 'in the first week', forms: { one: 'poll', other: 'polls' } }
}).forEach(([lang, { name, period, forms }]) => {
  const word = forms[new Intl.PluralRules(lang).select(FIRST_WEEK_POLLS)];
  const label = `${word} ${period}`;
  const value = String(FIRST_WEEK_POLLS);
  CONTENT[lang]['case.perlemPolls.facts'].push({ label: name, value: `${value} ${label}`, kind: 'outcome', metrics: [{ value, label }] });
  // the same count in the text under "After launch"
  const launch = 'case.perlemPolls.sec10.body';
  CONTENT[lang][launch] = CONTENT[lang][launch].map((p) => p.replace('{polls}', `${value}\u00a0${word}`));
});

const CASE = {
  slug: 'perlem-polls-reactions',

  // the picture in the cover block: no text in it, so one file for both languages
  cover: { src: 'cover.webp', width: 2600, height: 1464 },

  // blocks carry their own label ("01"), one per section, so no automatic numbers
  numbered: false,

  // a pause button under the animation
  mediaControls: true,

  textKey: 'case.perlemPolls',
  slides: [
    { id: '01', type: 'text' },                                   // context and role
    // 01 research: usage, how it was done, demand for the two features before design
    { id: '09', type: 'diagram', diagram: 'counts' },
    // 02 polls: creating, voting and the two results states as one scroll-driven demo
    { id: '02', type: 'scrolly', images: [                        // one mockup in view, the captions switch its state; static on phones and with reduced motion
      { id: '02-step-1', src: { ru: 'ru/02-step-1.webp', en: 'en/02-step-1.webp' }, width: 1962, height: 1664,
        phone: { ru: 'ru/02-step-1-phone.webp', en: 'en/02-step-1-phone.webp' }, phoneWidth: 776, phoneHeight: 1664 },
      { id: '02-step-2', src: { ru: 'ru/02-step-2.webp', en: 'en/02-step-2.webp' }, width: 1962, height: 1664,
        phone: { ru: 'ru/02-step-2-phone.webp', en: 'en/02-step-2-phone.webp' }, phoneWidth: 920, phoneHeight: 760 },
      { id: '02-step-3', src: { ru: 'ru/02-step-3.webp', en: 'en/02-step-3.webp' }, width: 1962, height: 1664,
        phone: { ru: 'ru/02-step-3-phone.webp', en: 'en/02-step-3-phone.webp' }, phoneWidth: 920, phoneHeight: 760,
        bars: [[59.021, 50.962, 18.043, 0.962], [59.021, 56.25, 10.826, 0.962], [59.021, 61.538, 7.217, 0.962]] },
      { id: '02-step-4', src: { ru: 'ru/02-step-4.webp', en: 'en/02-step-4.webp' }, width: 1962, height: 1664,   // Show results opens the side panel
        phone: { ru: 'ru/02-step-4-phone.webp', en: 'en/02-step-4-phone.webp' }, phoneWidth: 776, phoneHeight: 1430 }
    ] },
    { id: '04', type: 'text' },                                   // the Progress Bar and the results panel, right under the demo
    { id: '03', type: 'devices', images: [                        // creating and voting: the student votes on a tablet, the parent sees the results on a phone
      { id: '03-tablet', device: 'tablet', src: { ru: 'ru/03-tablet.webp', en: 'en/03-tablet.webp' }, width: 2388, height: 1748 },
      { id: '03-phone', device: 'phone', src: { ru: 'ru/03-phone.webp', en: 'en/03-phone.webp' }, width: 750, height: 1624 }
    ] },
    // 03 reactions: the interaction in the mobile app
    { id: '06', type: stillMotion ? 'image' : 'video', withText: true,
      src: stillMotion
        ? { ru: 'ru/06-motion-end.webp', en: 'en/06-motion-end.webp' }
        : { ru: 'ru/06-motion.mp4', en: 'en/06-motion.mp4' },
      width: 750, height: 1624,                                   // the screen itself; the phone around it is CSS (device)
      poster: { ru: 'ru/06-motion-start.webp', en: 'en/06-motion-start.webp' },
      label: 'case.perlemPolls.alt06', device: 'phone', mediaMaxWidth: 300, roomy: true, details: 'after' },
    { id: '06-web', type: 'pair', even: true, images: [           // the web version: the panel with the menu on a tablet, then the adapted toggle chip
      { id: '06-pick', src: { ru: 'ru/06-pick.webp', en: 'en/06-pick.webp' }, width: 1440, height: 704 },
      { id: '06-done', src: { ru: 'ru/06-done.webp', en: 'en/06-done.webp' }, width: 1440, height: 704 }
    ] },
    { id: '07', src: { ru: 'ru/07.webp', en: 'en/07.webp' }, width: 2187, height: 1454,   // tablet and mobile app
      mobile: [
        { id: '07-tablet', src: { ru: 'ru/07-tablet.webp', en: 'en/07-tablet.webp' }, width: 1000, height: 799 },
        { id: '07-mobile', src: { ru: 'ru/07-mobile.webp', en: 'en/07-mobile.webp' }, width: 1000, height: 2165 }
      ] },
    { id: '10', beside: 480, src: '10-feedback.webp', width: 2060, height: 440 }   // after launch: usage and feedback, with the same anonymized screenshot from school leadership in both languages
  ],

  // Пустая строка или пустой список — блок на странице скрыт.
  en: {
    eyebrow: 'Perlem',
    title: 'Polls and Reactions in Chats',
    lead: '',
    meta: [],
    sections: [],
    results: [],
    slideAlt: 'Polls and Reactions in Chats case, slide'
  },

  ru: {
    eyebrow: 'Perlem',
    title: 'Опросы и реакции в чатах',
    lead: '',
    meta: [],
    sections: [],
    results: [],
    slideAlt: 'Кейс «Опросы и реакции в чатах», слайд'
  }
};
