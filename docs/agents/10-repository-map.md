# Repository Map & Permissions

Where everything lives, what you may touch, and how to run the site.

## 1. Top level

| Path | What it is | Permission |
| --- | --- | --- |
| `ROADMAP.md` | Table of contents for the V2 plan | Edit with owner review |
| `AGENTS.md` | Agent master index | Edit if the doc set changes |
| `STYLES.md` | Visual system | Edit when the system changes |
| `VOICE.md` | Writing system | Edit when the system changes |
| `roadmap/` | Milestones, shared contract, template | Edit; keep status/links current |
| `docs/agents/` | These operating docs | Edit if the contract changes |
| `docs/adr/` | Architectural Decision Records | Add; never rewrite accepted ADRs |
| `docs/editorial/` | Prose change log | Append every change |
| `docs/qa/launch-signoff.md` | The single owner launch/review checklist | Keep current |
| `docs/qa/` | Parity/accessibility/launch checklists | Create during the relevant milestone |
| `docs/audit/` | Baseline/performance reports | Create during M01/M11 |
| `website/` | The Hugo site | The main workspace |
| `design/` | Reference art, fonts, characters, sketches | **Read-only** source; copy into the theme |
| `products/` | Product source | **Read-only. Never modify.** |
| `private/` | Private data | **Do not access at all.** |
| `vault/` | Ignored archive/backup notes | Read-only reference; never production source |
| `docs/articles/` | Articles to add when done (not live) | Reference; do not publish without owner |
| `.freebuff/` | Tool configuration | Do not edit unless the task is tooling |

## 2. Website tree

```
website/
  hugo.toml                 # base URL, theme, languages, taxonomies, outputs, params
  archetypes/
  content/
    _index.md               # home page content
    explorers/              # Faction: products
    teachers/               # Faction: products
    quizmasters/            # Faction: products
    puzzlepages/            # Faction: products
    runaways/               # Faction: products
    gamiverses/             # Faction: products
    sneakpeeks/             # Faction: products
    magimerchants/          # Faction: products
    info/                   # about, philosophy, FAQ, curriculum, library, search,...
    charm/                  # charm taxonomy intro pages
    subject/                # subject taxonomy intro pages
  i18n/
    en.toml                 # English shell strings (M15)
    nl.toml                 # Dutch shell strings (M15)
  data/
    curriculum.json         # curriculum order per level/subject
    spells.json             # topic labels, descriptions, skills
    levels.json             # level labels, ages, curriculum mapping
    languages.json          # language names
    metadata.toml           # metadata descriptions/units
    promo.toml              # seasonal promos
  assets/
    jsconfig.json
  themes/
    thewaywardmelody/       # Rollback theme; do not edit
    thewaywardmelody-v2/    # Current theme
  public/                   # generated; never edit/commit
  resources/                # Hugo cache; never edit/commit
  static/                   # site-level static files (currently empty)
```

## 3. V1 theme map (reference)

```
themes/thewaywardmelody/
  theme.toml
  assets/
    sass/index.scss         # 1,779-line single stylesheet: tokens, layers, utilities
    js/index.ts             # global entry
    js/*.ts                 # light/dark, search, promo, variants, bundles, etc.
  layouts/
    baseof.html
    home.html
    section.html
    single.html
    taxonomy.html
    term.html
    library/list.html
    search/single.html
    curriculum/single.html
    free-resources/single.html
    the-helpful-hat/single.html
    custom/single.html
    _partials/
      head.html, foot.html, snipcart.html
      navigation/           # header, footer, factions, pagination, search, quick links
      products/             # summary, list, details, buttons, tagline
      views/                # banner, metadata, promo, review, foldable, icons
      func/                 # pure data helpers returning dicts
    _shortcodes/            # banner, foldable, table-of-contents, image carousel,...
  static/
    css/                    # fonts, icons, textures, logos, thumbnails
    js/pagefind-custom.js
    free-resources-hosted/
    media/                  # banners, factions, subjects, characters?
```

V2 mirrors the useful parts of this structure. Do not reference V1 files from V2; copy what you need.

## 4. Key files

