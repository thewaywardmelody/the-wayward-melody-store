# Milestone Workflow

How to take a milestone from "Not started" to "Done" without losing the plot.

## 1. Before you start

1. Read [shared-contract.md](../../roadmap/shared-contract.md) and the milestone file end to end.
2. Check the dependency table in [ROADMAP.md](../../ROADMAP.md). Do not start if a dependency is incomplete.
3. Check the milestone's "Owner decisions". If a required decision is missing, stop and ask. Do not guess.
4. Read the files you will change, plus one similar pattern that already works.
5. Run the current build once. Record the result. You need a green baseline before you change anything.
6. Check `git status`. Do not mix unrelated work.

## 2. Plan the change

Write a short plan in your own notes (not a new public document unless the milestone asks):

- files to add/change/delete;
- data flow (which partial, which function, which template);
- the smallest test that proves it works;
- what could break (Snipcart, Pagefind, SEO, a11y, performance);
- what is out of scope.

If the plan requires a new dependency, a public URL change, a taxonomy change, or a lasting deviation from STYLES/VOICE, stop and write an ADR proposal first.

## 3. Implement in small steps

- One concern per commit.
- Keep the old theme working.
- Build after each meaningful change; do not wait until the end to discover a missing partial.
- Prefer editing an existing file over creating a new one.
- Delete dead code you replaced; do not leave two versions.
- Do not add debug `console.log`, commented-out blocks or TODO comments without a milestone/owner.
- Update the milestone checkboxes as you complete items, not at the end.

## 4. Branching and commits

- The owner's repository uses a simple sentence-case commit style. Match it.
- Use a branch per milestone if you are working with others or want a clean review. The owner decides; do not force a branching model.
- Do not rewrite history, force-push, or commit generated output.
- Do not commit `products/`, `private/`, `vault/`, `public/`, `resources/` or `_gen/`.
- Commit messages explain *why*, not just *what*. Example: "Port product summaries to the V2 theme without changing product data."
- Keep commit messages about the change; do not add unrelated trailers or generated metadata.

## 5. Verify

Use [50-verification.md](50-verification.md). Minimum:

- build the default theme (and V2, while both exist);
- build strict if the milestone touches templates;
- check the page matrix for the routes affected;
- check 360/768/1440;
- check dark/light;
- check keyboard and reduced motion;
- check no-JS for content/navigation;
- check no console errors or broken assets;
- check the performance/a11y/SEO gates the milestone names.

Run the check that covers the change, not every check in the repository. If a repair changes a file, rerun the affected check.

## 6. Record the work

- **Prose:** every visible sentence added/changed goes in [docs/editorial/prose-log.md](../editorial/prose-log.md).
- **Placeholders:** every `[[OWNER: …]]`/`[[IMAGE: …]]` goes in [docs/qa/launch-signoff.md](../qa/launch-signoff.md).
- **Decisions:** any lasting deviation/dependency/URL change goes in an ADR ([docs/adr/](../adr/README.md)).
- **Status:** update the milestone's checkboxes and `ROADMAP.md` (`Not started` → `In progress` → `Done`).
- **Docs:** if you changed a convention, update the relevant agent doc, STYLES or VOICE. Do not leave the docs lying.

## 7. Handoff

End every milestone with this template:

```markdown
## Handoff — MNN
- Files added:
- Files changed:
- Files deleted:
- Owner decisions/ADRs:
- Checks run and results:
- Checks not run and why:
- Known issues/limitations:
- Placeholders added:
- Prose changes:
- Follow-ups (not done here):
- Next milestone ready? yes/no
```

Be honest. "Not checked" is acceptable; a false pass is not.

## 8. When you are blocked

- If a dependency is missing, stop; do not build a temporary version of another milestone.
- If the owner decision is missing, stop; ask with options.
- If a check fails for an unrelated reason, record it and continue only if it does not affect your work.
- If the milestone is wrong, propose a change; do not silently deviate.
- If you cannot verify something (no screen reader, no live Snipcart), say so and list what the owner should test.

## 9. Do not

- Combine milestones.
- Start M06 before M04/M05 are ready.
- Change the default theme before M14.
- Rewrite the owner's prose to make a layout fit.
- Add a dependency to save an hour.
- Delete the old theme before launch sign-off.
- Mark a milestone done because the code compiles.

## 10. Example flow (M04)

1. Read M04, the contract, STYLES §8.5, and the existing banner partials.
2. Confirm M02/M03 are done and the style tile is approved.
3. Build the default and V2 themes; both green.
4. Add `staff-banner.html`, `staff-banner.ts`, CSS; register in the entry point.
5. Build; check one page.
6. Replace the banner partial wrapper; build; check the page matrix.
7. Remove the old banners/config after sign-off.
8. Measure JS size and CLS; record.
9. Update the milestone checkboxes, STYLES, and handoff.
10. Mark M04 Done; unblock M06/M11/M12.

## 11. Review checklist

- [ ] The change matches the milestone, not a personal preference.
- [ ] The smallest complete change; no unrelated refactor.
- [ ] The old theme still works.
- [ ] Build passes; strict build passes or warnings are documented.
- [ ] Page matrix, responsive, dark/light, keyboard, reduced motion, no-JS.
- [ ] No new dependency.
- [ ] No forbidden path.
- [ ] Prose/placeholders/ADR logs updated.
- [ ] ROADMAP status updated.
- [ ] Handoff written.
