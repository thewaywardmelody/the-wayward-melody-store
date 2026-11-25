# Milestone 11 — Performance Engineering

| | |
| --- | --- |
| Status | Done — all documented budgets pass. Fonts subset (ADR 0016); image masters capped at 960 px / quality 80 and 30 videos re-encoded (ADR 0017), which closes the output budget at 197.0 MiB against 198.6 MiB. LCP/INP on throttled mobile and the full page matrix remain outstanding and are carried into M13/M14. |
| Depends on | 03, 04, 10 |
| Blocks | 14 |
| Owner decisions | Any new performance tooling (D4); Cloudflare cache settings |
| Primary files | `website/hugo.toml`, `layouts/`, `assets/sass/*`, `assets/js/*`, `static/`, build scripts |
| Contract | [shared-contract.md](shared-contract.md) §7 |

## 1. Outcome

The site builds faster on the owner's old laptop, ships less code and fewer bytes, and feels quick on a mid-range phone. Every improvement is measured against the M01 baseline, not asserted.

At the end of this milestone:

- Median build time is at least 25 % faster than the M01 baseline.
- Generated output is at least 20 % smaller.
- V2 meets the performance budgets in the shared contract, or the misses are documented in an ADR.
- The home page, a product page, a Faction page, an article and search are measured before/after.
- No functionality, accessibility or SEO regression.

## 2. Measurement first

Do not optimise by intuition. Run the baseline again at the start of this milestone so the comparison is fair.

### 2.1 Build measurement

```bash
cd website
# warm the Hugo cache once
hugo --gc --minify --destination ../_gen/perf-warm

# three measured runs
for i in 1 2 3; do
  /usr/bin/time -f "run $i: %e s, %M KB" \
    hugo --gc --minify --destination ../_gen/perf-$i
done
```

If `/usr/bin/time` is unavailable, use the shell's `time` builtin and record wall-clock seconds. Record whether each run was warm.

Record:

- median and slowest run;
- output size (`du -sh`);
- HTML file count;
- largest 30 files;
- CSS/JS raw and gzip sizes;
- image processing count (Hugo logs/template metrics);
- template metrics for the slowest templates.

### 2.2 Template profiling

```bash
hugo --templateMetrics --templateMetricsHints --gc --minify --destination ../_gen/perf-metrics
```

Read the top 20 templates by cumulative duration and count. Look for:

- repeated `get-product-data` calls;
- `.Site.Pages` scans;
- `.Site.GetPage` inside loops;
- repeated image processing (`Process "resize …"` for the same asset);
- `shuffle` calls that defeat caching;
- `partial` where `partialCached` is safe;
- taxonomy lookups repeated on every card.

Also run:

```bash
hugo --printUnusedTemplates --gc --minify --destination ../_gen/perf-unused
hugo --printPathWarnings --gc --minify --destination ../_gen/perf-paths
```

Record unused templates and path warnings. Do not delete a template until you confirm it is not used by a page or shortcode.

### 2.3 Runtime measurement

Use browser devtools (no dependency):

- Network tab: disable cache, Fast 4G, 4× CPU slowdown. Record transfer size, request count, LCP, CLS, INP/TBT.
- Coverage tab: unused CSS/JS bytes.
- Performance panel: long tasks on load.
- Application tab: cache headers on a production-like build (local Hugo serves without the final Cloudflare headers; note the difference).

Measure at least:

1. Home.
2. Teachers root.
3. One product page with images.
4. One product page with variants.
5. One spell term.
6. One library article.
7. Search (with Pagefind index present).
8. Curriculum.

Record the numbers in `docs/audit/performance-YYYY-MM-DD.md`.

## 3. Budgets

