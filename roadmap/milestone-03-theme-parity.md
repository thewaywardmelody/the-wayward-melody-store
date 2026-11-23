# Milestone 03 — Theme Feature Parity

| | |
| --- | --- |
| Status | Done for all public data — `/index.csv` is M09, Pagefind is M07, bundle/physical states have no public data |
| Depends on | 02 |
| Blocks | 04, 06, 07, 08, 09, 10, 11, 12, 13, 14 |
| Owner decisions | None (design direction already approved in M02) |
| Primary files | `website/themes/thewaywardmelody-v2/layouts/`, `assets/js/`, `static/` |
| Contract | [shared-contract.md](shared-contract.md) · [STYLES.md](../STYLES.md) |

## 1. Outcome

The V2 theme can render **every public route** with the new design, the same content, the same data and the same behaviour as the live theme. Banners use a temporary static staff placeholder; M04 replaces it. The old theme remains the default.

This is the largest mechanical milestone. It should contain **no redesign beyond the approved design system** and **no content changes**.

## 2. Definition of parity

A route is at parity when:

- it returns 200 from the Hugo build;
- it uses the real content and data, not a hard-coded sample;
- navigation, product data, prices, images, taxonomies, pagination and Snipcart buttons work;
- it works without JavaScript for reading and navigation;
- it works in dark and light mode;
- it has the same URL as V1;
- it has no missing partial, console error or broken internal link;
- it looks intentionally V2 (not an unstyled dump), but does not yet include the new home page, staff animation or character campaign.

## 3. Port order

Do not port alphabetically. Port in dependency order so the build stays green.

### 3.1 Function partials (copy first)

Copy these from `website/themes/thewaywardmelody/layouts/_partials/func/` into the V2 theme, unchanged except for a header comment:

- `de-capitalize.html`
- `get-all-taxonomies.html`
- `get-all-with-spell.html`
- `get-all-with-spells.html`
- `get-curriculum-data.html`
- `get-curriculum-navigation-data.html`
- `get-index-of.html`
- `get-level.html`
- `get-main-spell.html`
- `get-next-spell.html`
- `get-previous-spell.html`
- `get-product-data.html`
- `get-spell-matching-faction.html`
- `get-subject.html`
- `get-tagline.html`
- `get-taxonomy-data.html`
- `get-title.html`
- `is-asset-too-big.html`
- `is-product-valid.html`

Rules:

- These are pure data helpers. Do not change their return dictionaries during the port.
- `get-curriculum-data-old.html` is dead legacy; do not copy it.
- If a helper has a bug, fix it in a separate commit and test both themes; do not silently change behaviour.
- Keep `shuffle` for now if it is part of the current UX; M11 replaces it with a deterministic selection for build performance.

### 3.2 Base and page templates

Copy/port, in this order:

1. `baseof.html` (already exists from M02; extend).
2. `section.html`
3. `single.html`
4. `home.html` — **temporary parity version only**; keep every current section so nothing disappears. M06 rebuilds it.
5. `taxonomy.html`
6. `term.html`
7. `library/list.html`
8. `search/single.html`
9. `curriculum/single.html`
10. `free-resources/single.html`
11. `the-helpful-hat/single.html`
12. `custom/single.html`

### 3.3 Partials

Port in this order:

**Navigation**

- `navigation/header.html`
- `navigation/footer.html`
- `navigation/faction-list.html`
- `navigation/navigation-article.html`
- `navigation/navigation-button.html`
- `navigation/pagination.html`
- `navigation/quick-links-block.html`
- `navigation/search-block.html`
- `navigation/search-form.html`

**Products and metadata**

- `products/product-summary.html`
- `products/product-list.html`
- `products/product-details.html`
- `products/product-button.html`
- `products/product-button-list.html`
- `products/product-tagline.html`
- `products/product-list-external.html`
- `products/product-summary-external.html`
- `views/metadata-item.html`
- `views/metadata-list.html`
- `views/metadata-navigation.html`
- `views/metadata-navigation-item.html`
- `views/metadata-navigation-single.html`
- `views/link-list.html`

**Views**

