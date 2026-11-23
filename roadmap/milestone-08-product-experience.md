# Milestone 08 — Product & Catalog Experience

| | |
| --- | --- |
| Status | Not started |
| Depends on | 03 |
| Blocks | 09, 10, 12, 13, 14 |
| Owner decisions | "Tiamo's Pick" selection, AI label policy, brand data, any new frontmatter values |
| Primary files | `layouts/_partials/products/*`, `layouts/single.html`, `assets/js/productMedia.ts`, `assets/js/variantPicker.ts`, `website/content/**/index.md` (metadata only) |
| Contract | [shared-contract.md](shared-contract.md) · [STYLES.md](../STYLES.md) · [VOICE.md](../VOICE.md) |

## 1. Outcome

The catalog is easy to scan, the product page answers every practical question, and the media gallery is accessible, fast and maintainable. Small but important backlog items from the owner's notes are finished: compact summaries, mobile tap targets, "Tiamo's Pick", product version/changelog, honest AI labels, brands, `.webm` media, and a carousel that works when there is no buy button.

## 2. Scope

### In scope

- Product summary card and a compact variant.
- Mobile fixes for summaries, metadata and footer.
- Product page hierarchy and buy box.
- Accessible media carousel + lightbox, including audio/video/`.webm`.
- Optional `recommended`, `version`, `updated`, `changelog`, `ai-usage` frontmatter.
- Brand term support using the existing taxonomy.
- Bundle and variant polish.
- Promo section polish.
- Placeholders for helper-page and curriculum/philosophy illustrations.

### Out of scope

