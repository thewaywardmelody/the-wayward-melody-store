# Milestone 14 — QA, Cutover & Launch

| | |
| --- | --- |
| Status | Not started |
| Depends on | All milestones |
| Blocks | — |
| Owner decisions | Final approval to switch the theme and publish production |
| Primary files | `website/hugo.toml`, `website/themes/thewaywardmelody-v2/`, `docs/qa/launch-checklist.md` |
| Contract | [shared-contract.md](shared-contract.md) §12 |

## 1. Outcome

Version 2 is live on `thewaywardmelody.com`: the new theme is the default, every route works, the store can sell, the site is fast and accessible, and the old theme is kept for rollback until the owner is satisfied.

No launch happens without explicit owner authorization.

## 2. Pre-flight: content and placeholders

- [ ] `grep -R "\[\[OWNER" website/content website/themes/thewaywardmelody-v2` returns nothing.
- [ ] `grep -R "\[\[IMAGE" …` returns nothing.
- [ ] No lorem ipsum, "TODO", "TBD", "coming soon" placeholders unless the owner approved a real coming-soon product.
- [ ] Every entry in `docs/placeholders.md` is resolved or explicitly deferred with the owner's approval.
- [ ] Every prose change is in `docs/editorial/prose-log.md` and approved.
- [ ] Product verse is unchanged.
- [ ] The joke reviews are removed, clearly labelled, or replaced with real quotes (owner decision).
- [ ] No fake reviews, ratings, statistics, urgency or awards anywhere.
- [ ] The closed-store notice matches the store's real state (M13).

## 3. Pre-flight: routes and links

- [ ] The V1/V2 URL diff is clean (M03), except `/dev/` and intentional redirects.
- [ ] Every route in the M03 checklist returns 200 from the production build.
- [ ] 404 page exists and is reachable.
- [ ] All internal links resolve (Bun-only link checker or manual crawl).
- [ ] All external links resolve; no dead or malicious links.
- [ ] Redirects (if any) return 301 and point to the canonical URL.
- [ ] Sitemap includes every public URL; no search/dev/404.
- [ ] `robots.txt` is correct.
- [ ] RSS/feeds (if enabled) are valid.
- [ ] `index.csv` is present, valid and matches the catalog.

## 4. Pre-flight: quality gates

- [ ] Build succeeds with `--panicOnWarning` (or existing warnings are documented).
- [ ] No console errors on the page matrix.
- [ ] No failed network requests for CSS/JS/fonts/images.
- [ ] HTML validation spot check (no duplicate IDs, no unclosed tags).
- [ ] CSS has no `!important`, no raw colours in components, no unused bundle.
- [ ] JS has no `console.log`, no dead modules, no dev webhook bundles.
- [ ] Accessibility matrix (M12) passes; exceptions documented.
- [ ] Performance budgets (M11) met; misses documented.
- [ ] SEO/schema validation (M09) recorded.
- [ ] Snipcart test mode / store readiness (M13) signed off.
- [ ] Light/dark and every Faction theme checked.
- [ ] 360/768/1440 checked.
- [ ] Keyboard, reduced motion, no-JS checked.
- [ ] Print styles checked for product/article.

## 5. Cutover

Do this only after the owner says "publish".

### 5.1 Switch the default theme

In `website/hugo.toml`, change:

```toml
theme = "thewaywardmelody"
```

to:

```toml
theme = "thewaywardmelody-v2"
```

Remove `website/hugo.v2.toml` from the repo or leave it as a dev-only overlay? Preferred: remove it after the switch to avoid two sources of truth. If kept, document that it is redundant.

### 5.2 Build the production output

```bash
cd website
hugo --gc --minify --panicOnWarning --cleanDestinationDir
```

Confirm:

- output directory is `website/public` (or the Cloudflare-configured directory);
- page count matches the V2 parity build;
- CSS/JS are fingerprinted;
- the old banner assets are gone;
- the Pagefind command runs and produces `public/pagefind/`;
- `index.csv`, `sitemap.xml`, `robots.txt` exist.

### 5.3 Deploy

- Use the owner's existing Cloudflare Pages/production pipeline. Do not invent a new host.
- If deploying a preview first, use the same build command and the same Pagefind step.
- Production publishing requires explicit authorization; do not deploy on your own.
- Record the deployment URL, time, commit and build log.

## 6. Post-deploy checks

On the live domain, not localhost:

