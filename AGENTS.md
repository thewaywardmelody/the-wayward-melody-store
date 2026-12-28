# AGENTS.md

Master index for agents working in this repository. Read the [shared contract](roadmap/shared-contract.md) first; it overrides every other document except a direct instruction from the owner.

## Required reading

| Document | Read it when |
| --- | --- |
| [Shared contract](roadmap/shared-contract.md) | Before touching anything. Non-negotiable rules and architecture. |
| [Start here](docs/agents/00-start-here.md) | First session in this repo. Reading order, escalation, stop conditions. |
| [Repository map & permissions](docs/agents/10-repository-map.md) | Before opening files. What exists, what is forbidden, what commands to run. |
| [Milestone workflow](docs/agents/20-milestone-workflow.md) | Before starting a milestone. How to plan, implement, verify and hand off. |
| [Code conventions](docs/agents/30-code-conventions.md) | Before writing Hugo, SCSS, TypeScript, HTML or data files. |
| [Writing & editing](docs/agents/40-writing-and-editing.md) | Before changing any visible text. Permission gates and the prose log. |
| [Verification](docs/agents/50-verification.md) | Before claiming a task is done. Commands, page matrix, quality gates. |
| [Visual review](docs/agents/80-visual-review.md) | Before any style, layout or "sweep" change. Ownership, variants, evidence. |
| [Decisions & ADRs](docs/agents/60-decisions-and-adrs.md) | Before deviating, adding tooling, changing architecture or public URLs. |
| [Placeholders & assets](docs/agents/70-placeholders-and-assets.md) | When an image, illustration, font or missing sentence is required. |

## Project references

| Document | What it is |
| --- | --- |
| The plan | The only plan is `ecosystem/plan/README.md` in the root repository. The finished V2 milestones are under the git tag `before-the-new-plan`. |
| [Style guide](STYLES.md) | Enforced visual system. |
| [Voice guide](VOICE.md) | Enforced writing system. |
| [Launch sign-off](docs/qa/launch-signoff.md) | The single owner checklist for launch, content, commerce, accessibility and post-launch decisions. |
| [Launch checklist](docs/qa/launch-checklist.md) | The repository build, route, link and quality record for the V2 cutover. |
| [ADR index](docs/adr/README.md) | Recorded decisions and the ADR template. |
| [Prose change log](docs/editorial/prose-log.md) | Log of every agent-written or agent-edited sentence. |
| [Store filtering plan](docs/store-filtering-plan.md) | Proposal for browsing/filtering all products; not implemented. |

## The one-paragraph version

Never touch `/private/`; never modify `../products/`; never add a dependency or rewrite the owner's prose without explicit permission. The V2 theme is the site default; keep the old theme for rollback until the owner signs off. Verify with a real Hugo build, update the launch sign-off and the prose log, and hand off with an honest list of what was and was not checked.
