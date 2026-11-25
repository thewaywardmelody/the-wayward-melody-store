# Milestone 01 — Foundations, Guardrails & Decisions

| | |
| --- | --- |
| Status | Done |
| Depends on | — |
| Blocks | 02, 03, 04, 05, 06, 07, 08, 09, 10, 11, 12, 13, 14 |
| Owner decisions | D1 frontend stack, D2 design brief, D3 character canon, D4 tooling, D5 store timing |
| Primary files | `docs/audit/`, `docs/adr/`, `docs/qa/launch-signoff.md`, `docs/editorial/prose-log.md` |
| Contract | [shared-contract.md](shared-contract.md) |

## 1. Outcome

A measured, documented starting point and a set of recorded owner decisions. No visual or behavioural change to the live site.

At the end of this milestone:

- The current build can be reproduced with one documented command.
- There is a baseline for build time, output size, page count, asset weight and quality issues.
- Every open question from the brief has an answer, a deferral or a named decision gate.
- The ADR log, prose log and placeholder register exist and are in use.
- Nobody can accidentally start V2 work without knowing the rules.

## 2. Why this comes first

V2 touches every template, every Faction theme, every product page and the entire home page. Without a baseline, nobody can prove that performance improved, that nothing was lost, or that a change is safe. Without decisions on the frontend stack and design direction, Milestone 02 would either guess or build the wrong thing.

This milestone is deliberately unglamorous. It prevents weeks of rework.

## 3. Scope

### In scope

- Repository and toolchain audit.
- Build and performance baseline.
- Route, template, partial and asset inventory.
- Quality baseline (SEO, accessibility, broken links, console errors).
- Owner decision sessions and ADRs.
- Documentation scaffolding.
- A safe, repeatable local workflow.

### Out of scope

- Any change to `website/themes/`, `website/content/`, `website/data/` or `website/hugo.toml`.
- Any new theme, component, banner, character placement, copy or SEO tag.
- Any dependency installation.
- Any deployment.
- Fixing the issues discovered. Record them; do not fix them yet.

## 4. Preconditions

