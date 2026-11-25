# Accessibility audit — 2026-11-25 (M12)

Scope: the V2 theme, WCAG 2.2 AA target, per [milestone 12](../../roadmap/milestone-12-accessibility.md). V1 is untouched.

## Environment

| Item | Value |
| --- | --- |
| Hugo | 0.153.4 extended |
| Build | `hugo --config hugo.toml,hugo.v2.toml --gc --minify --destination ../_gen/v2-a11y` |
| Build result | exit 0, 968 pages, 247 paginator pages; final strict build 39.7 s |
| HTML files scanned | 919 (`_gen/v2-a11y/**/*.html`) |
| Browser | Freebuff preview (Chromium), Windows |
| Viewports | 320×800, 1440×900 |
| Search index | Pagefind 1.6.0 on the `_gen` output: 371 pages, 11,819 words |
| Automated axe/Lighthouse | axe-core 4.14.1; Lighthouse 13.6.0; puppeteer-core 25.18.1 (Bun, `_gen/tools`, not committed) |

## Automated results

| Tool | Scope | Result |
| --- | --- | --- |
| axe-core 4.14.1 | `/`, `/teachers/`, `/explorers/music/dawn/`, the Sleigh product, search, Helpful Hat, curriculum, FAQ, 404 — WCAG 2.0/2.1/2.2 A and AA tags | **0 violations** on all nine pages. |
| Lighthouse 13.6.0 | Accessibility category, desktop viewport, local build | **1.00** on home, Sleigh product and `/teachers/`. |
| Lighthouse target-size | `/teachers/` pagination | Found page-number links 9–10 px wide. Fixed with a 44 px minimum width; score returned to 1.00. |

Axe did not flag the pagination target size; Lighthouse's WCAG 2.2 target-size audit did. The tools are complementary, and neither replaces the manual checks below.

## Structural audit

A one-off Bun script (`_gen/check-a11y.ts`, not committed) parsed every built HTML file for:

- exactly one `<h1>` and no heading-level jumps;
- `alt` on every `<img>`, plus `width`/`height`;
- a label or accessible name on every non-button form control;
- a name on every link and button;
- `aria-controls` targets that exist;
- duplicate `id` values;
- remaining `href="#"`.

Result: **one finding only**, the `/info/curriculum-old/` alias page, which is a Hugo redirect stub with no `<h1>`. Aliases are not content pages. Everything else passed across 919 files.

## Page matrix

| Page | Route | Structural | Keyboard / controls | Contrast | Reflow | No-JS |
| --- | --- | --- | --- | --- | --- | --- |
| Home | `/` | pass, 1 h1 | skip link first; menu toggle; sound toggle | pass, both modes | 320 and 1440, no sideways scroll | dark tokens present; nav links visible; dead toggles hidden |
| Teachers root | `/teachers/` | pass, 1 h1 | sample only | pass, both modes | 1440 | markup audited |
| Explorers product | `/explorers/music/dawn/` | pass, 1 h1 | zoom button → dialog → close → focus returned | pass, both modes | 320, no sideways scroll; table region present | gallery controls hidden; noscript file links present |
| Media product | `/gamiverses/themed/christmas/sleigh/` | pass, 1 h1 | thumb buttons; video controls; poster; caption track when a VTT exists | sample | 1440 | noscript media links |
| Search | `/info/search/` | pass, 1 h1 | input `aria-label="Search the store"`; live region; 23 results for "music" | sample | 1440 | noscript fallback with curriculum/library links |
| Helpful Hat | `/info/the-helpful-hat/` | pass, 1 h1 | visible label; example button builds a plan; live region | sample | 1440 | noscript note plus full topic list |
| 404 | `/404.html` | pass, 1 h1 | search form labelled | sample | — | recovery links are static |
| Library index/article | `/info/library/`, one article | pass via the 919-file audit | not separately walked | tokens | — | static |
| Curriculum | `/info/curriculum/` | pass | foldables are buttons | tokens | — | foldables render open |
| FAQ | `/info/faq/` | pass | foldables are buttons | tokens | — | foldables render open |
| Free resources | `/info/free-resources/` | pass | cards and direct links | tokens | — | static |
| Taxonomy terms | `/spell/`, `/level/`, `/subject/`, `/charm/` | pass via the audit | sampled | tokens for every faction | — | static |
| Cart handoff | any page | — | opens Snipcart test-mode cart | third-party UI | — | not available without JS |

