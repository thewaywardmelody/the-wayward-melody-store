# ADR 0006 — Staff-banner audio is click-only with no visible mute control

- **Status:** Superseded by [ADR 0018](0018-staff-banner-sound-control.md) (M12, 2026-11-25)
- **Date:** 2026-11-24
- **Decision owner:** Tiamo Pastoor
- **Milestone:** M04
- **Related:** [M04](../../roadmap/milestone-04-staff-banner.md), [shared contract](../../roadmap/shared-contract.md), `website/themes/thewaywardmelody-v2/assets/js/staffBanner.ts`

## Context

The shared contract requires any audio to have a visible mute or stop control. Milestone 04 adds an optional flourish: clicking a note on the home hero plays a short, seeded pentatonic tone.

During the owner's visual review, the "Sound on" control was removed as UI clutter. The owner then confirmed that the hero should stay click-only: no toggle, no visible mute/stop control, no stored preference. Audio still requires an explicit click and never autoplays. This is a direct owner instruction, not an agent default, so the contract exception needs to be recorded rather than silently ignored.

## Decision

The staff banner has **no visible sound control**.

1. Only the home hero sets `data-interactive="true"`; all other banners are silent.
2. A click on a hero note is the only way audio starts. There is no autoplay, scroll trigger or keyboard shortcut.
3. No preference is stored, and there is no "sound off" state to persist.
4. Each tone is short (gain envelope ends at 0.55 s), low in the mix (peak gain 0.08), and conveys no information.
5. The notes stay decorative: `aria-hidden="true"`, no tab stops and no accessible name that implies an audio player.
6. This ADR records the exception; the shared contract's control requirement still applies to every other audio feature.

## Consequences

### Positive

- The banner stays visually clean and the title remains the only focus.
- No extra button, state machine or `localStorage` failure mode.
- Audio cannot surprise a visitor: a pointer click is required.

### Negative / costs

- Keyboard-only visitors cannot trigger the optional tone.
- The shared contract's visible-control rule is not met for this one flourish. M12 must treat this as an accepted exception, not an oversight.
- Anyone who dislikes the sound cannot turn it off globally; they can simply not click the staff.

### Risks

- A future page or feature could copy the pattern and add audio without a control. Do not reuse this ADR as a general exemption.
- If the audio becomes informative, longer, or automatic, this decision is invalid and a visible control (or removal) is required.
- Browser autoplay policies may still block the first tone; that is acceptable and must not be worked around.

## Alternatives considered

| Alternative | Why not |
| --- | --- |
| Keep a visible "Sound on/off" button | The owner removed it as UI clutter; the interaction is optional. |
| Remove audio entirely | The owner wants the hero click flourish; it is user-initiated and short. |
| Add a keyboard shortcut without a visible control | Hidden shortcuts are harder to discover than the removed button and still lack a visible mute. |
| Store a sound preference | Adds state and a control surface the owner explicitly rejected. |

## Rollback

Restore the button markup and the toggle/preference code from Git history, or delete the click handler and `AudioContext` code to make the banner silent. The visual staff and note engine do not depend on audio.

## Implementation notes

- `assets/js/staffBanner.ts`: `AudioContext` is created lazily inside the click handler; it is closed when the banner is removed.
- `layouts/_partials/views/staff-banner.html`: no sound button; `data-interactive` is true only for the home hero.
- `STYLES.md` §8.5 and the M04 handoff reference this ADR.
- Verification: click-to-play was checked by observing the handler construct an `AudioContext`; the output itself was not listened to.

## Owner approval

- Approved by: Tiamo Pastoor
- Date: 2026-11-24
- Notes: "Remove the sound button." Audio only on a hero-note click; no visible mute/stop control.