| Need | File |
| --- | --- |
| Site config | `website/hugo.toml` |
| Theme switch | `website/hugo.toml` → `theme` |
| Theme and languages | `website/hugo.toml` → `theme`, `defaultContentLanguage`, `[languages]` |
| Rollback theme | `website/hugo.toml` → set `theme = "thewaywardmelody"` |
| Navigation/footer destinations | `website/data/navigation.toml` (M15) |
| Language-aware shell URLs | `layouts/_partials/func/get-localized-url.html` (M15) |
| Shell strings | `website/i18n/en.toml`, `website/i18n/nl.toml` (M15) |
| Product data logic | `layouts/_partials/func/get-product-data.html` |
| Curriculum navigation | `layouts/_partials/func/get-curriculum-data.html` |
| Product card | `layouts/_partials/products/product-summary.html` |
| Product page | `layouts/single.html` |
| Snipcart settings (V1) | `layouts/_partials/snipcart.html` |
| Commerce provider, settings and key (V2) | `website/data/commerce.toml`, `layouts/_partials/commerce/`, `assets/js/commerce/` |
| Product buy button | `layouts/_partials/products/product-button.html` |
| Header/footer | `layouts/_partials/navigation/header.html`, `footer.html` |
| Search | `layouts/search/single.html`, `static/js/pagefind-custom.js` |
| Helpful Hat | `layouts/the-helpful-hat/single.html` |
| CSV feed | `layouts/home.csv.csv` |
| Styles | `assets/sass/index.scss` (V1) / `assets/sass/main.scss` (V2) |
| Global JS | `assets/js/index.ts` |

## 5. Build and run

Toolchain: Hugo **0.153.4 extended** (or newer extended), Bun **1.4.4**, Git Bash on Windows. There is no Node installation.

### Default site (V2 theme)

```bash
cd website
hugo server --buildDrafts
```

`--disableFastRender` is deliberately absent: it forces every edit to rebuild
the whole site. Leave Hugo's fast render on.

Production build:

```bash
cd website
hugo --gc --minify
```

### Filtered development

Use the filtered dev server while editing. It renders only the page(s) you name,
but Hugo still loads the full page graph, so menus and taxonomies resolve:

```bash
# From the repository root
bash scripts/dev.sh --home                    # home page only
bash scripts/dev.sh /explorers/music/dawn/    # one page or product
bash scripts/dev.sh /charm/activity-aid/ /explorers/music/dawn/
bash scripts/dev.sh --all                     # whole site, still incremental
```

The script writes a temporary `[segments.dev]` config, runs
`hugo server --renderSegments dev --renderToMemory`, and keeps Hugo's fast
render on. Other pages 404 until named; that is the point. Run the full
production build only for a final gate.

Full, unfiltered server if you really need every route:

```bash
cd website
hugo server --buildDrafts
```

Production-like build:

```bash
cd website
hugo --gc --minify --destination ../_gen/v2
```

### Strict build

```bash
hugo --gc --minify --panicOnWarning
```

If the existing site emits warnings, record them first. Do not suppress them to make a build pass.

### Pagefind

The search page loads `/pagefind/pagefind-ui.js` and `/pagefind/pagefind-ui.css`. The index is generated **after** the Hugo build and is not committed.

Cloudflare build (owner-supplied, 2026-11-23):

```bash
hugo --gc --minify && npx pagefind --site 'public'
```

- Output directory: `public`; Pagefind writes `public/pagefind/`.
- Production index checked on 2026-11-23: **Pagefind 1.6.0**, 369 pages indexed. Pages without `data-pagefind-body` are not searchable.
- The Cloudflare command is unpinned. [ADR 0004](../adr/0004-tooling.md) pins V2 to 1.6.0 and recommends updating the dashboard command to `npx pagefind@1.6.0 --site 'public'`.

Local equivalent (approved in ADR 0004; implemented in M07):

```bash
cd website
hugo --gc --minify
bunx pagefind@1.6.0 --site public
```

Rules:

- A plain `hugo` build has no search index; the page shows 404s and `PagefindUI is not defined`. Run the Pagefind step before testing search.
- Do not commit `public/pagefind/` or any generated index.
- Do not change the Pagefind version without a new or superseding ADR.

### Generated output

`website/public/` and `website/resources/` are generated. `_gen/` is for benchmark output. Never edit or commit any of them. `hugo --gc` is the normal cleanup: it removes unused cache, and `website/resources/` is ignored. Do not re-add the old tracked `resources/_gen` cache.

## 6. Content model quick reference

A product is a leaf bundle:

```
website/content/<faction>/<level>/<subject>/<slug>/
  index.md
  image-1.webp
  image-2.webp
```

Required frontmatter: `type: product`, `title`, `id`, `date`, `price`/`free`, `image`, `spell`, `charm`, `description`, `level`, `language`, `subject`, `age`.

The first `image` is canonical for Snipcart, Pagefind, OG and structured data.

Do not rename `id`, `spell`, `charm`, `level`, `subject` or `image`. Do not bulk-edit product frontmatter.

## 7. Data files

