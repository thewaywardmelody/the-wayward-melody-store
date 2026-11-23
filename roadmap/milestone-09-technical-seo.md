# Milestone 09 — Technical SEO & Structured Data

| | |
| --- | --- |
| Status | Not started |
| Depends on | 03 |
| Blocks | 10, 14 |
| Owner decisions | Meta description wording, Merchant Center categories, Search Console access |
| Primary files | `layouts/_partials/head.html`, `layouts/_partials/seo/*`, `layouts/home.csv.csv`, `static/robots.txt` or Hugo config, `static/_redirects` (only if needed) |
| Contract | [shared-contract.md](shared-contract.md) · [VOICE.md](../VOICE.md) |

## 1. Outcome

Every public page has a unique, accurate title and description, a canonical URL, Open Graph/Twitter metadata, and valid structured data where it is honest to use it. The sitemap, robots file and Google Merchant Center CSV are valid. Internal linking is deliberate, and there are no orphan pages or accidental duplicates.

This is technical SEO, not copywriting. The copy pass is M10.

## 2. Current state

- `head.html` has a fixed site description, a canonical URL, a favicon and a title from `func/get-title.html`.
- No Open Graph, Twitter card, JSON-LD or per-page meta description.
- `get-title` appends `| <Site.Title>` to every page; the home page is "Home Page | The Wayward Melody | ...".
- The home page has no description control; product verse lives in `description`, which is not a good meta description.
- `home.csv.csv` has only `id,title,description,link,price,image_link,availability`; `availability` is always `in_stock`; `description` is truncated page content; `image_link` can be empty or malformed.
- There is no 404 template, no explicit robots rules beyond Hugo's default, and no redirect plan because URLs should not change.
- The joke reviews on the home page must never be marked up as reviews.

## 3. Metadata partial

Create `layouts/_partials/seo/meta.html` and include it from `head.html`.

It must output:

- `<title>` — unique, human, ≤ 60 characters where possible.
- `<meta name="description">` — 140–160 characters, unique, plain language.
- `<link rel="canonical">` — absolute, no query string, self-referencing on paginated pages.
- `<meta name="robots">` — `index,follow,max-image-preview:large` by default; `noindex,follow` for search, 404, dev/styleguide; `noindex,nofollow` for drafts.
- Open Graph: `og:type`, `og:site_name`, `og:title`, `og:description`, `og:url`, `og:image`, `og:image:alt`, `og:locale`.
- Twitter: `summary_large_image`, title, description, image.
- Article dates for library pages.
- Product price/availability only if it is accurate; otherwise omit.

### 3.1 Title rules

| Page | Pattern | Example |
| --- | --- | --- |
| Home | Custom, promise + category | `Educational Games & Teaching Resources | The Wayward Melody` |
| Faction root | `Faction — what it is` | `Teachers — Printable Teaching Resources | The Wayward Melody` |
| Level term | `Level n — label` | `Level 2 — Amateur Apprentice | The Wayward Melody` |
| Subject term | `Subject resources` | `Language Teaching Resources | The Wayward Melody` |
| Spell term | `Topic label — resources` | `My First Numbers — Teaching Resources | The Wayward Melody` |
| Charm term | `Charm type — resources` | `Printable Escape Kits | The Wayward Melody` |
| Product | `Product title` | `My First Sounds | The Wayward Melody` |
| Article | `Article title` | `What are Serious Games? | The Wayward Melody` |
| Info page | `Page title` | `Philosophy | The Wayward Melody` |
| Search | `Search` | `Search | The Wayward Melody` (noindex) |

- Put the page-specific part first.
- Do not repeat the Faction and the subject if the result is a 100-character keyword pile.
- Product titles are unique; do not append the charm unless it disambiguates.
- The home title is the only one that may use a `&` and a category list; keep it human.

### 3.2 Description rules

Resolution order:

1. `metaDescription` frontmatter, if present and owner-approved.
2. A page-specific generated sentence from the summary/description (not the verse).
3. The first 150 characters of the plain content.
4. A site fallback that is honest about the page.

