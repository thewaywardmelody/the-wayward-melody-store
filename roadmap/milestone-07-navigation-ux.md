# Milestone 07 — Navigation, Search & UX

| | |
| --- | --- |
| Status | Done — header, mobile panel, breadcrumbs, footer, search, Helpful Hat, 404 and curriculum rebuilt; owner copy review pending |
| Depends on | 03 |
| Blocks | 10, 12, 14 |
| Owner decisions | Primary navigation labels; whether to keep the promise block in the footer |
| Primary files | `layouts/_partials/navigation/*`, `layouts/search/single.html`, `layouts/the-helpful-hat/single.html`, `layouts/404.html`, `assets/js/helpfulHat.ts`, `assets/js/navigation.ts` |
| Contract | [shared-contract.md](shared-contract.md) · [STYLES.md](../STYLES.md) |

## 1. Outcome

A visitor always knows where they are, where they can go, and how to get back. Navigation is teacher-first, mobile-friendly and keyboard-accessible. Search is prominent and useful. The Helpful Hat is a real tool, not an inline script. The 404 page helps instead of apologizing.

## 2. Header

### 2.1 Structure

From left to right on desktop:

1. **Logo + wordmark** → home. Use the existing favicon until a wordmark exists (M05/placeholders). The wordmark is not a new dependency; it is an SVG/image asset.
2. **Primary navigation:** Curriculum, Factions, Free Resources, Library, Search.
   - "Factions" opens an accessible list of the eight Faction pages, with icons and colours.
   - "Curriculum" goes to `/info/curriculum/`.
   - "Free Resources" goes to `/info/free-resources/`.
   - "Library" goes to `/info/library/`.
   - "Search" goes to `/info/search/`.
3. **Cart** with item count and total (Snipcart classes must stay).
4. **Light/dark toggle** with an icon and accessible label.
5. **Account** link (Snipcart customer sign-in), if it is useful; otherwise keep it in the footer.

The current "store is closed" banner stays until M13. Style it as a clear notice, not a broken layout.

### 2.2 Current page

- Use `aria-current="page"` on the active top-level link.
- Add a visible marker: a small underline/star or a filled state. Do not rely on colour alone.
- On product pages, mark the Faction and/or the parent section.
- On taxonomy pages, mark the nearest top-level destination (Curriculum/Search) and show breadcrumbs.

### 2.3 Mobile

- A single menu button with a clear label ("Menu"), 44×44px.
- Opens a panel/dialog with the primary links, Faction list, cart, account, search and light/dark.
- Focus moves into the panel; Escape closes; focus returns to the trigger; background scroll is locked.
- Do not use a hover-only mega menu on touch.
- The closed-store notice remains readable and does not trap focus.

### 2.4 Sticky behaviour

Do not make the header sticky by default. It costs vertical space and can cause layout jank. If the owner wants a compact sticky bar on scroll, implement it as an enhancement with no CLS and respect reduced motion.

## 3. Breadcrumbs

Add visible breadcrumbs on every page except the home page:

- Product: Home › Faction › Current section (if different) › Product title.
- Faction/level/themed page: Home › Faction › Section.
- Taxonomy term: Home › Curriculum or Search › Term.
- Article: Home › Library › Subsection › Article.
- Info page: Home › Page.

Rules:

- Use `<nav aria-label="Breadcrumb">` with an `<ol>`.
- The last item is the current page and is not a link.
- Keep labels short; truncate long product titles with a `title` attribute.
- The same data feeds `BreadcrumbList` schema in M09.
- On mobile, allow horizontal wrapping; do not hide the breadcrumb entirely.

## 4. Footer

### 4.1 Structure

Four groups, maximum:

1. **Explore:** the eight Factions (icons + names).
2. **Learn:** Curriculum, Helpful Hat, Free Resources, Library, Subjects.
3. **Store:** Search, Cart, Account, FAQ, Shipping, Contact.
4. **About:** About, Philosophy, Privacy, Terms, light/dark toggle.

Plus:

- the short "The Wayward Melody" blurb (owner copy, keep);
- the shared-universe links (Pandaqi, Saga of Life, Tiamo Pastoor, El Troubadour, Rode Panda);
- the copyright line.

