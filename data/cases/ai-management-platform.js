/* ============================================
   CASE — Perlem · AI Management Platform (2026)
   Тот же шаблон, что у perlem-student-statuses. Тексты, факты, alt
   и подписи — в data/content.js (case.aiPlatform.*),
   картинки — в images/cases/ai-management-platform/.
   Экраны интерфейса свои для каждого языка: русские в корне папки,
   английские в en/ (данные демонстрационные). Схемы 03 и 10 — HTML (type: 'diagram'), их тексты в data/content.js (case.aiPlatform.dg03, dg10).
   Обложка своя для каждого языка: ru/cover.webp и en/cover.webp.
   ============================================ */

const CASE = {
  slug: 'ai-management-platform',

  // the picture in the cover block
  cover: {
    src: { ru: 'ru/cover.webp', en: 'en/cover.webp' },
    width: 2600,
    height: 1464
  },

  // blocks carry their own label ("01"), one per section, so no automatic numbers
  numbered: false,

  textKey: 'case.aiPlatform',
  slides: [
    { id: '01', type: 'text' },                                                      // product & context
    { id: '02', type: 'text' },                                                      // 01 the challenge
    { id: '03', type: 'diagram', diagram: 'groups' },   // 02 understanding the system: anatomy of a limit
    { id: '04', type: 'text' },                                                      // 03 information architecture
    { id: '05', type: 'pair', images: [                                              // 04 decision 1: model priority → connections
      { id: '05', src: { ru: '05-crop.webp', en: 'en/05-crop.webp' }, full: { ru: '05.webp', en: 'en/05.webp' }, width: 1240, height: 720 },
      { id: '06', src: { ru: '06-crop.webp', en: 'en/06-crop.webp' }, full: { ru: '06.webp', en: 'en/06.webp' }, width: 1240, height: 720 }
    ] },
    { id: '07', src: { ru: '07.webp', en: 'en/07.webp' }, width: 2560, height: 1664 },                         // a connection: prompt, audience, model chain
    { id: '08', type: 'pair', tile: '1156 / 1088', images: [                                              // adding a model, the Advanced tab
      { id: '08', src: { ru: '08.webp', en: 'en/08.webp' }, width: 1156, height: 1088 },
      { id: '09', src: { ru: '09.webp', en: 'en/09.webp' }, width: 876, height: 1940 }
    ] },
    { id: '10', type: 'diagram', diagram: 'path' },   // how a request picks a model
    { id: '11', type: 'pair', tile: '1 / 2', images: [                                              // decision 2: limit form, early option → final
      { id: '11', src: { ru: '11.webp', en: 'en/11.webp' }, width: 756, height: 2718 },
      { id: '12', src: { ru: '12.webp', en: 'en/12.webp' }, width: 756, height: 2226 }
    ] },
    { id: '13', src: { ru: '13.webp', en: 'en/13.webp' }, width: 2268, height: 2406,                          // decision 3: one form, three contexts
      // phones: the three forms one under another instead of the row
      mobile: [
        { id: '13-school', src: { ru: '13-school.webp', en: 'en/13-school.webp' }, width: 756, height: 2226 },
        { id: '13-role', src: { ru: '13-role.webp', en: 'en/13-role.webp' }, width: 756, height: 2406 },
        { id: '13-user', src: { ru: '13-user.webp', en: 'en/13-user.webp' }, width: 756, height: 2210 }
      ] },
    { id: '14', src: { ru: '14.webp', en: 'en/14.webp' }, width: 2560, height: 3064 },                         // limits by level
    { id: '15', type: 'pair', images: [                                              // decision 4: error prevention
      { id: '15', src: { ru: '15-crop.webp', en: 'en/15-crop.webp' }, full: { ru: '15.webp', en: 'en/15.webp' }, width: 920, height: 572 },
      { id: '16', src: { ru: '16-crop.webp', en: 'en/16-crop.webp' }, full: { ru: '16.webp', en: 'en/16.webp' }, width: 1610, height: 1000 }
    ] },
    { id: '17', src: { ru: '17.webp', en: 'en/17.webp' }, width: 2560, height: 1664 },                         // 05 statistics
    { id: '18', src: { ru: '18.webp', en: 'en/18.webp' }, width: 2560, height: 1664 },                         // logs
    { id: '18-usage', type: 'diagram', diagram: 'bars' },   // the scale of student AI use that staff monitor
    { id: '19', src: { ru: '19.webp', en: 'en/19.webp' }, width: 1688, height: 2378, narrow: '70%' },      // prompt library; 70% wide on desktop
    { id: '20', type: 'pair', images: [                                              // 06 beyond the happy path
      { id: '20', src: { ru: '20-crop.webp', en: 'en/20-crop.webp' }, full: { ru: '20.webp', en: 'en/20.webp' }, width: 1650, height: 1025 },
      { id: '21', src: { ru: '21-crop.webp', en: 'en/21-crop.webp' }, full: { ru: '21.webp', en: 'en/21.webp' }, width: 1650, height: 1025 }
    ] },
    { id: '22', type: 'text' }                                                       // 07 outcomes & next steps
  ],

  // Пустая строка или пустой список — блок на странице скрыт.
  en: {
    eyebrow: 'Perlem',
    title: 'AI Management Platform',
    lead: '',
    meta: [],
    sections: [],
    results: [],
    slideAlt: 'AI Management Platform case, slide'
  },

  ru: {
    eyebrow: 'Perlem',
    title: 'Система управления ИИ',
    lead: '',
    meta: [],
    sections: [],
    results: [],
    slideAlt: 'Кейс «Система управления ИИ», слайд'
  }
};
