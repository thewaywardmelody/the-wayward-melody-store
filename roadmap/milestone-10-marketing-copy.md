# Milestone 10 — Marketing, Copy & Landing Pages

| | |
| --- | --- |
| Status | Done — all copy approved, including the home tagline; audience-page Q&As render as foldables |
| Depends on | 06, 07, 09 |
| Blocks | 11, 14 |
| Owner decisions | Resolved: final copy, audience pages, reviews decision (promise block), claims |
| Primary files | `website/content/` (copy only), `layouts/` (only if an approved landing page needs one), `docs/editorial/prose-log.md` |
| Contract | [shared-contract.md](shared-contract.md) · [VOICE.md](../VOICE.md) |

> **Status note (2026-11-24).** All M10 copy is approved: the twelve metadata drafts, the four FAQ answers, the two audience pages, the eight home-page rows, the footer labels and the home tagline. The audience-page Q&A sections render as foldables. The home hero now carries the owner's “Play games. Learn naturally.” kicker above the h1. The promise block that replaced the parody reviews was approved with the home copy, so the reviews decision is recorded. M10 is complete.

## 1. Outcome

The store says clearly, repeatedly and in the owner's voice what it is, who it is for, why it is different and what to do next. Teachers and homeschooling parents can find the store, understand it in one visit, and trust it enough to try a free resource or buy one.

This milestone is the editorial pass. It does not rebuild the design; M06/M07/M09 provide the structure.

## 2. Positioning

### 2.1 The one-sentence position

> A store of educational games, stories, puzzles and teaching resources that makes learning feel like play — for teachers, homeschooling parents and curious kids.

This is a working sentence for internal alignment; the final public wording is the owner's.

### 2.2 The three proof points

1. **Play is the method, not the reward.** The resources are games, stories, puzzles and escape rooms first; the learning is built into how they work.
2. **A path, not a pile.** Every topic connects to the next, from first sounds to full games, with a curriculum and a Helpful Hat for people who do not know where to start.
3. **A fair, independent store.** Pay once, no subscription, no ads, no tracking, no account required; older resources become free over time.

### 2.3 The objections to answer

| Objection | Where it is answered |
| --- | --- |
| "Is this real education or just games?" | Home promise, Philosophy, curriculum, product details, FAQ |
| "I don't know what level my child is." | Levels, curriculum mapping, Helpful Hat |
| "I don't want another subscription." | Pay-once promise, FAQ, product page |
| "Is it printable / physical / digital?" | Metadata, product details, FAQ, shipping |
| "Can I use this in a classroom?" | Teacher-facing copy, licensing/usage FAQ, product details |
| "Who made this?" | About, footer, library, devlogs |
| "Is it safe / private?" | No ads/tracking promise, privacy policy, FAQ |
| "Is it AI slop?" | AI policy in FAQ, optional product labels (M08), devlogs showing process |

## 3. Keyword and intent map

Do research before writing. Use the owner's existing vocabulary and real search language; do not stuff.

| Page | Intent | Primary term | Supporting terms | CTA |
| --- | --- | --- | --- | --- |
| Home | Broad / browse | educational games | teaching resources, learning through play, homeschool | Find your first lesson |
| Teachers root | Commercial / category | teaching resources | printable worksheets, lesson material, classroom | Browse teaching resources |
| Explorers root | Inspirational | educational stories | stories for kids, learning through story | Explore stories |
| Quizmasters root | Commercial | classroom quiz games | trivia games, pub quiz, quiz questions | Browse quizzes |
| Puzzlepages root | Commercial | printable puzzles for kids | logic puzzles, educational puzzles | Browse puzzles |
| Runaways root | Commercial | classroom escape room | printable escape room, escape kit | Browse escape rooms |
| Gamiverses root | Commercial | educational board games | learning games, classroom games | Browse games |
| Curriculum | Informational | homeschool curriculum | curriculum by age, levels, subjects | Start at your level |
| Helpful Hat | Transactional / tool | what should I teach | lesson plan generator, topic picker | Ask the Helpful Hat |
| Free resources | Transactional | free teaching resources | free printables, free educational games | Try a free resource |
| Library | Informational | game-based learning | serious games, educational games research | Read the library |
| For Teachers (optional) | Audience | teaching resources for teachers | lesson plans, classroom activities | Browse resources |
| For Parents (optional) | Audience | homeschool resources | learning at home, activities for kids | Start with a free resource |

Rules:

- One page targets one primary intent. Do not make every page target "educational games".
- The term appears in the title, h1, first paragraph and one internal link — naturally.
- No keyword lists in the footer, hidden text or alt-text stuffing.
- Research competitor language, but do not copy it. The owner's voice is the differentiator.
- If a keyword does not fit the product, do not chase it.

## 4. Audience pages (optional, owner approval)

