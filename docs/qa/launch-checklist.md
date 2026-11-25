# Launch checklist — 2026-11-25

Repository QA record for M14. Every remaining owner, live-site or human-review action is in [launch-signoff.md](launch-signoff.md); this file records only what was built and checked here.

## Build

| Item | Value |
| --- | --- |
| Commit | `4009bc8` (working tree also contains the M14 changes) |
| Theme | `thewaywardmelody-v2`, set as the default in `website/hugo.toml` |
| Config | `website/hugo.toml` only; `website/hugo.v2.toml` removed |
| Command | `bash scripts/build.sh` |
| Hugo | 0.153.4 extended, `--gc --minify --cleanDestinationDir` |
| Result | exit 0, 70.2 s |
| Pages | 969 English, 71 Dutch |
| Paginator pages | 247 |
| Non-page files | 1,543 |
| Static files | 53 English, 53 Dutch |
| Processed images | 3,285 |
| Pagefind | `bunx pagefind@1.6.0 --site public`, exit 0, 2 languages, 377 pages, 13,406 words, 29 filters |
| Output | 217,562,526 B = 207.5 MiB, including the 3.6 MB search index; 204.9 MiB without it |
| CSS | 16,768 B gzip |
| JS (global entry) | 11,579 B gzip |
| Webhooks | Four Cloudflare Pages Function files in `website/functions/js/`; `website/public/js/` contains page scripts only |
| Deployment | Not performed |

The output-size budget in the shared contract is 198.6 MiB (20 % below the M01 baseline). This build is 207.5 MiB with the search index and 204.9 MiB without it. The M11 record was 197.0 MiB before the M15 Dutch pages and the Pagefind index; the difference is recorded here rather than treated as a pass.

## Routes and links

| Check | Result |
| --- | --- |
| HTML pages | 957 content pages; 2 redirect stubs skipped |
| Internal links | 129,836 checked, 0 broken |
| External links | 7,892 skipped by the internal checker; separate audit below |
| Reachability | 957 of 957 reachable from the home page |
| Click depth | 0 pages more than 3 clicks from home |
| Sitemap | Index + 669 English + 12 Dutch URLs; 681 targets checked, 0 missing |
| 404 | `/404.html` exists; `/nl/404.html` is generated and excluded from the crawl |
| Merchant feed | 315 published products, 315 rows, validation passed |
| `robots.txt` | `Allow: /`, sitemap declared; no dev disallow remains |
| `index.csv` | 645,284 B |
| Search | Pagefind index present in `website/public/pagefind/` |

Routes exercised by the build and the link graph: home; all eight Faction roots; product pages; level, subject, spell, charm and language terms; library index and articles; curriculum and curriculum-old; free resources; search; Helpful Hat; 404; privacy and terms; Dutch home, search and the eleven Dutch info pages.

## Quality checks

| Check | Result |
| --- | --- |
| Hugo warnings | None in the production build log |
| Duplicate HTML IDs | 0 across 961 HTML files |
| CSS `!important` | None; the only match is a comment in `_motion.scss` |
| Client `console.log` | None in the site bundles; the webhook logger still logs server-side |
| Generated dev webhook bundles | Moved out of `public/`; four function files built |
| Formal placeholders | No `[[OWNER]]`, `[[IMAGE]]`, lorem ipsum or `TBD` in source or output |
| Owner-content `@TODO` | 29 built pages contain visible owner content (`@TODO`) |
| SEO | Unique titles/descriptions from M09; canonical, OG, Twitter and JSON-LD rendered; sitemap and feed valid |
| Accessibility | M12 record: axe-core 4.14.1 found 0 violations on nine pages; Lighthouse 13.6.0 accessibility 1.00; contrast checked in every Faction; component keyboard paths checked |
| Print styles | `_print.scss` present |
| Reduced motion / no-JS | M12 code paths present |
| Snipcart | Markup audited |
| Rollback build | `hugo --theme thewaywardmelody` exit 0, 968 English and 70 Dutch pages, 36.1 s |

## External links

| Result | Count |
| --- | --- |
| Unique external URLs | 498 |
| OK (2xx/3xx) | 468 |
| Fixed during M14 | 4 same-site moves (Game of Happiness, Sixpack, Nine Lives, Jij moet het eerst zeggen book page) |
| Inconclusive bot blocks | 23 BoardGameGeek URLs return 403; the Amazon author store returns 503; two Google help URLs return 404 to the crawler but 200 to a browser |
| Remaining dead links | Listed in [launch-signoff.md](launch-signoff.md) |

The audit sends a HEAD request, retries with GET when the server rejects HEAD, follows redirects, and treats 401/403/429 as inconclusive rather than dead. The 498-URL list is generated from `<a href>` values in `website/public`; inline scripts and schema URLs are not crawled.

## Rollback

1. Set `theme = "thewaywardmelody"` in `website/hugo.toml`.
2. Run `bash scripts/build.sh` and deploy with the same Cloudflare pipeline.
3. Confirm the home page and checkout.
4. Restore `theme = "thewaywardmelody-v2"` after the incident.

The old theme directory is untouched.

## M14 review — 2026-11-25

This review started from HEAD `d8bac77` and added the `_headers` file and the `dev.sh` process fix; the content build is otherwise unchanged.

| Check | Result |
| --- | --- |
| Stray dev servers | Stopped Hugo PIDs 2120 and 10824 on port 1314. A `bun serve.ts` process was present but belongs to Freebuff Desktop's bridge, not this project, so it was left alone. |
| `scripts/dev.sh` | `PORT=0` now falls back to 1314. Hugo runs as a tracked child and the trap kills the process tree on Windows. Start/stop test: port 1314 became free and no `hugo.exe` remained. |
| Security headers | `website/static/_headers` added and copied to `website/public/_headers`: `X-Content-Type-Options`, `Referrer-Policy`, `X-Frame-Options`, `Permissions-Policy` and HSTS. A CSP is deferred to the sign-off. |
| Production smoke test | Served `website/public` on 127.0.0.1:1414. Home, the Sleigh product, search and a missing URL returned 200/200/200/404; `/nl/404.html` returned 200; Pagefind JS/CSS returned 200 with the right content types. |
| Home in browser | Title correct, one `h1` ("Games that teach"), production canonical, CSS and main JS loaded. |
| Product in browser | `Sleigh` title and `h1`, `data-item-id=sleigh`, `Add To Cart (€0)`, Product schema with `InStock`, production canonical; no first-party asset failures. |
| Search in browser | Query "sleigh" returned 2 results (Sleigh, Sleighwell) and the full filter pane (25+ filter groups). |
| 404 in browser | Missing URL returned HTTP 404, title "404 Page not found", `h1` "Page not found", recovery links and search form, `noindex`. |
| Known third-party console noise | Snipcart requests `l10n/en-us.json` (404) and falls back to `en.json` (200); Pagefind emits the matching `en-us` → `en` fallback warning. This is third-party fallback behaviour, not a first-party failure. |
