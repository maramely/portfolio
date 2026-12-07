/* Local case prototype. Not registered in the project catalogue. */
const motionPoster = 'shared/pb-motion-mob-clean-poster.webp';
const fabMotionPoster = 'shared/fab-motion-mob-poster.webp';
const prefersStaticMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

const otherComponentImages = {
  tagBeforeWeb: { id: 'tagBeforeWeb', src: 'shared/oc-01-tag-before-web.webp', width: 1120, height: 480 },
  tagBeforeMobile: { id: 'tagBeforeMobile', src: 'shared/oc-01-tag-before-mobile.webp', width: 1120, height: 288 },
  tagAfterWeb: { id: 'tagAfterWeb', src: 'shared/oc-02-tag-after-web.webp', width: 1120, height: 480 },
  tagAfterMobile: { id: 'tagAfterMobile', src: 'shared/oc-02-tag-after-mobile.webp', width: 1120, height: 288 },
  container: { id: 'container', src: 'shared/oc-03-container.webp', width: 2404, height: 712 },
  textarea: { id: 'textarea', src: { ru: 'ru/oc-04-textarea.webp', en: 'en/oc-04-textarea.webp' }, width: 800, height: 360 },
  button: { id: 'button', src: { ru: 'ru/oc-05-button.webp', en: 'en/oc-05-button.webp' }, width: 2392, height: 446 },
  stepper: { id: 'stepper', src: { ru: 'ru/oc-06-stepper.webp', en: 'en/oc-06-stepper.webp' }, width: 2584, height: 396 },
  avatarWeb: { id: 'avatarWeb', src: { ru: 'ru/oc-07-avatar-web.webp', en: 'en/oc-07-avatar-web.webp' }, width: 1706, height: 574 },
  avatarMobile: { id: 'avatarMobile', src: { ru: 'ru/oc-08-avatar-mobile.webp', en: 'en/oc-08-avatar-mobile.webp' }, width: 2564, height: 796 }
};

const CASE = {
  slug: 'design-system-contribution',
  textKey: 'case.designSystem',
  mediaControls: true,
  cover: {
    src: { ru: 'ru/cover.webp', en: 'en/cover.webp' },
    width: 2600,
    height: 1464
  },
  numbered: false,
  slides: [
    { id: '01', type: 'text' },
    { id: '02', src: 'shared/pb-01-anatomy.webp', width: 2456, height: 440 },
    {
      id: 'variantsWeb',
      src: { ru: 'ru/pb-02-variants-web-full.webp', en: 'en/pb-02-variants-web-full.webp' },
      width: 2328,
      height: 1382
    },
    {
      id: 'variantsMobile',
      src: { ru: 'ru/pb-03-variants-mob-full.webp', en: 'en/pb-03-variants-mob-full.webp' },
      width: 2172,
      height: 1034
    },
    {
      id: 'fillRange',
      src: 'shared/pb-04-fill-range.webp',
      width: 766,
      height: 540,
      mediaMaxWidth: 383,
      details: 'after'
    },
    {
      id: 'valueRule',
      src: { ru: 'ru/pb-05-value-rule.webp', en: 'en/pb-05-value-rule.webp' },
      width: 2584,
      height: 416
    },
    {
      id: 'motion',
      type: prefersStaticMotion ? 'image' : 'video',
      withText: true,
      src: prefersStaticMotion ? motionPoster : 'shared/pb-motion-mob-clean.mp4',
      width: 548,
      height: 140,
      poster: motionPoster,
      label: 'case.designSystem.motionMobile',
      details: 'before'
    },
    {
      id: 'usagePoll',
      src: { ru: 'ru/pb-06-poll-mob.webp', en: 'en/pb-06-poll-mob.webp' },
      width: 690,
      height: 656,
      mediaMaxWidth: 264,
      roomy: true,
      details: 'after'
    },
    {
      id: 'usageAdmin',
      src: { ru: 'ru/pb-08-admin.webp', en: 'en/pb-08-admin.webp' },
      width: 1648,
      height: 496,
      details: 'above'
    },
    {
      id: 'usageDashboard',
      src: { ru: 'ru/pb-09-dashboard.webp', en: 'en/pb-09-dashboard.webp' },
      width: 790,
      height: 308,
      mediaMaxWidth: 395,
      details: 'after'
    },
    { id: '03', src: 'shared/pg-02-anatomy.webp', width: 2584, height: 444 },
    {
      id: 'paginationStates',
      src: { ru: 'ru/pg-01-states.webp', en: 'en/pg-01-states.webp' },
      width: 1534,
      height: 1336
    },
    {
      id: 'paginationRules',
      src: { ru: 'ru/pg-03-ellipsis-rule.webp', en: 'en/pg-03-ellipsis-rule.webp' },
      width: 2584,
      height: 540,
      details: 'above'
    },
    {
      id: 'paginationUseCase',
      src: { ru: 'ru/pg-05-table.webp', en: 'en/pg-05-table.webp' },
      width: 2392,
      height: 1796
    },
    { id: '04', src: 'shared/fab-03-anatomy.webp', width: 2584, height: 568 },
    {
      id: 'fabStatesWeb',
      src: { ru: 'ru/fab-01-states-web.webp', en: 'en/fab-01-states-web.webp' },
      width: 2384,
      height: 1350
    },
    {
      id: 'fabStatesMobile',
      src: { ru: 'ru/fab-02-states-mob.webp', en: 'en/fab-02-states-mob.webp' },
      width: 2384,
      height: 1350
    },
    { id: 'fabRules', type: 'text' },
    {
      id: 'fabPosition',
      src: { ru: 'ru/fab-04-position.webp', en: 'en/fab-04-position.webp' },
      width: 2584,
      height: 576,
      details: 'above'
    },
    {
      id: 'fabKeyboard',
      src: { ru: 'ru/fab-06-keyboard-mob.webp', en: 'en/fab-06-keyboard-mob.webp' },
      width: 1692,
      height: 1748,
      details: 'after'
    },
    { id: 'fabVisibility', type: 'text' },
    {
      id: 'fabMotion',
      type: prefersStaticMotion ? 'image' : 'video',
      withText: true,
      src: prefersStaticMotion ? fabMotionPoster : 'shared/fab-motion-mob.mp4',
      width: 480,
      height: 840,
      poster: fabMotionPoster,
      label: 'case.designSystem.fabMotionVideo',
      mediaMaxWidth: 184,
      roomy: true,
      details: 'before'
    },
    {
      id: 'fabChatWeb',
      src: { ru: 'ru/fab-07-chat-web.webp', en: 'en/fab-07-chat-web.webp' },
      width: 1962,
      height: 1516
    },
    {
      id: '05',
      src: { ru: 'ru/bs-02-anatomy.webp', en: 'en/bs-02-anatomy.webp' },
      width: 2564,
      height: 1752
    },
    {
      id: 'bottomSheetVariants',
      src: { ru: 'ru/bs-03-variants.webp', en: 'en/bs-03-variants.webp' },
      width: 2564,
      height: 2052
    },
    {
      id: 'bottomSheetRules',
      src: { ru: 'ru/bs-06-keyboard.webp', en: 'en/bs-06-keyboard.webp' },
      width: 2564,
      height: 1944
    },
    {
      id: 'bottomSheetChatFilters',
      src: { ru: 'ru/bs-07-chat-filters.webp', en: 'en/bs-07-chat-filters.webp' },
      width: 750,
      height: 1624,
      mediaMaxWidth: 240,
      roomy: true,
      details: 'after'
    },
    {
      id: 'bottomSheetChatMembers',
      src: { ru: 'ru/bs-08-chat-members.webp', en: 'en/bs-08-chat-members.webp' },
      width: 750,
      height: 1624,
      mediaMaxWidth: 240,
      roomy: true,
      details: 'after'
    },
    { id: '06', type: 'text' },
    {
      id: 'tagComparison',
      type: 'pair',
      images: [
        otherComponentImages.tagBeforeWeb, otherComponentImages.tagBeforeMobile,
        otherComponentImages.tagAfterWeb, otherComponentImages.tagAfterMobile
      ]
    },
    { id: 'otherComponentsRowOne', type: 'pair', images: [otherComponentImages.container, otherComponentImages.textarea] },
    { id: 'otherComponentsRowTwo', type: 'pair', images: [otherComponentImages.button, otherComponentImages.stepper] },
    { id: 'avatarComparison', type: 'pair', images: [otherComponentImages.avatarWeb, otherComponentImages.avatarMobile] },
    { id: '07', type: 'diagram', diagram: 'path' },
    { id: 'workflowApplication', type: 'text' },
    { id: 'results', type: 'text' }
  ],
  en: {
    eyebrow: 'Perlem',
    title: 'Design System Contribution',
    lead: 'I designed new components and refined existing ones for Perlem’s web and mobile design systems.\nI also designed an AI agent architecture to automate product design workflows.'
  },
  ru: {
    eyebrow: 'Perlem',
    title: 'Развитие дизайн-системы',
    lead: 'Как я проектировала новые и дорабатывала существующие компоненты дизайн-системы Perlem для веба и мобильного приложения, а также спроектировала архитектуру ИИ-агента для автоматизации процесса проектирования.'
  }
};

