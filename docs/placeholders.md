# Placeholder Register

Everything the owner must create, supply or approve before V2 can ship without a placeholder.

**No owner-supplied image files have been added to the site yet, except the eight existing character WebPs copied into the V2 theme for M05.** This is the request list and the brief for each item. When an item is supplied, the implementing agent wires it in, adds alt text, tests the layout, and marks it **Provided** here.

## Status

| Status | Meaning |
| --- | --- |
| **Open** | Requested; not supplied. |
| **Draft** | Agent has a working placeholder or draft copy; not final. |
| **Provided** | Owner supplied the file/copy; not yet wired in. |
| **Done** | Wired in, tested, placeholder removed. |
| **Deferred** | Owner chose not to do it for V2; record the reason. |

## Priority 1 — needed before launch

| ID | Type | Where | Brief | Spec | Status |
| --- | --- | --- | --- | --- | --- |
| `og-default` | Image | Social sharing / `head.html` | Default Open Graph card. Ink-night background, subtle stars, one flowing gold staff line with a few notes, the store wordmark, Professor Panda at the lower right. No other text. Warm, elegant, readable as a thumbnail. | 1200×630, JPEG/WebP, ≤ 300 KB | Open — M09 ships a neutral fallback: `/css/logos/twwm_favicon_detailed.png` (512×512) with `og:image:width/height`, so no URL is broken. Replace when supplied. |
| `logo-wordmark-light` | Image | Header | Horizontal lockup: "The Wayward Melody" with a small melody line/star. Light version for dark backgrounds. Legible at 40 px height, transparent. | SVG + PNG fallback, ≥ 1200 px wide | Open |
| `logo-wordmark-dark` | Image | Header / light mode / print | Same lockup, ink version for parchment. | SVG + PNG fallback | Open |
| `curriculum-path` | Illustration | `/info/curriculum/` | A winding path through the six core Factions: Explorers (storybook/compass), Teachers (desk/worksheet), Quizmasters (quiz cards/mic), Puzzlepages (puzzle pieces), Runaways (door/key), Gamiverses (board game/dice). Cozy, elegant, not a busy collage. Characters at the start/end. Leave room for HTML labels; avoid baked-in text. | 2000×1200, WebP/PNG, ≤ 500 KB | Open — neutral dashed placeholder wired in `/info/curriculum/` (M07); drop the file in `themes/thewaywardmelody-v2/assets/media/` as `illustration-curriculum-path.webp` and it replaces the block automatically. Must be resolved before launch. |
| `philosophy-journey` | Illustration | `/info/philosophy/` | An Apprentice walking from a grey, conventional classroom toward a warm magical library/game table. Hopeful, quiet, not preachy. No text. This carries the "learning through play" argument visually. | 2000×1200, WebP/PNG | Open — neutral dashed development placeholder wired in `/info/philosophy/` (M08), 5:3 frame; production builds render nothing. |
| `printing-tips-1` | Photo/screenshot | `/info/library/wisdom/printing-tips/` | A real printer dialog showing double-sided/grayscale settings. Crop to the relevant controls; no personal data. | 960 wide, WebP | Open — neutral dashed development placeholder wired in `/info/library/wisdom/printing-tips/` (M08), 16:9 frame; production builds render nothing. |
| `printing-tips-2` | Photo | Same | A printed sheet with cut lines and a child/teacher using it. Real product, real hands, natural light. | 960 wide, WebP | Open |
| `install-games-1` | Screenshot | `/info/library/wisdom/how-to-install-our-games/` | Downloaded zip and the extracted folder, with the game executable visible. Real files; redact personal paths. | 960 wide, WebP | Open — neutral dashed development placeholder wired in `/info/library/wisdom/how-to-install-our-games/` (M08), 16:9 frame; production builds render nothing. |
| `install-games-2` | Screenshot | Same | The OS security prompt (Windows/macOS) a user may see, with the safe "open anyway" step explained. Redact names. | 960 wide, WebP | Open |
| `store-reopen-copy` | Prose | Header notice | The final "store is open" message (or the decision to keep it closed). Do not write it for the owner. | 1–2 sentences | Open — M13 kept the closed notice (Snipcart stays active in test mode); the notice comes down only when the owner approves the reopen.

## Priority 2 — strongly recommended

