# ADR 0021 — Seasonal themes are a client-side calendar, not a build or a library

- **Status:** Accepted
- **Date:** 2026-11-25
- **Decision owner:** Tiamo Pastoor
- **Milestone:** Owner request (outside the numbered milestones)
- **Related:** `website/data/seasons.toml`, `assets/js/seasonal-theme.ts`, `assets/sass/_seasons.scss`, `layouts/_partials/views/seasonal-theme.html`, STYLES.md §3.5

## Context

The owner asked for the store to change a little with the seasons and holidays:
subtle snow, spring flowers, a colour shift, and an emoji with a short message
("🎃 Happy Halloween!"), for every occasion where a clear theme makes sense.

The site is static and is not rebuilt on a schedule: a Hugo build can be weeks
old, so the date cannot be decided at build time. A server has no say either.
The check has to happen in the browser, and it has to stay small on the ~360
days it finds nothing — [shared contract](../../roadmap/shared-contract.md) §7
caps JS at 60 KB per content page and forbids third-party scripts.

Two existing rules collide with the request:

- "No infinite decorative animation" (contract §8, code conventions §3.6).
  Falling snow is continuous by nature.
- "Do not introduce a new colour family without an ADR and an owner-approved
  style tile" (STYLES.md §3.4).

The owner's direct request outranks both, and this ADR records the exception.

## Decision

Seasonal themes are a **data-driven calendar checked in the browser**.

- `website/data/seasons.toml` holds one entry per occasion: an id, an inclusive
  month-day window, an effect name, an emoji and an i18n key for the greeting.
  Windows recur yearly; overlaps are resolved by order, with the two narrow
  windows (Easter, Mother's/Father's Day) above the seasons they sit inside. A
  window may wrap across New Year.
- `assets/js/seasonal-theme.ts` (loaded with the global bundle; one small
  module) reads the calendar from inert `<template>` elements rendered by
  `views/seasonal-theme.html`, compares the visitor's local date, and stops. If
  a window is open it writes `data-season="<id>"` to `<html>`, appends a small
  greeting chip and builds the particles.
- **Colour:** a season rotates `--surface-hue` only, plus one `--season-accent`
  for the chip edge and the particles. `--hue` and the Faction accents do not
  move, so the nine Faction identities survive the season. The palette keeps the
  lightness/chroma recipes already measured in `_themes.scss`.
- **Effects:** six CSS-only variants — `snow`, `petals`, `hearts`, `leaves`,
  `sparks`, `motes` — share one fall keyframe. At most 18 particles (10 below
  640 px) are created, only while a season is active, are `aria-hidden`, sit
  behind `main` and are never built at all under `prefers-reduced-motion`.
- **Greeting:** a fixed chip in the bottom-left corner with the emoji and one
  short line; a close button dismisses it for the session (`sessionStorage`,
  wrapped in `try/catch`). Its text is localized through `website/i18n/`. The
  emoji and message are one link to the season's `spell` term — the tag promos
  use to pick products — resolved from `seasons.toml`'s `spell` field, with the
  default site as the fallback because the Dutch edition has no catalogue
  terms. A season without a matching term stays plain text.
- No new dependency, no third-party script, no network request, no build step.

## Consequences

### Positive

- Seasonal delight with a tiny, bounded cost: one date comparison on a normal
  day; the palette CSS is a few hundred bytes gzipped, and the particle DOM
  exists only during a window.
- The owner edits dates, greetings and effects in one TOML file; the module and
  the CSS never need touching to retune the calendar.
- Faction colour-coding survives; a season tints the paper rather than replacing
  the page identity.
- Full no-JS fallback: no chip, no particles, no tint, and nothing missing.
- Print hides both additions; the text and structure do not change.

### Negative / costs

- Continuous ambient particles are an accepted exception to the
  "no infinite decorative animation" rule. They are low-density, behind the
  content, and absent under reduced motion.
- Every page carries the calendar (13 entries of inert HTML) and one small
  module even when no window is open.
- The visible greeting is new public prose and stays `pending` in the prose log
  until the owner reviews it.

### Risks

- The hue rotation changes the paper tint for every Faction during a window.
  Because lightness and chroma are unchanged, the measured contrast bands in
  STYLES.md §3 still apply; the decorative chip edge is not a contrast boundary.
- A future theme id without a palette in `_seasons.scss` renders the chip border
  with the fallback `--border`; the particles stay unstyled. Both degrade
  quietly rather than break.
- `sessionStorage` is unavailable in some private modes; the dismissal then
  lasts only for the current page.

## Alternatives considered

| Alternative | Why not |
| --- | --- |
| Decide the season at build time in Hugo | The build can be weeks old; a Halloween theme would linger into December until the next deploy. |
| A snow/confetti library | A new dependency, more bytes on every page, and a third party the contract forbids. |
| Canvas or WebGL weather | Larger code, continuous CPU work, and a repaint surface for 10–18 decorative shapes. |
| One bundled stylesheet per season, injected on demand | A second stylesheet entry and a second request; the palette and effects are small enough to ship once. |
| A permanent user setting for themes | The brief is a seasonal surprise, not a second appearance mode; the existing light/dark/contrast picker stays the only stored choice. |

## Rollback

Delete the `views/seasonal-theme.html` partial call in `baseof.html`, the
`loadSeasonalTheme()` call in `assets/js/index.ts`, `_seasons.scss` and its
`@use` in `main.scss`, the JS module and `data/seasons.toml`. Nothing else
depends on them; the i18n keys and the prose-log rows can stay or go.

## Implementation notes

- Calendar: `website/data/seasons.toml` (13 windows, checked in order).
- Partial: `website/themes/thewaywardmelody-v2/layouts/_partials/views/seasonal-theme.html`.
- Module: `website/themes/thewaywardmelody-v2/assets/js/seasonal-theme.ts`.
- Styles: `website/themes/thewaywardmelody-v2/assets/sass/_seasons.scss`,
  imported after `_themes.scss`.
- Greetings: `website/i18n/en.toml`, `website/i18n/nl.toml` (`seasonal_*`,
  `seasonal_dismiss`).
- Review: `?season=<id>` on any page previews one window and `?season=off`
  suppresses the seasonal layer; unknown values fall back to today's date.
- `seasons.toml` is the only place the windows (and each season's `spell`) are
  stored; STYLES.md points at it instead of repeating them. `promo.toml` keeps its own merchandising
  windows, which intentionally differ from the ambient calendar.
- Print: `_print.scss` hides `.seasonal-badge` and `.seasonal-effects`.
- Verified with a real Hugo build and `--printI18nWarnings`; no browser matrix
  was run for this record.

## Owner approval

- Approved by: Tiamo Pastoor
- Date: 2026-11-25
- Notes: Direct request in the 2026-11-25 session ("STYLE IMPROVEMENT: ADD
  DYNAMIC THEMING"), including the explicit call for falling snow, flowers,
  colour shifts and emoji messages.
