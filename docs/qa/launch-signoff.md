# Launch sign-off — The Wayward Melody V2

**This is the only open-work list.** The repository implementation is complete: every milestone in [ROADMAP.md](../../ROADMAP.md) is Done, the V2 theme is the default in `website/hugo.toml`, and `scripts/build.sh` produces the production site with Pagefind. Everything that needs the owner, a live account, a human eye or a decision lives here, one checkbox per action.

The repository checks that already pass are recorded in [launch-checklist.md](launch-checklist.md). No production deployment was performed.

---

## 1. Publish the site

- [ ] Run `bash scripts/build.sh` from the repository root. Confirm exit 0, `website/public/pagefind/`, `website/public/index.csv`, `website/public/sitemap.xml` and `website/public/robots.txt`.
- [ ] Confirm the Cloudflare Pages project is rooted at `website/` and its build command is `hugo --gc --minify && npx pagefind@1.6.0 --site 'public'` (or simply `bash scripts/build.sh`). There is no `hugo.v2.toml` anymore; a command that names it will fail.
- [ ] Deploy a preview with that exact command and open the home page, one product, search and 404.
- [ ] Authorize and run the production deployment. Do not change DNS or cache rules unless you intend to.
- [ ] Record the commit, build command, deployment URL and deploy time in [launch-checklist.md](launch-checklist.md).
- [ ] Rehearse rollback: set `theme = "thewaywardmelody"` in `website/hugo.toml`, rebuild, deploy a preview, then restore `theme = "thewaywardmelody-v2"`.

### Live checks, on the real HTTPS domain

- [ ] Home renders; fonts load; the staff animates; the console is clean.
- [ ] Every Faction root, one product, one term, one article, curriculum, free resources, search, Helpful Hat and 404 render.
- [ ] The cart opens and a test item can be added in Snipcart test mode; the checkout handoff opens.
- [ ] Light/dark persists across navigation and reload.
- [ ] Search returns results (the Pagefind index is present).
- [ ] CSS, JS, fonts and images return 200 with the right content type and long-lived cache headers on fingerprinted assets.
- [ ] `sitemap.xml`, `robots.txt` and `index.csv` are live and correct.
- [ ] Canonical, Open Graph and JSON-LD point at `https://thewaywardmelody.com`, not a preview host.
- [ ] No mixed content and no `www`/non-`www` redirect loop.
- [ ] Mobile Safari and Chrome spot check; desktop Chrome, Firefox and Edge spot check.
- [ ] Performance spot check on the live URL with cache disabled and mobile throttling.
- [ ] Accessibility spot check on the live URL: keyboard, focus, contrast, zoom.
- [ ] Search Console: submit or refresh the sitemap and check coverage.
- [ ] Merchant Center: the feed is fetched and there are no new disapprovals.
- [ ] Error logs show no new 404 spike or JavaScript error cluster.

---

## 2. Priority 1 assets (blocking)

Briefs and delivery rules are in [docs/agents/70-placeholders-and-assets.md](../agents/70-placeholders-and-assets.md). Put new files under `design/version-2-assets/` or send them directly; do not overwrite the originals.

- [ ] `og-default` — 1200×630 social card, ≤300 KB. Ink-night background, subtle stars, one flowing gold staff line, the wordmark and Professor Panda at the lower right. No other text. Current fallback: the 512×512 favicon logo.
- [ ] `logo-wordmark-light` — horizontal lockup for dark backgrounds, transparent, legible at 40 px, SVG plus PNG fallback, ≥1200 px wide.
- [ ] `logo-wordmark-dark` — the same lockup in ink for parchment, light mode and print.
- [ ] `curriculum-path` — 2000×1200 illustration, ≤500 KB. A winding path through Explorers, Teachers, Quizmasters, Puzzlepages, Runaways and Gamiverses, with room for HTML labels and no baked-in text. The dashed block on `/info/curriculum/` disappears when `themes/thewaywardmelody-v2/assets/media/illustration-curriculum-path.webp` exists.
- [ ] `philosophy-journey` — 2000×1200, no text. An Apprentice walking from a grey classroom toward a warm library or game table.
- [ ] `printing-tips-1` — 960 px WebP. A real printer dialog showing double-sided and greyscale settings, cropped to the controls, no personal data.
- [ ] `printing-tips-2` — 960 px WebP. A printed sheet with cut lines and a real child or teacher using it.
- [ ] `install-games-1` — 960 px WebP. A downloaded zip and the extracted folder with the game executable visible; redact personal paths.
- [ ] `install-games-2` — 960 px WebP. The Windows or macOS security prompt with the safe "open anyway" step explained; redact names.
- [ ] `store-reopen-copy` — one or two sentences for the header notice when the store is open again, or the decision to keep it closed.