| ID | Type | Where | Brief | Spec | Status |
| --- | --- | --- | --- | --- | --- |
| `character-group` | Illustration | About / home (optional) | The eight characters together as a cast, arranged like a friendly group portrait, no text. Same thick-outline/flat-fill style. Transparent background. | 2400×1200, WebP/PNG, transparent | Open |
| `character-poses` | Illustration | Home, Helpful Hat, empty states | Extra poses per character: waving, pointing, celebrating, apologetic/thinking. Only if the current single pose is not enough. The 404 already has the Game Giraffe's crossed-out sign. Keep the same style. | 1024×1024 each, transparent | Open |
| `faction-crest-*` | Image | Faction roots/cards | Higher-resolution crest for each of the 8 Factions, same icon language as the existing 128px art. Consistent set. | 512×512, transparent | Open |
| `subject-art-*` | Image | Subject pages/cards | Higher-resolution illustration for each of the 6 subjects. Same style as the faction art. | 512×512, transparent | Open |
| `product-video-poster-*` | Image | Product pages with video | A real poster frame for each video, 16:9, legible at small sizes. Required if video is added; no autoplay. | 960×540, WebP | Open |
| `media-captions` | Text | Nine narrated Puzzlepages previews: Colorcross, Critter Chess, Direction Digger, Dwarfs and Giants, Phoneme Home, Pinstrike, Potion Puzzle, Rainbow Express, Rainbow Market | WebVTT transcripts for the spoken previews. The 30 other product videos are silent and need none. The gallery already discovers `clip.en.vtt` beside each video (or a `captions` map in front matter); no fake tracks are shipped. | WebVTT | Open |

The eight existing character WebPs are 512×512, enough for the largest 420px placement at standard density. M05 does not need a larger export; a future hero larger than 420px would need one.

## Priority 3 — optional / only if desired

| ID | Type | Where | Brief | Spec | Status |
| --- | --- | --- | --- | --- | --- |
| `home-hero-illustration` | Illustration | Home hero (optional) | A wide, atmospheric illustration of the magical library with characters, if the staff + character is not enough. No text. Must not become the LCP or a heavy image; likely unnecessary. | 2400×1400, WebP | Deferred |
| `about-portrait` | Photo | About | A real portrait of Tiamo, warm and natural. Optional; the text may be enough. | 800×800, WebP | Deferred |
| `social-share-faction-*` | Image | Social sharing | Per-Faction 1200×630 cards. The default OG is enough for V2 unless the owner wants a set. | 1200×630 | Deferred |
| `favicon-refresh` | Icon | Browser tab | A refined favicon using the new wordmark/crest. The current favicon is usable. | SVG + ICO/PNG | Deferred |
| `texture-doodles` | Texture | Decorative | New hand-drawn doodles/grain if the existing textures are not enough. Must be seamless, low contrast, small. | WebP ≤ 40 KB | Deferred |

## Prose placeholders

