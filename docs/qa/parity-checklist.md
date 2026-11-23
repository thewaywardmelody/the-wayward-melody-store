# V2 route parity checklist — M03

How to read this file:

- **Ticked** means the route was built by the V2 overlay at the same URL as V1 and the
  automated pass found no template error, no unresolved shortcode, exactly one `<h1>`
  and no missing local asset reference on it.
- **Browser** marks the pages that were additionally opened and measured in a real
  browser at the listed widths. The browser pass is a sample, not every route.
- An unticked line is a known gap, not a forgotten one. It is explained under
  [Known exceptions](#known-exceptions).

## Build evidence

| Check | Result |
| --- | --- |
| V1 build (`hugo --gc --minify --panicOnWarning`) | exit 0, 966 pages, 278 paginator pages |
| V2 build (`hugo --config hugo.toml,hugo.v2.toml`) | exit 0, 966 pages, 278 paginator pages, 1543 non-page files, 46 static files, 616 processed images |
| URL set (947 `index.html` files) | `diff` clean — no missing, no extra |
| `sitemap.xml` URL set | `diff` clean |
| Pages with exactly one `<h1>` | 947 of 947 |
| Unresolved template markers in output | none |
| Cross-theme partial references | none |
| V1 banner list / `/media/banners/` in V2 templates | none |
| Missing internal targets | 52 unique, identical to V1's set (one V1 false positive came from inline JS). 0 new. |

## Core

- [x] `/`
- [x] `/404.html` — new in V2; `noindex`, search form and recovery links
- [x] `/sitemap.xml`
- [x] `/robots.txt`
- [ ] `/index.csv` — see [Known exceptions](#known-exceptions)
- [x] `/index.xml` — neither theme emits a home RSS feed, so there is nothing to port

## Factions

For each faction: root, existing level/themed subpages and paginator pages.

- [x] Explorers
- [x] Sneakpeeks
- [x] Teachers
- [x] Quizmasters
- [x] Puzzlepages
- [x] Runaways
- [x] Gamiverses
- [x] Magimerchants

## Taxonomy

- [x] `/level/1/` … `/level/4/` (no products exist at levels 5–6, as in V1)
- [x] `/subject/language/`, `/subject/mathematics/`, `/subject/science/`,
      `/subject/skills/`, `/subject/social/`, `/subject/world/`
- [x] `/spell/<term>/` — all term pages built; sample opened: `/spell/my-first-sounds/`
- [x] `/charm/<term>/` — sample opened: `/charm/` and `/charm/board-game/`
- [x] `/language/en/` (and the other language terms)
- [x] `/age/<value>/`, `/duration/<value>/`, `/difficulty/<value>/`, `/setup/<value>/`
- [x] `/color/<value>/`, `/mature/<value>/`, `/textless/<value>/`, `/parallel-play/<value>/`
- [x] `/guardian-required/<value>/`, `/hybrid/<value>/`, `/indoors/<value>/`, `/outdoors/<value>/`
- [x] `/single-use/<value>/`, `/double-sided-required/<value>/`, `/customizable/<value>/`
- [x] `/interactive-media/<value>/`, `/multiplayer-mode/<value>/`, `/activity-structure/<value>/`

## Products

- [x] Digital product pages (the shared template renders every product route)
- [x] Multi-image product with carousel — `/explorers/level-1/language/once-upon-a-rhyme/`
- [x] Product with video in the carousel — `/explorers/video-games/into-my-arms/`
- [x] Product with audio media — `/explorers/music/dont-forget-me/` (media is prose, not gallery)
- [ ] One free digital product per Faction — data has free products; no per-faction browser pass
- [ ] One paid digital product per Faction — same
- [ ] One physical product — no public product sets `physical: true`
- [ ] One product with multiple variants — only the draft `/magimerchants/test-item/` has two SKUs
- [ ] One product with external links/source code — template path exists, not opened
- [ ] One bundle — only the draft `/magimerchants/test-bundle/` exists
- [ ] One product with no buy button / coming soon — template path exists, not opened

## Info

- [x] `/info/about/`
- [x] `/info/philosophy/`
- [x] `/info/faq/`
- [x] `/info/contact/`
- [x] `/info/privacy-policy/`
- [x] `/info/terms-and-conditions/`
- [x] `/info/curriculum/`
- [x] `/info/curriculum-old/` — kept at the same URL; level banners demoted to `h2`
- [x] `/info/free-resources/`
- [x] `/info/search/` — heading and form render; Pagefind assets are an M07 dependency
- [x] `/info/the-helpful-hat/` — datalist, `?query=` deep link and suggested order work
- [x] `/info/library/`
- [x] `/info/library/wisdom/`
- [x] `/info/library/devlogs/`
- [x] `/info/library/updates/`
- [x] Library articles (all built; the devlog with a stray `# Conclusion` was demoted to `h2`)

## Browser review

Measured with the overlay dev server (`hugo server --config hugo.toml,hugo.v2.toml`).

| Width | Pages | Result |
| --- | --- | --- |
| 360 | home, product, spell term, charm index, charm term, search, library, free resources, Helpful Hat, curriculum, 404 | no horizontal scroll; one `h1`; product body stacks |
| 768 | home, Teachers, product, media product | no horizontal scroll; two-column product grid; nav scrolls in one row |
| 1440 | home, product | no horizontal scroll; product hero in two columns; 56 px product title |

Interactions exercised in the browser:

- carousel arrows, thumbnails, active state, lightbox `<dialog>` (open, image and alt,
  Escape);
- foldables (collapsed on load, toggle updates `aria-expanded` and `hidden`);
- video slide in the gallery (thumbnail placeholder, `<video>` shown, image hidden);
- Helpful Hat (typing a topic, `?query=` deep link, faction order);
- light/dark toggle (`html` class, `aria-pressed`, persisted value, no flash);
- cart link and Snipcart attributes present on product pages.

## Known exceptions

- **`/index.csv`** — the V1 config emits a Google Merchant Center feed from
  `layouts/home.csv.csv`. The V2 overlay deliberately keeps `home = ["html"]`; the
  feed is M09's deliverable. This is the only route in §6 that V2 does not build.
- **Pagefind** — `/pagefind/pagefind-ui.{css,js}` return 404 until M07 builds the
  index. The search page therefore logs the same missing-asset error as V1.
- **Content-authored broken links** — 52 targets (unpublished products, typo'd
  spells, one `@TODO`) are already broken in V1. They are content issues, not theme
  regressions, and are left for M10/M11.
- **Physical products, variants and bundles** — the public content does not exercise
  these paths yet; only drafts do. The templates and JS are ported but those states
  have not been reviewed against real public data.
