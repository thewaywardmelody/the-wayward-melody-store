# ADR 0007 — Deeper dark surface, display scale and anchored cast

- **Status:** Accepted; the character-placement decision is superseded by [ADR 0008](0008-character-speech-bubbles.md)
- **Date:** 2026-11-24
- **Decision owner:** Tiamo Pastoor
- **Milestone:** M05 design revision
- **Related:** [STYLES.md](../../STYLES.md), [M05](../../roadmap/milestone-05-characters.md), [ADR 0002](0002-design-direction.md), [ADR 0003](0003-character-cast.md)

## Context

M05 shipped the eight-character cast, registry, partial and a first set of placements. On review, the owner found four things wrong with the result:

- the dark page at `17.5%` L still read as a mid-brown, not the deep, rich brown of the header;
- Astral Flourish headings were not large or contrasted enough against the Lora body, at any level;
- section, card and prose spacing was too tight;
- the characters were centred figures pasted above the copy instead of feeling anchored to it.

The owner also reported literal `</div>` fragments on the Free Resources page. The M05 baseline contained 241 escaped closing tags across 73 V2 pages; four were on Free Resources. The cause was the foldable partial's indented closing tag being parsed as an indented code block by the outer Markdown renderer.

## Decision

1. **Deep brown neutral surface.** The dark page moves from `17.5%` L / `0.034` chroma to the old header tone at `13%` L / `0.038` chroma. The header/footer move one step deeper to `9.5%` L / `0.032`, and raised surfaces to `18.5%` L / `0.048`. The regular border moves from `36%` to `38%` L. Dark shadows and the modal scrim are deepened to match. Light mode is unchanged.
2. **Display hierarchy.** The type scale becomes `--text-xxl` `clamp(3.7rem, 2.7rem + 5vw, 7.2rem)`, `--text-xl` `clamp(2.7rem, 2rem + 3vw, 4.8rem)`, `--text-l` `clamp(1.9rem, 1.5rem + 1.5vw, 2.9rem)`, against a `clamp(1.05rem, ..., 1.2rem)` body. Body leading opens to `1.7`; display leading tightens to `1.06`. A new `--text-heading` token makes headings brighter in dark mode (`parchment-50`) and darker in light mode (`16%` L). No synthetic bold is used.
3. **Open spacing.** The spacing scale becomes `0.15 / 0.25 / 0.5 / 0.85 / 1.35 / 2.25 / 3.75 / 5.5 / 9rem`, and `--section-space` becomes `10.35rem`. Page padding, header/footer bands, prose margins, card padding, foldable padding and grid gaps follow the scale. The V1 height utilities stay frozen at their old values.
4. **Anchored cast.** The characters become compositions rather than centred stamps: a grid anchor beside an intro (Home, Quizmasters, Devlogs/Updates), a float beside prose (About, Contact, 404, Free Resources Direct Links), a speech-bubble scene for the Helpful Hat (the owner-written first paragraph is the bubble text), a small subject guide in the taxonomy divider row, and an article signature in the library footer. Rotations stay within ±2° and are removed when the composition stacks at `960px`. Character art gains a soft `--character-shadow` silhouette, removed in print.
5. **Shortcode fix.** The foldable partial and the remark/update/example callouts emit single-line HTML so Markdown cannot turn an indented closing tag into a code block. No content prose changes are required.

The change is implemented only in the V2 theme. Shared content is unchanged, so the V1 theme and its build remain untouched.

## Consequences

### Positive

- The page now has the depth the owner saw in the header: a rich `13%` brown with `9.5%` bands and `18.5%` cards, rather than a mid-brown page under a darker band.
- Headings have a genuine six-times step over body copy (`7.2rem` vs `1.2rem`), so Astral Flourish reads as a display face without faux bold.
- Sections, cards and prose have visibly more air while the existing 2–3-column catalogue grids remain intact.
- Characters sit beside the copy, lean toward it, and have a clear job on each page. The Helpful Hat bubble uses existing owner prose, not invented dialogue.
- The literal `</div>` fragments are gone from all 73 affected V2 pages.
- The V1 site still builds and renders unchanged.

