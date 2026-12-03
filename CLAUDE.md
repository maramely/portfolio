Commit messages: no Co-Authored-By or session-link trailers.

## Content terminology (RU and EN)

- People who build the product are developers, not engineers.
  RU: разработчик, фронтенд-разработчик, бэкенд-разработчик, команда разработки, взаимодействие с разработчиками. Never «инженеры» for developers.
  EN: developer, frontend developer, backend developer, development team, collaboration with developers. Never "engineer(s)", "engineering team" or "engineering collaboration" for developers or work with them.
  Rephrase naturally for the sentence; no mechanical swaps. Don't split developers into frontend / backend where the team make-up isn't confirmed, and don't change official job titles.
- Perlem's AI assistant: RU «Перлемида», EN "Perlemis" (never "Perlemida" in English content).
- Industries: write **FinTech** and **EdTech** (not Fintech / Edtech, FINTECH, fintech) in every user-facing text, RU and EN: headings, About, Experience, tags, case facts, meta and og descriptions, alt texts. Compounds keep it: «EdTech-платформа». Technical identifiers, data keys, URLs and file names stay as they are.

## VTB and Multibank: product hierarchy

Applies to cases, cards, meta, About / experience, captions, resume, cover letters and any description of Marina's VTB work, RU and EN.
- Company: ВТБ / VTB (the employer).
- Product: ВТБ Бизнес / VTB Business — VTB's mobile banking app for sole proprietors, small and medium-sized businesses (SMEs).
- Service: Мультибанк / Multibank — a service inside that app, not a company, employer or standalone app.
- Reference wording (meaning, not a phrase to repeat everywhere): RU «Мультибанк — сервис внутри банковского приложения ВТБ для малого и среднего бизнеса»; EN "Multibank is a service within VTB's banking app for small and medium-sized businesses (SMEs)".
- In Russian text write «Мультибанк», not "Multibank". Don't add unconfirmed product facts.

## Editorial standard (case studies, project descriptions, localization)

Readers: recruiters, hiring managers, design leads, heads of design, product managers, senior product designers. A first-time reader must follow the product; a design lead must find enough detail to judge the thinking.

- Simplify the language, not the content. Keep technical and product details that show complexity, constraints, independent work, reasoning and collaboration with developers. It's a design story, not documentation, requirements or a user manual.
- Short and medium sentences, small paragraphs, clear headings. Lists only where they help.
- Avoid: officialese, filler, wordiness, heavy constructions, stacked introductory phrases, the same idea twice, chains of "и"/"and", overly casual wording, pathos and self-praise, AI-sounding template phrases, unsupported evaluative adjectives, needlessly fancy synonyms, too many dashes, colons and brackets, "not just X but Y" constructions.
- The story must answer: what the product is, who it's for, what problem the team solved, my task, the constraints, how I studied the problem, which options I considered, why the final decisions were made, how I worked with developers, what was shipped. Show cause and effect, not only what was designed. Don't repeat context across sections.
- Two reading modes: a quick scan (headings, intro, highlighted decisions, images, results tell the story) and a close read. Text explains context and reasoning; images show the result, so don't retell what an image already shows.
- First person for Marina's own work (I studied, I designed, I proposed, I worked out), "we" only for genuinely joint decisions. Don't start every sentence with "I". Never overstate her contribution or credit her with others' work; seniority shows through the task, independence and decisions, not adjectives.
- English is written for an international audience, not translated word for word: modern, plain professional English, no casual idioms or corporate clichés (e.g. "Understanding the system", "I owned the end-to-end design process"). RU and EN carry the same facts and meaning; wording and syntax may differ.
- Results: only what was actually shipped or confirmed. No invented metrics, research, user feedback or measured improvements; expected effects are not results. No need to point out the absence of metrics when the real outcome can be described.
- Accuracy: never bend product or technical logic to simplify wording; check doubtful rules against source materials; don't add unconfirmed facts; ask when information is missing.
- When editing, don't rewrite from scratch what already meets this standard, and don't cut text mechanically to hit a word count.