| File | Contents | Rules |
| --- | --- | --- |
| `curriculum.json` | Curriculum order per level/subject | Do not change without owner approval |
| `spells.json` | Topic labels, text, skills | Owner copy; do not rewrite |
| `levels.json` | Level labels, ages, mapping | Owner copy; do not rewrite |
| `languages.json` | Language names | Safe to extend with real languages |
| `metadata.toml` | Metadata descriptions/units | Extend with new keys only |
| `promo.toml` | Seasonal promos | Keep dates/titles/descriptions; no fake urgency |
| `seasons.toml` | Seasonal theme calendar: window, effect, emoji, i18n key and linked `spell` per occasion (ADR 0021) | Keep windows non-overlapping; narrow windows above the season they overlap; `spell` must exist in the taxonomy or the greeting stays plain text |
| `characters.toml` | Character registry: names, roles, images, alt text, sizes, factions (M05) | Add or rename only with owner approval; captions are owner copy; no lore |
| `commerce.toml` | Active commerce provider and its public settings (M13, ADR 0020) | Public client key only; never a secret. One provider at a time |

## 8. Forbidden paths

- `/private/` — no listing, reading, searching, copying or inferring. Stop if a task needs it.
- `/products/` — read-only. Do not create, edit, delete, move, format or run generators. Do not commit it.
- `website/public/`, `website/resources/`, `_gen/` — generated; do not edit or commit.
- `vault/` — archive; do not treat as source of truth.
- `design/` originals — copy, do not modify.

## 9. Find-it index

| I need to… | Look at… |
| --- | --- |
| Change the header | `layouts/_partials/navigation/header.html` |
| Change or add a navigation/footer link | `website/data/navigation.toml` (labels live in `website/i18n/`) |
| Add a Dutch page | `website/content/**/index.nl.md`, `website/i18n/nl.toml`, `docs/editorial/prose-log.md` (see §10) |
| Change the footer | `layouts/_partials/navigation/footer.html` |
| Add a product card variant | `layouts/_partials/products/product-summary.html` |
| Change the product page | `layouts/single.html` |
| Change the home page | `layouts/home.html`, `assets/sass/_home.scss` |
| Change an audience landing page | `layouts/audience.html`, `content/info/for-teachers/`, `content/info/for-parents/` (ADR 0015) |
| Plan the Dutch edition | `roadmap/milestone-15-localization.md`, ADR 0014 |
| Change the banner | `layouts/_partials/views/banner-image.html` (V1) / `staff-banner.html` (V2) |
| Change the search | `layouts/_partials/navigation/search-field.html` (header), `layouts/search/single.html`, `assets/js/search.ts` |
| Change the catalogue or its filters | `layouts/catalogue/single.html`, `_partials/products/catalogue-filter-group.html`, `_partials/func/get-product-facets.html`, `assets/js/catalogue-filter.ts`, `assets/sass/_catalogue.scss`, `scripts/catalogue-audit.ts` (ADR 0025, 0026) |
| Change the Helpful Hat | `layouts/the-helpful-hat/single.html`, `assets/js/helpful-hat.ts` |
| Change the CSV feed | `layouts/home.csv.csv` |
| Change a colour/token | `assets/sass/index.scss` (V1) / `_tokens.scss`, `_themes.scss` (V2) |
| Change the light/dark mode | `assets/js/light-dark-mode.ts`, `head.html`, base template |
| Change a seasonal theme, greeting or date | `website/data/seasons.toml`, `assets/js/seasonal-theme.ts`, `assets/sass/_seasons.scss`, `website/i18n/*.toml` (ADR 0021) |
| Change product data logic | `layouts/_partials/func/get-product-data.html` |
| Change curriculum navigation | `layouts/_partials/func/get-curriculum-data.html` |
| Add a character or speech bubble | `website/data/characters.toml`, `views/character.html`, `views/character-bubble.html`, `_shortcodes/character-bubble.html`, `assets/js/character-bubble.ts`, `assets/js/seeded.ts` (M05) |
| Change the spark transitions, transparent header or finale | `views/spark-transition.html`, `assets/js/spark-transition.ts`, `layouts/baseof.html`, `_partials/navigation/header.html`, `_partials/navigation/footer.html`, `views/staff-banner.html`, `assets/sass/_layout.scss` (M05, ADR 0011, ADR 0012, ADR 0013) |
| Change a page title, meta description, canonical or social card | `_partials/func/get-title.html`, `_partials/func/get-meta-description.html`, `_partials/seo/meta.html` (M09) |
| Change structured data | `_partials/seo/schema.html`, `_partials/seo/schema/` (M09) |
| Change breadcrumbs | `_partials/func/get-breadcrumbs.html` (shared by the visible trail and BreadcrumbList), `_partials/navigation/breadcrumbs.html` (M09) |
| Change the cart, checkout, account link or buy button | `_partials/commerce/provider.html` and `_partials/commerce/providers/snipcart/` (V2); `_partials/snipcart.html` and `_partials/products/product-button.html` (V1) (M13) |
| Swap or add a commerce provider | `website/data/commerce.toml` → `provider`; then a provider folder and its adapter, per `_partials/commerce/providers/README.md` (M13, ADR 0020) |
| Change or add the print-provider webhook | `_partials/commerce/providers/snipcart/webhooks.html` + `assets/js/commerce/providers/snipcart/webhook/`; built for the active provider, then copied by `scripts/build.sh` to `website/functions/js/<name>/index.js` and `<name>.js/index.js` for Cloudflare Pages (routes `/js/<name>` and `/js/<name>.js`) (build output, gitignored, no secrets inline) (M13) |
| Change the Merchant Center feed | `layouts/home.csv.csv`, `_partials/func/get-feed-description.html`, `scripts/validate-merchant-feed.ts` (M09) |
| Check internal links and click depth | `scripts/check-internal-links.ts` (M09) |
| Check style ownership, footer recipes and card variants | `bun scripts/style-audit.ts _gen/stylecheck`; [Visual review](80-visual-review.md) |
| Check rendered geometry in a browser | `bun scripts/visual-audit.ts _gen/stylecheck` (Playwright 1.65.1; screenshots to `_gen/visual/`; ADR 0024) |
| Add a document | `docs/`, then link it from `AGENTS.md`/`ROADMAP.md` |