## 3. Recommended assets (not blocking)

- [ ] `character-group` — 2400×1200 transparent WebP/PNG. The eight characters together, same thick-outline/flat-fill style, no text.
- [ ] `character-poses` — 1024×1024 transparent images for waving, pointing, celebrating and apologetic/thinking, only where the single pose is not enough.
- [ ] `faction-crest-*` — 512×512 transparent higher-resolution crests for all eight Factions, matching the existing icon language.
- [ ] `subject-art-*` — 512×512 transparent higher-resolution art for all six subjects.
- [ ] `product-video-poster-*` — 960×540 WebP poster frames for product videos that need one.
- [ ] `media-captions` — WebVTT transcripts for the nine narrated Puzzlepages previews: Colorcross, Critter Chess, Direction Digger, Dwarfs and Giants, Phoneme Home, Pinstrike, Potion Puzzle, Rainbow Express and Rainbow Market. The other 30 clips are silent. The gallery discovers `clip.en.vtt` or a front-matter `captions` map; no fake track is shipped.

---

## 4. Content and products

### Digital download IDs

62 published products still carry `file: "@TODO"`. They deliberately show no working buy button because the product helper rejects a file value containing `@`. Each needs the real Snipcart file GUID before it can be sold.

- [ ] Replace the placeholder file GUIDs in Explorers (21 products): `grep -Rl 'file: "@TODO"' website/content --include=index.md | grep '^website/content/explorers/'`
- [ ] Replace the placeholder file GUIDs in Gamiverses (11 products): `grep -Rl 'file: "@TODO"' website/content --include=index.md | grep '^website/content/gamiverses/'`
- [ ] Replace the placeholder file GUIDs in Puzzlepages (11 products): `grep -Rl 'file: "@TODO"' website/content --include=index.md | grep '^website/content/puzzlepages/'`
- [ ] Replace the placeholder file GUIDs in Quizmasters (2 products): `grep -Rl 'file: "@TODO"' website/content --include=index.md | grep '^website/content/quizmasters/'`
- [ ] Replace the placeholder file GUIDs in Runaways (6 products): `grep -Rl 'file: "@TODO"' website/content --include=index.md | grep '^website/content/runaways/'`
- [ ] Replace the placeholder file GUIDs in Teachers (11 products): `grep -Rl 'file: "@TODO"' website/content --include=index.md | grep '^website/content/teachers/'`

<details>
<summary>All 62 product paths</summary>

```text
explorers/level-1/physical/the-whimsylympics
explorers/level-1/social/pylgrim-mage
explorers/level-1/social/the-crackel-collective
explorers/level-1/social/the-habithatchers
explorers/level-1/social/the-warden-of-awk
explorers/level-2/language/the-alfables-i
explorers/level-2/language/the-alfables-ii
explorers/level-2/language/the-alfables-iii
explorers/level-2/language/the-alfables-iv
explorers/level-2/language/the-alphabeasts
explorers/level-2/maths/the-mathemagiswan
explorers/level-2/physical/the-tumbletail-games
explorers/themed/arthurian-legends/the-tale-of-tiny-blades-2
explorers/themed/arthurian-legends/the-tale-of-tiny-blades-3
explorers/themed/arthurian-legends/the-tale-of-tiny-blades-4
explorers/themed/arthurian-legends/the-tale-of-tiny-blades-5
explorers/themed/easter/baskets-of-eggchantment/astra-buni-and-the-eggplane-crash
explorers/themed/sinterklaas/die-ene-keer-dat-sinterklaas
explorers/themed/snacker-trackers/snacker-tracker-search-for-santa
explorers/themed/summer/looking-for-a-friend
explorers/themed/summer/saving-sergeant-sandcastle
gamiverses/level-1/language/storymprovise
gamiverses/level-1/maths/bookshelfy-business
gamiverses/level-1/maths/butterbomb
gamiverses/level-1/maths/giddy-goats
gamiverses/level-1/maths/group-soup
gamiverses/level-1/maths/meadowmaster
gamiverses/level-1/maths/morsel-code
gamiverses/level-1/maths/thats-not-a-tree
gamiverses/level-1/social/oranges-to-oranges
gamiverses/level-1/tessellas-toolbox/pentomino-games
gamiverses/level-1/tessellas-toolbox/tangram-games
gamiverses/themed/christmas/the-santa-express
puzzlepages/level-1/maths/video-games/chirpy-sorty
puzzlepages/level-2/crossyllabi-reader
puzzlepages/level-3/chronoclue-history
puzzlepages/themed/christmas/puzzle-pack
puzzlepages/themed/cozy-crime/chronoclue/chronoclue-volume-1
puzzlepages/themed/cozy-crime/murderooms/murderooms-volume-2-junior
puzzlepages/themed/easter/bunnyhop-brigade
puzzlepages/themed/easter/carrot-code
puzzlepages/themed/easter/eggpainters
puzzlepages/themed/sinterklaas/prachtige-pakjes-puzzel
quizmasters/level-1/social/quiz-of-cooperation
quizmasters/themed/seasons/quiz-of-spring
runaways/level-1/language/a-sound-escape-plan
runaways/level-1/language/the-dragon-expedition
runaways/level-1/language/the-mysterious-disappearance-of-hannahs-house
runaways/themed/christmas/christmas-of-chaos
runaways/themed/halloween/trick-or-treat-escape
runaways/themed/sinterklaas/sint-escape-pakjespaniek
teachers/level-1/language/pre-reader-prompt-cards
teachers/level-1/language/rhyme-and-alliteration
teachers/level-1/physical/my-first-directions
teachers/level-1/physical/my-first-fine-motor-skills
teachers/level-1/physical/my-first-gross-motor-skills
teachers/level-1/physical/pencil-control
teachers/level-2/language/my-first-letters
teachers/level-2/language/my-first-words
teachers/level-2/maths/my-first-numbers
teachers/themed/halloween/busy-book-level-1
teachers/themed/halloween/busy-book-level-2
```

