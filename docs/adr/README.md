# Architectural Decision Records

Short, dated records of decisions the owner may want to revisit. They explain **why** a choice was made, what it costs, and how to undo it.

The process and triggers are in [docs/agents/60-decisions-and-adrs.md](../agents/60-decisions-and-adrs.md). The template is [0000-template.md](0000-template.md).

## Statuses

- **Proposed** — written, awaiting owner approval.
- **Accepted** — approved and implemented (or in progress).
- **Rejected** — considered and declined; keep the reasoning.
- **Superseded by ADR NNNN** — replaced; keep the history.
- **Deprecated** — no longer relevant.

## Index

| ADR | Title | Status | Date | Owner gate |
| --- | --- | --- | --- | --- |
| — | No decisions recorded yet | — | — | — |

The plan's expected decisions (D1–D5) are listed in the [decision log](../agents/60-decisions-and-adrs.md#6-decision-log). Do not pre-fill an ADR with a decision the owner has not made; create it as **Proposed** with options and a recommendation.

## Rules

- One decision per ADR.
- Number sequentially; never reuse or delete.
- An accepted ADR is not edited to change the decision; write a new one and supersede it.
- Record the ADR number in the milestone handoff.
- Do not use an ADR to expand a milestone's scope.
- If no decision is recorded, the default is **no** for new dependencies, new prose beyond the milestone, and production changes.
