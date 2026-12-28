# Roadmap — Version 2

The Version 2 plan is complete and implemented. Every milestone is Done; the remaining owner, live-site and human-review actions are in the [launch sign-off](docs/qa/launch-signoff.md).

Start with the [shared contract](roadmap/shared-contract.md). Every milestone assumes it.

## Start here

| Document | What it is |
| --- | --- |
| [Shared contract](roadmap/shared-contract.md) | Non-negotiable architecture, coding, content, design and safety rules for every milestone. |
| [AGENTS.md](AGENTS.md) | Master index for agents: required reading, workflow, conventions, verification, decisions. |
| [STYLES.md](STYLES.md) | The enforced visual style guide: tokens, typography, utilities, components, imagery, motion. |
| [VOICE.md](VOICE.md) | The enforced writing guide: Tiamo's voice, vocabulary, product verse, SEO copy, placeholder rules. |
| [Launch sign-off](docs/qa/launch-signoff.md) | The single owner checklist for launch, content, commerce, accessibility and post-launch decisions. |
| [Launch checklist](docs/qa/launch-checklist.md) | The repository build, route, link and quality record for the V2 cutover. |

## Milestones

### Phase 1 — Foundations

| # | Milestone | Depends on | Status |
| --- | --- | --- | --- |
| 01 | [Foundations, Guardrails & Decisions](roadmap/milestone-01-foundations.md) | — | Done |
| 02 | [Design System & Theme Shell](roadmap/milestone-02-design-system.md) | 01 | Done — direction B (Storybook Parchment) |
| 03 | [Theme Feature Parity](roadmap/milestone-03-theme-parity.md) | 02 | Done — `/index.csv` → M09 |

### Phase 2 — The Version 2 Experience

| # | Milestone | Depends on | Status |
| --- | --- | --- | --- |
| 04 | [Music Staff Banner Engine](roadmap/milestone-04-staff-banner.md) | 02, 03 | Done |
| 05 | [Characters & Brand System](roadmap/milestone-05-characters.md) | 02 | Done |
| 06 | [Home Page Experience](roadmap/milestone-06-home-page.md) | 03, 04, 05 | Done |
| 07 | [Navigation, Search & UX](roadmap/milestone-07-navigation-ux.md) | 03 | Done |
| 08 | [Product & Catalog Experience](roadmap/milestone-08-product-experience.md) | 03 | Done |
| 09 | [Technical SEO & Structured Data](roadmap/milestone-09-technical-seo.md) | 03 | Done |
| 10 | [Marketing, Copy & Landing Pages](roadmap/milestone-10-marketing-copy.md) | 06, 07, 09 | Done |

### Phase 3 — Quality, Store & Launch

| # | Milestone | Depends on | Status |
| --- | --- | --- | --- |
| 11 | [Performance Engineering](roadmap/milestone-11-performance.md) | 03, 04, 10 | Done — fonts subset (433 → 146 KB), images 145.0 → 76.4 MiB, video 26.0 → 22.7 MiB (ADR 0017) |
| 12 | [Accessibility & Progressive Enhancement](roadmap/milestone-12-accessibility.md) | 03, 06, 07, 08 | Done |
| 13 | [Store & Snipcart Readiness](roadmap/milestone-13-store-snipcart.md) | 03, 08 | Done — commerce isolated as a swappable provider module (ADR 0020) |
| 14 | [QA, Cutover & Launch](roadmap/milestone-14-qa-launch.md) | All milestones | Done |

### Phase 4 — Localization (after launch)

| # | Milestone | Depends on | Status |
| --- | --- | --- | --- |
| 15 | [Localization (English and Dutch)](roadmap/milestone-15-localization.md) | 10, 14 | Done |

## Dynamic / Post-Release To-Do

For a dynamic to-do list with small tasks and updates, post-release and not major milestones, see the informal [todo.md](./todo.md)

## Supporting documents

| Document | What it is |
| --- | --- |
| [Milestone template](roadmap/milestone-template.md) | The required shape of every milestone file. |
| [ADR index](docs/adr/README.md) | Architectural Decision Records: when they are required and how to write one. |
| [ADR template](docs/adr/0000-template.md) | Copy this for every new decision. |
| [Prose change log](docs/editorial/prose-log.md) | Every sentence an agent adds or changes, for owner review. |
| [Commerce review](docs/commerce-review.md) | Physical goods, merchandise, bundles and offer support: gaps, priorities and owner decisions (2026-11-25). |
| [Original V2 notes](todo-v1-to-v2.md) | The raw wishlist; already threaded into the milestones above. |
| [Repository README](README.md) | What the store is and how the site is structured. |
