# ADR 0010 — Seeded spark footer transition and staff finale

- **Status:** Superseded by [ADR 0011](0011-spark-transitions-and-transparent-header.md) for the spark field and page header; the footer finale remains accepted.
- **Date:** 2026-11-24
- **Decision owner:** Tiamo Pastoor
- **Milestone:** M05 shell revision
- **Related:** [STYLES.md](../../STYLES.md), [M05](../../roadmap/milestone-05-characters.md), [ADR 0006](0006-staff-banner-click-only-audio.md)

## Context

The old footer met the page at a hard border. The owner asked for a dithering transition built from the existing four-point spark motif: a few random sparks at the top, more and more of them in increasingly regular patterns, until they form a solid bed that flows into the dark footer. The same request asked for a heading-free sheet-music staff at the very end of the footer to tie the page off.

The first pass used a short band of dark stars. In review the owner asked for three changes: sparks must grow larger toward the footer, the dither must take longer and cross more of the page, and the upper sparks may use different colours for attention while converging on the footer colour near the bottom.

## Decision

1. **A dedicated full-width band.** `views/footer-transition.html` sits between `</main>` and the site footer. It has `height: clamp(12rem, 32vh, 28rem)`, no border, and `overflow: hidden`. The footer's old top border is removed; the band is the transition.
2. **Seeded pixel-space sparks.** `footerTransition.ts` generates four-point concave sparks in the band's pixel space, so a spark keeps its shape at every width. The seed is the page permalink: each page has its own field, repeatably.
3. **Growth and density.** Sixteen rows run from small, sparse, scattered sparks at the top to large sparks on a regular grid at the bottom. The final row overlaps a solid footer-coloured bed with a wavy top. The stars get larger as they approach the footer, not smaller.
4. **Colour convergence.** The top rows draw from three accents: `--star` (gold), `--accent` (the Faction colour) and `--text-muted`. The probability of an accent falls with depth; the lowest rows and the bed are `--surface-sunken`, the footer colour. The field therefore starts varied and ends uniform.
5. **No-JavaScript fallback.** The server renders a short solid bed; CSS supplies a long gradient from transparent to `--surface-sunken`. The generated sparks are an enhancement, not a requirement for a legible footer.
6. **Footer finale.** `staff-banner.html` gains a `decorative` branch that renders the staff with no heading and `aria-hidden="true"`. The footer places a fixed-seed `footer-finale` after its content, full-bleed. Print hides the transition, the finale and solo decorations.
7. **No new dependency.** The field uses the same local PRNG helpers as the character blobs.

## Consequences

### Positive

- The page dissolves into the footer instead of ending on a rule.
- The spark field is long enough to read as a transition, not a decorative border.
- Coloured upper sparks give each page some variation while the bottom remains the footer surface.
- The finale closes the page with the same staff language as the headers without adding copy.
- Both themes and the no-JavaScript build keep a clean fallback.

### Negative / costs

- The band adds up to 28rem of vertical space before the footer on a tall viewport.
- The bottom sparks are deliberately close to the footer colour and therefore subtle; the long field and growing sizes carry the effect.
- A page with a very short body has a long decorative tail before the footer.
- The footer partial is cached; the finale seed is fixed site-wide rather than per page.

### Risks

- A future footer background change must update `--surface-sunken` in both the bed and the spark classes, or the convergence will break.
- The generated field is seeded by the permalink; renaming a URL changes its pattern. That is acceptable for decoration.
- The field must stay `aria-hidden`; it carries no information.

## Alternatives considered

| Alternative | Why not |
| --- | --- |
| Keep the hard footer border | The owner explicitly rejected it. |
| Use one repeated star icon with CSS masks | An icon would need per-size cropping and would not give the seeded irregular field the owner asked for. |
| Make the whole field one colour | The owner asked for variation at the top and a uniform footer colour at the bottom. |
| Keep the first short band | The owner asked for a much longer transition. |
| Put the finale inside the footer sitemap | It would compete with the links; a full-bleed coda after the content is quieter. |

## Implementation notes

- `layouts/_partials/views/footer-transition.html` — band and server fallback.
- `assets/js/footerTransition.ts` — seeded rows, size growth, colour buckets, solid bed, ResizeObserver.
- `assets/sass/_layout.scss` — long band, gradient fallback, spark/bed palette, footer border removal.
- `layouts/_partials/views/staff-banner.html` — decorative branch.
- `layouts/_partials/navigation/footer.html` — finale.
- `assets/sass/_print.scss` — hides the transition and finale.
- V2 strict build: 966 pages, no warnings. The transition was visually checked at 1440 and its upper half at 390; the coloured upper field, growing sparks and solid footer bed are visible at 1440, and the coloured beginning is visible at 390. The heading-free staff finale was seen at 1440. Light mode was not rechecked.

## Owner approval

- Approved by: Tiamo Pastoor
- Date: 2026-11-24
- Notes: Direct instruction in chat: replace the hard footer line with a seeded star dither; start with a few random sparks and grow them into a solid footer-coloured bed; make the sparks larger toward the footer; make the dither much longer; allow varied colours at the top that converge on the footer colour; and end the footer with a text-free sheet-music banner.