</details>

### Visible placeholders

- [ ] Resolve every visible `@TODO`. `grep -RIn '@TODO' website/content --include=*.md` is the full list. The largest groups are the eight video-game endings, the eleven product descriptions set to `@TODO`, the Tiny Blades 2–5 chapter counts, the contents lists in the Busy Books and My First series, the `peerful-game` charm intro, the `de-pepernotenfabriek` devlog and the Amazon/Bruna links on the Dutch Sinterklaas book page.
- [ ] Confirm the `Snacker Tracker: Search for Santa` title (the front matter still has a "subject to change" note).

### Missing product media

- [ ] `christmas-puzzle-pack-header.webp` and gallery images `christmas-puzzle-pack-1.webp` … `-5.webp`.
- [ ] `pre-reader-prompt-cards-header.webp`.
- [ ] The gallery files for The Whimsylympics, The Tumbletail Games, Letters Against Loneliness, Quiz of Spring, Druids in the Dark and the Froggy Feast video.

### Unlinked products and pages

These targets do not exist, so their links were removed in M14 to keep the internal link check clean. Restore the page and re-add the link, or leave the text unlinked.

- [ ] `puzzlepages/level-1/maths/colorcountries` (Colorcountries, linked from Chronicles of the Colorblind)
- [ ] `explorers/themed/arthurian-legends/merlin-and-the-mushroom-myths` (Merlin & The Mushroom Myths)
- [ ] `explorers/themed/arthurian-legends/the-tale-of-tiny-blades-2` (Quest for a Prince; the page exists as a draft)
- [ ] `gamiverses/level-1/maths/dig-safari` (Dig Safari)
- [ ] `teachers/level-1/maths/animal-shape-cards` (Animal Shape Cards)
- [ ] `puzzlepages/level-2/crossyllabi-reader` (Crossyllabi Reader; the page exists as a draft)
- [ ] `runaways/themed/christmas/christmas-of-chaos` (Christmas of Chaos; the page exists as a draft)
- [ ] `runaways/themed/halloween/trick-or-treat-escape` (Trick or Treat Escape; the page exists as a draft)
- [ ] `teachers/themed/easter/egg-hunt-template` (Egg Hunt Template)
- [ ] `puzzlepages/themed/sinterklaas/prachtige-pakjes-puzzel` (Prachtige Pakjespuzzel; the page exists as a draft)

### Curriculum and catalog data

- [ ] Add or remove the three curriculum topics that have no products: `my-amazing-memory`, `alphabet-order`, `effort-and-actions`.
- [ ] Supply real `changelog`, `version` and `updated` values for products with a real update history.
- [ ] Supply real brand names, descriptions and logos, or confirm that brand pages stay unused.
- [ ] Decide whether product pages show AI-usage labels, and supply the values per product.
- [ ] Supply the Google Merchant Center `google_product_category` mapping for each product type; a blank category is allowed.

---

## 5. Prose, metadata and Dutch

