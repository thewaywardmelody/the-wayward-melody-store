# Milestone 14 — QA, Cutover & Launch

| | |
| --- | --- |
| Status | Done — V2 is the default theme; production and rollback builds pass |
| Depends on | All milestones |
| Blocks | — |
| Owner decisions | — |
| Primary files | `website/hugo.toml`, `website/themes/thewaywardmelody-v2/`, `docs/qa/launch-checklist.md`, `docs/qa/launch-signoff.md` |
| Contract | [shared-contract.md](shared-contract.md) §12 |

## 1. Outcome

Version 2 is the site's default theme. `website/hugo.toml` builds the V2 theme, the bilingual English/Dutch site and the Merchant Center feed without a config overlay. The old theme remains in the repository for rollback. The production build, route graph, internal links, sitemap, feed, search index, formal placeholders and HTML structure pass; the evidence is in [launch-checklist.md](../docs/qa/launch-checklist.md).

The live-site and human-review gates are tracked in [launch-signoff.md](../docs/qa/launch-signoff.md), which is the only open-work list.

## 2. Cutover performed

- `website/hugo.toml` now sets `theme = "thewaywardmelody-v2"`.
- The language configuration moved from `website/hugo.v2.toml` into `website/hugo.toml`; the overlay and its unused `themeVersion` parameter were removed.
- `scripts/build.sh` and `scripts/dev.sh` no longer pass `--config hugo.toml,hugo.v2.toml`.
- The development style tile (`content/dev/`, `layouts/styleguide/`, `styleguide.scss`, `styleguide.ts`) and its head, sitemap, metadata, schema and breadcrumb branches were removed.
- `robots.txt` no longer disallows `/dev/`.
- The old theme `website/themes/thewaywardmelody/` is untouched.
- `README.md`, the shared contract, the repository map and the verification guide describe the new default and the rollback command.

## 3. Repository QA

| Gate | Result |
| --- | --- |
| `bash scripts/build.sh` | exit 0; Hugo 70.2 s; 969 English and 71 Dutch pages; Pagefind 377 pages in 2 languages |
| Warnings | None in the production build log |
| Internal links | 129,836 checked, 0 broken, 957 of 957 pages reachable, 0 pages deeper than 3 clicks |
| Sitemap | 681 URLs checked, 0 missing |
| Merchant feed | 315 products, 315 rows, validation passed |
| Placeholders | No `[[OWNER]]`, `[[IMAGE]]`, lorem ipsum or `TBD` in source or output |
| HTML structure | 0 duplicate ID groups across 961 HTML files |
| CSS / JS | 16,768 B / 11,579 B gzip; no `!important`; no client `console.log`; webhook bundles moved out of `public/` |
| Routing | 2 Hugo redirect stubs; 404, search and `/nl/404.html` excluded from the crawl |
| Rollback build | `hugo --theme thewaywardmelody` exit 0; 968 English and 70 Dutch pages |
| External links | 498 unique URLs; 4 same-site moves repaired; remaining dead links and bot blocks are in the sign-off |

The 62 products with a placeholder download ID and the visible `@TODO` owner content are recorded in the sign-off. They do not break the build; products with an invalid file ID simply show no working buy button.

## 4. Launch

The launch sequence and live checks are the checkboxes in [launch-signoff.md](../docs/qa/launch-signoff.md) §1. No production deployment was performed.

## 5. Rollback

The old theme stays in the repository until the owner has signed off after a stability period.

1. Set `theme = "thewaywardmelody"` in `website/hugo.toml`.
2. Run `bash scripts/build.sh` and deploy with the same pipeline.
3. Confirm the home page and checkout.
4. Restore `theme = "thewaywardmelody-v2"` after the incident.

## 6. After sign-off

The post-launch cleanup and the 14-day stability period are in [launch-signoff.md](../docs/qa/launch-signoff.md) §8.

## 7. Handoff

- **Files added:** `docs/qa/launch-checklist.md`, `docs/qa/launch-signoff.md`.
- **Files changed:** `website/hugo.toml`; `scripts/build.sh`; `scripts/dev.sh`; `scripts/check-internal-links.ts`; `website/themes/thewaywardmelody-v2/layouts/_partials/head.html`, `baseof.html`, `sitemap.xml`, `seo/meta.html`, `seo/schema.html`, `products/product-summary-small.html`, `robots.txt`; `assets/js/index.ts`, `assets/sass/_tokens.scss`; 19 content files for broken links; `ROADMAP.md`, `README.md`, `AGENTS.md`, the shared contract, the repository map, the verification guide, the placeholder register stub, the prose log and milestone 15's status.
- **Files deleted:** `website/hugo.v2.toml`, `website/content/dev/`, `layouts/styleguide/`, `assets/sass/styleguide.scss`, `assets/js/styleguide.ts`.
- **Owner decisions/ADRs:** no new ADR; the cutover is specified by this milestone.
- **Checks run:** see [launch-checklist.md](../docs/qa/launch-checklist.md).
- **Checks not run and known issues:** the owner, live-site and human-review items are in [launch-signoff.md](../docs/qa/launch-signoff.md).
- **Next milestone ready?** Yes — the roadmap is complete.
