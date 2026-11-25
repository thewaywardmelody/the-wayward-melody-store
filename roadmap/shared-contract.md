# Shared Contract — The Wayward Melody V2

**Status:** binding for every milestone. If a milestone, a comment, a template or an old document disagrees with this contract, this contract wins. If the owner gives a direct instruction that conflicts, the owner wins; record the deviation in an ADR.

This contract defines *how* work is done. The milestones define *what* is done. [STYLES.md](../STYLES.md) and [VOICE.md](../VOICE.md) define the visual and written language.

---

## 1. What this project is

The Wayward Melody is a static educational storefront built with **Hugo**, plain **HTML/CSS/TypeScript**, and **Snipcart** for commerce. It sells digital and physical educational resources: stories, teaching material, quizzes, puzzles, escape rooms and games.

There is no application server, database, user account system or API in this repository. Search is **Pagefind**. Hosting, DNS and caching are **Cloudflare**. Payment, cart, tax and order handling are **Snipcart**. Anything that looks like a backend (product files, order processing, print-provider webhooks, private data) lives outside this repository and is out of scope.

The V2 goal is a new public theme, a rebuilt home page, a generated music-staff banner system, a coherent character brand, better navigation, better SEO/marketing, better performance and better accessibility — without breaking the shop.

**Out of scope for V2**, even where the original notes mention them:

- creating products, demos, puzzles, lesson material or curriculum content;
- product templates for puzzle pieces, Tarsia or timeline tasks (`/products/`);
- the merchandise/print-provider API, order webhooks and any private backend;
- EPUB chapter decorations and ebook styling;
- Snipcart email-template signatures and email deliverability settings;
- making older paid products free, tagging products for promotions, or adding new brands/products;
- marketing campaigns, ad spend, social media accounts or email newsletters;
- cross-site franchise linking, merchandise listings, new product batches, or importing products from other websites/studios.

Those are owner/content tasks or live outside this repository. The plan can prepare the website for them, but it must not do them.

---

## 2. Non-negotiable boundaries

### 2.1 `/private/` is forbidden

Do **not** list, open, search, read, copy, diff, grep, hash or otherwise inspect anything inside `/private/`, including its subdirectories. Do not infer its contents from references elsewhere. Do not add it to a build, an index, a search path or a git command.

If a task appears to require something from `/private/`, stop and ask the owner.

### 2.2 `/products/` is read-only

`/products/` is the owner's product source. Reading it is allowed. Modifying it is not.

Allowed: read files to understand curriculum topics, naming, educational structure or product status.
Forbidden: create, edit, delete, move, rename, format or run a generator inside `/products/`. Never copy private product data into public content. Never stage or commit `products/`.

In the current working tree `products/` appears untracked. Treat it as an external read-only submodule regardless of what Git reports.

### 2.3 Dependencies and frameworks require written permission

The existing stack is fixed:

- Hugo **0.153.4 extended** (Dart Sass and esbuild through Hugo Pipes).
- Plain HTML, SCSS and TypeScript compiled by Hugo.
- Pagefind for site search.
- Snipcart v3 for commerce.
- Cloudflare for hosting/DNS.
- Bun **1.4.4** is available on the owner's machine for one-off local scripts. There is no Node installation.

Do **not** add a package manager file, a `package.json`, a lockfile, an npm/Bun dependency, a CSS framework, a UI framework, a build tool, a font service, a CDN script, an analytics service, a CMS, a database or a hosting service without explicit written approval from the owner. "It's just a small library" is still a dependency.

If a milestone needs a new tool, stop at that point, explain the benefit and cost in one short message, propose the smallest alternative that uses the existing stack, and wait. Record an approved dependency in an ADR.

### 2.4 The owner's writing is not yours

Visible public prose — product descriptions, poems, FAQ answers, philosophy, about page, article text, category blurbs — belongs to the owner. Do not rewrite, "improve", shorten, re-tone or translate it without explicit permission for that specific change.

Structural edits (fixing a broken link, correcting a heading level, wrapping text in a component) are allowed when the meaning and wording do not change. Log them in [docs/editorial/prose-log.md](../docs/editorial/prose-log.md).