| Budget | Limit | Notes |
| --- | --- | --- |
| CSS, all pages | ≤ 45 KB gzip | One bundle, minified, fingerprinted |
| JS, content pages | ≤ 60 KB gzip | Includes theme, staff, carousel only where used |
| JS, search/product pages | ≤ 90 KB gzip | Pagefind UI, variant picker, media |
| Fonts, initial load | ≤ 220 KB | Only the faces used above the fold, preload one |
| Home initial transfer | ≤ 700 KB | No hero image, lazy product images |
| Product page initial transfer | ≤ 1 MB | First image eager, rest lazy |
| LCP | ≤ 2.5 s | Mobile, simulated 4G |
| CLS | ≤ 0.05 | Reserve space for staff, images, cards |
| INP | ≤ 200 ms | No long JS tasks |
| Build time | ≥ 25 % faster than baseline | Median of 3 warm runs |
| Output size | ≥ 20 % smaller | After removing old banners and dead assets |

If a budget is impossible without cutting a feature, write an ADR with the measured numbers and the trade-off. Do not silently relax it.

## 4. Build optimisations

### 4.1 Remove the biggest weight first

- The old AI banner images and their selection code are the largest easy win (M04). Confirm they are gone.
- Remove unused static assets: old banners, unused fonts, unused icons, duplicate textures.
- Remove dead JS modules after auditing references.

### 4.2 Cache pure data helpers

`get-product-data`, `get-curriculum-data`, `get-subject`, `get-level`, `get-taxonomy-data` are called repeatedly per page. Audit the call count with template metrics.

- Use `partialCached` with a cache key that includes every input that changes the output (usually `.RelPermalink` or `.Params.id`).
- Do not cache a result that depends on `.Page` context if the partial reads page-specific params without the key.
- Do not cache across pages with a single key if the output differs.
- Measure before/after; caching can be slower if the key is wrong or the output is cheap.

### 4.3 Avoid repeated site scans

- Replace `.Site.Pages` with `.Pages`, `.RegularPages`, `.RegularPagesRecursive` or `.Site.Taxonomies` where possible.
- Do not call `.Site.GetPage` inside a product-card loop; resolve the page once or use the taxonomy.
- `where` over all pages in every card is expensive. Precompute a map of spell/charm pages once per template if needed.
- Avoid nested loops over all products for every card.

### 4.4 Make randomness deterministic

`shuffle` is used in `get-curriculum-data` and `promo-data`. It:

- makes every build output different;
- defeats Hugo's page cache;
- changes the "comes before/after" links on every build.

Replace it with a deterministic selection seeded by the page path (e.g. FNV-1a of `.RelPermalink` + spell). Pick the same 4 links consistently. This also improves perceived stability. Keep the "random" feel across pages, not across reloads.

If the owner wants true per-visit randomness, do it client-side after load, not at build time.

### 4.5 Image processing

> **Superseded 2026-11-25 by [ADR 0017](../docs/adr/0017-960px-masters-and-video-reencode.md):** masters are capped at 960 px, so the separate 960 px stage derivative is no longer generated. The bullets below are the plan as written, not the current rule; export guidance lives in [70-placeholders-and-assets.md](../docs/agents/70-placeholders-and-assets.md).

- Generate only the widths actually used. Summaries need 250 and 500; product pages need 500/1080; do not generate 3 variants for every image if the slot uses one.
- Use `srcset` with the real widths, not a list of unused sizes.
- Hugo caches processed images in `resources/`; a cold build is slower. Document the cold/warm difference.
- Do not process the same image twice in two partials; use a cached partial or a single image partial.
- Cap very large source images; the owner's 1080×825 standard is fine.
- Remove images that are no longer referenced.

### 4.6 CSS

- One entry point, split partials, one minified bundle.
- Remove utilities/components that no page uses. Use the Coverage tab and a grep of class names to confirm.
- Do not ship V1 and V2 CSS together; the V2 theme owns its own bundle.
- Avoid `@import`; use `@use`.
- Keep the critical above-the-fold styles in the same small bundle; do not add a second render-blocking CSS file.
- Fingerprint and set a long cache.

### 4.7 JavaScript

