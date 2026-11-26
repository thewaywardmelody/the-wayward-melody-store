# Code Conventions

How to write Hugo, SCSS, TypeScript, HTML and data in this repository. The [shared contract](../../roadmap/shared-contract.md) §5 is authoritative; this document shows the patterns.

## 1. General

- Match the surrounding file before introducing a new style.
- The smallest change that fully solves the problem.
- No new dependencies, frameworks or build tools.
- No dead code, debug logs or commented-out blocks.
- Comments explain *why*; the code explains *what*.
- One concern per commit.
- Do not reformat an entire file to change three lines.

## 2. Hugo templates

### 2.1 Naming and location

| Kind | Location | Naming |
| --- | --- | --- |
| Page layout | `layouts/` | `single.html`, `section.html`, `home.html`, `taxonomy.html`, `term.html`, or a section folder |
| Partial | `layouts/_partials/<role>/` | kebab-case, e.g. `products/product-summary.html` |
| Pure data helper | `layouts/_partials/func/` | verb-noun, e.g. `get-product-data.html` |
| Shortcode | `layouts/_shortcodes/` | kebab-case, matching the content tag |

Roles: `navigation/`, `products/`, `views/`, `func/`, `seo/` (V2), `seo/schema/` (V2).

### 2.2 Context

Pass context explicitly. Do not rely on `.` being the page inside a partial that receives a dict.

```go-html-template
{{ partial "products/product-summary.html" . }}

{{ partial "views/character.html" (dict
  "context" .
  "id" "wisdom-witch"
  "size" "m"
  "decorative" true
) }}
```

Inside the partial:

```go-html-template
{{ $context := .context }}
{{ $id := .id }}
```

### 2.3 Pure data helpers

A `func/` partial returns a dictionary; it does not render markup.

```go-html-template
{{ $data := partial "func/get-product-data.html" . }}
{{ return dict
  "level" $data.level
  "price" $data.price
  "products" $data.products
}}
```

Rules:

- Do not call `.Render` or emit HTML from a `func/` partial.
- Keep the return keys stable; templates depend on them.
- Handle missing params with defaults (`or .Params.x ""`), not with errors.
- Do not mutate the input page.

### 2.4 Caching

`partialCached` is fast but dangerous if the output varies.

```go-html-template
{{/* Safe: output depends only on site data. */}}
{{ $all := partialCached "func/get-all-taxonomies" . }}

{{/* Safe: cache per page. */}}
{{ $data := partialCached "func/get-product-data.html" . .RelPermalink }}
```

Rules:

- Pass a variant/key that includes every input that changes the output.
- If unsure, use `partial`.
- Never cache a partial that reads `.Page` params under a single global key.
- Measure; caching a cheap partial can be slower than rendering it.

### 2.5 Site data access

Prefer:

- `.Pages`, `.RegularPages`, `.RegularPagesRecursive` over `.Site.Pages`;
- `.Site.Taxonomies.<name>` over filtering all pages;
- `.Site.Data.<file>` for shared data;
- `.Resources.Get` for page-bundle assets.

Avoid:

- `.Site.GetPage` inside a product-card loop;
- `where` over all pages for every card;
- nested loops over every product for every card;
- `shuffle` in build-time output (it changes every build and defeats caching). Use a deterministic seed.

### 2.6 Escaping and safety

- Hugo escapes by default. Do not use `safeHTML` on params, query strings or data you did not author.
- `markdownify` is for trusted owner copy (descriptions, contents).
- `plainify` for excerpts.
- `jsonify` for JSON-LD.
- Never inject a URL from a query string into an attribute without validation.

### 2.7 Inline code

Allowed inline `<script>`/`style` exceptions:

1. The tiny pre-paint theme boot script.
2. Dynamic CSS custom properties that cannot be a class.
3. Third-party snippets explicitly required by Snipcart.
4. JSON-LD (`application/ld+json`), which is data.

Everything else belongs in `assets/js` or `assets/sass`.

### 2.8 Shortcodes

- Keep existing shortcode names and parameters; content depends on them.
- A shortcode may call a partial; do not duplicate markup.
- Validate required parameters and fail loudly in development (`errorf`), not silently in production.
- Do not put owner prose in a shortcode.

