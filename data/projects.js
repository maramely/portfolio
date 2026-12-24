/* ============================================
   PROJECTS — список всех кейсов сайта.
   На сайте проекты идут от новых к старым (сортирует
   js/projects.js): по endYear, при равенстве по startYear,
   оба по убыванию, а при одинаковых годах — по orderInYear.
   Так же, по кругу, идёт «Следующий проект».

   Поля:
     slug     — имя страницы кейса: cases/<slug>.html
     title    — название { en, ru }
     summary  — короткое описание { en, ru }: карточка,
                meta description и og:description
     cover    — обложка (путь от корня сайта) и её размер
                в пикселях: coverWidth, coverHeight; всё это может
                быть { ru, en } — своя картинка для каждого языка
     coverAlt — alt обложки в карточке { en, ru }; без поля alt пустой:
                название проекта стоит сразу под картинкой
     coverPosition — какая часть обложки остаётся в кадре карточки
                (object-position), если по центру режется текст
     year     — год или период: подпись на карточке
     company  — компания { en, ru }: на карточке после года, «2025 • Perlem»
     cardTitle — название на карточке { en, ru }, если оно короче title
                (без компании, которая уже стоит в подписи); title
                остаётся для страницы кейса: вкладка, крошки, «Следующий проект»
     startYear, endYear — годы начала и конца, для сортировки
     orderInYear — порядок проектов с одинаковыми годами
                (меньше — выше); без поля проект идёт после них
     tags     — теги карточки: одинаковые в RU и EN, без перевода
                (отрасль → бизнес-модель B2B/B2C → тип интерфейса, если нужен → платформа; см. CLAUDE.md)
     featured — показывать на главной (не больше 4)
     ready    — страница кейса готова. Проекты с
                ready: false на сайте не показываются.
   ============================================ */

