# ADR 0008 — Character speech bubbles and optional edge lean

- **Status:** Superseded by [ADR 0009](0009-responsive-borderless-character-bubbles.md)
- **Date:** 2026-11-24
- **Decision owner:** Tiamo Pastoor
- **Milestone:** M05 revision
- **Related:** [STYLES.md](../../STYLES.md), [M05](../../roadmap/milestone-05-characters.md), [ADR 0003](0003-character-cast.md), [ADR 0007](0007-deeper-surface-and-anchored-cast.md) (character placement superseded here)

## Context

ADR 0007 put the cast beside the copy with anchor grids, floats and one speech-bubble scene. The owner rejected the result: the characters still read as pasted decoration, the "lean into the page" idea had been implemented as an in-column tilt rather than a character entering from outside the frame, and only one placement used a bubble.

The owner asked for one reusable composition: a character plus the text it is saying. The character should lean in from the page edge and be half clipped by it where the page is narrow enough for that to read, but sit properly in the flow when the page is wide or the composition lives inside an article. The bubble should have a slightly organic shape, stand out from the rest of the design, and carry a normal pointer toward the speaker. The character must also be usable with no bubble at all, and a page may show a character that only leans in and does nothing else. Remarks in library articles and product pages should be spoken by Redmark Panda. Scroll and hover should give the cast a little life.

The owner also corrected an earlier assumption about generated files: the tracked `website/resources/_gen` cache is an old accident, it should be removed from the working tree and the repository, and `hugo --gc` is the correct cleanup.

## Decision

1. **One reusable component.** `layouts/_partials/views/character-bubble.html` renders a character and, optionally, a speech panel. `content` is optional: with no content the partial renders a solo character using the same figure, sizing, reveal and hover behaviour. Params: `context`, `id`, `content`, `side` (`left`/`right`), `size`, `label`, `edge`, `compact`, `decorative`, `class`, `loading`. The figure itself still comes from `views/character.html`, so the registry remains the only source of names, art, alt text and default sizes.
2. **The bubble.** A raised `--surface-raised` panel with `--border-strong`, `--shadow` and deliberately uneven corner radii. A rotated square with two drawn edges forms the tail on the speaker's side; its filled corner overlaps the panel border so the bubble and pointer read as one shape. A compact variant reduces padding, radius and type for in-article remarks. `label` is a short accent label (the existing `REMARK!`); it is not new copy.
3. **Flow first, edge optional.** The default composition sits in the flow: the figure keeps its layout slot beside the panel, never clipped. `edge` shifts only the figure into the page gutter on viewports of 961px and up, using relative positioning so the bubble stays on its grid. On a 1280–1440px page the figure runs toward the viewport and the page clips part of it; on a very wide page there is enough margin for the whole figure to sit outside the content column. It is an enhancement, not a requirement, and it is never applied inside article prose.
4. **Motion.** A below-fold figure starts slightly outside its final position and settles when it enters the viewport; figures already on screen are untouched. Hover or keyboard focus on the figure plays a short lean/wobble. `prefers-reduced-motion` returns before any pending state is set, and without JavaScript the server-rendered figure is visible and still. There is no infinite idle animation.
5. **Placements.** Home (Panda bubble), Quizmasters (Testceratops bubble), Helpful Hat (Wisdom Witch bubble), Free Resources Direct Links (Activipaca bubble), 404 (Game Giraffe bubble), Contact (Parrot bubble), Devlogs/Updates indexes (Redmark Panda bubble), About (Panda solo, leaning in), Language/Science/Mathematics subject terms (Parrot/Penguin solo), and the library article footer (Redmark Panda solo). Every `remark` shortcode becomes a compact Redmark Panda bubble; `update` and `example` remain callouts. Product pages only gain a character where an existing remark already appears in the product copy; no decorative character is added to the product hero or cards.
6. **Shared content.** The copy is owner prose moved structurally, never rewritten. A `character-bubble` shortcode lets the intro copy live in content; the V1 theme gets a passthrough shortcode that renders the same inner Markdown, so both themes build against the shared content. The shortcode normalises blank lines in its output so the Markdown renderer cannot end the HTML block early.
7. **Generated cache.** `hugo --gc` is used. `website/resources/_gen` is untracked, removed from the working tree, and ignored, because it is regenerated output rather than source.

