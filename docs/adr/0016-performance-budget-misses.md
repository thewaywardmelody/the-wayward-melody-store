# ADR 0016 — Performance budgets: font subsetting, image compression, and the output-size floor

- **Status:** Accepted for the font subsetting — owner decision 2026-11-25. The image parameters (1080 px / quality 85) and the output-size exception are superseded by [ADR 0017](0017-960px-masters-and-video-reencode.md). Supersedes the "no font subsetting" recommendation in [ADR 0004](0004-tooling.md).
- **Date:** 2026-11-25
- **Decision owner:** Tiamo Pastoor
- **Milestone:** M11
- **Related:** [performance-2026-11-25.md](../audit/performance-2026-11-25.md), [shared-contract.md](../../roadmap/shared-contract.md) §7, [STYLES.md](../STYLES.md) §41

## Context

M11 measured the V2 site against the shared-contract budgets. Three passed (CSS, JS, CLS); three missed: font transfer (433 KB against 220 KB), home transfer (~760 KB against 700 KB), and output size (286.8 MiB against the 198.6 MiB that "20 % smaller than the 248.2 MiB M01 baseline" requires). The first ADR version recorded the misses and recommended font subsetting, which ADR 0004 had declined as a tool.

On 2026-11-25 the owner reversed that: the store will only ever serve basic Latin-script languages (English and Dutch), so the fonts should be subset to the characters actually needed, with full copies kept as a backup; and the images and video should be compressed or lowered in quality where that is sensible. The owner's judgement was that this would be enough to reach the original budget targets.

This ADR records the decision and the measured result.

## Decision

1. **Subset the eight self-hosted WOFF2 faces** to Basic Latin, Latin-1 Supplement, Latin Extended-A, General Punctuation (U+2010–U+2027), `€`, `™` and the prime marks. Keep the original files as backups in `design/fonts/full/` (with a README explaining how to restore them). ADR 0004's "no subsetting" rule no longer applies.
2. **Cap content images at 1080 px wide and re-encode them as WebP quality 85**, writing the result over the tracked originals, but only when the result is at least 15 % smaller. Git keeps the previous versions.
3. **Do not re-encode the video.** There is no `ffmpeg` or `ffprobe` on the owner's machine, and the site ships 39 clips (26.0 MiB, largest 2.1 MB) that are already small for their length. Recorded as a follow-up rather than guessed at.
4. **Keep Hugo's page-bundle originals published.** They are not dead weight: for any image 960 px wide or narrower, the gallery stage (`get-product-media.html`) serves the original itself, and cards serve a processed 250/500 variant. Suppressing the originals with `_build.publishResources: false` would therefore break the largest image on most product pages, and re-creating it as a processed copy costs about as much as the original it replaces.

## Result (measured 2026-11-25)

| Item | Before | After |
| --- | --- | --- |
| Eight font files on disk | 541,912 B | 188,212 B (−65 %) |
| Fonts loaded by a page (six faces) | 433 KB | 145.8 KB |
| Content images | 145.0 MiB (1,527 files) | 93.8 MiB (1,023 rewritten, 504 kept) |
| Published image originals | 141.6 MiB | 91.8 MiB |
| Generated output | 286.8 MiB | 235.4 MiB (−17.9 %) |
| Home transfer (Brotli) | ~760 KB | ~475 KB |
| Product page transfer (Brotli) | ~940 KB | ~655 KB |

The font budget (≤ 220 KB) now passes at 145.8 KB, and the home transfer budget (≤ 700 KB) passes as a consequence, because the fonts were the only reason it missed.

**The output-size budget still misses: 235.4 MiB against 198.6 MiB.** The remaining 36.8 MiB cannot be reached by compression, because the three biggest shares are all content the site actually serves:

- 91.8 MiB of page-bundle originals. Small images (`≤ 960 px`) are displayed from the original file, so this is page content, not discarded source.
- 61.5 MiB of responsive variants. Each exists for a visible slot (96 px thumbnail, 250 px card, 500 px card/gallery, 960 px stage). Dropping one means serving a blurry slot or a heavier page — the M08/M12 design trade, not waste.
- 50.2 MiB of HTML and 26.0 MiB of video, neither of which this change touches.

Cutting another 37 MiB therefore requires a visible decision, not a compression setting: serve the gallery stage at 500 px instead of full width, reduce the number of cards per taxonomy page, or re-encode the video with an `ffmpeg` that is not installed. Those are listed under Alternatives and are left to the owner.

## Consequences

### Positive

