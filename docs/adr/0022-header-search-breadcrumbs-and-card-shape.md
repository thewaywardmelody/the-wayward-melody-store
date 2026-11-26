# ADR 0022 — Header search, breadcrumbs under the banner, and image-shaped product cards

- **Status:** Accepted
- **Date:** 2026-11-26
- **Decision owner:** Tiamo Pastoor
- **Milestone:** Owner request (outside the numbered milestones)
- **Related:** `layouts/_partials/navigation/search-field.html`, `navigation/header.html`, `navigation/breadcrumbs.html`, `views/staff-banner.html`, `func/get-card-layout.html`, `products/product-summary.html`, `assets/sass/_layout.scss`, `assets/sass/_components.scss`, `assets/sass/_components-parity.scss`, STYLES.md §8.2

## Context

The owner asked for three presentation changes after the M15 build:

1. Search in the header must be a small text field with a magnifier, not a link
   to the search page.
2. Breadcrumbs belong directly under the first banner, centred with its title,
   instead of sitting above it and left-aligned.
3. Product summary grids should be a flowing mosaic. A card is vertical
   (image above the copy) for a landscape image and horizontal (image beside
   the copy) for a portrait image. The level band must stay on one line, and
   the image should run to the card edge instead of sitting inside a second
   padded box.

Items 2 and 3 change rules in [STYLES.md](../../STYLES.md) §8.2 and the
product-card layout, so they are recorded here. The owner's direct request
outranks the previous card rules.

## Decision

**Header search.** The header's nav entry for Search renders
`navigation/search-field.html`: a pill input plus an icon-only submit button,
in the row where the link used to be. It GETs to the language's search page,
which Pagefind reads through `?query=`, so no JavaScript is needed to submit.
The field and button reuse the existing `search_label` and `search_aria`
strings, so no new prose is introduced. The footer and search page keep the
larger labelled `search-form.html`.

**Breadcrumbs.** The breadcrumb partial is called once by the banner that opens
a page, through an explicit `breadcrumbs` parameter on `staff-banner.html`. It
renders inside the banner's content block, directly under the title, and is no
longer rendered by `baseof.html`. The partial is marked `data-pagefind-ignore`,
so the trail is not indexed on product pages. An explicit parameter is used
instead of a page-store flag because Hugo shares a page's store with its
paginated pages, which would have left `/page/2/` and later pagers without a
trail. The first section after a page banner takes a shorter top margin than a
later section, and the subject/Faction icon strip is pulled into the banner's
lower air; in-page h2 staff headings keep a full gap below their title.

**Product cards.** `func/get-card-layout.html` measures the canonical image
from `func/get-product-data.html` (variant-aware, video-skipping) and returns
`vertical` or `horizontal`; the article carries
`product-summary--<layout>`. The card loses its own padding, so the image is
full-bleed and clipped by the card radius; the body carries the inset. The
metadata band uses `--text-xs`, small gaps and `nowrap`, with ellipsis as the
fallback instead of a second line. The card's actions stack in one column and
every control fills the card width. Listing grids are
`repeat(auto-fill, minmax(19rem, 1fr))` with `grid-auto-flow: dense` and, above
`$viewport-l`, a horizontal card spans two columns. Below `$viewport-l` every
card stacks, so a horizontal card is never squeezed into a narrow column. The
home shelves use the same mosaic instead of their own `34rem` two-column grid.
The image's `sizes` hint describes the real slot: `14rem` for a horizontal
card and `500px` for a full-bleed vertical card.

## Consequences

- Band links drop from a 44 px to a 28 px target. WCAG 2.2 AA's target-size
  minimum is 24 px, and the rest of the card remains a large target; the
  compact band is an explicit owner requirement. The 44 px rule for metadata
  chips elsewhere is unchanged.
- The horizontal shape only appears from 960 px up. That keeps the two-column
  card readable without container queries and without a breakpoint that
  depends on the page's padding.
- A full-bleed image can be wider than the two variants (250 and 500 px) at
  2x. The 500 px case is the largest derivative, so retina screens may still be
  slightly soft; adding a third derivative would grow the build and the
  transfer budget, so it is deferred until the owner asks for it.
- The two-column span uses `:has()`. A browser without it renders the same
  cards without the span; nothing breaks.
- Card heights vary with their content and image shape, so a row can contain
  cards of different heights. That is the mosaic the owner asked for.
- Reusing the existing search strings means the header placeholder is the
  single word "Search"/"Zoeken", shorter than the search page's longer hint.
- No new dependency, script, font or network request is added.

## Alternatives considered

- A magnifier button that opens the search page (the previous behaviour). The
  owner rejected it: it is slower for the common case.
- Deciding card shape in JavaScript from measured image dimensions. That adds
  a layout shift and runtime work for information the build already has.
- Container queries for the card. They would let the card collapse at any
  container width, but they cannot style the query container itself without an
  extra wrapper; the 960 px rule avoids that machinery.
- Keeping the breadcrumbs in `baseof.html` and reordering them with CSS. That
  would put them after the visible content or split visual and DOM order, and
  screen readers would still hear the trail before the page title.

## Revision — 2026-11-26

The owner reviewed the first implementation and asked for four corrections,
now in the tree:

- the gradient fade on the image seam is removed; the full-bleed edge was
  cleaner without it;
- card buttons are full width instead of shrinking in a row;
- the trail moved inside the banner content, much closer to the title; the icon
  strip is pulled up and the first section after a banner takes a shorter gap,
  while h2 staff headings gained a full gap below;
- the card shape reads the canonical variant-aware image, and the `sizes` hint
  no longer claims a 250 px slot.

## Revision — 2026-11-26 (balanced horizontal card)

The two-column span was wrong in practice. A horizontal card shared a grid row
with a taller vertical card, so the equal-height row stretched it: a 224 px
portrait image became a 224 × 866 px cropped strip beside an empty body, which
reads as a broken vertical card. Giving it the whole row fixed the stretch but
turned it into a 1208 px banner. The final shape is a **centred row about two
vertical columns wide**: above `$viewport-l` the card takes its own grid row so
it cannot be stretched, is capped at 50rem and split 50/50 between image and
copy. Below `$viewport-l` it remains one normal column and stacks, so a portrait
image never becomes a full-width billboard. STYLES.md §8.2 and
`_components-parity.scss` follow this revision.

The card also has a single stylesheet owner now. Its base block had been split
between `_components.scss` and `_components-parity.scss`, so the parity file
silently overrode the other. All card rules live in `_components-parity.scss`.

## Undo

Revert the files listed above. The change adds no data, no dependency and no
migration, so a revert needs no content edits.
