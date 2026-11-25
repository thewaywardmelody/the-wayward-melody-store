# Performance — 2026-11-25

Milestone M11. Method follows [milestone-11-performance.md](../../roadmap/milestone-11-performance.md) §2. All builds: `hugo --config hugo.toml,hugo.v2.toml --gc --minify`, one at a time, no other work running. Machine: the owner's Windows laptop, Git Bash. Hugo `v0.153.4+extended`.

Two baselines are recorded because the milestone's target is "25 % faster than the M01 baseline" and "20 % smaller than the M01 baseline", but M01 measured the **V1** theme. The V2 theme was also measured before M11 changed anything, so the effect of this milestone is visible on its own.

## Baseline (M01, V1 theme, 2026-11-23)

- Median build: **71.4 s** (113.3 / 71.4 / 32.6 s; the spread is cache warmth and image processing)
- Output size: **248.2 MiB** (260,263,289 B), 947 HTML files, 3,533 files
- CSS: 5,914 B gzip (43,947 B raw)
- JS: 5,217 B gzip (14,331 B raw)
- Fonts: 8 WOFF2 faces, 516 KB available
- Home transfer, LCP/CLS/INP: not measured in M01

## Baseline (V2 theme, before M11, same method)

Three warm builds into fresh destinations:

| Run | Wall time | Notes |
| --- | --- | --- |
| 1 | 329.0 s | first successful build after interrupted runs; image cache partially cold |
| 2 | 79.9 s | warm |
| 3 | 79.7 s | warm |

- Median (warm): **79.9 s**
- Output: **310,427,227 B = 296.0 MiB**; 918 HTML files; 6,365 files
- CSS: **16,210 B gzip** (105,915 B raw), `main.*.css`
- JS: **15,610 B gzip** (41,264 B raw), `index.*.js` on every page
- Fonts: 8 WOFF2 faces, 541,912 B available
- Processed images: 3,549 files, 71.5 MiB
- Unprocessed page-bundle images: 1,536 files, 141.6 MiB

V2 was therefore both slower and larger than the V1 baseline before this milestone.

## After (M11 code work, before the font/image follow-up)

These numbers isolate the code changes; build time, output size, fonts and page weight were measured again after the owner-approved font and image work that follows, and that later section supersedes them.

| Run | Wall time |
| --- | --- |
| 1 | 39 s |
| 2 | 33 s |
| 3 | 31 s |

- Median (warm): **33 s** — **54 % faster than the M01 median** (71.4 s).
- An earlier set of three warm runs, taken immediately after the new image widths were generated, measured 40.1 / 41.8 / 44.8 s (median 41.8 s) on the same code. Both sets clear the 25 % target; the difference is cache and machine state.
- Output: **300,729,644 B = 286.8 MiB** — 3.1 % smaller than V2 before M11, **15.5 % larger than the M01 baseline**
- 918 HTML files; 6,722 files
- CSS: **16,210 B gzip** (unchanged; no CSS was added or removed)
- JS: **11,201 B gzip** global `index.js` (−28 %), plus **3,897 B gzip** `product.js` on product pages only
- Processed images: 3,905 files, 62.7 MiB
- Unprocessed page-bundle images: 1,536 files, 141.6 MiB (unchanged — see below)
- HTML: 50.2 MiB; video: 26.0 MiB

### Output composition (after)

| Part | Size | Share |
| --- | --- | --- |
| Page-bundle originals | 141.6 MiB | 49 % |
| Processed image variants | 62.7 MiB | 22 % |
| HTML | 50.2 MiB | 17.5 % |
| Video (`.webm`) | 26.0 MiB | 9 % |
| CSS, fonts, characters, Faction art, PDFs | ~6.3 MiB | 2 % |

Hugo publishes page-bundle resources unconditionally: a test bundle with two images and a layout that never mentions them still emitted both files. The 141.6 MiB of originals is therefore not removable while images live beside their `index.md`, which the content model requires.

## Runtime measurements

Chrome (the Desktop preview browser), served from a local static file server with **no compression and no network or CPU throttling**. These are not field numbers and are not comparable to a simulated-4G LCP; they show relative weight and confirm CLS.