## Contrast

Measured in the browser: each token colour was resolved to sRGB through a canvas and compared with the WCAG relative-luminance formula. Every faction was checked in dark and light mode. Values below are the **minimum across all nine theme classes**.

| Pair | Minimum | Requirement | Result |
| --- | --- | --- | --- |
| Body text on surface | 15.31:1 | 4.5:1 | pass |
| Body text on raised surface | 13.08:1 | 4.5:1 | pass |
| Heading on surface | 16.39:1 | 4.5:1 | pass |
| Muted text on surface | 8.33:1 | 4.5:1 | pass |
| Muted text on raised | 7.22:1 | 4.5:1 | pass |
| Muted text on sunken | 6.20:1 | 4.5:1 | pass |
| Accent link on surface | 6.22:1 | 4.5:1 | pass |
| Accent link on raised | 5.40:1 | 4.5:1 | pass |
| Accent link on sunken | 4.63:1 | 4.5:1 | pass; the footer verse was the failing case before the token change |
| Text on accent fill | 6.68:1 | 4.5:1 | pass |
| Button text on action | 5.01:1 | 4.5:1 | pass |
| Strong border on surface | 3.51:1 | 3:1 (UI boundary) | pass |
| Focus ring on surface | 6.37:1 | 3:1 | pass |
| Star on surface | 2.45:1 | decorative | not information; "Tiamo's Pick" also has text |

Rendered-text checks on `/`, `/teachers/`, `/explorers/music/dawn/` and the Gamiverses product footer found **0 failures** in either mode after disabling transitions for the measurement. (The preview tab is hidden, so CSS transitions freeze; measuring mid-transition produces false failures.)

The light-mode accent was darkened from 44 % to 41 % (`_tokens.scss`) because accent prose in the sunken footer measured 4.08:1. It now measures 4.63:1; every other accent pair improved.

The staff title uses a surface-coloured text-shadow outline over the staff lines; the body text pair above covers the worst case, and the outline is the same colour as the surface.

## Keyboard and focus

- Skip link is the first focusable element, becomes visible on focus, and targets `<main id="main" tabindex="-1">`.
- The mobile panel opens from a real button, sets `aria-expanded`, moves focus to its Close button, locks body scroll, and every link target is at least 44 px high at 320 px.
- Foldables are real buttons with `aria-expanded` and a controlled region; the server renders them expanded, so no-JS visitors can read the content.
- The gallery stage is focusable (`tabindex="0"`), has an arrow-key instruction, and handles Left, Right, Home and End. Thumbnails use a roving tabindex; arrowing from a thumb moves focus to the newly selected thumb.
- The gallery has real previous/next buttons, real thumbnail buttons with `aria-pressed`, a live status ("Image 1 of 3"), and a real **Enlarge image** button. The lightbox is a native `<dialog>`; focus enters on Close and returns to the opener.
- The theme toggle is a real button with `aria-pressed` and an action label; it is hidden when JavaScript is unavailable.
- The staff sound button's accessible name is its visible state text (`Sound on` / `Sound off`); `aria-pressed` is true exactly while sound is on. The button is hidden without JavaScript.

Real keyboard events were sent through Chrome DevTools Protocol with Puppeteer, not synthetic DOM events:

| Step | Gallery index | Announced status | Focus after key |
| --- | --- | --- | --- |
| Focus the stage | 0 | Image 1 of 3 | stage |
| `ArrowRight` | 1 | Video 2 of 3 | stage |
| `ArrowLeft` | 0 | Image 1 of 3 | stage |
| `End` | 2 | Image 3 of 3 | stage |
| `Home` | 0 | Image 1 of 3 | stage |
| Focus thumb 1, `ArrowRight` | 1 | Video 2 of 3 | “Play video 2 of 3” thumb |

A full Tab walk of every page is still **not** scripted; the component paths above and the other entry points were exercised individually.

## Reflow and zoom

- 320×800: home and product had `scrollWidth <= innerWidth`; no horizontal page scroll.
- 1440×900: desktop layout checked for the same pages.
- Product details tables sit inside `.table-scroll` regions with `tabindex="0"`, `role="region"` and an accessible name, so a narrow table scrolls inside its wrapper.
- 200 % browser zoom was not separately emulated; the 320 px reflow is the stricter width test.