Rules:

- 140–160 characters; one or two sentences.
- No verse, no truncated mid-word, no "Read more".
- Include the primary topic once, naturally.
- No exclamation marks, no fake claims.
- Every product page needs a unique description; if it does not have one, generate a plain sentence from its title, subject, level and contents, and mark it `[[OWNER REVIEW]]`.
- Do not use the same description on every page.

### 3.3 Canonical rules

- `absURL` on `.RelPermalink`, with `https://thewaywardmelody.com` as the base.
- Strip query strings and fragments.
- Paginated pages canonical to themselves, not page 1.
- Search, 404 and dev pages are `noindex`; they may still have a canonical.
- Taxonomies and terms canonical to their own URL.
- No `canonical` to a different host; no www/non-www mix.

### 3.4 Social image

- Default: a new 1200×630 brand image (register in `docs/placeholders.md`).
- Product: first product image, cropped/processed to 1200×630 if possible; otherwise the original with `og:image:width/height`.
- Article: first image or the default.
- Every image has `og:image:alt`.
- Until the owner supplies the default image, use a neutral placeholder and do not ship a broken URL.

## 4. Structured data

Create `layouts/_partials/seo/schema.html` (or separate partials) that emits JSON-LD with `jsonify` and `<script type="application/ld+json">`.

### 4.1 Organization + WebSite (home and all pages)

```json
{
  "@context": "https://schema.org",
  "@type": "Organization",
  "name": "The Wayward Melody",
  "url": "https://thewaywardmelody.com",
  "logo": "https://thewaywardmelody.com/css/logos/twwm_favicon_detailed.png",
  "founder": { "@type": "Person", "name": "Tiamo Pastoor" },
  "sameAs": ["https://pandaqi.com", "https://tiamopastoor.com", "https://eltroubadour.com"]
}
```

Add `WebSite` + `SearchAction`:

```json
{
  "@context": "https://schema.org",
  "@type": "WebSite",
  "name": "The Wayward Melody",
  "url": "https://thewaywardmelody.com",
  "potentialAction": {
    "@type": "SearchAction",
    "target": "https://thewaywardmelody.com/info/search/?query={search_term_string}",
    "query-input": "required name=search_term_string"
  }
}
```

Do not invent a physical address, phone number, VAT number or ratings. Use only facts the owner publishes.

### 4.2 BreadcrumbList

- On every page with visible breadcrumbs.
- Items match the visible breadcrumb exactly.
- Last item has no `item` URL (current page) or uses the canonical URL; follow the current Google guidance.

### 4.3 Product

For a single-variant product:

```json
{
  "@context": "https://schema.org",
  "@type": "Product",
  "name": "My First Sounds",
  "description": "A plain, owner-approved description…",
  "image": ["https://thewaywardmelody.com/…/my-first-sounds-header.webp"],
  "sku": "my-first-sounds",
  "url": "https://thewaywardmelody.com/teachers/level-1/language/my-first-sounds/",
  "brand": { "@type": "Brand", "name": "The Wayward Melody" },
  "offers": {
    "@type": "Offer",
    "url": "…",
    "priceCurrency": "EUR",
    "price": "0.00",
    "availability": "https://schema.org/InStock",
    "itemCondition": "https://schema.org/NewCondition"
  }
}
```

- Multi-variant: `AggregateOffer` with `lowPrice`, `highPrice`, `priceCurrency`, `offerCount`, `availability`. Do not invent a single price.
- Free: `price: "0.00"` and `InStock`.
- Unavailable/coming soon: `OutOfStock` or `PreOrder` only if accurate.
- `description`: use the plain meta description, not the verse.
- `image`: absolute URLs, first image first.
- `sku`: the stable `id` or the real SKU.
- `brand`: only if it is a real brand; otherwise use the store name or omit.
- No `aggregateRating`, `review` or `ratingValue` unless real, verifiable reviews exist. The current home-page joke reviews are not reviews and must never be marked up.

