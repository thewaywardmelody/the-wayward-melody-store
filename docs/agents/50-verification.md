# Verification

What to run, what to look at, and how to report it honestly.

## 1. Build checks

### Fast filtered dev builds (during iteration)

Do not rebuild 966 pages to look at one banner. From the repository root:

```bash
bash scripts/dev.sh --home
bash scripts/dev.sh /explorers/music/dawn/
bash scripts/dev.sh /charm/activity-aid/ /explorers/music/dawn/
bash scripts/dev.sh --all
```

The script writes a temporary `[segments.dev]` config and runs
`hugo server --renderSegments dev --renderToMemory`. Hugo still loads the full
page graph, but only the named pages render. Pages not named return 404; that
is expected. Never add `--disableFastRender`; it turns every edit into a full
rebuild. Use the full build below for final gates and measurements only.

### Full builds

Run from `website/`:

```bash
# Default site (V2 theme)
hugo --gc --minify

# Strict (templates)
hugo --gc --minify --panicOnWarning

# Rollback theme, only to test the fallback
hugo --theme thewaywardmelody --gc --minify --destination ../_gen/v1
```

Rules:

- Preserve the exit status. Do not pipe a build into `head`/`tail` without `set -o pipefail`.
- Read the first useful error, not the last line of a truncated log.
- If the existing site emits warnings, record them before your change and compare; do not suppress them.
- Generated output goes to `public/` or `_gen/`; never commit it.

### Pagefind

The search page needs `/pagefind/pagefind-ui.js`. Run `bash scripts/build.sh` from the repository root; it builds Hugo and then Pagefind 1.6.0 against `website/public`. If the index cannot be built, record search as "not verified" and do not fake it.

## 2. The page matrix

At minimum, for a template/theme change:

| Page | Why |
| --- | --- |
| `/` | Home, layout, staff, cards |
| One Faction root per changed Faction | Colour, icons, product grid |
| One level term | Taxonomy, metadata |
| One subject term | Taxonomy, breadcrumbs |
| One spell term | Curriculum, related products |
| One charm term | Taxonomy |
| One free product | Price/cart |
| One paid digital product | Cart/file |
| One physical product | Shipping/zones |
| One variant product | Dropdown/button |
| One bundle | Add/remove |
| One product with no buy button | Gallery/availability |
| One library article | Prose/article layout |
| Library index | Cards/filters |
| Curriculum | Data layout |
| Philosophy | Long prose/staff |
| FAQ | Foldables |
| Free resources | Shortcodes/tables |
| Search | Pagefind |
| Helpful Hat | JS tool |
| 404 | Error page |
| Cart/checkout handoff | Snipcart |

For a small CSS-only change, the pages affected by that component are enough. Do not run the whole matrix for a copy edit.

## 3. Responsive and visual

- 360px, 768px, 1440px.
- No horizontal scroll.
- Text does not overflow buttons/cards.
- Images keep aspect ratio.
- Tables scroll inside their wrapper.
- Header/footer usable.
- Dark and light mode.
- Every Faction theme touched.
- Staff title contrast.
- No layout shift on load.

### 3.1 Style ownership gate

A build proves the template ran, not that the rule won. For any layout or
style change, build to `_gen/stylecheck` and run:

```bash
bun scripts/style-audit.ts _gen/stylecheck
```

It fails on a component class owned by two SCSS files, a footer link that
does not use the footer recipe, and a card variant defined in CSS but rendered
on zero pages. Read and follow [Visual review](80-visual-review.md) before
reporting the change; measure alignment and variant geometry, do not eyeball
it.

### 3.2 Browser geometry gate

After the style audit, run the Playwright pass against the same build:

```bash
bun scripts/visual-audit.ts _gen/stylecheck
```

It serves the build on loopback and checks the home, Faction listing, charm
listing, library and Dutch home at 1440 / 768 / 360 in light mode, plus the
Faction listing in dark mode. It measures footer heading/icon/text edges and row pitch, the
restored favourites and quick-links groups, the horizontal card's two-track span
and 50/50 split, vertical-card image width, failed images and actual horizontal
scrollability. It also fails if anything inside `main` sets its own vertical
scrollbar (the page owns the only one), if any icon on the page — header and footer
included — does not match the active mode (black in light, inverted in dark;
the always-light summary band and the text-only Miscellaneous fallback are the
pinned exceptions), and if the compact product cards (including the promo list)
differ in height or their image does not fill the left strip. Screenshots land in
`_gen/visual/`.

The first run needs `bun install` and `bunx playwright install chromium`.
Playwright is a development dependency (ADR 0024); it is not part of the
deployed build. A pass is structural evidence, not an accessibility or pixel
conformance result. Look at the screenshots before reporting a visual change.