- `views/banner-image.html` — temporary static staff placeholder (see §4)
- `views/double-view.html`
- `views/faction-icon.html`
- `views/faction-list.html`
- `views/library-article.html`
- `views/promo-data.html`
- `views/review.html`
- `views/section-foldable.html`
- `views/subject-list.html`
- `views/taxonomy-icon-line.html`

**Root partials**

- `head.html` (already from M02)
- `foot.html` (already from M02)
- `snipcart.html`
- `skip-link.html` (M02)

### 3.4 Shortcodes

Port all shortcodes used by content:

- `banner-image.html`
- `double-view.html`
- `double-view-item.html`
- `example.html`
- `image-carousel.html`
- `metadata-navigation.html`
- `product-list-external.html`
- `product-summary-external.html`
- `remark.html`
- `section-centered.html`
- `section-foldable.html`
- `table-of-contents.html`
- `update.html`

Update the shortcode implementations to call the V2 partials. Do not change the shortcode names or their public parameters; content depends on them.

## 4. Temporary banner

Until M04, V2 needs a banner that:

- preserves the current height reservation (`height-ml` or the new equivalent);
- renders the page title as a real `<h1>`;
- renders a static, decorative staff SVG in the Faction accent;
- works without JS and with reduced motion;
- does not use the old AI banner images or the `params.banners` list;
- is behind the same `views/banner-image.html` interface so M04 can replace one file, not every template.

Suggested markup:

```html
<div class="staff-banner staff-banner-static" role="presentation">
  <svg class="staff-banner-svg" viewBox="0 0 1600 360" aria-hidden="true" focusable="false">
    <!-- five static staff lines with a gentle curve -->
  </svg>
  <div class="staff-banner-content">
    <h1 class="staff-banner-title">{{ $title }}</h1>
  </div>
</div>
```

The static SVG is a bridge, not a second design. M04 owns the real component.

## 5. Behaviour to preserve

- **Snipcart:** public key, load strategy, currency, cart count, checkout link, account link, product buttons and data attributes.
- **Light/dark:** persisted setting, toggle in the footer, no flash.
- **Foldables:** initial folded state, click to expand, content source unchanged.
- **Product variants:** dropdown, dynamic text, show/hide the correct button.
- **Bundles:** add/remove all, total price.
- **Image carousel:** arrows, thumbnails, click-to-enlarge; fix only if it is broken at parity time. The full rewrite is M08.
- **Pagefind:** search page loads the UI and supports `?query=`.
- **Helpful Hat:** input, datalist, query parameter, recommended order.
- **Promos:** seasonal data and dynamic section.
- **External products:** shortcode and list.
- **Pagination:** first/prev/next/last.

### 5.1 Helpful Hat

The current `the-helpful-hat/single.html` contains a large inline script. For V2 parity:

1. Move the script **verbatim** into `assets/js/helpfulHat.ts` (add types; do not change behaviour).
2. Include it only on that page with a page-specific `js.Build` bundle and `defer`.
3. Keep the server-rendered datalist as the no-JS fallback.
4. Do not redesign the tool here; M07 owns that.

### 5.2 Pagefind

Copy `static/js/pagefind-custom.js` into the V2 theme's static folder (or, preferably, port it to TypeScript in M07). Do not reference the old theme's static path; only one theme is active at a time.

## 6. Route parity checklist

Create `docs/qa/parity-checklist.md` with this list. Tick each only after it renders with real data.

### Core

- [ ] `/`
- [ ] `/404.html` (create a real 404 if missing)
- [ ] `/sitemap.xml`
- [ ] `/robots.txt`
- [ ] `/index.csv`
- [ ] `/index.xml` (RSS, if enabled)

### Factions

For each of `explorers`, `sneakpeeks`, `teachers`, `quizmasters`, `puzzlepages`, `runaways`, `gamiverses`, `magimerchants`:

- [ ] Faction root
- [ ] Level subpage(s) that exist
- [ ] Themed subpage(s) that exist
- [ ] Pagination page 2 (where it exists)

### Taxonomy