| ID | Where | What is needed | Owner action | Status |
| --- | --- | --- | --- | --- |
| `home-h1` | Home hero | The promise, with the primary intent, in the owner's voice. 3 options may be proposed. | Choose/write | Done — Owner approved `Games that teach` (2026-11-24). |
| `home-subhead` | Home hero | Who it is for + what they get, 1–2 sentences. | Write/approve | Done — Owner approved 2026-11-24. |
| `home-cta-primary` | Home hero | Label for the main action ("Find your first lesson" is a placeholder). | Approve | Done — Owner approved 2026-11-24. |
| `home-cta-secondary` | Home hero | Label for the free-resource action. | Approve | Done — Owner approved 2026-11-24. |
| `home-topic-intro` | Topic section | One sentence explaining the topic picker. | Write/approve | Done — Owner approved 2026-11-24. |
| `home-path-heading` | Faction path | "A path, not a pile" is a placeholder. | Write/approve | Done — Owner approved 2026-11-24. |
| `home-path-intro` | Faction path | Explain the progression in 2–3 sentences; an existing Philosophy excerpt may be used with permission. | Approve | Done — Owner approved 2026-11-24. |
| `home-level-heading` | Levels | "Start where they are" is a placeholder. | Write/approve | Done — Owner approved 2026-11-24. |
| `home-promise-*` | Promise section | 3–4 concrete promises, reusing footer/FAQ copy where possible. | Approve | Done — Owner approved 2026-11-24. |
| `home-free-intro` | Free resources | One sentence on the free-over-time rule. | Approve | Done — Owner approved 2026-11-24. |
| `home-library-intro` | Library | One sentence. | Write/approve | Done — Owner approved 2026-11-24. |
| `home-final-cta` | Final CTA | One line + two button labels. | Write/approve | Done — Owner approved 2026-11-24. |
| `faction-intro-*` | 8 Faction roots | A short intro per Faction: what it is, who it is for, what you get. Some exist; fill only the gaps. | Write/approve | Open |
| `character-canon` | `data/characters.toml` | Confirm/rename the 8 characters and their roles; decide if captions/lore exist. | Approved in ADR 0003 (2026-11-23); no captions or lore requested. | Done |
| `reviews-decision` | Home | Decide: remove the parody "Radiant Reviews", label them as fiction, or supply real quotes with permission. | Decide | Done — Owner approved the promise block that replaced the parody reviews (2026-11-24). |
| `meta-description-*` | Key pages | Plain 140–160 character descriptions for home, Factions, curriculum, free resources, Helpful Hat, about. Agents may draft; owner approves. | Approve | Done — Owner approved the twelve key-page drafts on 2026-11-24; wired through `metaTitle` / `metaDescription` and verified in the V2 build. M09's generated descriptions remain for every other page. |
| `ai-label-policy` | Product pages | Decide whether to show AI usage labels, the wording, and which products have which value. | Decide | Open |
| `product-changelog-*` | Product pages | Version/updated/changelog values for products that have real update history. | Supply | Open |
| `brand-data` | Brand pages | Real brand names/descriptions/logos, if brands are used. | Supply | Open |
| `audience-pages` | Navigation | Decide whether to build "For Teachers" and "For Parents/Homeschoolers" pages; if yes, approve the copy. | Decide | Done — Built in M10 (ADR 0015); owner approved the copy on 2026-11-24. |
| `for-teachers-copy` | `/info/for-teachers/` | Full page: who it is for, what you get, how to start, classroom logistics, licensing/reuse questions, CTA. | Approve/edit | Done — Owner approved 2026-11-24; the Q&As render as foldables. |
| `for-parents-copy` | `/info/for-parents/` | Full page: who it is for, what you get, how to start, home logistics, parent questions, CTA. | Approve/edit | Done — Owner approved 2026-11-24; the Q&As render as foldables. |
| `faq-objection-questions` | FAQ | M10 §5.5 asks the FAQ to answer level, full curriculum, classroom use and subscription directly. Three are answered elsewhere; the FAQ has no entry for them. | Write/approve four short Q&As, or approve the current cross-links. | Done — Owner approved the four answers on 2026-11-24; they live under "Teaching & Using the Resources" and are verified in the FAQPage schema. |
| `shipping-cost-line` | Product page (physical) | One short owner-approved line about shipping cost, the minimum order and delivery, shown near the buy box. The rate rule lives in the webhook and `data/commerce.toml` (`minimum_order_cost`); the wording is yours. | Write/approve | Open — needed once real merchandise goes on sale ([commerce review](commerce-review.md) §1.6). |
| `curriculum-summary` | Curriculum | A short intro for the curriculum page (existing copy may be reused). | Approve | Open |
| `philosophy-summary` | Philosophy | A short top summary for scanning/GEO (existing copy may be reused). | Approve | Open |
| `about-summary` | About | A short plain summary at the top of the About page for scanning and search, before the poem. | Write/approve | Open |
| `alt-text-*` | New images | Alt text for every owner-supplied meaningful image. Agents can draft, owner confirms. | Approve | Open |
| `merchant-categories` | Merchant Center | Product feed | The owner's `google_product_category` mapping (Google's taxonomy ID or path) for each product type. The column ships blank until supplied; a blank category is allowed. | Supply | Open |
| `search-console` | Measurement | Google Search Console | Owner access to verify the property and submit `sitemap.xml`; Bing Webmaster Tools optional. No code change. | Owner action | Open |

## Dutch edition placeholders (M15)

The system is live, but the Dutch edition is deliberately partial. These are the owner decisions and copy that remain. Nothing here is machine-translated on the public site.

