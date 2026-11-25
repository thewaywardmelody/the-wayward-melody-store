# ADR 0004 — V2 tooling: pinned Pagefind, internal link checker, Lighthouse/axe

- **Status:** Accepted; the "no font subsetting" recommendation is superseded by [ADR 0016](0016-performance-budget-misses.md) (owner approved subsetting, 2026-11-25)
- **Date:** 2026-11-23
- **Decision owner:** Tiamo Pastoor
- **Milestone:** M01 (Pagefind pin implemented in M07)
- **Related:** [M01 D4](../../roadmap/milestone-01-foundations.md#d4--tooling), [repository map §5](../agents/10-repository-map.md#5-build-and-run), [baseline](../audit/baseline-2026-11-23.md)

## Context

The search page loads `/pagefind/pagefind-ui.js` and `/pagefind/pagefind-ui.css`, but the repository contains no command that generates them. A plain Hugo build therefore serves a broken search page (`PagefindUI is not defined`, 404s on both assets).

The owner supplied the Cloudflare build command on 2026-11-23:

```bash
hugo --gc --minify && npx pagefind --site 'public'
```

The production index was built with **Pagefind 1.6.0** and contains 369 pages, although 947 are generated; pages without `data-pagefind-body` are not indexed.

Constraints: no Node on the owner's machine (Bun 1.4.4 is available), no dependency installation in M01, and the no-tracking rule. The owner was asked for each tool separately; the default was "no".

## Decision

1. **Document the existing Pagefind pipeline** as the Cloudflare build command above, with output directory `public`. This is now the recorded production pipeline; no guessing.
2. **Pin Pagefind to 1.6.0** for V2 and use the local equivalent:

   ```bash
   cd website
   hugo --gc --minify
   bunx pagefind@1.6.0 --site public
   ```

   Implementation belongs to M07 (search). No Pagefind install or run happens in M01.
3. **Approve a Bun-only internal link checker** (no package, no dependency): walk `public/**/*.html`, resolve internal `href`/`src`, report missing files and anchors, exit non-zero on internal 404s. This is allowed for verification, not shipped to users.
4. **Approve Lighthouse and axe** for automated checks, run manually with browser devtools or the browser extension. No package is added to the repository; scores are reported alongside, never instead of, manual checks.
5. **No image optimizer**: use Hugo's image processing for variants and do not add an external tool.
6. **No font subsetting tool** for V2.
7. **No analytics**; the store's no-tracking rule stands.

## Consequences

### Positive

- The search pipeline is finally written down and reproducible.
- A pinned Pagefind version makes the index stable across builds and machines.
- The link checker catches the class of 154 broken internal links found in the baseline without adding a dependency.
- Lighthouse/axe give comparable before/after numbers for M11/M12.

### Negative / costs

- `bunx pagefind@1.6.0` downloads the package on first use; that is a tool acquisition, not a bundled dependency, but it does need network access.
- The Cloudflare command is still unpinned until the owner updates it in the dashboard; V2's local pin and production can drift.
- Lighthouse/axe results are environment-sensitive and must not be treated as conformance.
- The link checker is another script to maintain (Bun-only, kept outside the theme).

### Risks

- Pagefind upgrades can change the index format and the UI assets; upgrading requires a new ADR.
- If `bunx` resolves a different Pagefind than Cloudflare's `npx`, local search results can differ from production.
- Running Lighthouse on the owner's old hardware may produce unstable numbers; use the same machine for before/after.

## Alternatives considered

| Alternative | Why not |
| --- | --- |
| Leave Pagefind undocumented | Search stays irreproducible and every local build looks broken. |
| Add a `package.json` + Pagefind dependency | Violates the no-dependency rule and requires Node; the pin can be a one-off command. |
| Replace Pagefind with a hosted search | Adds cost, tracking and a third party; rejected. |
| Install a link-checking npm package | A Bun-only script covers internal links without a dependency. |
| Install Lighthouse/axe as dev dependencies | The owner approved the tools, not a Node toolchain; browser use is enough. |
| Font subsetting tool | Not approved; the current 516 KB of WOFF2 is within budget and can be revisited in M11. |

## Rollback

- Remove the pin and run `npx pagefind` / `bunx pagefind` without a version.
- The link checker and Lighthouse are verification aids; deleting them changes nothing in the built site.
- No production DNS, hosting or Snipcart setting changes with this ADR.

## Implementation notes

- M01: document the pipeline in `docs/agents/10-repository-map.md`; record the 1.6.0 observation in the baseline. No installation.
- M07: add the pinned local command to the search work, verify the UI loads from `public/pagefind/`, and check that filters still match the templates.
- Recommendation for the owner: change the Cloudflare command to `npx pagefind@1.6.0 --site 'public'` when convenient so production matches the pin. This is a dashboard change, not a repository change.
- Never commit `public/pagefind/` or any generated index.

## Owner approval

- Approved by: Tiamo Pastoor
- Date: 2026-11-23
- Notes: Approved "Pin Pagefind version + local command", "Bun-only link checker" and "Lighthouse / axe automated checks". Declined font subsetting and analytics.