## 3. SCSS / CSS

### 3.1 Structure

V1 is a single `index.scss`. V2 uses:

```
main.scss
_tokens.scss
_themes.scss
_reset.scss
_base.scss
_layout.scss
_utilities.scss
_components.scss
_components-parity.scss
_motion.scss
_print.scss
```

- One entry point per theme.
- `@use` (not `@import`).
- Declare `@layer` order once in `_layers.scss`, imported before any layer block. Sass emits imported module CSS before `main.scss`'s own rules, so the statement cannot sit at the end of the entry point.
- Components use semantic tokens; no raw colours.
- Do not ship V1 and V2 CSS together.

### 3.2 Tokens

```scss
:root {
  --surface-hue: 60;
  --surface: oklch(18% 0.03 var(--surface-hue));
  --text: oklch(94% 0.02 85);
  --hue: 280;
  --accent: oklch(80% 0.15 var(--hue));
}
```

Use `oklch()` for colour, `rem` for type/spacing, `px` for hairlines and breakpoints.

### 3.3 Utilities

The grammar is documented in [STYLES.md](../../STYLES.md) §7. Examples:

```html
<div class="flex flex-center flex-wrap gap-m padding-m rounded-s bg-color-dark-x">
```

Rules:

- Utility for one concern; component class for a coherent object.
- Do not invent abbreviations.
- Do not add a utility for a one-off.
- Do not use inline styles to avoid a utility.

### 3.4 Components

```scss
.staff-banner {
  position: relative;
  display: grid;
  place-items: center;
  min-height: var(--height-ml);
  overflow: hidden;
}

.staff-banner-title {
  position: relative;
  z-index: 1;
  max-width: 20ch;
  text-align: center;
}
```

- Flat class names, kebab-case, prefixed by the component.
- No BEM `__` requirement; the existing code is flat.
- Avoid deep nesting; three levels max.
- No `!important`, no ID selectors, no `@extend` across files.
- A component class has exactly one owning SCSS file. Contextual rules start
  with the context class (`.nav-factions-panel .faction-list`), so they do not
  claim the component. Do not repeat a component's base block in two files.
- A region with links or controls uses one recipe class for all of them
  (`.footer-link`). Do not style the same region through four descendant
  selectors; a new item then silently looks different.
- A variant (`--horizontal`, `-small`) needs a page that renders it. Run
  `bun scripts/style-audit.ts _gen/stylecheck` and [Visual review](80-visual-review.md)
  before calling it done.

### 3.5 Responsive

- The current convention is desktop-first with `max-width` queries.
- Test 360, 768, 1440.
- Use `clamp()` for fluid display type.
- Do not hide essential content on mobile.

### 3.6 Motion

```scss
@media (prefers-reduced-motion: reduce) {
  .staff-banner-note,
  .staff-banner-svg {
    animation: none;
    transition: none;
  }
}
```

- Animate `transform`/`opacity`.
- No infinite loops.
- Every animation has a reduced-motion path.

## 4. TypeScript / JavaScript

### 4.1 Modules

```ts
export const loadThing = (): void => {
  const root = document.querySelector<HTMLElement>("[data-thing]");
  if (!root) return;

  const button = root.querySelector<HTMLButtonElement>("[data-thing-toggle]");
  if (!button) return;

  button.addEventListener("click", () => {
    const open = button.getAttribute("aria-expanded") === "true";
    button.setAttribute("aria-expanded", String(!open));
  });
};
```

Rules:

- Strict TypeScript. No `any` without a one-line reason.
- One entry point (`index.ts`) for global behaviour.
- Page-specific bundles only where the weight is justified (search, product media, Helpful Hat).
- No frameworks, no jQuery, no utility library.
- Use `data-*` hooks, not CSS classes, for behaviour.
- Use `textContent`/`createElement`, not `innerHTML`, for dynamic content.
- `localStorage` in `try/catch`.
- `defer` scripts; no blocking inline JS.
- Clean up observers/listeners when a component is removed.
- No network requests without approval.
- No audio autoplay; only after a gesture.

### 4.2 DOM

```ts
const item = document.createElement("li");
const link = document.createElement("a");
link.href = url;
link.textContent = title;
item.append(link);
list.append(item);
```