| Page | Requests | HTML | Images | CSS (raw) | JS (raw) | Fonts | Total (raw) | LCP | CLS |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Home `/` | 20 | 62 KB | 316 KB | 103 KB | 27 KB | 433 KB | 941 KB | 568 ms | 0.03 |
| Product `/explorers/level-1/language/once-upon-a-rhyme/` | 35 | 61 KB | 479 KB | 103 KB | 37 KB | 433 KB | 1,114 KB | 861 ms | 0.013 |

With Brotli (what Cloudflare serves), CSS + JS + HTML on the home page are ~37 KB instead of ~192 KB, so the real initial transfer is roughly 760 KB (home) and 940 KB (product page).

Fonts on both pages: Astral Flourish, Lora Medium / Bold / Medium Italic, Signika Negative Regular / Bold = **433 KB**. All six are actually used above or near the fold. IBM Plex Mono and Lora Bold Italic are declared but only download on pages that use them (2 pages with code blocks), so they do not affect other pages.

Snipcart still loads `snipcart.js`, `snipcart.css` and `fonts.bunny.net` about 2.75 s after load because of Snipcart's own `timeoutDuration` fallback. M11 keeps `loadStrategy: "on-user-interaction"` as the milestone requires; the timeout and the third-party font are recorded for M13.

## Changes

- **Cached data helpers.** `get-product-data`, `get-all-with-spell`, `get-curriculum-data`, `get-curriculum-navigation-data`, `get-spell-matching-faction`, `get-product-media`, `get-level`, `get-subject`, `get-tagline`, `get-product-images`, `get-title`, `get-meta-description`, `get-breadcrumbs` and `get-taxonomy-data` now use `partialCached` with a key that covers every input (page permalink, spell id, level, or taxonomy key/value). `get-all-with-spell` alone was scanning every regular page six times per product page.
- **Deterministic picks.** New `func/pick-seeded.html` ranks pages by `hash.FNV32a(seed + RelPermalink)`. The five build-time `shuffle` calls (curriculum suggestions, spell-matching faction, "other products", promo data, free-resources selection) use it, so a rebuild produces identical output. The unused `shuffle` branch in `faction-list.html` was removed.
- **Smaller scans.** "More from this Faction" now searches `.FirstSection.RegularPagesRecursive` instead of every page on the site, and excludes the current page before picking four.
- **Image widths match their slots.** Cards: 250/500 (the 1080 variant was never selected). Gallery: 96 (thumb), 500 and 960 (stage). The 250/500 variants are shared with the cards.
- **Removed the 512 KB escape hatch.** `is-asset-too-big` shipped any source image over 512 KB untouched; a 542 KB original was being sent to a 250 px card on the home page. All card and gallery images are now resized, and the unused partial was deleted.
- **JavaScript split.** `product.ts` carries the gallery and variant picker and loads only on product pages; `styleguide.ts` and `bundled-products.ts` load only on their own pages. The dead `external-products.ts` import (its markup is not used by any content) was removed.
- **Build script.** `scripts/build.sh` now passes `--cleanDestinationDir`.

## Budgets met / missed

| Budget | Target | Actual | Status |
| --- | --- | --- | --- |
| CSS, all pages | ≤ 45 KB gzip | 16.2 KB | Met |
| JS, content pages | ≤ 60 KB gzip | 11.2 KB | Met |
| JS, search/product pages | ≤ 90 KB gzip | 15.1 KB (product), 11.8 KB (search, without Pagefind) | Met |
| Fonts, initial load | ≤ 220 KB | 146 KB after subsetting (was 433 KB) | Met |
| Home initial transfer | ≤ 700 KB | ~200 KB with Brotli above the fold (was ~760 KB); ~913 KB if every lazy card image is fetched | Met on the intended measure — see the note in the follow-up |
| Product page initial transfer | ≤ 1 MB | ~300 KB with Brotli above the fold (was ~940 KB) | Met |
| LCP | ≤ 2.5 s (mobile 4G) | 568 ms / 861 ms locally, unthrottled | Not comparable; see notes |
| CLS | ≤ 0.05 | 0.03 home, 0.013 product | Met |
| INP | ≤ 200 ms | Not measured | Not measured |
| Build time | ≥ 25 % faster than 71.4 s | 42 s median after the second image pass (41 / 42 / 53 s), −41 % | Met |
| Output size | ≥ 20 % smaller than 248.2 MiB | 197.0 MiB (206,580,732 B): −20.6 % against M01, 1.55 MiB under the 198.6 MiB target | Met — see ADR 0017 |

