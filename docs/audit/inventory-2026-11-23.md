# Inventory — 2026-11-23

File-by-file inventory of the live theme, with a V2 owner decision and target milestone. This is the M01 companion to [baseline-2026-11-23.md](baseline-2026-11-23.md).

**Rules for this table:** "Port" means copy the behaviour into the V2 theme; "Replace" means design and implement anew; "Delete" means do not carry it into V2. Nothing here changes the live theme in M01.

## 1. Routes

Grouped counts for the 947 built routes:

| Group | Count | Examples |
| --- | --- | --- |
| Product pages | 306 | `/explorers/level-1/language/once-upon-a-rhyme/` |
| Pagination | 278 | `/page/2/`, `/spell/halloween/page/2/` |
| Taxonomy terms | 254 | `/level/1/`, `/subject/language/`, `/spell/halloween/` |
| Library articles | 48 | `/info/library/devlogs/colorcross/`, `/info/library/wisdom/can-games-beat-school/` |
| Taxonomy indexes | 27 | `/spell/`, `/charm/`, `/categories/` |
| Info pages | 11 | `/info/about/`, `/info/curriculum/`, `/info/search/` |
| Product-layout landing pages | 9 | `/teachers/level-1/language/pre-reader-prompt-cards/` |
| Faction roots | 8 | `/explorers/` … `/magimerchants/` |
| Library section indexes | 3 | `/info/library/devlogs/`, `/info/library/updates/`, `/info/library/wisdom/` |
| Home | 1 | `/` |
| Library index | 1 | `/info/library/` |
| Other | 1 | `/info/` |

Not built: `/404.html`; the draft `magimerchants/test-bundle/` and `magimerchants/test-item/`.

## 2. Entry layouts (13)

| File | Role | V2 decision | Milestone |
| --- | --- | --- | --- |
| `baseof.html` | Page shell, `<main>`, theme classes | Replace | M02 |
| `home.html` | Home page; dev webhook bundles | Replace | M06 |
| `home.csv.csv` | Google Merchant feed | Keep; audit against product schema | M09 |
| `section.html` | Faction/section lists | Replace | M03 |
| `single.html` | Products + articles + info pages | Replace (split product/article if needed) | M03, M08 |
| `taxonomy.html` | Taxonomy index pages | Replace | M07 |
| `term.html` | Term pages; three different layouts in one file | Replace | M03, M07 |
| `library/list.html` | Library index | Replace | M03 |
| `search/single.html` | Pagefind search | Replace | M07 |
| `curriculum/single.html` | Curriculum | Port | M03 |
| `custom/single.html` | `curriculum-old` | Port or retire (URL decision needed) | M14 |
| `free-resources/single.html` | Free resources | Port | M03 |
| `the-helpful-hat/single.html` | Helpful Hat tool | Port | M12 |

## 3. Partials (57)

| File | V2 decision | Milestone |
| --- | --- | --- |
| `foot.html` | Port (single JS entry) | M02 |
| `head.html` | Replace (split metadata/tokens/preloads) | M02, M09 |
| `snipcart.html` | Port | M13 |
| `navigation/header.html` | Replace | M07 |
| `navigation/footer.html` | Replace | M07 |
| `navigation/faction-list.html` | Replace | M06 |
| `navigation/curriculum-navigation-block.html` | Port | M03 |
| `navigation/navigation-article.html` | Port | M03 |
| `navigation/navigation-button.html` | **Delete (unreferenced)** | M02 |
| `navigation/pagination.html` | Replace | M07 |
| `navigation/quick-links-block.html` | Port | M07 |
| `navigation/search-block.html` | Replace | M07 |
| `navigation/search-form.html` | Replace | M07 |
| `products/product-summary.html` | Replace | M08 |
| `products/product-list.html` | Replace | M03, M08 |
| `products/product-summary-external.html` | Replace/merge | M08 |
| `products/product-list-external.html` | Port/merge | M08 |
| `products/product-details.html` | Replace | M08 |
| `products/product-tagline.html` | Port | M08 |
| `products/product-button.html` | Port | M13 |
| `products/product-button-list.html` | Port | M13 |
| `views/banner-image.html` | **Delete** (replaced by staff banner) | M04 |
| `views/double-view.html` | Port | M02 |
| `views/faction-icon.html` | Port | M03 |
| `views/faction-list.html` | Replace | M06 |
| `views/library-article.html` | Replace | M03 |
| `views/link-list.html` | Port | M08 |
| `views/metadata-item.html` | Port | M08 |
| `views/metadata-list.html` | **Delete (unreferenced)** | M02 |
| `views/metadata-navigation.html` | Port | M07 |
| `views/metadata-navigation-item.html` | Port | M07 |
| `views/metadata-navigation-single.html` | Port | M08 |
| `views/promo-data.html` | Port | M07, M10 |
| `views/review.html` | **Delete** (parody reviews leave the home page) | M06 |
| `views/section-foldable.html` | Replace with native disclosure | M12 |
| `views/subject-list.html` | Replace | M06 |
| `views/taxonomy-icon-line.html` | Port | M07 |
| `func/de-capitalize.html` | Port | M03 |
| `func/get-all-taxonomies.html` | Port | M07 |
| `func/get-all-with-spell.html` | Port | M03 |
| `func/get-all-with-spells.html` | **Delete (unreferenced)** | M03 |
| `func/get-curriculum-data.html` | Port | M03 |
| `func/get-curriculum-data-old.html` | **Delete (unreferenced)** | M03 |
| `func/get-curriculum-navigation-data.html` | Port | M03 |
| `func/get-index-of.html` | Port | M03 |
| `func/get-level.html` | Port | M03 |
| `func/get-main-spell.html` | Port | M03 |
| `func/get-next-spell.html` | Port | M03 |
| `func/get-previous-spell.html` | Port | M03 |
| `func/get-product-data.html` | Port, then split if it grows | M03, M08 |
| `func/get-spell-matching-faction.html` | Port | M03 |
| `func/get-subject.html` | Port | M03 |
| `func/get-tagline.html` | Port | M08 |
| `func/get-taxonomy-data.html` | Port | M07 |
| `func/get-title.html` | Replace (unique titles/SEO) | M09 |
| `func/is-asset-too-big.html` | Port | M03 |
| `func/is-product-valid.html` | Port | M13 |

