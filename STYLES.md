# STYLES.md — The Wayward Melody Style Guide

**Status:** enforced. Read this before adding a class, colour, font size, spacing value, icon, illustration or animation.

This guide describes the design system that exists today and the V2 evolution of it. V1 values are the baseline; V2 may change values, but only through tokens and only with the V2 theme. Do not "fix" a V1 page to look like V2 before the cutover.

---

## 1. Design character

The store is a **cozy magical educational shop**. It should feel like walking into a warm, slightly strange library where the books are alive and the lessons are games.

Working name for the V2 direction: **Cozy Astral**. The shipped default is **B — Storybook Parchment**. On 2026-11-24 the owner deepened it toward **A — Cozy Astral**: the neutral dark page now uses the old header tone (13% L, 0.038 chroma), the transparent header sits on that page, the footer sits at 9.5%, cards at 18.5%, and the display/spacing scales opened up. B's warm hue, type, borders and shape remain. See ADR 0002's addendum and ADR 0007.

| It is | It is not |
| --- | --- |
| Warm, inviting, quietly confident | Loud, salesy, aggressive |
| Elegant and minimal in layout | Busy, cluttered, collage-like |
| Fantastical in vocabulary and motif | A generic SaaS landing page |
| Bold in silhouette and colour blocks | Gradient soup, glassmorphism, neon |
| Playful for children and adults | Childish, clip-art, cartoonish noise |
| Learned and literary | Stuffy, academic, inaccessible |
| Handcrafted: ink, paper, stars, grain | AI-generated banner landscapes |

