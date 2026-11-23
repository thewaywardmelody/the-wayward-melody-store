# Milestone 07 — Navigation, Search & UX

| | |
| --- | --- |
| Status | Not started |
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

- [ ] A first-time visitor can find Curriculum, Free Resources, Search and the cart from any page.
- [ ] The current page is marked visually and with `aria-current`.
- [ ] Mobile menu is keyboard-accessible, focus-trapped, Escape-closable and scroll-safe.
- [ ] Breadcrumbs appear on all non-home pages and match the URL hierarchy.
- [ ] Footer has four clear groups and no duplicate Faction lists.
- [ ] Search loads only on the search page, styles correctly, handles query/no-query/no-results, and is `noindex`.
- [ ] Helpful Hat works with mouse, keyboard and query parameter; results are announced; no-JS fallback exists.
- [ ] 404 page exists and helps.
- [ ] Curriculum page is scannable and links to levels/topics/Helpful Hat.
- [ ] Mobile product cards are full width, metadata is tappable, no overflow.
- [ ] No new dependencies; no inline scripts beyond the theme boot.
- [ ] All copy changes logged/approved.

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

```markdown
## Handoff — M07
- Header/mobile menu:
- Breadcrumbs:
- Footer changes:
- Search:
- Helpful Hat:
- 404:
- Mobile card fixes:
- Copy changes/placeholders:
- Checks run:
- Checks not run and why:
- Next milestone ready? yes/no
```