New prose is allowed only when a milestone explicitly requires it. Use [VOICE.md](../VOICE.md), mark it for review, log every sentence, and keep the placeholder list in [docs/qa/launch-signoff.md](../docs/qa/launch-signoff.md).

### 2.5 No secrets, tracking or third parties

- Never commit a secret, API key, token, password or private file path.
- The Snipcart **public** API key in the theme is intentionally public. Do not replace it with a secret key or move a private key into client code.
- No analytics, pixels, cookies, fingerprinting, chat widgets, embedded fonts, review widgets or third-party scripts without explicit owner approval. The store's selling point is no tracking; treat that as an architectural rule.
- Do not add forms that submit to a new service. Use existing Snipcart/contact routes or ask.

### 2.6 No destructive or production actions

Do not deploy, publish, change DNS, change Cloudflare settings, rotate keys, delete the old theme, rewrite Git history or run destructive git commands unless the owner explicitly asks for that action. Preview deployments and local builds are fine when the milestone calls for them; production publishing requires explicit authorization.

---

## 3. Architecture

### 3.1 Current architecture

```
Browser
  └── static HTML/CSS/JS from Cloudflare
        ├── Hugo build (content + theme + data)
        ├── Pagefind index (search page)
        └── Snipcart script (cart/checkout, loaded on interaction)
```

- `website/hugo.toml` is the single Hugo configuration: base URL, theme, taxonomies, pagination, home outputs (`html`, `csv`), markup and params.
- The current theme is `website/themes/thewaywardmelody/`.
- Content is `website/content/<faction>/<level>/<subject>/<slug>/index.md`, with images beside it in the same page bundle.
- Shared data is `website/data/*.json` and `*.toml` (curriculum, spells, levels, languages, metadata, promo).
- Theme assets are `assets/sass/index.scss` and `assets/js/*.ts`; Hugo compiles them through `css.Sass` and `js.Build`.
- Static theme files (icons, textures, fonts, logos) are under `static/css/`; there is currently no `website/static/`.
- The home template builds two development-only webhook bundles. They must never be part of a production build.
- Pagefind is referenced by the search layout but its production invocation is not declared in the repo. Milestone 01 must document and pin the existing pipeline before anyone changes it.

### 3.2 Target architecture for V2

Keep it static and boring. The changes are in presentation, structure, SEO and performance — not in runtime architecture.

- The **V2 theme** is the default at `website/themes/thewaywardmelody-v2/`. The old theme stays in the repository for rollback until the owner signs off, but is not built.
- `website/hugo.toml` is the single config: theme, languages, taxonomies, outputs and params. There is no preview overlay.
- V2 uses the same content, data, taxonomies and URL structure. No bulk content migration, no new content model, no new backend.
- Progressive enhancement: every page must render its content and navigation without JavaScript. JavaScript adds filtering, search, carousels, banners and sound; it is not required for reading or buying.
- Shared behavior lives in small TypeScript modules loaded from one entry point, or page-specific entries where the weight is justified. No SPA, no client-side routing, no hydration framework.
- The staff banner engine is generated SVG plus a small TypeScript module. It is not an image carousel and must not block the first paint.
- Characters are static WebP assets from `design/webshop-characters/`, copied into the theme, with a data registry and a reusable partial.
- Search stays Pagefind. Commerce stays Snipcart, but only through the **provider module**: `layouts/_partials/commerce/` and `assets/js/commerce/` expose a neutral buy/cart interface (`data-commerce-*` hooks, one adapter per provider), and `website/data/commerce.toml` selects the provider. Swapping providers means adding a provider folder and one registry line, never editing a page or product template ([ADR 0020](../docs/adr/0020-commerce-provider-module.md)). Hosting stays Cloudflare.

### 3.3 Theme strategy

| Phase | Default theme | Preview | Old theme |
| --- | --- | --- | --- |
| M01–M13 | `thewaywardmelody` | `thewaywardmelody-v2` via config overlay | untouched |
| M14 cutover | `thewaywardmelody-v2` | production build | kept for rollback |
| Current | `thewaywardmelody-v2` | `bash scripts/dev.sh` | kept until owner sign-off |