### 3.3 Catalogue audit

```bash
bun scripts/catalogue-audit.ts _gen/stylecheck
```

Checks the catalogue against the DOM rather than its own counter: initial
batching and load more, OR/AND matching, every option count, price and format
groups, clearing, URL restore (including unknown values), all four sort orders,
keyboard toggling, the no-JavaScript state, the Catalogue entry in the
narrow-screen Menu (present, labelled, `aria-current="page"`, laid out), the
250 KB gzip HTML weight budget (the measured size is printed on every run) and
360 px overflow. It writes
`catalogue-*.png` to `_gen/visual/` for the visual review (default, rail,
load-more, filtered and empty, at 1440/768/360 in light and dark).

### 3.4 Bundle audit

```bash
bun run audit:bundle
```

Bundle pages are drafts, so the script builds the draft site first. It checks
every rendered bundle page: each card's buy button must still carry a non-empty
`data-commerce-images` list (the gallery and variant picker read it), and Add
Bundle must add exactly the button selected in each card's variant dropdown, not
every variant in the card. The fixture under
`website/content/magimerchants/test-bundle/` is permanent and deliberately
stays a draft; do not replace it with an ad-hoc page when changing bundle code.

## 4. Accessibility

Manual, per [milestone 12](../../roadmap/milestone-12-accessibility.md):

- Keyboard from top to bottom; visible focus; no traps.
- Skip link.
- Menus/accordions/dialogs: Enter/Space/Escape; focus return.
- Carousel: buttons, arrows, labels.
- Forms: labels, errors, live regions.
- One h1; heading order.
- Alt text; decorative images skipped.
- Contrast in both modes and every Faction.
- 200% zoom and 320px reflow.
- Reduced motion.
- No-JS content/navigation.
- Screen reader if available (NVDA/VoiceOver); otherwise state it was not tested.

Automated axe/Lighthouse only if the owner approved the tool (D4). Record the tool/version. A score is not conformance.

## 5. Performance

- Use the M11 method: build median, output size, gzip sizes, Network tab with cache disabled and 4× CPU.
- Compare before/after with the same method.
- Check the budgets in the contract §7.
- Do not claim a speedup without numbers.
- If a budget is missed, record the number and the trade-off; do not move the goalpost.

## 6. SEO

- Unique title/description; one h1; canonical; OG/Twitter.
- JSON-LD validates (Rich Results Test/Schema Validator) and matches visible content.
- No fake reviews/ratings.
- Sitemap/robots correct.
- `index.csv` valid.
- Internal links resolve; no orphan product pages.
- `noindex` on search/dev/404.
- URLs unchanged or 301s tested.

## 7. Snipcart / store

- Button data attributes: id, name, price, URL, image, file GUID, shipping, weight, dimensions.
- Add free/paid/physical/variant/bundle to cart.
- Quantity/remove/empty.
- Cart and checkout open; test mode if available.
- Do not perform a live transaction unless the owner asks and participates.
- Report dashboard-side issues separately; do not change private systems.

## 8. Link checking

A Bun-only script is allowed (no dependency). It should:

1. Walk `public/**/*.html`.
2. Extract `href` and `src` values.
3. Resolve internal links against the output directory.
4. Report missing files, anchors that do not exist, and external links separately.
5. Exit non-zero on internal 404s.

Do not install an npm package. Do not submit a form or hit a live checkout during the crawl.

## 9. What you can claim

You may say:

- "Built with Hugo 0.153.4; exit 0."
- "Checked the page matrix at 360/768/1440 in Chrome."
- "Keyboard path checked; screen reader not available."
- "LCP 2.1s on simulated 4G; CLS 0.02; measured with devtools."
- "Schema validated with the Rich Results Test; link in handoff."

You may not say:

- "Works" when you only compiled it.
- "Accessible" when you only ran a score.
- "Fast" without a number.
- "SEO optimized" without validation.
- "Tested checkout" when you only opened the cart.
- "All pages" when you checked five.

## 10. Reporting template

```markdown
## Verification — MNN
- Command(s):
- Exit status:
- Pages checked:
- Viewports:
- Modes/Factions:
- Keyboard:
- Screen reader/tool:
- Reduced motion/no-JS:
- Performance:
- SEO/schema:
- Snipcart:
- Links:
- Not checked and why:
- Known failures:
```

## 11. Before you say "done"

- [ ] The relevant build passes and you read the output.
- [ ] The affected pages render with real data.
- [ ] Responsive, dark/light, keyboard, reduced motion.
- [ ] No console errors or failed assets.
- [ ] The milestone's specific gates pass.
- [ ] Prose/placeholders/ADR logs updated.
- [ ] ROADMAP status updated.
- [ ] Handoff written, including what was not checked.