## Notes

- **Cold vs warm:** the V2 cold build is ~330 s and dominated by image processing; warm builds are ~42 s. New image widths make the next build after a template change cold for those widths only.
- **Browser/device:** Chrome on the owner's laptop, local server, cache disabled per navigation. No Lighthouse or axe run; D4 approves them but they are not installed.
- **Cache headers:** not applied here. Recommendation for Cloudflare (owner action, not taken): `Cache-Control: public, max-age=31536000, immutable` on fingerprinted CSS/JS/fonts/processed images, short or revalidating cache on HTML, Brotli and HTTP/3 on. Hugo's fingerprints already change when the file changes, so no query strings are needed.
- **Pagefind:** still loaded only on the search page (`head.html` is conditional on `.Type`). The index itself is built by `scripts/build.sh` after the Hugo build.
- **Known trade-offs:** deterministic suggestions mean the same page shows the same "random" picks on every rebuild. If the owner wants per-visit variety it belongs client-side, not in the build.
- **Not checked:** full page matrix, cart/checkout, Pagefind search results, screen reader, 360/768/1440 rendering for the changed pages, INP.

## Follow-up (2026-11-25): fonts and images

Owner decision: subset the self-hosted fonts to basic Latin (full files kept as backups), and compress the images and video where that is sensible. Recorded in [ADR 0016](../adr/0016-performance-budget-misses.md).

### Fonts: 542 KB → 188 KB on disk, 433 → 146 KB per page

| Face | Before | After |
| --- | --- | --- |
| AstralFlourish | 60,868 B | 30,172 B |
| IBMPlexMono-MediumItalic | 44,516 B | 16,896 B |
| Lora-Bold | 51,320 B | 22,400 B |
| Lora-BoldItalic | 54,444 B | 23,828 B |
| Lora-Medium | 53,540 B | 22,984 B |
| Lora-MediumItalic | 57,412 B | 25,104 B |
| SignikaNegative-Bold | 109,984 B | 23,496 B |
| SignikaNegative-Regular | 109,828 B | 23,332 B |
| **Total** | **541,912 B** | **188,212 B (−65 %)** |

- Method: `subset-font` 2.9.0 (HarfBuzz WASM) from a throwaway `_gen/tool` directory, not a project dependency. Ranges U+0020–007E, U+00A0–00FF, U+0100–017F, U+2010–2027, plus `€` `™` `′` `″`. `noLayoutClosure: true` matters: with layout closure, Signika Negative stayed at 80 KB per face instead of 23 KB.
- The character inventory was counted before choosing the ranges: 33 distinct non-ASCII codepoints in content, data and layouts (`é` ×111, `ë` ×33, NBSP ×21, `·` ×13, `ó` ×10, `—` ×10, `€` ×8, `ï` ×7, then `ĭ ĕ ŭ ă ō ī ē ā ŏ ū`, quotes, `× ÷ §`). All of them fall inside the chosen ranges. `★ ☆ ✔ ✅` are also used but never set in these faces; they fall back to the system emoji font as before.
- Verified after the fact with HarfBuzz: all eight faces report every one of 37 test characters as present (`A–Z a–z 0–9 é ë ó ï ö á ü ĭ ĕ ŭ ă ō ī ē ā ŏ ū · — – € ’ “ ” × ÷ §`).
- In the browser (product page, cache disabled): six faces load, 145.8 KB, `document.fonts.status === "loaded"`.
- Backups: `design/fonts/full/`, with a README explaining how to restore one face.

### Images: 145.0 MiB → 93.8 MiB

- 1,527 content WebP files; 1,023 rewritten, 504 kept because they were already efficient.
- Rule: resize to at most 1080 px wide, re-encode WebP quality 85 / effort 6 / `smartSubsample` / alpha quality 90, and keep the result only when it is below 85 % of the original size.
- 613 files were wider than 1080 px; the widest was 3508×2481.
- Examples: 736 KB 3508×2481 → 127 KB; 588 KB 720×550 → 70 KB; 449 KB → 97 KB.
- In the build, published originals fell from 141.6 to 91.8 MiB. Processed variants stayed at 61.5 MiB, because Hugo encodes each variant to its own quality for its slot; their bytes come from the slot, not from the source.
- Gallery stage images for sources ≤ 960 px *are* the originals, so the product page's largest image dropped with them (449 → 97 KB on `/gamiverses/level-1/maths/split-safari/`).

