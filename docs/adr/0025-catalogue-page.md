# 0025 — A filterable catalogue at `/catalogue/`

- **Status:** Accepted
- **Date:** 2026-11-26
- **Owner gate:** Owner (direct request: implement [the store filtering plan](../store-filtering-plan.md), at `/catalogue/` or `/product-quest/` or both)
- **Supersedes:** nothing. This implements the proposal in [docs/store-filtering-plan.md](../store-filtering-plan.md).
- **Partly superseded by:** [ADR 0026](0026-format-facet-and-incremental-catalogue.md) — Format returns alongside Faction, the grid loads in batches of ten, and the catalogue is in the header Menu.

## Context

The shop has 315 published products (372 product files, 57 of them drafts). Browsing them is split across Faction pages (paginated at 10) and 27 taxonomy types that each show one value at a time. `/info/search/` answers “find the thing called X” through Pagefind, but there is no single page where a reader can narrow the whole catalogue by age, subject, type, level or price.

The site is static Hugo with no application server. A new browser dependency would need its own ADR, and the product card must keep exactly one template owner: duplicating `products/product-summary.html` in JavaScript is the style drift this project spent V2 removing.

## Decision

1. **A server-rendered catalogue at `/catalogue/`.** Hugo renders every published product once with the existing card partial. `/product-quest/` is a front-matter `aliases` entry: a redirect stub, not a second page. The route is `/catalogue/`, not the plan's `/store/`, at the owner's request.
2. **Filtering in the browser, without a dependency.** `assets/js/catalogue-filter.ts` reads the facet values from `data-*` attributes on each `<li>`, hides non-matching cards, counts options, sorts the list and writes the state into the URL with `history.replaceState`. It never creates a card.
3. **One normaliser, one template, one stylesheet.** `func/get-product-facets.html` turns front matter into facet values; `layouts/catalogue/single.html` owns the page; `assets/sass/_catalogue.scss` owns the rail, toolbar, chips and empty state. The grid is the existing `.product-list` mosaic with `grid-auto-flow: row` so sorted results read in DOM order.
4. **Six groups: Age, Subject, Product type, Level, Price, Faction.** OR inside a group, AND across groups. Options come from the products themselves, so no option starts at zero. Format from the plan was replaced by Faction: every published product is digital (`physical` and `productsPlatform` are unset), so a Digital/Physical/Bundle group could never narrow anything. Faction has eight real values. The plan's own rule is that a group is only added when the data audit supports it.
5. **Price buckets: Free, €1–€9.99, €10–€19.99, €20 and up.** The lowest paid price is €5.95, so the plan's “under €5” bucket was empty.
6. **Progressive enhancement.** Without JavaScript every product is listed, the rail and sort control are hidden, and a `<noscript>` note explains why. The grid is `data-pagefind-ignore`; product pages stay the Pagefind results.
7. **English only for now.** The Dutch labels ship in `nl.toml`, but `/nl/catalogue/` is not published until the Dutch catalogue exists (ADR 0014).
8. **Placement: footer only.** A “Catalogue” entry in the footer's Store group. The header and home placements are still the owner's call.

## Consequences

- The catalogue is crawlable, linkable and readable without JavaScript, and every change to the card shows up in the catalogue automatically.
- `/catalogue/` ships 315 cards in one HTML document. Measured on the 2026-11-26 build: 1.53 MB raw, 130 KB gzip, 1.9 KB gzip of module, no new dependency. The raw figure is 2 % over the plan's suggested 1.5 MB ceiling and well under its 2 MB switch threshold; gzip is 35 % of its 200 KB ceiling. If the catalogue grows enough to pass 2 MB raw, switch to the JSON or Pagefind patterns rather than shipping it.
- Filter logic and counts are ours to keep correct. The matching predicate is shared by visibility, option counts and the result count.
- Filtered states share one canonical URL (`/catalogue/`); query states are not separate pages and are not in the sitemap.
- The alias is a redirect, so `/product-quest/` ranks as `/catalogue/`.

## Alternatives considered

- **JSON catalogue plus a client renderer (Pattern B).** Rejected: it needs a second card template and the page is empty without JavaScript.
- **Pagefind 1.6 faceted components (Pattern C).** Rejected for now: the component result template duplicates the card, it filters the whole site index, and the current search page uses the legacy UI. It stays a candidate for refining `/info/search/` (plan Phase 5).

## Revert

Delete `website/content/catalogue/`, `layouts/catalogue/`, `layouts/_partials/func/get-product-facets.html`, `layouts/_partials/products/catalogue-filter-group.html`, `assets/js/catalogue-filter.ts` and `assets/sass/_catalogue.scss`; remove the `@use "catalogue";` line and the `nav_catalogue` footer row; drop the `catalogue_*` and `nav_catalogue` i18n keys. Nothing else reads them.
