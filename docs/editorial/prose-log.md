# Prose Change Log

Every visible sentence an agent adds, changes, moves or removes goes here. The owner reviews this file to see exactly what changed on the public site and why.

**No live-site public prose has been changed yet.** The V2 plan documents (`ROADMAP.md`, `roadmap/`, `AGENTS.md`, `STYLES.md`, `VOICE.md`, `docs/agents/`) are not public store copy and are not logged here. The M02 style tile is draft-only, `noindex` and excluded from production, so its review labels are not logged as public prose.

## Rules

- One row per change, per file.
- Log the exact before/after (or "—" for new text, "removed" for deletions).
- Link the milestone.
- Write "owner" in **Approved by** only when the owner wrote or explicitly approved that text.
- Write "pending" until approval; do not mark a page done while a row is pending.
- If a change is structural and the wording is identical, log it as "markup only" with a short note.
- Product verse is never changed by an agent. If it ever is, it must be owner-written and marked "owner".
- Keep the log in sync with the file; do not log changes that were reverted.
- Placeholders go in [docs/placeholders.md](../placeholders.md), not here, until they become real copy.

## Columns

| Date | Milestone | File | Before | After | Reason | Approved by |
| --- | --- | --- | --- | --- | --- | --- |

## Example (not a real change)

| Date | Milestone | File | Before | After | Reason | Approved by |
| --- | --- | --- | --- | --- | --- | --- |
| 2026-11-23 | M06 | `website/content/_index.md` | `Welcome!` | `Play a game. Learn a topic. That's the whole idea.` | Replace the generic welcome with the value proposition. | pending |

## Current log