Object.assign(CONTENT.en, {
  'case.designSystem.media.actualSize': 'Show image at original size',
  'case.designSystem.media.imageArea': 'Scrollable image',
  'case.designSystem.media.play': 'Play demonstration',
  'case.designSystem.media.pause': 'Pause demonstration',
  'case.designSystem.title': CASE.en.title,
  'case.designSystem.contents': 'In this case study',
  'case.designSystem.alt01': 'Perlem design system cover with examples of Progress Bar, Pagination and Tag',
  'case.designSystem.facts': [
    { label: 'Platform', value: 'Web & Mobile', kind: 'platform' },
    { label: 'Period', value: '2025–2026', kind: 'year' }
  ],
  'case.designSystem.sec01.label': '01',
  'case.designSystem.sec01.title': 'Context & Challenges',
  'case.designSystem.sec01.body': [
    'Perlem is an education platform for students, teachers, parents and staff. Its web platform and mobile app use separate UI kits.',
    'As Perlem grew, the team needed new components and updates to existing ones. My responsibilities included:'
  ],
  'case.designSystem.sec01.list': [
    'Designing components around product use cases.',
    'Defining their structure, states and usage rules.',
    'Writing documentation for designers and developers.',
    'Reviewing decisions with the team and handing them off to developers.'
  ],
  'case.designSystem.sec02.label': '02',
  'case.designSystem.sec02.title': 'Progress Bar',
  'case.designSystem.sec02.body': [
    'I designed the Progress Bar component from scratch for web and mobile. It is now used across several use cases, including displaying poll results, monitoring AI resource consumption, and visualizing dashboard metrics.',
    'The goal was to create a versatile component with consistent visual and behavioral rules across product interfaces.'
  ],
  'case.designSystem.cap02': 'Progress bar anatomy',
  'case.designSystem.alt02': 'Progress bar diagram with four callouts for the bar, progress, label and value',
  'case.designSystem.secvariantsWeb.title': 'Variants',
  'case.designSystem.secvariantsWeb.body': [
    'Tinted uses a grey track on a white surface. Plain uses a white track on a grey surface. The web library has sizes M and S. The mobile documentation shows both surface variants.'
  ],
  'case.designSystem.capvariantsWeb': 'Web variants',
  'case.designSystem.altvariantsWeb': 'Web Progress Bar documentation showing Tinted and Plain in sizes M and S on different surfaces',
  'case.designSystem.capvariantsMobile': 'Mobile variants',
  'case.designSystem.altvariantsMobile': 'Mobile Progress Bar documentation showing Tinted and Plain on different surfaces',
  'case.designSystem.secfillRange.title': 'Behavior Rules',
  'case.designSystem.secfillRange.details': [
    'At 0%, the track remains empty.',
    'For non-zero values, the minimum fill width is 2 px.',
    'The track is fully filled only at 100%. For example, 99.6% is not rounded up to 100%.'
  ],
  'case.designSystem.capfillRange': 'Rules for displaying minimum and maximum values',
  'case.designSystem.altfillRange': 'Progress bars ranging from an empty track to a completely filled track',
  'case.designSystem.capvalueRule': 'The Value element is limited to 40% of the component’s width.',
  'case.designSystem.altvalueRule': 'A truncated text value in the incorrect example and a 30% value in the correct example',
  'case.designSystem.secmotion.title': 'Motion',
  'case.designSystem.secmotion.body': [
    'To ensure smooth data updates, I defined animation parameters for the progress fill and value transitions.'
  ],
  'case.designSystem.secmotion.details': ['Fill — 250 ms, ease-out.', 'Value — 250 ms, ease-in-out.'],
  'case.designSystem.motionMobile': 'Mobile Progress Bar animation',
  'case.designSystem.altmotion': 'Mobile Progress Bar showing 32% progress',
  'case.designSystem.secusagePoll.title': 'Product Use Cases',
  'case.designSystem.secusagePoll.body': ['The Progress Bar component is used across different areas of the platform.'],
  'case.designSystem.secusagePoll.details': {
    title: 'Chat polls',
    body: 'The component visualizes the distribution of votes across answer options, making poll results easy to compare.'
  },
  'case.designSystem.altusagePoll': 'Chat message with three poll options showing 50%, 30% and 20% of votes',
  'case.designSystem.secusageAdmin.details': {
    title: 'AI resource monitoring',
    body: 'In the AI Management Platform, the component visualizes AI resource consumption by user role.'
  },
  'case.designSystem.altusageAdmin': 'Usage by role with separate bars for tokens and requests and the Staff tab selected',
  'case.designSystem.secusageDashboard.details': {
    title: 'School leadership dashboard',
    body: 'The component shows the proportion of students who participated in trips relative to the total number of students.'
  },
  'case.designSystem.altusageDashboard': 'Trip participation card showing 480 children year to date and a half-filled bar',
  'case.designSystem.sec03.label': '03',
  'case.designSystem.sec03.title': 'Pagination',
  'case.designSystem.sec03.body': [
    'I designed the Pagination component from scratch for the web platform. It was needed to navigate large tables and lists.'
  ],
  'case.designSystem.cap03': 'Component anatomy',
  'case.designSystem.alt03': 'Pagination anatomy labeling the back button, forward button, ellipsis and page number',
  'case.designSystem.cappaginationStates': 'Pagination in a 120-page list',
  'case.designSystem.altpaginationStates': 'Five positions in a 120-page list showing the active page, ellipses and disabled arrows at the ends',
  'case.designSystem.secpaginationRules.title': 'Behavior Rules',
  'case.designSystem.secpaginationRules.details': {
    body: [
      'When there are seven pages or fewer, all page numbers are visible. With more pages, the visible range adjusts dynamically.',
      'An ellipsis represents two or more hidden pages. If only one page is omitted, its number is displayed instead.'
    ]
  },
  'case.designSystem.altpaginationRules': 'Seven-page pagination shows 1 through 7. Eight-page pagination shows 1 through 5, an ellipsis and 8',
  'case.designSystem.secpaginationUseCase.title': 'Product Use Case',
  'case.designSystem.secpaginationUseCase.body': [
    'In the Perlem admin panel, the Pagination component is used to navigate large lists of chats and channels.'
  ],
  'case.designSystem.altpaginationUseCase': 'Chats table with filters, five rows and page controls showing page 1 of 840',
  'case.designSystem.sec04.label': '04',
  'case.designSystem.sec04.title': 'Floating Action Button',
  'case.designSystem.sec04.body': [
    'I designed the Floating Action Button component from scratch for Perlem’s web and mobile platforms. The goal was to create a reusable floating button with consistent positioning and behavior rules tailored to each platform.',
    'One use case is quick navigation to the latest message in chats.'
  ],
  'case.designSystem.cap04': 'Floating Action Button anatomy',
  'case.designSystem.alt04': 'Floating Action Button diagram labeling the container and icon',
  'case.designSystem.secfabStatesWeb.title': 'States',
  'case.designSystem.capfabStatesWeb': 'Web states',
  'case.designSystem.altfabStatesWeb': 'Floating Action Button sizes S and M in Default, Hover, Active and Disabled states',
  'case.designSystem.capfabStatesMobile': 'Mobile states',
  'case.designSystem.altfabStatesMobile': 'Mobile Floating Action Button sizes S and M in Default, Tap and Disabled states',
  'case.designSystem.secfabRules.title': 'Behavior Rules',
  'case.designSystem.secfabRules.body': [
    'I defined consistent rules for FAB positioning, visibility, and interaction with other interface elements.'
  ],
  'case.designSystem.secfabPosition.details': {
    title: 'Positioning',
    body: 'The button maintains its spacing from container edges without obstructing fixed controls.'
  },
  'case.designSystem.altfabPosition': 'Incorrect placement overlaps the input field, while correct placement leaves space above it',
  'case.designSystem.secfabKeyboard.details': {
    title: 'Keyboard interaction',
    body: 'When the mobile keyboard opens, the FAB moves with the fixed input area, maintaining a 16 px gap.'
  },
  'case.designSystem.altfabKeyboard': 'Two chat views show the floating button above the message composer with the keyboard closed and open',
  'case.designSystem.secfabVisibility.title': 'Visibility',
  'case.designSystem.secfabVisibility.body': [
    'Only one FAB is used per screen. The button is generally hidden when the action is unavailable. The Disabled state is used when the button needs to remain visible.'
  ],
  'case.designSystem.secfabMotion.title': 'Motion',
  'case.designSystem.secfabMotion.body': [
    'In chat, the FAB appears when users scroll away from the newest message and fades out when they return to the end. Its size and position stay fixed.'
  ],
  'case.designSystem.secfabMotion.details': {
    groups: [
      { title: 'Show', rows: [['Opacity', '0% → 100%'], ['Duration', '150 ms'], ['Easing', 'ease-out']] },
      { title: 'Hide', rows: [['Opacity', '100% → 0%'], ['Duration', '150 ms'], ['Easing', 'ease-out']] }
    ]
  },
  'case.designSystem.fabMotionVideo': 'Floating Action Button fading in and out in a mobile chat',
  'case.designSystem.altfabMotion': 'Floating Action Button visible above the message field in a mobile chat',
  'case.designSystem.secfabChatWeb.title': 'Product Use Cases',
  'case.designSystem.secfabChatWeb.body': [
    'In Perlem’s web chat, the FAB takes users back to the latest message after they scroll up.'
  ],
  'case.designSystem.altfabChatWeb': 'Perlem web chat with a down-arrow button above the message composer',
  'case.designSystem.sec05.label': '05',
  'case.designSystem.sec05.title': 'Bottom Sheet',
  'case.designSystem.sec05.body': [
    'I designed Bottom Sheet for Perlem’s mobile app so users could open a form or take an action while staying on the current screen.',
    'The sheet needed to handle short forms and long content, account for system safe areas, and work with the on-screen keyboard.'
  ],
  'case.designSystem.cap05': 'Bottom Sheet anatomy',
  'case.designSystem.alt05': 'Overlay, header with a close button, content area and bottom dock with three actions',
  'case.designSystem.capbottomSheetVariants': 'Short for donation confirmation, Long for a trip itinerary',
  'case.designSystem.altbottomSheetVariants': 'Short shows a monthly donation with Cancel and Confirm. Long shows the Karelia trip itinerary with a Sign up button',
  'case.designSystem.secbottomSheetRules.title': 'Behavior Rules',
  'case.designSystem.secbottomSheetRules.body': [
    'Short adapts to its content and is suitable for quick actions and compact forms. Long is a fixed-height sheet with scrollable content, designed for larger amounts of content.',
    'When the keyboard opens, the sheet’s content shifts up as needed to maintain a minimum 24 px gap between the active field and the keyboard. The action button is hidden behind the keyboard and becomes available again when the keyboard closes.'
  ],
  'case.designSystem.capbottomSheetRules': 'Form with the keyboard closed and open',
  'case.designSystem.altbottomSheetRules': 'The Add button is visible with the keyboard closed. With the keyboard open, the focused patronymic field stays above it',
  'case.designSystem.secbottomSheetChatFilters.title': 'Product Use Cases',
  'case.designSystem.secbottomSheetChatFilters.details': {
    title: 'Chat filters',
    body: 'From the class chat, users can open the filter panel, choose a month and attendance statuses, and apply their selection.'
  },
  'case.designSystem.altbottomSheetChatFilters': 'Class chat with the Filters panel open. November and unexcused absences are selected',
  'case.designSystem.secbottomSheetChatMembers.details': {
    title: 'Chat members',
    body: 'Users can open the member list from the conversation to see who is in the chat and what roles they have.'
  },
  'case.designSystem.altbottomSheetChatMembers': 'An English class chat with a panel listing members, their roles and the chat owner',
  'case.designSystem.sec06.label': '06',
  'case.designSystem.sec06.title': 'Other Components',
  'case.designSystem.sectagComparison.title': 'Tag',
  'case.designSystem.sectagComparison.body': [
    'Refined the component for web and mobile, standardizing its structure, sizes, color variants, and usage rules.'
  ],
  'case.designSystem.sectagComparison.note': 'In development',
  'case.designSystem.captagBeforeWeb': 'Before',
  'case.designSystem.alttagBeforeWeb': 'Original Web Tag variants in sizes S, M and L on two surfaces',
  'case.designSystem.alttagBeforeMobile': 'Original Mobile Tag in sizes S and M, showing the base and pressed states of the close icon',
  'case.designSystem.captagAfterWeb': 'After',
  'case.designSystem.alttagAfterWeb': 'Updated Web Tag in sizes S, M and L, with three new colors shown in size M',
  'case.designSystem.alttagAfterMobile': 'Updated Mobile Tag in sizes S and M across five colors: Default, White, Green, Pink and Yellow',
  'case.designSystem.capcontainer': ['Container', 'I designed a reusable container with a slot for custom content.'],
  'case.designSystem.altcontainer': 'Container anatomy showing the main container and its content slot',
  'case.designSystem.captextarea': ['Textarea', 'I designed a multiline field with a label and space for validation feedback.'],
  'case.designSystem.alttextarea': 'Multiline text field with a description label and an error message',
  'case.designSystem.capbutton': ['Button', 'I defined how Primary, Secondary, and Clear buttons distinguish actions by importance.'],
  'case.designSystem.altbutton': 'Three mobile button variants: Primary, Secondary and Clear',
  'case.designSystem.capstepper': ['Stepper', 'I defined how to show the current step on plain and tinted surfaces.'],
  'case.designSystem.altstepper': 'Incorrect and correct examples of the first of three steps on different surfaces',
  'case.designSystem.secavatarComparison.title': 'Avatar',
  'case.designSystem.secavatarComparison.body': [
    'I documented the anatomy of Avatar for web and mobile, including the indicator on web and the badge on mobile.'
  ],
  'case.designSystem.capavatarWeb': 'Web',
  'case.designSystem.altavatarWeb': 'Web Avatar with callouts for the background, initials and indicator',
  'case.designSystem.capavatarMobile': 'Mobile',
  'case.designSystem.altavatarMobile': 'Mobile Avatar with callouts for the background, border, initials and badge',
  'case.designSystem.sec07.label': '07',
  'case.designSystem.sec07.title': 'AI-assisted Design System Workflow',
  'case.designSystem.sec07.body': [
    'To automate parts of the design process, I developed an approach for integrating an AI agent into Perlem’s existing design system in Figma.',
    'I built its workflow around the team’s design guidelines documented in Confluence, design system rules, and established product design patterns.'
  ],
  'case.designSystem.dg07': {
    title: 'Agent Architecture',
    independentColumns: true,
    steps: [
      { title: 'Persistent instructions', text: 'Define how the agent follows design guidelines, uses components, and applies established interface patterns.' },
      { title: 'Local memory', text: 'Keeps product context and approved decisions available for future tasks.' },
      { title: 'Design system safeguards', text: 'The agent can work on layouts. Changes to the design system require approval.' }
    ],
    stops: [
      [{ note: 'Product Designer', sub: 'Defines the task and sets the requirements.' }],
      [{
        note: 'AI Agent',
        panel: true,
        details: [
          ['Product Design', 'Works on product layouts.'],
          ['Design System', 'Works on the design system with approval.']
        ]
      }],
      [{ note: 'Figma', panel: true, sub: 'Uses current components from the appropriate library.', tags: ['Web', 'Mobile'] }],
      [{ note: 'Review & Approval', sub: ['The agent checks the result.', 'The designer approves the changes.'] }]
    ]
  },
  'case.designSystem.secworkflowApplication.title': 'Practical Application',
  'case.designSystem.returnToReading': 'Back to section',
  'case.designSystem.secworkflowApplication.flow': [
    { p: [
      'I applied this approach when designing the ',
      { label: 'Progress Bar', href: '#progress-bar' },
      ' and ',
      { label: 'Floating Action Button', href: '#floating-action-button' },
      ' and refining the ',
      { label: 'Tag', href: '#tag' },
      ' component. The agent assists with routine tasks in Figma, working with components and validating the results. I retain ownership of design decisions and quality control.'
    ] }
  ],
  'case.designSystem.secresults.title': 'Results',
  'case.designSystem.secresults.stats': [
    { value: '10', label: 'Components' },
    { value: '8', label: 'Designed from scratch' },
    { value: '2', label: 'Refined' },
    { value: '7', label: 'In production' },
    { value: '3', label: 'In development' }
  ]
});

