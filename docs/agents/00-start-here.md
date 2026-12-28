# Start Here

This is the first document to read after the [shared contract](../../roadmap/shared-contract.md). It tells you how to approach work, when to stop, and how to leave the repository in a good state.

## 1. Reading order

1. [Shared contract](../../roadmap/shared-contract.md) — non-negotiable rules.
2. This file — operating principles and escalation.
3. [Repository map](10-repository-map.md) — where everything is and what you may touch.
4. The task you are working on (from `ecosystem/plan/README.md` in the root repository).
5. [Code conventions](30-code-conventions.md) — before writing code.
6. [Writing & editing](40-writing-and-editing.md) — before changing visible text.
7. [Verification](50-verification.md) — before claiming done.
8. [STYLES.md](../../STYLES.md) and [VOICE.md](../../VOICE.md) — the visual and written language.
9. [Decisions & ADRs](60-decisions-and-adrs.md) — when you need to deviate.
10. [Placeholders & assets](70-placeholders-and-assets.md) — when something is missing.

You do not need to memorise every document. You do need to read the contract and the milestone before touching files.

## 2. Rule hierarchy

When instructions conflict, the higher item wins:

1. A direct, explicit instruction from the owner in the current conversation.
2. [shared-contract.md](../../roadmap/shared-contract.md).
3. The current milestone file.
4. [STYLES.md](../../STYLES.md) and [VOICE.md](../../VOICE.md).
5. The other `docs/agents/` documents.
6. Existing local convention in the file you are editing.

If the conflict is not obvious, stop and ask. Do not resolve it by choosing the more convenient rule.

## 3. First session checklist

- [ ] Read the contract and this file.
- [ ] Read the milestone you are assigned.
- [ ] Check `git status`; do not mix unrelated changes.
- [ ] Confirm the toolchain: `hugo version`, `bun --version`.
- [ ] Confirm the forbidden paths: `/private/` (never access), `../products/` (read-only).
- [ ] Confirm the theme state: `thewaywardmelody-v2` is the default in `website/hugo.toml`; `thewaywardmelody` is the rollback theme.
- [ ] Confirm the owner decisions for your milestone are recorded. If not, stop.
- [ ] Read the files you will change before editing.
- [ ] Run the current build once to establish a green baseline.

## 4. Operating principles

- **Smallest complete change.** Do the milestone, not a heroic rewrite.
- **Preserve the owner's voice and design.** Match before improving.
- **One concern per commit.** Do not mix a refactor with a feature.
- **Verify with a real build.** A template that looks right is not a template that builds.
- **Keep the rollback path working.** V2 is the default theme; the old theme stays in the repository for rollback until sign-off.
- **No new dependencies.** If it needs one, stop and ask.
- **No invented prose, reviews, numbers or claims.** Use placeholders and the prose log.
- **No forbidden paths.** `/private/` is unreadable; `../products/` is read-only.
- **Report honestly.** "Not checked" is acceptable; a false pass is not.
- **Clean up after yourself.** Remove debug logs, dead code, temp files and generated output.
- **Document decisions.** A future developer should know why, not just what.

## 5. When to stop and ask

Stop before proceeding if any of these is true:

- The task requires reading or changing `/private/`.
- The task requires modifying `../products/`.
- The task requires a new dependency, framework, build tool, font service, analytics service or third-party script.
- The task requires rewriting, shortening or "improving" the owner's visible prose.
- The task requires inventing a testimonial, rating, statistic, award, date or product claim.
- The task requires changing a public URL, taxonomy or content model.
- The task requires a production deploy, DNS change, cache purge or secret change.
- The milestone is ambiguous, contradicts the contract, or is missing a precondition.
- A check fails and the fix is outside the milestone's scope.
- You cannot verify a claim and the milestone treats it as a hard gate.

Do not ask about routine, reversible implementation details that the contract or milestone already decides. Make the reasonable choice and note it.

## 6. How to ask

One message, not a stream of questions:

1. State the blocker in one sentence.
2. Give 2–3 concrete options.
3. State the impact of each (time, dependency, risk, reversibility).
4. Recommend one.
5. Wait.

Example:

> I need a decision on the frontend stack before M02. A: vanilla TS + Web Components (no dependency, smallest runtime, manual DOM); B: Svelte islands (new build step, better ergonomics); C: SolidJS (smaller runtime, same integration cost). I recommend A for V2. Which do you want?

Do not proceed on an assumption when the answer changes the architecture, the public copy or the owner's money.

## 7. Scope discipline

- Do only what the milestone asks. If you spot an unrelated bug, record it in the handoff; do not fix it unless it blocks the milestone.
- If a "small fix" turns into a refactor, stop and split it.
- Do not add pages, features, animations, forms, services, tests or documentation that the milestone did not ask for.
- Do not remove content because it looks unused; check references and the owner's intent.
- Do not optimise before measuring.
- Do not "polish" a page that is already accepted.

## 8. Definition of done

Use the shared contract §12. In short:

- acceptance criteria met;
- builds pass;
- page matrix checked;
- responsive, dark/light, keyboard, reduced motion, no-JS checked;
- performance/a11y/SEO gates checked;
- prose/placeholders/ADRs logged;
- plan status updated;
- handoff written;
- no forbidden path touched.

## 9. Handoff

Use the template in [20-milestone-workflow.md](20-milestone-workflow.md). The next developer should be able to continue without reading your mind or re-running everything.

## 10. If you are stuck

1. Re-read the milestone and the contract.
2. Search the codebase for a similar pattern.
3. Check the ADR log for a prior decision.
4. Reduce the problem to the smallest failing case.
5. If it is still ambiguous, ask with options.
6. Do not guess on prose, dependencies, public URLs or production.
