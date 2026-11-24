# ADR 0015 — Audience landing pages for teachers and parents

- **Status:** Accepted
- **Date:** 2026-11-24
- **Decision owner:** Tiamo Pastoor
- **Milestone:** M10
- **Related:** [M10 §4](../../roadmap/milestone-10-marketing-copy.md), [ADR 0014](0014-partial-localization.md), [placeholders](../placeholders.md), [prose log](../editorial/prose-log.md)

## Context

M10 offers two optional audience pages, because the store currently mixes teachers, homeschooling parents and curious adults on one home page. The owner asked for both pages on 2026-11-24.

The constraints are the existing ones: static Hugo, no new dependency, no backend, no header crowding, and no invented claims. The pages must use existing layouts and components, must not duplicate the home page, and must answer the questions each audience actually arrives with. Every new sentence needs owner approval and a prose-log row.

The store already has a catalog page for teaching resources (`/teachers/`), a curriculum (`/info/curriculum/`), a Helpful Hat (`/info/the-helpful-hat/`), free resources (`/info/free-resources/`) and printing tips. The audience pages are guides into those pages, not a second catalog.

## Decision

- Add two public pages at **`/info/for-teachers/`** and **`/info/for-parents/`**.
- Use one shared layout, `layouts/audience.html`, built from the existing staff banner and reading column. No new CSS, no new dependency, no backend.
- **For Teachers: Classroom Resources** covers who it is for, what you get, how to start, classroom logistics (printing, group size, time, setup, reuse) and licensing/reuse questions. Primary CTA: **Browse teaching resources** → `/teachers/`; secondary: **Try a free resource**.
- **For Parents and Homeschoolers** covers who it is for, what you get, how to start, home logistics (printing, time, siblings, screens) and the parent questions. Primary CTA: **Start at Level 1** → the curriculum's Level 1 overview; secondary: **Ask the Helpful Hat**.
- Link both from the footer's **Learn** group. Do not add them to the primary header; the header already carries Curriculum, Factions, Free Resources, Library and Search, and the pages are supporting paths rather than top-level navigation.
- Cross-link the pages to each other and from the four new FAQ answers. The pages are the detailed answer; the FAQ is the short one.
- The copy is agent-drafted in VOICE.md, logged in the prose log with `pending`, and stays pending until the owner approves or edits it. No product verse, legal text or existing owner paragraph is changed.
- The pages carry `metaTitle` and `metaDescription`; their visible titles are their `h1`s. The audience page targets a different intent from the Teachers catalog: guidance versus browsing.

## Consequences

### Positive

- Each audience gets a page that answers its own questions, without turning the home page into a brochure.
- Teachers and parents can be linked to directly from search results, social posts and the footer.
- The pages reuse existing components and add no JavaScript, so the performance and accessibility budgets are unaffected.
- The catalog, curriculum, Hat, free resources and printing tips gain internal links from a relevant context.
- The four new FAQ answers remove the last marketing objections that had no direct answer on the site.

### Negative / costs

- Two more public pages to keep current when the catalog, printing policy or pricing changes.
- The page repeats a few FAQ answers in more detail. That is intentional, but the two copies must not drift.
- The Teachers catalog and the For Teachers page both discuss teaching resources. The titles and descriptions are deliberately different (catalog vs guidance), but the two pages must keep distinct intents.
- The copy is owner-approved prose; every future edit has to go through the prose log again.

### Risks

- **Keyword cannibalization** with `/teachers/`. Mitigation: the catalog targets “teaching resources”, the audience page targets “classroom teaching resources” and “lesson material”; each has one primary CTA and a distinct `<title>`.
- **Generic marketing copy.** Mitigation: VOICE.md, concrete classroom details, and the existing catalog as the destination.
- **Stale facts** (printing, licensing, pricing). Mitigation: link to the printing tips, the Teachers faction and the FAQ instead of restating policy in several places.
- **New pages orphaned.** Mitigation: footer links plus cross-links from the FAQ and from each audience page to the other.

## Alternatives considered

| Alternative | Why not |
| --- | --- |
| One combined “For Teachers and Parents” page | The two audiences ask different questions; a combined page would be a second home page and would answer neither well. |
| Put both links in the primary header | The header is already at its practical limit, and these are supporting paths. The footer and cross-links are enough. |
| Build a new landing-page layout with custom CSS | The existing staff banner and reading column already fit. A new component would add maintenance without adding value. |
| Skip the pages and fold the content into the FAQ | The FAQ is a reference, not a guide. The audience pages carry the sequence, the CTA and the classroom/home logistics. |
| Translate the pages immediately | Localization is a separate decision (ADR 0014) and is not approved yet. The pages are written in English first. |

## Rollback

- Delete `website/content/info/for-teachers/` and `website/content/info/for-parents/`.
- Delete `website/themes/thewaywardmelody-v2/layouts/audience.html`.
- Remove the two footer links and the four FAQ cross-links.
- No URL redirects are needed if the pages were never published; if they were, add redirects to `/info/` and record them.

## Implementation notes

- Files: the two content pages, `layouts/audience.html`, the footer Learn group, the four FAQ answers, the prose log and `docs/placeholders.md`.
- The layout deliberately omits `navigation/navigation-article.html`, which belongs to `/info/library/`; reusing `single.html` would have added a “Back to the Library” link to both pages.
- `data-pagefind-body` is on the article so both pages are searchable; Pagefind picks them up on the next index build.
- The pages are `indexable` (no `noindex`) and enter the sitemap automatically.
- The `starting` claim “Pay once; there is no subscription and no extra license to buy” follows the existing store promise; the licensing answer links to the Teachers faction rather than restating the legal terms.

## Owner approval

- Approved by: Tiamo Pastoor
- Date: 2026-11-24
- Notes: Requested directly in conversation: “Create the audience pages (for-teachers and for-parents).” Copy remains pending owner review in the prose log.