- [ ] Review every agent-written visible string marked `pending` in [docs/editorial/prose-log.md](../editorial/prose-log.md), then change those rows to "owner". This includes the shell, home, 404, search, product and gallery strings.
- [ ] Approve or replace the eight Faction root intros that are still empty.
- [ ] Approve a short summary for `/info/curriculum/`.
- [ ] Approve a short top summary for `/info/philosophy/`.
- [ ] Approve a short plain summary for `/info/about/` before the poem.
- [ ] Approve alt text for every owner-supplied meaningful image.
- [ ] Approve the one-line shipping-cost/minimum-order sentence shown near a physical product's buy box.
- [ ] Approve the final store-open or store-closed notice.

### Dutch edition

- [ ] Review the Dutch navigation, footer, notice, buttons, search, product, gallery, 404 and curriculum strings in `website/i18n/nl.toml`.
- [ ] Review the Dutch home and the eleven Dutch info pages.
- [ ] Review `/nl/info/for-teachers/` and `/nl/info/for-parents/`.
- [ ] Review `/nl/info/contact/` and `/nl/info/faq/`.
- [ ] Decide whether to add 5–10 Dutch product pages, with Dutch titles and verse; every `data-item-id` must stay identical to the English page.
- [ ] Freeze the Dutch page list for the edition; the current list is in [milestone 15](../../roadmap/milestone-15-localization.md).
- [ ] Legal review for `/nl/info/privacy-policy/` and `/nl/info/terms-and-conditions/`; the pages stay English until then.
- [ ] Set the Snipcart checkout language for Dutch customers in the Snipcart dashboard.

---

## 6. Store and Snipcart

- [ ] Confirm the public key in `website/data/commerce.toml` is the intended test or live key. A public key is safe by design; the repository cannot tell test from live.
- [ ] In Snipcart test mode, add a free product, a paid digital product, a physical product, a variant and a bundle; check price, image, quantity, remove and empty cart.
- [ ] Open the cart on mobile and with the keyboard.
- [ ] Complete a test-mode checkout; confirm the order summary, email field, tax and totals.
- [ ] Confirm the dashboard's tax, shipping-zone and €35 minimum rules match the site copy.
- [ ] Confirm the test order email arrives and the download link works.
- [ ] Confirm guest versus account checkout behaviour in the dashboard.
- [ ] Replace the three webhook `PRIVATE_TOKEN` placeholders with real secrets outside this repository: `connect-snipcart.ts`, `connect-printify.ts`, `connect-printful.ts`. The bundles are built but cannot authenticate until the secrets exist.
- [ ] Decide whether to reopen the store. If yes, remove the "store is currently closed" notice and add the approved reopen copy; if no, keep the notice.

---

## 7. Accessibility and browser review

- [ ] Screen-reader pass with NVDA on Windows or VoiceOver on macOS: landmarks, heading order, form labels, foldable state, carousel position and status messages.
- [ ] Full keyboard Tab walk from the top of every page in the M12 matrix; no trap and visible focus throughout.
- [ ] 200 % browser zoom check.
- [ ] Responsive visual review at 360, 768 and 1440 px in light and dark mode; no horizontal scroll.
- [ ] `prefers-reduced-motion` emulation check.
- [ ] Print preview for a product page and a library article.
- [ ] Review the nine caption files when supplied and confirm the player shows them.
- [ ] Decide what to do with the three remaining dead external links: the two retired GitHub repositories (`Pandaqi/pq-escape`, `Pandaqi/pq-puzzle`) and the removed `pandaqi.com/photomone-games/` page. The other external failures were bot blocks: BoardGameGeek returns 403, the Amazon author store returns 503, and two Google help URLs return 404 to the crawler but 200 to a browser.
- [ ] Re-run the external-link audit after those fixes; the method and the 498-URL source list are in the [launch checklist](launch-checklist.md).

---

## 8. After the launch is stable

Recommended stability period: 14 days.

- [ ] Delete `website/themes/thewaywardmelody/` with owner approval. Git history is the backup.
- [ ] Archive or update `todo-v1-to-v2.md`.
- [ ] Decide whether to accept the 207.5 MiB build (204.9 MiB without Pagefind) against the 198.6 MiB M11 budget, or schedule a follow-up.
- [ ] Write the short "Version 2" library article, in the owner's voice, only with approval.
- [ ] Record the reopening date and any remaining D5 decision in ADR 0005 or a superseding ADR.

---

## Final sign-off

- [ ] The owner has approved the live site.
- [ ] Every milestone is Done or the remaining item is recorded above.
- [ ] The store is open, or the notice matches the decision.
- [ ] Rollback instructions have been rehearsed.

| Field | Value |
| --- | --- |
| Owner | |
| Date | |
| Deployment URL | |
| Commit | |
| Notes | |
