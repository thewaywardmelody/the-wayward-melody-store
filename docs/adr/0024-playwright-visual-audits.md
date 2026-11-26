# ADR 0024 — Playwright geometry and visual audits

- **Status:** Accepted
- **Date:** 2026-11-26
- **Decision owner:** Tiamo Pastoor
- **Milestone:** Owner request (outside the numbered milestones)
- **Related:** `scripts/visual-audit.ts`, `scripts/style-audit.ts`, [Visual review](../agents/80-visual-review.md), [Verification](../agents/50-verification.md), [STYLES.md](../../STYLES.md)

## Context

The footer and product-card regressions were not build failures. The templates
ran, the CSS parsed and the static audit saw the classes, but the rendered
geometry was wrong: footer links were centred on phones while their headings
were left-aligned, icons were hidden, and a card that had been fixed once came
back as a full-width banner. Every check depended on a person opening a browser,
resizing it and measuring by eye. That is how the same class of bug survived a
"sweep".

The owner asked for Playwright and for as much of the visual review as possible
to be automated. The site is a static Hugo build with no Node runtime, so the
tool has to fit Bun and run against the built output, not a dev server.

## Decision

**Playwright is a pinned dev dependency at the repository root.**
`package.json` pins `playwright` to `1.65.1`; `bun.lock` records it. Chromium is
downloaded outside the repository into the machine's Playwright cache. Nothing
in `website/` or the deployed site depends on it.

**`scripts/visual-audit.ts` is the browser gate.** It serves the built site from
a random loopback port with `Bun.serve`, opens Chromium, and checks five pages
(home, a Faction listing, a charm listing, the library and the Dutch home) at
1440, 768 and 360 in light mode, plus the Faction listing in dark mode. It
asserts:

- each footer column's heading, icon and text share the column's left edge;
- every sitemap and quick-links link has a visible icon;
- the sitemap keeps four groups, the ten restored favourites and four populated
  quick-links groups;
- footer link font and row pitch match across columns;
- a horizontal card is about 50rem wide at desktop, split 50/50 between media
  and body, with no row-stretch and `object-fit: contain`;
- below 960px a horizontal card is one normal column and stacks;
- vertical card media is full-bleed inside the card border;
- the page cannot actually be scrolled horizontally;
- no image in the page failed to load.

It writes viewport screenshots and a footer screenshot to `_gen/visual/`. The
directory is generated and gitignored. The script exits non-zero on a failed
check, so it can sit beside `scripts/style-audit.ts` in a release gate.

**The audit is geometry, not pixel comparison.** It does not keep a golden-image
baseline, run axe/Lighthouse, or claim accessibility conformance. A human still
looks at the screenshots for colour, contrast, illustration quality and prose.
The automation's job is to make the structural claims (alignment, width, split,
overflow, presence) cheap and repeatable.

## Consequences

- The first checkout on a new machine needs `bun install` and
  `bunx playwright install chromium`. Both are development-only; neither is
  part of `scripts/build.sh` or the Cloudflare Pages build.
- The audit launches a real browser and takes tens of seconds; it is a
  pre-handoff gate, not a watch-mode tool.
- Screenshots are evidence, not a baseline. A deliberate redesign updates the
  checks and the screenshots together; a pixel diff would need an approved
  baseline directory and a review workflow that the project does not have.
- `_gen/visual/` can grow. It is ignored and can be deleted with the rest of
  `_gen/` at any time.
- The checks encode the current owner-approved shape (50rem horizontal card,
  four footer columns). A later design change must update the audit; otherwise
  it correctly fails.

## Alternatives considered

| Alternative | Why not |
| --- | --- |
| Keep the manual review only | It already missed the same regressions twice and leaves no repeatable evidence. |
| Pixel-diff screenshots | Needs an approved baseline, tolerates harmless antialiasing noise poorly, and still cannot explain a layout failure. |
| Cypress or a hosted visual service | Adds a larger stack or an external account for checks that need only Chromium and geometry. |
| Happy DOM / jsdom | No layout engine, so it cannot measure the things that broke. |

## Undo

Delete `scripts/visual-audit.ts`, the `audit:visual` script and the `playwright`
dev dependency, then run `bun install` to refresh the lockfile. No content,
template or deployment path depends on the audit.