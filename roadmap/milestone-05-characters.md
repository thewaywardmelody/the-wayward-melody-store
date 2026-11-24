# Milestone 05 — Characters & Brand System

| | |
| --- | --- |
| Status | Done — cast registry, responsive borderless character+bubble component, remark bubbles and the seeded top/footer spark transitions with a transparent header shipped; owner visual sign-off pending |
| Depends on | 02 |
| Blocks | 06, 07, 08, 10, 14 |
| Owner decisions | D3 names, roles and canon |
| Primary files | `website/data/characters.toml`, `layouts/_partials/views/character.html`, `layouts/_partials/views/character-bubble.html`, `layouts/_shortcodes/character-bubble.html`, `assets/js/characterBubble.ts`, `static/media/characters/`, `STYLES.md` |
| Contract | [shared-contract.md](shared-contract.md) · [STYLES.md](../STYLES.md) · [VOICE.md](../VOICE.md) |

## 1. Outcome

The eight existing characters become a coherent, recurring brand cast: one registry, one reusable partial, documented roles, deliberate placements across the site, and a clear rule for when *not* to use them. They feel like they belong to the same world as the store, for children and adults.

This milestone does **not** invent lore, dialogue or new character art. It uses the art that exists and prepares the brief for anything missing.

## 2. Why

The characters are strong, consistent and distinctive. Right now they sit unused in `design/webshop-characters/` while the site relies on generic banners. Used well, they can:

- make the shop recognizable at a glance;
- give empty states, errors and help pages a friendly face;
- explain the Faction/curriculum path with a guide;
- make the home page feel like a world, not a catalog;
- give the brand a cast that works for kids and adults without becoming childish.

Used badly, they become clip-art noise. This milestone defines the discipline.

## 3. The cast

These roles are **proposals** for owner approval. The owner may rename, reassign or retire any character; record the decision in ADR 0003.

| Character | Existing art | Proposed role | Natural placements |
| --- | --- | --- | --- |
| **Professor Panda** | Panda, mortarboard, glasses, bow tie, blue jacket | Headmaster / the person who welcomes you | Home hero, About, the "what is this place" section |
| **Wisdom Witch** | Grey-haired witch, starry hat and robe, wand | Guide / advice / the Helpful Hat | Helpful Hat, Philosophy, search empty state, hints |
| **Professor Parrot** | Red/blue parrot, mortarboard, pointer | Language and stories | Language subject pages, library reading paths |
| **Professor Penguin** | Penguin, mortarboard, bow tie, pointer | Science and mathematics | Science/mathematics subject pages, curriculum explanations |
| **Activipaca** | Pastel rainbow alpaca with a bell | Activities, energy, free resources | Free Resources, activity aids, home "try something" section |
| **Game Giraffe** | Giraffe holding a crossed-out sign | Games and fair play / referee | Gamiverses, game rules, 404 (holding the wrong sign) |
| **Testceratops** | Green triceratops holding a checklist | Quizzes, practice and checking your work | Quizmasters, quiz pages, library updates |
| **Redmark Panda** | Panda with a red marking tool | Feedback, devlogs, corrections | Devlogs, updates, "what changed" notes, contact/feedback |

Rules:

- Do not assign a character to a role that contradicts their visual (e.g. the witch as a science professor).
- Do not give two characters the same role.
- Do not write dialogue or canon until the owner approves names/roles. Captions may be placeholders.
- Characters are not mascots for products they did not appear in. Do not imply endorsement.

## 4. Asset pipeline

Source: `design/webshop-characters/*.webp`. These are read-only originals.

Copy (do not move) into:

```
website/themes/thewaywardmelody-v2/static/media/characters/
  professor_panda.webp
  wisdom_witch.webp
  activipaca.webp
  game_giraffe.webp
  professor_parrot.webp
  professor_penguin.webp
  testceratops.webp
  redmark_panda.webp
```

Checks:

- Inspect the intrinsic dimensions. Do not upscale beyond them.
- Keep the transparent background and the black outline.
- File size: originals are ~29–38 KB. Use them as-is unless a 2× version is needed.
- If the source is smaller than 512×512 and the layout wants a large hero, ask the owner for a larger export; do not upscale.
- Optionally generate 256px versions with an owner-approved tool. Hugo cannot process static theme assets; do not move them into page bundles just for resizing.
- Do not recolour, crop the head, add gradients or apply filters that change the brand colours. A drop shadow or a very subtle hover tilt is allowed.
- Do not generate new character art with AI. Missing poses/expressions are owner-created assets, registered in `docs/placeholders.md`.

## 5. Registry

Create `website/data/characters.toml` as a map for direct lookup:

```toml
[professor-panda]
name = "Professor Panda"
role = "headmaster"
image = "media/characters/professor_panda.webp"
alt = "Professor Panda, a panda in a mortarboard and blue jacket"
default_size = "l"
factions = ["teachers"]
caption = "" # owner copy only

[wisdom-witch]
name = "Wisdom Witch"
role = "guide"
image = "media/characters/wisdom_witch.webp"
alt = "Wisdom Witch, a grey-haired witch in a starry hat holding a wand"
default_size = "m"
factions = []
caption = ""
```

Add all eight. Required keys:

| Key | Type | Meaning |
| --- | --- | --- |
| `name` | string | Display name, owner-approved |
| `role` | string | Short role ID |
| `image` | string | Path relative to the theme's static root |
| `alt` | string | Description for meaningful placements |
| `default_size` | `s`/`m`/`l`/`xl` | Default display size |
| `factions` | array | Natural Factions; empty means site-wide |
| `caption` | string | Optional owner copy; empty until approved |

Do not add lore, species facts or backstory fields yet. Keep the registry minimal.

## 6. Partial

Create `layouts/_partials/views/character.html`:

```go-html-template
{{ partial "views/character.html" (dict
  "context" .
  "id" "wisdom-witch"
  "size" "m"            # s | m | l | xl
  "decorative" true     # alt="" when true
  "caption" ""          # optional visible caption
  "class" ""
  "loading" "lazy"
) }}
```

Behaviour:

- Look up the character in `.Site.Data.characters` by `id`. If missing, render nothing and log a warning only in development.
- Render a `<figure class="character character-size-m">` with an `<img>` and optional `<figcaption>`.
- `width`/`height` come from the registry or are set to the asset's intrinsic size. Reserve space to avoid CLS.
- `decorative: true` → `alt=""`; `decorative: false` → the registry `alt`.
- `loading="lazy"` below the fold; the home hero character may use `loading="eager"` and `fetchpriority="high"` only if it is the LCP element. Usually the headline is the LCP, so keep the character lazy.
- No inline `style` except a size custom property if the size is dynamic.
- No character is a link unless the link has an accessible name.

CSS classes:

```
.character
.character-size-s   (max-width 96px)
.character-size-m   (max-width 180px)
.character-size-l   (max-width 280px)
.character-size-xl  (max-width 420px)
.character-image
.character-caption
```

Rules:

- Preserve aspect ratio (`height: auto`).
- Never crop the head or the prop.
- On mobile, reduce one size step; do not let a character push the title off-screen.
- A character may be tilted ±3° with `transform` for playfulness; respect reduced motion and never tilt text.

## 7. Placement map

Use characters deliberately. This is the maximum, not a quota.

| Page / component | Character | Size | Purpose |
| --- | --- | --- | --- |
| Home hero | Professor Panda | l/xl | Welcome; one only |
| Home "start here" / Helpful Hat CTA | Wisdom Witch | m | Guidance |
| Home free resources | Activipaca | m | Playful invitation |
| Home library / updates | Redmark Panda | s/m | Editorial voice |
| Faction root intro (optional) | The matching professor/character | s/m | Identity, not decoration |
| Subject term (optional) | Professor Parrot (language), Professor Penguin (science/maths) | s | Subject identity |
| Helpful Hat | Wisdom Witch | m | The guide |
| Search empty state | Wisdom Witch | s | "Nothing found; try…" |
| 404 | Game Giraffe | m | The wrong sign / playful apology |
| Cart empty | Activipaca | s | Friendly empty state |
| Contact | Professor Parrot | s | "Say hello" |
| Library article footer | Redmark Panda | s | Feedback/devlog context |
| Devlog / update index | Redmark Panda | s | Series identity |
| About page | Professor Panda | m | The headmaster |
| Product page | Redmark Panda only on an existing remark | s | The hero stays the product; a remark is still spoken |
| Library / product remark | Redmark Panda | s | The speaker for corrections and asides |
| Every product card | **None** | — | Too noisy |
| Footer | **None** | — | Keep it clean |
| Behind body text | **Never** | — | Illegible |
| More than 2 per viewport | **Never** | — | Noise |