| ID | Type | Where | Brief | Owner action | Status |
| --- | --- | --- | --- | --- | --- |
| `dutch-shell-review` | Prose | `website/i18n/nl.toml`, `website/content/_index.nl.md`, `website/themes/thewaywardmelody-v2/layouts/home.nl.html`, Dutch search page | Review the Dutch navigation, footer, notice, buttons, search, product, gallery, 404 and curriculum strings. Every sentence is an agent draft in the prose log. | Edit or approve | Draft — every row is `pending` in the prose log. |
| `dutch-audience-pages` | Prose | `/nl/info/for-teachers/`, `/nl/info/for-parents/` | Dutch versions of the two audience pages. Drafted on owner instruction; wording needs owner review. | Edit or approve | Draft — `pending` in the prose log. |
| `dutch-contact-faq` | Prose | `/nl/info/contact/`, `/nl/info/faq/` | Dutch contact copy and the full FAQ, not only the four teaching answers. Drafted on owner instruction; wording needs owner review. | Edit or approve | Draft — `pending` in the prose log. |
| `dutch-info-pages` | Prose | `/nl/info/`, `/nl/info/about/`, `/nl/info/philosophy/`, `/nl/info/curriculum/`, `/nl/info/free-resources/`, `/nl/info/the-helpful-hat/`, `/nl/info/library/` | Dutch versions of the remaining main info pages. Prose drafted; curriculum level labels, topic labels and the catalogue itself stay English until a data-localization decision. | Edit or approve | Draft — `pending` in the prose log. |
| `dutch-product-pages` | Prose + data | `/nl/<faction>/…` for 5–10 flagship Dutch products | Dutch title, verse description and sales copy. Product verse is owner-only and every `data-item-id` must stay identical to the English page. The product page shell is ready for these pages. | Write or approve | Open |
| `dutch-page-list` | Decision | `roadmap/milestone-15-localization.md` §11 | Freeze which pages get Dutch before the edition grows. Shipped: home, search, info hub, both audience pages, contact, FAQ, about, philosophy, curriculum, free resources, Helpful Hat and the library landing. Product and legal pages remain English. | Decide | Open |
| `dutch-legal-review` | Prose | `/nl/info/privacy-policy/`, `/nl/info/terms-and-conditions/` | Dutch legal text needs the owner and a legal reviewer. Until then the pages stay English and are not linked from `/nl/`. | Decide + legal review | Deferred |
| `snipcart-checkout-language` | Setting | Snipcart dashboard | Set the checkout language for Dutch customers. This is a dashboard setting, not a repository change. | Set in Snipcart | Open |

## Internal component placeholders (not owner requests)

These are deliberate shells inside the V2 theme while the owning milestone is unfinished. They are not requests for the owner to create art; the later milestone replaces them.

| ID | Type | Where | Brief | Status |
| --- | --- | --- | --- | --- |
| `staff-banner-shell` | Component | `views/staff-banner.html` and the `banner-image` shortcode | Static M03 staff behind the title. Replaced in M04 by the generated, seeded staff engine (`staff-banner.ts`); no artwork is needed. | Resolved (M04) |
| `character-shell` | Component | Style tile (`/dev/styleguide/`) | Neutral dashed block with a star, no image. Replaced by the M05 character registry; the style tile now shows the real component and the placeholder state. | Resolved (M05) |
| `home-copy` | Prose | Home page: h1, kicker, subhead, section ledes, eight Faction one-liners, four promise cards, Helpful Hat explanation, closing line | Agent-written in VOICE.md from the milestone brief. Owner to approve, edit or replace. Every sentence is in the prose log. H1 alternatives proposed in the M06 handoff. | Done — Owner approved the M06 home copy on 2026-11-24. |
| `home-cta-labels` | Prose | Home page | `Find your first lesson`, `Try a free resource`, `Browse the curriculum`, `Ask the Helpful Hat`, `Browse all free resources`, `Read the library`, `Read all questions`. Build defaults; the owner approves the final wording and destinations. | Done — Owner approved the labels on 2026-11-24. |
| `home-faq-labels` | Prose | Home page: Questions section | Six short question labels, each a link to `/info/curriculum/`, `/info/faq/`, `/info/philosophy/#our-graceful-guarantees` or `/teachers/`. No new answers were written. Owner to confirm or replace. | Done — Owner approved the labels on 2026-11-24. |
| `home-catalog-link` | Decision | Home page: Latest resources | The milestone asks for a "Browse the full catalog" link, but the site has no all-products page. The link ships as `Browse the full curriculum` → `/info/curriculum/`. A real catalog page is an M08/M10 candidate. | Done — Owner approved `Browse the full curriculum` → `/info/curriculum/` (2026-11-24); no catalog page in V2. |