### 4.4 Article / BlogPosting

- `headline`, `description`, `datePublished`, `dateModified`, `author` (Person, Tiamo Pastoor), `publisher` (Organization), `image`, `mainEntityOfPage`.
- Only for real articles in the library.
- Do not mark up product descriptions as articles.

### 4.5 FAQPage

- Only on `/info/faq/` (and only if the questions/answers are visible on the page).
- Use the real visible FAQ text; do not add hidden questions.
- If the FAQ uses foldable shortcodes, generate the JSON-LD from the same data or hand-maintain a matching set and test.
- Do not mark up the home-page FAQ teaser as FAQPage unless the answers are visible there.

### 4.6 ItemList

- Faction roots, subject/level/charm/spell term pages: a list of the visible products, in the same order.
- Each item has `position`, `url`, `name`.
- Do not include hidden paginated items.

## 5. Sitemap, robots and RSS

- Hugo generates `sitemap.xml`; verify it includes every public canonical URL.
- Exclude search, 404, dev/styleguide and any draft.
- Keep `enableRobotsTXT = true`; add a `static/robots.txt` only if Hugo's default is insufficient.
- `robots.txt`:

```
User-agent: *
Allow: /
Disallow: /dev/
Sitemap: https://thewaywardmelody.com/sitemap.xml
```

- Do not block `/pagefind/`, `/css/`, `/js/` or product images.
- RSS: keep the default for sections that already emit it; add a library feed only if the owner wants one. Do not make RSS a blocker.
- 404: create it (M07), `noindex`, not in the sitemap.

## 6. Google Merchant Center feed (`index.csv`)

Rewrite `layouts/home.csv.csv` with a documented, valid schema. Minimum columns:

| Column | Rule |
| --- | --- |
| `id` | Stable product ID (`Params.id` or real SKU). Unique. |
| `title` | Product title, no promotional text. |
| `description` | Plain description, not verse; 500–5000 characters; HTML stripped. |
| `link` | Absolute canonical product URL. |
| `image_link` | Absolute URL to the first image; required; no empty values. |
| `additional_image_link` | Optional; up to 10 additional images, absolute. |
| `availability` | `in_stock` if purchasable; `out_of_stock` if not; `preorder` only if accurate. |
| `price` | `<amount> EUR`, e.g. `12.50 EUR`; free `0.00 EUR`. |
| `condition` | `new`. |
| `brand` | The real brand or `The Wayward Melody`. |
| `identifier_exists` | `no` only if there is no GTIN/MPN; otherwise follow Merchant Center rules. |
| `google_product_category` | Owner/merchant mapping; leave blank until supplied. |
| `product_type` | Optional; Faction/Charm path. |

Rules:

- Exclude pages that are not products.
- Exclude products without a valid image or price; flag them instead of emitting an invalid row.
- Do not emit the verse as the description; strip Markdown and truncate at a sentence boundary.
- Validate the CSV with a Bun-only script (no dependency):
  - header present;
  - row count = product count (minus documented exclusions);
  - no duplicate IDs;
  - every link/image absolute;
  - every price matches `^\d+\.\d{2} EUR$`;
  - every availability in the allowed set.
- Record the validation command and output in the handoff.

## 7. Redirects and URL stability

- V2 must preserve every existing URL. Do not rename sections, taxonomies or product slugs.
- If a URL must change, create a 301 redirect and a test. Prefer Cloudflare `_redirects` (static file, no server) over Hugo aliases (meta refresh). Ask the owner before any public URL change.
- `/info/curriculum-old/` is legacy. Decide with the owner: keep, redirect to `/info/curriculum/`, or remove. Record the decision.
- Trailing slashes must be consistent. Hugo's default is a trailing slash; do not mix.
- Test old URLs after the theme switch.

## 8. Internal linking

