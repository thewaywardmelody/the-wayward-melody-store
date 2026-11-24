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

## Review checklist

- [ ] Every visible change has a row.
- [ ] The after text matches the file.
- [ ] The owner has approved every agent-written row.
- [ ] No product verse is changed.
- [ ] No fake reviews/claims were introduced.
- [ ] Placeholders are registered separately.
- [ ] Rows for reverted changes are removed or marked reverted.
