# ADR 0011 — Long footer dissolve, short top fallout and transparent header

- **Status:** Accepted; the footer field and band are superseded by [ADR 0012](0012-lattice-footer-dither-background-layer.md) and [ADR 0013](0013-hard-edged-footer-field.md). The transparent header, short top fallout, shared component and finale remain.
- **Date:** 2026-11-24
- **Decision owner:** Tiamo Pastoor
- **Milestone:** M05 shell revision
- **Supersedes:** [ADR 0010](0010-seeded-spark-footer-transition.md) for the spark field and page header; the heading-free staff finale and its rationale remain.
- **Related:** [STYLES.md](../../STYLES.md), [M05](../../roadmap/milestone-05-characters.md), [ADR 0006](0006-staff-banner-click-only-audio.md)

## Context

ADR 0010 introduced a seeded footer dither and a staff coda. In review the owner found that the field still read as noise: too many small sparks near the footer, a short transition, and no strong sense of a gradient. They asked for sparks that grow significantly larger and chunkier toward the footer, fewer of them there, and a much longer dissolve. They also asked to reuse the same component at the top of the page as a short, subtle fallout.

At the same time the owner asked for the whole site header to become transparent and lose its borders. The opaque header bar and its horizontal rules competed with the sheet-music banner below; a transparent header would also let the top spark fallout show naturally. Further header simplification is explicitly deferred to later work.

The owner also asked to leave the existing paper-sparkle page texture alone for now, because it may be removed in future; this decision therefore does not mask or replace it.

## Decision

1. **One generic spark component.** `views/spark-transition.html` and `assets/js/sparkTransition.ts` serve two variants through `data-variant`: `footer` and `top`. Both use the same seeded four-point sparkle, pixel-space viewBox and ResizeObserver. The seed is the page permalink plus the variant.
2. **A much longer footer field.** The footer band is `clamp(26rem, 62vh, 54rem)` (previously 32vh / 28rem). It contains twenty rows, runs from the page surface into a solid `--surface-sunken` bed at 94%, and keeps `overflow: hidden` and no border.
3. **Size grows while count tapers.** Spark radius grows from about 2px at the top to about 34px with jitter near the bed. The row count starts at two, rises with depth, then tapers by a quarter at the bottom; the lower grid is deliberately sparse. Large stars cover more area with fewer paths, so the field is cheaper to draw and reads as a gradient of sparks rather than uniform noise.
4. **Colour convergence.** The upper rows mix `--star`, `--accent` and `--text-muted`. The probability of an accent falls with depth; by the lower half the field is `--surface-sunken`, and the bed and footer are the same colour. The top is allowed colour; the bottom is uniform.
5. **A short top fallout.** The top variant is `clamp(5rem, 11vh, 8rem)` tall, absolutely positioned at the top of the page behind the transparent header, with `pointer-events: none` and an overall opacity of 0.62. Five rows place a few larger sparks at the top edge, shrinking and thinning away before the copy starts. It has no bed and no no-JavaScript fallback; decoration that is absent without JavaScript is acceptable.
6. **Transparent, borderless header.** The site header, notice, Factions and spell nav lose their background colours and structural borders. The notice uses `--text` and accent links; the cart becomes a borderless control with a hover surface. The active nav underline remains a state indicator, not a structural band. The header sits above the top fallout; the top fallout sits above the page texture and below the header content.
7. **Keep the finale and fallback.** The footer keeps its server-rendered bed and CSS gradient for no-JavaScript, and the heading-free staff finale remains. Print hides both spark variants, the finale and solo decorations.

## Consequences

### Positive

- The footer now reads as a long, deliberate dissolve: small coloured sparks at the top, large sparse footer-coloured sparks at the bottom, then the bed.
- The footer field is cheaper: roughly 150 sparkle subpaths on a 768px page instead of a dense grid.
- The transparent header sits on the same page surface as the staff banner, so the top of the page no longer begins with a boxed bar.
- The short top fallout gives the page an opening motif without becoming a second footer.
- Both variants share one partial, one module and one palette.

### Negative / costs

- The footer band can take up to 54rem of vertical space before the footer, and a short page gets a long decorative tail.
- The top variant is invisible without JavaScript and only covers the top of the header, not its full height.
- The header now relies on the page background for contrast; a future background change must re-check the notice, nav and cart.
- The large footer-coloured stars are intentionally low-contrast near the bed; the size gradient, not the colour, carries the lower field.

### Risks

- A future footer background change must update `--surface-sunken` in the bed and spark classes or the convergence breaks.
- The top fallout sits behind header content; a future opaque header would hide it.
- The field is seeded by the permalink; renaming a URL changes its pattern. That is acceptable for decoration.
- The top partial must remain `aria-hidden` and non-interactive; it carries no information.

## Alternatives considered

| Alternative | Why not |
| --- | --- |
| Keep the dense small-spark grid and only make it longer | The owner still read it as noise; larger, fewer stars are the point. |
| Make a separate top component | Duplicates the spark geometry, palette and resize logic. |
| Put the top fallout inside the header markup | It would need header-relative positioning and couple a page decoration to future header work. |
| Keep the header background but remove only its border | The owner asked for the entire header to be transparent and for the top fallout to show through it. |
| Mask the paper texture behind the spark bands | The owner explicitly asked to leave the texture for now. |
| Add a gradient fill behind the generated field | The owner asked for a gradient *of sparks*; the bed and colour convergence already do that. |

## Implementation notes

- `layouts/_partials/views/spark-transition.html` — shared top/footer partial.
- `assets/js/sparkTransition.ts` — footer growth/taper, top fallout, colour buckets, bed, ResizeObserver.
- `layouts/baseof.html` — top variant behind the header, footer variant after main.
- `layouts/_partials/navigation/header.html` — transparent notice, brand, nav, Factions, cart.
- `assets/sass/_layout.scss` — transparent header, shared spark classes, 62vh footer band, 5–8rem top band, palette and bed.
- `assets/sass/_print.scss` — hides both variants and the finale.
- `docs/adr/0010-seeded-spark-footer-transition.md` — historical field decision, now superseded for the field/band.
- V2 strict build: 966 pages, no warnings. Visual checks at 1440 and 768 in dark and light: the transparent header, short top fallout, 404 character scene, long footer field, bed and staff finale were inspected. The 390px shell, other page types and a screen-reader pass were not rechecked in this revision.

## Owner approval

- Approved by: Tiamo Pastoor
- Date: 2026-11-24
- Notes: Direct instruction in chat: make the footer sparks grow significantly larger and chunkier toward the footer with fewer of them, make the transition much longer, reuse the component at the top as a short subtle fallout, make the entire header transparent with no borders so the sheet music and top sparks read naturally, and leave the paper-sparkle texture in place for now.
