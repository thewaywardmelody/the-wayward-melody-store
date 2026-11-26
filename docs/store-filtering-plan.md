# Store filtering — research and implementation plan

- **Status:** Implemented 2026-11-26 at `/catalogue/` (alias `/product-quest/`). See [ADR 0025](adr/0025-catalogue-page.md) and §12 for the decisions taken during implementation.
- **Date:** 2026-11-26
- **Owner:** Tiamo Pastoor
- **Scope:** browsing and filtering all products in one place; Pagefind stays the free-text search.
- **Related:** [Pagefind tooling](adr/0004-tooling.md), `scripts/build.sh`, `website/themes/thewaywardmelody-v2/layouts/_partials/products/product-summary.html`, [Visual review](agents/80-visual-review.md)

## 1. Recommendation

Build a **server-rendered `/store/` catalogue** that lists every product once and filters the existing cards in the browser with a small, dependency-free TypeScript module. Keep Pagefind on `/info/search/` for free-text search. Do not build a second card renderer.

The store page should open with all 373 products, a filter rail (Age, Subject, Type, Level, Price, Format), a result count and a sort control. Selecting values in one group is OR; different groups are AND. Every change updates the URL, the visible cards and the option counts. With JavaScript disabled the page still lists every product and says that filtering needs JavaScript.

This is the lowest-risk fit for this repository because the card markup stays owned by `product-summary.html`, the catalogue is crawlable and no-JS-readable, and 373 cards is within a static page's budget (measured in Phase 1, with a fallback below).

## 2. What exists today

- **Search:** `/info/search/` is a Pagefind 1.6.0 page using the legacy `PagefindUI`. It searches all 961 rendered pages, including products, articles and taxonomy pages. It is good at “find the thing called X”, not at browsing a catalogue.
- **Taxonomy pages:** every product carries up to 27 taxonomy keys (`level`, `subject`, `charm`, `age`, `duration`, `difficulty`, `setup`, `language`, and so on). `/charm/`, `/subject/`, `/level/`, `/age/` and the other taxonomy indexes group products by one property. A term page shows one value (for example `/subject/mathematics/`); combining two values means visiting two pages.
- **Faction pages:** the eight Faction roots (`/teachers/`, `/explorers/`, `/quizmasters/`, `/puzzlepages/`, `/gamiverses/`, `/runaways/`, `/sneakpeeks/`, `/magimerchants/`) show their own products, paginated at 10.
- **Product cards:** one partial, two shapes chosen from the first image (vertical/horizontal), one stylesheet owner. Listings use a dense mosaic. The card is the design unit; duplicating its HTML in JavaScript would recreate the drift this project just removed.
- **Catalogue size:** 373 product pages, 79 marked free, prices from €1.95 to €34.95 (plus free), across eight Factions. The age data includes scalars (`age: 5`) and arrays (`age: [5,6,7]`); subjects and charms can also be arrays. This is enough data for real facets, but it needs normalising first.
- **No all-products page:** there is no `/store/`, no “browse everything” route and no combined filter state.

## 3. Constraints

1. The site is static Hugo. There is no application server to run SQL or server-side filtering.
2. Hugo 0.153.4, Bun 1.4.4, no Node in the normal workflow. A new browser dependency would need its own ADR; the site already has Playwright for audits, not for production UI.
3. The product card must keep one template owner. A second client-side card template is a style-drift risk, not just a duplication cost.
4. Filters must not hide the catalogue from crawlers or from readers without JavaScript.
5. The site supports English and Dutch shells. The Dutch edition currently has no translated product catalogue, so a Dutch `/nl/store/` cannot be a full catalogue yet.
6. Every new visible string goes through i18n and `docs/editorial/prose-log.md`; Dutch drafts stay pending owner review.

## 4. Research findings

### 4.1 What Pagefind 1.6 can do

Pagefind is already the approved search dependency (ADR 0004, pinned 1.6.0 in `scripts/build.sh`). Its filter model is relevant even if the first release does not use it for the store grid:

- A page gets filter values from `data-pagefind-filter` attributes. One page can have multiple values per key; values can be captured from text or an HTML attribute. ([Pagefind filters](https://pagefind.app/docs/filtering/))
- `pagefind.filters()` returns the available filters and counts. A search returns `filters` (counts with the current selection plus the option) and `totalFilters` (counts with the option instead of the current selection). `pagefind.search(null, { filters })` filters without a search term. ([Pagefind JS filtering](https://pagefind.app/docs/js-api-filtering/))
- Filters are strings, not numeric ranges. Multiple values within a key default to AND; the reserved `any`/`all`/`none`/`not` operators make OR and exclusion possible. Price ranges therefore need precomputed buckets. ([Pagefind JS filtering](https://pagefind.app/docs/js-api-filtering/))
- Sorting uses `data-pagefind-sort` and a `sort: { key: "asc" | "desc" }` search option. Sort values are captured as strings; numeric-looking values need a fixed-width or otherwise sortable representation. ([Pagefind sorting](https://pagefind.app/docs/sorts/), [JS sorting](https://pagefind.app/docs/js-api-sorting/))
- Pagefind 1.6 has a component UI with `<pagefind-filter-pane>`, `<pagefind-filter-dropdown>`, `<pagefind-results>` and a **faceted mode**. Faceted mode with `preload` shows all results initially and updates on filter changes; the filter pane has collapsible groups, counts and zero-result hiding. ([Filter pane](https://pagefind.app/docs/components/filter-pane/), [config](https://pagefind.app/docs/components/config/), [v1.6.0 release](https://github.com/Pagefind/pagefind/discussions/1404))
- `<pagefind-results>` supports custom templates with `meta.*`, `excerpt`, `sub_results` and a grid layout. That is powerful, but the template is a second product-card renderer; it cannot call Hugo's `product-summary.html`. ([Results component](https://pagefind.app/docs/components/results/))

The important limitation for this store: Pagefind indexes the whole site, and its results are pages, not the catalogue's card objects. A product-only faceted view would need a default product filter (or a separate index) and a custom result template. The built-in filter pane is a good fit for a **search-results refinement**, not automatically for a designed product grid.

### 4.2 The three static patterns

| Pattern | How it works | Strength | Cost / risk |
| --- | --- | --- | --- |
| **A. Server-rendered cards + DOM filtering** (recommended) | Hugo renders all 373 cards into `/store/`; each `<li>` carries normalised facet data; a small TS module hides/shows cards, counts options, sorts and updates the URL. | Real cards, no duplicate template, crawlable, no-JS readable, full control of facets and URL. | A large HTML page; filter logic and counts are ours to test. 373 cards is the decision gate. |
| **B. JSON catalogue + client-side renderer** | Hugo emits a JSON catalogue via an output format; JS renders cards from a template. | Small initial HTML, lazy data, flexible. | A second card template; empty without JS; image URLs and card actions must be reproduced; more moving parts. |
| **C. Pagefind 1.6 faceted components** | A store page uses `<pagefind-config faceted preload>`, `<pagefind-filter-pane>` and a custom `<pagefind-results>` template. | Built-in accessible filter UI, lazy results, free-text plus facets, counts. | Filters the whole index by default; custom result template duplicates the card; the page is empty without JS; the component UI is new in 1.5/1.6 and the current search page uses the legacy UI. |

### 4.3 Why A first

The user's problem is **browsing the catalogue**, not ranking search results. A server-rendered grid preserves the exact card that Hugo already renders on Faction and term pages, so a filter change cannot silently create a third visual variant. It also keeps 373 product links in the HTML for crawlers, readers without JavaScript and the existing link checker.

Pagefind remains the right tool for “search by name or phrase”. It does not need to become the catalogue's database.

## 5. Proposed catalogue

### 5.1 Route and page

- New page: `/store/`, title “All products” (or the owner's preferred label), one `<h1>`, a short intro and the filter/grid shell.
- English first. A Dutch `/nl/store/` is deferred until the Dutch product catalogue exists; the labels can be prepared in `en.toml`/`nl.toml` without publishing an empty Dutch page.
- Placement: a footer “Browse all products” link in the first release; a header/nav entry only after the owner approves it. The existing Faction links stay.
- The grid uses the existing `.product-list` mosaic and `product-summary.html`. Horizontal cards keep their 50rem centred row; the filter rail must not squeeze them.
- The page is canonical to `/store/`; filtered query states are not separate pages.

### 5.2 Facets

Start with six groups. Labels come from `levels.json`, taxonomy term titles and the existing metadata labels; no new product copy.

| Group | Draft values | Data / semantics |
| --- | --- | --- |
| **Age** | 2–5, 6–8, 9–11, 12+ | Use the **lowest** recommended age. Arrays are ranges/editions, so take the minimum. A product whose minimum is 5 appears in 2–5. |
| **Subject** | dynamic: language, mathematics, skills, social, science, world, … | All values on the product; OR within the group. Empty subject means the product is not returned by a subject filter. |
| **Type** | dynamic charm terms (board game, trivia kit, novel, lesson material, …) | All charm values; the list is long, so the rail scrolls or shows the first eight with “Show all”. |
| **Level** | 1–6, labels from `levels.json` | All levels on the product; a multi-level product matches either. |
| **Price** | Free, under €5, €5–€9.99, €10–€19.99, €20+ | Use the lowest valid variant price; free means price 0 or `free: true`. Products with no price only appear when no price filter is active. |
| **Format** | Digital, Physical, Bundle | `physical`/platform from `get-product-data`; `bundle` from front matter. |

Duration, difficulty, setup, player count, language and Faction are deliberately **not** in the first six. They are useful, but the data is sparser and each extra group makes the phone rail longer. Add them only after the Phase 1 data audit shows enough coverage. Faction is already one click away in the Faction navigation.

### 5.3 Behaviour

- **OR within a group, AND across groups.** Age 2–5 plus Age 6–8 means either; adding Subject = mathematics narrows both.
- **Counts:** each option shows how many products would match if that option were applied **in addition to the other groups**, ignoring the option's own group. This is the standard facet count and avoids a selected option showing zero because of its own group.
- **Zero-result options** stay visible with a count of 0, disabled, so the rail does not jump while the reader is clicking. The result count is `aria-live="polite"`.
- **Sort:** Curriculum (level ascending, then title), Price low to high, Price high to low, Age low to high, Newest. Default is Curriculum, matching the teaching-first order of the term pages.
- **Clear all** appears when at least one filter is active, next to the result count. Active filters are also shown as removable chips above the grid.
- **No results:** an empty state explains which combination has no products and offers Clear all; it is not a blank grid.
- **URL state:** repeated keys, for example `/store/?age=2-5&age=6-8&subject=mathematics&price=free&sort=price-asc`. Parse on load, ignore unknown values, update with `history.replaceState` so a filter change does not create dozens of history entries. The URL is shareable and survives reload.
- **No JavaScript:** all cards render; `html:not(.js) .store-filter-form` is hidden and a `<noscript>` note says “All products are shown below; filtering needs JavaScript.” The sort control is hidden too. Every product link still works.
- **Mobile:** the rail becomes a `<details>`/disclosure above the grid, with the active count in its summary. At desktop it is a sticky sidebar. Native checkboxes, no custom listbox.
- **Accessibility:** `<fieldset>` + `<legend>` per group, native checkbox labels with counts, visible focus, a skip link to results, `aria-live` for the result count, `hidden` for removed cards (so they leave the accessibility tree), and no focus loss when a checkbox changes. Keyboard order follows the rail then the cards.
- **Pagefind:** keep `/info/search/` unchanged. Add a “Search by name” link from `/store/` to the search page. Mark the store grid `data-pagefind-ignore` so Pagefind does not index 373 duplicate card snippets; the product pages remain the indexed results.

## 6. Data contract

The store page should not read presentation strings to decide filters. Add one normalising helper (working name `func/get-product-facets.html`) that returns:

```text
title, url, image, date
price_value (lowest valid variant, numeric), free, format
age_min (lowest age; empty when absent)
levels (list), subjects (list), charms (list)
duration (numeric minutes, optional), language (list)
```

The store's list item carries the values as data attributes, not the card itself:

```html
<li class="store-item" data-product
    data-title="My First Sounds"
    data-price="0" data-free="true" data-format="digital"
    data-age-min="3" data-levels="1"
    data-subjects="language" data-charms="lesson-material"
    data-date="2025-04-12">
  {{ partial "products/product-summary.html" . }}
</li>
```

Rules:

- Numeric values use `.` decimals and no currency symbol; display formatting stays in Hugo.
- Array front matter is flattened to space-separated slugs in the attribute and split by JS. Slugs contain hyphens, not spaces.
- A product with no price has `data-price=""`; it is not returned by a price filter but remains visible otherwise.
- A product with no age is not returned by an age filter; it remains visible otherwise.
- Variants use the lowest price, matching the “From €x” card. Document that the filter is “from” price, not every variant's price.
- `get-product-data.html` remains the source for price, format and image; the new helper only normalises, it does not duplicate variant rules.

Phase 1 must audit the 373 products for missing/odd values. The current data already contains scalar ages, age arrays, level arrays, empty subject arrays and multi-charm products. Those cases need explicit expected output before the UI is built.

## 7. Implementation phases

### Phase 0 — Owner decisions (no code)

Confirm the six groups, price buckets, default sort, route/label and whether English-only is acceptable for the first release. The plan's defaults are above.

### Phase 1 — Static catalogue, no filters

- Add `content/store/_index.md`, `layouts/store.html` and a store-only item wrapper.
- Render all products with the existing card partial; no paginator. Add the page to the sitemap and a footer link.
- Add the facet data helper and a data-quality report for missing values.
- Measure the rendered HTML, gzip size, build time and mobile scroll cost before writing filter JS. This is the decision gate for Pattern A.

### Phase 2 — Filter engine

- Add `assets/js/store-filter.ts` (or an equivalent small module) with URL parsing, OR/AND matching, counts, sorting and `replaceState`.
- Add the filter form shell and result count; use native controls and `<noscript>`.
- Keep all state derivable from the DOM; do not add a JSON catalogue or a second card template.

### Phase 3 — Presentation and i18n

- Style the rail/chips/empty state with the existing tokens and layers; one SCSS owner for store-only classes.
- Add EN/NL i18n keys, log every new visible string, and mark Dutch drafts pending.
- Check light/dark and every Faction tint; the store page uses the default shell, not a Faction theme.

### Phase 4 — Verification and measurement

- Extend `scripts/visual-audit.ts` with `/store/` at 1440 / 768 / 360, light and dark.
- Add a focused Playwright filter test (below).
- Re-run `style-audit` (the card count grows by 373) and a strict build.
- Compare `/store/` LCP, HTML transfer, JS transfer and interaction time against the Phase 1 measurement. If the gate fails, switch to Pattern B or C; do not hide the cost.

### Phase 5 — Optional Pagefind refinement

Only after the store works: evaluate Pagefind 1.6's filter pane for the **search page** (refine search results by product type, subject, level). That is a separate decision; it should not replace the store grid in the first release.

## 8. Verification plan

### Build and static checks

- `hugo --gc --minify --panicOnWarning --destination ../_gen/stylecheck-strict` exits 0.
- `bun scripts/style-audit.ts _gen/stylecheck` passes; the store adds 373 vertical/horizontal cards, so the variant counts and duplicate-owner checks still hold.
- `bun scripts/check-internal-links.ts` sees no new broken product links.
- `/store/` has one `<h1>`, a canonical, a title/description, and is in the sitemap.

### Playwright filter test

Add `scripts/store-filter-audit.ts` (or extend the visual audit) with these cases:

1. Initial state shows 373 products and the URL has no filter keys.
2. Selecting Age 2–5 shows only products whose `data-age-min` is 2–5, and the result count matches the card count.
3. Selecting a second Age value is OR; selecting Subject is AND.
4. Selecting two values in Type is OR; the option counts agree with a count computed from the cards.
5. Price Free returns only free/zero-price products; Price €20+ returns only products whose lowest price is ≥20.
6. Clear all restores 373 and removes the query keys.
7. Reloading a shared URL restores the checks, counts and sort.
8. Price ascending and descending reorder the visible cards.
9. With JavaScript disabled, all 373 cards are present, the filter form is hidden and the note is visible.
10. Keyboard: Tab reaches every checkbox, Space toggles it, the result count updates, focus stays on the checkbox, and no card overflows at 360.

The test should read the card list independently and compare UI counts to a small reducer over the same DOM; it should not trust the UI's own count code. The data-quality audit in Phase 1 supplies the expected totals.

### Manual review

- 1440, 768 and 360; light and dark.
- Horizontal and vertical cards in the filtered grid; no row-stretch and no banner-width card.
- Filter rail sticky at desktop, disclosure at phone; no horizontal scroll.
- Empty state, zero-count options and very long Type lists.
- Screen reader pass if available; otherwise record it as not run.

## 9. Performance decision gate

Pattern A is only right if 373 server-rendered cards stay cheap. Measure before adding filter JS:

- `/store/` HTML transfer (raw and gzip), number of card nodes, image requests before scroll, DOMContentLoaded and LCP with cache disabled and 4× CPU.
- Filter interaction time after selecting a checkbox (target: under 100ms on the test machine).
- Scroll/jank through the full grid; lazy images must not block the first screen.

Suggested budget, to be confirmed by the Phase 1 number rather than assumed:

- `/store/` HTML ≤ 1.5MB raw and ≤ 200KB gzip.
- Store JS ≤ 15KB gzip.
- No home-page LCP regression (the store page is a separate route).
- Filtering 373 nodes under 100ms on the test machine.

If the HTML is over 2MB, or filtering is visibly slow on a mid-range phone, switch to Pattern B (JSON + a single card template) or Pattern C (Pagefind lazy results) rather than shipping a slow page. Do not add `content-visibility: auto` as a reflex; it can break in-page find and anchor scrolling, so test it if it is needed.

## 10. Risks

| Risk | Mitigation |
| --- | --- |
| Large HTML page on mobile | Phase 1 measurement; lazy images; fallback B/C; keep the grid below the intro so LCP is unaffected. |
| Data gaps (age arrays, empty subjects, missing duration/price) | Normalise in one helper; fail the data audit on malformed values; define “not matched” behaviour. |
| A second card renderer drifts | Do not use a JS/Pagefind card template in Pattern A; the store list calls the Hugo partial. |
| Filter counts disagree with cards | One matching predicate used for cards, counts and tests; Playwright independently reduces the DOM. |
| URL state becomes unshareable or noisy | Repeated stable keys, parse/validate on load, `replaceState`, canonical `/store/`. |
| Dutch page is empty | Ship English first; defer `/nl/store/` until the Dutch catalogue exists. |
| Pagefind indexes duplicate snippets | `data-pagefind-ignore` on the store grid; product pages remain the indexed results. |
| Horizontal cards look odd in a filtered mosaic | Keep the existing 50rem centred row; test filtered combinations, not only the unfiltered grid. |

## 11. Owner decisions still open

1. Are the six groups right (Age, Subject, Type, Level, Price, Format), or should Faction replace Format?
2. Are the age buckets 2–5 / 6–8 / 9–11 / 12+ and the price buckets correct for this catalogue?
3. Should the default sort be Curriculum, Newest or Featured?
4. Should `/store/` be in the header, footer only, or also the home page?
5. Is an English-only first release acceptable while the Dutch product catalogue is still being written?
6. Do products without a price or age need a visible “Not specified” filter, or is “excluded when that filter is active” enough?

## 12. Implementation record (2026-11-26)

Built as Pattern A at `/catalogue/`, with `/product-quest/` as a Hugo alias (a redirect stub, not a second page). Measured on the 2026-11-26 build: 315 cards, 1.53 MB raw HTML, 130 KB gzip, and 1.9 KB gzip of filter module. The raw page is 2 % over the suggested 1.5 MB ceiling but far below the 2 MB switch threshold; the gzip figure is 130 KB against a 200 KB ceiling. One data helper (`func/get-product-facets.html`), one template (`layouts/catalogue/single.html`), one group partial, one module (`assets/js/catalogue-filter.ts`) and one stylesheet (`assets/sass/_catalogue.scss`). No dependency was added.

Decisions taken while implementing, because the data audit contradicted the draft values:

- **Format became Faction at first.** All 315 published products (372 product files, 57 drafts) are digital (`physical` and `productsPlatform` are unset), so a Digital/Physical/Bundle group could never narrow anything. Faction has eight real values. This follows the plan's own rule that a group is only added when the data supports it. The owner restored Format alongside Faction the same day; see the follow-up below.
- **Price buckets are Free / €1–€9.99 / €10–€19.99 / €20 and up.** The lowest paid price is €5.95, so “under €5” was an empty bucket.
- **Age, subject, type, level and faction options come from the products**, not from every taxonomy term, so no option starts at zero.
- **English only**, as the plan allowed. The Dutch labels are in `nl.toml`; `/nl/catalogue/` is not published.
- **Footer link** in the first release, as the plan specified; the header Menu entry followed the same day (ADR 0026).

**Follow-up (same day, [ADR 0026](adr/0026-format-facet-and-incremental-catalogue.md)).** The owner asked for Format back alongside Faction (physical products are coming), a header Menu entry, and incremental loading. The grid now reveals ten cards plus a “Load more products” button; every card is still in the HTML, so only paint and scroll length drop. Digital is the only format with products today, so Physical and Bundle render at zero and are disabled until such a product exists.

**Trim and budget (same day).** Summary cards stopped writing the unused `data-commerce-images`/`data-item-images` lists (nothing on a listing reads either; `data-item-images` is not a Snipcart field). The page went from 1.54 MB raw / 130 KB gzip to **1.30 MB / 116 KB**, with the buttons, classes and copy unchanged. The audit now prints that size and fails above the 250 KB gzip pagination trigger, so the decision point is enforced rather than remembered.

Still the owner's call (§11): whether a “Not specified” option is wanted for products without an age, and whether the six groups should change once the catalogue has physical goods.

## Sources

- Pagefind, “Setting up filters” — https://pagefind.app/docs/filtering/ (accessed 2026-11-26).
- Pagefind, “Filtering using the JavaScript API” — https://pagefind.app/docs/js-api-filtering/ (accessed 2026-11-26).
- Pagefind, “Setting up sorting” — https://pagefind.app/docs/sorts/ (accessed 2026-11-26).
- Pagefind, “Sorting using the JavaScript API” — https://pagefind.app/docs/js-api-sorting/ (accessed 2026-11-26).
- Pagefind, “Filter Pane” — https://pagefind.app/docs/components/filter-pane/ (accessed 2026-11-26).
- Pagefind, “pagefind-config” (faceted mode) — https://pagefind.app/docs/components/config/ (accessed 2026-11-26).
- Pagefind, “pagefind-results” (custom templates) — https://pagefind.app/docs/components/results/ (accessed 2026-11-26).
- Pagefind v1.6.0 release discussion — https://github.com/Pagefind/pagefind/discussions/1404 (1 November 2026).
- Hugo, “Output formats” — https://gohugo.io/templates/output-formats/ (for the JSON alternative in Pattern B).