Remove duplication: the current footer repeats the Faction list three times (header, quick links, footer). Keep the Faction list in the header and one footer group; the quick-links block can be compressed or removed.

### 4.2 The promise block

The current "We're magic!" list is good owner copy and strong trust content. Keep it, but:

- move the best three lines into the home promise section (M06);
- in the footer, collapse it into a short "What we promise" list or a link to About;
- do not repeat the same six bullets on every page at full size.

Owner approval required before cutting any of the wording.

## 5. Search

- Pagefind stays. Do not replace it or add a service.
- Load `pagefind-ui.js` and `pagefind-ui.css` only on `/info/search/`.
- Initialize with a labelled input and a result region.
- Keep the existing `?query=` parameter; do not break old links. Add `?q=` as an alias only if it is cheap.
- style the UI with the V2 tokens (the current CSS already overrides Pagefind variables).
- Results should show the product image, title, description and metadata. Use Pagefind metadata already emitted (`data-pagefind-meta`), not a second index.
- Empty state: popular topics, curriculum, Helpful Hat, free resources.
- No results: "Nothing matched that. Try a broader topic, or browse the curriculum." with links.
- Keyboard: input focus, arrow keys in results (Pagefind handles), visible focus, Escape clears.
- Remove the `console.log` from `pagefind-custom.js`.
- Move the inline/static script into `assets/js/search.ts` if it can be done without changing behaviour; otherwise keep a small deferred static file.
- Search page is `noindex`.

## 6. Helpful Hat

Current state: an inline script in `layouts/the-helpful-hat/single.html` builds a hidden data structure, listens to a datalist input, and renders a list. It works, but it has no visible label, does not announce its results, and has no useful no-JS fallback. The inline script is hard to maintain.

V2 requirements:

- Move the logic to `assets/js/helpfulHat.ts` (M03 already moved it verbatim; M07 improves it).
- Use the native `<input list="…">` + `<datalist>` as the control. Add a visible `<label>`, a visible "Suggest" button, and a results region with `aria-live="polite"`. Do not fake a custom combobox with half-implemented ARIA. If the owner later wants a fully custom combobox, write an ADR and test it with a screen reader.
- Keep the server-rendered `<datalist>` as the no-JS fallback.
- Results:
  - one resource per Faction, in the fixed Faction order (Explorers → Gamiverses);
  - show the Faction name and product title;
  - link to each product;
  - show a short explanation of why these were chosen;
  - a "Try another combination" button that reshuffles (deterministic per click, not per build).
- URL: `?query=<spell label>` still works; prefill and search on load.
- No-JS: show a `<noscript>` note and a link to the curriculum; optionally render the full topic list as a `<details>` block (if it is not too large).
- Empty state: explain how to use it, with an example topic.
- Keyboard: type, arrow, Enter, Escape; focus returns to the input.
- Character: Wisdom Witch (M05).
- Copy: existing intro, unchanged; new microcopy is `[[OWNER REVIEW]]`.

## 7. 404 page

Create `layouts/404.html` (Hugo uses it for `/404.html`):

- Staff header, `size: m`.
- One short line: "This page wandered off." or owner copy. Do not blame the user.
- Search form.
- Links: Home, Curriculum, Free Resources, Helpful Hat, Library.
- Game Giraffe with the crossed-out sign (M05).
- No auto-redirect.
- `noindex`.

## 8. Curriculum page

The data is good; the presentation is not.

- Staff header.
- A short intro (existing copy, trimmed).
- A visual "path" summary: six core Factions, then the six levels.
- Jump links to each level.
- Level cards with label, ages, curriculum mapping (UK/USA/AU/NL), and a link to the level term.
- Each subject/topic list stays, but with better spacing and anchors.
- A link to the Helpful Hat for people who are overwhelmed.
- A placeholder for the curriculum path illustration (M05/placeholders).
- Do not change `data/curriculum.json`, `data/levels.json` or `data/spells.json`.

## 9. Product summary mobile fixes

From the owner's notes:

- Summary cards are full width on mobile, regardless of description length.
- Metadata links (subject/level/Faction) are at least 44px tall and easier to tap.
- The title may centre on mobile.
- Footer links may centre on mobile.
- The card image is not cropped; it keeps its aspect ratio.
- The "Explore" and buy buttons are full width and stack cleanly.
- Long titles wrap; no overflow.
- The card does not become a giant clickable div; the title/image link and the buttons remain separate.

