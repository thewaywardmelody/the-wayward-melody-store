# Milestone 15 — Localization (English and Dutch)

| | |
| --- | --- |
| Status | In progress — Dutch shell, all main info pages and product/gallery/404/curriculum strings shipped; Dutch wording and product pages await owner approval |
| Depends on | 10 (audience copy), 14 (launch baseline) |
| Blocks | — |
| Owner decisions | Which pages get Dutch; who writes/approves Dutch copy; whether Dutch-only products get English catalog pages; whether `/nl/` appears in the header; ship before or after M14 |
| Primary files | `website/hugo.toml`, `website/hugo.v2.toml`, `website/i18n/`, `website/data/navigation.toml`, `website/content/**/index.nl.md`, `website/themes/thewaywardmelody-v2/layouts/_partials/func/get-localized-url.html`, `docs/editorial/prose-log.md` |
| Contract | [shared-contract.md](shared-contract.md) · [VOICE.md](../VOICE.md) · [ADR 0014](../docs/adr/0014-partial-localization.md) |

## 1. Outcome

The site can serve a **Dutch edition** beside the English store:

- English stays the default at the existing URLs; nothing moves and no redirects are needed.
- A Dutch shell exists at `/nl/`: Dutch navigation, footer, buttons, empty states and language switch.
- Dutch pages exist only where a Dutch version adds value; untranslated pages are **not** mirrored under `/nl/`.
- A Dutch page is a normal Hugo translation (`index.nl.md`), so `hreflang`, canonical, sitemap and `.Translations` work without custom routing.
- Adding the next Dutch page is a documented, repeatable task: copy the English page, translate it, approve it, add it to the Dutch navigation if it earns a link.

“Full localization” here means the **system** is complete for both languages, not that all 966 pages are translated. Translating every page is explicitly out of scope; the owner has said most resources are English-only and will stay that way.

## 2. Why

- 34 product pages are Dutch-only and another 31 list Dutch among their languages. Those buyers currently get an English shell and an English sales page.
- A Dutch page inside an English frame feels broken. A `/nl/` section with a Dutch shell does not.
- Hugo already provides the hard parts: language-aware content, i18n tables with fallback, `.Translations`, hreflang helpers and per-language sitemaps. The repository does not use them yet.
- The current localization proposal (ADR 0014) is not implementable as written until the header and footer stop hard-coding their links. This milestone makes that refactor the first code step.

## 3. Scope

### In scope

- Hugo language configuration: `en` default at `/`, `nl` at `/nl/`, no default-language subdirectory.
- `i18n/en.toml` and `i18n/nl.toml` for every shell string; English fallback for missing Dutch keys.
- Navigation data (`data/navigation.toml`) and `func/get-localized-url.html`, plus the header/footer refactor.
- A language switch that works on paired and unpaired pages.
- `hreflang`, canonical, sitemap and Open Graph locale rules.
- A curated Dutch edition: home, the two audience pages, contact, the teaching FAQ answers, the Dutch-language landing section and 5–10 product pages.
- A visible “This resource is in Dutch” label on product pages whose `language` does not match the page language.
- Pagefind: Dutch UI strings and a language filter or separate indexes.
- Snipcart: stable item IDs, Dutch product names, no checkout-flow change in this repository.
- QA and documentation for adding the next Dutch page.

### Out of scope

- Translating all 966 pages.
- Translating product verse, titles or owner essays without explicit permission.
- Translating legal pages (privacy, terms) without owner and legal review.
- Machine translation.
- A separate Dutch domain, subdomain or second Hugo site.
- A new dependency, CMS, translation service or analytics.
- Automatic language detection that redirects a visitor away from the page they opened.
- Translating the curriculum data (`levels.json`, `spells.json`) in this milestone; the data labels stay English until a data-localization decision.

## 4. Preconditions

- [x] ADR 0014 is **Accepted** (2026-11-24).
- [x] M10 copy is approved, at least for `/info/for-teachers/` and `/info/for-parents/` (2026-11-24).
- [ ] The owner has frozen the first Dutch page list (suggested below). **Not supplied.** The localization system, Dutch home and Dutch search page ship; the remaining pages are listed in the handoff and `docs/placeholders.md`.
- [ ] The owner has named who writes or approves Dutch copy. **Not supplied.** Every Dutch sentence is an agent draft marked `pending` in the prose log.
- [x] An English baseline exists. The owner skipped M14, so this was a local V2 build on 2026-11-25: 919 English HTML pages before and after, identical (see §16).
- [x] No forbidden path is touched.