The store currently mixes all audiences on one page. Two focused landing pages can help, but only if they are real and useful, not doorway pages.

### 4.1 For Teachers

- Who it is for: classroom teachers, supply teachers, after-school clubs.
- What you get: printable lesson material, quizzes, puzzles, escape rooms, games; curriculum mapping; minimal ink/paper; no subscription.
- How to start: pick a level/subject, try a free resource, use the Helpful Hat.
- Classroom logistics: printing, group sizes, duration, setup, age ranges.
- FAQ: licensing, photocopying, multiple classes, physical vs digital.
- CTA: Browse teaching resources / Try a free resource.

### 4.2 For Parents & Homeschoolers

- Who it is for: homeschooling parents, parents who want to support learning at home, curious families.
- What you get: a path through topics, stories and games, low-prep activities, no screens required for many resources.
- How to start: level picker, Helpful Hat, free resources.
- Practical: printing at home, materials, time, age ranges, sibling play.
- FAQ: "Is this a full curriculum?", "How much time per day?", "Do I need to buy everything?"
- CTA: Start at Level 1 / Ask the Helpful Hat.

If approved:

- Add them under `/info/for-teachers/` and `/info/for-parents/` (or a new top-level section; owner decides).
- Use existing layouts and components; no new backend.
- Add to the header/footer only if they earn the space.
- Do not duplicate the home page; each page answers audience-specific questions.
- Record the decision in an ADR (new public pages).

If not approved, fold the best content into the home page, Faction intros and FAQ. Do not build empty marketing pages.

## 5. Copy pass by page

Work page by page. For each, read the existing copy first, then propose the smallest change that improves clarity. Do not rewrite for the sake of it.

### 5.1 Home

- Hero H1/subhead/CTAs (M06 slots).
- Topic section intro.
- Faction path intro.
- Promise cards.
- Free resources intro.
- Helpful Hat intro.
- Library intro.
- Final CTA.
- Remove the joke reviews or replace them with real quotes (owner decision).
- Keep the owner's existing lines where they work; log every change.

### 5.2 Faction roots

- One short intro per Faction: what it is, who it is for, what you get, where it sits in the path.
- Link to the Philosophy and Curriculum.
- Do not rewrite the existing owner copy if it already does this; add a missing sentence only.
- Ensure each Faction page uses its own colour/icon identity and does not read like a generic category.

### 5.3 Curriculum

- A short intro that explains levels, ages, subjects and the mapping to UK/USA/AU/NL.
- A "start here" note for overwhelmed parents.
- A link to the Helpful Hat.
- Do not change the curriculum data; improve the framing.

### 5.4 Free resources

- Explain the free-over-time rule (existing copy).
- Make the value clear: try before you buy, no account, no newsletter.
- Keep the "Is free really free?" and "Why do you do this?" sections; they are good trust content.
- Fix the leftover punctuation ("below.!") only with permission.

### 5.5 About / Philosophy / FAQ

- Keep the owner's essays. Fix only structural issues (headings, links, duplicate sections).
- Add a short summary at the top of long pages for scanning and GEO.
- FAQ: add the questions the marketing pages raise (level, printing, classroom use, AI, subscription) if they are missing; owner writes/approves the answers.
- Do not turn the FAQ into a sales page.

### 5.6 Product pages

- Do not change the verse.
- Add/repair the plain meta description (M09) and the practical details (contents, materials, age, duration, setup).
- Ensure the "who it is for" and "what you get" are answerable from the page.
- Add a short "How to use this" only if the owner writes/approves it.

### 5.7 Library

- Add a clear index intro and category descriptions.
- Link articles to relevant spells/products/curriculum.
- Feature the strongest articles on the home page and footer.
- Do not rewrite articles.

## 6. Trust and proof

Use only real, verifiable proof:

- the owner's story and 15+ years of work;
- the Laws and guarantees;
- the free-resource policy;
- the source-code sharing;
- the devlogs showing the process;
- real quotes from real customers, with permission;
- real usage examples from the owner's teaching experience.

Do not use:

- fake reviews, names, ratings or numbers;
- "as seen in" logos without permission;
- countdowns, stock counters, "only X left";
- invented statistics ("90% of children improve...");
- awards or certifications that do not exist;
- AI-generated testimonials.

The current home-page "Radiant Reviews" are parody (Mr Potter, Bilbo, Kaladin, Fitz, Percy Jackson). They are funny, but they undermine trust and cannot be marked up as reviews. Default: remove them and use a "What we promise" section. If the owner wants to keep them, label them clearly as fictional and never use review schema; record the decision.

## 7. Calls to action

Use a small, consistent set:

- **Find your first lesson** → curriculum / level picker.
- **Ask the Helpful Hat** → Helpful Hat.
- **Try a free resource** → free resources.
- **Browse teaching resources** → Teachers / Faction.
- **Browse the curriculum** → curriculum.
- **Read the library** → library.

Rules:

- One primary CTA per section.
- The label says what happens, not "Learn more".
- No two different destinations with the same label on one page.
- Buttons that start a purchase say so ("Add to cart"); links that navigate say so ("View product").
- Do not use "Buy now" if the store is closed (M13).

## 8. Social and share assets

- Default Open Graph image (1200×630): the brand, a staff line, one character, the store name. Owner-created; register.
- Product share image: first product image; no text overlay unless the owner makes it.
- Article share image: first article image or default.
- Share text: use the meta description; do not auto-generate hype.
- No auto-posting, no social embeds, no tracking pixels.

## 9. Measurement

- Google Search Console: verify, submit sitemap, review queries and coverage after launch.
- Google Merchant Center: feed status and disapprovals (M09).
- Cloudflare Web Analytics or server logs: only with owner approval; privacy-friendly, no cookies. Do not add a tracking script by default.
- Track meaningful actions if the owner wants: free-resource downloads, add-to-cart, checkout starts. Use Snipcart events or Cloudflare logs, not a new third-party service.
- Record the baseline and the review date. Do not claim conversion improvements without data.

## 10. Copy change log

Every change goes in `docs/editorial/prose-log.md`:

| Date | File | Before | After | Reason | Approved by |
| --- | --- | --- | --- | --- | --- |
| | | | | | |

For new pages, log the full draft and the approval. For deletions, record what was removed and where it moved. For owner-written copy, write "owner" in the approved column.

## 11. Acceptance criteria

- [x] Each key page has one clear audience, intent and CTA. (Audited; one primary term per page in the §3 map.)
- [x] The home page, Faction roots, curriculum, free resources and Helpful Hat explain the value proposition in the owner's voice. (Existing copy; no rewrite needed.)
- [x] The three proof points appear naturally, not as a repeated slogan. (Play as method: home promise. A path: home path section, curriculum, Hat. Fair store: trust line, promises, free-resource policy.)
- [x] The objections in §2.3 are answerable from the site. (Each one resolves to the page named in the table; the FAQ now also answers level, full curriculum, classroom use and subscription directly.)
- [x] No fake reviews, ratings, statistics, urgency or awards. (V2 has none; the theme has no review or aggregateRating schema.)
- [x] The joke reviews are removed, clearly labelled as fiction, or replaced with real quotes — owner decision recorded. (Owner approved the promise block that replaced them on 2026-11-24; V2 has no review schema.)
- [x] Keyword map is implemented without stuffing. (Twelve draft titles/descriptions; one term per page, no repeated slogan.)
- [x] Audience pages are either built and useful, or explicitly deferred. (Built in M10: `/info/for-teachers/` and `/info/for-parents/`; copy approved 2026-11-24.)
- [x] Every copy change is logged and owner-approved. (All M10 rows are owner-approved or markup-only; the eight M06 home rows and the footer labels are owner-approved.)
- [x] Titles/meta descriptions (M09) are consistent with the page copy. (Drafts; the visible h1 is still the page name.)
- [x] Internal links connect the marketing pages to the catalog and library. (Home → curriculum, library, free resources; curriculum → Hat; Faction roots → Charms and products.)
- [x] No new prose ships as a placeholder. (The metadata is real draft copy, not a `[[OWNER]]` token; the remaining approvals are registered in `docs/qa/launch-signoff.md`.)
- [x] Owner has read the changed pages end to end. (Owner reviewed the two audience pages and the eight home-page rows and approved them on 2026-11-24.)

## 12. Verification

- Read each changed page aloud; run the VOICE.md test.
- Compare before/after in the prose log.
- Check title, meta description, h1 and first paragraph agree.
- Check the page answers "what is it, who is it for, what do I get, what now?".
- Check no banned phrases with a search:

```bash
grep -RniE "unlock|elevate|empower|revolution|game.chang|cutting.edge|seamless|synergy|limited time|don't miss|act now|join thousands" website/content website/themes/thewaywardmelody-v2/layouts || true
```

- Check no fake review schema (`aggregateRating`, `review`) in the theme.
- Check the owner has approved every line in the prose log.

## 13. Risks and rollback

- **Risk:** the copy becomes generic marketing. Mitigation: VOICE.md, owner review, reuse existing lines, concrete nouns.
- **Risk:** SEO keywords distort the voice. Mitigation: one term per page, natural placement, no stuffing.
- **Risk:** audience pages fragment the site. Mitigation: build only two, only if they answer real questions; otherwise improve the home page.
- **Risk:** removing the joke reviews loses personality. Mitigation: replace with the owner's real story and promises; keep the humour in the FAQ and product copy.
- **Rollback:** copy changes are isolated and logged; revert the prose-log entries/file diffs.