| Date | Milestone | File | Before | After | Reason | Approved by |
| --- | --- | --- | --- | --- | --- | --- |
| 2026-11-23 | M02 | `website/themes/thewaywardmelody-v2/layouts/_partials/skip-link.html` | — | `Skip to content` | Accessibility skip link for the V2 shell. | pending |
| 2026-11-23 | M02 | `website/themes/thewaywardmelody-v2/layouts/_partials/navigation/footer.html` | — | `Shop`, `Learn`, `Reading mode` | Footer shell headings; all link labels are reused from V1. | pending |
| 2026-11-23 | M03 | `website/themes/thewaywardmelody-v2/layouts/taxonomy.html` | `Search` (V1 banner heading on every taxonomy index) | the taxonomy's real title (e.g. `Charm`, `Level`) | V1 reused the search heading by accident; V2 uses the page title. | pending |
| 2026-11-23 | M03 | `website/themes/thewaywardmelody-v2/layouts/search/single.html` | — | `Search` | Added a real page heading where V1 rendered the search UI without an `h1`. | pending |
| 2026-11-23 | M03 | `website/themes/thewaywardmelody-v2/layouts/404.html` | — | `Page not found` | New 404 route; V1 had no `404.html`. | pending |
| 2026-11-23 | M03 | `website/themes/thewaywardmelody-v2/layouts/404.html` | — | `The page you were looking for is not here. It may have moved, or the link may be wrong.` and `Try one of these instead:` | Recovery copy for the new 404 page. | pending |
| 2026-11-23 | M03 | `website/themes/thewaywardmelody-v2/layouts/_partials/navigation/header.html` | — | store-closed notice | Reused the V1 store-closed prose verbatim in the V2 header; wording unchanged. | pending |
| 2026-11-23 | M03 | `website/content/info/curriculum-old/index.md` | `{{< banner-image title="Level N" >}}` | `{{< banner-image title="Level N" level="2" >}}` | Structural heading level only (`h1` → `h2`); wording unchanged. | markup-only |
| 2026-11-23 | M03 | `website/content/info/library/devlogs/the-creation-of-tessellas-toolbox/index.md` | `# Conclusion` | `## Conclusion` | One `h1` per page; wording unchanged. | markup-only |
| 2026-11-23 | M04 | `website/themes/thewaywardmelody-v2/layouts/_partials/views/staff-banner.html` | `Sound on` / `Sound off` | — (removed 2026-11-24) | Added with the first M04 pass, then removed on owner review: the toggle was UI junk, and audio is click-only on the home hero. | pending |
| 2026-11-23 | M04 | `website/themes/thewaywardmelody-v2/layouts/styleguide/single.html` | `Static placeholder; M04 adds the generated notes.` | `Seeded staff, generated notes` | Style tile now shows the finished component. | pending |
| 2026-11-23 | M04 | `website/themes/thewaywardmelody-v2/layouts/styleguide/single.html` | `The staff header shrinks to 14 rem and the display title steps down.` | `The staff header uses less vertical padding and shows fewer notes.` | Mobile note matches the content-driven banner height. | pending |
| 2026-11-23 | M04 | `website/themes/thewaywardmelody-v2/layouts/404.html` | `404` eyebrow plus `Page not found` heading | `Page not found` heading with a `404` subtitle | Structural move into the staff banner; wording unchanged. | markup-only |
| 2026-11-24 | M05 | `website/data/characters.toml` | — | Eight registry alt strings: "Professor Panda, a panda in a mortarboard, glasses, bow tie and blue jacket"<br>"Wisdom Witch, a grey-haired witch in a starry hat and robe holding a wand"<br>"Professor Parrot, a red-and-blue parrot in a mortarboard holding a pointer"<br>"Professor Penguin, a penguin in a mortarboard and bow tie holding a pointer"<br>"Activipaca, a pastel rainbow alpaca wearing a bell"<br>"Game Giraffe, a giraffe holding a crossed-out sign"<br>"Testceratops, a green triceratops holding a checklist"<br>"Redmark Panda, a panda holding a red marking tool" | Accessible descriptions for meaningful placements; decorative placements use `alt=""`. | pending |
| 2026-11-24 | M05 | `website/themes/thewaywardmelody-v2/layouts/styleguide/single.html` | `The staff sits behind the title and never competes with it. The character is a neutral placeholder, not AI art, until the M05 registry wires the real cast.` | `The registry in data/characters.toml supplies the image, alt text and default size. The dashed block is the neutral placeholder used when art is missing; it is never a broken image and never AI art.` | Style tile now shows the finished character component and its placeholder state. | pending |
| 2026-11-24 | M05 | `website/themes/thewaywardmelody-v2/layouts/the-helpful-hat/single.html` | `Unsure where to start? Unsure which resources to pick when exploring a topic? No problem! The Helpful Hat is here to help!` (in the normal text flow) | `Unsure where to start? Unsure which resources to pick when exploring a topic? No problem! The Helpful Hat is here to help!` (inside a speech bubble beside Wisdom Witch) | Anchored composition requested by the owner; wording unchanged. | markup-only |
| 2026-11-24 | M05 | `website/themes/thewaywardmelody-v2/layouts/_partials/views/section-foldable.html` | four literal `</div>` code fragments on Free Resources; 241 across 73 V2 pages | — (removed) | The partial emitted an indented closing tag that Markdown parsed as a code block; single-line HTML fixes the root cause. Wording unchanged. | markup-only |
| 2026-11-24 | M05 | `website/content/_index.md` | two intro paragraphs in the normal flow | the same two paragraphs inside Professor Panda's speech bubble | Character integration requested by the owner; wording unchanged. | markup-only |
| 2026-11-24 | M05 | `website/content/quizmasters/_index.md` | three intro paragraphs in the left double-view column | the same three paragraphs inside Testceratops's speech bubble | Owner example: the Quizmasters intro should be something the character is saying. Wording unchanged. | markup-only |
| 2026-11-24 | M05 | `website/content/info/contact/index.md` | first paragraph in the normal flow | the same paragraph inside Professor Parrot's speech bubble | Give the contact page a speaking guide; wording unchanged. | markup-only |
| 2026-11-24 | M05 | `website/content/info/library/devlogs/_index.md` | intro sentence in the normal flow | the same sentence inside Redmark Panda's speech bubble | Series identity for the library index; wording unchanged. | markup-only |
| 2026-11-24 | M05 | `website/content/info/library/updates/_index.md` | intro sentence in the normal flow | the same sentence inside Redmark Panda's speech bubble | Series identity for the library index; wording unchanged. | markup-only |
| 2026-11-24 | M05 | `website/themes/thewaywardmelody-v2/layouts/_shortcodes/remark.html` | every remark rendered as a generic tinted callout | the same remark body and `REMARK!` label inside a compact Redmark Panda bubble | The owner asked the panda to speak all remarks; wording unchanged. | markup-only |
| 2026-11-24 | M05 | `website/themes/thewaywardmelody-v2/layouts/404.html` | recovery paragraphs and link list in the normal flow | the same copy inside Game Giraffe's speech bubble | Give the error page a friendly speaker; wording unchanged. | markup-only |
| 2026-11-24 | M05 | `website/themes/thewaywardmelody-v2/layouts/free-resources/single.html` | Direct Links paragraph in the normal flow | the same paragraph inside Activipaca's speech bubble | Give the free-resources section a speaking guide; wording unchanged. | markup-only |

## Review checklist

- [ ] Every visible change has a row.
- [ ] The after text matches the file.
- [ ] The owner has approved every agent-written row.
- [ ] No product verse is changed.
- [ ] No fake reviews/claims were introduced.
- [ ] Placeholders are registered separately.
- [ ] Rows for reverted changes are removed or marked reverted.