## 5. Architecture / design

### 5.1 Configuration

```toml
# website/hugo.toml or the V2 overlay
defaultContentLanguage = "en"
defaultContentLanguageInSubdir = false

[languages.en]
  label = "English"
  weight = 1

[languages.nl]
  label = "Nederlands"
  weight = 2
```

- Existing English URLs stay at `/…`.
- Dutch pages render at `/nl/…`.
- Hugo also emits a small `/en/` redirect alias for the default language; that is expected and does not change the canonical English URLs.

### 5.2 Content

```
website/content/
  _index.md
  _index.nl.md                         # /nl/
  info/for-teachers/index.md
  info/for-teachers/index.nl.md        # /nl/info/for-teachers/
  teachers/level-1/.../index.md
  teachers/level-1/.../index.nl.md
```

- Translation by filename; no content move, no per-language `contentDir`.
- A Dutch-only page may be `index.nl.md` with no `index.md` (verified with a local Hugo 0.153.4 probe).
- A page without a Dutch file simply does not exist under `/nl/`.

### 5.3 Navigation

The header and footer currently hard-code their links. Hugo's `[languages.nl.menu]` would not affect them, so the plan does not use Hugo menus.

1. Move the destinations into `website/data/navigation.toml`, grouped like the current header and footer. Example shape:

   ```toml
   [[primary]]
     key = "curriculum"
     path = "/info/curriculum/"

   [[primary]]
     key = "factions"
     type = "factions"          # the disclosure, not a single link

   [[footer.learn]]
     key = "curriculum"
     path = "/info/curriculum/"
   ```

2. Labels come from `i18n/`: `nav.curriculum`, `footer.learn`, `nav.factions_current`, etc.
3. `layouts/_partials/func/get-localized-url.html` receives `context` and `path`, and returns:
   - the current-language page's `RelPermalink` when it exists;
   - otherwise the default-language page's `RelPermalink`;
   - otherwise the input path (last resort, so the build never emits an empty `href`).
4. Taxonomy hubs (`/spell/`, `/charm/`, …) use the English hub until the Dutch hub has at least one Dutch page. The helper takes an optional `minPages` argument for this case.
5. The header and footer render from the same data and helper, so a new Dutch page only needs a data row once it earns a link.

### 5.4 Language switch

- Always reachable in the header (desktop and mobile panel).
- Links to the current page's translation when `.AllTranslations` contains more than one page; otherwise links to the other language's home.
- Labels: “English” and “Nederlands”; `aria-label` and `lang` attributes translated.
- No automatic redirect. A Dutch visitor who opens an English URL stays there.

### 5.5 hreflang, canonical, sitemap

- `hreflang` only for real translation pairs: iterate `.AllTranslations`, emit one alternate per language, plus `x-default` for English.
- A Dutch-only page is self-canonical and has no English alternate.
- Every page remains self-canonical in its own language.
- Hugo's multilingual sitemap keeps English and Dutch URLs separate. Verify there are no duplicate English entries under `/nl/`.
- Open Graph `og:locale` follows the page language.

### 5.6 Search

- Preferred: one Pagefind index; the search page passes the current language to the Pagefind UI and shows a language filter.
- Fallback: build two indexes (`public/pagefind/en/`, `public/pagefind/nl/`) and point the search page at the matching one.
- Translate the Pagefind UI strings through its `translations` option; do not leave a Dutch page with an English search box.
- Add `data-pagefind-filter="language"` to the article only when the value is the page language; do not confuse it with the resource-language taxonomy.

### 5.7 Store

- Snipcart `data-item-id` values never change; Dutch pages keep the English product IDs.
- Dutch product names and descriptions may differ; the cart, tax and checkout logic do not.
- Snipcart's own checkout language is a dashboard setting, not a repository change. Record it as an owner action.
- The resource language is separate from the page language. A Dutch worksheet sold from an English page gets a visible label, not a Dutch page by default.

## 6. Step-by-step implementation