const PROJECTS = [
  {
    slug: 'neg-app',
    title: { en: 'NEG App', ru: 'NEG App' },
    summary: {
      en: 'I designed an iOS app for a private business school, from audience research to stakeholder approval.',
      ru: 'Спроектировала мобильное приложение для частной бизнес-школы: от исследования аудитории до одобрения стейкхолдерами'
    },
    cover: 'images/cases/neg-app/01.webp',
    coverWidth: 2100,
    coverHeight: 3072,
    year: '2020–2021',
    company: { en: 'The Netherlands Education Group', ru: 'The Netherlands Education Group' },
    startYear: 2020,
    endYear: 2021,
    tags: ['EdTech', 'B2C', 'Mobile'],
    featured: true,
    ready: true
  },
  {
    slug: 'guide-you',
    title: { en: 'Guide You', ru: 'Guide You' },
    summary: {
      en: 'An iOS app that brings together Moscow guides and tourists',
      ru: 'iOS-приложение, которое объединяет гидов и туристов Москвы'
    },
    // temporary: the first slide, in the page language
    cover: { ru: 'images/cases/guide-you/ru/01.webp', en: 'images/cases/guide-you/en/01.webp' },
    coverWidth: 2400,
    coverHeight: 1618,
    year: '2022',
    company: { en: 'Antipoff IT', ru: 'Antipoff IT' },
    startYear: 2022,
    endYear: 2022,
    orderInYear: 2,
    tags: ['Travel', 'B2C', 'Mobile'],
    featured: true,
    ready: true
  },
  {
    slug: 'multibank',
    // short title for cards and links; the case page has the full one
    title: { en: 'Multibank: MVP', ru: 'Мультибанк: MVP' },
    summary: {
      en: 'A service within VTB Business, VTB’s banking app for SMEs, that brings accounts from other banks into one mobile interface',
      ru: 'Сервис в ВТБ Бизнес, банковском приложении ВТБ для малого и среднего бизнеса, который собирает счета из других банков в одном мобильном интерфейсе'
    },
    // temporary: the hero picture of the case
    cover: 'images/cases/multibank/01.webp',
    coverWidth: 2600,
    coverHeight: 1659,
    year: '2022',
    company: { en: 'VTB', ru: 'ВТБ' },
    startYear: 2022,
    endYear: 2022,
    orderInYear: 1,
    tags: ['FinTech', 'B2B', 'Mobile'],
    featured: true,
    ready: true
  },
  {
    slug: 'multibank-main-screen',
    title: { en: 'Multibank: main screen redesign', ru: 'Мультибанк: редизайн главного экрана' },
    summary: {
      en: 'A redesign of the Multibank main screen after the MVP: each bank got its own color, and users find the right account 31.8% faster',
      ru: 'Редизайн главного экрана Мультибанка после MVP: у каждого банка свой цвет, и нужный счёт находят на 31,8% быстрее'
    },
    // temporary: the hero picture of the case
    cover: 'images/cases/multibank-main-screen/01.webp',
    coverWidth: 2600,
    coverHeight: 1746,
    year: '2023',
    company: { en: 'VTB', ru: 'ВТБ' },
    startYear: 2023,
    endYear: 2023,
    tags: ['FinTech', 'B2B', 'Mobile'],
    featured: false,
    ready: true
  },
  {
    slug: 'perlem-ai-review',
    title: { en: 'Perlem: AI-assisted assignment review', ru: 'Perlem: ИИ-ассистент для проверки заданий' },
    cardTitle: { en: 'AI-assisted assignment review', ru: 'ИИ-ассистент для проверки заданий' },
    summary: {
      en: 'A teacher-controlled AI pre-check for assignment review: by the time a teacher opens a submission, the verdict is already there',
      ru: 'ИИ-проверка заданий под контролем учителя: к моменту, когда он открывает работу, вердикт уже готов'
    },
    cover: { en: 'images/cases/perlem-ai-review/en/01.webp', ru: 'images/cases/perlem-ai-review/ru/01.webp' },
    coverWidth: 2600,
    coverHeight: 1463,
    coverPosition: 'left center',
    year: '2025',
    company: { en: 'Perlem', ru: 'Perlem' },
    startYear: 2025,
    endYear: 2025,
    tags: ['EdTech', 'B2B', 'Web'],
    featured: false,
    ready: true
  },
  {
    slug: 'perlem-student-statuses',
    title: { en: 'Student Assignment Statuses', ru: 'Статусы заданий ученика' },
    summary: {
      en: 'How to help students see urgent assignments and diagnostic tests at once: new deadline and status indication, a prototype built with AI and a hallway test.',
      ru: 'Как помочь ученику сразу увидеть срочные задания и диагностические работы: новая индикация сроков и статусов, прототип с ИИ и коридорное тестирование.'
    },
    cover: { en: 'images/cases/perlem-student-statuses/en/cover.webp', ru: 'images/cases/perlem-student-statuses/ru/cover.webp' },
    coverAlt: {
      en: 'Perlem on a tablet and a laptop, next to an illustrated teacher and the line “Redesigning Task Statuses on the Student Platform”',
      ru: 'Perlem на планшете и ноутбуке, рядом иллюстрация учительницы и подпись «Редизайн статусов заданий на платформе ученика»'
    },
    coverWidth: 2790,
    coverHeight: 1410,
    coverPosition: 'left center',
    year: '2026',
    company: { en: 'Perlem', ru: 'Perlem' },
    startYear: 2026,
    endYear: 2026,
    orderInYear: 3,
    tags: ['EdTech', 'B2B', 'Web', 'Tablet'],
    featured: true,
    ready: true
  },
  {
    slug: 'ai-management-platform',
    title: { en: 'AI Management Platform', ru: 'Система управления ИИ' },
    summary: {
      en: 'An admin panel for managing the school’s AI assistant models, configuring limits, and monitoring resource usage.',
      ru: 'Админ-панель для управления моделями школьного ИИ‑ассистента, настройки лимитов и мониторинга расхода ресурсов.'
    },
    cover: { en: 'images/cases/ai-management-platform/en/cover-small.webp', ru: 'images/cases/ai-management-platform/ru/cover-small.webp' },
    coverAlt: {
      en: 'Perlem admin screens with statistics and limits, next to an illustration of a school staff member at a laptop and the line “AI configuration and monitoring tool for school staff”',
      ru: 'Экраны админки Perlem со статистикой и лимитами, рядом иллюстрация сотрудницы школы за ноутбуком и подпись «Панель настройки и контроля работы ИИ для сотрудников школы»'
    },
    coverWidth: 1274,
    coverHeight: 952,
    coverPosition: 'center',
    year: '2026',
    company: { en: 'Perlem', ru: 'Perlem' },
    startYear: 2026,
    endYear: 2026,
    orderInYear: 1,
    tags: ['EdTech', 'B2B', 'Admin', 'Web'],
    featured: true,
    ready: true
  },
  {
    slug: 'perlem-polls-reactions',
    title: { en: 'Polls and Reactions in Chats', ru: 'Опросы и реакции в чатах' },
    summary: {
      en: 'Poll results shown right in the message, and quick reactions built on an existing design system component',
      ru: 'Голосование, результаты и реакции прямо в школьных чатах.'
    },
    cover: 'images/cases/perlem-polls-reactions/cover-small.webp',
    coverAlt: {
      en: 'Perlem cover: a woman with a phone and a coffee, with chat messages and a heart reaction beside her',
      ru: 'Обложка Perlem: женщина с телефоном и кофе, рядом сообщения чата и реакция с сердцем'
    },
    coverWidth: 1911,
    coverHeight: 1428,
    year: '2026',
    company: { en: 'Perlem', ru: 'Perlem' },
    startYear: 2026,
    endYear: 2026,
    orderInYear: 4,
    tags: ['EdTech', 'B2B', 'Web', 'Tablet', 'Mobile'],
    featured: false,
    ready: true
  },
  {
    slug: 'design-system-contribution',
    title: { en: 'Design System Contribution', ru: 'Развитие дизайн-системы' },
    summary: {
      en: 'Designing and refining components for Perlem’s web and mobile design libraries, and building an AI-assisted workflow in Figma.',
      ru: 'Проектирование и доработка компонентов Perlem для веба и мобильного приложения. Работа с дизайн-системой в Figma с помощью ИИ‑агента.'
    },
    cover: { en: 'images/cases/design-system-contribution/en/cover-small.webp', ru: 'images/cases/design-system-contribution/ru/cover-small.webp' },
    coverAlt: {
      en: 'Perlem design system cover with examples of Progress Bar, Pagination and Tag',
      ru: 'Обложка кейса о дизайн-системе Perlem с примерами Progress Bar, Pagination и Tag'
    },
    coverWidth: 1911,
    coverHeight: 1428,
    year: '2025–2026',
    company: { en: 'Perlem', ru: 'Perlem' },
    startYear: 2025,
    endYear: 2026,
    orderInYear: 2,
    tags: ['Web', 'Mobile', 'Design System'],
    featured: true,
    ready: true
  }
];