Do not copy the old theme wholesale and then mutate it in place. Create the V2 theme, port only what is needed, and leave the old theme valid at all times. During the transition, a bug fix that affects both themes must be made in both or explicitly scoped to V2.

### 3.4 Directory map and write permissions

| Path | What it is | May edit? |
| --- | --- | --- |
| `ROADMAP.md`, `AGENTS.md`, `STYLES.md`, `VOICE.md` | Plan and contracts | Yes, with owner review. |
| `roadmap/` | Milestones, shared contract, milestone template | Yes, keep links and status current. |
| `docs/agents/` | Agent operating docs | Yes, if the contract changes; keep them consistent. |
| `docs/adr/` | Decision records | Add new ADRs; never rewrite accepted decisions. |
| `docs/editorial/` | Prose log | Yes, append every change. |
| `docs/qa/launch-signoff.md` | The single owner launch/review checklist | Yes, keep current. |
| `docs/qa/launch-checklist.md` | Build and QA record | Yes, keep current. |
| `website/hugo.toml` | Site config | Only when a milestone requires it. |
| `website/content/` | Public pages and product frontmatter | Only structural/metadata changes allowed; prose needs permission. |
| `website/data/` | Shared site data | Yes, add optional fields backward-compatibly. |
| `website/themes/thewaywardmelody/` | Rollback theme | Read-only; delete only with owner approval. |
| `website/themes/thewaywardmelody-v2/` | Current theme | Yes. |
| `website/assets/` | Site-level assets/config | Rarely; document why. |
| `website/public/`, `website/resources/` | Generated Hugo output/cache | Never edit, never commit. |
| `_gen/` | Any benchmark or temporary build output | Never commit. |
| `design/` | Reference art, fonts, sketches, characters | Read-only source; copy into the theme, never modify originals. |
| `vault/` | Ignored archive/backup notes | Read-only reference; never production source. |
| `products/` | Product source | **Read-only. Never modify.** |
| `private/` | Private data | **Do not access at all.** |
| `.freebuff/` | Agent/tool configuration | Do not edit unless the task is explicitly about tooling. |

---

## 4. Content model and frontmatter contract

A product page is a leaf bundle. Required frontmatter (current system):

| Field | Meaning | Rules |
| --- | --- | --- |
| `type` | `product` for sellable resources | Do not invent new page types without approval. |
| `title` | Public product name | Owner's wording. Do not rename. |
| `id` | Stable unique slug | Never change; Snipcart/Pagefind/taxonomy links depend on it. |
| `date` | Publication date | ISO format. |
| `price` | Number in euros, excluding tax by default | Numeric, never a string with a currency symbol. |
| `free` | `true` for free products | Pair with `price: 0`; test the cart flow. |
| `image` | One filename or an array of filenames | Relative to the page bundle; the first image is the canonical one. |
| `spell` | Topic ID(s) | First value is the primary topic and controls curriculum order. |
| `charm` | Product type ID | Must match an existing charm taxonomy value. |
| `description` | Short verse description | Owner's writing. Do not edit without permission. |
| `level` | Number or array | Drives level colour and curriculum navigation. |
| `language` | Language code or array | `en`, `nl`, etc. |
| `subject` | Subject ID(s) | Must match existing subjects. |
| `age` | Minimum age in years | Numeric. |

Common optional fields: `contents`, `categories`, `physical`, `file`, `products` (variants), `productsSku`, `productsPlatform`, `productsShipping`, `productsWeight`, `productsSize`, `priceIncludesTax`, `source`, `external`, `details`, `bundle`, `productsBundled`, `library`, `special`, `metadataRelevant`, `summary`.

Rules:

- Do not rename or repurpose an existing field. Add optional fields only; every template must handle their absence.
- Do not bulk-edit product frontmatter. Change only what a milestone requires, and list the files.
- Never add a product description, poem or FAQ answer without permission. Metadata such as `recommended: true` is allowed when the owner has chosen the product.
- New taxonomies require owner approval and an ADR because they change every generated URL and the Pagefind filters.
- `summary` on charm/subject/taxonomy pages is owner copy; do not invent it.
- Assets stay beside the page; do not move images into a shared folder without a migration plan and redirects.

---

## 5. Coding standards

### 5.1 General