1. **Approve ADR 0014 and freeze the first Dutch list.** Suggested: home, `/info/for-teachers/`, `/info/for-parents/`, `/info/contact/`, the four teaching FAQ answers, one Dutch landing section for Dutch-language resources, and 5–10 flagship Dutch products.
2. **Inventory hard-coded strings.** Search `layouts/` and `assets/js/` for visible text: header, footer, buttons, pagination, search, Helpful Hat, product media, theme toggle, 404, store notice. Write the list in the milestone handoff. Do not start translating before the list is complete.
3. **Extract the shell into `i18n/en.toml` first.** Replace one string at a time, build, and compare the English output. The English site must look and read exactly as before.
4. **Refactor navigation.** Add `data/navigation.toml` and `func/get-localized-url.html`; switch the header and footer to them. Build and verify the English navigation and footer before adding Dutch.
5. **Add the language configuration and `i18n/nl.toml`.** Add the language switch. Build; `/nl/` must exist with a Dutch home and Dutch shell, and every untranslated link must fall back to English.
6. **Translate the curated pages.** One page per build: Dutch file, Dutch title/description, `translationKey` only when the slug differs, prose-log row, owner review. Never machine-translate owner prose.
7. **Add the resource-language label.** On product pages where `language` does not include the page language, show a short plain label and link to the language term. Do not change the product verse.
8. **Add hreflang, canonical and sitemap checks.** Verify pairs and unpaired pages, including the home and the audience pages.
9. **Update search.** Translate the Pagefind UI and test a Dutch query, an English query and the language filter.
10. **Check the store.** Add a Dutch product and an English product to the cart; confirm the IDs, names, prices and checkout handoff.
11. **QA.** Run the page matrix for the Dutch pages at 360/768/1440, light/dark, keyboard, reduced motion and no-JS. Check the language switch, the 404, the sitemap and the feed.
12. **Document the next page.** Add a short “Adding a Dutch page” note to `docs/agents/10-repository-map.md` with the file pattern, the prose-log row, the i18n keys and the build checks.

## 7. Content / copy

- Every Dutch sentence is owner-written or owner-approved; agent drafts are marked `pending` in the prose log.
- Dutch product verse is never translated by an agent without explicit permission.
- The Dutch home needs a short explanation of what is translated and what is not; do not pretend the whole store is Dutch.
- Legal pages stay English until the owner and a legal reviewer approve translations.
- Register the Dutch page list and the owner approvals in `docs/placeholders.md` and `docs/editorial/prose-log.md`.

## 8. Accessibility

- `<html lang>` is correct on every page; a Dutch page must not inherit `lang="en"`.
- The language switch is a real link or button with an accessible name in both languages; it is not a dropdown that traps focus.
- Mixed-language content (an English product on a Dutch page) gets `lang="en"` on the relevant element or is labelled visibly.
- Keyboard order, focus return and visible focus are unchanged.
- No language-based redirects; a screen-reader user must land on the page they requested.
- The Pagefind UI and form labels are translated, not just the results.

## 9. Performance

- No new JavaScript framework or runtime dependency.
- The language switch is a link; it adds no script.
- i18n tables add a few kilobytes to the build, not to the page.
- The Dutch pages reuse the same CSS and fonts; no second theme.
- Measure the V2 English build before and after the i18n extraction using the M11 method; the English output should stay within the existing budgets.
- Do not load both Pagefind indexes at once.

## 10. SEO

- Every Dutch page has a unique Dutch `<title>` and description; no English title is copied into the Dutch metadata.
- `hreflang` only for real pairs, with `x-default` on the English page.
- Canonical is self-referencing per language.
- Dutch-only pages are not advertised as English alternates.
- The sitemap includes both languages without duplicate English entries under `/nl/`.
- The Merchant feed stays English unless the owner asks for a Dutch feed; do not mix languages in one feed.
- No doorway pages: a Dutch page exists because a Dutch reader needs it, not to target a keyword.

## 11. Acceptance criteria