## Portfolio Tone of Voice

Complements the Editorial standard above (readers, sentence length, what to avoid, results, accuracy, first person, natural English are set there). Applies to every new portfolio text: case studies, project descriptions, cards, infographics, captions, headings, meta. Existing texts are not rewritten for it unless Marina asks.

Reference: the agreed final text of AI Management Platform («Система управления ИИ») and its two diagrams. Match their voice, not their wording.

- Voice: plain, natural and professional, like a senior designer explaining her work to a colleague from another team. Calm and specific; no marketing tone, no selling.
- Explain complex logic in plain words without losing precision: one idea per sentence; name things by what they do for the user («лимит на одного пользователя», not internal field names); a short concrete example where a rule is abstract («пользователь важнее роли, роль важнее школы»). Keep every condition that changes the meaning («к одной и той же цели»).
- Depth through decisions, not vocabulary: show the problem, the options, the reason for the choice and the trade-off. Complexity belongs in the reasoning, never in the sentence structure.
- Headings work on a quick scan: they say what happens or what the block is about, in a few words, without jargon or wordplay. Steps and blocks read as actions or questions («Определение лимитов», «Проверка приоритетной модели», «Автоматическое переключение»; «Для кого», «Сколько»; "When limits overlap").
- Short texts (card summaries, infographic labels, captions, alt texts): the shortest wording that keeps the meaning; the main word first; secondary detail in a sub-line, not in the same phrase.
- Terminology: keep the product's own names where the reader will see them on the screens (Связи / Connections, Лимиты / Limits) and the industry terms a design lead expects (prompt, token, fallback model); everything else in everyday words. One term per thing across RU, EN, text and images (glossary in ~/Documents/AI Management Platform/glossary-ru-en.md for that case).
- RU and EN are written, not translated: each reads as if written in that language first; the same facts, not the same sentence structure.

## Figma: read-only, always

Every Figma file used for this portfolio (work files, the Perlem design system, any other) is strictly read-only.
- Allowed: reading content, pages, layers, components, properties, variants and specs; screenshots and exports of existing frames that don't change the file.
- Forbidden: any write — creating, editing, deleting, moving or duplicating objects; temporary frames, sections, pages or components; component, instance, Auto Layout, variable, style or token changes; renaming layers; export settings; comments or annotations; prototypes or animation; publishing the library. No temporary changes "to be restored later" either.
- Don't run plugin scripts (use_figma) against these files, even read-only ones; use read tools (metadata, screenshots, design context, asset export).
- If a result needs a change in Figma, stop and ask Marina; she prepares the material herself.

## Project order (catalogue)

Agreed order of the product case catalogue (projects.html), RU and EN:
1. Student Assignment Statuses / Редизайн статусов заданий (`perlem-student-statuses`).
2. AI Management Platform / Система управления ИИ (`ai-management-platform`).
3. All other cases in their existing relative order.
Set through `orderInYear` in data/projects.js (1 and 2 for these two 2026 projects); "Next project" follows the same order in a loop. The home page shows featured projects only (max 4, same order): Student Assignment Statuses, AI Management Platform, Multibank: main screen redesign, Multibank: MVP. AI-assisted assignment review is `featured: false` (home only); it stays in the catalogue and "View all" in its place.

## Project cards

**Text**
- The short description of every project card (product cases: `summary` in data/projects.js; AI-Powered Projects: `ai.*.summary` in data/content.js) has no final full stop, RU and EN, however many sentences it has; punctuation inside it stays. js/projects.js drops a trailing stop when it draws the card, because the same `summary` is the case page's meta and og description, which keep theirs.
- Line breaks: no hanging short words; tie word pairs that must not split with a no-break space in the data (e.g. "configuring limits", «школьного ИИ‑ассистента»). No global `text-wrap: balance` on summaries.

