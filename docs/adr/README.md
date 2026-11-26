# Architectural Decision Records

Short, dated records of decisions the owner may want to revisit. They explain **why** a choice was made, what it costs, and how to undo it.

The process and triggers are in [docs/agents/60-decisions-and-adrs.md](../agents/60-decisions-and-adrs.md). The template is [0000-template.md](0000-template.md).

## Statuses

- **Proposed** — written, awaiting owner approval.
- **Accepted** — approved and implemented (or in progress).
- **Rejected** — considered and declined; keep the reasoning.
- **Superseded by ADR NNNN** — replaced; keep the history.
- **Deprecated** — no longer relevant.

## Index

| ADR | Title | Status | Date | Owner gate |
| --- | --- | --- | --- | --- |
| [0001](0001-frontend-stack.md) | Vanilla TypeScript + Web Components | Accepted | 2026-11-23 | D1 (M01) |
| [0002](0002-design-direction.md) | Design direction and style tile | Accepted | 2026-11-23 | D2 (M02) |
| [0003](0003-character-cast.md) | Approved character cast and roles | Accepted | 2026-11-23 | D3 (M01) |
| [0004](0004-tooling.md) | Pinned Pagefind, link checker, Lighthouse/axe | Accepted | 2026-11-23 | D4 (M01) |
| [0005](0005-store-timing.md) | Store stays closed during the build (interim) | Accepted | 2026-11-23 | D5 (M01) |
| [0006](0006-staff-banner-click-only-audio.md) | Staff-banner audio is click-only with no visible mute control | Superseded by 0018 | 2026-11-24 | Owner (M04) |
| [0007](0007-deeper-surface-and-anchored-cast.md) | Deeper dark surface, display scale and anchored cast | Accepted; character placement superseded by 0008 | 2026-11-24 | Owner (M05 revision) |
| [0008](0008-character-speech-bubbles.md) | Character speech bubbles and optional edge lean | Superseded by 0009 | 2026-11-24 | Owner (M05 revision) |
| [0009](0009-responsive-borderless-character-bubbles.md) | Responsive, borderless character bubbles | Accepted | 2026-11-24 | Owner (M05 revision) |
| [0010](0010-seeded-spark-footer-transition.md) | Seeded spark footer transition and staff finale | Superseded by 0011; staff finale retained | 2026-11-24 | Owner (M05 shell revision) |
| [0011](0011-spark-transitions-and-transparent-header.md) | Long footer dissolve, short top fallout and transparent header | Accepted; footer field superseded by 0012, then 0013 | 2026-11-24 | Owner (M05 shell revision) |
| [0012](0012-lattice-footer-dither-background-layer.md) | Lattice footer dither as a background layer | Accepted; footer field superseded by 0013 | 2026-11-24 | Owner (M05 shell revision) |
| [0013](0013-hard-edged-footer-field.md) | Hard-edged sparkle dither into the footer | Accepted | 2026-11-24 | Owner (M05 shell revision) |
| [0014](0014-partial-localization.md) | Partial (per-page) Dutch localization | Accepted | 2026-11-24 | M10 |
| [0015](0015-audience-pages.md) | Audience landing pages for teachers and parents | Accepted | 2026-11-24 | M10 |
| [0016](0016-performance-budget-misses.md) | Font subsetting and image compression (supersedes ADR 0004's no-subsetting rule) | Accepted; image parameters and output-size exception superseded by 0017 | 2026-11-25 | Owner (M11) |
| [0017](0017-960px-masters-and-video-reencode.md) | 960 px image masters at quality 80, a video re-encode, and the closed M11 output budget | Accepted | 2026-11-25 | Owner (M11) |
| [0018](0018-staff-banner-sound-control.md) | Staff-banner sound gets a visible mute control | Accepted | 2026-11-25 | Owner (M12) |
| [0019](0019-video-first-media-and-hover-previews.md) | Video-first product media, card hover previews and captions | Accepted | 2026-11-25 | Owner (M12 follow-up) |
| [0020](0020-commerce-provider-module.md) | Commerce is a swappable provider module | Accepted | 2026-11-25 | Owner (M13) |
| [0021](0021-seasonal-themes.md) | Seasonal themes as a client-side calendar | Accepted | 2026-11-25 | Owner (direct request) |
| [0022](0022-header-search-breadcrumbs-and-card-shape.md) | Header search, breadcrumbs under the banner, and image-shaped product cards | Accepted | 2026-11-26 | Owner (direct request) |
| [0023](0023-two-narrow-overlays-and-footer-promise.md) | Separate narrow-screen Factions and Menu overlays, cart total on the menu button, promise section in the footer flow | Accepted | 2026-11-26 | Owner (direct request) |
| [0024](0024-playwright-visual-audits.md) | Playwright geometry and visual audits | Accepted | 2026-11-26 | Owner (direct request) |
| [0025](0025-catalogue-page.md) | Filterable catalogue at `/catalogue/` | Accepted; facet set and rendering superseded by 0026 | 2026-11-26 | Owner (direct request) |
| [0026](0026-format-facet-and-incremental-catalogue.md) | Format facet, incremental catalogue loading and a header entry | Accepted | 2026-11-26 | Owner (direct request) |

The plan's expected decisions (D1–D5) are listed in the [decision log](../agents/60-decisions-and-adrs.md#6-decision-log). ADR 0002 records the owner's choice of **B — Storybook Parchment**. Do not pre-fill an ADR with a decision the owner has not made; create it as **Proposed** with options and a recommendation.

## Rules

- One decision per ADR.
- Number sequentially; never reuse or delete.
- An accepted ADR is not edited to change the decision; write a new one and supersede it.
- Record the ADR number in the milestone handoff.
- Do not use an ADR to expand a milestone's scope.
- If no decision is recorded, the default is **no** for new dependencies, new prose beyond the milestone, and production changes.