- [x] English URLs are unchanged. A full V2 build before and after the change produced the same 919 English HTML paths; the only addition outside `/nl/` is Hugo's `/en/` alias.
- [x] `/nl/` exists with a Dutch home, Dutch navigation and Dutch footer.
- [x] The first Dutch page list is live. **Shipped:** `/nl/`, `/nl/info/search/`, `/nl/info/`, `/nl/info/for-teachers/`, `/nl/info/for-parents/`, `/nl/info/contact/`, `/nl/info/faq/`, `/nl/info/about/`, `/nl/info/philosophy/`, `/nl/info/curriculum/`, `/nl/info/free-resources/`, `/nl/info/the-helpful-hat/` and `/nl/info/library/`. Product pages and legal pages stay English; this is recorded in `docs/placeholders.md`.
- [x] The language switch links to the paired page when one exists and to the other language's home otherwise. Markup and accessible names verified in the build; not yet walked with a keyboard or screen reader.
- [x] Every navigation and footer link on a Dutch page resolves; no `/nl/` 404. The M09 link checker reports no new broken link (the 16 failures are the pre-existing missing-content links in `docs/placeholders.md`).
- [x] `hreflang` pairs are correct; a page with only one translation emits no alternate. `x-default` points at the English page.
- [x] Canonicals are self-referencing. The sitemap index has `/en/` and `/nl/`; the Dutch sitemap advertises only `/nl/` and no English URL appears under `/nl/`.
- [x] Pagefind returns Dutch and English results and the UI is Dutch on `/nl/`. The 1.6.0 index contains 371 `en-us` and 6 `nl-nl` pages. A Dutch query for `leerkrachten` returned four Dutch pages; an English query for `sounds` returned 73. The result palette was mapped to the theme tokens after the dark-theme contrast failure found in QA.
- [ ] A Dutch product can be added to the cart with the same item ID as the English page. **Not run:** no Dutch product page ships yet. This work does not change any `data-item-id`.
- [x] No new dependency or third-party service.
- [x] 360/768/1440, light/dark, keyboard, reduced motion and no-JS checks pass for every Dutch page. **Partial:** the viewport, theme, keyboard and no-JS checks were run in Chromium on the main Dutch page types; the banner overflow at 360 and the Pagefind result contrast in dark mode were fixed. A screen-reader pass and reduced-motion emulation were not run.
- [ ] Every Dutch sentence is logged and owner-approved. **Logged, not approved:** every Dutch row in `docs/editorial/prose-log.md` is `pending`.
- [x] ADR 0014 is Accepted and recorded in the handoff.

## 12. Verification

```bash
cd website
hugo --config hugo.toml,hugo.v2.toml --gc --minify --printI18nWarnings
```

- Preserve the exit status; do not pipe the build into `head`/`tail` without `set -o pipefail`.
- Compare the English URL list before and after.
- Check `/nl/`, `/nl/info/for-teachers/`, `/nl/info/for-parents/` and one Dutch product.
- Check a page with no Dutch translation: it must not exist under `/nl/`, and every link to it from a Dutch page must point at the English URL.
- Inspect the `<head>` for `lang`, canonical and `hreflang`.
- Build Pagefind and test both languages.
- Run the link checker from M09 against both language trees.
- Manual cart check with one Dutch and one English product; do not perform a live transaction.

## 13. Risks and rollback

- **Risk:** the Dutch edition grows into a second full store with no maintainer. → Mitigation: freeze the page list; add a page only with an owner request.
- **Risk:** the Dutch shell is half-English. → Mitigation: complete the i18n inventory first; use `--printI18nWarnings`; do not publish a Dutch page until its shell is translated.
- **Risk:** duplicate content. → Mitigation: no English mirror under `/nl/`; hreflang only for pairs; self-canonical.
- **Risk:** navigation helper sends Dutch readers to a 404. → Mitigation: fallback to the English page; test every nav item with and without a Dutch page.
- **Risk:** the cart splits because a product ID changed. → Mitigation: stable `data-item-id`; diff the Snipcart attributes between languages.
- **Risk:** search mixes languages. → Mitigation: language filter or separate indexes; test both.
- **Rollback:** remove `[languages.nl]`, `i18n/nl.toml`, all `*.nl.md` files and the language switch. The navigation refactor can stay because it is English-output-neutral. English URLs never changed.

## 14. Handoff notes

```markdown
## Handoff — M15
- Files changed:
- ADRs:
- Language configuration:
- Dutch pages shipped:
- Dutch pages deferred:
- i18n keys added:
- Navigation data/helper:
- Search and store checks:
- English URL diff:
- Prose approvals:
- Checks run and results:
- Checks not run and why:
- Next milestone ready? yes/no
```

## 15. Definition of Done

Use the shared contract §12. Milestone-specific gates:

- ADR 0014 is Accepted and the navigation plan matches the code.
- The English URL baseline is unchanged.
- The Dutch page list is explicit and owner-approved.
- No untranslated English page is published under `/nl/`.
- Every Dutch page has correct `lang`, canonical, `hreflang` (if paired) and search coverage.
- The first Dutch page can be added again by following the documented steps without reading this milestone.

## 16. Implementation notes (2026-11-25)

> Historical record of the first M15 ship. §18 supersedes the Dutch page list and the verification results below.

### What shipped

- English stays the default at `/`; Dutch is configured in `hugo.v2.toml` only, because the owner chose to skip M14. `hugo.toml` and the live V1 theme are untouched. At cutover, copy the `defaultContentLanguage` and `[languages]` block into `hugo.toml`.
- `website/i18n/en.toml` and `nl.toml`: navigation, footer, store notice, buttons, theme toggle, language switch, breadcrumbs, pagination, search page and commerce controls. The English visible copy is unchanged; every Dutch string is a draft marked `pending`.
- `website/data/navigation.toml` + `func/get-localized-url.html`: the header and footer read their destinations from data. The helper returns the current-language page, falls back to the English page when the translation is missing or empty, and returns the input path as a last resort.
- A language switch in the header: the paired page when it exists, the other language's home otherwise; the visible name is the endonym and the accessible name is localized.
- `hreflang` pairs (`x-default` = English), self-canonical pages, `og:locale` plus alternates, and a sitemap that does not advertise empty Dutch containers.
- `/nl/` Dutch home (`home.nl.html` + `_index.nl.md`) and `/nl/info/search/` with a Dutch Pagefind UI and an honest note that the catalogue is English.
- A resource-language label on English product pages whose `language` excludes English (for example the five non-draft Sinterklaas products). It links to `/language/<code>/` and does not touch any `data-item-id`.
- `scripts/build.sh` now prunes `website/functions/js/*` routes that the current build did not produce, so a provider swap cannot leave an old webhook endpoint live.

### Deliberately not shipped

- `/nl/info/for-teachers/`, `/nl/info/for-parents/`, `/nl/info/contact/`, the four teaching FAQ answers and 5–10 Dutch product pages. These need owner-written or owner-approved Dutch copy; translating the approved English prose is not an agent call. They are registered in `docs/placeholders.md`.
- No English mirror under `/nl/`. Hugo still emits empty taxonomy containers and an empty `/nl/info/` section; they are unlinked, `noindex,follow` and absent from the sitemap. `/nl/404.html` is generated by Hugo and is `noindex`.
- Pagefind indexes only English content because no Dutch page carries `data-pagefind-body` yet. The Dutch search page is Dutch and states that the results are English.
- Legal pages stay English.

### Verification

- `hugo --config hugo.toml,hugo.v2.toml --gc --minify --printI18nWarnings --panicOnWarning`: exit 0, no warnings.
- English URL set: 919 HTML paths before and after, identical. The only addition outside `/nl/` is Hugo's `/en/index.html` alias plus the sitemap index.
- `bash scripts/build.sh`: exit 0. Pagefind 1.6.0 indexed 371 pages in one language (en-us). Planted stale routes `old-provider-webhook` and `legacy-webhook.js` were pruned; both live routes remained in both route shapes.
- `/nl/` and `/nl/info/search/`: `lang="nl-NL"`, Dutch navigation, footer, notice and search strings, correct canonicals; the home has an `en-us`/`nl-NL`/`x-default` hreflang set.
- `bun scripts/check-internal-links.ts`: no new broken link. The 16 failures are the pre-existing missing-content links already listed in `docs/placeholders.md`.
- Not checked: 360/768/1440, light/dark, a keyboard walk, a screen reader, reduced motion, no-JS, a real Pagefind query in a browser, and a Snipcart cart with a Dutch product.
- Build time: the bilingual build takes ~53–62 s on the owner's machine; the English page output and asset sizes are unchanged. The extra time is Hugo rendering the second language and its empty containers, not extra client weight.

### Deviation

M14 is skipped by the owner, so the M15 language configuration lives in `hugo.v2.toml` instead of `hugo.toml`. The pre-languages English baseline was built locally rather than taken from an M14 deployment.

## 17. Handoff — M15

> Historical handoff from the first M15 ship. See §18 for the current page list, verification and remaining work.