- Prefer the smallest change that fully solves the problem.
- Match the surrounding style before introducing a "better" one.
- Keep one concern per commit; do not mix refactors with features.
- Do not leave dead code, commented-out blocks, debug `console.log`, or TODO comments without an owner and a milestone.
- Comments explain *why*, not *what*. Use the existing plain-English tone.
- No new dependencies. No new abstractions unless there are at least three real call sites.
- If something is hard to test or explain, simplify it before adding more code.

### 5.2 Hugo templates

- Layouts live in `layouts/`; partials in `layouts/_partials/<role>/`; shortcodes in `layouts/_shortcodes/`.
- Naming is kebab-case and role-based: `views/staff-banner.html`, `products/product-summary.html`, `func/get-product-data.html`.
- Pass context explicitly: `{{ partial "products/product-summary.html" . }}` or `{{ partial "views/thing.html" (dict "context" . "title" "…") }}`.
- Pure data helpers belong in `func/` and return a dictionary with `return`. Do not render markup from a `func/` partial.
- Use `partialCached` only when the output truly does not vary; if it varies, pass a cache key that includes every variable. When unsure, use `partial`.
- Prefer `.Site.RegularPages`, `.Pages`, `.RegularPagesRecursive` and taxonomies over `.Site.Pages` in loops. Never call `.Site.GetPage` inside a tight loop without caching.
- `shuffle` makes builds non-deterministic and defeats caching. Use it only for deliberate, user-visible randomness, and prefer a deterministic seed based on the page path when the same page should look stable across builds.
- Escape untrusted data. `safeHTML` is only for content the owner wrote or trusted Markdown; never for query strings or arbitrary params.
- Keep presentation logic in templates and data logic in `func/` partials. No business logic in content.
- Do not put `<script>` or `style="…"` in templates except:
  1. the tiny pre-paint theme boot script;
  2. dynamic CSS custom properties that cannot be expressed as classes;
  3. third-party embed snippets explicitly required by Snipcart.
  Every exception is documented in the milestone.
- `data-pagefind-*` attributes belong only on real content, never on navigation or decorative markup.

### 5.3 SCSS and CSS

- One entry point per theme (`assets/sass/main.scss` in V2), split into partials with `@use`. Do not create a second competing global stylesheet.
- Declare cascade layers once, at the top of the entry point. V2 order: `reset, tokens, base, layout, components, utilities, motion, overrides`. The old theme uses `base, bundles, modules`; do not mix the two systems.
- All colours, spacing, radii, durations, font families and breakpoints come from tokens. No raw hex/oklch values in component files. No magic `px` values except borders.
- Use `rem` for type and spacing; `px` for hairlines and media-query breakpoints; `clamp()` for fluid display type.
- Utility classes follow the existing grammar: `bg-color-*`, `text-color-*`, `font-size-*`, `font-*`, `padding-*`, `margin-*`, `gap-*`, `rounded-*`, `limit-width-*`, `height-*`, `flex-*`, `align-*`, `text-*`, `hover_*`, `show-*`/`hide-*`, `*-below-m`, `*-below-s`.
- Components get semantic class names (`.product-summary`, `.staff-banner`, `.character`). Do not build a page out of 30 utilities when a named component is clearer.
- No `!important`. No ID selectors for styling. No `@extend` across files. No nesting deeper than three levels.
- Mobile behaviour is explicit. The current code is desktop-first with `max-width` queries; V2 keeps that convention unless an ADR changes it. Test at 360 px, 768 px and 1440 px.
- Every animation must have a `prefers-reduced-motion: reduce` path. Never animate `width`, `height`, `top` or `left` when `transform`/`opacity` will do.
- Print styles are required for product pages, the library and anything the owner may print.

### 5.4 TypeScript and JavaScript