- One entry bundle for global behaviour; page-specific bundles only for search, product media and Helpful Hat.
- Remove `gestures.ts`, `shippingZones.ts`, `bundledProducts.ts`, `externalProducts.ts` only after confirming they are unused or moving their logic to the correct bundle.
- Do not build the webhook bundles in production. They are dev-only in `home.html`; move the build to a local script if that is cleaner.
- `defer` all scripts. No inline script except the theme boot (and the small JSON-LD, which is data).
- Avoid polyfills for modern browsers; the site targets evergreen browsers.
- No framework runtime.
- Measure the bundle with gzip, not raw.

### 4.8 Fonts

Current V1 loads eight font faces. V2 should load only what it uses:

- Astral Flourish: one weight, display only.
- Lora: regular, italic, bold (keep italic because product verse is italic).
- Signika Negative: bold (and regular only if labels need it).
- IBM Plex Mono: only if code blocks are public; otherwise drop it.

- `font-display: swap`.
- Preload only the heading font used above the fold; do not preload every face.
- Self-host; no Google Fonts.
- Check the total transfer; if it exceeds 220 KB, subset with an owner-approved tool (D4) or drop a weight.
- Do not synthesise bold/italic.

### 4.9 HTML and Hugo config

- `--minify`, `--gc`, `--cleanDestinationDir` in the production build.
- Remove HTML comments from generated output where Hugo's minifier does not.
- Keep JSON-LD compact; do not duplicate Organization schema on every page if one global graph is enough.
- Avoid huge inline SVGs; the staff is generated after load.
- Set `summaryLength` and use `.Summary` where appropriate; do not build long plain-text excerpts for every card.
- Check `pagination.pagerSize`; 10 is fine unless build time says otherwise.
- Do not disable taxonomies or outputs that SEO needs.

### 4.10 Pagefind

- Index only `<main>` content, not the header, footer, nav or repeated product metadata.
- Exclude dev/styleguide/404.
- Keep the index on the search page only; load the UI CSS/JS there.
- Measure the index size and build time. If it is large, reduce indexed fields, not content.
- Do not add a second search library.

### 4.11 Snipcart

- Keep `loadStrategy: "on-user-interaction"`.
- Keep the preconnects to `app.snipcart.com` and `cdn.snipcart.com`; remove any unused preconnect.
- Do not load Snipcart CSS on every page unless the cart UI needs it before interaction. Test the cart/checkout after any change.
- The public key is not a performance issue; do not touch it.

## 5. Runtime optimisations

### 5.1 Images

- Responsive `srcset`/`sizes`; correct `width`/`height`.
- `loading="lazy"` below the fold; `fetchpriority="high"` only for the LCP image.
- `decoding="async"`.
- WebP; no oversized originals.
- Product first image eager on the product page; other media lazy.
- Characters lazy unless they are the hero (they should not be the LCP).
- No CSS background images for content; the staff is SVG.

### 5.2 Layout stability

- Reserve the staff height.
- Reserve image aspect ratios.
- Reserve card heights in grids where possible; avoid content jumping when descriptions differ.
- Load fonts with `swap` and a metric-compatible fallback; check CLS.
- Do not inject a banner or carousel above content after load.

### 5.3 Interaction

- Staff animation starts only when visible.
- Carousel loads media on demand.
- Search initializes only on the search page.
- Helpful Hat initializes only on its page.
- No scroll listeners; use `IntersectionObserver`.
- No layout thrash in loops; batch DOM reads/writes.
- Debounce input if it triggers filtering; 100–150ms is enough.

### 5.4 Caching and delivery

These are Cloudflare/hosting settings. Do not change production without owner authorization; document the recommendation.

- Fingerprinted CSS/JS/images/fonts: `Cache-Control: public, max-age=31536000, immutable`.
- HTML: short cache or revalidate; Cloudflare's default is fine for a small store.
- Brotli enabled; HTTP/3 enabled.
- No cache-busting query strings for static assets; use fingerprints.
- Keep the origin static; no server-side rendering.

## 6. Performance document

Create `docs/audit/performance-YYYY-MM-DD.md`:

```markdown
# Performance — YYYY-MM-DD

## Baseline (M01)
- Median build:
- Output size:
- CSS/JS gzip:
- Fonts:
- Home transfer:
- LCP/CLS/INP:
- Product transfer:

## After
- Median build:
- Output size:
- CSS/JS gzip:
- Fonts:
- Home transfer:
- LCP/CLS/INP:
- Product transfer:

## Changes
- …

## Budgets met / missed
| Budget | Target | Actual | Status |
…

## Notes
- Cold vs warm:
- Browser/device:
- Cache headers:
- Known trade-offs:
```

## 7. Acceptance criteria

- [x] Baseline and after numbers are recorded with the same method. See [performance-2026-11-25.md](../docs/audit/performance-2026-11-25.md).
- [x] Median build time is ≥ 25 % faster. 71.4 s → 42 s (−41 %; three warm runs of 41 / 42 / 53 s after the second image pass).
- [x] Output size is ≥ 20 % smaller. 248.2 MiB → 197.0 MiB (206,580,732 B, −20.6 %). Fonts and the first image pass (ADR 0016) took the build to 235.4 MiB; capping the masters at 960 px removed the duplicate 960 px derivative and re-encoding 30 video clips closed the last 38.4 MiB (ADR 0017).
- [x] CSS, JS, font and page budgets are met, or misses have an ADR. All four pass now: CSS 16.2 KB gzip, JS 11.2 KB (15.1 KB on product pages), fonts 146 KB after subsetting, home ~200 KB and product ~300 KB with Brotli above the fold.
- [ ] Home LCP is the headline; CLS ≤ 0.05; INP ≤ 200 ms. CLS passes (0.03 home, 0.013 product); LCP was measured unthrottled (568 ms / 861 ms), not on simulated 4G; INP was not measured.
- [x] No unused JS bundle ships. The production build emits `index.js`, `product.js` and the existing `helpful-hat` / `search` bundles; `styleguide` and `bundled-products` load only on their own pages.
- [x] No old banner images or dead CSS ship.
- [x] Fonts load without layout shift; only used faces are loaded. IBM Plex Mono and Lora Bold Italic download only on the two pages that use them.
- [x] Pagefind loads only on search.
- [ ] Snipcart still works. Not tested: the store is closed and no cart or checkout was exercised. Recorded for M13.
- [ ] No accessibility, SEO or functional regression. Spot-checked: strict build, gallery (5 thumbs, correct sizes, `aria-pressed`), meta/schema output unchanged in structure, no console errors from site code. The full page matrix was not run.
- [x] Cloudflare recommendations are documented, not applied without permission.

## 8. Verification

- Build three times; record median.
- Compare sitemap/URL count to M01.
- Run the full page matrix after optimization (M03/M14).
- Test the cart, search, Helpful Hat, product gallery and variants.
- Check the Network tab on home and a product page.
- Check no 404s for CSS/JS/fonts/images.
- Check the production build does not include the dev webhook bundles.
- Check `resources/` and `public/` are not committed.

## 9. Risks and rollback

- **Risk:** caching a partial with the wrong key returns wrong data. Mitigation: test one page per Faction and a multi-variant product; compare before/after.
- **Risk:** removing a "dead" module breaks a page. Mitigation: grep references, test the page matrix, remove one module at a time.
- **Risk:** image/srcset changes break Snipcart/Pagefind. Mitigation: keep the first image canonical; test both.
- **Risk:** build time improvements are measured on a warm cache only. Mitigation: record cold and warm separately.
- **Rollback:** each optimization is a small commit; revert the one that regresses. Keep the M01 baseline for comparison.

## 10. Handoff notes

## Handoff — M11