## Reduced motion and no-JS

- `prefers-reduced-motion: reduce` is handled globally in `_motion.scss` and checked in `staff-banner.ts` before any Web Animation is created. Hover previews also check it; with Chrome DevTools emulation the video stayed hidden, paused and at 0 s while the card was hovered.
- The reduced-motion state for the staff reveal was inspected in code; the hover guard was emulated in the browser.
- No infinite decorative animation is created; the spark field's accent animation is CSS-guarded and the staff reveal runs once.
- No-JS simulation (removing the `js` class): dark tokens still resolve, the header links wrap visibly, the menu/theme toggles disappear, the gallery controls hide, and the stage has neither `tabindex` nor an arrow-key label, so it is not a dead tab stop.
- `<noscript>` coverage: product buy box (with a contact link), search page, Helpful Hat, gallery file links.
- The cart cannot work without JavaScript (Snipcart); the product information and a contact route remain visible. This is the documented limitation.

## Media

- Video galleries render `<video controls playsinline preload="none">` with a poster and an accessible name derived from the product title.
- A video can now be the first gallery item. Search, Snipcart, Open Graph and card posters still use the first actual image, never a `.webm`.
- Captions are discovered from a page resource beside the video (`clip.en.vtt`, `clip.vtt`) or from a front-matter `captions` map, and rendered as a default `<track kind="captions">` in both the stage and the lightbox. Missing files never produce a 404 track.
- The track path was verified with a temporary VTT: the stage exposed `kind=captions`, `srclang=en`, `label=English`, `default=true`, and the video-first item showed the header image as its poster.
- **No caption files are committed.** Thirty clips have no audio and need none. Nine Puzzlepages previews contain narration; automated Whisper drafts were not accurate enough to publish (Phoneme Home produced loops). Their transcripts remain owner-supplied work in [the placeholder register](../placeholders.md). Do not claim those nine are captioned.
- Product cards with a video start a muted, looping preview on mouse hover, pause and rewind on leave, never autoplay on touch, and are disabled by `prefers-reduced-motion`. The preview is decorative (`aria-hidden`, no controls) and has no sound.

## Snipcart

- The cart trigger is now a `<button>` (it acts, it does not navigate) and opens the Snipcart test-mode cart.
- Snipcart's modal is its own UI. On opening, focus stays on the page trigger rather than moving into the modal. That is a third-party limitation, reported here rather than patched.
- Checkout, payment and order confirmation were **not tested**; the store is closed and a live transaction is out of scope.

## Fixes made in this milestone

- Default dark tokens on `html` and `body`, so a no-JS visitor gets the complete palette; theme toggles hidden without JS.
- Visible staff sound button: stable state text `Sound on` / `Sound off`, `aria-pressed` true only while sound is on, hidden when JavaScript is off; notes stay decorative.
- Product media can start with a video; canonical images stay images across cards, Snipcart, Open Graph and the Merchant feed.
- Muted hover previews on product cards, with reduced-motion opt-out.
- Caption-track support for sidecar or front-matter VTT files.
- Pagination page numbers widened to a 44 px target (Lighthouse WCAG 2.2 finding).
- Product-fact Faction links underlined, so the link is not distinguished by colour alone.
- Keyboard-operable **Enlarge image** button and explicit lightbox focus return.
- Table scroll regions with `tabindex`, role and label.
- Product buy-box and search `<noscript>` messages with real fallback links.
- Cart and account triggers changed from `href="#"` links to `<button>`s.
- Next/previous topic links get a humanised fallback label when a spell has no label.
- Light-mode accent lightness lowered to 41 %, so accent prose passes on the sunken footer too.
- Print styles hide the new sound and zoom controls.

## Known limitations

- No screen reader (NVDA/VoiceOver) was available; screen-reader announcements were not tested.
- A 1.00 Lighthouse score and zero axe violations are not a conformance claim; automated tools cover only what they test.
- Full keyboard Tab traversal and 200 % browser zoom were not scripted.
- `prefers-reduced-motion` was not emulated; the code path and the hover-preview guard were inspected.
- The nine narrated video previews still need owner-supplied captions; 30 silent clips need none.
- Pagefind was indexed on the `_gen` output only; the production pipeline is unchanged.