Rules:

- One character per section is the default. Two only if they are interacting in a designed composition. A page may repeat the same speaker for several remarks; that is one voice, not a new decorative placement.
- Do not use a character as a generic bullet icon.
- Do not place a character behind the staff banner's title.
- Do not repeat the same character in every section of the home page.

## 8. Brand usage rules

Do:

- keep the thick black outline, flat fills and transparent background;
- use the character at a size where the face reads;
- pair the character with a short, owner-approved caption or a functional label;
- use `alt=""` for decoration and a real description when the character carries meaning;
- keep a clear margin around the figure (at least 8% of its width).

Don't:

- recolour, add gradients, textures or outlines;
- stretch, crop or rotate more than a few degrees;
- put a character on a busy texture without a backing shape;
- use a character to fill empty space with no job;
- add speech bubbles or dialogue without owner copy; a bubble may only hold prose that already exists in the owner's content;
- use AI lookalikes or stock mascots.

## 9. Placeholder protocol

Until a character asset or caption exists:

- render a neutral `.character-placeholder` block with the character name and size;
- keep the exact dimensions reserved;
- do not use an AI-generated stand-in;
- register it in `docs/placeholders.md`.

Example:

```html
<figure class="character character-size-m character-placeholder" aria-hidden="true">
  <div class="character-placeholder-box">Wisdom Witch · 280×280</div>
</figure>
```

The placeholder is visible in development and styled as a quiet dashed box, never as a broken image.

## 10. Captions and copy

- Captions are owner copy. Do not write dialogue, catchphrases or backstory.
- A functional caption is allowed if it is plain and temporary, e.g. "Wisdom Witch can help you choose." Mark it `[[OWNER REVIEW]]` and log it.
- Do not make the character speak in the first person unless the owner has written the line.
- The character name is a proper noun; use it consistently.

## 11. Accessibility

- Decorative characters: `alt=""`, no figure caption, `aria-hidden="true"` on the wrapper if it adds nothing.
- Meaningful characters: registry `alt` describes who they are and what they are doing.
- The character is never the only content of a link; if it is, the link gets an `aria-label`.
- No text baked into the image.
- No motion on the character except a small hover tilt; reduce it under `prefers-reduced-motion`.
- Ensure contrast of any caption over the background.

## 12. Assets the owner may need to create

Full briefs live in [docs/placeholders.md](../docs/placeholders.md). Summary:

- A larger, transparent export of each character if the current file is below 512px and a hero placement needs it.
- Optional alternate poses for the home hero, Helpful Hat and empty states (waving, pointing, celebrating, apologetic). The 404 already has the Game Giraffe's crossed-out sign.
- Optional group illustration for the home page or About page (the cast together, no text).
- Captions/lore if the owner wants the characters to speak.

Do not commission or generate these. List them, size them and wait.

## 13. Verification

- Build with the V2 overlay and visit every placement.
- Check the image loads, is not stretched, has reserved dimensions and does not overlap text.
- Check 360/768/1440.
- Check dark and light mode.
- Check the alt text with a screen reader or the accessibility tree.
- Check no page has more than two characters in a viewport.
- Check the home page LCP is still the headline, not a character.
- Check no broken image when a character is missing (the partial renders nothing, not a broken icon).

## 14. Acceptance criteria

