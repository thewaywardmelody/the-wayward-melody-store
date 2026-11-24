# ADR 0009 — Responsive, borderless character bubbles

- **Status:** Accepted
- **Date:** 2026-11-24
- **Decision owner:** Tiamo Pastoor
- **Milestone:** M05 revision
- **Related:** [STYLES.md](../../STYLES.md), [M05](../../roadmap/milestone-05-characters.md), [ADR 0003](0003-character-cast.md), [ADR 0008](0008-character-speech-bubbles.md) (superseded here)

## Context

ADR 0008 introduced one character-plus-bubble component, but its first implementation drew a bordered card and used a fixed edge lean. In the rendered pages the border made every bubble feel boxed in, the edge lean left a small character isolated in the gutter, and a long remark could leave the figure at the bottom while the tail pointed at empty space. The owner asked for a borderless organic shape, two clearly different contexts, responsive character and panel sizes, no overflow, and no layout cost for decoration.

The two contexts are:

1. **Inline**, such as a `remark` inside a product description. The character must stay small, the bubble must take the rest of the prose measure, and the copy must remain legible at a 14px floor.
2. **Feature**, such as the home intro, a section opener or a 404 scene. The character and bubble must be large, close together, and fill the space they are given without awkward gaps or fixed widths.

A character that is only leaning in or decorating is not a speaking scene. It must not occupy flow, push content down, or create horizontal scrolling.

## Decision

1. **No bubble border.** The panel and the generated shape use `--surface-raised` with `--shadow` and the character's soft silhouette shadow. The SVG path has `stroke: none`; the CSS fallback has no border and no outlined tail. Legibility comes from fill contrast and shadow, not an outline.
2. **One component, two contexts.** `character-bubble-compact` is the inline aside: small figure (the old `s` visual scale), vertically centred, panel filling the remaining measure, body copy at a fluid 14–15px. The default is the feature scene: large figure, large panel, tight gap, panel overlapping the figure's transparent padding.
3. **Container-relative sizing.** `character-bubble` is an inline-size container. The figure's `--character-size` is overridden with `clamp(7.5rem, 38cqw, 25rem)` for features, `clamp(4.5rem, 16cqw, 6rem)` for compact remarks, and `clamp(7rem, 42cqw, 11rem)` when a feature stacks on a phone. A viewport-based fallback covers browsers without container units. The panel has no fixed width; the grid's `minmax(0, 1fr)` fills the available width, capped at 72rem for readability. The per-call `size` remains a fallback for the figure partial, not the source of truth inside a bubble.
4. **The tail follows the speaker.** `characterBubble.ts` measures the figure and panel, aims the generated tail at the figure's head, and clamps it inside the panel edge. When the layout stacks on a phone it omits the tail entirely; the CSS fallback tail is also hidden there.
5. **Solo figures leave the flow.** A solo bubble wrapper is `height: 0`; the figure is absolutely positioned at its edge or, inside a measured article, in the page gutter. It is `pointer-events: none`, forced decorative (`alt=""`, `aria-hidden="true"`), and hidden below 68rem where there is no gutter. The former `edge` shift on speaking scenes is removed; those scenes stay in flow and fill their container.
6. **Overflow guards.** The grid items and panel content use `min-width: 0`; body copy uses `overflow-wrap: anywhere`; links, images, `pre` and tables cannot exceed the panel width. The panel grows vertically instead of clipping copy.
7. **No new dependency.** The shape, tail and motion are seeded by the existing local PRNG; the SVG is generated in plain TypeScript.

## Consequences

### Positive

- Inline remarks read as an aside again: small speaker, wide panel, legible 14–15px copy.
- Feature scenes scale with their column or page instead of a hand-picked size per placement.
- The borderless blob, shadow and tail belong to the same visual family as the dancing staff banners.
- Decoration no longer creates empty vertical bands or pushes the next section down.
- The component is simpler to place: `compact` is the only context switch a template author needs.

### Negative / costs

- Container query units are required for the intended fluid size; older browsers fall back to viewport units and the registry size.
- The generated SVG is an enhancement. Without JavaScript the CSS fallback has no border and a simpler tail.
- A solo figure is intentionally absent on narrow screens; it is decoration, not content.
- Very long inline remarks become tall narrow panels on phones. They remain readable and do not overflow, but the page gets longer.

### Risks

- A future border or fixed panel width would undo the intent; the style guide explicitly forbids both.
- The tail target depends on the figure's measured box. If the figure's padding or the grid alignment changes, check the tail on both sides and in compact mode.
- The character art carries transparent padding. The negative panel overlap hides some of it visually; a future image crop could make the overlap feel too tight.

## Alternatives considered

| Alternative | Why not |
| --- | --- |
| Keep the bordered card | The owner rejected borders around the bubble; the fill and shadow already separate it. |
| Give every placement its own fixed character size | This produced the original awkward spacing and does not respond to a half-width column or a phone. |
| Keep the edge lean for speaking scenes | On a wide page it disconnected the character from the bubble; on a narrow page it clipped the art. |
| Make solos static and in flow | They would reserve vertical space and push the next section down, which the owner explicitly rejected. |
| Put the compact character above the bubble on phones | It would stop being an inline aside and lengthen every product page; the small side-by-side composition still fits at 390px. |
| Clamp body copy with a fixed height or overflow hidden | It hides text. The panel grows and wraps instead. |

## Implementation notes

- `layouts/_partials/views/character-bubble.html` — context classes, shape/content markup, decorative solo handling.
- `assets/js/characterBubble.ts` — seeded blob, head-aimed tail, stacked-layout tail removal, reveal.
- `assets/js/seeded.ts` — shared hash, PRNG, clamp and lerp helpers.
- `assets/sass/_components.scss` — container queries, compact/feature/solo rules, no-border shape.
- `assets/sass/_print.scss` — hides solos; the panel is print-safe.
- `_shortcodes/remark.html` — compact Redmark Panda at the old `s` size.
- V2 strict build: 966 pages, no warnings, zero escaped closing tags. V1 build: 966 pages. Visual review at 1440 and 390: home scene, Quizmasters, a product remark, 404 and About; the subject-term solo was DOM-measured rather than visually confirmed because the preview capture cropped the right side. No text overflow observed. Light mode and 768px were not rechecked.

## Owner approval

- Approved by: Tiamo Pastoor
- Date: 2026-11-24
- Notes: Direct instruction in chat: remove the border around the organic remark shape; keep inline remarks small with the bubble filling the rest; make page-level scenes large and close; do not let copy overflow; make decoration leave the flow; use responsive rather than hardcoded sizes; and stop adding borders around everything. No prose was rewritten.