## Image briefs in one paragraph

If you only read one thing:

- **OG card:** ink night, gold staff, wordmark, one character, no clutter.
- **Wordmark:** horizontal, elegant, legible small, light/dark versions.
- **Curriculum path:** a winding road through six Factions, with room for HTML labels.
- **Philosophy:** a child walking from a grey classroom to a warm magical library.
- **Character group:** the cast together, transparent, same style.
- **Helper images:** real screenshots and photos of printing and installing games, redacted.
- **Faction/subject art:** higher-res versions of the existing 512px sets, consistent style.
- **Video posters/captions:** only if video/audio is added.

Everything else is optional. The site can launch without Priority 2/3; it cannot launch with unresolved Priority 1 or prose approvals.

## How to deliver

- Put files in a new folder under `design/` (for example `design/version-2-assets/`) or send them directly; do not overwrite the originals.
- Keep the source file (Affinity/PSD/SVG) if it exists; export the requested size.
- Name the file with the ID (`og-default.webp`, `logo-wordmark-light.svg`).
- Tell the implementing agent which ID it replaces.
- If an item is deferred, say so; the agent marks it **Deferred** and records the reason.

## What is not a placeholder

These existing assets are intentionally reused and do **not** need new art:

- the eight character WebPs;
- the current Faction, subject, charm and metadata icons;
- the paper textures, border patterns and header decoration;
- the existing favicon (until a refresh is approved);
- the existing product images.

Do not replace them just for consistency. The V2 design should make the existing assets look like they belong.

## Known content gaps (2026-11-24 audit)

These are owner content and assets, not theme bugs. The templates now fail gracefully: missing gallery files are skipped, a product with no image uses the local logo, and missing spell pages are not linked. None of these leave a broken image or link in the built site, but the content is still incomplete.

- **Missing product images:** `christmas-puzzle-pack-{header,1..5}.webp` (the bundle has no images), `pre-reader-prompt-cards-header.webp` (the bundle has no image), and the gallery files for The Whimsylympics, The Tumbletail Games, Letters Against Loneliness, Quiz of Spring, Druids in the Dark and the Froggy Feast video. The Halloween Puzzle Pack names are fixed in content (`puzzle-pack`, not `puzzlepack`).
- **Missing product pages linked from live content:** `/puzzlepages/level-1/maths/colorcountries/` (Chronicles of the Colorblind), `/explorers/themed/arthurian-legends/merlin-and-the-mushroom-myths/` and `/explorers/themed/arthurian-legends/the-tale-of-tiny-blades-2/` (The Tale of Tiny Blades 1; part 2 is still `draft: true`), `/teachers/level-1/maths/animal-shape-cards/` (Shapastimes), `/gamiverses/level-1/maths/dig-safari/` (Split Safari), `/puzzlepages/level-1/physical/critter-chess/` and `/direction-digger/` (their devlogs), `/puzzlepages/level-2/crossyllabi-reader/` (Crossyllabi Pre-Reader), `/teachers/level-1/language/phantasy-phonics/` (Phoneme Home), `/quizmasters/level-3/skills/astronaut-aptitude-test/` (Quiz of the Galaxy), `/runaways/themed/christmas/christmas-of-chaos/` (Minima's Escape), `/teachers/themed/easter/egg-hunt-template/` (The Lost Eggs) and `/runaways/themed/halloween/trick-or-treat-escape/` (Gravestones). Restore the products or replace the links with plain text.
- **Placeholders in product copy:** `/puzzlepages/themed/cozy-crime/chronoclue/chronoclue-volume-1/` still has `file: "@TODO"` and a literal Amazon link target `(@TODO)`; `/puzzlepages/themed/sinterklaas/puzzelboek/` links to the missing `/puzzlepages/themed/sinterklaas/prachtige-pakjespuzzel` page (and the URL has no trailing slash).
- **Curriculum topics without products:** `my-amazing-memory`, `alphabet-order` and `effort-and-actions` are listed in the curriculum data but have no spell pages. The curriculum page already renders them as plain text, and the Previous/Next navigation now falls back to `/spell/` instead of a 404.
