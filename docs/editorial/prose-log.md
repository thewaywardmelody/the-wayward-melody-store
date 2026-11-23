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

## Review checklist

- [ ] Every visible change has a row.
- [ ] The after text matches the file.
- [ ] The owner has approved every agent-written row.
- [ ] No product verse is changed.
- [ ] No fake reviews/claims were introduced.
- [ ] Placeholders are registered separately.
- [ ] Rows for reverted changes are removed or marked reverted.