**Tags** (`tags` in data/projects.js, the same in RU and EN, not translated)
- Order: industry (FinTech, EdTech, Travel) → business model (B2B, B2C) → interface type when it matters (Admin) → platform (Web, Mobile).
- B2B / B2C describe the product's business model, not how Marina worked with the client. If the business model isn't confirmed, leave the tag out.

**Layout** (css/style.css, `.projects-grid` / `.project-card`; applies to every new project)
- Two columns above 720px, one column up to 720px. Covers share one ratio (507:381) and height in a row.
- Summary `max-width: 58ch`; same type as the rest of the card, never smaller to save lines.
- The card body stretches to the row height and the tags sit at its bottom (`flex-grow: 1` on the body, `margin-top: auto` on the tags), so tags of cards side by side line up; the gap above the tags is at least 16px (the body's `--space-4`). In one column a card has no extra height, so no empty space appears.
- A card alone in the last row (odd count) is sideways: 7:5 (picture : text) from 900px, 1:1 at 721–899px, vertical up to 720px; its text sits behind a vertical hairline.
- Check new cards in the catalogue and on the home page, RU/EN, light/dark, at 1440, 900, 899, 834, 721, 720 and 390.

## Case Study Visual Guidelines

Applies to custom blocks in cases: infographics, process and business-logic diagrams, comparisons, result and metric blocks, timelines, non-standard cards. Not to product screenshots.

Reference: the two HTML diagrams of AI Management Platform, «Как запрос выбирает модель» (`diagram: 'path'`) and «Из чего состоит лимит» (`diagram: 'groups'`). Follow their tone and quality, not their layout: choose the structure from the content.

**Principles**
- Minimal editorial design: content over decoration. Every line, panel, icon and colour has to explain something; if it doesn't, remove it.
- Readers don't know the product (design leads, hiring managers, recruiters): a block must make sense at a glance, without reading the case first. Plain wording, no internal jargon. The main idea is the most prominent thing; secondary notes are smaller and muted.

**Typography** (site fonts only)
- Display (`--font-display`, bold, `--ls-display`): block title 1.5rem; step or group title 1.25–1.5rem; names inside items 1.125rem.
- Body (`--font-body`): main text 1rem; explanations 0.9375rem muted; sub-lines and captions `--fs-small` muted; small notes 0.8125rem muted. Never shrink text to make something fit; reflow instead.
- `text-wrap: balance` on titles, `pretty` on paragraphs.

**Colour** (tokens from css/tokens.css only, light and dark)
- Text `--color-text`, secondary `--color-text-muted`.
- Accent `--color-accent` / `--color-accent-fill` for the path, the main emphasis and priority; on small text it fails contrast, so small labels stay in the text colour (accent only for large text, fills, lines and icons).
- Semantic: `--color-positive-text` / `-tint` for success or the active outcome; `--color-partial-text` / `-tint` for warnings or exhausted states; muted text and a dashed outline for inactive or standby. Never colour alone: always a word, a dot or a shape too.
- WCAG AA: 4.5:1 for text, 3:1 for large text and graphics, in both themes.

**Shape and spacing**
- A diagram sits on the same tile as a picture (`.case-shot`, `--radius-md`), padding `clamp(--space-5, 4.5vw, --space-12)`, the column width like other media.
- Groups: neutral panels (`--color-bg` inside the white or dark tile, `--radius-sm`), gaps `--space-3`; or whitespace and a hairline with an accent start (`--case-accent-stroke`). No frames inside frames.
- Spacing from the 4px scale (`--space-*`); compact rhythm: 24px between steps, 28px under a block title.

**Icons**
- Line icons in the site's style (24 grid, stroke 1.75, `currentColor`), 20px, from `ICONS` in js/case.js; one per group at most, only where it helps tell groups apart. No icons in every row, no decorative arrows.

**Sequences, priorities, explanations**
- Numbers only for real sequences, compact: a 22px circle (20–24px) on the neutral panel colour `--color-bg`, figure in `--color-text`, no accent (`.case-dg__num`); it sits left of the step title on its first line with an 8px gap, and the step text aligns with the title, not with the number. In a one-column path on phones the number sits on the line.
- A process: steps on the left, what happens on the right, one accent line with dots that ends on the outcome; things off the path stay off the line (dashed, muted).
- A priority: a short ladder from neutral to filled (`.case-ladder`) with a one-line rule under it.
- Keep every business rule and condition; move secondary explanations into small muted notes rather than cutting them.

**Responsive and localisation**
- RU and EN text lives in data/content.js (`<textKey>.dgNN`), never baked into a picture; check light and dark, 1440 / 834 / 390.
- Grids collapse before text gets cramped: 4 columns only on very wide containers, 2×2 in the case column, 1 column on phones; a path becomes one column with the step numbers on the line.
- Line breaks: no hanging prepositions, conjunctions, particles or English articles at line ends (no-break spaces in the data where the site typograph doesn't add them), non-breaking hyphens in compounds like «ИИ‑модели», no one-word last lines in short blocks.

**Case hero (first screen)** — one pattern for every case, shared styles in css/case.css, no per-case exceptions
- Breadcrumbs, company eyebrow, title, lead and cover share the catalogue’s 1400px container (`--content-width`) and gutters (`--content-pad`). Their left edge stays the same on cases with and without a cover.
- Metadata, metrics and case content sit in the centred 880px column (`--case-col`). Keep the cover’s natural aspect ratio and existing corner radius.
- Global navigation (header, breadcrumbs, language and theme switches, footer) keeps a stable position across pages whatever the width of the page's content container; align content to it, never the other way round.
- The catalogue and Case Hero titles use the full inner width of the global container. Keep their existing type tokens, line height, accents and spacing. Let RU and EN wrap naturally when a single line does not fit. Keep meaningful word pairs together with the site typograph and use no forced line breaks or per-case limits.
- Case lead `--fs-body-lg`, muted, `max-width: 64ch`. Use a no-break space for a bad break in the text and keep natural wrapping.
- Vertical rhythm: breadcrumbs → eyebrow 40px (`--space-10`), eyebrow → title 12px, title → lead 24px, lead → cover `--space-content` (40–56px).
- Check every case at 1440, 1024, 834 and 390, RU/EN, light/dark.

**Implementation**
- Explanatory diagrams in HTML/CSS (slide `type: 'diagram'`, js/case.js `diagrams`, css/case.css "DIAGRAMS"); raster images only for product screens and visuals that only work as a picture. HTML diagrams never open in the lightbox.
- Reuse the shared types and classes first (`path`, `groups`, `.case-state`, `.case-ladder`, block types of js/case.js); add a new shared type when another case can use it, not per-case CSS.


## Motion & Visual Stability Guidelines

- Interrupt a carousel transition at its rendered position. Rebase by one cycle only when that position is in the duplicated interval. Keep the loop, normal timing and swipe behavior. Check bursts in both directions and reversals at the seam.
- Update project card text in place on language changes. Keep the current cover until its replacement has decoded. A failed or outdated request leaves the current image visible. Keep native lazy loading on initial render and prioritize visible covers on a language switch. Check cold-cache, warm-cache, rapid switching and image errors.
- Resolve theme and locale before first paint. Keep stylesheets render-blocking and let the styled shell paint while data loads. Hide only untranslated labels and individual animation elements that need an initial state. Skip a navigation cross-fade if the incoming snapshot is unready. Avoid document-wide visibility and parser-end rendering gates.
- Respect `prefers-reduced-motion` for reveals, carousel transitions and autoplay, and navigation transitions. Verify changes in RU/EN, both themes, desktop and mobile, with warm and cold caches and a throttled connection. Record Safari and Chromium coverage separately.
