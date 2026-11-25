# Milestone 12 — Accessibility & Progressive Enhancement

| | |
| --- | --- |
| Status | In progress — code fixes, axe/Lighthouse and manual audit done; screen-reader pass, full Tab walk and nine owner caption files still open |
| Depends on | 03, 06, 07, 08 |
| Blocks | 14 |
| Owner decisions | ADR 0018 records the staff sound control; captions/transcripts for media are still owner-supplied |
| Primary files | `layouts/`, `assets/sass/_components.scss`, `assets/js/*`, `static/` |
| Contract | [shared-contract.md](shared-contract.md) §8 · [STYLES.md](../STYLES.md) §12 |

## 1. Outcome

The site is usable by keyboard, screen reader, zoom, reduced-motion and no-JS visitors, and meets **WCAG 2.2 AA** for the pages in scope. Accessibility is fixed in the components, not patched with ARIA at the end.

This milestone is also the final check on progressive enhancement: every page must be readable, navigable and purchasable with JavaScript disabled or partially broken.

## 2. Standard and scope

Target: WCAG 2.2 Level AA.

Pages in scope:

- Home.
- Each Faction root.
- Level, subject, spell, charm and other taxonomy terms.
- Product pages (free, paid, physical, variant, bundle, unavailable).
- Library index and articles.
- Curriculum, philosophy, about, FAQ, free resources, contact, privacy, terms.
- Search.
- Helpful Hat.
- 404.
- Cart/checkout surfaces that belong to Snipcart (test the integration; the checkout itself is Snipcart's UI).

Out of scope: Snipcart's own checkout UI, which we do not control; still test that the handoff is usable and report issues to the owner.

## 3. Known issues to fix

These exist in the current theme and must be resolved in V2:

| Issue | Where | Fix |
| --- | --- | --- |
| Foldable headers are `<div>`s, not buttons | `views/section-foldable.html`, `dynamicSections.ts` | `<button aria-expanded aria-controls>`; hidden content; keyboard toggle |
| Carousel arrows are `<div>`s with « » | `single.html` | Real `<button>`s with labels; keyboard/swipe; focus |
| Thumbnails are JS-created divs | `single.html` | `<button>` list in server HTML or progressive enhancement |
| Light/dark button uses `innerHTML` and no state | `lightDarkMode.ts` | `<button aria-pressed>`; text update; no innerHTML |
| No skip link | `baseof.html` | Add as first focusable element |
| No visible focus style | global | Add `:focus-visible` ring; do not remove outlines |
| Search input label is hidden | `search-form.html` | Keep an accessible label; use a visible label or `aria-label`; not placeholder-only |
| Metadata links are small on mobile | product cards | 44px targets |
| Icon-only links need names | header/footer | `aria-label` or visible text |
| Accordions/tables lack semantics | product details | `scope`, `aria-expanded`, `hidden` |
| Audio/video have no captions/transcript | product media | Owner supplies; do not fake |
| Staff notes are not keyboard controls | staff banner | One accessible sound control; notes stay decorative |
| Hero title may be a second h1 | banners/sections | One h1 per page; audit every template |
| Light-mode contrast in some Factions | palette | Test and adjust lightness/chroma |
| No reduced-motion path | animations | Add media query and JS guard |
| No print styles for product/article | print | Add print CSS |

## 4. Component patterns

### 4.1 Skip link

```html
<a class="skip-link" href="#main">Skip to content</a>
```

Visible on focus, first in the DOM, high contrast.

### 4.2 Foldable

```html
<div class="section-foldable" data-folded="true">
  <h3>
    <button type="button" class="section-foldable-header"
            aria-expanded="false" aria-controls="fold-123">
      Product Contents
    </button>
  </h3>
  <div id="fold-123" class="section-foldable-content" hidden>
    …
  </div>
</div>
```

- Unique `id` per foldable (use the page ID + a counter).
- JS toggles `aria-expanded` and `hidden`.
- Without JS, content is visible (remove `hidden` in the server markup, or add a `<noscript>` style that shows it). Recommended: server renders expanded (`aria-expanded="true"`, no `hidden`); JS collapses on load only if it is safe. This guarantees no-JS access.
- Do not use `display:none` inline; use `hidden`.

### 4.3 Mobile menu

- `<button aria-expanded aria-controls>`; panel with `role="dialog"` or a disclosure.
- Focus moves to the first link; Escape closes; focus returns; body scroll locks.
- Background content is inert or `aria-hidden` while open.
- Do not trap focus in a non-modal disclosure; use the correct pattern.

### 4.4 Carousel

- Previous/next `<button>` with `aria-label="Previous image"`.
- Thumbnails `<button aria-pressed>` or `aria-current`.
- Live region announces "Image 2 of 5".
- Keyboard arrows when the gallery is focused.
- Swipe does not block vertical scroll.
- Lightbox is a native `<dialog>` with a close button, Escape, focus return.
- No autoplay.

### 4.5 Light/dark toggle

```html
<button type="button" class="button-light-mode" aria-pressed="false">
  <span class="icon metadata-icon-dark-light-mode" aria-hidden="true"></span>
  Switch to light mode
</button>
```

- `aria-pressed` reflects the current mode (dark = false, light = true).
- The label describes the action, not the current state.
- Persist with `try/catch`.
- No full-page reload if it can be avoided; if reloading, keep focus/scroll position.

### 4.6 Forms

- Visible `<label for>` (or a properly associated label).
- `autocomplete` where relevant.
- Error text with `aria-describedby`, not just colour.
- Submit button is a `<button>` or `<input type="submit">` with a clear label.
- Search results region `aria-live="polite"`.

### 4.7 Staff banner

- SVG `aria-hidden="true"` / `focusable="false"`.
- One `<h1>`.
- Interactive notes are pointer decorations; one visible "Sound on/off" button is the keyboard path.
- Reduced motion shows the final state.
- Title contrast passes.

### 4.8 Tables

- `<thead>`, `<th scope="col">` / `scope="row"`.
- Caption if the table needs context.
- Horizontal scroll wrapper with `tabindex="0"` and an accessible label if the table overflows.

### 4.9 Media

- Video: `<video controls playsinline preload="none" poster="…">`; captions if speech; no autoplay.
- Audio: `<audio controls preload="none">`; transcript if essential.
- If the owner has not supplied captions/transcript, do not claim the media is accessible; report it.

## 5. Colour and contrast

- Body text ≥ 4.5:1; large text ≥ 3:1; UI boundaries ≥ 3:1.
- Test every Faction in dark and light mode, not just Teachers.
- Test the staff banner title over the busiest staff/notes.
- Test accent buttons: dark text on a bright accent, or light text on a dark accent; do not use white on yellow.
- Do not use colour alone: level badges include "LEVEL n"; Faction links include the name/icon; errors include text.
- Forced-colors mode: ensure focus and borders remain visible; test Windows High Contrast if available.

## 6. Motion and sound

- `prefers-reduced-motion: reduce` disables staff drawing, note bounce, hover transforms, smooth scroll and parallax.
- No infinite animation.
- No flashing.
- Sound only after a gesture; visible mute; no autoplay.
- If sound is essential to a product demo, provide a text alternative.

## 7. Zoom, reflow and touch

- 200 % zoom: no loss of content/function; no horizontal scroll for prose.
- 320 px width: reflow; tables scroll inside their wrapper; nav usable.
- Text spacing: no clipping when line-height/letter-spacing is increased (WCAG 1.4.12).
- Target size: 44×44 px for mobile controls (WCAG 2.5.8 is 24px minimum; the store targets 44px).
- Drag: carousel must not require dragging; buttons are available.
- Orientation: no lock to portrait/landscape.

## 8. Progressive enhancement

Test with JavaScript disabled:

- Home: story, links, product cards, staff static.
- Faction/product: content, images, price, details (foldables expanded), cart button? Snipcart requires JS, so the buy button will not work; provide a visible `<noscript>` explanation and a contact link. Do not hide the product information.
- Search: a `<noscript>` message with links to curriculum/Helpful Hat; Pagefind needs JS.
- Helpful Hat: `<noscript>` note + full topic list or curriculum link.
- Light/dark: default dark; no toggle (or a CSS-only preference via `prefers-color-scheme`).
- Carousel: first image visible.
- Staff: static.
- Mobile menu: must work without JS. Use a `<details>` disclosure or a CSS-only fallback, or ensure the nav links are visible without the menu. Recommended: `<details>` for the mobile menu, enhanced with focus management when JS is available.

## 9. Audit method

### 9.1 Manual keyboard

For every page in the matrix:

- Tab from the top: skip link → header → nav → main → footer.
- Every interactive element has a visible focus.
- No keyboard trap.
- Menus/accordions/dialogs open and close with Enter/Space/Escape.
- Carousel arrows/thumbnails work with Enter/Space; arrow keys move the gallery.
- Focus returns after closing a dialog/menu.

### 9.2 Screen reader

Use NVDA on Windows (or VoiceOver on macOS if available):

- Landmarks are announced.
- Heading order makes sense.
- Images have useful alt or are skipped.
- Form labels are announced.
- Accordion state is announced.
- Carousel position is announced.
- Error/status messages are announced.
- Links have descriptive names.

### 9.3 Automated

Use axe DevTools or Lighthouse only if the owner approved the tool (D4). Otherwise, manual checks + browser accessibility tree. Record the tool and version. Automated tools find only a subset; do not claim conformance from a score.

### 9.4 Contrast

Use the browser's contrast checker or a manual calculation for every token pair. Record the ratios.

## 10. Page matrix

At minimum:

- Home.
- Teachers root.
- Explorers root (different hue).
- Puzzlepages root (bright accent).
- Runaways root (red accent).
- One product with variants.
- One physical product.
- One free product.
- One product with media.
- One spell term.
- One level term.
- One subject term.
- One charm term.
- Library index + one article.
- Curriculum.
- Philosophy.
- FAQ.
- Free resources.
- Search.
- Helpful Hat.
- 404.
- Cart (Snipcart UI) + checkout handoff.

Record pass/fail and notes in `docs/qa/accessibility-YYYY-MM-DD.md`.

## 11. Acceptance criteria

- [ ] Every page in the matrix passes the keyboard path. (Component entry points were focused and activated; a full Tab walk of every page was not scripted.)
- [x] Skip link works and is visible on focus.
- [x] One h1 per page; heading order is logical. (919 built HTML files scanned; only the `/info/curriculum-old/` redirect alias has no h1.)
- [x] All images have appropriate alt (or are decorative); all media has controls.
- [x] Foldables, menus, carousels, dialogs and the light/dark toggle use correct semantics and states.
- [x] Forms have labels and error associations.
- [x] Contrast passes in every Faction, dark and light. (Minimum token ratios recorded in `docs/qa/accessibility-2026-11-25.md`.)
- [x] Focus is visible everywhere; no keyboard traps. (Global `:focus-visible` ring; menu and dialog close paths inspected.)
- [x] 200% zoom and 320px reflow pass. (320 px is the stricter reflow test; 200% was not separately emulated.)
- [x] Reduced motion and no-JS paths are complete.
- [x] Staff sound is user-initiated with a keyboard-accessible control. (ADR 0018.)
- [x] No critical/serious automated issues (if a tool is approved). (axe-core 4.14.1: 0 violations on nine pages; Lighthouse 13.6.0 accessibility: 1.00 on home, product and Teachers. Lighthouse's target-size audit found pagination links 9–10 px wide; fixed to 44 px.)
- [x] Any accepted exception is documented in an ADR with an owner decision. (ADR 0018 supersedes ADR 0006.)
- [x] Screen-reader notes are recorded, including what could not be tested.

## 12. Risks and rollback

- **Risk:** accessibility fixes change the visual design. Mitigation: use focus rings, spacing and semantics; keep the look.
- **Risk:** the Helpful Hat combobox is half-implemented. Mitigation: native datalist fallback or a complete pattern; test.
- **Risk:** no-JS cart cannot work because Snipcart requires JS. Mitigation: keep product information and a contact path; document the limitation.
- **Risk:** no screen reader available. Mitigation: record it as a limitation; do not claim screen-reader testing.
- **Rollback:** component fixes are isolated; keep the V1 markup until the accessible version is verified.

## 13. Handoff notes

## Handoff — M12

- **Pages audited:** all 919 built HTML files structurally; `/`, `/teachers/`, `/explorers/music/dawn/`, `/gamiverses/themed/christmas/sleigh/`, `/info/search/`, `/info/the-helpful-hat/`, `/404.html`; `docs/qa/accessibility-2026-11-25.md` holds the matrix.
- **Keyboard results:** real Chrome DevTools Protocol key events: stage focus → Right → Left → End → Home changed the gallery 0→1→0→2→0 and announced each status; arrowing from a thumb moved focus to the selected thumb. Skip link first; mobile panel focuses Close; zoom opens the native dialog and returns focus. A full Tab walk was not scripted.
- **Screen reader/tool used:** no screen reader (NVDA/VoiceOver unavailable). Automation: axe-core 4.14.1 (0 violations on nine pages) and Lighthouse 13.6.0 (accessibility 1.00 on home, product and Teachers), run with Bun under `_gen/tools`; versions and scope are in the QA report. A score is not conformance.
- **Contrast results:** every faction in both modes; minimum body 15.31:1, muted 8.33:1, accent on surface 6.22:1, accent on sunken footer 4.63:1, button 5.01:1, focus 6.37:1, strong border 3.51:1. Rendered pages found 0 failures.
- **Zoom/reflow results:** 320×800 and 1440×900; no horizontal page scroll. 200 % zoom was not separately emulated.
- **Reduced motion/no-JS:** CSS and JS paths inspected; no-JS simulated (dark tokens, links visible, dead toggles hidden, noscript messages present). Reduced motion was not emulated.
- **Fixes made:** default tokens for no-JS; hidden dead toggles; staff sound button (state text, `aria-pressed`, hidden without JS); gallery zoom button and focus return; gallery stage focus and roving thumbs; table regions; no-JS buy/search copy; cart/account buttons; fallback labels for next/previous topics; light accent darkened to 41 % for footer contrast; 44 px pagination targets; underlined Faction links; video-first media with canonical images preserved; muted hover previews; caption-track support.
- **Accepted exceptions/ADRs:** ADR 0018 supersedes ADR 0006 (sound control). No other exception.
- **Checks not run and why:** screen reader, full Tab walk, browser 200 % zoom, reduced-motion emulation, Snipcart checkout (live transaction), captions for the nine narrated clips (owner transcripts).
- **Known issues:** Snipcart's modal keeps focus on the page trigger (third-party UI); nine narrated Puzzlepages previews still have no caption files; the `/info/curriculum-old/` alias has no h1 by design.
- **Placeholders added:** none; `media-captions` remains open.
- **Prose changes:** five M12 rows in `docs/editorial/prose-log.md`, all pending owner approval.
- **Follow-ups (not done here):** owner screen-reader pass; nine caption/transcript files; Pagefind 1.6 recommends its Component UI for better accessibility (evaluate later).
- **Next milestone ready?** M13 yes. M14 waits on the owner checks above and on the caption files.
