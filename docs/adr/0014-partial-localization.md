# ADR 0014 — Partial (per-page) localization with Hugo multilingual mode

- **Status:** Accepted
- **Date:** 2026-11-24
- **Decision owner:** Tiamo Pastoor
- **Milestone:** M10 (accepted); implementation in M15
- **Related:** [shared contract §3](../../roadmap/shared-contract.md#3-architecture), [M10 §3](../../roadmap/milestone-10-marketing-copy.md), [VOICE.md §7](../../VOICE.md), [M09 meta partials](../agents/10-repository-map.md)

## Context

The store is English-only today, but its catalogue is not: 34 product pages are Dutch-only and another 31 list Dutch alongside one or more other languages (frontmatter, 2026-11-24). Those Dutch resources are currently described in English, and the only Dutch entry point is the `/language/nl/` taxonomy term. Some pages only make sense for a Dutch audience: a Dutch-language product, a landing page for Dutch teachers, a Dutch explanation of a resource that a Dutch buyer will use in Dutch. Translating all 966 pages into every language is neither affordable nor useful, because most resources are English-only and will stay that way.

The owner's constraint is narrower than "make the site multilingual": **localize only the pages where a Dutch version adds real value, and keep the rest of the store exactly as it is.**

Two different things are being conflated in that request, and the decision has to separate them:

1. **The language of the page.** Navigation, headings, descriptions, buttons and metadata. This is what Hugo's i18n and multilingual mode handle.
2. **The language of the resource.** A printable Dutch worksheet, a Dutch quiz pack. This is already recorded in the product's `language` frontmatter and shown as a taxonomy.

A Dutch-language product does not automatically need a Dutch page. An English product page can say "This resource is in Dutch" and sell to a Dutch buyer. A Dutch *page* is needed when the sales copy itself must speak Dutch — for example, a page aimed at Dutch teachers who will not read an English landing page.

The technical constraints are the existing ones: static Hugo 0.153.4, no backend, no database, no new dependency, Pagefind for search, Snipcart for commerce, Cloudflare for hosting, and no change to the existing English URLs without redirects.

## Decision

Use Hugo's built-in multilingual mode in the **translated-islands** shape:

- `defaultContentLanguage = "en"` and `defaultContentLanguageInSubdir = false`. Every existing English URL stays exactly as it is: `/teachers/…`, `/info/curriculum/`, product URLs, taxonomies, the Merchant feed and the sitemap. No redirects.
- Add `[languages.nl]` with `label = "Nederlands"` and `weight = 2`. Hugo publishes Dutch pages under `/nl/` without moving or duplicating the English tree.
- A Dutch page is a new file beside the English one, using Hugo's translation-by-filename: `index.nl.md` in an existing leaf bundle, or `_index.nl.md` for a section. Pages without a Dutch file simply do not exist under `/nl/`; they are **not** mirrored from English.
- Move the V2 shell strings (navigation, footer, buttons, form states, empty states) into `i18n/en.toml` and `i18n/nl.toml`. Hugo falls back to the default language for any key that is not translated, so a half-finished Dutch shell degrades to English rather than breaking.
- The V2 header and footer hard-code their links, so Hugo's per-language menus do not apply. Move the destinations into `website/data/navigation.toml`, take the labels from `i18n/`, and resolve every path through a new `func/get-localized-url.html` helper. The helper returns the current-language page when it exists and falls back to the default-language page otherwise. The Dutch shell is honest about what is translated without sending readers to a 404.
- Add a language switch to the V2 header. On a page with a translation it links to that translation; on a page without one it links to the other language's home. The switch is always reachable.
- Emit `hreflang` only for real translation pairs, from `.AllTranslations` (and only when it contains more than one page). A Dutch-only page is self-canonical and has no English alternate.
- Keep the product `language` taxonomy for the language of the resource. Add a visible plain label to product pages whose `language` does not match the page language ("This resource is in Dutch"). Do not use the site language to label a resource.
- Do not automatically translate owner prose. A Dutch page is written or approved by the owner, or translated by an agent only with explicit permission for that specific page (contract §2.4).

### Configuration sketch

```toml
defaultContentLanguage = "en"
defaultContentLanguageInSubdir = false

[languages.en]
  label = "English"
  weight = 1

[languages.nl]
  label = "Nederlands"
  weight = 2

# Navigation is a data file, not a Hugo menu: the header and footer read
# website/data/navigation.toml and resolve each path with
# layouts/_partials/func/get-localized-url.html.
```

A Dutch version of an existing page:

```
website/content/teachers/level-1/maths/my-first-numbers/
  index.md
  index.nl.md      # renders at /nl/teachers/level-1/maths/my-first-numbers/
```

A new Dutch-only landing page, with no English counterpart (verified: the bundle does not need an `index.md`):

```
website/content/info/voor-leerkrachten/index.nl.md
```

A local probe with Hugo 0.153.4 on 2026-11-24 confirmed the behaviour: `_index.nl.md` and `index.nl.md` render at `/nl/…`, English URLs keep their paths, a Dutch-only bundle renders without an English source, and an untranslated i18n key falls back to the English string.

## Consequences

### Positive

- Only the pages that deserve a Dutch version are translated; the rest of the store is untouched.
- English URLs, Snipcart item IDs, Pagefind indexing and the Merchant feed do not change.
- No new dependency, no backend, no database, no hosting change.
- Hugo supplies the plumbing: `.Translations`, localized dates/numbers, per-language sitemaps and i18n string fallback. Navigation is the one custom piece (data + helper), because the theme hard-codes its links.
- A Dutch visitor gets a Dutch shell and Dutch pages, not a lone Dutch page inside an English frame.
- The model is incremental: one page can ship before the next is written.

### Negative / costs

- The Dutch section is partial by design. Some links leave `/nl/`. That must be visible (language marker, switch) so it does not feel broken.
- Extracting every hard-coded V2 template string into `i18n/` is mechanical but touches most templates. Until it is done, the Dutch shell is partly English.
- Every Dutch page is a second copy to maintain. When the English page changes, the Dutch page must be updated or marked stale.
- Taxonomies under `/nl/` only contain Dutch pages. The Dutch navigation should point at the English taxonomy hubs until the Dutch catalogue is large enough to need its own.
- The navigation refactor must land before the first Dutch page: the header and footer hard-code their links, so there is no menu configuration to translate. It is a one-time template change; the English output should be unchanged.
- Pagefind's UI is English by default and needs a Dutch translation table; both languages will be in one index unless separate indexes are built.
- Search Console needs the new `/nl/` URLs and hreflang pairs checked; a partial translation set produces fewer pairs than a full mirror.

### Risks

- "Semi-localized" can drift into "mostly English with a Dutch corner". Mitigation: publish a short list of Dutch pages and keep the Dutch home useful, with clear links to the English catalogue.
- Two products with one Dutch and one English title can look like duplicates to search engines. Mitigation: hreflang only on real pairs, self-canonical otherwise, and unique titles per language.
- Translating the owner's prose without permission damages the voice. Mitigation: owner-written or owner-approved Dutch copy only; agent translations are drafts marked for review.
- Snipcart names and descriptions in Dutch pages must keep the same item IDs; changing an ID splits the cart history. This is a store rule, not a localization rule.

## Alternatives considered

| Alternative | Why not |
| --- | --- |
| Translate all 966 pages into Dutch | The owner explicitly does not want this. It doubles the maintenance of a one-person store and most pages have no Dutch audience. |
| Full Dutch mirror with English fallback via module mounts | Hugo can mount `content/en` into `nl` to fill gaps, but every English page would then be duplicated under `/nl/` with an English body. That creates duplicate URLs, wrong `lang` signals and a Dutch site that is mostly English. Rejected for now. |
| Dutch pages at `/nl/…` without Hugo's language mode | Loses i18n tables, `.Translations`, hreflang helpers and per-language sitemaps. It is the same work with fewer tools. |
| A separate Dutch Hugo site | Two builds, two theme copies, duplicated navigation and two deploy targets. Too much for a handful of pages. |
| Machine-translate the owner's prose | Violates the contract and the voice. Rejected. |

## Rollback

- Remove `[languages.nl]` from the config and delete `i18n/nl.toml`, the `*.nl.md` files and any Dutch-only content.
- English URLs and templates are unchanged by the language configuration, so no redirects are needed in either direction.
- The i18n extraction can stay: `i18n/en.toml` with the English strings is behaviour-neutral.

## Implementation notes

1. Approve this ADR and choose the first Dutch pages (suggested: one Dutch landing page for Dutch teachers, two or three Dutch-language products, the contact page, and the Dutch parts of the FAQ).
2. Extract the shell strings into `i18n/en.toml` and add `i18n/nl.toml`; verify the English output is unchanged apart from whitespace.
3. Refactor the header and footer to read `data/navigation.toml` and resolve destinations with `func/get-localized-url.html`, then add the language configuration and the language switch. Verify the English navigation and footer before adding Dutch.
4. Add Dutch pages one at a time; check the URL, hreflang, canonical, sitemap and Pagefind.
5. Add the resource-language label to product pages that need it.
6. Test at 360/768/1440, in light and dark mode, with keyboard only, and without JavaScript. Record the result in the milestone handoff.
7. Do not change the English URLs or the production theme during this work; M14 owns the cutover.

## Owner approval

- Approved by: Tiamo Pastoor
- Date: 2026-11-24
- Notes: Approved the corrected plan after the navigation fix. The theme's hard-coded header/footer links move to `data/navigation.toml` and resolve through `func/get-localized-url.html`, with English fallback; no Hugo menu configuration is used.
