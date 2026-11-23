# Milestone 02 — Design System & Theme Shell

| | |
| --- | --- |
| Status | Done — direction B (Storybook Parchment) signed off |
| Depends on | 01 |
| Blocks | 03, 04, 05, 06, 07, 08, 09, 10, 11, 12, 13, 14 |
| Owner decisions | D2 design direction (style tile approval) |
| Primary files | `website/themes/thewaywardmelody-v2/`, `website/hugo.v2.toml`, `website/content/dev/` |
| Contract | [shared-contract.md](shared-contract.md) · [STYLES.md](../STYLES.md) |

## 1. Outcome

A new Hugo theme that renders a real, reviewable design language — tokens, typography, layout, base templates, core components and a style tile — **beside** the live theme. The live site is unchanged.

At the end of this milestone:

- `website/themes/thewaywardmelody-v2/` exists and builds.
- The V2 theme can be previewed with one config overlay command.
- Astral Flourish is loaded and used for display headings.
- The Faction colour system, light/dark modes and utility grammar survive.
- A draft-only style tile page demonstrates the direction at desktop and mobile widths.
- The owner has chosen and signed off on a direction.

## 2. Scope

### In scope

- New theme directory, `theme.toml`, config overlay.
- SCSS architecture and tokens.
- Font loading (Astral Flourish + existing Lora/Signika/IBM Plex Mono).
- Base templates: `baseof`, `head`, `foot`, skip link, minimal header/footer placeholders.
- Core components: buttons, cards, metadata chips, foldables, badges, character shell, staff-banner shell.
- Utility layer ported from V1 with documented additions.
- A draft-only style tile.
- Light/dark mode without flash of wrong theme.

### Out of scope

- Porting every page template (M03).
- The real staff banner animation (M04).
- Character placements and copy (M05).
- Content changes, SEO changes, performance optimisation, store changes.
- Switching the default theme.
- Deleting old assets.

## 3. Preconditions

- M01 complete; D1 and D2 brief approved; D4 tooling answered.
- No new dependency is required. If the chosen stack (D1) is Svelte/Solid, stop and complete the integration ADR first.
- `design/version-2-refresh/astral-flourish.woff2` exists and is readable.
- The owner has 30–60 minutes for a style-tile review.

## 4. Theme skeleton

Create:

```
website/themes/thewaywardmelody-v2/
  theme.toml
  archetypes/                  (only if needed; keep empty otherwise)
  assets/
    sass/
      main.scss
      _tokens.scss
      _themes.scss
      _reset.scss
      _base.scss
      _layout.scss
      _utilities.scss
      _components.scss
      _motion.scss
      _print.scss
    js/
      index.ts
  layouts/
    _partials/
      head.html
      foot.html
      skip-link.html
      navigation/header.html      (minimal shell in this milestone)
      navigation/footer.html      (minimal shell in this milestone)
    baseof.html
    styleguide/single.html        (draft-only demo)
  static/
    css/fonts/                    (copied font files)
    css/                          (icons, textures, logos copied from V1 as needed)
  theme.toml
```

`theme.toml`:

```toml
name = "The Wayward Melody V2"
description = "Cozy Astral theme for The Wayward Melody."
min_version = "0.153.0"

[author]
  name = "Tiamo Pastoor"
```

Config overlay `website/hugo.v2.toml`:

```toml
theme = "thewaywardmelody-v2"

[params]
  themeVersion = "v2"
```

Preview:

```bash
cd website
hugo server --config hugo.toml,hugo.v2.toml --buildDrafts --disableFastRender
```

Default build (live theme) must remain unchanged:

```bash
hugo --gc --minify
```

Do not modify the `theme` line in `hugo.toml` until M14.

## 5. Fonts

Copy, do not move or modify:

- `design/version-2-refresh/astral-flourish.woff2` → `static/css/fonts/AstralFlourish.woff2`
- the existing Lora regular/bold/italic WOFF2 files;
- Signika Negative regular/bold;
- IBM Plex Mono medium italic (only if code is used on public pages).