### Negative / costs

- Pages are taller; the larger section rhythm and type increase scrolling, especially on mobile.
- The deeper page reduces the visual step between the page and the raised cards; the border, heading brightness and character shadow carry more of the separation.
- The speech bubble is a new component to maintain and to check at 320–960px.
- The anchored grids/floats need visual review at 360/768/1440; this ADR records the implementation, not a completed visual sign-off.

### Risks

- A float can narrow a prose line too much on tablets. The compositions stack at `960px` to avoid that.
- The speech bubble tail is decorative and hidden when stacked; the text remains outside any live region, so there is no new announcement.
- The larger h1 can wrap long page titles. The staff banner grows with the title and the content is capped at `56rem`.

## Alternatives considered

| Alternative | Why not |
| --- | --- |
| Keep `17.5%` page and `13%` header | The page would not match the header tone the owner pointed to, and the depth would remain mid-brown. |
| Make the header and page exactly the same `13%` | Loses the header/footer band hierarchy; the deeper `9.5%` frame reads better against the raised cards. |
| Use a heavier or synthetic bold heading weight | Astral Flourish has one weight; synthesised bold would distort the face. Size plus the heading colour carries the contrast. |
| Keep the characters centred above the copy | This is the placement the owner rejected as "blindly pasted". |
| Add a V2-only character shortcode to shared content | The shared V1 theme has no such shortcode and the old site would fail to build. Layout-level compositions keep both themes valid. |
| Leave the foldable markup indented and patch the content | The bug is in the partial and affects every page that uses it; fixing the partial is the root-cause fix. |

## Implementation notes

- `website/themes/thewaywardmelody-v2/assets/sass/_tokens.scss` — surface knobs, display/spacing scales, height comment.
- `_themes.scss` — `--text-heading`, `--character-shadow`, deeper dark shadows/overlay, `38%` border.
- `_base.scss` — heading colour and the new token-driven sizes.
- `_layout.scss` — header/footer/page rhythm.
- `_components.scss` — banner title scale, card/button/metadata/foldable spacing, character anchor/float/scene/taxonomy/signature CSS.
- `_components-parity.scss` — product, library, subject and curriculum spacing.
- `_print.scss` — print caps for the larger display scale, no character shadow, plain speech bubble.
- `layouts/home.html`, `404.html`, `single.html`, `section.html`, `term.html`, `the-helpful-hat/single.html`, `free-resources/single.html` — anchored placements.
- `layouts/_partials/views/section-foldable.html`, `_shortcodes/remark.html`, `_shortcodes/update.html`, `_shortcodes/example.html` — single-line HTML.
- Measured across nine Factions × two modes after the change: dark text `16.71–16.95:1`, muted `10.64–10.79:1`, headings `18.26–18.53:1`, accent `11.09–14.42:1`; light text `15.33–15.44:1`, muted `8.39–8.67:1`, headings `16.45–16.56:1`; action button `5.01–7.95:1`. The regular border is decorative at `1.79–1.92:1`; border-strong is `4.13–4.50:1`.
- V2 strict build: `hugo --config hugo.toml,hugo.v2.toml --gc --minify --panicOnWarning` → 966 pages, no warnings. V1 build → 966 pages. Generated HTML contains zero escaped closing tags. Browser visual review at 360/768/1440 in both modes is still pending.

## Owner approval

- Approved by: Tiamo Pastoor
- Date: 2026-11-24
- Notes: Direct instruction in chat: match the page to the header's deep rich brown, make headings bigger and more contrasted at every layer, open the spacing, fix the literal `</div>` fragments, and anchor the characters organically (beside the first paragraph, leaning in, speech bubble, etc.). Wording and cast roles are unchanged. The implementation is accepted; the owner's visual review of the rendered result is the remaining sign-off.
