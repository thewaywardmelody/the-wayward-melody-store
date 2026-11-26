# 0026 — Format facet, incremental loading and a header entry

- **Status:** Accepted
- **Date:** 2026-11-26
- **Owner gate:** Owner (direct request)
- **Partly supersedes:** [ADR 0025](0025-catalogue-page.md) (the facet set and the initial rendering).

## Context

ADR 0025 shipped `/catalogue/` with six facet groups and every card painted at once. The owner then asked for three changes:

1. Physical products are coming, so the **Format** group (Digital / Physical / Bundle) should exist after all, alongside Faction.
2. The catalogue was reachable only from the footer; it should also be in the header Menu.
3. The page painted all 315 cards immediately, which felt heavy; show the first ten and let the reader load more.

## Decision

1. **Format returns, Faction stays.** `func/get-product-facets.html` already returned a format value, so the group costs one `data-format` attribute and one fieldset. The three values are rendered even though only Digital has products today; Physical and Bundle show a zero count and are disabled, which is honest while the catalogue has no physical goods.
2. **Ten cards, then a “Load more products” button.** Every card is still in the HTML. The module hides everything past the first ten and reveals the next ten per click. A filter or clear resets to ten; a sort keeps the current count, because the reader asked to see more of the same result set.
3. **A Catalogue entry in `data/navigation.toml`'s primary list.** The desktop nav and the narrow Menu panel share that list, so one row covers both; the footer row from ADR 0025 stays.

## Consequences

- **Batching does not move bytes; the card markup was trimmed instead.** All 315 cards stay in the HTML. Summary cards no longer carry the neutral `data-commerce-images` list, which nothing on a listing reads (`variant-picker.ts` needs it only beside a variant dropdown, and `toSnipcartItem` never sends `images`), and the provider no longer writes `data-item-images`, which is not a Snipcart field and had no reader. Measured after the trim: **1.30 MB raw / 116 KB gzip** (from 1.54 MB / 130 KB), with the same 2.0 KB module and 20 KB CSS. That removed 612 attributes and 15% of the raw page without changing a class, a string or a control.
- **The pagination trigger is enforced.** This ADR set 250 KB gzip as the point where the data-driven rewrite is due. `scripts/catalogue-audit.ts` now measures `catalogue/index.html` with Bun's gzip, prints the size on every run and fails above that budget, so the trigger cannot quietly be forgotten.
- The Format group is single-valued today: selecting Digital matches everything, and Physical/Bundle cannot be selected until such a product exists. That is a deliberate placeholder for the owner's next catalogue, not a broken filter.
- The load-more button adds one visible string (`Load more products`); the ten-card batch size is a constant in `assets/js/catalogue-filter.ts`.
- Without JavaScript every card is still visible and the button, rail and sort control are hidden, so crawlers and no-JS readers see the whole catalogue.
- `scripts/catalogue-audit.ts` (new) covers initial batching, load more, OR/AND counts, URL restore, sorting, the no-JS state, keyboard toggling, the Catalogue entry in the narrow-screen Menu (present, labelled, `aria-current="page"`, laid out), the 250 KB gzip weight budget and 360 px overflow, and writes the visual-review screenshots.

## Alternatives considered

- **Server-side pagination with filters in the URL.** Rejected: a filter would only see the current page, so counts and cross-page matching would be wrong without dynamic rendering.
- **A JSON catalogue rendered client-side.** Rejected again for the reason in ADR 0025: it needs a second card template.
- **Putting Catalogue only in the mobile Menu panel.** Rejected: the same list feeds the written-out nav, and splitting it would add a second source of truth.

## Revert

Remove the Format fieldset, its `data-format` attribute and its i18n keys; delete the `catalogue-more` block and the `PAGE_SIZE`/`limit` handling; remove the `nav_catalogue` row from `data/navigation.toml`. The catalogue still works with Faction and the full grid.