## 14. Handoff notes

## Handoff — M10

- **Pages changed:** `website/content/_index.md`, the six core Faction `_index.md` files, `/info/curriculum/`, `/info/free-resources/`, `/info/the-helpful-hat/`, `/info/library/` and `/info/about/` (metadata only, `metaTitle` / `metaDescription`); `/info/for-teachers/` and `/info/for-parents/` (new pages); `layouts/audience.html` (shared layout); `/info/faq/` (four new answers); the footer Learn group (two links). `func/get-title.html` now honours `metaTitle` while keeping the brand suffix and pagination.
- **New pages (approved):** `/info/for-teachers/` and `/info/for-parents/`, built at the owner's request; recorded in [ADR 0015](../docs/adr/0015-audience-pages.md). The visible copy was approved on 2026-11-24; the Q&A sections render as foldables.
- **Home tagline (approved):** `Play games. Learn naturally.` renders as the optional hero kicker above the h1. The kicker slot lives in `views/staff-banner.html`; the wording is supplied by `home.html`. The prose log records one owner row and one markup-only row.
- **Keyword map:** §3 implemented as one title + description per page — home “educational games”, Explorers “educational stories”, Teachers “teaching resources”, Quizmasters “classroom quiz games”, Puzzlepages “printable puzzles for kids”, Runaways “printable escape rooms”, Gamiverses “educational board games”, Curriculum “homeschool curriculum”, Free Resources “free teaching resources”, Helpful Hat “what should I teach”, Library “game-based learning”, About “the store and the maker”. One term per page, in the title and the first sentence of the description; no stuffing. The visible h1 stays the Faction's proper name (VOICE §5.3), so the term lives in the title, description and existing page copy rather than in a rewritten heading.
- **Prose log entries:** twenty-three rows under “M10 — Marketing, copy and landing pages” (twelve metadata, two pages, four FAQ answers, one footer change, one home tagline, two markup-only Q&A conversions and one markup-only kicker slot), plus the full text of both new pages. Every M10 row is `owner` or `markup-only`; the eight M06 home rows are `owner`.
- **Owner approvals:** all M10 copy was approved on 2026-11-24: the twelve metadata drafts, the four FAQ answers, the two audience pages, the eight home-page rows and the footer labels. The Helpful Hat description is the owner's existing copy and was left unchanged.
- **Fake reviews decision:** the parody reviews were removed in M06 and replaced by the promise block, which the owner approved with the home copy on 2026-11-24; removal confirmed. V2 has no review schema.
- **Placeholders remaining:** the About/Philosophy summaries, the Faction intros, the OG card and both wordmarks. The M06 home copy, audience-page copy and reviews decision are resolved. See `docs/qa/launch-signoff.md`.
- **Not changed (owner copy):** no existing owner sentence was edited. The Faction intros, curriculum, existing FAQ prose, Helpful Hat description, product verse and library articles are untouched. The About/Philosophy top summaries and a uniform Philosophy/Curriculum link on every Faction root still need owner-written words and are registered rather than invented.
- **ADRs:** [0014](../docs/adr/0014-partial-localization.md) (Accepted 2026-11-24, nav plan corrected) records the semi-localization architecture; [0015](../docs/adr/0015-audience-pages.md) (Accepted) records the two audience pages.
- **Localization plan:** [M15](milestone-15-localization.md) is written and planned after M14; ADR 0014 is accepted, so it can start after the M10 copy gate and the M14 launch baseline.
- **Checks run:** V2 build (`hugo --config hugo.toml,hugo.v2.toml --gc --minify`), exit 0, 968 pages; the home hero renders the approved tagline above the h1 (verified in the built preview); the twelve key pages plus the two audience pages inspected for `<title>`, meta description, one `<h1>` and the absence of the library article navigation; every title and description unique; the four new FAQ questions render as foldables and in the FAQPage schema; the two audience pages render their Q&A sections as 3 and 4 foldables, with no raw bold Q&A lead-ins; one foldable was opened in the local preview (folded → open, `aria-expanded` false → true); the footer links to both pages; every internal target used by the new copy exists (curriculum Level 1 anchor, printing tips, Factions, Hat, free resources); banned-phrase and review-schema searches in the V2 theme empty; description lengths checked (140–160 where the owner's copy allowed it); no placeholders in the built output.
- **Checks not run and why:** no Search Console or Merchant Center submission (owner access); no conversion measurement (no traffic or analytics by design); no full click-through of every foldable — one was opened in the preview to confirm the JS; the rest use the same component. The preview is at `http://127.0.0.1:1313/info/for-teachers/` (the footer links to `/info/for-parents/`).
- **Next milestone ready?** Yes. M11 can start; M14 treats the approved copy as final.
