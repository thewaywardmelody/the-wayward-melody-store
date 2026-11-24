# ADR 0002 — Design direction for V2

- **Status:** Accepted
- **Date:** 2026-11-23
- **Decision owner:** Tiamo Pastoor
- **Milestone:** M02
- **Related:** [M02](../../roadmap/milestone-02-design-system.md), [STYLES.md](../../STYLES.md), style tile `/dev/styleguide/`, [shared contract §15](../../roadmap/shared-contract.md#15-open-decisions)

## Context

M01 approved the Cozy Astral brief but not a visual direction. M02 built a token-based tile that shows the same content in three directions, so the owner could choose before M03 ports page parity. The first tile was too restrained: Faction surfaces and accents had been flattened, neutral buttons inherited a cool accent, the heading curls looked low, and the level badges used a separate rainbow of hues.

The owner reviewed A/B/C and chose **B — Storybook Parchment**, asking for a warmer, friendlier, more colourful result: richer Faction backgrounds and contrasts, warm gold/red-velvet actions instead of the cool neutral button, heading ornaments centred on the text, more breathing room around headings, and level badges that belong to the same palette.

## Decision

Adopt **B — Storybook Parchment** as the V2 direction and the theme default.

Its defining values:

- warm ink and parchment surfaces, with Faction-tinted raised/sunken surfaces;
- 2 px borders, soft-to-round corners (0.5 / 0.85 / 1.35 / 2 rem), stronger paper grain (0.6);
- a larger display scale and 1.65 body leading;
- Faction accents at V1's full chroma (`0.175`), so the nine Factions are visibly distinct again;
- primary actions in warm gold, deepening to red velvet on hover; Faction colour stays on links, borders and badges;
- level badges built from six existing Faction hues at one lightness/chroma, with a top-left sheen and a warm glow;
- heading ornaments sized to the visible curl (1.2 × 0.62 em, bottom-aligned) rather than the asset's transparent square, then nudged up 0.05 em to sit on the cap-height centre.

The A and C token sets remain in `styleguide.scss` as review-only overrides. B is the base in `_tokens.scss`; there is one production theme, not three.

## Consequences

### Positive

- The store feels warmer and more storybook without losing the adult-readable Lora body text.
- Restoring the accent chroma and Faction-tinted surfaces gives each Faction a clear identity in both modes.
- A dedicated action palette removes the accidental cool/green primary button and gives every page one obvious "do this" colour.
- Level badges now read as part of the same world as the Factions, with a consistent 5.7–5.85:1 text contrast.
- The tile still documents A and C, so the decision is reviewable without maintaining three themes.

### Negative / costs

- B is more decorative: 2 px borders, grain and larger display type need care on dense product grids.
- Warm neutral surfaces plus Faction tints mean more colour combinations to check when new components arrive.
- The red hover state needs a different text colour in light mode (cream) than dark mode (ink), so both states must be tested.
- The style tile and its A/C overrides are extra code that must be deleted after cutover.

### Risks

- Gold actions could compete with the gold star/staff motif; keep stars decorative and actions solid.
- Saturated Faction accents may be too strong on large areas; they stay on links, borders, badges and small highlights.
- The larger type scale can wrap headings at 360 px; the tested minimum keeps body text at 16.46 px and avoids horizontal scroll.

## Alternatives considered

| Alternative | Why not |
| --- | --- |
| A — Cozy Astral | Softer and quieter, but the owner found it too restrained and the Faction palette too similar. It remains as a tile comparison. |
| C — Modern Academy | Clearer for teachers, but loses the warmth and storybook character the owner wants. It remains as a tile comparison. |
| Keep the first B token set | Warmer than A but still under-saturated, with cool neutral buttons and low-contrast level colours; it did not meet the feedback. |
| Three runtime themes | Three maintenance costs for a static store; contradicts "one direction, tokens only". |

## Implementation notes

- `website/themes/thewaywardmelody-v2/assets/sass/_tokens.scss` — B primitives, type/space/radius scales, level hue map, surface/accent knobs.
- `_themes.scss` — surface hue vs accent hue, nine Faction maps, action tokens, level blocks.
- `_components.scss` — gold action button and red hover, level sheen, heading ornament geometry.
- `_base.scss` / `_layout.scss` — heading rhythm, page breathing room.
- `styleguide.scss` + `layouts/styleguide/single.html` + `assets/js/styleguide.ts` — B is the base and default; A/C remain query-param comparisons on the draft tile.
- Verification: 9 Factions × 2 modes; text 14.97–15.79:1, muted 8.53–9.76:1, accents 5.27–12.82:1; level badges 5.70–5.85:1; light action 4.98:1, hover 6.54:1; dark action 7.95:1, hover 5.0:1; no horizontal scroll at 360/768/1440; all three directions still resolve.
- The tile is `noindex` and excluded from production. Delete it and the A/C overrides after cutover.

## Owner approval

- Approved by: Tiamo Pastoor
- Date: 2026-11-23
- Notes: Chose B — Storybook Parchment. Asked for a warmer, friendlier, more playful result; stronger Faction colour; warm gold/red-velvet actions; centred heading curls; more spacing around headings; and level badges aligned with the existing palette rather than a separate rainbow.

## Addendum — darker surface blend (2026-11-24)

The owner reviewed B in use and asked for a darker page, closer to the existing header, that mixes B with A's quieter ink. B remains the direction; its surface knobs are deepened rather than switching to A:

- dark surface `17.5%` L / `0.034` chroma, raised `23%` / `0.045`, sunken `13%` / `0.026` (was `20%` / `0.04`, `26%` / `0.055`, `15%` / `0.032`);
- light surface `94.5%` / `0.025`, raised `89.5%` / `0.045`, sunken `84.5%` / `0.055`;
- accent chroma `0.16` (was `0.175`), dark lightness `87%`, light lightness `44%`, muted hue `82`, texture opacity `0.48`;
- the staff banner is now a raised, brighter ink in dark mode and a darker ink in light mode, with a 2px `--border-width` stroke; that component decision is recorded in STYLES.md and M04.

This keeps B's warmth, type, 2px borders, corners and grain, and borrows A's deeper, quieter surface. Measured across nine Factions × two modes after the change: text 15.31–15.97:1, muted 8.33–10.19:1, accent 5.48–13.62:1, action button 5.01–7.95:1. The A/C tile overrides are unchanged.

## Addendum — owner visual revision (2026-11-24)

After reviewing M05, the owner asked the page surface to match the old header tone and the display/spacing scales to open up. B remains the direction; this supersedes the `17.5%` page value above:

- neutral dark page `13%` L / `0.038` chroma, header/footer `9.5%` / `0.032`, raised `18.5%` / `0.048`, regular border `38%` / `0.075`;
- `--text-heading` (parchment-50 in dark, `16%` L in light) and a soft `--character-shadow`;
- display maxima `7.2 / 4.8 / 2.9rem`, body `1.2rem`, leading `1.7 / 1.06`;
- spacing `0.15 / 0.25 / 0.5 / 0.85 / 1.35 / 2.25 / 3.75 / 5.5 / 9rem`, section space `10.35rem`;
- anchored character compositions (grid anchor, float, speech bubble, taxonomy row, article signature) instead of centred stamps.

See [ADR 0007](0007-deeper-surface-and-anchored-cast.md) for the decision and [STYLES.md](../../STYLES.md) for the measured contrast.
