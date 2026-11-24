# ADR 0013 — Hard-edged footer field: the transition is made of sparks

- **Status:** Accepted
- **Date:** 2026-11-24
- **Decision owner:** Tiamo Pastoor
- **Milestone:** M05 shell revision
- **Supersedes:** [ADR 0012](0012-lattice-footer-dither-background-layer.md) for the footer field only. The background-layer placement, the transparent header, the shared partial/module, the short top fallout and the staff finale remain.
- **Related:** [STYLES.md](../../STYLES.md), [M05](../../roadmap/milestone-05-characters.md), [ADR 0011](0011-spark-transitions-and-transparent-header.md)

## Context

ADR 0012 turned the footer field into a fourteen-row lattice of large `--star` sparks over a gradient bed. In review the owner rejected it outright. The lattice read as noise and the gradient was explicitly against the sketch they had drawn: their footer is a **hard edge**, not a fade, and the transition is supposed to be made by the sparks themselves. In their sketch the field is loose at the top — small, scattered, tilted stars — and settles toward the foot into full rows of large, mostly upright sparks with even gaps, which the footer then cuts off.

They also restated the colour rule: most sparks must be the footer's own colour, with only a few noticeable ones sprinkled among them, so the field never competes with the copy over it.

## Decision

1. **No gradient anywhere in the footer field.** The footer keeps `border-top: var(--border-width) solid var(--border)` and its own `--surface-sunken` surface. The spark band is a background layer pinned to the bottom of `main.page` and ends exactly on that border, so the footer is a hard edge again. The no-JavaScript fallback gradient, the SVG gradient bed, its stop classes and the vertical mask are all removed; without JavaScript the field is simply absent.
2. **The transition is the spark pattern.** Seven evenly spaced rows. The top four are loose: small sparks, scattered inside their slots, with rotation, stretch and size variance that die out row by row. The last three are settled: upright, no size variance, evenly spaced edge to edge. Each settled row uses the same column count, and every second one is offset by half a cell, so the big sparks sit in the gaps of the row above.
3. **Size ramp.** Radius grows with exponent 1.7 from 6px to `min(44, width × 0.035, rowHeight × 0.52)`, so the largest sparks can never reach the row above.
4. **The footer cuts the last row.** The final row's centre sits `0.45 × radius` above the band's bottom edge. The footer border cuts the lower arms, so the biggest sparks read as separate shapes sinking into the footer rather than a scalloped border or a receding gradient.
5. **Colour.** Every settled spark is `--surface-sunken`, the footer's own colour, so the part of a spark that meets the footer disappears into it. Only the upper loose rows may carry `--star`, `--accent` or `--text-muted`: colour thins with depth, and at least one coloured spark is guaranteed even on a narrow screen.
6. **A settled row is a 4:1 cell.** `columns = round(width / (4 × maxRadius))`, giving 8 columns at 1440 and 7 at 390, with a gap of two radii between neighbouring sparks.
7. **Top fade stays optional and is a line, not a fade.** The `fade` flag draws three footer-coloured rows over a short solid strip of footer colour at the bottom of the header band. It is off by default.

## Consequences

### Positive

- The field now matches the owner's sketch: loose small sparks at the top, growing and straightening into full rows of big sparks, cut off by the footer's hard edge.
- The transition costs no gradient: the page surface is untouched up to the footer border, so there is no wash behind the copy and no seam to tune.
- The footer's hard border is back, and the last row is consumed by it exactly at the seam.
- Footer-coloured sparks no longer need a mask to stay quiet; only a handful of coloured sparks carry any accent.

### Negative / costs

- In dark mode `--surface` and `--surface-sunken` are close (about 13% vs 9.5% lightness), so footer-coloured sparks are subtle there by construction; the effect reads fully in light mode. This is a property of the palette, not of the field.
- The top four rows are behind page content on long pages; only the settled rows are guaranteed to be seen.
- The settled rows are visibly regular. That is the intent, but it is a pattern, not organic scatter.

### Risks

- A future footer colour change must update `--surface-sunken` or the merge point starts to show.
- Changing `.page`'s `isolation`, `position` or bottom padding can let content cover the field or the field cover the footer border.
- The `fade` option is implemented but unused; if the header becomes opaque it needs rechecking.

## Alternatives considered

| Alternative | Why not |
| --- | --- |
| Keep the gradient bed but soften it | The owner explicitly forbade a gradient and asked for the footer's hard edge. |
| Keep the lattice from ADR 0012 | Rejected in review: it read as noise and did not resemble the sketch. |
| Footer-coloured stars with no coloured ones at all | The owner asked for a few noticeable sparks sprinkled among them. |
| Cut the last row exactly at its centre | Every spark shows as a wide dome and the row merges into a scalloped border. |
| Restore the old 62vh in-flow band | The owner already accepted that the field sits behind page content and costs no flow height. |

## Implementation notes

- `assets/js/sparkTransition.ts` — loose/settled rows, radius ramp, 4:1 cell, half-cell offset, hard-edge cut, optional solid top line.
- `layouts/_partials/views/spark-transition.html` — no fallback bed; the SVG is empty without JavaScript.
- `assets/sass/_layout.scss` — footer border restored, no fallback gradient, no mask, bed stops removed.
- V2 strict build: 966 pages, exit 0. V1 build: 966 pages, exit 0.
- Geometry at 1440×768: 49 sparks; settled rows of 8 at y = 549, 658, 748 with radii 25.1, 33.9, 44; bottom row on a 180px step with 92px gaps and no overlaps.
- Checked visually at 1440 in light and dark. Not checked: a 390px visual pass of the final numbers, a screen-reader pass, and every page type.

## Owner approval

- Approved by: Tiamo Pastoor
- Date: 2026-11-24
- Notes: Direct instruction in chat: the footer is a hard border, not a gradient; near the footer the whole row is a consistent pattern of mostly straight sparks filling it left to right with even small gaps and no overlap; the largest stars fill the space and are consumed by the footer; stars must be the footer colour with only a few noticeable ones.
