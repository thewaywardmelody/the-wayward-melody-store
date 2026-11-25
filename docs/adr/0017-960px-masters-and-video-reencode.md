# ADR 0017 — Closing the M11 output budget: 960 px masters and a video re-encode

- **Status:** Accepted — owner decision 2026-11-25 (compress the video; take the least visible remaining lever and close the budget).
- **Date:** 2026-11-25
- **Decision owner:** Tiamo Pastoor
- **Milestone:** M11
- **Related:** [ADR 0016](0016-performance-budget-misses.md) (image parameters and output-size exception superseded here), [performance-2026-11-25.md](../audit/performance-2026-11-25.md), [milestone 11](../../roadmap/milestone-11-performance.md), [shared-contract.md](../../roadmap/shared-contract.md) §7

## Context

ADR 0016 subset the fonts and re-encoded every content image to at most 1080 px at WebP quality 85. That took the generated output from 286.8 MiB to 235.4 MiB. The budget is 198.6 MiB — 20 % below the 248.2 MiB M01 baseline — so the site was still 36.8 MiB over. ADR 0016 recorded that as an accepted exception and listed three levers: serve the gallery stage at 500 px, reduce the cards per taxonomy page, or re-encode the video (which needed an `ffmpeg` the machine did not have).

The owner then asked for the video to be compressed, for the remaining lever with the least visible cost to be implemented, and for M11 to be called done once the budget passed.

Measuring the built site changed which lever is the cheap one:

- The gallery stage renders at about 500 CSS px (499 px on a 1440 px viewport inside a 1280 px container), so a 1080 px master was already larger than any slot it fills. At the same time, every master wider than 960 px also produced a separate 960 px derivative, so one displayed image cost two complete files: the master (1080, quality 85) and the 960 derivative (quality 75).
- 649 of the 1,527 masters were wider than 960 px. Capping those at 960 removes the derivative entirely, because `get-product-media.html` only resizes an image that is wider than 960.
- The 39 videos are WebM/VP9. The nine puzzlepage demos are 60–90 s at 960×560 and already run at about 200 kbps; a CRF 36 re-encode of those came out 7–107 % *larger* than the source. The other 30 clips had headroom.

## Decision

1. **Cap every content image at 960 px wide and re-encode it as WebP quality 80** (effort 6, `smartSubsample`, alpha quality 90), from the pre-M11 masters in git, in one generation. Write the result over the tracked files. Because no master is then wider than 960 px, the separate 960 px gallery derivative is no longer generated; the master itself is the stage image. ADR 0016's 1080 px / quality 85 setting is superseded.
2. **Re-encode the 30 video clips that shrink by at least 12 %** to VP9 (CRF 36, `-row-mt 1 -cpu-used 4 -g 240`, Opus 64 kbps). Leave the nine that do not shrink: they are already at their bitrate floor.
3. **Change nothing else** — no template, URL, content-model or layout change is part of this decision.

## Consequences

### Positive

- **The output budget passes:** 197.0 MiB against 198.6 MiB, −20.6 % against the M01 baseline.
- The largest single saving is structural, not a quality setting: the duplicate 960 px derivative disappears (620 files, 18.6 MiB). Stage quality does not drop — the master used on the stage is now the 960 px file itself, one generation closer than the derivative it replaces.
- Video drops from 26.0 to 22.7 MiB with resolution, duration and codec unchanged; the clips that were already efficient are untouched.
- No page, template or URL changes, so there is no functional or SEO regression surface beyond the image files.

### Negative / costs

- The masters are one generation lossier than ADR 0016's quality 85, and 960 px instead of 1080. The stage and lightbox never show more than 960 px, so the difference is small, but these are no longer 1080-quality masters.
- The lightbox shows the master at up to 92 vw; on a wide screen a 960 px image already upscales (it did at 1080 too, by less).
- The nine puzzlepage demos keep their current bytes; video savings are limited to the clips that were inefficient.
- Future content exports should be 960 px wide. A 1080 px export would recreate the 960 derivative and give back most of the saving for that image.

### Risks

- Quality 80 can show on large flat areas and baked-in text in the lightbox. The sampled images were reviewed at display size; the lightbox is the place to look if it ever becomes visible.
- A later build from a dirty image cache can republish stale variants (see the implementation note). That inflates output and must not be mistaken for a regression.

## Alternatives considered

| Alternative | Why not |
| --- | --- |
| Keep 1080 px masters and only drop the 960 derivative | Saves 18.6 MiB but leaves the stage on 51 KB masters; the output would be about 216.9 MiB, still over budget |
| Cap at 960 px but keep quality 85 | About 205 MiB, still over the 198.6 MiB target |
| Lower Hugo's derivative quality from 75 to 70 | Affects every card and the mobile stage, and only saves about 3.6 MiB; too broad a cost for too little |
| Serve the gallery stage at 500 px | Visible softening of product art, and unnecessary once the master/derivative duplication is removed |
| Force the nine puzzlepage videos smaller with a bitrate cap | They already run at about 200 kbps at 960×560; cutting them further trades the main product demos' quality for roughly 5 MiB |
| AVIF | Would need a second format in the pipeline and is slow to encode on this laptop; the budget closed without it |
| Accept the exception from ADR 0016 | The owner asked for the budget to be met, and two low-visibility levers were still available |

## Rollback

- **Images and video:** `git checkout -- website/content` restores every pre-M11 master and clip (the compressed files are uncommitted), then rebuild. The image cache regenerates; the first build afterwards is cold.
- **Fonts:** not touched by this ADR; ADR 0016's rollback still applies.

## Implementation notes

- Video: `ffmpeg-static` 5.3.0 (ffmpeg 6.1.1) installed in the throwaway `_gen/tool` directory, outside the project manifest — no project dependency. Command per clip: `ffmpeg -i in.webm -c:v libvpx-vp9 -crf 36 -b:v 0 -row-mt 1 -cpu-used 4 -g 240 -c:a libopus -b:a 64k out.webm`. Each result was staged, measured, and copied in only when it was at most 88 % of the source. Nine clips failed that test (they grew) and were discarded.
- Images: `sharp` 0.35.5, same throwaway directory. `resize({ width: 960, withoutEnlargement: true })`, then `webp({ quality: 80, effort: 6, smartSubsample: true, alphaQuality: 90 })`. Sources came from `git archive HEAD website/content` so the encode is one generation from the pre-M11 masters, not a re-compression of the quality-85 files. Results were written to `_gen/stage80` and copied in with `cp -R`, because in-process writes to the tracked binaries are reverted on this machine (ADR 0016).
- **Hugo cache gotcha:** the first build after the masters changed republished stale variants still sitting in `website/resources/_gen/images` — 178 MiB of WebP instead of 118 — even though no page referenced them. `--gc` cleaned the cache at the end of that build; rebuilding into an empty destination produced the correct set. After replacing image masters, purge `website/resources/_gen` (or build once and rebuild) before trusting an output size.
- Verification: 919 pages and 13,408 local references checked, 0 missing. Product pages in the browser: 0 broken images, stage `srcset` is `500w, 960w` with the 960 master, fonts loaded. Re-encoded clips probe as valid VP9 with unchanged duration and resolution.
- Measurements and the per-section composition: [performance-2026-11-25.md](../audit/performance-2026-11-25.md).

## Owner approval

- Approved by: Tiamo Pastoor
- Date: 2026-11-25
- Notes: "Compress the video, for sure. The output budget still misses at 235.4 MiB against 198.6. Pick the remaining lever with the least visible cost, implement it, re-measure, and then call M11 done."