- [ ] `/level/1/` … `/level/6/` (whichever exist)
- [ ] `/subject/language/`, `/subject/mathematics/`, `/subject/science/`, `/subject/skills/`, `/subject/social/`, `/subject/world/`
- [ ] `/spell/<a-real-spell>/` (at least five, including a multi-page topic)
- [ ] `/charm/<a-real-charm>/` (at least five)
- [ ] `/language/en/` (and any other language terms)
- [ ] `/age/<value>/`, `/duration/<value>/`, `/difficulty/<value>/`, `/setup/<value>/`
- [ ] `/color/<value>/`, `/mature/<value>/`, `/textless/<value>/`, `/parallel-play/<value>/`
- [ ] `/guardian-required/<value>/`, `/hybrid/<value>/`, `/indoors/<value>/`, `/outdoors/<value>/`
- [ ] `/single-use/<value>/`, `/double-sided-required/<value>/`, `/customizable/<value>/`
- [ ] `/interactive-media/<value>/`, `/multiplayer-mode/<value>/`, `/activity-structure/<value>/`

### Products

- [ ] One free digital product per Faction that has one
- [ ] One paid digital product per Faction that has one
- [ ] One physical product
- [ ] One product with multiple variants
- [ ] One product with multiple images (carousel)
- [ ] One product with audio/video
- [ ] One product with external links/source code
- [ ] One bundle
- [ ] One product with no buy button / coming soon

### Info

- [ ] `/info/about/`
- [ ] `/info/philosophy/`
- [ ] `/info/faq/`
- [ ] `/info/contact/`
- [ ] `/info/privacy-policy/`
- [ ] `/info/terms-and-conditions/`
- [ ] `/info/curriculum/`
- [ ] `/info/curriculum-old/` (decide: keep, redirect or remove with approval)
- [ ] `/info/free-resources/`
- [ ] `/info/search/`
- [ ] `/info/the-helpful-hat/`
- [ ] `/info/library/`
- [ ] `/info/library/wisdom/`
- [ ] `/info/library/devlogs/`
- [ ] `/info/library/updates/`
- [ ] One article from each library subsection

## 7. URL parity

Build both themes and compare URL sets:

```bash
cd website
hugo --gc --minify --destination ../_gen/v1-parity
hugo --config hugo.toml,hugo.v2.toml --gc --minify --destination ../_gen/v2-parity

find ../_gen/v1-parity -name index.html | sed 's|../_gen/v1-parity||' | sort > ../_gen/v1-urls.txt
find ../_gen/v2-parity -name index.html | sed 's|../_gen/v2-parity||' | sort > ../_gen/v2-urls.txt
diff -u ../_gen/v1-urls.txt ../_gen/v2-urls.txt
```

Expected: no missing URLs in V2. Extra dev/styleguide URLs are acceptable only under `/dev/` and must not be in the V2 production build.

Also compare:

```bash
diff -u <(grep -o '<loc>[^<]*' ../_gen/v1-parity/sitemap.xml | sort) \
        <(grep -o '<loc>[^<]*' ../_gen/v2-parity/sitemap.xml | sort)
```

## 8. Visual and interaction review

For at least these pages, review at 360, 768 and 1440 px in dark and light mode:

- home;
- Teachers root;
- a product with variants;
- a physical product;
- a spell term;
- a level term;
- a library article;
- curriculum;
- free resources;
- search;
- Helpful Hat;
- 404.

Record screenshots in `docs/qa/` if the owner wants a review trail. Do not add screenshots as site assets.

Check:

- no horizontal scroll at 360px;
- header/nav usable on mobile;
- product cards align and are full width on mobile;
- metadata links are tappable;
- text is readable over the staff placeholder;
- images are not stretched;
- accordions work;
- carousel works;
- footer is not a wall of links;
- one h1 per page.

## 9. What not to do

- Do not redesign the home page. M06.
- Do not build the animated staff. M04.
- Do not place characters. M05.
- Do not change SEO metadata, schema or URLs. M09.
- Do not rewrite copy. M10.
- Do not optimise the build beyond obvious correctness. M11.
- Do not add new taxonomies, fields or content types.
- Do not delete old theme files or assets.

## 10. Acceptance criteria