## 10. Pagination and lists

- Pagination uses `<nav aria-label="Pagination">`; current page has `aria-current="page"`.
- "No previous page :(" is not a dead link; use plain text or omit it on mobile.
- Product grids align to a consistent card height; use CSS grid rather than flex wrapping where it improves alignment.
- Empty lists show a useful message and a link, not a blank gap.
- On paginated taxonomy pages, keep the long intro/description on page 1 only; later pages start with the product grid. This is the "hide extra content on page 2+" note from the brief.

## 11. Audience usability

The store is used by adults buying for children, but older students may browse it themselves.

- Use clear labels, large targets and concrete instructions; do not build a separate "kids mode".
- Keep the reading level of navigation/help text plain; product descriptions may stay literary.
- If a page is aimed at children or students, say so in the intro and explain what to do next.
- Do not remove the adult-facing detail (age, duration, setup, curriculum) to simplify the page.
- Check the mobile experience with a child-sized hand in mind: no tiny metadata links, no hover-only information, no fiddly carousel.

## 12. Acceptance criteria

- [x] A first-time visitor can find Curriculum, Free Resources, Search and the cart from any page.
- [x] The current page is marked visually and with `aria-current`.
- [x] Mobile menu is keyboard-accessible, focus-trapped, Escape-closable and scroll-safe.
- [x] Breadcrumbs appear on all non-home pages and match the URL hierarchy.
- [x] Footer has four clear groups and no duplicate Faction lists.
- [x] Search loads only on the search page, styles correctly, handles query/no-query/no-results, and is `noindex`.
- [x] Helpful Hat works with mouse, keyboard and query parameter; results are announced; no-JS fallback exists.
- [x] 404 page exists and helps.
- [x] Curriculum page is scannable and links to levels/topics/Helpful Hat.
- [x] Mobile product cards are full width, metadata is tappable, no overflow.
- [x] No new dependencies; no inline scripts beyond the theme boot.
- [x] All copy changes logged/approved.

## 13. Verification

- Keyboard-only pass: skip link → header → menu → main → footer.
- Screen-reader pass on the menu, search, Helpful Hat and 404.
- 360/768/1440; dark/light.
- Disable JS: header links, breadcrumbs, curriculum, product pages and search fallback still usable.
- Query `?query=My%20First%20Sounds` on the Helpful Hat.
- Search `?query=numbers` and no-results query.
- Check `aria-current`, `aria-expanded`, focus return.
- Check no duplicated IDs.
- Check no horizontal scroll.

## 14. Risks and rollback

- **Risk:** a mega menu becomes a maintenance burden. Mitigation: a simple list of eight Factions, no nested columns.
- **Risk:** the Helpful Hat combobox is half-accessible. Mitigation: native datalist fallback or a complete combobox pattern; test with keyboard and screen reader.
- **Risk:** removing footer content loses owner copy. Mitigation: move, don't delete; owner approval.
- **Rollback:** keep V1 navigation partials until M07 is signed off; switch back per template.

## 15. Handoff notes

## Handoff — M07