- TypeScript, strict mode. No `any` unless the reason is in a one-line comment.
- Small modules with named exports; one entry point (`assets/js/index.ts`) that calls initializers. Page-specific code may have its own entry if it would bloat every page.
- Progressive enhancement: read state from `data-*` attributes; do not require JS to render essential content.
- Use `document.createElement`/`textContent` for dynamic content. Never inject user- or data-derived strings with `innerHTML`.
- Use event delegation where it reduces listener count; clean up observers when a component is removed.
- `localStorage` access is wrapped in `try/catch` (it can throw in private mode).
- Audio only after an explicit user gesture. No autoplay. Provide a mute/stop control. Respect reduced motion.
- No network requests in client code without owner approval. No analytics beacons.
- No jQuery, no React/Vue/Svelte/Solid, no utility library. Native APIs first.
- Keep the total JS budget in §7. If a feature cannot fit, simplify the feature.

### 5.5 HTML

- Semantic landmarks: `<header>`, `<nav>`, `<main id="main">`, `<footer>`. One `<main>` per page. One `<h1>` per page; heading levels do not skip.
- Links navigate; buttons act. Never attach click handlers to a `<div>` when a `<button>` is correct.
- Every image has `alt`, `width` and `height` (unless it is a CSS background), plus `loading="lazy"` and `decoding="async"` below the fold. The first meaningful image gets `fetchpriority="high"` only when it is the LCP element.
- Decorative images use `alt=""`; informative images describe the content, not "image of".
- Native elements before ARIA. When ARIA is needed: `aria-expanded`, `aria-controls`, `aria-current`, `aria-pressed`, `aria-live`. Keep the visual state and the accessible state in sync.
- Forms have visible labels, `autocomplete` where relevant, and error messages tied with `aria-describedby`.
- No inline event handlers. No `href="#"` without a real fallback. External links that open a new tab say so.

### 5.6 Data files

- JSON and TOML are data, not code. Keep stable keys; add new keys backward-compatibly.
- Do not rename a taxonomy value or a spell ID without a migration and redirect plan.
- Keep IDs lowercase kebab-case.
- Character, metadata and promo data live in `website/data/`; do not hard-code the same list in two templates.
- Comments in TOML are fine; keep JSON valid (no comments).

### 5.7 Assets

- Images: WebP for photos/illustrations, SVG for icons and the staff. No new JPEGs unless the source requires it. Strip metadata. Do not upscale beyond the source.
- Content images are exported at most 960 px wide (ADR 0017); the gallery stage is about 500 CSS px, so a wider source only makes Hugo add a duplicate 960 px derivative. Summary images: 250/500 px variants where Hugo can process them; do not ship a 1080 px image into a 250 px slot.
- Characters: transparent WebP, 512 px and 1024 px variants, original outline and palette preserved, no AI-generated replacements.
- Icons: use the existing sprite sheets and offsets. Add new icons to the sprite only with owner approval; document the offset in STYLES.md.
- Fonts: self-hosted WOFF2, `font-display: swap`, preload only the heading font actually used above the fold. No Google Fonts or remote font services.
- Never put a generated asset in `static/` without a source and a regeneration note.

---

## 6. Writing and design

- **[VOICE.md](../VOICE.md) is binding.** Read it before changing any visible sentence.
- **[STYLES.md](../STYLES.md) is binding.** Read it before adding a class, colour, font size, spacing value or component.
- When the two conflict with a template's existing local convention, preserve the existing page first; propose a cleanup as a separate change.
- Prose written by an agent is marked and reviewed. Product verse is owner-only.
- No fake reviews, testimonials, ratings, urgency timers, stock counters or "social proof" that is not real. The current joke reviews on the home page must not be marked up as real reviews in structured data, and should be replaced with owner-approved content or a promise section.

---

## 7. Performance rules

Performance is a feature, not a cleanup phase. It applies from the first V2 template.

Budgets for V2 at launch (gzip/brotli transfer, unless stated):

| Budget | Limit |
| --- | --- |
| CSS, all pages | ≤ 45 KB |
| JS, content pages | ≤ 60 KB |
| JS, search or product pages with extra widgets | ≤ 90 KB |
| Fonts, initial load | ≤ 220 KB |
| Home page initial transfer | ≤ 700 KB |
| Product page initial transfer | ≤ 1 MB |
| LCP (mobile, simulated 4G) | ≤ 2.5 s |
| CLS | ≤ 0.05 |
| INP | ≤ 200 ms |
| Build time | ≥ 25 % faster than the M01 baseline |
| Generated output | ≥ 20 % smaller than the M01 baseline |