Object.assign(CONTENT.ru, {
  'case.designSystem.media.actualSize': 'Показать изображение в исходном размере',
  'case.designSystem.media.imageArea': 'Изображение с прокруткой',
  'case.designSystem.media.play': 'Воспроизвести демонстрацию',
  'case.designSystem.media.pause': 'Приостановить демонстрацию',
  'case.designSystem.title': CASE.ru.title,
  'case.designSystem.contents': 'В этом кейсе',
  'case.designSystem.alt01': 'Обложка кейса о дизайн-системе Perlem с примерами Progress Bar, Pagination и Tag',
  'case.designSystem.facts': [
    { label: 'Платформа', value: 'Web & Mobile', kind: 'platform' },
    { label: 'Период', value: '2025–2026', kind: 'year' }
  ],
  'case.designSystem.sec01.label': '01',
  'case.designSystem.sec01.title': 'Контекст и задачи',
  'case.designSystem.sec01.body': [
    'Perlem — образовательная платформа для учеников, педагогов, родителей и сотрудников. Для веб-платформы и мобильного приложения используются отдельные UI-киты.',
    'По мере роста платформы команде требовались новые компоненты и обновления существующих. В мои задачи входило:'
  ],
  'case.designSystem.sec01.list': [
    'Проектирование компонентов с учётом продуктовых сценариев.',
    'Определение их структуры, состояний и правил использования.',
    'Подготовка документации для дизайнеров и разработчиков.',
    'Согласование решений с командой и передача в разработку.'
  ],
  'case.designSystem.sec02.label': '02',
  'case.designSystem.sec02.title': 'Progress Bar',
  'case.designSystem.sec02.body': [
    'Я спроектировала Progress Bar с нуля для веба и мобильного приложения. Сейчас компонент используется в разных сценариях: для отображения результатов голосований, мониторинга потребления ресурсов ИИ и визуализации показателей на дашбордах.',
    'Задача заключалась в создании универсального компонента с едиными правилами отображения и поведения в разных продуктовых интерфейсах.'
  ],
  'case.designSystem.cap02': 'Устройство индикатора прогресса',
  'case.designSystem.alt02': 'Схема индикатора с четырьмя выносками: дорожка, заполнение, подпись и значение',
  'case.designSystem.secvariantsWeb.title': 'Варианты',
  'case.designSystem.secvariantsWeb.body': [
    'У Tinted серая дорожка на белой поверхности, у Plain — белая на серой. В веб-библиотеке есть размеры M и S. Мобильная документация показывает оба варианта поверхности.'
  ],
  'case.designSystem.capvariantsWeb': 'Варианты для веба',
  'case.designSystem.altvariantsWeb': 'Документация Progress Bar для веба: Tinted и Plain в размерах M и S на разных поверхностях',
  'case.designSystem.capvariantsMobile': 'Варианты для мобильного приложения',
  'case.designSystem.altvariantsMobile': 'Документация мобильного Progress Bar: Tinted и Plain на разных поверхностях',
  'case.designSystem.secfillRange.title': 'Правила поведения',
  'case.designSystem.secfillRange.details': [
    'При 0% шкала остаётся пустой.',
    'При ненулевом значении минимальная ширина заполнения — 2 px.',
    'Полное заполнение отображается только при 100%. Например, 99,6% не округляется до 100%.'
  ],
  'case.designSystem.capfillRange': 'Правила отображения минимальных и максимальных значений',
  'case.designSystem.altfillRange': 'Индикаторы прогресса от пустой дорожки до полного заполнения',
  'case.designSystem.capvalueRule': 'Ширина Value ограничена 40% ширины компонента.',
  'case.designSystem.altvalueRule': 'Обрезанный текст в примере неправильного значения и 30% в примере правильного',
  'case.designSystem.secmotion.title': 'Анимация',
  'case.designSystem.secmotion.body': [
    'Для плавного обновления данных я определила параметры анимации заполнения и изменения значения.'
  ],
  'case.designSystem.secmotion.details': ['Fill — 250 ms, ease-out.', 'Value — 250 ms, ease-in-out.'],
  'case.designSystem.motionMobile': 'Анимация мобильной версии Progress Bar',
  'case.designSystem.altmotion': 'Мобильная версия Progress Bar со значением 32%',
  'case.designSystem.secusagePoll.title': 'Применение в продукте',
  'case.designSystem.secusagePoll.body': ['Progress Bar используется в разных функциональных разделах платформы.'],
  'case.designSystem.secusagePoll.details': {
    title: 'Голосования в чатах',
    body: 'Компонент визуализирует распределение голосов между вариантами ответа, позволяя быстро оценить результаты опроса.'
  },
  'case.designSystem.altusagePoll': 'Сообщение в чате с тремя вариантами ответа, набравшими 50%, 30% и 20% голосов',
  'case.designSystem.secusageAdmin.details': {
    title: 'Мониторинг ресурсов ИИ',
    body: 'В AI Management Platform компонент используется для отображения потребления ресурсов ИИ по ролям пользователей.'
  },
  'case.designSystem.altusageAdmin': 'Виджет расхода по ролям: на вкладке «Сотрудники» показаны отдельные шкалы для токенов и запросов',
  'case.designSystem.secusageDashboard.details': {
    title: 'Дашборд руководителя',
    body: 'Компонент помогает оценить долю учеников, участвовавших в поездках, относительно общего количества.'
  },
  'case.designSystem.altusageDashboard': 'Карточка поездок: 480 детей с начала года, шкала заполнена наполовину',
  'case.designSystem.sec03.label': '03',
  'case.designSystem.sec03.title': 'Pagination',
  'case.designSystem.sec03.body': [
    'Я спроектировала компонент Pagination с нуля для веб-платформы. Необходимость в нём возникла из-за навигации по большим таблицам и спискам.'
  ],
  'case.designSystem.cap03': 'Структура компонента',
  'case.designSystem.alt03': 'Схема пагинации с выносками к кнопкам «Назад» и «Вперёд», многоточию и номеру страницы',
  'case.designSystem.cappaginationStates': 'Пагинация в списке из 120 страниц',
  'case.designSystem.altpaginationStates': 'Пять позиций в списке из 120 страниц с активной страницей, многоточиями и недоступными стрелками на краях',
  'case.designSystem.secpaginationRules.title': 'Правила поведения',
  'case.designSystem.secpaginationRules.details': {
    body: [
      'Если страниц семь или меньше, отображаются все номера. При большем количестве страниц видимый диапазон меняется динамически.',
      'Многоточие заменяет две или более скрытые страницы. Если пропущена только одна страница, отображается её номер.'
    ]
  },
  'case.designSystem.altpaginationRules': 'Для семи страниц видны номера с 1 по 7. Для восьми видны номера с 1 по 5, многоточие и номер 8',
  'case.designSystem.secpaginationUseCase.title': 'Применение в продукте',
  'case.designSystem.secpaginationUseCase.body': [
    'В админке Perlem компонент Pagination используется для навигации по спискам чатов и каналов с большим количеством записей.'
  ],
  'case.designSystem.altpaginationUseCase': 'Таблица чатов с фильтрами, пятью строками и пагинацией на первой странице из 840',
  'case.designSystem.sec04.label': '04',
  'case.designSystem.sec04.title': 'Floating Action Button',
  'case.designSystem.sec04.body': [
    'Я спроектировала компонент Floating Action Button с нуля для веб-платформы и мобильного приложения Perlem. Задача заключалась в создании универсальной плавающей кнопки с едиными правилами позиционирования и поведения, учитывающими особенности каждой платформы.',
    'Один из сценариев применения — быстрый переход к последнему сообщению в чатах.'
  ],
  'case.designSystem.cap04': 'Структура Floating Action Button',
  'case.designSystem.alt04': 'Схема Floating Action Button с выносками к контейнеру и иконке',
  'case.designSystem.secfabStatesWeb.title': 'Состояния',
  'case.designSystem.capfabStatesWeb': 'Состояния для веба',
  'case.designSystem.altfabStatesWeb': 'Веб-версия Floating Action Button в размерах S и M и состояниях Default, Hover, Active и Disabled',
  'case.designSystem.capfabStatesMobile': 'Состояния для мобильного приложения',
  'case.designSystem.altfabStatesMobile': 'Мобильная версия Floating Action Button в размерах S и M и состояниях Default, Tap и Disabled',
  'case.designSystem.secfabRules.title': 'Правила поведения',
  'case.designSystem.secfabRules.body': [
    'Для FAB я определила единые правила позиционирования, видимости и взаимодействия с другими элементами интерфейса.'
  ],
  'case.designSystem.secfabPosition.details': {
    title: 'Позиционирование',
    body: 'Кнопка сохраняет отступы от границ контейнера и не перекрывает закреплённые элементы управления.'
  },
  'case.designSystem.altfabPosition': 'В неправильном примере кнопка перекрывает поле ввода, в правильном — расположена над ним с отступом',
  'case.designSystem.secfabKeyboard.details': {
    title: 'Взаимодействие с клавиатурой',
    body: 'При открытии мобильной клавиатуры FAB перемещается вместе с закреплённой областью ввода, сохраняя отступ 16 px.'
  },
  'case.designSystem.altfabKeyboard': 'Два экрана чата показывают плавающую кнопку над полем ввода при закрытой и открытой клавиатуре',
  'case.designSystem.secfabVisibility.title': 'Видимость',
  'case.designSystem.secfabVisibility.body': [
    'На экране используется одна FAB. Если действие недоступно, кнопка обычно скрывается. Состояние Disabled применяется, когда необходимо сохранить её на экране.'
  ],
  'case.designSystem.secfabMotion.title': 'Анимация',
  'case.designSystem.secfabMotion.body': [
    'В чате FAB появляется при прокрутке вверх от последнего сообщения и скрывается при возвращении к концу переписки. Размер и положение кнопки сохраняются.'
  ],
  'case.designSystem.secfabMotion.details': {
    groups: [
      { title: 'Появление', rows: [['Непрозрачность', '0% → 100%'], ['Длительность', '150 мс'], ['Плавность', 'ease-out']] },
      { title: 'Скрытие', rows: [['Непрозрачность', '100% → 0%'], ['Длительность', '150 мс'], ['Плавность', 'ease-out']] }
    ]
  },
  'case.designSystem.fabMotionVideo': 'Появление и скрытие плавающей кнопки в мобильном чате',
  'case.designSystem.altfabMotion': 'Плавающая кнопка над полем ввода в мобильном чате',
  'case.designSystem.secfabChatWeb.title': 'Применение в продукте',
  'case.designSystem.secfabChatWeb.body': [
    'В веб-чате Perlem FAB возвращает пользователя к последнему сообщению после прокрутки вверх.'
  ],
  'case.designSystem.altfabChatWeb': 'Веб-чат Perlem с кнопкой со стрелкой вниз над полем ввода',
  'case.designSystem.sec05.label': '05',
  'case.designSystem.sec05.title': 'Bottom Sheet',
  'case.designSystem.sec05.body': [
    'Я спроектировала Bottom Sheet для мобильного приложения Perlem, чтобы пользователь мог открыть форму или выполнить действие, оставаясь на текущем экране.',
    'Панель должна была вмещать и короткие формы, и длинное содержимое, учитывать безопасные зоны и экранную клавиатуру.'
  ],
  'case.designSystem.cap05': 'Структура Bottom Sheet',
  'case.designSystem.alt05': 'Оверлей, шапка с кнопкой закрытия, область контента и нижняя зона с тремя действиями',
  'case.designSystem.capbottomSheetVariants': 'Short для подтверждения пожертвования, Long для программы поездки',
  'case.designSystem.altbottomSheetVariants': 'В Short показано ежемесячное пожертвование с кнопками «Отменить» и «Оформить». В Long показана программа поездки в Карелию с кнопкой «Записаться»',
  'case.designSystem.secbottomSheetRules.title': 'Правила поведения',
  'case.designSystem.secbottomSheetRules.body': [
    'Short адаптируется под содержимое и подходит для быстрых действий и компактных форм. Для объёмного содержимого используется Long — панель фиксированной высоты с прокручиваемым содержимым.',
    'При открытии клавиатуры содержимое панели при необходимости сдвигается вверх, сохраняя минимальный отступ 24 px между активным полем и клавиатурой. Кнопка действия скрывается за клавиатурой и снова становится доступной после её закрытия.'
  ],
  'case.designSystem.capbottomSheetRules': 'Форма с закрытой и открытой клавиатурой',
  'case.designSystem.altbottomSheetRules': 'При закрытой клавиатуре видна кнопка «Добавить». При открытой активное поле «Отчество» остаётся над клавиатурой',
  'case.designSystem.secbottomSheetChatFilters.title': 'Применение в продукте',
  'case.designSystem.secbottomSheetChatFilters.details': {
    title: 'Фильтры чатов',
    body: 'Из чата можно открыть панель фильтров, выбрать месяц и статусы посещения занятий, затем применить выбранные параметры.'
  },
  'case.designSystem.altbottomSheetChatFilters': 'Чат группы с открытой панелью «Фильтры». Выбраны ноябрь и отсутствие без уважительной причины',
  'case.designSystem.secbottomSheetChatMembers.details': {
    title: 'Участники чата',
    body: 'Из переписки можно открыть список участников и посмотреть, кто входит в чат и какие у них роли.'
  },
  'case.designSystem.altbottomSheetChatMembers': 'Поверх чата по английскому языку открыт список участников с ролями и отметкой владельца',
  'case.designSystem.sec06.label': '06',
  'case.designSystem.sec06.title': 'Другие компоненты',
  'case.designSystem.sectagComparison.title': 'Tag',
  'case.designSystem.sectagComparison.body': [
    'Переработала компонент для веба и мобильного приложения, унифицировала его структуру, размеры, цветовые варианты и правила использования.'
  ],
  'case.designSystem.sectagComparison.note': 'В разработке',
  'case.designSystem.captagBeforeWeb': 'До',
  'case.designSystem.alttagBeforeWeb': 'Исходные варианты Tag для веба в размерах S, M и L на двух поверхностях',
  'case.designSystem.alttagBeforeMobile': 'Исходный Tag для мобильного приложения в размерах S и M: обычное состояние кнопки закрытия и состояние при нажатии',
  'case.designSystem.captagAfterWeb': 'После',
  'case.designSystem.alttagAfterWeb': 'Обновлённый Tag для веба в размерах S, M и L и три новых цвета на примере размера M',
  'case.designSystem.alttagAfterMobile': 'Обновлённый Tag для мобильного приложения в размерах S и M и пяти цветовых вариантах: Default, White, Green, Pink и Yellow',
  'case.designSystem.capcontainer': ['Container', 'Спроектировала контейнер со слотом для произвольного содержимого.'],
  'case.designSystem.altcontainer': 'Схема Container с выносками к основному контейнеру и слоту для содержимого',
  'case.designSystem.captextarea': ['Textarea', 'Спроектировала многострочное поле с подписью и местом для сообщения об ошибке.'],
  'case.designSystem.alttextarea': 'Многострочное поле с подписью «Описание» и сообщением об ошибке',
  'case.designSystem.capbutton': ['Button', 'Определила, как различать основные, вторичные и менее заметные действия с помощью вариантов Primary, Secondary и Clear.'],
  'case.designSystem.altbutton': 'Три варианта мобильной кнопки: Primary, Secondary и Clear',
  'case.designSystem.capstepper': ['Stepper', 'Определила, как показывать текущий шаг на поверхностях Plain и Tinted.'],
  'case.designSystem.altstepper': 'Неправильный и правильный примеры отображения первого из трёх шагов',
  'case.designSystem.secavatarComparison.title': 'Avatar',
  'case.designSystem.secavatarComparison.body': [
    'Описала структуру Avatar для обеих платформ: с индикатором для веба и бейджем для мобильного приложения.'
  ],
  'case.designSystem.capavatarWeb': 'Веб',
  'case.designSystem.altavatarWeb': 'Веб-версия Avatar с выносками к фону, инициалам и индикатору',
  'case.designSystem.capavatarMobile': 'Мобильное приложение',
  'case.designSystem.altavatarMobile': 'Мобильная версия Avatar с выносками к фону, обводке, инициалам и бейджу',
  'case.designSystem.sec07.label': '07',
  'case.designSystem.sec07.title': 'Работа с дизайн-системой через ИИ‑агента',
  'case.designSystem.sec07.body': [
    'Чтобы автоматизировать часть процесса проектирования, я разработала подход к работе ИИ-агента с существующей дизайн-системой Perlem в Figma.',
    'В основу его работы я заложила правила проектирования, задокументированные командой в Confluence, принципы работы с дизайн-системой и используемые в продукте интерфейсные паттерны.'
  ],
  'case.designSystem.dg07': {
    title: 'Архитектура агента',
    independentColumns: true,
    steps: [
      { title: 'Постоянные инструкции', text: 'Определяют, как агент применяет правила проектирования, использует компоненты и воспроизводит существующие интерфейсные паттерны.' },
      { title: 'Локальная память', text: 'Хранит контекст продукта и согласованные решения, чтобы учитывать их в следующих задачах.' },
      { title: 'Защита дизайн-системы', text: 'Позволяет агенту работать с макетами, не изменяя саму дизайн-систему без разрешения.' }
    ],
    stops: [
      [{ note: 'Продуктовый дизайнер', sub: 'Ставит задачу и определяет требования.' }],
      [{
        note: 'ИИ-агент',
        panel: true,
        details: [
          ['Product Design', 'Работает с продуктовыми макетами.'],
          ['Design System', 'Работает с дизайн-системой по разрешению.']
        ]
      }],
      [{ note: 'Figma', panel: true, sub: 'Использует актуальные компоненты нужной библиотеки.', tags: ['Web', 'Mobile'] }],
      [{ note: 'Проверка и согласование', sub: ['Агент проверяет результат.', 'Дизайнер утверждает изменения.'] }]
    ]
  },
  'case.designSystem.secworkflowApplication.title': 'Практическое применение',
  'case.designSystem.returnToReading': 'Вернуться',
  'case.designSystem.secworkflowApplication.flow': [
    { p: [
      'Этот подход я применила при проектировании ',
      { label: 'Progress Bar', href: '#progress-bar' },
      ' и ',
      { label: 'Floating Action Button', href: '#floating-action-button' },
      ', а также при переработке ',
      { label: 'Tag', href: '#tag' },
      '. Агент помогает мне выполнять часть рутинных операций в Figma, работать с компонентами и проверять результат. Проектные решения и контроль качества остаются за мной.'
    ] }
  ],
  'case.designSystem.secresults.title': 'Результаты',
  'case.designSystem.secresults.stats': [
    { value: '10', label: 'Компонентов' },
    { value: '8', label: 'Созданы с нуля' },
    { value: '2', label: 'Переработаны' },
    { value: '7', label: 'В проде' },
    { value: '3', label: 'В разработке' }
  ]
});