- Editing product descriptions or any owner prose.
- Changing prices, files, SKUs or product availability.
- Creating new products or demos (the owner's product backlog).
- Touching `/products/`.
- A new review/rating system, comments or accounts.
- A front-end framework.

## 3. Product summary card

Keep the existing `products/product-summary.html` component and restyle it with V2 tokens. Do not fork the data logic.

Requirements:

- Level-coloured band at the top; subject/level/Faction links with icons.
- Image links to the product page; `srcset` 250/500/1080 where the source allows; `width`/`height`; `loading="lazy"`; `decoding="async"`.
- Title, verse description, "Explore" link, buy button if available.
- Language line if multilingual.
- Recommended badge if `recommended: true`.
- Full-width on mobile, consistent height in a grid, no overflow with long titles.
- Metadata links at least 44px tall on mobile.
- The card is not one giant click target; the image/title link and buttons are separate.
- No character art on product cards.

### 3.1 Compact variant

Create `layouts/_partials/products/product-summary-small.html`:

- Image thumbnail (250px), title, level/subject, price, one-line plain description (not the verse).
- Used by: home "Latest resources" (M06), promo sections, related products and any compact product list. Do not use it inside the Pagefind UI; Pagefind renders its own results.
- Not used on Faction grids where the full card is expected.
- Reuses `func/get-product-data.html`; do not duplicate price/image logic.

## 4. Mobile fixes (from the owner's notes)

- [ ] Summary boxes are full width on mobile regardless of description length.
- [ ] Metadata links (subject, level, Faction) are at least 44px tall.
- [ ] The title may centre on mobile; it remains left-aligned on desktop.
- [ ] Footer links may centre on mobile.
- [ ] Long titles wrap without pushing the card wider than the viewport.
- [ ] The "Explore" and buy buttons stack full width.
- [ ] Images are not cropped or stretched.
- [ ] Tables scroll horizontally inside a wrapper, not the whole page.
- [ ] The light/dark toggle and cart remain reachable without zooming.

## 5. Product page hierarchy

Current `single.html` puts a lot in one header: level band, faded background image, carousel, metadata, title, tagline, verse, buttons, navigation. V2 keeps the information but gives it order.

Desktop:

1. Breadcrumbs (M07).
2. Level/subject/Faction line.
3. Two columns:
   - left: media gallery (first image visible);
   - right: title, tagline, verse, price/tax/shipping, variants, buy buttons, "pay once" promises, curriculum links.
4. Description + details (two columns or stacked).
5. "Comes before / same topic / comes after" navigation.
6. Related products in the same Faction.
7. Promo (if seasonal).

Mobile:

1. Breadcrumbs.
2. Title + metadata.
3. Image.
4. Price + buy box.
5. Verse/description.
6. Details accordions.
7. Curriculum navigation.
8. Related products.

Rules:

- One h1 (the product title). The staff banner is not repeated on product pages if it would create a second h1; use a compact header instead.
- Price is visible before the fold on mobile; do not make the visitor scroll past a huge image to learn the price.
- The tax status ("incl tax"/"excl tax") is always shown, per `showTax`.
- Shipping zones are shown for physical products.
- "Currently unavailable" is honest and not styled as an urgent scarcity tactic.
- The "Pay once, use forever" list stays; it is a real promise.
- No fake reviews.

## 6. Media gallery

### 6.1 Data

- `image` in frontmatter is a filename or array. The **first image is canonical** for Snipcart, Pagefind, Open Graph, structured data and the no-JS view.
- Additional media can be images (`.webp`, `.png`, `.jpg`), audio (`.mp3`, `.m4a`) or video (`.mp4`, `.webm`).
- Audio/video files live in the page bundle. Do not move them to a shared folder.
- For video, require a poster image (owner asset) or fall back to the first image. Do not autoplay.

### 6.2 Server markup

- Render the first image as a normal `<img>` with `srcset`, `width`, `height`, `alt`, `fetchpriority="high"` if it is the LCP element.
- Render the thumbnails as a list of `<button>`s with labels ("Show image 2 of 5", "Play audio", "Play video").
- Render previous/next as real `<button>`s with `aria-label`.
- If there is only one image, hide the arrows/thumbnails; do not render empty controls.
- If there is no buy button, the gallery still renders. This is a current bug; fix it.

### 6.3 Behaviour (`assets/js/productMedia.ts`)

- Click a thumbnail → change the main media.
- Previous/next → wrap around; update `aria-live` status ("Image 2 of 5").
- Keyboard: Left/Right when the gallery has focus; Home/End; Escape closes the lightbox.
- Swipe: pointer events on touch; threshold ~40px; do not block vertical scrolling.
- Click the main image → open a native `<dialog>` with the full image/video/audio.
- Lightbox: close button, Escape, backdrop click, focus trap (native dialog), return focus to the trigger.
- Lazy: load non-first images only when selected or when the thumbnail is near the viewport. Use `loading="lazy"` and `preload="none"` for video/audio.
- No autoplay, no sound on load, no infinite loop.
- If JS fails, the first image and its alt text remain; audio/video files are reachable via a `<noscript>` link list.

### 6.4 Accessibility

- Alt text for every image; descriptive, not "product image 2".
- Buttons, not divs. Visible focus. 44px targets.
- Status announcements are polite, not noisy.
- Video has captions if it contains speech; the owner supplies captions. If not available, do not claim accessibility.
- Audio has a transcript if it contains essential information; otherwise label it as audio.
- Do not use colour alone to indicate the selected thumbnail.

### 6.5 `.webm` and product summaries

- Product **summaries** continue to use the first image only. Do not put video in a card.
- Pagefind/Snipcart/OG use the first image.
- If the owner wants a video preview in a summary, that is a separate feature and requires an ADR (performance + autoplay/consent).

## 7. Details and metadata

- Keep the foldable sections: Product Contents, Languages, Fine Details, Subject, Faction, Charm, Spell, External Enchantments.
- Use accessible `<button>` headers with `aria-expanded` (M12 can finish the semantics).
- Fine Details table: `<thead>` with `scope="col"`, readable labels, units.
- Metadata chips link to the correct taxonomy term.
- The "Comes before / same topic / comes after" block is real navigation, not decoration.
- External links open in a new tab only if necessary; add `rel="noopener"` and a visible indication.
- The source-code link is a real feature; keep it.

## 8. Optional product fields

Add these backward-compatibly. Every template must handle absence. Do not bulk-edit products.

| Field | Type | Display | Rules |
| --- | --- | --- | --- |
| `recommended` | boolean | Star badge "Tiamo's Pick" | Owner picks 3–5 products; no algorithmic selection. |
| `version` | string | "Version 1.2" near the title/details | Only when the owner supplies a real version. |
| `updated` | date | "Updated 23 November 2026" | Only when a real update happened. |
| `changelog` | array of `{date, summary}` | Foldable "What changed" list | Real entries only; no invented history. |
| `ai-usage` | `none` / `assisted` / `some-assets` | Small honest line | Owner policy. Do not assign without evidence. |
| `brand` | string | Brand link/term | Use the existing taxonomy; no new brand invented. |

### 8.1 AI label policy

The FAQ already explains the owner's nuanced stance. A label must not oversimplify it.

- If `ai-usage: "none"`: "No AI was used in the creation of this product." Only when true for the whole product.
- If `ai-usage: "assisted"`: "AI was used as a tool in parts of the creation process." (Owner-approved wording.)
- If `ai-usage: "some-assets"`: "Some assets were created with AI assistance." (Owner-approved wording.)
- If absent: show nothing. Do not imply "human-made" by default.
- Do not turn this into a badge or a marketing claim until the owner approves the policy. Record the policy in an ADR if it becomes a site-wide taxonomy.

### 8.2 Brands

- The `brand` taxonomy already exists. Use it only for real brands.
- If the owner supplies brand names/logos, add `website/data/brands.toml` with `name`, `description`, `logo`, `url` and render a brand term intro. Do not invent brands or logos.
- If no data exists, the existing generic term page is enough; do not build a brand system speculatively.

## 9. Bundles and variants

### 9.1 Bundles

- Verify the total price is the sum of the included products.
- "Add Bundle to Cart" adds every product; "Remove Bundle" removes them.
- No duplicates when clicked twice.
- The button is disabled or shows a clear state when a product is unavailable.
- The bundle page lists what is included.
- Keyboard and screen-reader labels are correct.

### 9.2 Variants

- Keep the existing `variantPicker.ts` behaviour: dropdown, dynamic text, show/hide the correct button.
- The label is associated with the select.
- Changing the variant updates price, image and availability without a reload.
- The selected variant is reflected in the button that is visible.
- Keyboard: select is native; buttons are real buttons.
- Do not rewrite the variant system unless it is broken; if it is, write a short proposal.

## 10. Promo sections

- Restyle with V2 tokens and the compact card.
- Keep the existing `data/promo.toml` dates, titles and descriptions.
- Do not show a promo outside its date range.
- Do not let a promo push the main curriculum below the fold on the home page.
- No fake urgency ("ends tonight") unless the date is real and the owner approves the wording.
- If no promo is active, render nothing (no empty container).

## 11. Helper and curriculum illustrations

The owner's notes ask for images on the helper pages and a curriculum/philosophy path graphic.

- Add placeholders in:
  - `/info/library/wisdom/printing-tips/`
  - `/info/library/wisdom/how-to-install-our-games/`
  - `/info/curriculum/`
  - `/info/philosophy/`
- Register the briefs in `docs/placeholders.md`. Do not invent screenshots or diagrams.
- Placeholders must reserve the final dimensions and be visibly marked in development.
- The owner creates the images; the agent wires them in when supplied.

## 12. Product content integrity

- Do not change product verse, titles, prices, files, SKUs or availability.
- Adding optional metadata is allowed only where the owner has confirmed the values.
- Do not create fake changelog entries, recommendations or AI labels.
- Do not add products to fill a grid.
- Do not copy data from `/products/` into the public site beyond what the owner already publishes.

## 13. Acceptance criteria

- [ ] Full and compact product cards share the same data logic and look intentional at all widths.
- [ ] Mobile summary cards are full width, metadata is 44px, no overflow.
- [ ] Product page shows title, price, tax, shipping, variants, buy box, description, details and curriculum navigation in a clear order.
- [ ] Media gallery supports images, audio, video and `.webm`; first image is canonical; no autoplay.
- [ ] Gallery works without JS for the first image and shows controls only when useful.
- [ ] The no-buy-button case still shows the gallery.
- [ ] Recommended badge, version/updated/changelog and AI label work when present and render nothing when absent.
- [ ] No product verse or owner prose changed.
- [ ] Bundles and variants work.
- [ ] Promo sections work and do not push the curriculum down.
- [ ] Helper/curriculum placeholders are registered.
- [ ] Accessibility and performance checks pass.

## 14. Verification

- One product per Faction, one physical, one free, one variant, one bundle, one with audio/video, one with no buy button.
- 360/768/1440; dark/light; keyboard; no-JS; reduced motion.
- Check `srcset`, `width`/`height`, `alt`, lazy loading.
- Check Snipcart data attributes and first-image canonical.
- Check Pagefind metadata still points to the first image.
- Check `<dialog>` focus and Escape.
- Check price/tax/shipping text against `hugo.toml` and frontmatter.
- Check the CSV feed still sees the first image (M09).

## 15. Risks and rollback

- **Risk:** the carousel rewrite breaks Snipcart or Pagefind. Mitigation: keep the first image as a normal `<img>` in the server markup; test both.
- **Risk:** new frontmatter fields get bulk-applied with wrong values. Mitigation: optional, sparse, owner-confirmed only.
- **Risk:** AI labels become a claim the owner cannot defend. Mitigation: policy first; absent by default.
- **Rollback:** keep the V1 product template until sign-off; the media module is isolated and can be removed.

## 16. Handoff notes

```markdown
## Handoff — M08
- Cards changed:
- Product page changes:
- Media types tested:
- New frontmatter fields used:
- Owner decisions:
- Placeholders registered:
- Checks run:
- Checks not run and why:
- Next milestone ready? yes/no
```