Add `@font-face` rules with `font-display: swap`. Preload only the heading font if it is used above the fold; do not preload every weight.

Heading stack:

```scss
$font-family-heading: "Astral Flourish", Georgia, "Times New Roman", serif;
```

Keep the existing family names for body/accent/code. Do not switch body fonts without ADR.

**Glyph check:** on the style tile, render this string in Astral Flourish:

```
Aa Bb Cc Dd Ee Ff Gg Hh Ii Jj Kk Ll Mm Nn Oo Pp Qq Rr Ss Tt Uu Vv Ww Xx Yy Zz
0123456789 € & “ ” ‘ ’ – — … é ü ï ç ñ
```

If a glyph is missing or malformed, use Lora for that string or ask the owner for a complete font. Do not fake italics or bold with synthesised weights; Astral Flourish is a single display face.

## 6. Tokens

Implement the tiers from [STYLES.md](../STYLES.md) §2–§5.

### 6.1 `_tokens.scss`

- Base palette: ink, parchment, gold, star.
- Faction hue variables: info/general 280, explorers 240, sneakpeeks 160, teachers 80, quizmasters 40, puzzlepages 320, runaways 0, gamiverses 200, magimerchants 120.
- Spacing: `xxxs .1rem`, `xxs .15rem`, `xs .4rem`, `s .66rem`, `m 1rem`, `l 2rem`, `xl 3.33rem`, `xxl 5rem`, `xxxl 8rem`.
- Breakpoints: 160, 380, 640, 960, 1280.
- Durations: .1s, .2s, .3s.
- Radii and type scale.
- Semantic tokens mapped per mode.

### 6.2 `_themes.scss`

For each Faction, set the hue and derive the seven colours. Keep the V1 light/dark symmetry (see STYLES §3.1) unless the style tile demonstrates a better curve that still passes contrast.

Also keep:

- `.theme-*` classes on `<body>`;
- level colour classes `block-level-1` … `block-level-6`;
- `.light-mode` / `.dark-mode` on `<html>` (not just body) so the pre-paint script can set it.

### 6.3 Compatibility aliases

Map the V1 names (`--color-light-xx`, `--color-dark-x`, etc.) to the V2 semantic tokens. This lets M03 port templates without rewriting every class. New code uses semantic names.

## 7. SCSS structure

`main.scss`:

```scss
@use "tokens" as *;
@use "themes";
@use "reset";
@use "base";
@use "layout";
@use "components";
@use "utilities";
@use "motion";
@use "print";

@layer reset, tokens, base, layout, components, utilities, motion, overrides;
```

Rules:

- Declare the layer order once, at the top, before any `@layer` blocks.
- Tokens are emitted in `:root` and mode/Faction scopes, not repeated in components.
- No raw colour in `_components.scss` or `_utilities.scss`.
- Keep the V1 utility class names where they already exist. Add new ones only with a documented need.
- The V1 `height-*` utilities are odd multiples of the spacing scale. If V2 changes them, provide a mapping table in `STYLES.md` and update every use.
- No `!important`, no ID selectors, no nesting deeper than three.

## 8. Base templates

### 8.1 `baseof.html`

Required:

- `<!DOCTYPE html>`, `<html lang="en">`;
- pre-paint theme script in `<head>` (see §8.3);
- `{{ partial "head.html" . }}`;
- `<body class="theme-{{ $section }} background-texture">`;
- skip link as the first focusable element;
- semantic `<header>`, `<main id="main">`, `<footer>`;
- Snipcart partial;
- one `<h1>` per page (banner or page title, never both);
- `{{ partialCached "foot.html" . }}` only if the output is truly global.

### 8.2 `head.html`

Start from the V1 head, but:

- keep the canonical URL and title logic;
- load the compiled, fingerprinted CSS (`resources.Fingerprint`) instead of a raw `RelPermalink`;
- preload the heading font only;
- add `<meta name="robots" content="noindex">` for drafts, the styleguide and `/dev/`;
- do not add the full SEO/OG/schema pass yet (M09); preserve what exists so pages do not regress.

### 8.3 Light/dark without flash