Rules:

- Remove before you add. The 80+ AI banner images and their selection code are leaving; that is the first big win.
- No render-blocking third-party CSS or JS. Snipcart stays `on-user-interaction`.
- No layout shift: reserve space for images, banners, carousels, fonts and the staff SVG.
- Lazy-load below-the-fold images and media. Never lazy-load the LCP element.
- Cache and fingerprint compiled CSS/JS. Long cache for immutable assets; short cache for HTML.
- Measure before and after. Never claim a speedup without a before/after number and the command that produced it.
- If a budget is missed, record the number, the cause and an ADR; do not quietly move the goalpost.

---

## 8. Accessibility rules

Target: **WCAG 2.2 AA**.

- Contrast: 4.5:1 for body text, 3:1 for large text and UI boundaries, in **both** light and dark mode, for **every** faction theme. Test the extremes, not just Teachers.
- Visible focus ring on every interactive element. Do not remove outlines without a replacement.
- Minimum 44×44 px target on mobile for links, buttons, metadata chips and carousel controls.
- Keyboard: all controls reachable and operable; logical tab order; Escape closes overlays; focus returns to the trigger.
- Accordions use `<button>` with `aria-expanded` and a controlled region. Carousels use real buttons with labels. Lightboxes are dialogs with a focus trap.
- Motion: honour `prefers-reduced-motion`; no infinite decorative animation; no flashing; no parallax that breaks scrolling.
- Sound: only after a click/keypress, with a visible mute/stop control; never autoplay.
- Media: captions for video; transcripts for audio where the owner supplies them. Do not fake captions.
- Zoom/reflow: readable at 200 % zoom and 320 px width without horizontal scrolling.
- No information conveyed by colour alone. Faction identity may use colour, but the name/icon must also be present.
- Decorative SVG uses `aria-hidden="true"` and `focusable="false"`.

---

## 9. SEO rules

- Every indexable page has a unique `<title>`, a unique meta description, a canonical URL, Open Graph and Twitter card metadata.
- Exactly one `<h1>`, descriptive and not a slogan-only string.
- Structured data is factual: `Organization`, `WebSite` + `SearchAction`, `BreadcrumbList`, `Product` on products, `Article`/`BlogPosting` on library articles, `FAQPage` only where the FAQ is visible on the page, `ItemList` on category lists.
- Never mark up the joke reviews, invented ratings or unavailable products as real offers. `availability` must reflect the actual state.
- Product schema uses EUR, the real price and the real URL/SKU/image. Do not add `aggregateRating` without real ratings.
- `sitemap.xml`, `robots.txt`, RSS where useful, and the Google Merchant Center CSV (`index.csv`) stay valid.
- Search and dev/styleguide pages are `noindex`; product and article pages are not.
- Internal links are descriptive and point to the canonical URL. No orphan pages. Breadcrumbs on every non-home page.
- Images: descriptive filenames and alt text; no text baked into images when HTML text would do.
- GEO (generative engine optimization) means clear factual summaries, visible author/about information, direct answers and crawlable HTML — not keyword stuffing or hidden text.
- Copy changes for SEO still follow VOICE.md and require owner approval.

---

## 10. Security and privacy

- No secrets in the repo, browser storage, logs or assets.
- No user data collection. No cookies beyond what Snipcart needs to function.
- Do not add `target="_blank"` without `rel="noopener"`.
- Sanitise or avoid dynamic HTML; never inject query-string data into the DOM as HTML.
- External links are checked; no dead or malicious links.
- Snipcart is loaded from its CDN with the existing public key. Do not weaken that to a private key in client code.
- If a task touches order processing, webhooks, print providers or customer files, stop: that is outside this repository.

---

## 11. Git and hygiene

- Never commit `website/public/`, `website/resources/`, `_gen/`, `private/`, `products/` or `vault/`.
- Do not modify `.gitignore` to make a forbidden path visible.
- Keep commits small and sentence-case, matching the repository's existing style. One logical change per commit.
- Do not rewrite history, force-push, or delete branches you do not own.
- Keep commit messages about the change; do not add unrelated trailers or generated metadata.
- Before handing off, run `git status` and confirm only intended files changed.

---

## 12. Definition of Done