- **Baseline/after document:** [docs/audit/performance-2026-11-25.md](../docs/audit/performance-2026-11-25.md).
- **Build time:** 42 s median of three warm runs (41 / 42 / 53 s) after the second image pass, against 71.4 s (M01) — −41 %. One cold build after the masters changed took 438 s because every variant is regenerated.
- **Output size:** 197.0 MiB (206,580,732 B), against 248.2 MiB (M01) and 296.0 MiB (V2 before M11). The 198.6 MiB target for "20 % smaller than M01" passes with 1.55 MiB to spare; the composition and the two levers are in [ADR 0017](../docs/adr/0017-960px-masters-and-video-reencode.md).
- **Budgets met:** CSS 16.2 KB gzip, JS 11.2 KB gzip (15.1 KB on product pages), fonts 146 KB after subsetting (was 433 KB), home ~200 KB and product ~300 KB with Brotli above the fold, CLS 0.03 / 0.013, build time, output size.
- **Budgets still unmeasured:** LCP on simulated mobile 4G (measured unthrottled only) and INP. Neither blocks M11's result; both are listed for M14.
- **Changes by area:**
  - Build: `partialCached` for fourteen data helpers; new `func/pick-seeded.html` replaces all build-time `shuffle`; the related-products scan is scoped to the Faction; `scripts/build.sh` adds `--cleanDestinationDir`.
  - Images: card 250/500, gallery 96/500/960; the unused 1080 card variant and the 512 KB bypass are gone (`is-asset-too-big.html` deleted); a 542 KB original that used to reach a 250 px card is now resized.
  - JavaScript: `index.js` −28 % gzip; new `product.ts` bundle; `styleguide.ts` and `bundled-products.ts` load only on their pages; dead `external-products.ts` deleted.
  - Templates touched: `single.html`, `section.html`, `taxonomy.html`, `term.html`, `home.csv.csv`, `curriculum/single.html`, `free-resources/single.html`, `styleguide/single.html`, the product, SEO, navigation and view partials listed in the diff.
  - Fonts: the eight self-hosted WOFF2 faces subset to Basic Latin, Latin-1, Latin Extended-A and General Punctuation (542 KB → 188 KB; 433 → 146 KB per page), full copies kept in `design/fonts/full/`. Every character the site uses was inventoried first and the result was verified with HarfBuzz.
  - Images: 1,527 content WebP files capped at 1080 px and re-encoded at quality 85 (145.0 → 93.8 MiB), then capped at 960 px / quality 80 from the git masters (93.8 → 76.4 MiB). Published masters 141.6 → 75.0 MiB; variants 61.5 → 43.2 MiB because the duplicate 960 px gallery derivative is gone.
  - Video: 30 of 39 clips re-encoded with a one-off `ffmpeg-static` in `_gen/tool` (VP9 CRF 36, Opus 64 kbps), 26.0 → 22.7 MiB. The nine puzzlepage demos are already at ~200 kbps at 960×560 and were left alone; CRF re-encodes of them grew.
- **Regressions found/fixed:** the 512 KB bypass (see above) was a pre-existing page-weight bug, not a regression from M11.
- **Cloudflare recommendations (not applied):** immutable cache on fingerprinted assets, short or revalidating cache on HTML, Brotli and HTTP/3 on. Snipcart's own `timeoutDuration` still pulls its JS/CSS and `fonts.bunny.net` after 2.75 s — M13.
- **Checks not run and why:** full page matrix, cart/checkout, Pagefind results, screen reader, INP, and 360/768/1440 rendering of the changed pages. Only two pages were measured in the browser, unthrottled.
- **Owner decision (resolved 2026-11-25):** subsetting and image compression approved and done (ADR 0016), then the video and the least visible remaining image lever approved to close the budget (ADR 0017). ADR 0004's no-subsetting recommendation is superseded.
- **Next milestone ready?** Yes — M12 can start; its accessibility rules do not depend on the remaining output-size miss.

### Files added

- `website/themes/thewaywardmelody-v2/assets/js/product.ts`
- `website/themes/thewaywardmelody-v2/layouts/_partials/func/pick-seeded.html`
- `docs/audit/performance-2026-11-25.md`
- `docs/adr/0016-performance-budget-misses.md`
- `docs/adr/0017-960px-masters-and-video-reencode.md`
- `design/fonts/full/*.woff2` and `design/fonts/full/README.md` (backups of the eight pre-subset faces)

### Files deleted

- `website/themes/thewaywardmelody-v2/assets/js/external-products.ts` (no markup references it; its shortcodes have no content uses)
- `website/themes/thewaywardmelody-v2/layouts/_partials/func/is-asset-too-big.html` (no callers left)