## 10. Adding a Dutch page

M15 ships a partial Dutch edition. A page is translated only when a Dutch reader needs it; untranslated pages are not mirrored under `/nl/`.

1. Put `index.nl.md` beside the English `index.md` (or `_index.nl.md` for a section). The slug is reused, so the Dutch page lands at `/nl/<same path>/`. Add `translationKey` only when the Dutch slug must differ; otherwise Hugo pairs by filename.
2. Write the Dutch title, `metaTitle` and `metaDescription`. Never copy the English title or description into the Dutch metadata. Owner prose needs permission for that specific page; an agent draft is marked `pending` in `docs/editorial/prose-log.md`.
3. Do not translate product verse, the owner's essays, the footer verse or legal pages without owner approval.
4. If the page earns a navigation or footer link, add it to `website/data/navigation.toml` with an i18n key. Untranslated links fall back to the English URL through `func/get-localized-url.html`; do not hard-code `/nl/` paths.
5. Add the new Dutch shell words to `website/i18n/nl.toml` (keep `website/i18n/en.toml` complete). Proper names stay untranslated.
6. Check the page: `lang="nl-NL"`, a self-referencing canonical, a paired `hreflang` only if the English page exists, the `/nl/` sitemap entry, and no link that 404s.
7. Build with `hugo --gc --minify --printI18nWarnings`, then run `bun scripts/check-internal-links.ts website/public`.
8. Log every Dutch sentence (or the page's full draft) in `docs/editorial/prose-log.md`. A page stays pending until the owner approves it.

Dutch-only pages are allowed (`index.nl.md` with no English file); they are self-canonical and have no English alternate. The Dutch edition intentionally does not mirror the cart, checkout, search index or taxonomy catalogue until Dutch content exists.

Shipped Dutch pages (2026-11-25): `/nl/`, `/nl/info/search/`, `/nl/info/`, `/nl/info/for-teachers/`, `/nl/info/for-parents/`, `/nl/info/contact/`, `/nl/info/faq/`, `/nl/info/about/`, `/nl/info/philosophy/`, `/nl/info/curriculum/`, `/nl/info/free-resources/`, `/nl/info/the-helpful-hat/` and `/nl/info/library/`. Product and legal pages remain English.

Use explicit `/nl/.../` links inside Dutch content. Hugo `relref` is language-strict: it errors when the target has no Dutch translation, so it cannot be used for the shared English catalogue (`/teachers/`, printing tips, and so on). Template links keep using `func/get-localized-url.html`.

The Dutch pages are part of the QA matrix in `roadmap/milestone-15-localization.md` §18: 360/768/1440, light/dark, keyboard and no-JS. The 360 px banner typography and the Pagefind dark-theme palette are the two fixes that pass produced.

## 11. Environment notes

- Windows + Git Bash. Use POSIX syntax (`mv`, `rm`, `/dev/null`), not `cmd.exe` syntax.
- Hugo is on PATH; Bun is available; Node is not.
- The owner's hardware is old; builds are slow. Do not run parallel builds or heavy scans without need.
- Do not run destructive git commands, deploys or production changes without explicit authorization.