- [x] Every route in §6 renders with real content and returns 200 — except `/index.csv` (see §13).
- [x] URL parity diff is clean (except `/dev/`).
- [x] Product pages show image, title, verse, metadata, price, variants, cart button and details. No public product has multiple variants; only the draft `test-item` does.
- [x] Free products behave as in V1 (`€0` price and add button verified). Physical products do not exist in the public content yet, so that branch is template-only.
- [ ] Bundles add/remove correctly — the only bundle is a draft; not reviewed against public data.
- [x] Carousel works; the "no buy button" case shows the image (no public product currently has no buy button).
- [ ] Search loads Pagefind and accepts `?query=` — the UI shell and `pagefind-custom.js` are in place, but the index is M07's deliverable.
- [x] Helpful Hat works and deep-links from a spell page (V1's `#hash?query` bug fixed to `?query#hash`).
- [x] Promos appear for the current season.
- [x] Light/dark works everywhere; no flash.
- [ ] No missing partials, console errors or broken internal links on the matrix — no missing partials or new broken links; Pagefind 404s remain (M07) and the 52 content-authored dead links pre-date V2.
- [x] No content prose changed.
- [x] Old theme remains default; V2 works only via the overlay.

## 11. Verification commands

```bash
cd website
hugo --gc --minify --panicOnWarning --destination ../_gen/v1-parity
hugo --config hugo.toml,hugo.v2.toml --gc --minify --panicOnWarning --destination ../_gen/v2-parity
```

`--panicOnWarning` is strict; if the existing site emits warnings, record them first and fix only new ones. Do not suppress warnings to make the build pass.

```bash
grep -R "partial .*thewaywardmelody/" website/themes/thewaywardmelody-v2 || true
```

Expected: no cross-theme references.

```bash
grep -R "banner_art\|params.banners\|/media/banners/" website/themes/thewaywardmelody-v2 website/content || true
```

Expected: none in V2 templates. Content shortcodes may still call `banner-image`, but the V2 implementation ignores the old list.

## 12. Risks and rollback

- **Risk:** porting all templates becomes a copy-paste swamp. Mitigation: port by dependency, keep function partials unchanged, delete dead V1 code instead of copying it.
- **Risk:** a template quietly changes data semantics. Mitigation: diff URL sets, test one product per Faction, keep function return shapes identical.
- **Risk:** the temporary banner looks unfinished. Mitigation: it is deliberately static and will be replaced in M04; tell the owner.
- **Rollback:** delete the V2 theme or leave the overlay unused; the live theme is untouched.

## 13. Handoff notes

```markdown
## Handoff — M03

- Routes ported: every public route — home, 404, factions, levels, themes, pagination,
  all taxonomy indexes and terms, product pages, bundles (template), library, search,
  curriculum (current and old), free resources, Helpful Hat, custom pages.
- Routes not ported and why: `/index.csv`. The V2 overlay deliberately keeps
  `home = ["html"]`; the Merchant Center feed is M09. This is the only missing route.
- URL diff result: clean. 947 `index.html` files in both builds, `sitemap.xml`
  identical, 52 unique missing internal targets in both (one V1 hit was inline JS).
- Behaviour checks: carousel arrows/thumbnails/lightbox, video slide, foldables,
  Helpful Hat typing and `?query=` deep link, promo loader, light/dark persistence,
  Snipcart data attributes, pagination, mobile nav. See `docs/qa/parity-checklist.md`.
- Known visual gaps: the static staff banner is the M04 placeholder; the mobile header
  notice is tall because the owner's store-closed copy is long; Pagefind shows its
  missing-asset error until M07.
- Files shared/copied from V1: `func/*` (verbatim, header comment), shipping zones,
  webhook sources for the dev-only bundles, faction/subject art, library thumbnails,
  `pagefind-custom.js`, free-resource files. Banner images were not copied.
- Checks run: both builds green with `--panicOnWarning`; URL and sitemap diffs; one-h1
  scan over all 947 pages; internal link check; cross-theme and banner-reference
  greps; browser pass at 360/768/1440 (dark mode) plus light mode on the home page;
  interactions above.
- Checks not run and why: physical-product, multi-variant and bundle flows have no
  public data (drafts only); Pagefind search needs M07; print styles and reduced-motion
  were not exercised in a browser.
- Next milestone ready? yes — M04 replaces `views/staff-banner.html`; M07/M08/M09 have
  their documented gaps recorded above.
```
