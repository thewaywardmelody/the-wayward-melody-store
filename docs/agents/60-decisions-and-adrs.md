# Decisions & ADRs

How to record a decision the owner may want to revisit. An ADR is a short, dated document: context, decision, consequences, alternatives, rollback.

## 1. When an ADR is required

Write one **before** implementing when the work:

- adds or removes a dependency, framework, build tool, font service or third-party script;
- changes the theme architecture, routing, URL structure, taxonomies or content model;
- replaces a major component or deletes a public page;
- deviates from [STYLES.md](../../STYLES.md) or [VOICE.md](../../VOICE.md) in a lasting way;
- changes a performance or accessibility budget;
- accepts a known accessibility exception;
- changes the store's open/closed behavior, payment flow or public policy;
- is hard to revert or affects the live store.

Not required for:

- a bug fix;
- a copy edit that follows VOICE.md and has permission;
- a new utility class that follows the documented grammar;
- a change explicitly specified by a milestone;
- a local refactor that does not change behavior.

If you are unsure, ask. A short ADR is cheaper than an unexplained surprise.

## 2. Status

Use one of:

- **Proposed** — written, not yet approved.
- **Accepted** — owner-approved and implemented (or being implemented).
- **Rejected** — considered and declined; keep the reasoning.
- **Superseded by ADR NNNN** — replaced by a newer decision.
- **Deprecated** — no longer relevant, but kept for history.

Never delete an ADR. Supersede it.

## 3. Numbering and location

- Files live in `docs/adr/`.
- Name: `NNNN-short-kebab-title.md`, starting at `0001`.
- Numbers are sequential and never reused.
- The template is [0000-template.md](../adr/0000-template.md).
- Update the index in [README.md](../adr/README.md) when you add one.

## 4. Process

1. Copy the template.
2. Fill in context, decision, consequences, alternatives and rollback.
3. Set status **Proposed**.
4. Ask the owner to approve. Do not implement an architectural/dependency change before approval.
5. If approved, set **Accepted**, add the date, implement, and update the index.
6. If rejected, set **Rejected**, keep the document, and do not implement.
7. If a later decision changes it, write a new ADR and mark the old one **Superseded by ADR NNNN**.

## 5. What makes a good ADR

- One decision per document.
- The context explains the real constraint (performance, no Node, owner's hardware, no tracking).
- The decision is specific enough to implement.
- The consequences include the bad ones.
- Alternatives are real, not straw men.
- Rollback is practical.
- Links to the milestone, files and measurements.

Bad ADRs are vague ("use best practices"), hide trade-offs, or bundle five decisions into one.

## 6. Decision log

These are the decisions the plan expects. An unanswered decision stays **Open**; an answered one is **Accepted** and links to its ADR.

| ID | Decision | Status | Owner gate | Recorded in |
| --- | --- | --- | --- | --- |
| D1 | Frontend stack: vanilla TypeScript + Web Components vs Svelte/Solid islands | Accepted — vanilla TS + Web Components | M01 | [ADR 0001](../adr/0001-frontend-stack.md) |
| D2 | V2 visual direction and style tile | **Decided:** B — Storybook Parchment | M02 | ADR 0002 (Accepted) |
| D3 | Character names, roles and canon | Accepted — eight proposed names/roles | M05 | [ADR 0003](../adr/0003-character-cast.md) |
| D4 | New tooling (Pagefind pin, image optimizer, font subsetting, link checker, Lighthouse) | Accepted — Pagefind pin, link checker, Lighthouse/axe | M01 | [ADR 0004](../adr/0004-tooling.md) |
| D5 | Store reopening, Snipcart test mode and cutover | Test mode confirmed (M13); reopening date still open | M13/M14 | [ADR 0005](../adr/0005-store-timing.md), [ADR 0020](../adr/0020-commerce-provider-module.md) |

If a decision is not recorded, the default is **no**: no new dependency, no new prose beyond the milestone, no production change.

## 7. Examples of decisions that will need an ADR

- "Adopt Svelte islands for the product gallery."
- "Replace Pagefind with Algolia." (Almost certainly rejected: dependency, cost, tracking.)
- "Add a newsletter service."
- "Change the theme to a single layout with a client-side router."
- "Remove the `curriculum-old` page and redirect it."
- "Add a new `brand` content type rather than a taxonomy."
- "Drop light mode."
- "Change the product URL structure."
- "Accept a contrast exception on the staff banner."

## 8. Relationship to the milestones

- A milestone can *require* an ADR (e.g. M01 D1).
- A milestone can *assume* an accepted ADR; check the status before starting.
- Do not use an ADR to expand a milestone's scope. If the milestone is wrong, propose a change first.
- Record the ADR number in the milestone handoff.

## 9. Review checklist

- [ ] One decision.
- [ ] Context includes the real constraint.
- [ ] Decision is specific.
- [ ] Consequences include the downsides.
- [ ] Alternatives are real.
- [ ] Rollback is practical.
- [ ] Status/date/owner correct.
- [ ] Index updated.
- [ ] Milestone handoff links to it.