### Video: what the first pass found

- 39 `.webm` files, 26.0 MiB in total, largest 2.1 MB.
- The machine has no `ffmpeg`, `ffprobe`, ImageMagick, `cwebp`, Node or working Python, so re-encoding would have meant installing a system tool. A one-off VP9 pass at a higher CRF would save roughly half (~13 MiB) and would not on its own close the output budget.
- Superseded by the second pass below: 30 of the 39 clips were re-encoded (26.0 → 22.7 MiB); the nine that would have grown were left alone.

### Output and build after the work

- Output: **235.4 MiB** (246,858,275 B), 6,722 files, 918 pages — 91.8 MiB originals, 61.5 MiB variants, 50.2 MiB HTML, 26.0 MiB video, ~6 MiB CSS/fonts/art.
- Build: one cold 461 s (the image cache regenerates for every new source), then warm 49 / 54 / 47 s, median **49 s** — 31 % faster than the 71.4 s M01 baseline.
- At this point the 20 % output target (198.6 MiB) was still missed by 36.8 MiB: the originals are the gallery stage for every image ≤ 960 px, the variants are one per visible slot, and HTML plus video were 76 MiB on their own. This is superseded by the second pass below, which closes the target.

### Second pass (ADR 0017): 960 px masters and video

- Masters capped at 960 px and re-encoded at quality 80, in one generation from the pre-M11 git masters: 1,472 of 1,527 rewritten, 55 kept. Content images 93.8 → 76.4 MiB.
- Because no master is wider than 960 px, the separate 960 px gallery derivative is no longer generated. Published masters: 75.0 MiB (1,536 files). Variants: 43.2 MiB (3,285 files), against 61.5 MiB (3,914 files) before.
- Video: 30 of 39 clips re-encoded to VP9 CRF 36 / Opus 64 kbps, 26.0 → 22.7 MiB. The nine puzzlepage demos (60–90 s at 960×560, ~200 kbps) were left alone: CRF 36 made them 7–107 % larger.
- Output: **197.0 MiB** (206,580,732 B), 6,102 files, 919 pages — 75.0 MiB masters, 43.2 MiB variants, 50.1 MiB HTML, 22.7 MiB video, ~6 MiB CSS/fonts/art. That is −20.6 % against the 248.2 MiB M01 baseline and 1.55 MiB under the 198.6 MiB budget.
- Build: one cold 438 s after the masters changed, then warm 41 / 42 / 53 s, median **42 s** (−41 % against 71.4 s).
- Reference check: 13,408 local URLs across 919 pages, 0 missing. Product pages in the browser: 0 broken images, stage `srcset` `500w, 960w` with the 960 master, fonts loaded.
- Stale-cache trap: the first build after the masters changed republished old cached variants (178 MiB of WebP, 8,605 files) even though no page referenced them. `--gc` cleaned the cache at the end of that build; rebuilding into an empty destination produced the clean 118 MiB set. Purge `website/resources/_gen` after replacing image masters before trusting an output size.

### Page weight, measured above the fold

| Page | HTML | Images | CSS | JS | Fonts | Total (raw) |
| --- | --- | --- | --- | --- | --- | --- |
| Home | 62 KB | 18 KB | 104 KB | 28 KB | 146 KB | 357 KB |
| Product | 77 KB | 115 KB | 104 KB | 38 KB | 146 KB | 479 KB |

With Brotli that is roughly 200 KB and 300 KB. The earlier 941 KB / 1,114 KB figures counted lazy below-the-fold images that had already been fetched; summing only what is in the viewport matches the budget's wording ("No hero image, lazy product images"). Summing every request on the home page now gives 1,070 KB raw, because it holds 33 card images.

### Machine notes worth keeping

- Writes to the tracked `.webp` files from a long-running Bun loop were reverted almost immediately on this machine — a read-back straight after the write returned the previous byte count — while the same bytes written with `cp` persisted. The compression therefore stages into `_gen/stage/` and copies in with `cp -R`.
- `mkdirSync(dir, { recursive: true })` in Bun 1.4.4 throws `EEXIST` when the directory already exists; it needs a `try`/`catch`.