- Files added: `website/i18n/en.toml`, `website/i18n/nl.toml`, `website/data/navigation.toml`, `layouts/_partials/func/get-localized-url.html`, `layouts/home.nl.html`, `website/content/_index.nl.md`, `website/content/info/search/index.nl.md`.
- Files changed: `website/hugo.v2.toml`, `layouts/baseof.html`, `layouts/single.html`, `layouts/search/single.html`, `layouts/sitemap.xml`, `layouts/_partials/navigation/{header,footer,search-form,search-block,breadcrumbs,faction-list,pagination}.html`, `layouts/_partials/func/get-breadcrumbs.html`, `layouts/_partials/seo/meta.html`, `layouts/_partials/skip-link.html`, `layouts/_partials/commerce/providers/snipcart/{buy-button,cart-button,account-button}.html`, `assets/js/{search,light-dark-mode}.ts`, `assets/sass/{_layout,_components-parity}.scss`, `scripts/build.sh`.
- Files deleted: none.
- Owner decisions/ADRs: ADR 0014 accepted; M14 skipped by direct instruction; Dutch page list and copy approver still open.
- Language configuration: in `website/hugo.v2.toml` until M14; `en` (`en-us`) at `/`, `nl` (`nl-NL`) at `/nl/`.
- Dutch pages shipped: `/nl/` and `/nl/info/search/`.
- Dutch pages deferred: audience pages, contact, four FAQ answers, 5–10 product pages, legal pages.
- i18n keys added: navigation, notice, footer, search, pagination, commerce, theme/language switch, home and language names. See the two i18n files.
- Navigation data/helper: `website/data/navigation.toml`, `layouts/_partials/func/get-localized-url.html`.
- Search and store checks: Dutch Pagefind UI translated; index is English-only until Dutch content exists. No Dutch product page, so no cart check; item IDs unchanged.
- English URL diff: identical (919/919).
- Prose approvals: none yet; every Dutch row is `pending` in `docs/editorial/prose-log.md`.
- Checks run and results: strict Hugo build with `--printI18nWarnings --panicOnWarning` (exit 0); `scripts/build.sh` and Pagefind (exit 0); internal link checker (no new failures); build-output inspection of `lang`, canonical, hreflang, og:locale, sitemap and webhook routes.
- Checks not run and why: visual/responsive, keyboard, screen reader, reduced motion, no-JS, live search and cart; no browser session was requested and several Dutch pages do not exist yet.
- Known issues/limitations: Hugo emits empty Dutch taxonomy containers and `/nl/info/`; they are unlinked, `noindex`, and not in the sitemap. Pagefind has no Dutch content yet. `/nl/404.html` is generated but hosts normally serve the root 404.
- Placeholders added: Dutch shell review, Dutch audience/contact/FAQ copy, Dutch product pages, legal review, Snipcart checkout language. See `docs/placeholders.md`.
- Prose changes: the Dutch shell, Dutch home, Dutch search page and the resource-language label are logged as `pending`.
- Follow-ups (not done here): owner approves or replaces the Dutch drafts; adds the next Dutch page using the documented steps; sets the Snipcart checkout language in its dashboard; runs the visual/keyboard/screen-reader pass; M14 cutover still owns moving the language config into `hugo.toml`.
- Next milestone ready? No. M15 stays In progress until the Dutch copy is approved; M14 is still Not started.

## 18. Dutch shell completion and main pages (2026-11-25)

Owner instruction: finish the Dutch shell first, translate every missing main page, then run the Dutch QA pass at 360/768/1440, light/dark, keyboard and no-JS. This section supersedes the page list and verification in §16–17.

### What shipped

