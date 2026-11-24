# ADR 0013 — Hard-edged sparkle dither into the footer

- **Status:** Accepted
- **Date:** 2026-11-24
- **Decision owner:** Tiamo Pastoor
- **Milestone:** M05 shell revision
- **Supersedes:** [ADR 0012](0012-lattice-footer-dither-background-layer.md) for the footer field only. The background-layer placement, the transparent header, the shared partial/module, the short top fallout and the staff finale remain.
- **Related:** [STYLES.md](../../STYLES.md), [M05](../../roadmap/milestone-05-characters.md), [ADR 0011](0011-spark-transitions-and-transparent-header.md)

## Context

ADR 0012 made the footer field a lattice of full-strength `--star` sparks over a gradient bed. The owner rejected it: the gradient was never in their sketch, and the footer is a hard edge in this design. Their intent is a dither made of sparks — elongated sparkles densely packed along the footer line, dissolving upward into a looser, smaller, slightly tilted scatter, so the page enters the footer through the pattern itself. The footer must have no border, and the lowest row's middles must sit exactly on the footer line: because the sparks are the footer's own colour, the lower half of that row is swallowed and the transition has no visible seam.

They also restated: most sparks are the footer colour, with only a few noticeable accents; and a few of those accents may animate very subtly, but only cheaply and only while the field is on screen.

## Decision

1. **No gradient, no bed, no mask, and no border.** The footer keeps `background-color: var(--surface-sunken)` and `border-top: 0`. The field's last row is centred exactly on the band's bottom edge, which is the footer's top edge, so the footer cuts the row through its middle. The spark colour equals the footer colour, so the cut is invisible and the row appears to sink into the footer rather than stop at a line. The no-JavaScript fallback gradient, the SVG gradient bed, the stop classes and the vertical mask are removed; without JavaScript the field is simply absent.
2. **The transition is the pattern.** Six rows, evenly spaced at `height / 6`, the bottom row on the footer line. Every row has the same column count and the rows alternate a half-cell offset, so the sparks interlock. Working upward, each row's radius is 0.8× the row below, so the gaps widen row by row and the dither dissolves into a loose drift.
3. **Packed at the foot.** The column count comes from the bottom row: `columns = floor(width / (2 × baseRadius × 1.06))`, with `baseRadius = min(50, width × 0.035, rowPitch / 2.1)`. That leaves a gap of about 6% of a star width between neighbours at the footer line. Because every spark in a row is identical and evenly spaced, and alternate rows are offset half a cell, no two sparks touch.
4. **Elongation.** Sparks are stretched to 1.5× their width vertically and not at all horizontally. They stay upright in the packed rows and are allowed a small seeded rotation in the upper rows.
5. **Colour.** Almost every spark is `--surface-sunken`, the footer's own colour. Only the upper rows may carry `--star`, `--accent` or `--text-muted`, colour thins with depth, and at least one accent is guaranteed even on a narrow screen.
6. **Subtle motion on the accents only.** Each coloured accent is its own `<path>` with a 9-second `transform`/`opacity` loop (3px rise, 4° lean, sheen 0.55 → 1), staggered by a seeded delay. The loop is `paused` unless an `IntersectionObserver` marks the band as in view, and it is not emitted at all under `prefers-reduced-motion: reduce`. Footer-coloured sparks are merged into one static path.
7. **Top variant unchanged.** The short header fallout is still static and still offers the optional solid line, which is a hard strip rather than a fade.

## Consequences

### Positive

- The page now enters the footer through the spark pattern itself, with no gradient and no border line, matching the sketch and the design language.
- The bottom rows are bold: packed, elongated sparkles that merge into the footer surface.
- The dither reads as one system: tight and big at the footer, small and loose at the top, with a handful of accents.
- The accent animation is limited to a few elements, pauses off screen and respects reduced motion.

### Negative / costs

- In dark mode `--surface` and `--surface-sunken` are close (about 13% vs 9.5% lightness), so footer-coloured sparks are subtle there; the pattern reads fully in light mode.
- The packed rows are a deliberate pattern, not organic scatter. Some viewers will read the bottom band as a decorative border because it is so dense.
- The field is composed of up to ~78 spark subpaths per page, most merged into one path.

### Risks

- Changing the footer background or removing `--surface-sunken` from the spark fill would expose the cut at the footer line.
- Any future footer border would immediately break the transition.
- Removing `isolation`, `position` or the extra bottom padding on `.page` can let content cover the field.

## Alternatives considered

| Alternative | Why not |
| --- | --- |
| Keep a gradient bed to soften the seam | Explicitly rejected: the footer is a hard edge and the transition must be the sparks. |
| Keep the footer border | It would draw a line through the swallowed row and ruin the merge. |
| Cut the last row slightly above the line so more of each spark shows | The owner asked for the middles exactly on the line. |
| Space the bottom sparks out so each stays a separate shape | The owner asked for them packed with barely any space. |
| Animate every spark | Expensive and noisy; only the coloured accents need it. |

## Implementation notes

- `assets/js/sparkTransition.ts` — six packed rows, 1.5× vertical elongation, 0.8 radius decay upward, half-cell alternate offset, per-accent paths with a seeded delay, IntersectionObserver visibility.
- `layouts/_partials/views/spark-transition.html` — no fallback bed; the SVG is empty without JavaScript.
- `assets/sass/_layout.scss` — footer border removed, no gradient/mask/bed stops, `spark-drift` keyframes with a reduced-motion guard.
- V2 strict build: 966 pages, exit 0. V1 build: 966 pages, exit 0.
- Measured at 1440×768: 78 sparks in 13 columns × 6 rows; bottom-row base radius 50 (106px step, 6px gap); each row above is 0.8× the one below; the bottom row's centres sit exactly on the footer edge. An outline-sampling test against every other spark's fill found **0 overlaps** at 1440×768 and 0 at 390×506 (13 columns, 2.7px gap).
- Checked visually at 1440 in light and dark, and at 390 light. The accent loop was confirmed running in view (`animation-play-state: running`) and absent in the top variant. A screen-reader pass was not run.

## Owner approval

- Approved by: Tiamo Pastoor
- Date: 2026-11-24
- Notes: Direct instruction in chat: the lowest sparks' middles line up with the footer line; the footer has no border, because that would ruin the smooth transition; sparks are allowed to stretch ~1.5× vertically without horizontal scaling; sparks are packed with barely any space near the footer and loosen, shrink and tilt upward, with a few accents; animate some sparks subtly, cheaply and only in view.