- [ ] Home renders, fonts load, staff animates, no console errors.
- [ ] All Factions, a product, a term, an article, curriculum, free resources, search, Helpful Hat, 404.
- [ ] Cart opens; add a test item (test mode) or verify the button; checkout handoff.
- [ ] Light/dark persists.
- [ ] Search returns results (Pagefind index present).
- [ ] Images/CSS/JS return 200 with the right content type and cache headers.
- [ ] `sitemap.xml`, `robots.txt`, `index.csv` are live and correct.
- [ ] Canonical/OG/schema point to the live HTTPS domain.
- [ ] No mixed content, no www/non-www redirect loops.
- [ ] Mobile Safari/Chrome spot check; desktop Chrome/Firefox/Edge.
- [ ] Performance spot check on the live URL.
- [ ] Accessibility spot check on the live URL (keyboard, focus, contrast).
- [ ] Search Console: submit/refresh the sitemap; check coverage.
- [ ] Merchant Center: feed fetched; no new disapprovals.
- [ ] Error monitoring/logs: no new 404 spikes or JS errors.

Record each result with a timestamp and URL.

## 7. Rollback

The old theme is still in the repo. If the launch has a critical failure:

1. Revert the theme line in `hugo.toml` to `thewaywardmelody`.
2. Rebuild and redeploy with the same pipeline.
3. Confirm the home page and checkout.
4. Record what failed.

This is why the old theme is not deleted at cutover. Do not delete it until the owner has signed off after a stability period (recommended: 14 days). After that, delete it with owner approval; Git history is the backup.

## 8. Cleanup after sign-off

- [ ] Remove the old theme directory (owner approval).
- [ ] Remove `hugo.v2.toml` if it still exists.
- [ ] Remove old banner images/assets from the V2 theme (M04 should already have done this).
- [ ] Remove dead JS/CSS discovered in M11.
- [ ] Remove temporary dev/styleguide content and the `dev/` section.
- [ ] Update `README.md` with the V2 theme and build commands.
- [ ] Update `ROADMAP.md` status to Done for all milestones.
- [ ] Update `STYLES.md`/`VOICE.md` if the implementation changed a rule; record deviations in ADRs.
- [ ] Archive or update the original `todo-v1-to-v2.md` (owner decision).
- [ ] Write a short "Version 2" update article in the library, in the owner's voice, only with approval.

## 9. Final acceptance

- [ ] The owner has approved the live site.
- [ ] Every milestone's acceptance criteria are met or explicitly deferred.
- [ ] The store is open or the closing notice matches the owner's decision.
- [ ] No forbidden path was touched.
- [ ] No secrets or generated output in Git.
- [ ] The launch checklist is complete and stored in `docs/qa/launch-checklist.md`.
- [ ] Rollback instructions are documented and tested.
- [ ] The site is measurably faster, smaller and more accessible than the M01 baseline.
- [ ] The copy is still the owner's voice.

## 10. Launch checklist template

```markdown
# Launch — YYYY-MM-DD

## Build
- Commit:
- Command:
- Pagefind command:
- Output size:
- Page count:
- Deployment URL:
- Deploy time:

## Routes
| Route | Status | Console | Notes |
| --- | --- | --- | --- |

## Quality
- Performance:
- Accessibility:
- SEO/schema:
- Snipcart:
- Search:
- Links:
- Mobile:
- Rollback tested:

## Owner sign-off
- Name:
- Date:
- Notes:
```

## 11. Risks and rollback

- **Risk:** the production build differs from the preview (Pagefind missing, wrong output dir). Mitigation: use the exact same build command; verify `public/pagefind/`.
- **Risk:** Cloudflare caches the old HTML/CSS. Mitigation: fingerprint assets; purge cache only with owner approval; verify the live HTML references the new bundle.
- **Risk:** a critical checkout failure. Mitigation: test in test mode, keep the old theme for rollback, and do not remove the closing notice until the store is verified.
- **Risk:** SEO drop from URL changes. Mitigation: preserve URLs; add redirects; submit the sitemap; monitor Search Console.
- **Risk:** the owner is not available for sign-off. Mitigation: stop; do not publish.

## 12. Handoff notes

```markdown
## Handoff — M14
- Production URL:
- Commit/build:
- Launch checklist:
- Post-deploy results:
- Rollback status:
- Owner sign-off:
- Cleanup done/deferred:
- Known issues:
```
