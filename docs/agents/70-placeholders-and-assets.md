# Placeholders & Assets

How to handle a missing image, illustration, font, caption or sentence without inventing brand assets or shipping broken pages.

## 1. Placeholder syntax

Text:

```
[[OWNER: what is needed, and why]]
```

Image:

```
[[IMAGE: id | short brief | dimensions, format, transparency]]
```

Both are registered in [docs/placeholders.md](../placeholders.md). Both must be gone from the production build.

## 2. What to render in development

- Text: a visible dashed box or a highlighted label with the `[[OWNER: …]]` text. Do not hide it; the owner needs to see it.
- Image: a neutral placeholder block with the ID, brief and final dimensions. Dashed border, muted background, no broken image icon.
- Reserve the final width/height so the layout is realistic and CLS is not hidden.
- Use `alt=""` until the real image has real alt text.
- Add `data-placeholder="id"` so a build check can find it.

Do not use AI-generated art, stock photos, emoji or a random icon as a stand-in for a brand illustration. A neutral box is better.

## 3. Image specifications

| Use | Format | Size | Notes |
| --- | --- | --- | --- |
| Character | WebP, transparent | 512×512 or 1024×1024 | Preserve outline/flat fill; no upscale |
| Character small | WebP, transparent | 256×256 | Optional; only if source supports it |
| Faction crest | WebP/PNG, transparent | 512×512 | Higher-res replacement for the 128px art |
| Subject illustration | WebP/PNG, transparent | 512×512 | Same |
| OG/social | JPEG or WebP | 1200×630 | Safe margins; no tiny text |
| Wordmark | SVG + PNG fallback | Vector / 1200px wide | Light and dark variants |
| Curriculum/philosophy illustration | WebP or PNG | 2000×1200 | No text baked in if HTML text can do it |
| Helper screenshots | WebP | ≤ 960 wide | Real screenshots/photos, not mockups; same derivative rule as content art |
| Content art (product header, gallery, article images) | WebP | ≤ 960 px wide — 960×733 for the 720×550 header at 1.5× | Export once at 960 px. A wider export makes Hugo generate a second 960 px derivative and costs output bytes (ADR 0017) |
| Video poster | WebP | 16:9, 960×540 | Required for video without autoplay; same derivative rule as content art |
| Texture | WebP | ≤ 40 KB, seamless | Tileable, low contrast |

General:

- sRGB, stripped metadata.
- No upscaling.
- Content art is exported at most 960 px wide. The gallery stage renders at about 500 CSS px and the lightbox tops out at 960, so anything wider only adds a duplicate 960 px derivative — the exact cost ADR 0017 removed.
- WebP for photos/illustrations; SVG for icons/diagrams where appropriate.
- Transparent backgrounds for characters/crests.
- Descriptive filenames, lowercase kebab-case.
- Alt text describes purpose, not "image of".

## 4. Asset pipeline

- Source art: `design/` (read-only). Copy into the theme; do not modify the original.
- V2 theme static: `website/themes/thewaywardmelody-v2/static/media/…`.
- Content images: stay in the page bundle beside `index.md`.
- Do not move existing content images without updating frontmatter and testing Pagefind/Snipcart/OG.
- Do not generate exact-size variants by hand if Hugo can process the image; for static theme assets, pre-generate with an approved tool or use the original.
- Content images are committed once, at most 960 px wide, from the master export. Hugo derives the 250/500 card and gallery variants; do not re-compress an already-processed `.webp` (the loss compounds).
- Do not commit huge source files; optimize first.
- Keep a note of how a generated asset was made (script/command) in the handoff.

## 5. No AI-generated final brand art

The store's voice and character art are human-made. Characters, crests, logos, the owner's illustrations and any "hand-drawn" asset must be created by the owner or a commissioned artist. Agents may not generate lookalikes, "in the style of" characters, or AI replacements.

AI may be used for internal scaffolding (a neutral placeholder block, a diagram of boxes), never as a final brand asset.

## 6. Fonts

- Self-host WOFF2 in `static/css/fonts/`.
- `font-display: swap`.
- Preload only the heading font used above the fold.
- Do not add a Google Fonts/Adobe Fonts/remote service.
- Verify the license allows self-hosting and web use. The owner supplied Astral Flourish; record the source/license if known.
- Do not synthesize bold/italic; use a real face or fall back.
- Subsetting requires an owner-approved tool (D4).

## 7. Adding an asset

1. Confirm the brief and dimensions in `docs/placeholders.md`.
2. Copy the file into the correct theme/content location.
3. Optimize (WebP, size).
4. Add `width`/`height`, `alt`, `loading`, `decoding`.
5. Update the partial/template.
6. Remove the placeholder and its register entry (or mark Provided).
7. Test the page at 360/768/1440 and in both modes.
8. Check no layout shift and no broken image.
9. Update the prose log if the asset includes visible text/caption.

## 8. Placeholder build check

Before launch:

```bash
grep -R "\[\[OWNER\|\[\[IMAGE" website/content website/themes/thewaywardmelody-v2 || true
grep -R "data-placeholder" website/themes/thewaywardmelody-v2 || true
```

Expected: no matches in production content/templates. Dev-only styleguide placeholders must be excluded from the production build.

Also check the generated output:

```bash
grep -R "\[\[OWNER\|\[\[IMAGE" website/public || true
```

## 9. Alt text

- Decorative: `alt=""` and `aria-hidden="true"` if needed.
- Informative: describe what the image communicates, not its appearance alone.
- A character that is purely decorative: `alt=""`.
- A character that is the only content of a link: the link gets an accessible name; the image alt can be empty.
- Do not keyword-stuff.
- Do not use "image of", "picture of" unless necessary.

## 10. Licensing and attribution

- Do not add an image/font/icon you did not create or the owner did not supply.
- If an asset requires attribution, add it where the owner approves (footer/credits page). Do not invent a license.
- If the license is unknown, ask before shipping.

## 11. Handoff

Record:

- assets added, source, dimensions, size;
- placeholders resolved;
- placeholders still open;
- any missing license/alt/caption;
- the pages where they appear.