Put this tiny script in `<head>` (the only inline script allowed in this milestone):

```html
<script>
try {
  document.documentElement.classList.add(
    localStorage.getItem("light-mode") === "true" ? "light-mode" : "dark-mode"
  );
} catch (error) {
  document.documentElement.classList.add("dark-mode");
}
</script>
```

CSS selectors that used `.light-mode .icon` still work because `<html>` is an ancestor. The body may also carry a mode class for compatibility, but the source of truth is `<html>`.

The toggle button in the footer is ported in M03/M07. For the style tile, include a working toggle.

### 8.4 `foot.html`

One bundled `index.ts` entry, `defer`, minified, fingerprinted. Do not include page-specific bundles yet.

## 9. Components to build now

Build only the shells needed for the style tile and M03:

| Component | Required classes / hooks | Notes |
| --- | --- | --- |
| Button | `.button`, `.button-size-m`, `.button-size-l` | Primary/secondary variants via tokens. |
| Card | `.card`, `.card-raised` | Generic shell; product card comes in M03. |
| Metadata chip | `.metadata-item` | Icon + label + value; hover/focus. |
| Foldable | `.section-foldable`, `[data-folded]` | Accessible `<button>` shell; JS in M03/M12. |
| Badge | `.badge`, `.badge-free`, `.badge-new`, `.badge-level-*` | Text always present. |
| Character shell | `.character`, `.character-size-*` | Placeholder image until M05. |
| Staff shell | `.staff-banner`, `.staff-banner-title` | Static SVG placeholder until M04. |
| Skip link | `.skip-link` | Visible on focus. |
| Input | `.input` | Used by search/Helpful Hat later. |

Do not port the full product page, carousel, variant picker or Helpful Hat here. M03 owns parity.

## 10. Style tile

Create `website/content/dev/styleguide/index.md`:

```markdown
---
title: "V2 Style Tile"
type: "styleguide"
draft: true
sitemap:
  disable: true
---

Style tile for owner review. Not part of the public site.
```

Create `layouts/styleguide/single.html` that renders:

1. **Direction statement** — 3 bullets: cozy, magical, usable.
2. **Typography** — Astral display specimen, Lora body specimen, Signika labels, glyph test string, sizes h1–h4, link and italic examples.
3. **Colour** — base palette swatches; each Faction in dark and light; level badges 1–6; contrast pairs.
4. **Buttons and chips** — primary, secondary, disabled, metadata chip, badge.
5. **Surfaces** — card, raised card, folded section, paper border sample, grain sample.
6. **Header sample** — static staff SVG + title + subtitle + character placeholder.
7. **Product card sample** — one real product summary, restyled (reuse the V1 partial if possible, otherwise a static sample).
8. **Footer/header sample** — navigation and footer shells.
9. **Motion sample** — one button hover and one entrance; a reduced-motion note.
10. **Mobile preview note** — what changes at 360px.

Add a theme toggle and a dark/light side-by-side comparison.

The style tile must be excluded from production. Guard the template with `{{ if not hugo.IsProduction }}` and keep `draft: true`; add `noindex` in `head.html`.

### 10.1 Three directions to show

Build the tile so the same content can be viewed in three variants (a query parameter or three sections is fine; do not build three themes):

| Direction | Palette | Type feel | Character |
| --- | --- | --- | --- |
| **A. Cozy Astral** (recommended) | Ink night, parchment, gold; Faction accents | Astral display + Lora body; generous space | Warm, elegant, magical, adult-friendly |
| B. Storybook Parchment | Warmer paper, softer ink, more texture | Astral + Lora; heavier borders, hand-drawn feel | Cozy, child-friendly, slightly rustic |
| C. Modern Academy | Neutral ink/cream, restrained accents | Astral + Signika; cleaner, less ornament | Clear, teacher-focused, less fantastical |

The owner chooses. Record the choice and the reasons in `docs/adr/0002-design-direction.md`.

## 11. Verification

Build both themes:

```bash
cd website
hugo --gc --minify --destination ../_gen/v1-check
hugo --config hugo.toml,hugo.v2.toml --gc --minify --buildDrafts --destination ../_gen/v2-check
```

Expected: both exit 0. The V1 output must be byte-comparable in page count to the M01 baseline; the V2 output contains the style tile and the shell pages.

Run the V2 preview:

```bash
hugo server --config hugo.toml,hugo.v2.toml --buildDrafts --disableFastRender
```

Check:

- style tile at `/dev/styleguide/`;
- theme toggle without flash;
- fonts load (network panel; no 404);
- Astral glyph test;
- contrast in every Faction;
- 360px, 768px, 1440px;
- keyboard focus and skip link;
- no console errors.

## 12. Acceptance criteria

- [x] The V2 theme directory exists and builds with the config overlay.
- [x] The default `hugo` build is unchanged and still uses the old theme.
- [x] Astral Flourish is used for display headings and the glyph test passes, or the fallback is documented.
- [x] The token architecture is documented in `STYLES.md` and implemented with no raw colours in components.
- [x] All nine Faction themes work in dark and light mode.
- [x] The style tile renders at 360/768/1440 with no overflow.
- [x] The owner has selected direction A, B or C and signed ADR 0002 (B, 2026-11-23).
- [x] The style tile is excluded from production and marked `noindex`.
- [x] No new dependency was added.
- [x] No content, SEO, store or live-theme behaviour changed.

## 13. Risks and rollback

- **Risk:** Astral Flourish lacks glyphs or is too decorative at small sizes. Mitigation: glyph test, minimum size, Lora fallback, owner review.
- **Risk:** the new palette fails contrast in some Factions. Mitigation: test every Faction pair, adjust lightness/chroma, not hue.
- **Risk:** the style tile drifts into a full page build. Mitigation: one page, one component set, no content port.
- **Rollback:** delete `website/hugo.v2.toml` and the V2 theme directory; the live theme was never changed.

## 14. Handoff notes

```markdown
## Handoff — M02
- Direction chosen / ADR:
- Fonts loaded and checked:
- Tokens implemented:
- Components built:
- Style tile URL:
- Checks run:
- Checks not run and why:
- Placeholders added:
- Next milestone ready? yes/no
```

## 15. Handoff — M02