A milestone is done only when all of these are true:

- [ ] The milestone's acceptance criteria are met, item by item.
- [ ] The default site still builds, and the V2 preview builds (while both themes exist).
- [ ] No console errors, missing partials, broken links or 404s on the page matrix.
- [ ] Tested at 360 px, 768 px and 1440 px; keyboard-only path works.
- [ ] Light mode and dark mode both work in every faction theme touched.
- [ ] `prefers-reduced-motion` path exists for every new animation.
- [ ] Accessibility checks in §8 pass.
- [ ] Performance budgets in §7 are met, or the miss is documented in an ADR.
- [ ] SEO metadata and structured data are valid for every new/changed template.
- [ ] Prose changes are logged in `docs/editorial/prose-log.md`; placeholders are registered.
- [ ] Any deviation is recorded in an ADR.
- [ ] `ROADMAP.md` status is updated; handoff notes are written.
- [ ] No forbidden path was touched.

---

## 13. When an ADR is required

Write an ADR **before** implementing when the work:

- adds or removes a dependency, framework, build tool, font service or third-party script;
- changes the theme architecture, routing, URL structure, taxonomies or content model;
- replaces a major component or deletes a public page;
- deviates from STYLES.md or VOICE.md in a lasting way;
- changes a performance or accessibility budget;
- accepts a known accessibility exception;
- is hard to revert or affects the live store.

An ADR is not required for a bug fix, a copy edit within VOICE.md, a new utility class that follows the grammar, or a change explicitly specified by a milestone.

Use [docs/adr/0000-template.md](../docs/adr/0000-template.md). Number sequentially, never delete an accepted ADR; supersede it.

---

## 14. Milestone rules

- Work in dependency order from `ROADMAP.md`. Do not start a milestone whose dependencies are incomplete.
- Read the milestone file end to end before editing. Read its linked references.
- Do not combine milestones, and do not silently expand scope. If a milestone is wrong or incomplete, write a short proposal/ADR and ask.
- Keep the old theme working for rollback. V2 is the default theme until the owner signs off.
- Update the milestone checkboxes as you go, not at the end.
- Update the ROADMAP status column (`Not started` → `In progress` → `Done`).
- Hand off with the template in [docs/agents/20-milestone-workflow.md](../docs/agents/20-milestone-workflow.md): what changed, what was checked, what was not, what the owner must decide.

---

## 15. Open decisions

These are the owner's calls. Do not guess.

| ID | Decision | Status | Recorded in |
| --- | --- | --- | --- |
| D1 | Frontend stack: stay vanilla TypeScript + Web Components, or adopt Svelte/Solid islands | Accepted — vanilla TypeScript + Web Components (M01) | ADR 0001 |
| D2 | Final V2 visual direction and style tile | **Decided:** B — Storybook Parchment (signed off in M02) | ADR 0002 (Accepted) |
| D3 | Character names, roles and canon | Accepted — proposed cast approved (M01) | ADR 0003 |
| D4 | Any new tooling: Pagefind pin, image optimizer, font subsetting, link checker, Lighthouse | Accepted — Pagefind 1.6.0 pin, Bun link checker, Lighthouse/axe; no fonts/analytics (M01) | ADR 0004 |
| D5 | Store reopening date, Snipcart test mode and production cutover | Test mode confirmed (M13, ADR 0020); reopening date is an owner item in the launch sign-off | ADR 0005, ADR 0020 |

If an answer is not recorded, the default is **no**: no new dependency, no new prose beyond the milestone, no production change.

---

## 16. Quick do / don't

**Do**

- Read the contract and the milestone first.
- Preserve the owner's voice and the faction colour language.
- Build beside the old theme.
- Use existing tokens, utilities and icons.
- Measure, then optimise.
- Ask one clear question when permission is required.
- Leave the site working.

**Don't**

- Touch `/private/` or modify `/products/`.
- Add a dependency, framework or third-party script.
- Rewrite product descriptions or the owner's articles.
- Invent testimonials, ratings, urgency or statistics.
- Use inline CSS/JS for convenience.
- Commit generated output or secrets.
- Claim something was tested when it was only compiled.
- Delete the old theme before launch sign-off.
