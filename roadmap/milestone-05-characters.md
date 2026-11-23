# Milestone 05 — Characters & Brand System

| | |
| --- | --- |
| Status | Not started |
| Depends on | 02 |
| Blocks | 06, 07, 08, 10, 14 |
| Owner decisions | D3 names, roles and canon |
| Primary files | `website/data/characters.toml`, `layouts/_partials/views/character.html`, `static/media/characters/`, `STYLES.md` |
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
| Product page | **None** | — | The product is the hero |
| Every product card | **None** | — | Too noisy |
| Footer | **None** | — | Keep it clean |
| Behind body text | **Never** | — | Illegible |
| More than 2 per viewport | **Never** | — | Noise |

Rules:

- One character per section is the default. Two only if they are interacting in a designed composition.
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
- add speech bubbles or dialogue without owner copy;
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

- [ ] The owner has approved or changed the cast names and roles (ADR 0003).
- [ ] All eight characters are copied into the V2 theme with their original art.
- [ ] `website/data/characters.toml` contains all eight with the required keys.
- [ ] The reusable partial renders sizes, alt text, captions and placeholders correctly.
- [ ] Placements follow §7 and do not exceed the limits.
- [ ] No character is used as clip-art filler or behind body text.
- [ ] No new lore or dialogue was invented.
- [ ] Missing assets are registered, with dimensions and briefs.
- [ ] Accessibility and responsive checks pass.
- [ ] `STYLES.md` documents the character rules and classes.

## 15. Risks and rollback

- **Risk:** "more characters everywhere" turns the site into a sticker book. Mitigation: the placement map is a maximum; review each page as a whole.
- **Risk:** the art is too small for a hero. Mitigation: ask for a larger export; never upscale.
- **Risk:** the characters imply a canon the owner has not written. Mitigation: no dialogue, no backstory, roles approved first.
- **Rollback:** remove the placements/partial; the original art is untouched in `design/`.

## 16. Handoff notes

```markdown
## Handoff — M05
- Approved cast/ADR:
- Character assets copied:
- Placements implemented:
- Placeholders registered:
- Accessibility checks:
- Owner sign-off:
- Checks not run and why:
- Next milestone ready? yes/no
```