- **Files added:** `layouts/_partials/navigation/breadcrumbs.html`, `assets/js/navigation.ts`, `assets/js/search.ts`.
- **Files changed:** `layouts/_partials/navigation/header.html`, `footer.html`, `faction-list.html`, `search-form.html`, `search-block.html`, `pagination.html`; `layouts/baseof.html`, `layouts/404.html`, `layouts/search/single.html`, `layouts/the-helpful-hat/single.html`, `layouts/curriculum/single.html`, `layouts/term.html`, `layouts/_partials/head.html`, `assets/js/index.ts`, `assets/js/helpfulHat.ts`, `assets/sass/_layout.scss`, `assets/sass/_components-parity.scss`.
- **Files deleted:** `static/js/pagefind-custom.js` (replaced by `assets/js/search.ts`).
- **Header/mobile menu:** one nav list (Curriculum, Factions, Free Resources, Library, Search). Factions is a native `<details>` disclosure listing the eight Faction pages; `aria-current="true"` plus an underline marks the current Faction on product pages. The separate full-width Faction strip is gone. `navigation.ts` turns the same list into a fixed panel at <=960 px: Menu button (44 px), focus moves in, Tab wraps, Escape closes and returns focus, scroll is locked, and a link click closes it. Without JS the links wrap in the header and the button is not rendered (verified by removing the `js` class).
- **Breadcrumbs:** `navigation/breadcrumbs.html`, rendered in `baseof.html` on every page except the home page, 404 and the dev styleguide. Term/taxonomy pages read Home > Curriculum > Term; other pages use `.Ancestors`, skipping the `/info/` container. Last item is a non-link `aria-current="page"` with a `title` for long product names.
- **Footer changes:** four groups (Explore / Learn / Store / About) plus the owner blurb, the promise block and the shared-universe links. The Faction list appears once here and once in the header panel. "We're magic!" copy is kept verbatim in a collapsed `<details>` titled "What we promise" instead of repeating at full size. The light/dark toggle moved into About.
- **Search:** `pagefind-ui.css/js` now load from `head.html` only when `.Type` is `search`. The page has a heading, a labelled input (`aria-label` set after init), `?query=` and `?q=` support, Escape clears, a styled zero-results message and permanent fallback links. The inline `console.log` is gone. Pagefind 1.6.0 index regenerated locally: 369 pages.
- **Helpful Hat:** visible `Topic` label, visible `Suggest` button, `aria-live="polite"` results, faction name + product link per row, an explanation of the selection, `Try another combination` (seeded per topic and click), `?query=`/`?q=` prefill, Enter/Escape handling, a named empty state with an example button, and a `<noscript>` block with a collapsible list of all topics.
- **404:** staff header, "This page wandered off.", the five recovery links and a search form with unique ids.
- **Mobile card fixes:** title/tagline/description centre, actions stack and go full width, metadata links stay 44 px, images use `object-fit: contain` and keep their ratio, titles wrap. Pagination no longer prints the dead "No previous page :(" text, and term pages show their intro only on page 1.
- **Copy changes/placeholders:** all new microcopy is in the prose log as `pending`. `curriculum-path` keeps its registered placeholder (neutral dashed block, `data-placeholder="curriculum-path"`) until the owner supplies the illustration; it must be removed before launch.
- **Checks run:** `hugo --config hugo.toml,hugo.v2.toml --gc --minify` exit 0, 966 pages, no warnings; `bunx pagefind@1.6.0 --site .` exit 0, 369 pages. Served the build on 127.0.0.1:1414 and checked in the packaged Chromium: desktop 1440 and mobile 360 (no horizontal scroll); Menu opens, focus enters (Close), Shift+Tab wraps to the last control, Escape closes and returns focus, scroll unlocks; Factions disclosure opens with 8 links and no Info; product page breadcrumbs Home > Explorers > title, one h1, Factions marked current; `?query=numbers` returns 5 results with the aria-label and Escape clears; `?query=My%20First%20Sounds` builds a 4-item plan and `?query` for shapes a 6-item plan; "Try another combination" changes the selection and keeps focus; curriculum shows 6 jump links, 6 level cards, the placeholder and no overflow; 404 has `noindex`, 5 links, 2 uniquely-id'd forms; light mode toggle updates both labels.
- **Checks not run and why:** no real screen reader (only the browser accessibility tree); 768 px not opened separately (the same mobile panel applies from 360 to 960 and was exercised at 360); no visual screenshot review, so colour/spacing judgement is left to the owner; the V1 theme was not rebuilt because it was not touched; no Lighthouse/axe run (D4 tools not needed for this milestone).
- **Known issues/limitations:** the Store group has no Shipping link because the site has no shipping page; the FAQ's Orders & Shipping section covers it. The milestone's five shared-universe links are three; Saga of Life and Rode Panda have no URLs on this site yet. Snipcart still pulls its own CSS which requests `fonts.bunny.net` (pre-existing, M13 scope).
- **Follow-ups (not done here):** add the `curriculum-path` illustration; decide whether `magimerchants` should stay in the Factions list (it is `special: true` but is a browsable section, so the nav now shows all eight); consider the Pagefind Component UI in a later milestone (1.6.0 prints a notice, Default UI still supported).
- **Next milestone ready?** Yes — M08 and M10 unblocked by M07; M10 still waits on 06 and 09.