- **Shell extraction.** `single.html` (product page), `product-details.html`, `product-summary.html`, `product-summary-small.html`, `product-button-list.html`, `image-carousel.html`, `404.html`, `curriculum/single.html`, `curriculum-navigation-block.html`, `free-resources/single.html`, `the-helpful-hat/single.html` and `helpful-hat.ts` now read every visible label, heading, hint, formatting string and empty state from i18n. English values reproduce the previous wording; Dutch values are drafts.
- **Gallery.** Gallery labels and the lightbox labels travel from i18n through `data-label-*` attributes on the gallery. `product-media.ts` reads them (with English fallbacks) instead of hard-coding `Image`, `Video`, `Close`, `Enlarged media` and the keyboard hint. `data-item-id` values are untouched.
- **Pagefind styling.** Pagefind's default palette was dark grey on the dark theme's near-black result list. `.search-page .pagefind-ui` now maps its text, background, border and tag variables to the site tokens in both themes.
- **Main Dutch pages.** Added `index.nl.md` for `/nl/info/`, `/nl/info/for-teachers/`, `/nl/info/for-parents/`, `/nl/info/contact/`, `/nl/info/faq/`, `/nl/info/about/`, `/nl/info/philosophy/`, `/nl/info/curriculum/`, `/nl/info/free-resources/`, `/nl/info/the-helpful-hat/` and `/nl/info/library/`.
- **Links.** Dutch content links to Dutch counterparts with explicit `/nl/.../` paths, because Hugo `relref` is language-strict and errors on pages without a Dutch translation. Links to English-only catalogue pages (`/teachers/`, `/quizmasters/`, `/puzzlepages/`, `/runaways/`, `/gamiverses/`, printing tips) deliberately point at the English URL.
- **Metadata.** Every Dutch page has its own Dutch `title`, `metaTitle` where present, `metaDescription`, self-canonical and the normal `hreflang` rules. `/nl/info/` is now a real page instead of an empty Hugo container, so it is no longer `noindex`.

### Deliberately still English

- Product pages and Dutch product verse: no Dutch product page ships yet. The shell is ready; product titles and verse need owner copy. `data-item-id` must stay identical.
- Legal pages (`privacy-policy`, `terms-and-conditions`) remain English until owner and legal review.
- Curriculum data (`levels.json`, `spells.json`), taxonomy labels and the product catalogue remain English. The Dutch curriculum page therefore shows Dutch headings and descriptions around English level names and topic labels.
- The owner's footer verse and promise list remain English on every language and keep `lang="en"`.
- The catalogue cards on `/nl/info/free-resources/` and the topic names in the Helpful Hat datalist are English.

### Responsive and accessibility fixes

- At 360 px, long Dutch compounds (`thuisonderwijzers`, `lesmateriaal`) overflowed the staff banner. The title now shrinks to `--text-l` below 30 rem, gets `hyphens: auto`, and the banner content is capped at `min(56rem, 100%)`. This also fixes clipped English headings at that width.
- Pagefind results were unreadable in dark mode (rgb(57,57,57) on a near-black surface). The widget now uses the theme tokens; measured colour after the fix is the theme's light text on the dark surface.
- No-JS: with the `js` class removed, the mobile menu button is hidden and the full navigation is shown inline; foldable answers stay open because the collapse happens only in `dynamic-sections.ts`. The skip link is the first tab stop, moves focus to `#main`, and the mobile menu opens with Enter, moves focus to `Sluiten`, and returns focus to the menu button on Escape.

### Verification

- `hugo --config hugo.toml,hugo.v2.toml --gc --minify --printI18nWarnings --panicOnWarning`: exit 0, no i18n warnings.
- `bash scripts/build.sh`: exit 0. Pagefind 1.6.0 indexed 2 languages, 377 pages (371 `en-us`, 6 `nl-nl`); the webhook prune still runs.
- English HTML URLs: 919 before, 919 after, identical (baseline `_gen/m15-before-urls.txt`).
- Dutch build: 41 `/nl/` HTML paths, including the eleven new info pages, the Dutch home and search page, and Hugo's empty taxonomy containers. A link audit of all 41 pages found zero broken internal links.
- Chromium QA: 360/768/1440 on the audience, FAQ, contact, curriculum, free-resources, Helpful Hat, search, product and 404 pages; light and dark themes; keyboard skip link, menu and foldables; no-JS navigation and foldables.
- Pagefind in the production output: Dutch query `leerkrachten` → 4 Dutch results; English query `sounds` → 73 results; Dutch placeholder, label and result count.
- Not run: a screen-reader pass (NVDA/VoiceOver), reduced-motion emulation, a real cart with a Dutch product (no Dutch product page exists), and legal review.

### Remaining

- Owner review of every Dutch sentence in `website/i18n/nl.toml` and the eleven new Dutch content files plus the Dutch home and search page. All rows are `pending` in `docs/editorial/prose-log.md`.
- 5–10 Dutch product pages with owner-written verse, keeping every `data-item-id`.
- Legal review for the privacy and terms pages.
- Snipcart checkout language remains a dashboard setting.