- Every product is reachable from its Faction root, level term, subject term, spell term and charm term. The taxonomy system already does most of this; verify it.
- Breadcrumbs on every non-home page.
- Product page: comes before / same topic / comes after; related products in the same Faction.
- Faction root: link to levels, subjects, curriculum and Helpful Hat.
- Library articles: link to relevant spells, products, curriculum and other articles.
- Home: at least 12 internal links (M06).
- Footer: four clear groups (M07).
- No orphan pages: a crawl of the sitemap should reach every page from the home page in ≤ 3 clicks.
- Link text is descriptive; no "click here".

## 9. Image SEO

- Descriptive filenames (already mostly descriptive; do not rename existing files without a redirect/update).
- Alt text describes purpose; no keyword stuffing.
- `width`/`height`, `srcset`, `loading`, `decoding`.
- Product first image is canonical in OG/Product schema.
- Do not use CSS background images for content images.
- SVG decorations are not indexed.

## 10. GEO (generative engine optimization)

- Put a clear factual summary near the top of key pages: what it is, who it is for, what you get.
- Keep the author/about information visible and consistent.
- Use real headings and lists; generative engines parse structure.
- Answer real questions on the FAQ; do not invent Q&A.
- Cite sources in library articles where the owner already does; do not add fake citations.
- Optional `llms.txt` with a short site summary and links, only with owner approval. It is not a substitute for crawlable HTML.
- No hidden text, no AI-only keyword blocks, no doorway pages.

## 11. Measurement and validation

- Google Search Console: owner access; submit the sitemap; check coverage after launch.
- Bing Webmaster Tools: optional; owner.
- Google Merchant Center: validate the feed; fix disapprovals.
- Rich Results Test: Product, Article, Breadcrumb, FAQ.
- Schema Markup Validator: no errors.
- PageSpeed Insights: performance/SEO/accessibility spot check (no dependency).
- A Bun-only link checker can crawl `public/` and report internal 404s; no external dependency.
- Record the exact URLs/tools used and the result. Do not claim "validated" without a result.

## 12. Acceptance criteria

- [ ] Every public page has a unique title and meta description, or a documented generated fallback.
- [ ] Every page has a canonical URL, OG and Twitter metadata.
- [ ] Search/404/dev pages are `noindex`; product/article pages are indexable.
- [ ] Organization, WebSite/SearchAction, BreadcrumbList and Product/Article schema are valid.
- [ ] No fake reviews/ratings are marked up.
- [ ] FAQPage matches visible FAQ content.
- [ ] Sitemap includes every public URL and excludes dev/search/404.
- [ ] `robots.txt` is valid and points to the sitemap.
- [ ] `index.csv` has the documented columns, no duplicates, valid prices/URLs/images.
- [ ] URLs are unchanged, or 301s are in place and tested.
- [ ] Every product is reachable within 3 clicks and linked from its hubs.
- [ ] Image alt/width/height/srcset are correct.
- [ ] Validation results are recorded.
- [ ] Copy changes are in the prose log; placeholders are registered.

## 13. Risks and rollback

- **Risk:** generated descriptions are generic or duplicated. Mitigation: require page-specific `metaDescription` for key pages; audit duplicates with a script.
- **Risk:** Product schema exposes wrong prices/availability. Mitigation: derive from `get-product-data`, test free/physical/variant/unavailable cases.
- **Risk:** the Merchant feed emits invalid rows. Mitigation: validate with the Bun script; exclude and report missing data.
- **Risk:** the joke reviews get marked up. Mitigation: never emit review schema; remove them from the home page (M06).
- **Rollback:** SEO partials are isolated; revert `head.html` to the V1 metadata if needed. URLs are unchanged, so rollback is low-risk.

## 14. Handoff notes

```markdown
## Handoff — M09
- Metadata partial:
- Titles/descriptions:
- Schema implemented:
- Sitemap/robots:
- Merchant feed:
- Redirects:
- Validation results/links:
- Copy changes/placeholders:
- Checks not run and why:
- Next milestone ready? yes/no
```