- **Files added:** `website/hugo.v2.toml`; the complete `website/themes/thewaywardmelody-v2/` theme (`theme.toml`; `assets/sass/` with `_layers`, `_tokens`, `_themes`, `_reset`, `_base`, `_layout`, `_components`, `_utilities`, `_motion`, `_print`, `main`, `styleguide`; `assets/js/index.ts`, `lightDarkMode.ts`, `styleguide.ts`; base and shell layouts; `_shortcodes/` for the nine shortcodes used by content; `_partials/views/staff-*`, `metadata-*`, `double-view`; copied fonts, icon sprites, textures and logos); `website/content/dev/styleguide/index.md`; `docs/adr/0002-design-direction.md`.
- **Files changed:** `ROADMAP.md`, `roadmap/shared-contract.md` (D2 status), `docs/adr/README.md`, `docs/agents/30-code-conventions.md` (layer file), `docs/agents/60-decisions-and-adrs.md` (D2 status), `STYLES.md` (colour, type, spacing and component rules), `docs/editorial/prose-log.md` (two shell-label rows), `docs/placeholders.md` (two internal shells).
- **Files deleted:** none.
- **Owner decisions/ADRs:** D2 is decided: **B — Storybook Parchment**, recorded as **Accepted** in ADR 0002 on 2026-11-23. B is the theme default; A/C remain query-param comparisons on the tile.
- **Owner review changes:** B committed as default; warm neutral surfaces with Faction-tinted raised/sunken surfaces; accent chroma restored to `0.175`; gold actions that turn red velvet on hover; level badges rebuilt from six existing Faction hues with a sheen and glow; heading curls cropped to the visible band and centred; heading rhythm opened up.
- **Review locally:** `cd website && hugo server --config hugo.toml,hugo.v2.toml --buildDrafts`, then open `/dev/styleguide/` (append `?direction=b` or `?direction=c`). The tile is `noindex` and absent from production builds.
- **Checks run and results:**
  - Live theme: `hugo --gc --minify` → exit 0, 966 pages, unchanged; `hugo.toml` still selects `thewaywardmelody`.
  - V2 development build: `hugo --config hugo.toml,hugo.v2.toml --environment development --gc --minify --buildDrafts` → exit 0, 1,077 pages, no warnings.
  - V2 production build: `hugo --config hugo.toml,hugo.v2.toml --gc --minify --panicOnWarning` → exit 0, 965 pages (/dev absent), no warnings. The one-page difference is the intentionally omitted home CSV (M09).
  - Tile: HTTP 200, `noindex, nofollow`, one `<h1>`, 18 faction panels.
  - Fonts: Astral, Lora and Signika load 200. The shipped WOFF2 cmap has 816 codepoints and covers all 77 required glyph-test characters; no fallback needed.
  - Contrast (linear-light WCAG, 9 factions × dark/light): text 14.97–15.79:1; muted 8.53–9.76:1; accents 5.27–12.82:1; level badges 5.70–5.85:1. Light action 4.98:1 and hover 6.54:1; dark action 7.95:1 and hover 5.0:1. All pass 4.5:1 text / 3:1 UI.
  - Widths 360/768/1440: no horizontal page scroll; 16.46 px body text at 360 and a 49.8 px display h1 at 360. The only elements extending past the viewport are inside the scrollable nav row and clipped staff SVG.
  - Theme toggle: switches without reload in both directions; `html` class, `localStorage`, `aria-pressed` and label stay in sync; the pre-paint script precedes the main stylesheet in production head order. Light mode: text 15.66:1, accent 6.84:1.
  - Directions: B is the base/default (2px borders, 1.35rem cards, 9.2rem section rhythm, 0.6 grain); A resolves to 1px/1rem/8rem/0.35 grain; C resolves to 1px/0.5rem/5rem/no grain/no ornaments. B is the no-JS default.
  - Heading geometry: ornaments use the asset's visible 1.2 × 0.62 em band at `top: -0.05em`; h2 top/bottom 3.33/1 rem, h3 2/0.66 rem, prose h2 5 rem.
  - Keyboard: first Tab reaches the visible skip link; Enter moves focus to `<main id="main" tabindex="-1">`.
  - Content integration: charm term page renders 3 double-view nodes and 9 foldable nodes; free-resources renders 6 staff-banner nodes; no unresolved shortcode text.
  - Internal shell links (12) and sample pages (3) return 200.
  - Budgets: main CSS 9.4 KB gzip, tile CSS 2.7 KB gzip, JS 0.6 KB gzip.
- **Checks not run and why:** no screen reader available; no Axe/Lighthouse (M11/M12); Pagefind not exercised because V2's search shell does not load it yet (M07). Visual review was done on the running tile in Chromium, including light/dark and 360 px; it is not a substitute for a screen-reader pass.
- **Known issues/limitations:** foldable toggle behaviour is deliberately deferred to M03/M12, so foldable headers are real expanded buttons but do not collapse yet; the light action's hover intentionally switches to cream text while dark keeps ink, so both states must be re-checked in M03; Snipcart requests `l10n/en-us.json` (404) and falls back to `en.json`, and its default CSS pulls `fonts.bunny.net` — both are existing V1 store behaviour, not introduced here; the V2 preview omits the home CSV until M09.
- **Placeholders added:** `staff-banner-shell` (replaced in M04) and `character-shell` (replaced in M05), both internal shells, not owner asset requests.
- **Prose changes:** no live-site prose changed. New V2 shell microcopy (skip link, footer headings) is logged as pending; the style tile's review copy is dev-only, noindex and excluded from production.
- **Follow-ups (not done here):** delete the tile and A/C overrides after cutover; M03 ports parity and foldable JS; M04 replaces the static staff; M05 wires the real characters; M07/M09 restore search and the CSV.
- **Next milestone ready?** Yes — D2 is recorded and M02 is Done; M03 can start.