- [x] The owner has approved or changed the cast names and roles (ADR 0003).
- [x] All eight characters are copied into the V2 theme with their original art.
- [x] `website/data/characters.toml` contains all eight with the required keys.
- [x] The reusable figure partial and character+bubble component render the compact and feature contexts, fluid sizes, alt text, captions, placeholders, out-of-flow solo decorations and optional bubbles correctly.
- [x] Placements follow §7 and do not exceed the limits.
- [x] No character is used as clip-art filler or behind body text.
- [x] No new lore or dialogue was invented.
- [x] Missing assets are registered, with dimensions and briefs.
- [x] Accessibility and responsive checks pass. *(Alt/aria, 512×512 dimensions, lazy loading, reserved space and the mobile size step were verified in the generated HTML/CSS. A browser, keyboard and screen-reader session was not run; visual review at 360/768/1440 in both modes is the owner's remaining sign-off.)*
- [x] `STYLES.md` documents the character rules and classes.

## 15. Risks and rollback

- **Risk:** "more characters everywhere" turns the site into a sticker book. Mitigation: the placement map is a maximum; review each page as a whole.
- **Risk:** the art is too small for a hero. Mitigation: ask for a larger export; never upscale.
- **Risk:** the characters imply a canon the owner has not written. Mitigation: no dialogue, no backstory, roles approved first.
- **Rollback:** remove the placements/partial; the original art is untouched in `design/`.

## 16. Handoff notes

## Handoff — M05

- **Approved cast/ADR:** ADR 0003 (accepted 2026-11-23). The eight names and roles are unchanged.
- **Design revision:** ADR 0007 (accepted 2026-11-24) records the deeper surface, larger display/spacing scale and the foldable fix. ADR 0008 introduced the reusable character+bubble component and Redmark Panda remarks; ADR 0009 (accepted 2026-11-24) supersedes its border and edge decisions with the responsive, borderless compact/feature system and out-of-flow solos. ADR 0010 recorded the first seeded spark footer transition and text-free staff finale; ADR 0011 supersedes its field/band and page-header specifics with one shared top/footer spark component, a much longer sparse-and-chunky footer dissolve, a short top fallout and a transparent borderless header. ADR 0012 moved the field behind content as a lattice, and ADR 0013 replaces that field with a hard-edged, spark-only dither: elongated sparkles packed along the footer line, loosening and shrinking upward, with no border and no gradient. The finale remains. The cast and roles are unchanged.
- **Character assets copied:** all eight WebP files, 512×512, 29.3–52.7 KB, from `design/webshop-characters/` to `website/themes/thewaywardmelody-v2/static/media/characters/`. Originals untouched; no recolour or upscale.
- **Component:** `views/character-bubble.html` renders the figure and an optional speech panel; `views/character.html` remains the figure. Params are `context`, `id`, `content`, `side`, `size` (fallback only), `label`, `compact`, `decorative`, `class`, `loading`; old `edge` values are accepted but ignored. With no `content` it renders a decorative solo that is absolutely positioned in the gutter, has zero layout height and is hidden below 68rem. A speaking panel has no border: `--surface-raised`, `--shadow`, a seeded borderless SVG blob and a tail aimed at the figure's measured head. `compact` is the inline aside: small figure, panel filling the rest, 14–15px copy. The default feature context uses container-relative figure sizing and a panel that fills its container (capped at 72rem). Once the image loads, `characterBubble.ts` measures its alpha bounds and pulls the art toward the panel by the transparent margin; the layout box does not move, nothing is cropped and stacked phone scenes stay centred. The V1 theme has a passthrough `character-bubble` shortcode, so shared content still builds there and renders as plain prose.
- **Shell revision (ADR 0011; field revised by 0012, then 0013):** `views/spark-transition.html` and `assets/js/sparkTransition.ts` serve both the footer field and a short top fallout. The footer field is a background layer inside `main.page` (`clamp(26rem, 60vh, 48rem)`, absolute bottom, full-bleed, `z-index: -1`, `isolation` on `.page`), so page content runs over it and it costs no flow height; the page's bottom padding grew by `--space-l`. Per ADR 0013 the field is sparks only, with no gradient, bed, mask or footer border. Six rows are spaced at `height / 6`; the bottom row's middles sit exactly on the footer line, so the footer swallows their lower half with no visible cut, and sparks are stretched 1.5× vertically. Columns come from the packed bottom row (`floor(width / (2 × baseRadius × 1.06))`, `baseRadius = min(50, width × 0.035, rowPitch / 2.1)`); every row upward is 0.8× the radius of the row below, so the gaps widen, and alternate rows are offset half a cell so nothing touches. Nearly every spark is `--surface-sunken`; only the upper rows may use `--star`/`--accent`/`--text-muted`, with at least one accent guaranteed. The accents are separate paths with a 9-second drift/sheen loop, paused while off screen and off under reduced motion; the footer-coloured sparks stay in one static path. The top variant is a 5–8rem band behind the transparent header, with a few larger sparks at the top edge shrinking away, no line by default and an optional `fade` flag that adds three footer-coloured rows over a short solid line. The site header, notice, Factions and spell nav are transparent and borderless; the notice uses body text and accent links, the cart is a borderless control, and only the active nav underline remains as a state. The paper-sparkle page texture is left untouched for now. Print hides both variants, the finale and solos.
- **Placements implemented:**
  - Home (`/`) — Professor Panda, feature bubble; fills the page section with the large figure and panel.
  - Quizmasters root — Testceratops, feature bubble around the existing intro; fills the half-width column.
  - The Helpful Hat — Wisdom Witch, `m`, bubble around the existing first paragraph.
  - Free Resources — Activipaca, `s`, bubble around the Direct Links paragraph.
  - 404 — Game Giraffe, `m`, bubble around the recovery copy.
  - Contact — Professor Parrot, `s`, bubble around the first paragraph.
  - Devlogs and Updates indexes — Redmark Panda, feature bubble around the intro sentence.
  - About — Professor Panda, solo decoration in the right gutter; zero flow height.
  - Subject terms — Professor Parrot on Language; Professor Penguin on Science and Mathematics, solo decoration at the header edge, zero flow height.
  - Library article footer — Redmark Panda, solo decoration in the article footer gutter, zero flow height.
  - Every `remark` — Redmark Panda, small compact bubble with the existing `REMARK!` label; includes product descriptions. `update` and `example` stay callouts.
- **Placements deferred:** search empty state (Pagefind owns that state; M07 rebuilds search), cart empty (Snipcart UI; M13), home free-resources and library sections (M06 home rebuild).
- **Placeholders registered:** `character-group` and `character-poses` remain Open; `character-canon` is Done (ADR 0003); `character-shell` is Resolved (M05). The existing 512×512 art is sufficient for the 420px maximum, so no larger export is requested.
- **Motion:** `assets/js/characterBubble.ts` sets a pending state only for figures below the fold, then reveals them when they enter the viewport. Hover or keyboard focus plays a short lean/wobble in CSS. `prefers-reduced-motion` returns before any pending state, and no JavaScript leaves the figure visible. There is no infinite idle animation.
- **Cache:** `hugo --gc` is correct. `website/resources/_gen` is generated output: it is untracked, removed from the working tree and ignored. Do not re-add it.
- **Accessibility checks:** meaningful figures use the registry alt; decorative figures and repeated remark speakers use `alt=""` plus `aria-hidden="true"`. Every image has 512×512 `width`/`height`, lazy loading and async decoding. The bubble is a plain `<div>` around owner prose, not a control; the keyboard path is unchanged, and the figure is not focusable. Not run: a real screen-reader session.
- **Owner sign-off:** final visual sign-off still pending. This session reviewed the 404 shell at 1440 and 768 in dark and light: the transparent header and notice, the short top fallout, the 404 character scene, the long footer field, its solid bed and the staff finale. The character placements reviewed earlier (home, Quizmasters, product remark, 404, About) were not all re-opened in this shell pass; the subject-term solo remains DOM-measured. The 390px shell was not rechecked.
- **Checks run and results:**
  - V2: `hugo --config hugo.toml,hugo.v2.toml --gc --minify --panicOnWarning --destination ../_gen/m05` → exit 0, 966 pages, no warnings.
  - V1: `hugo --gc --minify --panicOnWarning --destination ../_gen/m05-v1` → exit 0, 966 pages.
  - Generated HTML inspected: every intended page has the expected bubble/solo/compact classes; the old `edge` class is gone; the remark pages contain the complete panel and `REMARK!` label; Home, Quizmasters, Contact, 404, Helpful Hat and Free Resources each have one panel; About and the subject/library solos have no panel. V2 has zero escaped closing tags and zero escaped `character-bubble-panel` tags (the first pass had 590 escaped closing tags across 144 pages; normalising blank lines in the shortcodes fixed the Markdown HTML-block break).
  - Contrast was already computed across nine Factions × two modes for the tokens used here; this change reuses those tokens. This is a token calculation, not a browser reading.
  - Shell at 1440 in dark and light and at 390 in light: header/notice/Factions backgrounds and structural borders are zero, the cart has no border, the top fallout is visible behind the header, and the 5–8rem top field has a few shrinking sparks. The footer has no top border; the 60vh field is behind the last sections, packed at the footer line and looser with every row upward. Measured at 1440×768: 78 sparks in 13 columns × 6 rows, bottom radius 50 on a 106px step (6px gap), each row upward 0.8× the one below, bottom centres exactly on the footer edge. An outline-sampling test against every other spark's fill found no overlaps at 1440×768 or 390×506. The accents' loop was confirmed running in view and absent from the top variant. The staff coda remains. The 768 viewport was not re-screenshotted after ADR 0013; the earlier 768 pass measured only the superseded lattice.
- **Checks not run and why:** a 390px shell pass, a screen-reader run, and a re-open of every page type after the shell revision. The Contact, Updates, Devlogs, Helpful Hat and Free Resources placements and the home/compact bubbles were not re-opened in this shell pass; their markup and fluid styles are shared with the checked scenes. Search empty state and cart empty were not implemented because M07 and M13 own those surfaces.
- **Known issues/limitations:** the shortcode output must stay free of blank indented lines when it passes through Markdown; `remark.html` and `_shortcodes/character-bubble.html` normalise them, and the zero-escaped-tag check guards this. The `edge` parameter remains in old content markup but no longer has a style; speaking scenes stay in flow, and only solos are out of flow. Solos are hidden below 68rem by design. A long compact remark on a phone becomes a tall narrow panel, but it wraps and does not overflow. A page with many remarks repeats Redmark Panda, which is intentional but more visual repetition than a single stamp. The transparent header leaves the notice/nav/cart dependent on the page background for contrast, and the active nav underline is the only remaining header line. The top fallout is invisible without JavaScript and only covers the top of the header. The footer field is a background layer up to 48rem tall, so page copy can sit over its upper rows, and the field is invisible without JavaScript (the footer simply starts). In dark mode `--surface` and `--surface-sunken` are close, so footer-coloured sparks are subtle there; the effect reads fully in light mode. The packed bottom rows read as a dense decorative band; that is the intended dither. A footer border or a changed footer background would break the swallowed-row merge. The optional top `fade` is implemented and off, and has only been exercised by toggling it in the browser. The paper-sparkle page texture is deliberately left in place and may be removed later.
- **Prose changes:** the Home, Quizmasters, Contact, Devlogs and Updates intros moved into bubbles; the Helpful Hat paragraph moved into the Witch's bubble; the 404 and Direct Links paragraphs moved into bubbles; every remark moved into a panda bubble. All wording is unchanged and logged as markup-only in `docs/editorial/prose-log.md`. The registry alt text and styleguide note remain pending owner review.
- **Follow-ups (not done here):** the owner's planned header simplification; a 390px shell pass; owner sign-off; M06 home sections; M07 search empty state; M13 cart empty; optional owner poses/group illustration.
- **Next milestone ready?** yes — M05 is complete for M06's dependency; the only open item is the owner's visual review.