The reference sites in the brief (Harry Potter, Discworld, fantasy author sites) are useful for **atmosphere**: dark night skies, warm gold, storybook typography, a sense of place. Educational stores (Teachers Pay Teachers, Miss Jacob's Little Learners) are useful for **clarity**: obvious categories, ages, levels, search, and a path to a lesson. The design must combine the two: magical on the surface, instantly usable underneath.

The inspiration images in `design/inspiration-and-references/` are intentionally busy. Use them for energy and palette ideas, not as layouts to copy.

### 1.1 What must survive V2

- The unique colour coding per Faction.
- The icon system (Factions, Subjects, Charms, metadata).
- The fantasy language: Factions, Charms, Spells, Guardian, Apprentice.
- The warm, human, slightly mischievous tone.
- The handcrafted character art.
- The paper/ink texture and decorative borders.
- The commitment to no ads, no subscriptions, no tracking.

### 1.2 What V2 changes

- **Heading font:** `Astral Flourish` (from `design/version-2-refresh/astral-flourish.woff2`) replaces Gloria for display headings. Body (Lora) and accent (Signika Negative) stay unless the owner approves a new body face.
- **Headers:** the AI banner images are replaced by the generated music-staff header (Milestone 04). Full-bleed, animated in, themed per Faction, quiet behind the title.
- **Space:** more of it. Larger type, shorter measures, fewer competing boxes.
- **Hierarchy:** one clear primary action per section; category and level information visible before the fold on catalog pages.
- **Light mode:** a first-class parchment-and-ink theme, not an inverted afterthought.
- **Characters:** the eight existing characters become a recurring brand system, used deliberately rather than as decoration everywhere.
- **Motion:** restrained, purposeful, reduced-motion-safe.

---

## 2. Token architecture

V2 uses three tiers. Only the first two may contain raw values; components must use semantic tokens.

### 2.1 Tier 1 — primitives

Raw palette, spacing, radii and type values. Defined once in `assets/sass/_tokens.scss`.

```
--ink-950, --ink-900, --ink-800, --ink-700
--parchment-50, --parchment-100, --parchment-200
--gold-300, --gold-400, --gold-500
--hue: 280; --hue-contrast: 220; --surface-hue: 60
--space-xxxs ... --space-xxxl
--radius-xs ... --radius-l
--duration-s, --duration-m, --duration-l
--ease-out, --ease-spring
```

### 2.2 Tier 2 — semantic tokens

Templates and components use these names:

| Token | Meaning |
| --- | --- |
| `--surface` | Page background |
| `--surface-raised` | Cards, folded sections, inset panels |
| `--surface-sunken` | Footer, wells and sunken bands |
| `--text` | Primary text |
| `--text-heading` | Display headings (brighter in dark, darker in light) |
| `--text-muted` | Secondary text, captions, metadata |
| `--text-on-accent` | Text on an accent fill |
| `--accent` | Faction accent (links, active state, small highlights) |
| `--accent-contrast` | Paired Faction accent for highlights and chips |
| `--action` | Primary action fill (warm gold) |
| `--action-hover` | Primary action hover (red velvet) |
| `--action-text` | Text on the primary action |
| `--action-hover-text` | Text on the primary action while hovered |
| `--action-border` | Edge of the primary action |
| `--border` | Decorative and structural borders |
| `--border-strong` | Hover, emphasis and strong dividers |
| `--focus` | Focus ring |
| `--shadow` | Elevation shadow |
| `--character-shadow` | Soft silhouette shadow under character art |
| `--star` | Star/sparkle motif |
| `--staff-line` | Music staff line |
| `--staff-note` | Music note fill |
| `--staff-glow` | Optional note glow |
| `--overlay` | Modal and lightbox scrim |

### 2.3 Tier 3 — compatibility aliases

The V1 utility classes use `--color-light-xx`, `--color-light-x`, `--color-mid`, `--color-dark-x`, `--color-dark-xx`, `--color-accent`, `--color-accent-contrast`. V2 keeps these aliases mapped to the semantic tokens so existing templates keep working during the port:

```
--color-light-xx: var(--text);
--color-light-x: var(--text-muted);
--color-mid: var(--border-strong);
--color-dark-x: var(--surface-raised);
--color-dark-xx: var(--surface);
--color-accent: var(--accent);
--color-accent-contrast: var(--accent-contrast);
```

Do not add new code that depends on the compatibility names; use the semantic names. Remove the aliases only after every template has migrated.

---

## 3. Colour

### 3.1 Faction hues

Every Faction owns a hue. The hue is the identity; the exact lightness and chroma follow the mode.

| Theme class | Faction | Hue |
| --- | --- | --- |
| `.theme-general`, `.theme-info` | General / Info | 280 |
| `.theme-explorers` | Explorers | 240 |
| `.theme-sneakpeeks` | Sneakpeeks | 160 |
| `.theme-teachers` | Teachers | 80 |
| `.theme-quizmasters` | Quizmasters | 40 |
| `.theme-puzzlepages` | Puzzlepages | 320 |
| `.theme-runaways` | Runaways | 0 |
| `.theme-gamiverses` | Gamiverses | 200 |
| `.theme-magimerchants` | Magimerchants | 120 |

V2 separates **surface hue** (`SH`) from **accent hue** (`H`). SH is the Faction hue, except General/Info/dev use a warm 60 so neutral pages stay ink-and-parchment. H is the Faction hue above; `H+60` is the paired contrast accent. This keeps the page atmosphere and the Faction's link colour related but independent.

**Dark mode**

| Token | Value |
| --- | --- |
| surface | `oklch(13% 0.038 SH)` |
| surface-raised | `oklch(18.5% 0.048 SH)` |
| surface-sunken | `oklch(9.5% 0.032 SH)` |
| text | `--parchment-100` |
| text-heading | `--parchment-50` |
| text-muted | `oklch(80% 0.05 82)` |
| accent | `oklch(87% 0.16 H)` |
| accent-contrast | `oklch(87% 0.16 H+60)` |
| border | `oklch(38% 0.075 SH)` |
| border-strong | `oklch(56% 0.095 SH)` |

**Light mode**

| Token | Value |
| --- | --- |
| surface | `oklch(94.5% 0.025 SH)` |
| surface-raised | `oklch(89.5% 0.045 SH)` |
| surface-sunken | `oklch(84.5% 0.055 SH)` |
| text | `oklch(20% 0.04 SH)` |
| text-heading | `oklch(16% 0.04 SH)` |
| text-muted | `oklch(38% 0.05 SH)` |
| accent | `oklch(44% 0.16 H)` |
| accent-contrast | `oklch(44% 0.16 H+60)` |
| border | `oklch(78% 0.05 SH)` |
| border-strong | `oklch(58% 0.085 SH)` |

**High contrast** (opt-in, dark by construction)

| Token | Value |
| --- | --- |
| surface | `oklch(7% 0 0)` |
| surface-raised | `oklch(14% 0 0)` |
| surface-sunken | `oklch(3% 0 0)` |
| text | `oklch(99% 0 0)` |
| text-heading | `oklch(100% 0 0)` |
| text-muted | `oklch(88% 0.02 SH)` |
| accent | `oklch(88% 0.16 H)` |
| accent-contrast | `oklch(88% 0.16 H+60)` |
| border | `oklch(62% 0.06 SH)` |
| border-strong | `oklch(82% 0.07 SH)` |

The third palette exists for readers who need it, so it only has to be legible: measured across all nine Factions, text 20.35:1, headings 20.87:1, muted 14.41–14.68:1, accent 11.72–15.53:1 and the action button 14.10:1. `html.high-contrast` carries it, and the body re-derives it from its Faction hue like the other two modes.

The `0.16` accent chroma stays just below B's original `0.175`, so the nine Factions remain visibly distinct while the darker page feels a little quieter. Surfaces keep the Faction tint instead of collapsing to one neutral. After the deeper-surface revision, measured across all nine Factions and both modes: dark text 16.71–16.95:1, muted 10.64–10.79:1, headings 18.26–18.53:1, accent 11.09–14.42:1; light text 15.33–15.44:1, muted 8.39–8.67:1, headings 16.45–16.56:1; action button 5.01–7.95:1. The regular border is decorative at 1.79–1.92:1; border-strong is 4.13–4.50:1. Later components must re-check.

### 3.2 V2 base palette

Use these as the starting point, then tune on the style tile:

| Primitive | Value | Use |
| --- | --- | --- |
| Ink 950 | `oklch(14% 0.025 55)` | Darkest background |
| Ink 900 | `oklch(18% 0.03 55)` | Dark surface |
| Ink 800 | `oklch(23% 0.035 55)` | Raised dark surface |
| Ink 700 | `oklch(30% 0.04 55)` | Borders, wells |
| Parchment 50 | `oklch(97% 0.015 85)` | Light surface |
| Parchment 100 | `oklch(94% 0.02 85)` | Light raised surface |
| Parchment 200 | `oklch(89% 0.03 85)` | Light borders |
| Gold 300 | `oklch(86% 0.12 85)` | Stars, highlights |
| Gold 400 | `oklch(80% 0.15 85)` | Primary accent in dark mode |
| Gold 500 | `oklch(68% 0.15 85)` | Primary accent in light mode |

The ink/parchment base stays warm and low-chroma. The Faction accents and the gold action provide the colour; gold is reserved for stars, the primary action and key emphasis. Do not paint whole sections gold.

### 3.3 Level colours

Levels share one recipe and walk the existing Faction hues, low to high:

| Level | Hue | Borrowed from |
| --- | --- | --- |
| 1 | 80 | Teachers |
| 2 | 40 | Quizmasters |
| 3 | 0 | Runaways |
| 4 | 320 | Puzzlepages |
| 5 | 280 | General |
| 6 | 240 | Explorers |

Background `oklch(72% 0.14 H)`, text `oklch(28% 0.085 H)`, measured 5.70–5.85:1. A top-left gradient, a radial highlight, an inset rim and a warm outer glow give the badge its sheen without changing the hue. The hues live in `$level-hue` so the badge and the level band cannot drift.

Level badges must always include the number, not just the colour.

### 3.4 Colour rules

- Never use a raw colour in a component. Use a semantic token.
- Never rely on colour alone: pair Faction colour with its icon and name, and level colour with "LEVEL n".
- Body text contrast ≥ 4.5:1; large text and UI boundaries ≥ 3:1. Test every Faction in both modes.
- The accent is for links, active state and small highlights. **Primary buttons use `--action`**, not the Faction accent; hover uses `--action-hover` with `--action-hover-text`. Do not fill large text blocks with either.
- Do not introduce a new colour family without an ADR and an owner-approved style tile.
- The light theme is parchment, not pure white. The dark theme is ink, not pure black.

### 3.5 Seasonal themes

`assets/js/seasonal-theme.ts` reads the calendar in `website/data/seasons.toml` — the single source for the windows, effects, emoji and greeting keys — compares the visitor's local date and, while a window is open, writes `data-season="<id>"` to `<html>`. The palettes live in `assets/sass/_seasons.scss` (ADR 0021). Add, retune or retire a season in that data file; this guide deliberately does not repeat its dates.

Rules:

- A season rotates **`--surface-hue` only**. `--hue` and the Faction accents stay, so a Teachers page in October is still yellow, on warmer paper. `--season-accent` adds one decorative colour for the chip edge and the particles. Never use it for body text or actions.
- The list is checked in order and the first match wins; keep narrow windows above the season they overlap. Windows recur yearly; one may wrap across New Year.
- The greeting is a fixed chip in the bottom-left corner (below the header sheets and the mobile menu), with an emoji and one short line. It only exists with JavaScript, and a close button dismisses it for the session. Greeting text and the dismiss label are localized in `website/i18n/`.
- The emoji and message are one link to the season's `spell` term (`/spell/<spell>/`), the same tag promos use to pick products; the close button stays outside the link. A season with no matching term (back to school today) is plain text. The Dutch edition links to the English shelf, because the catalogue has no Dutch term pages.
- Particles are `aria-hidden`, sit behind `main`, appear only while a season is active and are not built at all under `prefers-reduced-motion`. They are the documented exception to "no infinite decorative animation" (ADR 0021); keep them low-density and out of the reading path.
- Without JavaScript there is no chip, no particle layer and no tint. The page is complete without them.
- `?season=<id>` previews any window on any page and `?season=off` shows the plain page, so a season can be reviewed without waiting for its date.
- Do not add a season to `seasons.toml` without adding its palette to `_seasons.scss` and its greeting to both `website/i18n/` files.

---

## 4. Typography

### 4.1 Families

| Role | V1 | V2 | Notes |
| --- | --- | --- | --- |
| Display / headings | Gloria | **Astral Flourish** | Ornamental; use for h1–h2 and short display lines only. Not for body, labels or long headings. |
| Body | Lora | Lora | Warm serif; regular, bold, italic. |
| Accent / UI labels | Signika Negative | Signika Negative | Bold, compact; metadata, buttons, nav, small caps. |
| Code | IBM Plex Mono | IBM Plex Mono | Medium italic; code snippets only. |

Fallbacks: `"Astral Flourish", Georgia, "Times New Roman", serif` for display; `Lora, Georgia, serif` for body; `"Signika Negative", "Trebuchet MS", sans-serif` for accent; `"IBM Plex Mono", monospace` for code.

Astral Flourish is a display face. Before using it everywhere, verify that it contains the glyphs the site needs: lowercase, uppercase, numerals, `€`, `&`, quotes, apostrophes, dashes, `…`, accented characters used on the site. If a glyph is missing, do not fake it with a different weight; use Lora for that string or ask the owner for a complete font.

### 4.2 Scale

V1 size names (V2 retunes them to the display scale):

| Token | Value | Typical use |
| --- | --- | --- |
| `--size-xxxs` | 0.15rem | Hairline offsets |
| `--size-xxs` | 0.25rem | Small offsets |
| `--size-xs` | 0.5rem | Tight padding |
| `--size-s` | 0.9rem | Small text, metadata |
| `--size-m` | 1.2rem | Base |
| `--size-l` | 2.9rem | h3 |
| `--size-xl` | 4.8rem | h2 |
| `--size-xxl` | 7.2rem | h1 |
| `--size-xxxl` | 8rem | Hero display only |

Body size is fluid: `calc(12px + 0.390625vw)`, with a forced minimum of 16px on small screens. V2 replaces this with `clamp()` so it never drops below 16px:

```
--text-base: clamp(1.05rem, 0.98rem + 0.4vw, 1.2rem);
--text-s: 0.9rem;
--text-l: clamp(1.9rem, 1.5rem + 1.5vw, 2.9rem);
--text-card-title: clamp(1.6rem, 1.35rem + 1vw, 2.4rem);
--text-xl: clamp(2.7rem, 2rem + 3vw, 4.8rem);
--text-xxl: clamp(3.7rem, 2.7rem + 5vw, 7.2rem);
--leading-body: 1.7;
--leading-display: 1.06;
```

Heading rhythm: h1 bottom 1.35rem; h2 top 3.75rem / bottom 1.35rem; h3 top 2.25rem / bottom 0.85rem; h4 top 1.35rem / bottom 0.5rem. A heading that is the first child loses its top margin. Prose h2 top 5.5rem, h3 3.75rem, h4 2.25rem.

The display maximum is 7.2rem against a 1.2rem body: a six-times step. Astral Flourish is optically small and has one weight, so size and the brighter `--text-heading` colour carry the contrast; never synthesise bold. Product-card titles use `--text-card-title` (max 2.4rem) so a long word still fits the narrow card body; page h3s keep the full `--text-l` step.

Heading ornaments use a 1.2em × 0.62em box showing the bottom band of the square asset, then `top: -0.05em`. This centres the visible curl, not the transparent canvas. Do not re-add a square box.

Rules:

- Body measure: 60–75 characters. Use `max-width: 65ch` for prose blocks.
- Line height: 1.7 for body and 1.06 for display. The tighter display leading makes large headings read as a block.
- Do not use Astral Flourish below 24px; its detail disappears.
- Headings are sentence case, not Title Case, unless they are proper nouns.
- Do not use all caps for long strings. Signika Negative all caps is for short labels ("LEVEL 2", "LANGUAGES").
- Italic is used for emphasis, product verse and quoted material; do not italicise entire paragraphs for style.
- Links are underlined in prose (with the accent colour); navigation links are not.

---

## 5. Space, size and shape

V2 spacing scale (the V1 names are kept):

| Token | Value |
| --- | --- |
| `xxxs` | 0.15rem |
| `xxs` | 0.25rem |
| `xs` | 0.5rem |
| `s` | 0.85rem |
| `m` | 1.35rem |
| `l` | 2.25rem |
| `xl` | 3.75rem |
| `xxl` | 5.5rem |
| `xxxl` | 9rem |

Breakpoints: `xs 160px`, `s 380px`, `m 640px`, `l 960px`, `xl 1280px`.

Heights in the current utility set stay at the V1 values (`height-xs` = 4rem, `height-s` = 6.6rem, `height-m` = 10rem, `height-ml` = 15rem, `height-l` = 20rem, `height-xl` = 33.3rem). They are independent of the new spacing scale; do not use them for new layout work.

Shape rules:

- B radii: `xs 0.5rem`, `s 0.85rem`, `m 1.35rem`, `l 2rem`; pills stay 999px. These are softer than A/C on purpose.
- B borders are 2px. Structural borders use `--border`; controls use `--border-strong`. Decorative borders still use `border_pattern_*.webp` with `border-image`.
- Shadows are subtle and warm (`hue 55`), never pure black. Prefer a border + slight elevation over a large shadow.
- Do not use perfect circles for cards; reserve circles for icons, badges and character heads.

---

## 6. Layout

### 6.1 Containers

| Class | Max width | Use |
| --- | --- | --- |
| `.limit-width-xs` | 160px | Tiny labels |
| `.limit-width-s` | 380px | Product cards |
| `.limit-width-m` | 640px | Prose, article body |
| `.limit-width-l` | 960px | Two-column content |
| `.limit-width-xl` | 1280px | Wide product hero, grids |

`.block-column-and-center` is the standard prose block: centred, `max-width: 640px`, margin 1rem. Use it for article text and section intros.

`.block-align-center` is `margin: auto` only; it does not centre text.

### 6.2 Section rhythm

- A page section starts with a full-bleed header (staff banner) or an `<h2>`. Every `h1`/`h2` carries the two curly ornaments automatically; below 640px they are hidden so the text keeps the full measure. `params.headingDecorations = false` in `hugo.toml` turns the pair off site-wide, and `data-heading-ornaments="off"` on a container opts one block out. A heading inside a staff banner is skipped, because the staff is its ornament.
- Section vertical rhythm: `margin-top: var(--section-space)` between major sections (10.35rem in V2), `var(--space-xl)` inside a section. Headings carry their own top space (h2 3.75rem, h3 2.25rem) so a heading never sits tighter to what precedes it than to what follows.
- Alternate surfaces at most twice per page. A page of alternating dark/light bands is noise.
- Do not put a card inside a card inside a card. One raised surface per idea.
- Full-bleed elements are allowed for headers, the home hero and the footer. Content stays inside a container.

### 6.3 Page composition

**Home:** full-bleed staff hero with one clear promise and one primary action; a "what do you want to teach?" picker; the Faction path; one value section; free resources; a Helpful Hat call-to-action; a short FAQ; final CTA. No fake reviews.

**Faction / section page:** staff header with faction icon and title; one-paragraph intro; product grid; pagination; cross-links to levels/subjects/spells.

**Product page:** the same staff banner as every other page, carrying the product name; then the level ribbon hung from the banner's lower edge, with the previous/next spell pager centred beneath it on the same axis; image on the left, metadata/buy box on the right; description and details below; curriculum navigation; related products. The spell pager hides below 640px, where the ribbon needs the space and the level ribbon and curriculum section already link the spells. The name is not repeated below the banner. On mobile, image then facts and buy box then details.

**Article / library:** staff header; breadcrumbs; table of contents; prose measure; related articles.

**Curriculum / philosophy:** staff header; a visual path through the Factions and levels; jump links; level cards; plain-language explanations. Illustrations are registered in `docs/qa/launch-signoff.md`.

**Header:** the site header is transparent and has no structural border: the notice, the Factions fold-out, the utilities, the logo, the primary nav and the spell nav sit directly on the page texture. Product pages move the spell nav under the banner so it shares the level ribbon's centre line. The children are in reading order — Factions, then the language picker, cart and mode picker, then the nav links — with the dreamcatcher pinned to the page centre and the store name in small lowercase letters beneath it. On wide screens `.site-menu` dissolves so those children are the header row itself and the nav takes the right edge; because source order and screen order agree, the tab order never jumps across the header, and there are no `order` overrides. From `$viewport-2xl` (1600px) the written-out header is a single row: Factions and the utilities either side of the centred mark, the nav at the right edge. Its band may grow to 1600px, wider than the 1,280px page container, because Factions plus the utilities need ~1,420px beside the mark once the Dutch cart label is in the row; the band stops growing there so the ends never drift into the gutters of a very wide screen. Below that width — and until the drawer at `$viewport-l` — the written-out header uses two lines: Factions and the utilities either side of the mark, the nav links under them on the right. The equal side columns keep the mark on the page centre whatever the labels do. The store name sits under the mark above `$viewport-xl` and is dropped below it, where the utilities alone need their half of the row. Below `$viewport-l` (960px) the Factions disclosure and the menu button become a matched pair of pill controls either side of the logo, the store name returns where there is room, and both wear the same chevron but open separate full-screen sheets above the page (the header carries `z-index: 40` so no panel can be painted under `main`). The Factions sheet is the native `<details>` panel promoted to the viewport: its own head, close control, faction list and current-faction line, with no navigation links. The menu sheet is `#site-menu`: its head, then cart, the search field, the language and mode pickers as full-width rows, and finally the primary links; the Factions list is not repeated there. The menu button carries `aria-controls="site-menu"` and the live cart total, and only the menu button opens the menu sheet. The panel's cart and field are copies hidden above `$viewport-l`, where the written-out controls return; their ids are suffixed so both forms keep their own labels. Factions, Curriculum, Library, the language picker and the mode picker are native `<details>` disclosures, one open at a time, closed by an outside click or Escape; either open sheet locks the page, and a closed sheet is `display: none` so it takes no room. The language picker lists every language in `hugo.toml` and links to the current page's translation, falling back to that language's home. Curriculum opens Full, The Helpful Hat, the six levels and the six subjects; Library opens the library, the three article collections and the informational pages; both are built from data and taxonomies, so a new level or subject appears without a template change, and both lay out in two columns above 960px. The mode picker names the current mode beside its icon and offers Light, Dark and High contrast; the footer keeps a single button that flips the two plain modes. The notice uses body text and accent links; the cart is a borderless control with a hover surface. There are no hairlines, bands or bordered boxes anywhere in the header: panels are floating sheets with a soft radius and the page shadow, and state is colour plus a typographic underline. A short spark fallout (the top variant of the seeded transition, 6–9rem tall, six jittered rows, denser on narrow screens, the first row cut by the top edge of the page) sits behind the top of the header; pass `fade` to let it end in three footer-coloured rows over a short solid dark line (off by default). The staff banner below remains the first full-bleed band.

**Footer:** one clear sitemap, not four competing link dumps. Keep search, cart, account, light/dark and the legal links. No fake badges. The brand intro is followed by the owner's "We're magic!" promises as a normal centred section with a small "What we promise" kicker, not a fold-out; the promise list keeps its own 42rem measure. The footer has **no top border** and its own `--surface-sunken` surface; the transition into it is made entirely of sparks, with no gradient, bed or mask. The footer variant of the seeded spark transition is a full-bleed background behind the last page sections (`clamp(26rem, 60vh, 48rem)`, pinned to the bottom of `main`, `z-index: -1`), so content runs over it and it adds no flow height. Six rows are spaced at one sixth of the band: the bottom row's middles sit exactly on the footer line, so the footer swallows their lower half. Sparks are stretched to 1.5× vertically. The bottom row is packed almost shoulder to shoulder (`columns = floor(width / (2 × baseRadius × 1.06))`, `baseRadius = min(50, width × 0.035, rowPitch / 2.1)`), and every row upward is 0.8× the radius of the one below, so the gaps widen and the dither loosens with height. Rows alternate a half-cell offset, which is what keeps the packed sparkles from touching. Nearly every spark is `--surface-sunken`, the footer's own colour, so the swallowed half disappears; only the upper rows may carry `--star`, `--accent` or `--text-muted`, and at least one accent is guaranteed. Each coloured accent drifts and sheens on a 9-second loop, paused while the field is off screen and disabled under reduced motion. The same partial and module render the short top fallout, with no line unless `fade` is passed. The section ends with a full-bleed, heading-free staff banner as a coda.

---

## 7. Utility class system

The site uses a small, hand-written, Tailwind-esque utility layer. It is not Tailwind and must not become one.

### 7.1 Grammar

| Prefix | Meaning | Examples |
| --- | --- | --- |
| `bg-color-*` | Background colour | `bg-color-dark-x`, `bg-color-accent-contrast` |
| `text-color-*` | Text colour | `text-color-light-xx`, `text-color-mid` |
| `font-size-*` | Type size | `font-size-s`, `font-size-xl` |
| `font-*` | Font family / weight / style | `font-heading`, `font-accent`, `font-body` |
| `padding-*` | Padding | `padding-s`, `padding-m` |
| `margin-*` | Margin | `margin-m`, `margin-top-xxxl`, `margin-vertical-s` |
| `gap-*` | Flex/grid gap | `gap-s`, `gap-horizontal-m` |
| `rounded-*` | Border radius | `rounded-xs`, `rounded-m` |
| `limit-width-*` | Max width | `limit-width-m`, `limit-width-xl` |
| `height-*` | Fixed height | `height-xs`, `height-ml` |
| `flex-*` | Flex behaviour | `flex`, `flex-center`, `flex-wrap`, `flex-equal-size` |
| `align-*` | Text alignment | `align-center`, `align-left` |
| `text-*` | Text style | `text-style-italic`, `text-uppercase`, `text-weight-bold` |
| `hover_*` | Hover-only behaviour | `hover_underline`, `hover_popup`, `hover_glow` |
| `show-*` / `hide-*` | Responsive visibility | `show-m`, `hide-m`, `hide-s` |
| `*-below-m` / `*-below-s` | Responsive variant | `flex-wrap-below-m`, `margin-vertical-m-below-m` |

State and structure hooks use `data-*`: `data-folded`, `data-carousel-index`, `data-staff-banner`, `data-character`. Do not encode state in a class when a data attribute describes it better.

### 7.2 Rules

- Use a utility when the style is a single concern. Use a component class when the style is a coherent object (a product card, a staff header, a character).
- Do not create a utility for a one-off. If a value appears fewer than three times, keep it local to the component.
- Do not combine utilities into a new "mini framework" with abbreviations. The names are readable on purpose.
- Do not use `style="…"` to avoid a utility. The only exceptions are dynamic custom properties and one-off transforms that depend on data.
- Utilities are not a substitute for semantics. A `<div class="flex ...">` is still a div; use the right element.
- Keep classes in a predictable order: layout, spacing, colour/surface, typography, state. This is a readability convention, not a build rule.

### 7.3 Existing exceptions

- `hover_*` uses an underscore, not a hyphen. Keep it for compatibility.
- `.icon` uses `background-position` offsets into a sprite; do not replace with inline SVG without a migration.
- `.border-image-*` uses the paper border textures; the `border-image-width` and `outset` values are tuned to the current padding. If you change padding, retune the border.
- `.theme-*` classes both set colours and identify the Faction. Do not remove them from the body.

---

## 8. Components

### 8.1 Buttons

- Use `.button` plus `.button-size-m` or `.button-size-l`.
- Navigation uses `<a>`; actions use `<button>`.
- The primary button uses the warm action fill (`--action`, with `--action-text`); hover moves to `--action-hover`. Secondary uses a paper border and transparent fill.
- One primary button per view. Everything else is secondary or a link.
- Labels are verbs: "Add to cart", "Browse the curriculum", "Read the guide". Not "Click here", not "Submit".
- Hover uses `hover_popup` (slight scale + shadow) or `hover_brighten`; not both.
- Disabled state must still be readable and must explain why (e.g. "Currently unavailable").

### 8.2 Product summary

`.product-summary` is a light card on a dark page with two shapes, chosen by
`func/get-card-layout.html` from the product's first image:

- **vertical** — a landscape image (wider than tall), a square image or no image: the band, then the full-bleed image, then the copy;
- **horizontal** — a portrait image (taller than wide): the band across the top, then the image beside the copy. This shape appears from `$viewport-l` up; below that every card stacks.

It carries:

- a level-coloured band at the top;
- subject / level / Faction links with icons;
- the product image, linking to the page;
- the title, the verse description, the primary "Explore" link and a buy button when available;
- an optional language line.

V2 rules: the card has no padding of its own; the body carries the inset, so the image runs to the card edge and is clipped by the card radius. Card actions stack in one column and every control fills the card width. The band is one line at every width: `--text-xs` steps down with the card's own container width, the icons leave below 24rem, and only then does the text ellipsise. Listing grids are mosaics: `repeat(auto-fill, minmax(19rem, 1fr))` and `grid-auto-flow: dense`. Above `$viewport-l` a horizontal card gets its own grid row (`grid-column: 1 / -1`) so a taller neighbour cannot stretch it, but the card is centred and capped at **50rem** — about two vertical columns plus their gap — with a 50/50 image/copy split. It is not a full-width banner. Below `$viewport-l` it stays one normal column and stacks; a portrait image never becomes a full-width billboard. The card is a single link target plus explicit buttons, not a giant clickable div. The image keeps its width/height and responsive `srcset`. On mobile the card is full width, actions stack, and the title/links may centre.

`.product-summary-small` is the compact sibling: a 7rem full-bleed image strip beside the body, always one of these in a `product-list-small` grid. Related products, the curriculum alternatives and the promo all use this one card (the promo is date-driven in the browser, so its module mirrors the server partial's markup rather than introducing a second card). The card is one link target: the title link's stretched pseudo-element covers the image, meta, copy and price, so the whole surface is clickable and there is one focus stop. Do not wrap the image in a second anchor. The whole card lifts slightly, gains a shadow and an accent border, and the strip crops in on hover or keyboard focus. Under `prefers-reduced-motion` the lift and crop are removed; the border, shadow and title colour still change.

### 8.3 Metadata chips

`.metadata-item` renders an icon + label + value, linking to the taxonomy term. Use it for spell, charm, subject, level, language, age, duration, difficulty, setup and the boolean tags.

- Always show the readable label, not just the icon.
- The chip is a link; give it a visible focus state and a 44px target on mobile.
- Boolean values read "Yes"/"No" with the metadata name, not a bare checkmark.
- Do not add new metadata chips without adding the key to `website/data/metadata.toml` and the icon map.

### 8.4 Foldables / accordions

`.section-foldable` with `data-folded="true|false"`, a header and a content region. V2 must use a real `<button>` for the header with `aria-expanded` and `aria-controls`; the content is hidden with the `hidden` attribute, not `display:none` inline. Keyboard: Enter/Space toggles; the header is focusable.

The current JS initialises folded sections and toggles `display`. V2 replaces this with accessible markup and a small module.

### 8.5 Staff banner

Implemented in Milestone 04 as `views/staff-banner.html` plus `assets/js/staff-banner.ts`:

```
.staff-banner
.staff-banner-size-s | -m | -l | -hero
.staff-banner-svg              (aria-hidden, decorative; pixel-space viewBox)
.staff-banner-content          (title/subtitle)
.staff-banner-title
.staff-banner-subtitle
.staff-banner-note             (generated note group)
.staff-banner-note-shape       (animates; hover lift)
```

Rules:

- Full-bleed, with no panel, border, radius or background: the staff sits directly on the page. Every banner reserves a `min-height` of `--height-m` (10rem / 160px); the size classes only add vertical padding (`s` `--space-xs`, `m` `--space-s`, `l` `--space-m`) and the hero uses `clamp(--space-l, 6vw, --space-xxl)`. A wrapped title can still grow the banner. The title now uses the full display scale (h1 `--text-xxl`, h2 `--text-xl`), so the banner grows with the title rather than the old fixed clamp; the 1440px hero is about 294px tall.
- The artwork is fixed-size, not height-relative. Five lines use a 13px base gap, the treble clef is 64px tall, the bass clef 32px, noteheads are 25 x 16px, and stems are 4px wide and 16–25px long at every viewport and banner height. Local spacing runs 0.62×–1.38× (8–18px), so even the tightest pinch keeps an 8px gap. The SVG sets `viewBox="0 0 width height"` so one SVG unit is one CSS pixel, but a taller banner adds air around the artwork instead of enlarging it. The stage centres the artwork, not the staff: a seeded tilt lets the staff enter and leave up to 22px above or below centre, and is zero at the horizontal centre so the curve still passes behind the middle of the heading.
- The title is real HTML and the page's only `h1`; section banners pass `level 2` and stay `h2`. A product page is the exception to the full display scale: its short name caps at **6rem** from `$viewport-l` up, where `--text-xxl` would otherwise reach 115px on a wide monitor and overpower the artwork. There is no centre fade or SVG mask: the title carries a layered `--surface` halo (an eight-direction outline at 0.12em cardinal / 0.09em diagonal plus a 12px glow) so a line or note behind a letter is always cut clear. This is twice the previous stroke. The subtitle uses the same idea at 3px / 2px.
- Staff and notes are generated from `data-seed`, so the same page always looks the same. Treble and bass clefs are inlined SVG Repo paths; the seed picks one, with bass about 30 % of the time. The clef uses the line colour; the treble is 64px tall and the bass is 32px, its proper relative size.
- The wave count is a width goal, not a per-pixel accident: one full period on phones, two on medium screens, three at 1024–2199px, four at 2200–3399px and five at 3400px+. One period is exactly two measures (eight beats), so the beat grid and barlines use the same number; 1920 still gets three periods, while 2560 has four. The beat grid spans the full stage, which puts the clef inside the first measure and starts notes on the first beat whose head clears it.
- Notes sit on that grid: 8 beats / 2 measures below 640px, 16 / 4 at 640–1023px, 24 / 6 at 1024–2199px, 32 / 8 at 2200–3399px and 40 / 10 at 3400px+. Barlines fall every 4 beats, so there are two per period (2/4/6/6/6/8 at 360/768/1024/1440/1920/2560; 8 at 2200 and 10 at 3400). Notes use every beat when a beat is at least 34px, otherwise every second beat. A seeded rhythm drops non-adjacent beats by width and density: about 22 % on medium stages, 42 % on wide stages, 10 % more for quiet banners and 5 % fewer for busy ones, with no drops when fewer than eight candidates remain. Measured after revision 5: 5–6 notes at 360, 9–10 at 768, 12–13 at 1024, 12–14 at 1440, 12–14 at 1920 and 17–18 at 2560. All notes are filled quarter notes with attached stems; a rare single flag (about 9 % of eligible singles) or a beam joining two adjacent one-beat notes (18 % per eligible pair, at most one per banner) adds punctuation. Dots appear on about 14 %, sharps on about 12 % where there is 50px of space, and two-note stacks on about 10 % where the staff is open enough for both heads to sit clear.
- The staff dances on exactly the planned number of sine periods. The vertical wave keeps its half-period phase so barlines fall on neutral crossings and each measure owns one crest or trough, but the line spacing has its own seeded phase: it still pinches and explodes once per period, yet those points can land on a crest, a trough, a crossing or anywhere between. Spacing runs 0.62×–1.38× (8–18px on the 13px staff), and a slow amplitude breath varies the crest heights. The envelope is 40px: the outer line reaches 75.9px, the 64px treble clef 72px and a step-three notehead 74.9px inside the 80px half-stage. A seeded tilt moves the ends up to 22px off-centre; stems steer inward when a crest would otherwise push them out. Measured visual margins are at least 8.6px at 360/768/1024/1440/1920/2560. Stroke: `--staff-stroke`, which aliases `--border-width` (2px), opacity 0.62, round caps.
- Heads lean between -22° and -9° and the whole figure sways ±4° around the head centre. Stems are 4 x 16–25px, drawn before the heads and started at the outer head's centre line, so down-stem notes stay visibly attached even when the head is rotated. Normal note spacing prevents collisions.
- Staff lines and clefs use `--staff-line`; notes use `--staff-note`, the same colour. In dark mode the staff is a raised, brighter ink — `oklch(calc(var(--dark-surface-l) + 18%) calc(var(--dark-surface-chroma) * 1.2) SH)`, measured 31 % L on the 13 % page. In light mode it is a darker ink (`-24 %`, 70.5 % L on 94.5 %) because a lighter-than-parchment line would disappear. Stroke uses `--staff-stroke` = `--border-width` (2px), not the old 2.4px. Measured decorative contrast is 1.52:1 in dark and 2.23:1 in light; the staff is decorative, never body text. Titles use the heading token.
- The staff draws once (seeded 700–1150ms). The seed also picks the direction: roughly half draw left to right and half right to left, so neighbouring banners alternate without a fixed pattern. Notes follow the same direction on a seeded window (480–900ms, plus 90–200ms base delay, 420–580ms each). The total entrance varies per banner, runs once per page view, and stays under 1.8s. Under `prefers-reduced-motion: reduce` the final state appears immediately.
- Without JavaScript the server-rendered staff remains at a fixed size: five lines with the same 13px gap in a 160px-tall band, centred in a taller banner rather than stretched to its height, with barlines and the same `--staff-stroke` token. It has no clef or notes; those are the enhancement. The module sets `data-enhanced` only after a successful build and then fills the stage.
- Only the home hero sets `data-interactive="true"`: notes lift on hover and a click plays a seeded pentatonic note. There is no sound toggle and no stored preference, and audio never starts without a click. Notes are decorations and never enter the tab order. This is the owner-approved exception recorded in [ADR 0006](docs/adr/0006-staff-banner-click-only-audio.md).
- A debounced `ResizeObserver` rebuilds after a wrap, font swap or resize. The staff size stays fixed; only the width and note layout adapt.
- In print the notes disappear, the staff remains, the title prints in `CanvasText` without a shadow, the stage drops its reserved height, the banner drops its full-bleed margins, and the curly ornaments are hidden.
- In-page headings (owner request, 2026-11-25): `assets/js/heading-staff.ts` wraps every `h1`/`h2` that is a real band across the page (home sections, library and article headings, section and product page headings, the dynamic promo) in a `.staff-banner.staff-heading` band with the same staff, a quiet `density` of 0.8 (`0.95` for an `h1`) and a seed from the path plus its text. The heading is wrapped, not converted: it keeps its tag, `id`, font size and component rules, and sits inside `.staff-banner-content` so it paints above the staff (z-index 1 over 0). The band bleeds to both viewport edges from whatever container holds it — measured as `--staff-bleed-start` / `--staff-bleed-end` by the module, because a `calc(50% - 50vw)` bleed only works from a centred wrapper and these headings live in prose columns, grid columns and centred sections. The bleed is recomputed on resize and after the fonts settle. A heading inside a card, a two-column body, the product hero or a sidebar is left alone. Without JavaScript the in-page heading is a plain heading with the curly pair; the staff is the enhancement. `staff-banner.ts` exports `activateStaffBanner` so a heading can request its band directly (the promo builds after the page-wide scan).
- Curly ornaments are measured, not assumed (`assets/js/heading-ornaments.ts`). Every `h1`/`h2` in `main` draws the pair while `params.headingDecorations` is on, but the module measures the real text in the real font (canvas, after `document.fonts.ready`): a heading that is too narrow for the pair, or whose computed font is not Astral Flourish, gets `data-heading-ornaments="off"` and no pair; a long heading whose text wraps even on its own gets `data-heading-ornaments="center"`, so the block sits balanced between the two ornaments instead of leaving a gap after the last word. The pair is inline-block, which gives one ornament at each end of a wrapped heading. Headings outside `main` — the footer — never draw it: the ornament was drawn for Astral Flourish and reads as a mistake beside Signika Negative.

### 8.6 Character

Implemented in Milestone 05 as `views/character.html` plus `website/data/characters.toml`:

```
.character
.character-size-s | -m | -l | -xl
.character-image
.character-caption
.character-placeholder
.character-placeholder-box
.character-bubble
.character-bubble-side-left | -right
.character-bubble-character
.character-bubble-figure
.character-bubble-panel
.character-bubble-shape
.character-bubble-shape-path
.character-bubble-content
.character-bubble-label
.character-bubble-body
.character-bubble-solo
.character-bubble-compact
```

Standalone figures use the registry sizes as maxima, not fixed widths: `s` 96px, `m` 180px, `l` 280px, `xl` 420px. Every image carries the registry's 512×512 intrinsic size as `width`/`height`; preserve the aspect ratio and never upscale. A speaking bubble overrides the figure with a container-relative size instead of trusting a per-page number: feature scenes use `clamp(7.5rem, 38cqw, 25rem)` with a viewport fallback, compact remarks use `clamp(4.5rem, 16cqw, 6rem)`, and a stacked phone scene uses `clamp(7rem, 42cqw, 11rem)`. The figure reserves 8% of its width as breathing room. No character or panel carries a fixed pixel width; the grid and the container decide.

`views/character-bubble.html` is the one reusable speaking composition. It takes the registry `id`, an optional `content` HTML block, `side` (`left`/`right`), a fallback `size`, an optional short `label`, and the `compact` and `decorative` switches. With no `content` it renders a solo character: no panel, no tail and no invented line. `views/character.html` still owns the figure; the bubble only sizes it.

The panel has **no border**. Its fill is `--surface-raised`, separated from the page by `--shadow` and the character's silhouette shadow. Once measured, `character-bubble.ts` replaces the server shape with a seeded SVG blob in the panel's pixel space: three low-frequency edge waves, per-corner radii, no stroke, and a tail cut from the speaker-facing edge. The tail is aimed at the speaker's measured head rather than a fixed fraction of the panel, so it stays attached on long remarks and short scenes. On a phone, where the figure stacks above the panel, the generated tail is omitted. The no-JavaScript fallback is the same fill with a rotated-square tail, also without a border.

The art is square with transparent side padding. Once the image loads, `character-bubble.ts` measures its alpha bounds and shifts the image toward the panel by the panel-facing transparent margin, expressed as a percentage of the image's own width. The layout box does not move, no art is cropped, the panel padding still clears the copy, and stacked phone scenes keep the art centred. The remaining gap is the figure's 8% breathing room minus the panel overlap.

`character-bubble-compact` is the inline aside used by `remark`. It keeps the small figure (the old `s` scale) and gives the rest of the measure to the panel; copy sits at a 14–15px fluid size, the figure is vertically centred, and the panel overlaps the figure's transparent padding so the two read as one composition. The default feature scene fills the width it is given (capped at 72rem), with a large figure, a large panel, a tight gap and the same negative overlap. `overflow-wrap: anywhere`, `min-width: 0`, scrollable `pre`/tables and `img { max-width: 100% }` keep copy inside either panel.

A solo is decoration, so it leaves the flow: the wrapper is `height: 0`, the figure is absolutely positioned at the edge or in the article gutter, and `pointer-events: none` keeps it out of the way. It is hidden below 68rem, where there is no gutter to occupy, and forced decorative (`alt=""`, `aria-hidden="true"`). A speaking scene never uses an edge lean; it fills its container and stays in the flow. The old `edge` parameter may remain in content markup, but it has no style.

Below the fold the figure settles in on first view; hover or keyboard focus plays a short lean/wobble. Under `prefers-reduced-motion` and without JavaScript the figure rests visible. The character image keeps the soft `--character-shadow` silhouette (`filter: drop-shadow`), removed in print.

Placements use the component, not one-off grids or floats. A page-level scene uses the default feature treatment; a remark or any aside inside prose uses `compact`. Do not recreate the old anchor, float or scene classes, and do not add a border to a bubble to make it legible; use the fill and shadow.

Rules:

- `website/data/characters.toml` is the only source of names, roles, image paths, alt text and default sizes. Do not hard-code a character in a template.
- Decorative is the default: `alt=""` and `aria-hidden="true"` on the figure. A meaningful placement uses the registry alt and no invented caption.
- Captions are owner copy. The partial can render one, but it stays empty until the owner writes it. A visible character name is not required; do not invent a line to fill space.
- One character per section; at most two per viewport. Never behind body text, on a product hero, on a product card, or in the site footer (the library article footer is the article's own footer, not the site footer). A product page may show Redmark Panda only where an existing remark appears in the product copy. Several remarks on one page are one speaker with several asides and are allowed. A solo character is decoration: it must not occupy flow or push content.
- Preserve the transparent background, thick black outline and flat fills. Do not recolour, crop the head or prop, stretch, add gradients, or generate an AI lookalike. The resting tilt is ±1.6°; the hover wobble peaks below 3° and returns to rest.
- Missing art renders the dashed `.character-placeholder` in development and nothing in production. Register the missing pose in `docs/qa/launch-signoff.md`; never use a broken image or AI stand-in.

### 8.7 Badges

Small labels for level, "Free", "New", "Tiamo's Pick", "Digital", "Physical". `.badge` + a modifier. Always include text; colour is secondary. Do not use a badge for a long sentence.

### 8.8 Pagination

Real `<nav aria-label="Pagination">`, links for first/previous/next/last, current page marked with `aria-current="page"`. The current text "No previous page :(" is friendly but must not be a dead link. Keep the voice; make the markup correct.

### 8.9 Forms

Inputs use the body font, a 1px border, a visible label and a focus ring. The search input is not a placeholder-only field. Error text is adjacent to the field, not in an alert at the top of the page.

### 8.10 Tables

Used for product details and comparisons. `thead` with `scope="col"`, zebra rows may use `--surface-raised`, and the table must scroll horizontally on mobile without breaking the page.

### 8.11 Carousel / lightbox

Product galleries use a real list of media, previous/next `<button>`s with labels, thumbnails as buttons, keyboard arrow support, swipe on touch, and a dialog for the enlarged image. The first image is a normal `<img>` in the HTML for SEO, no-JS and Snipcart. Video uses `controls`, `playsinline`, `preload="metadata"` (the first frame acts as the poster until M08 has artwork) and stays muted; selecting a slide never autoplays.

### 8.12 Callouts and double-view

Ported from V1 for taxonomy and article content:

- `.callout` with `.callout-example` or `.callout-update`, plus `.callout-label` and `.callout-body`. Tokens only; no new colours. Remarks no longer use a callout; they render as a compact Redmark Panda bubble (`views/character-bubble.html`).
- `.double-view` / `.double-view-item`: two equal columns that stack below 640 px.
- `.staff-banner-size-s`: the compact vertical-padding variant of the staff banner for in-article and section headers.

### 8.13 Home page

Implemented in Milestone 06 as `layouts/home.html` plus `assets/sass/_home.scss`:

```
.home-hero                    (on the staff banner; hero-only type scale)
.home-hero-intro
.home-hero-copy
.home-hero-subhead
.home-actions
.home-trust
.home-welcome
.home-lede
.home-lede-tight
.home-topics .subject-list
.home-topic-list
.home-path
.home-path-asides
.home-path-card
.home-path-icon
.home-path-title
.home-path-purpose
.home-levels
.home-level-card
.home-level-index
.home-level-label
.home-level-ages
.home-level-text
.home-promises
.home-promise
.home-free-section .product-list
.home-latest-section .product-list
.home-aside-intro
.home-hat
.home-hat-panel
.home-faq-list
.home-final
.home-final-line
```

Rules:

- The hero is one staff banner plus a centred copy block. It carries the page's only `h1`, the banner subtitle (the curriculum line), a two-sentence subhead, two CTAs and the promise strip. The owner's M05 welcome scene (Professor Panda's bubble) is the hero character, so no second figure is added.
- The hero `h1` is longer than a page title, so `.home-hero .staff-banner-title` uses its own scale, `clamp(2.8rem, 2rem + 2.8vw, 6rem)` — 72px at 1440 instead of the 115px display size. The 1440 hero stays ≈282px tall, near the M04 stage, and the title fits one line. Do not reuse this scale for other pages.
- The rest of the page uses plain `h2.heading-decorations` sections, no section staff banners. That keeps the page light and the hero is the only staff.
- Six subjects and six levels are three-column grids at desktop, two ≤ 960px, one ≤ 640px, so each set is two even rows. The Faction path is a three-column `<ol>` in path order; Sneakpeeks and Magimerchants follow in a two-card secondary `<ul>`, smaller art and a smaller title.
- Chips and cards: `--surface-raised` fill, 2px `--border`, `--radius-m` for cards and `--radius-pill` for topic chips, minimum 2.75rem targets, hover lift of 1–2px, accent border on hover/focus. No new colours.
- Product cards keep the real `product-summary` partial. Because that card is horizontal (a 14rem image beside its copy), the two home grids use `repeat(auto-fit, minmax(34rem, 1fr))` — two columns at desktop, one below 640px — instead of the site-wide three-column list.
- Section ledes are one sentence, `--text-muted`, centred, max 60ch. Section-level characters: Activipaca beside the free section, Wisdom Witch beside the Hat panel, Redmark Panda beside the library. One per section, never behind text.
- Every link and all product, level and article data are server-rendered. The only JavaScript on the page is the M04 staff and M05 character modules and the unchanged seasonal promo, which sits after the Faction path.
- Below 640px `.heading-decorations` hides its two ornaments: with them, a long heading was squeezed into a narrow middle column and broke into three short lines. This applies to every V2 page and returns at 641px.

---

## 9. Icons

Four sprite sheets live in `static/css/`:

| Sheet | Used for | Size |
| --- | --- | --- |
| `icons.svg` | Metadata (cart, age, duration, level, search, etc.) | 1em inline; 128px "big" variants |
| `icons-factions.svg` | Factions | 1em inline |
| `icons-subjects.svg` | Subjects | 1em inline; 128px big |
| `icons-charms.svg` | Charms | 1em inline; 128px big |

The sprite is 8 columns; the class maps a name to an offset. The authoritative maps are the `$faction-icons`, `$subject-icons`, `$charm-icons` and `$metadata-icons` Sass maps in `assets/sass/index.scss` (V1) and the V2 equivalent.

Faction order in the sheet: info 0, explorers 1, sneakpeeks 2, teachers 3, quizmasters 4, puzzlepages 5, runaways 6, gamiverses 7, magimerchants 8.

Subject order: language 0, mathematics 1, science 2, skills 3, social 4, world 5.

Rules:

- Icons are 1em by default. The sprites are black, so light mode shows them unfiltered and dark/high-contrast mode inverts them to white. A surface that is light in every mode (the product summary band) keeps `filter: none`. `.icon-foldable` is the 36px size used beside a foldable header title; its font size must match the box because sprite offsets are in `em`. A subject with no artwork (Miscellaneous) renders a text question mark that follows the surrounding text colour instead of a sprite.
- An icon next to a label is decorative; the label carries the meaning. An icon-only link needs an `aria-label` and a tooltip/title.
- Do not mix icon styles. Do not add emoji as icons.
- New icons require an updated sprite and a documented offset in this file.

---

## 10. Imagery and illustration

### 10.1 Characters

The eight characters in `design/webshop-characters/` are the brand cast:

| File | Character | Visual |
| --- | --- | --- |
| `professor_panda.webp` | Professor Panda | Panda in a mortarboard, glasses, bow tie and blue jacket |
| `wisdom_witch.webp` | Wisdom Witch | Grey-haired witch in a starry hat and robe with a wand |
| `activipaca.webp` | Activipaca | Pastel rainbow alpaca with a bell |
| `game_giraffe.webp` | Game Giraffe | Giraffe holding a crossed-out sign |
| `professor_parrot.webp` | Professor Parrot | Red/blue parrot in a mortarboard with a pointer |
| `professor_penguin.webp` | Professor Penguin | Penguin in a mortarboard and bow tie with a pointer |
| `testceratops.webp` | Testceratops | Green triceratops holding a checklist |
| `redmark_panda.webp` | Redmark Panda | Panda with a red marking tool (feedback/editing) |

Style: thick black outline, flat fills, no gradients, simple friendly shapes, transparent background, slightly chunky proportions. Preserve it. Do not redraw, recolour, add gradients or generate lookalikes.

Names, roles, image paths, alt text and default sizes live in `website/data/characters.toml` (ADR 0003); `views/character.html` renders them. The source files are 512×512, enough for the largest 420px placement, so they are not upscaled. The registry and the placement map are the authority; do not add a character to a page just because a slot is empty.

Usage rules:

- Characters illustrate a feeling or role, not every heading.
- One character per section, maximum two per viewport, never behind text, never on a product page or product card, never in the site footer (the library article signature is the article's own footer).
- A meaningful placement uses the registry alt; a visible caption is optional and remains owner copy. Do not invent a caption or dialogue.
- Decorative placement uses `alt=""` and `aria-hidden="true"`; if the character is the only content of a link, give the link an accessible name.
- New poses or expressions are owner-created assets; register them in `docs/qa/launch-signoff.md`.

Current placements: home intro (Panda feature bubble), Quizmasters intro (Testceratops feature bubble), Helpful Hat (Witch feature bubble), Free Resources Direct Links (Activipaca feature bubble), 404 (Giraffe feature bubble), Contact (Parrot feature bubble), Devlogs/Updates intros (Redmark feature bubble), About (Panda solo decoration in the gutter), Language/Science/Mathematics terms (Parrot/Penguin solo decoration at the header edge), library article footer (Redmark solo decoration in the article gutter), and every `remark` in articles and product descriptions (small compact Redmark bubble). Search empty, cart empty and the M06 home sections remain deferred.

### 10.2 Faction and subject art

Faction art (`/media/factions/faction_*.webp`) and subject art (`/media/subjects/subject-*.webp`) are 128px illustrations used in detail panels and cards. They may be enlarged to 128–192px, never stretched. V2 may commission larger crests; until then, use the existing images and do not upscale.

### 10.3 Textures, borders and grain

- `bg_texture.webp`: subtle paper grain. Used as a background overlay with `background-blend-mode: overlay`; keep opacity low.
- `border_pattern_white.webp` / `border_pattern_black.webp`: hand-drawn border, applied with `border-image` (slice 42, width 1.5em, outset 0.4em, repeat round).
- `header_decoration.webp`: small flourish used on either side of headings (`heading-decorations`). Invert on dark, no invert on light.
- Do not stack all three textures on one surface. Pick one.
- New textures must be seamless, small (<40KB) and registered.

### 10.4 Image rules

- WebP, sRGB, stripped metadata. Illustrations may be PNG if transparency is essential.
- Provide `width`/`height`; use `srcset` for content images; `loading="lazy"` + `decoding="async"` below the fold.
- Do not bake text into an image if HTML text would be accessible and sharper.
- Alt text describes purpose: "Professor Panda welcoming you to the library", not "panda image".
- Never use an AI-generated image for a final character, crest or brand illustration. Placeholders are neutral blocks, not AI art.

---

## 11. Motion

| Token | Value | Use |
| --- | --- | --- |
| `--duration-s` | 0.1s | Hover colour, focus |
| `--duration-m` | 0.2s | Buttons, cards, small movement |
| `--duration-l` | 0.3s | Panels, larger transitions |
| `--ease-out` | `cubic-bezier(0.22, 1, 0.36, 1)` | Entrances |
| `--ease-spring` | `cubic-bezier(0.34, 1.56, 0.64, 1)` | Note pop/bounce |

Rules:

- Animate `transform` and `opacity`, not layout properties.
- Entrance animations run once, when the element enters the viewport.
- No infinite loops, no pulsing CTAs, no autoplay carousels.
- Hover effects are optional; touch devices must not depend on them.
- Under `prefers-reduced-motion: reduce`, show the final state immediately: no staff drawing, no note bounce, no parallax, no smooth scrolling.
- Sound is not motion, but it follows the same consent rule: only after a click/keypress, with a visible mute control.

---

## 12. Accessibility in design

- Focus ring: 2px `--focus`, 2px offset; visible on every background.
- Minimum target: 44×44px on mobile, 32×32px on desktop for dense metadata.
- Do not set `outline: none` without a replacement.
- Body text at least 16px; never below 14px for meaningful content.
- Headings are hierarchical, not just big. One h1 per page.
- Colour plus label, icon plus label, shape plus label. Never colour alone.
- Links in prose are underlined; buttons look like buttons.
- Error, success and status messages are announced (`aria-live="polite"`).
- Decorative SVG is hidden from assistive tech; informative SVG has a title/desc.
- Test at 200% zoom and 320px width.

---

## 13. V2 enforcement checklist

Before a UI change is considered done:

- [ ] It uses only tokens for colour, spacing, radius, type and motion.
- [ ] It works in dark and light mode, in at least the page's Faction theme.
- [ ] It has a visible focus state and a keyboard path.
- [ ] It has a reduced-motion path if it animates.
- [ ] It preserves the Faction colour and icon language.
- [ ] It uses an existing component or a new component documented here.
- [ ] It has no raw hex/oklch values, no `!important`, no inline style except dynamic custom properties.
- [ ] It is readable at 320px and does not overflow.
- [ ] It uses a real image with alt/width/height, or a decorative placeholder.
- [ ] It does not introduce a new font, icon style or illustration style.
- [ ] It passes the contrast check in both modes.
- [ ] It does not add a dependency or a third-party script.

If a change cannot meet a rule, stop and write an ADR. Do not silently make an exception.