## Consequences

### Positive

- A single component now covers speaking scenes, compact asides and solo characters, so a new placement is a small partial call rather than a new layout pattern.
- Remarks across 144 pages gain the same friendly speaker instead of a generic tinted box.
- Characters can lean from the page edge where that reads, and stay in the flow where clipping would look like a mistake.
- The cast has a consistent, subtle entrance and hover response without a permanent animation loop.
- V1 still renders the same prose from shared content and still builds.

### Negative / costs

- The component has more parameters and states to check than the old anchor/float classes.
- Pages with several remarks show the same panda several times; that is intentional (one speaker, several asides) but it is more repetition than a single character stamp.
- The content shortcode needs a V1 passthrough and Markdown-safe single-line output.
- The edge lean is desktop-only; below 961px the figure stays in the flow.

### Risks

- A future template could put the shortcode output through another Markdown parse and reintroduce escaped tags. The shortcode's blank-line normalisation and the zero-escaped-tag build check are the guard.
- The bubble tail could detach visually if a future radius change moves the panel edge; check the tail at both sides and in compact mode.
- A page with many remarks can become noisy. The compact size and the existing rule against decorative extra characters limit it.

## Alternatives considered

| Alternative | Why not |
| --- | --- |
| Keep the anchor grids, floats and one-off scene | This is the result the owner rejected as pasted decoration. |
| Full-bleed edge band with the character at the viewport edge | On wide desktops the bubble either leaves the page grid or sits hundreds of pixels from a half-clipped figure. |
| Always clip the figure at the edge | Inside articles and on wide pages the cut reads as a mistake; the owner explicitly made edge behaviour optional. |
| Bubble-only partial | The owner needs characters without bubbles and characters that only lean in; the component must support both. |
| Add dialogue or captions to fill bubbles | The repository forbids invented lore and dialogue. Every bubble holds existing owner prose. |
| Keep the tracked generated cache | The owner clarified it was an accident and that `hugo --gc` should remove it. |

## Implementation notes

- `layouts/_partials/views/character-bubble.html` — the component, including the solo path.
- `layouts/_shortcodes/character-bubble.html` — content-facing wrapper with Markdown-safe output.
- `themes/thewaywardmelody/layouts/_shortcodes/character-bubble.html` — V1 passthrough for shared content.
- `assets/js/characterBubble.ts` — below-fold entrance; imported from `assets/js/index.ts`.
- `assets/sass/_components.scss` — `.character-bubble*` styles, tail, compact and edge variants, hover wobble.
- `assets/sass/_print.scss` — plain panel border and no tail in print.
- Placements: `home.html`, `section.html`, `term.html`, `single.html`, `404.html`, `free-resources/single.html`, `the-helpful-hat/single.html`; content intros in `_index.md`, `quizmasters/_index.md`, `info/contact/index.md`, `info/library/devlogs/_index.md`, `info/library/updates/_index.md`.
- `_shortcodes/remark.html` — compact Redmark Panda bubble, label preserved.
- V2 strict build: `hugo --config hugo.toml,hugo.v2.toml --gc --minify --panicOnWarning --destination ../_gen/m05` → 966 pages, no warnings, zero escaped closing tags. V1 build → 966 pages. Generated HTML inspected for every placement; browser visual review remains the owner's sign-off.

## Owner approval

- Approved by: Tiamo Pastoor
- Date: 2026-11-24
- Notes: Direct instruction in chat: make the characters lean into the page and be half clipped by its edge; put the Quizmasters intro in Testceratops's speech bubble; let Redmark Panda speak all remarks; create one reusable character-plus-bubble partial with an organic bubble and a normal tail; keep character-only placements possible; make the cast feel alive with scroll/hover motion; and treat `hugo --gc` plus removal of the tracked cache as correct. Wording is unchanged. Visual review of the rendered result is the remaining sign-off.
