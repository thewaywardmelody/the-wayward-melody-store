# ADR 0018 — Staff-banner sound gets a visible mute control

- **Status:** Accepted
- **Date:** 2026-11-25
- **Decision owner:** Tiamo Pastoor (M12 milestone requirement)
- **Milestone:** M12
- **Supersedes:** [ADR 0006](0006-staff-banner-click-only-audio.md)
- **Related:** [M12](../../roadmap/milestone-12-accessibility.md), [shared contract](../../roadmap/shared-contract.md) §8, `website/themes/thewaywardmelody-v2/assets/js/staff-banner.ts`

## Context

M04 added an optional flourish: clicking a note on the home hero plays a short tone. The owner removed the "Sound on" button as visual clutter and ADR 0006 recorded that exception.

Two binding rules now conflict with that exception:

1. The shared contract §8 requires sound to have a visible mute/stop control.
2. M12 lists "Staff notes are not keyboard controls" as a known issue and requires "one accessible sound control; notes stay decorative".

The contract wins over an old ADR, and M12 is the owner's later, explicit instruction. M12 also targets WCAG 2.2 AA, where an audio control needs a visible, keyboard-operable path.

## Decision

The home hero has **one visible sound control**:

1. A real `<button>` whose visible text is `Sound on` when sound is enabled and `Sound off` when muted.
2. `aria-pressed="true"` means sound is enabled. The accessible name comes from the visible state text; there is no separate `aria-label` that could disagree with it.
3. Sound is enabled by default, but no audio plays until a note is clicked. Turning the control off makes note clicks silent.
4. The notes remain decorative: the staff SVG is `aria-hidden="true"`, the notes have no tab stops and no accessible name implying a player.
5. The button is at least 44×44 px, uses existing tokens, and is hidden in print and when JavaScript is unavailable. Without JavaScript the notes cannot play, so the control would be dead.
6. No preference is stored; a reload returns to the default.

This supersedes ADR 0006. The rest of ADR 0006's reasoning (short, low, user-initiated tones; no autoplay) still applies.

## Consequences

### Positive

- The contract's visible-control rule is met for the only audio feature in the theme.
- Keyboard and switch users can mute the hero without touching the staff.
- The control is visible in both colour modes and uses the existing button language.

### Negative / costs

- The hero gains one small button, which the owner previously removed as clutter.
- Keyboard users can mute but still cannot trigger individual notes; the notes are decoration, not an instrument.
- There is no persisted preference, so the default returns on every page load.

### Risks

- A future feature could treat this as permission to add audio without a control. Do not; this ADR covers the hero flourish only.
- If the audio becomes informative or longer, the control must stay and a transcript or alternative may be required.

## Alternatives considered

| Alternative | Why not |
| --- | --- |
| Keep ADR 0006 (no control) | Fails contract §8 and M12's acceptance criteria. |
| Remove the audio entirely | Loses an owner-approved flourish; the click interaction still works without sound. |
| Default to muted | Safer for surprise, but changes the M04 behaviour more than needed; clicking a note is already an explicit gesture. |
| Hidden keyboard shortcut | Less discoverable than a visible control and still lacks a visible mute. |
| Store the preference | Adds state the owner did not ask for and another failure mode. |

## Rollback

Remove `[data-staff-sound]` from `views/staff-banner.html`, delete the `setSound` block and the `soundOn` guard in `staff-banner.ts`, and mark this ADR superseded by a new one. The visual staff and note engine do not depend on the audio path.

## Implementation notes

- `layouts/_partials/views/staff-banner.html` renders the button only when `interactive` is true (the home hero).
- `assets/js/staff-banner.ts` owns the pressed state, visible state text and the mute guard around `play()`.
- `assets/sass/_components.scss` styles `.staff-banner-sound` and hides it under `html:not(.js)`; `_print.scss` hides it in print.
- Verification: with JavaScript enabled the button read `Sound on`/`true`, then `Sound off`/`false`, then `Sound on`/`true` after a second activation. With JavaScript disabled its computed display is `none`. The tone itself was not listened to.
