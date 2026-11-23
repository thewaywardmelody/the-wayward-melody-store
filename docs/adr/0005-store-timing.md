# ADR 0005 — Store stays closed during the V2 build

- **Status:** Accepted (interim; final cutover decided in M13/M14)
- **Date:** 2026-11-23
- **Decision owner:** Tiamo Pastoor
- **Milestone:** M01 (revisited in M13 and M14)
- **Related:** [M01 D5](../../roadmap/milestone-01-foundations.md#d5--store-timing), [M13](../../roadmap/milestone-13-store-snipcart.md), [placeholders](../placeholders.md)

## Context

The live site shows a "store is currently closed" notice: "We're migrating to an ambitious new version. You can browse but not buy." The V2 rebuild runs beside the live theme until M14, and the shared contract forbids production changes without explicit authorization.

The baseline found that product buy buttons are still active (`disabled: false`) while the notice says the store is closed. Snipcart's mode and live/test status cannot be determined from the repository; no order was placed and no dashboard was consulted.

## Decision

For the duration of the V2 build:

1. **Keep the closed notice and the current store behaviour.** Do not remove or rewrite the notice before M13.
2. **Set no reopening date.** The owner has not chosen one; do not invent urgency or a date in copy.
3. **No live transaction, no Snipcart setting change, no production deploy** as part of M01.
4. **Defer the final decision** — Snipcart test mode, the exact reopening date and the production cutover — to M13/M14, recorded in a new or superseding ADR.
5. **Record the button/notice mismatch** as a known issue for M13: either the buttons are intentionally usable in test mode, or they should be disabled while the notice is shown. The owner decides then.

## Consequences

### Positive

- No risk to live orders, payment settings or customer data during the rebuild.
- Copy stays truthful without inventing a deadline.
- The V2 work can proceed without touching production.

### Negative / costs

- Customers can browse but not buy for the whole rebuild; revenue stays paused.
- The mismatch between "closed" copy and active buy buttons remains until M13.
- The reopening depends on M13/M14 being finished; there is no partial reopen.

### Risks

- If the store reopens earlier than M14, the V2 plan and the banner copy must be updated together.
- Snipcart test mode can mask a broken live checkout; M13 must include one real test transaction with the owner present.

## Alternatives considered

| Alternative | Why not |
| --- | --- |
| Reopen sales now | Requires production/store changes and a tested checkout; the V2 theme is not ready. |
| Set a target date now | The owner has not chosen one; a fake deadline would violate the voice rules. |
| Remove the notice | Would imply the store is open while checkout is unverified. |
| Disable all buy buttons now | A live-site behaviour change outside M01's scope; recorded for M13. |

## Rollback

Removing the notice and reopening is a content and Snipcart-mode change, owned by M13/M14. No code in M01 depends on this decision, and no data is migrated.

## Implementation notes

- M13: confirm Snipcart test mode, decide the button behaviour while closed, run one test transaction with the owner, and replace `store-reopen-copy` in `docs/placeholders.md`.
- M14: remove the notice, switch the production theme, and record the cutover in a superseding ADR.
- The notice text is owner copy; do not rewrite it.

## Owner approval

- Approved by: Tiamo Pastoor
- Date: 2026-11-23
- Notes: Keep the closed banner, no date yet. Snipcart and cutover decisions stay in M13/M14.