Do not build HTML strings from data.

### 4.3 Progressive enhancement

- Server-render the content and controls.
- JS adds filtering, animation, media switching and sound.
- Without JS, the page is readable, navigable and honest about what does not work (e.g. cart).
- Do not hide the main content until JS loads.

### 4.4 Errors

- Do not swallow errors silently.
- In development, log a clear message; in production, fail gracefully (leave the static fallback).
- Never show a stack trace to the user.
- Do not use `alert`/`confirm` for UI.

## 5. HTML

### 5.1 Semantics

```html
<header>…</header>
<main id="main">
  <h1>…</h1>
  <section aria-labelledby="section-title">
    <h2 id="section-title">…</h2>
  </section>
</main>
<footer>…</footer>
```

- One `<main>`, one `<h1>` per page.
- Heading levels do not skip.
- Links navigate; buttons act.
- Do not attach click handlers to `<div>`s.

### 5.2 Images

```html
<img src="…" srcset="…" sizes="…"
     width="500" height="386"
     alt="My First Sounds product cover"
     loading="lazy" decoding="async">
```

- Always width/height (unless a CSS background, which is not for content).
- `alt=""` for decoration; descriptive alt for content.
- `fetchpriority="high"` only for the LCP image.
- No text baked into images when HTML text works.

### 5.3 Interactive patterns

Use native elements first:

- `<details>`/`<summary>` for simple disclosures;
- `<dialog>` for modal content;
- `<button aria-expanded aria-controls>` for custom disclosures;
- `<label>` for every input;
- `<button type="button">` inside forms unless it submits.

When using ARIA, keep the visual and accessible state in sync. Do not add `role="button"` to a div when a `<button>` is available.

### 5.4 No-JS

- Content visible.
- Navigation visible.
- Foldables expanded or usable.
- Carousel shows the first image.
- Search/Helpful Hat show a clear fallback link.

## 6. Data files

- JSON valid; no comments.
- TOML comments fine.
- IDs lowercase kebab-case.
- Add keys backward-compatibly.
- Do not rename taxonomies/spell IDs without a migration.
- Do not hard-code the same list in two templates; put it in `data/`.
- Do not put owner prose in a data file unless it is already there; it becomes copy that needs review.

## 7. Comments and naming

- File names: kebab-case.
- CSS classes: kebab-case; utilities follow the existing grammar; `hover_` keeps its underscore.
- JS functions/variables: camelCase; types PascalCase.
- Hugo variables: `$snake_case` matching the existing style.
- Comments: a short sentence explaining why. Do not narrate the obvious.
- No `TODO` without an owner and a milestone. Prefer an issue/handoff note.

## 8. Common mistakes

| Mistake | Why it hurts | Fix |
| --- | --- | --- |
| `.Site.Pages` in a card loop | Scans every page per card; slow build | Use `.Pages`/taxonomies |
| `partialCached` with no key | Returns the first page's data everywhere | Pass a key or use `partial` |
| `safeHTML` on params | XSS/escaping bugs | Use `markdownify` or normal escaping |
| `shuffle` at build time | Changes output every build, defeats cache | Deterministic seed |
| Inline `style` for layout | Bypasses tokens, hard to maintain | Utility/component class |
| `!important` | Cascade chaos | Fix specificity or layer |
| `innerHTML` with data | XSS and broken markup | `createElement`/`textContent` |
| A `<div>` as a button | Keyboard/screen-reader failure | `<button>` |
| Image without dimensions | CLS | `width`/`height` |
| Hiding content until JS | No-JS/SEO failure | Server-render, enhance |
| Editing product verse to fit a card | Damages the brand/voice | Change the layout, not the copy |
| Adding a dependency for one widget | Maintenance/perf cost | Native TS/CSS |

## 9. Review checklist

- [ ] Matches the existing file style.
- [ ] No new dependency.
- [ ] No raw colours outside tokens.
- [ ] No `!important`.
- [ ] No inline JS/CSS outside documented exceptions.
- [ ] Semantic HTML; one h1; labels; alt.
- [ ] Progressive enhancement and reduced motion.
- [ ] Data helper return keys unchanged.
- [ ] Caching keys correct.
- [ ] No dead code/debug logs.
- [ ] Build passes.