## 4. Shortcodes (13)

| File | Uses | V2 decision | Milestone |
| --- | --- | --- | --- |
| `banner-image.html` | 4 | **Delete** | M04 |
| `double-view.html` | 41 | Port | M02 |
| `double-view-item.html` | 41 | Port | M02 |
| `example.html` | 19 | Port | M03 |
| `image-carousel.html` | 0 | **Delete (unreferenced)** | M02 |
| `metadata-navigation.html` | 8 | Port | M07 |
| `product-list-external.html` | 0 | **Delete (unreferenced)** | M02 |
| `product-summary-external.html` | 0 | **Delete (unreferenced)** | M02 |
| `remark.html` | 153 | Port | M03 |
| `section-centered.html` | 1 | Port | M02 |
| `section-foldable.html` | 42 | Replace | M12 |
| `table-of-contents.html` | 0 | **Delete (unreferenced)** | M02 |
| `update.html` | 8 | Port | M03 |

## 5. JavaScript (10 modules + webhook)

| File | V2 decision | Milestone |
| --- | --- | --- |
| `index.ts` | Port as the single entry | M02 |
| `lightDarkMode.ts` | Port | M02 |
| `dynamicSections.ts` | Port/replace | M03 |
| `search.ts` | Replace | M07 |
| `promoLoader.ts` | Port | M10 |
| `externalProducts.ts` | Port | M08 |
| `bundledProducts.ts` | Port (bundle flow) | M13 |
| `variantPicker.ts` | Port (variant flow) | M13 |
| `gestures.ts` | Keep only while `variantPicker` needs it | M03/M13 |
| `shippingZones.ts` | Keep only while `variantPicker` needs it | M13 |
| `webhook/*.ts` (7 files) | **Delete from V2**; dev-only bundles, not emitted in production | M02 |
| `assets/jsconfig.json` | Port | M02 |

## 6. Styles

| File | V2 decision | Milestone |
| --- | --- | --- |
| `assets/sass/index.scss` | Replace with layered `main.scss` + partials | M02 |

## 7. Dead-code candidates

Unreferenced by any template or content file:

- `func/get-all-with-spells.html`
- `func/get-curriculum-data-old.html`
- `navigation/navigation-button.html`
- `views/metadata-list.html`
- shortcodes `image-carousel`, `product-list-external`, `product-summary-external`, `table-of-contents`

Conditionally dead:

- `webhook/*` is built only when the home page renders in a non-production environment; it is not part of a production build.
- `gestures.ts` and `shippingZones.ts` are imported only by `variantPicker.ts`; the variant path has no live product.
- `bundledProducts.ts` targets the bundle flow; the only bundle is a draft.

Do not delete these from the live theme in M01. Deletion happens in the V2 theme only.

## 8. Content and assets

| Metric | Value |
| --- | --- |
| Markdown files | 476 |
| `type: "product"` | 373 |
| Drafts | 58 |
| Built product pages | 315 (306 with buy button + 9 landing pages) |
| Media files in `content/` | 1,566 |
| `content/` size | 179 MB |
| Banner images | 82 files, 9.7 MB |
| Fonts | 8 WOFF2, 516 KB |
| Theme `static/` | 14 MB |
| Built HTML | 947 files, 56.2 MiB |
| Built total | 248.2 MiB, 3,533 files |

Product frontmatter coverage: every built product has `image`; none sets `physical`, `productsPlatform` or a live `products:` list; one draft bundle sets `bundle`.

Pages referencing the banner component: 7 template call sites (`views/banner-image`) plus 4 shortcode uses in content. The home page uses it for every section title, which is why it has 7 `h1`s.