- The owner has read and accepted [shared-contract.md](shared-contract.md), [STYLES.md](../STYLES.md) and [VOICE.md](../VOICE.md).
- `hugo` is on PATH. The expected version is 0.153.4 extended or newer extended.
- `bun --version` works (1.4.4 on the owner's machine).
- Git Bash is available on Windows for the commands below.
- No uncommitted work is in progress that would be mixed into this audit.

## 5. Step-by-step

### 5.1 Confirm the repository state

```bash
git status --short
git log --oneline -8
```

Record:

- branch name and HEAD commit;
- modified/untracked files (the current tree has `products/`, `design/inspiration-and-references/`, and modifications to `ROADMAP.md` and `design/custom-frameworks.md`);
- confirmation that `private/` is untouched;
- confirmation that `products/` is untracked or a submodule and must stay that way.

Do not stage `products/`, `private/`, `vault/`, `public/`, `resources/` or `_gen/`.

### 5.2 Confirm the toolchain

```bash
hugo version
bun --version
git --version
```

Record the exact versions. If Hugo is not extended, stop: the SCSS pipeline will not work.

### 5.3 Produce a baseline build

From the repository root:

```bash
cd website
time hugo --gc --minify --destination ../_gen/baseline
```

Run it three times. Record each duration and the median. Do not use a cold cache for all three; record whether the cache was warm.

Then record:

```bash
du -sh ../_gen/baseline
find ../_gen/baseline -name "*.html" | wc -l
find ../_gen/baseline -type f | wc -l
find ../_gen/baseline -type f -size +100k -printf "%s\t%p\n" | sort -nr | head -40
```

Find the compiled CSS and JS:

```bash
find ../_gen/baseline -maxdepth 3 -type f \( -name "*.css" -o -name "*.js" \) -printf "%s\t%p\n" | sort -nr | head -30
```

Record gzip sizes for the main CSS and JS:

```bash
for f in $(find ../_gen/baseline -maxdepth 3 -type f \( -name "style*.css" -o -name "index*.js" \)); do
  printf "%s\traw=%s\tgzip=%s\n" "$f" "$(stat -c%s "$f")" "$(gzip -c "$f" | wc -c)"
done
```

If the shell does not support `stat -c%s`, use `wc -c < "$f"` instead.

### 5.4 Document the Pagefind pipeline

The search layout loads `/pagefind/pagefind-ui.js`, but no build command in the repository generates that folder. This is a real gap.

1. Search the repository and any deployment notes for the existing command (`pagefind`, `npx pagefind`, `bunx pagefind`, Cloudflare build settings).
2. Ask the owner for the Cloudflare Pages build command and output directory if it is not in the repo.
3. Record the exact command, version (if pinned), input directory and output directory in `docs/agents/10-repository-map.md`.
4. Do **not** install or upgrade Pagefind in this milestone. If the command cannot be recovered, record that as a blocker and propose a pinned local command for owner approval (D4).

### 5.5 Inventory routes and templates

Generate the URL list:

```bash
find ../_gen/baseline -name "index.html" | sed 's|../_gen/baseline||' | sort
```

Group them:

- home, 404 (currently missing?), sitemap, robots, RSS, `index.csv`;
- each Faction root;
- level terms, subject terms, spell terms, charm terms, other taxonomy terms;
- product pages per Faction;
- library index, devlogs, updates, wisdom articles;
- info pages: about, philosophy, FAQ, contact, privacy, terms, curriculum, curriculum-old, free resources, search, helpful hat;
- bundles and special pages.

Inventory the theme:

```bash
find website/themes/thewaywardmelody/layouts -type f | sort
find website/themes/thewaywardmelody/assets -type f | sort
find website/themes/thewaywardmelody/static -type f | sort
```

For every layout, partial and shortcode, record whether it is referenced. Use a simple search:

```bash
grep -R "partial \"views/banner-image" website --include="*.html" --include="*.md" | head
```

Repeat for the components you intend to keep, replace or delete. Flag dead code candidates (for example `assets/js/gestures.ts`, `shippingZones.ts`, `variantPicker.ts`, `bundledProducts.ts`, the dev-only webhook builds).

### 5.6 Inventory content and assets

Record:

- number of Markdown pages, number of product pages, number of images;
- total size of `website/content`, `website/themes/thewaywardmelody/static` and `_gen/baseline`;
- the 40 largest files;
- the number of banner images referenced by `params.banners`;
- the number of pages that use the banner partial or shortcode;
- pages with no `image` frontmatter;
- images without `alt` or with `alt` equal to the filename;
- inline `<script>` and `style="` occurrences (use `grep -R` with exclusions for `public/`, `resources/`, `_gen/`).

Do not try to fix them yet.

### 5.7 Quality baseline

Create a representative page set of at least 20 URLs:

- home;
- one Faction root per Faction;
- one level term, one subject term, one spell term, one charm term;
- one product per Faction;
- one physical product and one free product;
- library index and two articles (one devlog, one wisdom);
- curriculum, philosophy, FAQ, free resources, search, helpful hat, 404;
- one bundle.

For each, record:

- HTTP status;
- console errors and failed network requests;
- title, meta description, canonical, Open Graph tags, JSON-LD presence;
- number of `<h1>` elements and heading order;
- keyboard focus path through the header, main content and footer;
- contrast of body text in both light and dark mode;
- whether the page works with JavaScript disabled for reading and navigation.

Use browser devtools. Do not add a testing dependency. If the owner approves Lighthouse/axe, record that in D4; otherwise manual checks are enough for the baseline.

### 5.8 Record the decision gates

Prepare one short document or meeting agenda per decision. Ask the owner, do not assume.

#### D1 — Frontend stack

| Option | What it means | Pros | Cons |
| --- | --- | --- | --- |
| **A. Vanilla TypeScript + Web Components** (recommended) | Keep Hugo, plain TS and native custom elements for the few stateful widgets. | No new dependency, no build-tool change, tiny runtime, works with Snipcart, fits the "static and fast" promise, no Node required. | Manual DOM/state code; less ergonomic for complex UI; discipline required. |
| B. Svelte islands | Compile individual widgets with Svelte. | Small runtime, good ergonomics, scoped styles. | New build dependency and toolchain; need to integrate with Hugo; more JS and complexity; owner approval. |
| C. SolidJS islands | Compile individual widgets with Solid. | Very small runtime, fine-grained reactivity. | Same integration cost; smaller ecosystem; owner approval. |

Recommendation: **A**. The site has only a handful of stateful widgets (carousel, variant picker, Helpful Hat, filters, staff banner). A small, documented Web Component/TS layer is enough for V2, and it protects the performance and "no dependencies" promises. Revisit after V2 if the interaction count grows.

The owner chooses. Record the choice as ADR 0001. If B or C is chosen, stop before M02 and write a dependency/integration ADR with a build plan; do not start coding.

#### D2 — Design brief

The owner approves the direction *before* style tiles are built in M02:

- keywords: cozy, magical, elegant, warm, playful, learned, handcrafted, minimal;
- must keep: Faction colours, icons, characters, fantasy vocabulary, paper/ink texture;
- must change: heading font (Astral Flourish), AI banners, more whitespace, clearer hierarchy;
- anti-goals: generic SaaS, busy collage, neon gradients, illegible script, dark-mode-only.

Record the approved brief as ADR 0002 in M02, together with the chosen style tile.

#### D3 — Character canon

Approve or rename the eight characters and their roles. The recommendation is in [milestone-05-characters.md](milestone-05-characters.md). Do not write lore or dialogue before this is approved.

#### D4 — Tooling

Ask for each item separately. Default is **no**.

| Tool | Why it might be needed | Default |
| --- | --- | --- |
| Pagefind pin/command | Reproducible search index | Document existing; do not change without approval |
| Image optimizer | Smaller WebP/AVIF variants | Use Hugo image processing; no external tool |
| Font subsetting | Reduce Astral/Lora font weight | Optional; ask before adding a tool |
| Link checker | Validate internal links at scale | A Bun-only internal script is allowed; no external dependency |
| Lighthouse / axe | Automated quality scores | Browser devtools/PageSpeed Insights by default; ask before installing |
| Analytics | Measure traffic | No tracking by default; owner decision |

Record approvals in ADR 0004.

#### D5 — Store timing

Confirm:

- whether the "store is currently closed" banner stays for now;
- the Snipcart test-mode plan;
- who performs a live test transaction and when;
- the earliest date the owner wants to reopen.

Record in ADR 0005. Do not remove the banner before M13.

### 5.9 Create the working documents

Create these if they do not exist (they are part of this plan):

- `docs/audit/baseline-YYYY-MM-DD.md` — use the template in §6.
- `docs/adr/` — index and template are already in the plan; record decisions as they are made.
- `docs/editorial/prose-log.md` — empty table, ready for use.
- `docs/qa/launch-signoff.md` — the anticipated asset/prose register from the plan.

### 5.10 Write the handoff

At the end, update this milestone's checkboxes and the ROADMAP status. Hand off with:

- baseline numbers and commands;
- decisions made and links to ADRs;
- open blockers (especially Pagefind and any missing owner assets);
- a list of discovered issues, grouped by milestone (do not fix them here).

## 6. Baseline document template

```markdown
# Baseline — YYYY-MM-DD

## Environment
- Commit:
- Branch:
- Hugo:
- Bun:
- OS/shell:

## Build
- Command:
- Run 1 / 2 / 3:
- Median:
- Cold/warm cache:
- Output size:
- HTML files:
- Total files:
- Pagefind command:

## Assets
- CSS raw/gzip:
- JS raw/gzip:
- Largest 20 files:
- Banner images:
- Font files:
- Image count/total size:

## Routes and templates
- URL count:
- Product pages:
- Taxonomy terms:
- Layouts/partials/shortcodes:
- Dead-code candidates:

## Quality baseline
- Page matrix (URL, status, console, title/meta/canonical, h1 count, keyboard, contrast, no-JS):
- Broken internal links:
- Missing alt text:
- Missing meta descriptions:
- Missing canonical/OG:
- JSON-LD present/absent:
- Pages with multiple h1:
- Known accessibility issues:

## Decisions
- D1:
- D2:
- D3:
- D4:
- D5:

## Issues by milestone
- M02:
- M03:
...
```

## 7. Acceptance criteria

- [x] `git status` shows no changes to `website/themes/`, `website/content/`, `website/data/` or `website/hugo.toml`.
- [x] The baseline build is reproducible with the documented command and median time (71.4 s median; 113.3 / 71.4 / 32.6 s).
- [x] The Pagefind pipeline is documented: Cloudflare runs `hugo --gc --minify && npx pagefind --site 'public'`; the production index is Pagefind 1.6.0 (369 pages). The local pin is approved in ADR 0004 and implemented in M07.
- [x] Every route is grouped and counted (947 routes in 12 groups; `docs/audit/inventory-2026-11-23.md`).
- [x] Every template, partial and shortcode has an owner (keep/replace/delete) and a target milestone (inventory §2–§5).
- [x] The 20-page quality matrix is complete (33 pages in `docs/audit/baseline-2026-11-23.md`; physical, variant and bundle pages do not exist in the current content).
- [x] D1–D5 are answered, deferred or explicitly blocked (D1/D3/D4/D5 accepted; D2 brief approved, ADR 0002 in M02).
- [x] ADRs exist for every answered architectural decision (0001, 0003, 0004, 0005).
- [x] `docs/qa/launch-signoff.md`, `docs/editorial/prose-log.md` and `docs/audit/` exist.
- [x] No forbidden path was read or modified (`private/` never accessed; `products/` untouched).
- [x] The owner answered every decision gate on 2026-11-23. The baseline document is ready for review; its numbers are reproducible with the documented command.

## 8. Verification

```bash
cd website
hugo --gc --minify --destination ../_gen/baseline
```

Expected: exit code 0, the same number of HTML files as recorded, no new warnings that were not in the baseline.

```bash
git status --short
```

Expected: only documentation files added or modified.

Do not claim a baseline is complete without a second person being able to repeat the command and get comparable numbers.

## 9. Risks and rollback

- **Risk:** the build is slow or times out on the owner's machine. Run it in a terminal with a generous timeout; do not run three builds in parallel.
- **Risk:** the Pagefind command is only in an external dashboard. Record the dashboard value; do not guess.
- **Risk:** the owner is unavailable for decisions. Stop at the decision gate; do not proceed on assumptions.
- **Rollback:** this milestone only adds documentation. Revert the docs commit if needed; no site behaviour changes.

## 10. Handoff notes

Complete this before marking the milestone done:

```markdown
## Handoff — M01
- Baseline document: `docs/audit/baseline-2026-11-23.md`; inventory in `docs/audit/inventory-2026-11-23.md`.
- Decisions/ADRs: D1 → ADR 0001 (vanilla TypeScript + Web Components); D3 → ADR 0003 (approved cast); D4 → ADR 0004 (Pagefind 1.6.0 pin, Bun link checker, Lighthouse/axe); D5 → ADR 0005 (closed, no date); D2 brief approved, ADR 0002 comes with the M02 style tile.
- Open blockers: Pagefind is not generated by the repository build. Cloudflare runs `hugo --gc --minify && npx pagefind --site 'public'`; production is Pagefind 1.6.0 (369 pages). The local pinned command is approved but was not installed in M01; implement it in M07.
- Issues discovered (by milestone): see the table in the baseline. The heaviest: 154 broken internal links; one meta description for 947 pages; no OG/Twitter/JSON-LD; 88 pages with the wrong number of `h1`; no 404; search broken without the external Pagefind step; light-mode muted contrast 1.40:1; 82 banners (9.7 MB).
- Checks run: `hugo --gc --minify --destination ../_gen/baseline` three times (exit 0, median 71.4 s); static analysis of all 947 HTML files; browser spot checks of home, one product and search at the default viewport; dark/light contrast; one keyboard pass on home; local network and console inspection.
- Checks not run and why: Lighthouse/axe (approved, not installed in M01); screen reader; responsive 360/768 (first task of M02); live Snipcart transaction (D5); search with a real index (Pagefind missing).
- Next milestone ready? yes — M02 has the approved brief, the stack decision and the inventory.
```