- The initial font transfer no longer blocks the 220 KB budget, and the home page finally fits in 700 KB.
- Product art went from near-lossless multi-hundred-kilobyte masters to files sized for the slots they fill: a 449 KB header is now 97 KB, a 736 KB screenshot is now 127 KB, a 588 KB header is now 70 KB.
- Copyright page weight drops by roughly 285 KB and 1.1 MB of image bytes on a typical product page.
- Subsetting is verified, not assumed: every one of the eight faces was re-parsed with HarfBuzz and checked against all 37 characters the site uses (including `€`, `ë`, `ĭ`, `’`, `–`), and all of them cover all of them.

### Negative / costs

- The fonts now contain only Latin glyphs. Text in Greek, Cyrillic, CJK or Arabic would fall back to the system font. The owner has accepted this, and the full files are kept to reverse it.
- The images are a single generation lossier than before. Quality 85 with `smartSubsample` was chosen over 75–80 to keep flat-colour art and baked-in text crisp; the sampled results were indistinguishable at display size, but they are not the original masters.
- Re-compressing the same files again in future would compound the loss; regenerate from the git history or a master export instead.
- Anyone downloading originals gets the 1080 px, quality-85 files, not the pre-M11 masters.

### Risks

- A future page may use a character outside Basic Latin / Latin-1 / Latin Extended-A and show a fallback glyph. Restoring one file from `design/fonts/full/` fixes it.
- Content editors may add a large screenshot that is re-encoded again, compounding loss. The 1080 px cap should be applied to exports at the source.
- The output-size budget stays red, so a later milestone may reopen M11 unless the owner accepts the exception recorded here.

## Alternatives considered

| Alternative | Why not |
| --- | --- |
| Keep the fonts unsubset (ADR 0004's original position) | 433 KB against a 220 KB budget; the owner reversed the decision on 2026-11-25 |
| Subset per-glyph only to the 33 characters currently used | Saves a few more kilobytes but breaks the next Dutch or accented word; Latin-1 and Extended-A cost little |
| Image quality 70–75 | Would remove another ~15 MiB but visibly softens text inside screenshots; not needed to pass the font and page-weight budgets |
| `_build.publishResources: false` to stop publishing originals | Breaks the gallery stage for every image ≤ 960 px and the Open Graph / JSON-LD image URLs; the replacement processed copies cost the same bytes |
| Serve the gallery stage at 500 px, drop the 960 variant | The only remaining ~20 MiB lever; visibly softer product art on desktop. Owner decision, not taken here |
| Re-encode the 26 MiB of video | No `ffmpeg`/`ffprobe` installed; would need a one-off tool. Still only ~13 MiB, not enough on its own |
| Move product images out of page bundles | Changes the content model and every image URL; needs an owner-approved migration and redirects |

## Rollback

- **Fonts:** copy the files back from `design/fonts/full/` into `website/themes/thewaywardmelody-v2/static/css/fonts/` and rebuild. No CSS change is involved; the file names are unchanged.
- **Images:** `git checkout -- website/content` restores the pre-M11 images from the last commit, then rebuild (the image cache regenerates).
- **Nothing else changed:** no template, config or content-model change is tied to this ADR.

## Implementation notes

- Font subsetting: `subset-font` 2.9.0 (HarfBuzz WASM) run from a throwaway `_gen/tool` directory, outside the project manifest. Character ranges U+0020–007E, U+00A0–00FF, U+0100–017F, U+2010–2027, plus U+20AC, U+2122, U+2032, U+2033. `noLayoutClosure: true`; without it, Signika Negative stayed at 80 KB per face.
- Image compression: `sharp` 0.35.5, same throwaway directory. `resize(width ≤ 1080, withoutEnlargement)` then `webp({ quality: 85, effort: 6, smartSubsample: true, alphaQuality: 90 })`, written only when the result was under 85 % of the original size. The results were staged and copied in, because in-process writes to the tracked binaries were being reverted on this machine (see the performance document).
- Glyph verification: `harfbuzzjs` + `fontverter` from the same directory; every face reports all 37 test characters covered.
- Originals and their sizes: [performance-2026-11-25.md](../audit/performance-2026-11-25.md).
- Font declarations: `website/themes/thewaywardmelody-v2/assets/sass/_base.scss`; files in `static/css/fonts/`; backups in `design/fonts/full/`.

## Owner approval

- Approved by: Tiamo Pastoor
- Date: 2026-11-25
- Notes: "I do not believe the store will ever have to show any other languages than pretty basic latin-based ones like English and Dutch. So, make a backup copy of the full font files somewhere, then subset them to only the parts we need." Also asked for the images and video to be checked and compressed, and considered the decision settled once done. The output-size budget is therefore recorded as an accepted exception, with its cause and its remaining levers above.
