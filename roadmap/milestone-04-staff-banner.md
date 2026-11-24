# Milestone 04 — Music Staff Banner Engine

| | |
| --- | --- |
| Status | Implemented and revised twice to the owner's visual notes — awaiting sign-off; old V1 banner assets and config kept for rollback |
| Depends on | 02, 03 |
| Blocks | 06, 11, 12, 14 |
| Owner decisions | Visual sign-off; approval to delete the old AI banners |
| Primary files | `website/themes/thewaywardmelody-v2/layouts/_partials/views/staff-banner.html`, `layouts/_shortcodes/banner-image.html`, `assets/js/staffBanner.ts`, `assets/sass/_components.scss` |
| Contract | [shared-contract.md](shared-contract.md) · [STYLES.md](../STYLES.md) |

## 1. Outcome

Every page header is a generated, full-bleed sheet-music staff drawn directly on the page, with no panel, border or background. The stage reserves at least 160px (259px for the 1440px home hero), but the sheet music itself is fixed-size: the same 10px line gap, 64px clef and 25 × 16px noteheads at every viewport and heading height. The five lines dance on two seeded waves, with crests opening the spacing and troughs pinching it. Filled quarter notes follow an 8- or 12-beat grid, with barlines every four beats, rare two-note stacks and properly offset sharps; the artwork fades smoothly around the centre so notes can pass behind the title. The staff draws itself from left to right, notes settle in with per-banner timing, and the home hero plays a seeded pentatonic note on click. It uses the current Faction accent for lines and a muted gold for notes, works in light and dark mode, degrades to a static staff without JavaScript, and respects `prefers-reduced-motion`.

The 80+ AI banner images, the random-image selector and the brittle banner code are removed.

## 2. Why

The current banners are:

- AI-generated, inconsistent in style, and visibly so;
- large and slow;
- selected by a brittle random list in `hugo.toml`;
- visually noisy behind the title;
- unrelated to the Faction accent.

A generated staff is on-brand (the store is called The Wayward Melody), infinitely reusable, tiny, consistent, accessible when done right, and it can react to the page's colour. It also becomes a signature interaction on the home page.

## 3. Scope

### In scope

- A reusable Hugo partial and shortcode.
- A small TypeScript SVG generator/animator.
- Faction-aware styling, light/dark, print.
- Reduced-motion and no-JS fallbacks.
- Optional hover/click sound on the home page hero.
- Replacing every current banner usage.
- Removing the old banner assets and config.
- Tests and visual sign-off.

FUN EXTRAS (either do these now or move them to a later milestone for sure):

- The website has a small catalog of "tiny melodies". (Just really basic, common ones of a few notes that anyone will recognize.)
- Every banner picks one of them at random.
- Each note is now a note from the melody; clicking them in order will play the melody!
- (Just grab small, compressed audio files for about two octaves of the piano from online and use those. Or a friendly bell/twinkle sound if that's better.)

**Decision (M04):** the tiny-melody catalog is deferred to M06, where the home hero is rebuilt. M04 ships seeded pentatonic click-to-play with no audio files, which meets the interaction requirements without introducing licensed assets or extra downloads.

### Out of scope

- Full home page layout (M06).
- Character art (M05).
- A general-purpose animation library.
- Heavy audio files or a music player.

## 4. Component API

Create `layouts/_partials/views/staff-banner.html` with this contract:

```go-html-template
{{ partial "views/staff-banner.html" (dict
  "context"    .
  "title"      (or .Title "The Wayward Melody")
  "subtitle"   ""
  "size"       "m"          # s | m | l | hero
  "density"    1.0          # 0.6 quiet, 1.0 default, 1.4 busy
  "interactive" false       # home hero only
  "seed"       .RelPermalink
  "class"      ""
) }}
```

Rules:

- `context` is the page, used for the Faction theme and title fallback.
- `title` is rendered as real HTML text, never as SVG text.
- `seed` is a string; the client hashes it to a deterministic pseudo-random sequence. The same page looks the same on every load and every build, which avoids flicker and cache churn.
- `interactive` is only true on the home hero. It enables the hover lift and click-to-play sound. There is no visible sound control.
- If `title` is empty, the partial uses the page title; if that is empty, it uses the site title.
- Always include `data-staff-banner`, `data-seed`, `data-density` and `data-interactive`.

Markup:

```html
<header class="staff-banner staff-banner-size-m {{ .class }}"
        data-staff-banner
        data-seed="{{ $seed }}"
        data-density="{{ $density }}"
        data-interactive="{{ $interactive }}">
  <svg class="staff-banner-svg" viewBox="0 0 1600 360"
       preserveAspectRatio="none" aria-hidden="true" focusable="false">
    <!-- a static, decorative staff fallback; JS enhances it -->
  </svg>
  <div class="staff-banner-content">
    <h1 class="staff-banner-title">{{ $title }}</h1>
    {{ with $subtitle }}<p class="staff-banner-subtitle">{{ . }}</p>{{ end }}
  </div>
</header>
```

- The header is full-bleed; the content is centred inside a readable container.
- The static SVG contains five gently curved lines in `currentColor` at low opacity, no notes. It is enough to look intentional without JS.
- The title is the page's only `<h1>`.

## 5. Visual design

### 5.1 Sizes

| Size | Vertical padding | Use |
| --- | --- | --- |
| `s` | `--space-xs` | Narrow taxonomy/utility pages |
| `m` | `--space-s` | Default page header |
| `l` | `--space-m` | Faction roots, library, curriculum |
| `hero` | `clamp(--space-l, 6vw, --space-xxl)` | Home hero only |

The stage is at least `--height-m` (10rem / 160px); the padding above adds the rest. The title and subtitle set the content height, and a wrapped title can still grow the banner. In practice the 1440px home hero is 259 px tall, a section banner is 160 px, the 404 is 160 px, and the 360px hero is 160 px. The artwork is fixed-size and centred in that stage: a taller heading gives it more air, not a bigger staff. A debounced `ResizeObserver` rebuilds after a wrap, font swap or resize.

### 5.2 Staff

- Five lines with a fixed 10px gap. The gap, clef and notes do not read the banner height; only the centre of the stage does.
- The whole staff dances: two seeded sine components move the base, and the same wave widens and narrows the line spacing between 0.45× and 1.55×. Crests explode, troughs pinch, and the peaks line up with the spacing changes. The envelope stays inside the 160px stage.
- The line stays readable as a staff, but it may cross the title; the centre mask and text shadow handle legibility.
- Stroke: 2.4px, `--staff-line`, opacity 0.62, round caps.
- A real clef at the left: SVG Repo's treble (`43378`) or bass (`480290`) path, inlined, at a fixed 64px tall and 0.62 opacity. The seed picks one, with bass about 30 % of the time. It uses the same `--staff-line` colour as the staff.
- Barlines every four beats (two on an 8-beat layout, three on a 12-beat layout), spanning that x's staff height at 0.26 opacity.

### 5.3 Notes

Notes follow a regular beat grid instead of random positions.

- 8 beats below 1200px, 12 beats at 1200px and wider. Barlines fall every 4 beats.
- Every beat when the banner is at least 640px wide and density is at least 0.9; every second beat otherwise, and always on phones. At 1440px the hero has 12 notes and each section has 6; a 360px banner has 4.
- All notes are filled quarter notes. No rests, hollow notes, beams or flags.
- The melodic walk is seeded and stays within ±3 staff steps, so the tune moves in small intervals. Two-note stacks are rare (6 %), three staff half-steps apart (a fourth), and only appear where the staff is open enough for both heads to sit clear.
- A sharp appears on about 10 % of single notes, drawn to the left of the head with clear space; the beat grid leaves room for it even at 280px.
- Stems are 4px wide and 20px long, drawn before the heads and inset 3px into them, so they always attach. Notes never share a beat or overlap.
- Noteheads are 25 × 16px at every viewport. A note's invisible hit area stays within its own beat.
- **Centre fade:** notes may sit behind the title. The whole artwork is masked from full opacity at 22 % of the width to 14 % in the middle (38–62 %), then back. The title adds a layered `--surface` text shadow, so a note behind a letter never breaks it.

### 5.4 Colour

Use inherited custom properties:

```css
.staff-banner {
  --staff-line: var(--accent);
  --staff-glow: var(--gold-300);
}
```

- Staff lines and clef use the Faction accent (`--staff-line`). Every Faction must remain legible.
- Notes use the theme's `--staff-note` token: muted gold (`gold-400` dark, `gold-500` light). The old `--accent-contrast` override is gone; gold is quieter than the Faction accent and stays consistent across themes.
- The title uses the normal heading colour with a layered `--surface` text shadow, not a scrim or a solid box. The SVG mask supplies the smooth centre fade.

### 5.5 Owner revision (2026-11-24)

The owner reviewed the first implementation and asked for seven changes. The implementation follows these, and they supersede the fixed sizes, scrim, centre clearing and sound control described above:

1. Remove the extra background and border; the staff sits directly on the page.
2. The banner is only slightly taller than the text inside. The staff is drawn in the measured pixel box, so it never distorts or scales disproportionally.
3. Make the notes much chunkier, friendlier and more playful: thick short stems, chunky blobs, fewer and bigger notes.
4. Notes may sit behind the title; fade the whole SVG smoothly around the centre and add a clear text shadow.
5. Remove the "Sound on" button. Audio only plays on a note click, and only on the home hero.
6. Use the real SVG Repo treble clef, and alternate in the bass clef sometimes. Both are open source and need no attribution.
7. Make the lines wilder: seeded pinches and explosions in the line spacing.

The first pass reserved a fixed height per size, stretched a 1600×360 SVG behind the text, hid notes from the title band, used a scrim, and shipped a sound toggle. Those choices are gone; the sections above are kept as the original plan, not as the current contract.

### 5.6 Owner revision 2 (2026-11-24)

The owner reviewed the revised banner again and asked for nine more fixes. These supersede the measurements and note system in §5.1–5.5:

1. **Fixed-size sheet music.** The staff no longer reads the banner height. Gap 10px, clef 64px, notehead 25 × 16px and stem 4 × 20px at every size. A taller heading only adds air around the centred artwork.
2. **Twice the heading space.** `.staff-banner` now has `min-height: var(--height-m)` (160px). The hero adds `clamp(--space-l, 6vw, --space-xxl)`, which gives 259px at 1440px. Section and 404 banners are 160px.
3. **Wilder vertical movement.** Two sine waves now use amplitudes of 2.6–3.4 and 0.5–0.9 staff gaps, with the line spacing following the same wave between 0.45× and 1.55×. Crests explode, troughs pinch, and the movement peaks align with those spacing changes.
4. **Quieter note colour.** Notes use the theme's `--staff-note` muted gold, not `--accent-contrast`. The clef uses the same colour and opacity as the staff lines.
5. **Simple notes only.** Filled quarter notes, no rests, hollow notes, beams or flags. Two-note stacks are rare (6 %), three half-steps apart, and only where the staff is open; sharps sit to the left of the head with clear space.
6. **Beat-grid layout.** 8 beats below 1200px, 12 at 1200px and wider. Notes land on every beat when the banner is at least 640px wide and density is ≥0.9; otherwise they land on every second beat (always on phones). Barlines every 4 beats.
7. **No collisions and attached stems.** Notes are spaced by the beat grid, stems are drawn first and inset 3px into the heads, and the hit area stays inside its beat.
8. **Varied reveal timing.** A separate `<seed>:timing` PRNG chooses a 700–1150ms draw, a 480–900ms note window, a 90–200ms base delay and 420–580ms per note, so two banners on one page do not reveal in lockstep.
9. **Clef.** Fixed 64px tall, 0.62 opacity, same colour as the lines.

The older 131/76/80px measurements and the 7–13-note variety list above are kept as history, not as the current contract. The owner-approved removal of the sound control is recorded in [ADR 0006](../docs/adr/0006-staff-banner-click-only-audio.md).

## 6. Generator algorithm

Create `assets/js/staffBanner.ts`.

### 6.1 Seeded randomness

- Hash the seed string to a 32-bit integer (FNV-1a or a small xmur3).
- Use a mulberry32 PRNG. Never use `Math.random()`; the same page must look the same each time.
- All random choices (wave phase, beat layout, melodic steps, rare stacks, sharps and animation timing) come from the seeded PRNG. Timing uses a separate `<seed>:timing` stream so changing a banner's duration does not reshuffle its tune.

### 6.2 Build the staff path

- Sample x from 0 to the measured width in 16px steps; do not assume 1600px.
- `wave(x) = a1*sin(f1*x + p1) + a2*sin(f2*x + p2)`, with `a1` 2.6–3.4 gaps, `a2` 0.5–0.9 gaps, `f1` period 0.45–0.75 of the width and `f2` period 0.18–0.32 of the width.
- `base(x) = height/2 + wave(x)`; `spread(x) = clamp(1 + wave(x)/(a1+a2)*0.55, 0.45, 1.55)`.
- Build a smooth path (`M`/`Q`) per line: `y = base(x) + line*gap*spread(x)`. Use the same wave for all five lines.
- For each note x, compute `stepY(step, x) = base(x) + step/2*gap*spread(x)` so the note sits on the staff, not at a random height.

### 6.3 Build the notes

For each banner:

1. Build the beat layout from the clef end to `width - 20`: 8 beats below 1200px, 12 at 1200px and wider.
2. Choose `noteStep` 1 when the banner is at least 640px wide and density is at least 0.9; otherwise 2 (phones always use 2).
3. Place one note at `start + beat*step + 18px` for every beat index divisible by `noteStep`.
4. Generate the melodic walk in one pass: start within ±2 steps, then move 0–3 steps with a 15 % chance of staying put, clamped to ±3.
5. Build each `<g class="staff-banner-note" data-step="…">` with a filled head, an optional rare second head or sharp, and a stem drawn before the heads. Set the final `translate(x, stepY(step, x))`.

No note types, rests, stems with flags, beams or dots are generated.

Use `document.createElementNS("http://www.w3.org/2000/svg", …)`, not `innerHTML`.

### 6.4 Sound mapping (interactive only)

- Use a pentatonic scale (e.g. C major pentatonic) so any note sounds pleasant.
- Map the staff position to a MIDI note; frequency = `440 * 2^((midi - 69)/12)`.
- Create one `AudioContext` lazily on the first click/keypress.
- Play a short sine/triangle pair with a gain envelope (attack 0.01s, decay 0.4–0.6s, peak ~0.08). No reverb, no files.
- Clicking a note plays it. Hovering only jiggles it.
- There is no visible sound control and no stored preference. This is the owner-approved exception in [ADR 0006](../docs/adr/0006-staff-banner-click-only-audio.md).
- Never autoplay. Never play on page load or scroll.

## 7. Animation

### 7.1 Entrance

- Use one `IntersectionObserver` per banner with `threshold: 0.25`.
- When it first enters, animate once and disconnect.
- Staff: draw from left to right using `stroke-dasharray`/`stroke-dashoffset`, with the path length measured with `getTotalLength()`. Each banner seeds a 700–1150ms draw duration and adds up to 50ms of jitter per line.
- Notes: each note starts at `opacity: 0`, `scale: 0.65`, `translateY: -6px` and animates to `opacity: 1`, `scale: 1`, `translateY: 0` over 420–580ms.
- Delay each note by `90–200ms + (x / width) * 480–900ms + 0–50ms` jitter, so notes follow the line. The ranges are seeded per banner, so two staffs on one page finish at different times.
- Use a spring-like easing (`cubic-bezier(0.34, 1.56, 0.64, 1)`) and a small overshoot. Total entrance ≤ 1.8s.
- Do not animate continuously. No looping shimmer.

### 7.2 Hover

- On a note hover, apply a 1.06 scale and a 2px lift with a 150ms transition. On interactive banners, add a subtle glow.
- On touch, hover does nothing; click still plays.

### 7.3 Reduced motion

If `window.matchMedia("(prefers-reduced-motion: reduce)").matches`:

- build the final SVG immediately;
- no draw, no stagger, no bounce, no hover transform;
- still allow click-to-play sound (explicit gesture). There is no sound-off state to consult; the owner removed the control (ADR 0006).

### 7.4 Visibility and cleanup

- Do not run a `requestAnimationFrame` loop.
- Pause/disconnect observers when the banner is offscreen or the tab is hidden.
- If the banner is removed from the DOM, disconnect its observers and close its audio context.

## 8. No-JS and fallback

- The server-rendered static staff is visible without JS.
- The title and subtitle are real HTML.
- With JS disabled, no notes animate, but the page is complete and readable.
- If the SVG fails to build, leave the static staff and log nothing to the console in production.
- If the browser does not support `IntersectionObserver` or `matchMedia`, show the notes immediately.

## 9. Accessibility

- The SVG is decorative: `aria-hidden="true"` and `focusable="false"`.
- The title is the page's only `<h1>` and remains selectable, searchable and screen-reader accessible.
- Do **not** put note buttons in the tab order. Notes are pointer/touch decorations. The home hero is clickable for pointer users, but there is deliberately no visible sound control and no keyboard equivalent: the owner removed the toggle as UI junk. Nothing is lost without audio, because it is an optional flourish and conveys no information. Do not add autoplay.
- The title must pass 4.5:1 over the staff in both modes. The 14 % centre fade and the layered `--surface` shadow carry the legibility; test the busiest Factions (Puzzlepages magenta and Teachers yellow are the risky ones).
- The lack of a visible sound control is the owner-approved exception in [ADR 0006](../docs/adr/0006-staff-banner-click-only-audio.md); it is not a pattern for other audio.
- No flashing, no rapid motion, no autoplay audio.
- Print: static staff, no animation, title in black on white.

## 10. Performance

- Target: ≤ 12 KB gzip for the staff module, including the PRNG and audio. Result: 5.2 KB gzip for the module (12.1 KB minified); the whole V2 bundle is 10.2 KB gzip.
- One SVG per banner; the current revision keeps the home page at 12 notes on the hero and 6 on each section banner, well below the old note-count caps.
- Build notes in a `DocumentFragment` and append once.
- Limit note groups to the visible width; do not create 200 nodes.
- No external libraries.
- The banner must not be the LCP element; the title text is. Do not preload an image for it.
- Measure the home page before/after with the M11 method.

## 11. Replacing the old banners

1. Add the new partial and module.
2. Make `views/banner-image.html` a thin compatibility wrapper that calls `views/staff-banner.html` with the old parameters mapped to the new API. This keeps M03 templates working during the transition.
3. Update `_shortcodes/banner-image.html` to call the same partial.
4. Update all direct calls in templates:
   - `home.html` (multiple)
   - `section.html`
   - `single.html`
   - `taxonomy.html`
   - `term.html`
   - `library/list.html`
   - any others found by `grep -R "banner-image"`.
5. Replace the home page's old banner calls with the new partial, but keep the section structure until M06.
6. Verify every page with a banner.
7. Remove:
   - the `banners = [...]` list from `website/hugo.toml`;
   - `/static/media/banners/*.webp` (all of them);
   - any JS that reads `data-images` or selects a random banner;
   - the old banner CSS;
   - the old `banner-image` partial/shortcode once nothing references them.
8. Update `STYLES.md` with the staff classes and tokens.
9. Record the deletion in the ADR log only if it is a deviation from the plan; the deletion itself is requested, so a note in the handoff is enough.

Do not delete the old files until the replacement has been reviewed on the page matrix and the owner has approved. Git history is the backup; do not create a separate copy folder.

**Status after implementation (M04):** steps 1–6 and 8–9 are complete. Step 7 is deliberately pending: `params.banners` and `static/media/banners/` belong to the live V1 theme, so they can only be removed with owner sign-off and the M14 cutover.

## 12. Verification

### Automated / build

```bash
cd website
hugo --config hugo.toml,hugo.v2.toml --gc --minify --panicOnWarning --destination ../_gen/m04
```

Check:

```bash
grep -R "params.banners\|banner_art\|/media/banners/" website/themes/thewaywardmelody-v2 website/content website/hugo.toml || true
```

Expected: none.

Result after M04: clean for the V2 theme and content. `website/hugo.toml` still contains `params.banners` because the live V1 theme reads it; remove it with the V1 assets after sign-off, before or at the M14 cutover.

Final second-revision build: V2 exit 0, 966 pages in 25s; V1 exit 0, 966 pages in 17.7s (cached).

### Manual matrix (second owner revision, 2026-11-24)

Checked at 1440px and 360px on the home page (hero and five section banners), the 404, and a two-line library article:

- [x] Fixed-size artwork. The clef measured 64px tall at every banner height; the base line gap is 10px, and noteheads are 25 × 16px geometry (about 24.4 × 16.9px including the −16° rotation). The staff is centred in the stage and does not read the banner height.
- [x] Taller headings do not enlarge the staff. Measured 259px for the 1440px hero, 160px for a section, 160px for the 404, and 160px for a two-line 66px mobile title. The 160px stage is about twice the old 76–80px section/404 height.
- [x] The staff dances. A 54.5px peak-to-trough sample was measured before the final amplitude increase; the final 1440 and 360 presentations show clear peaks and troughs, with the spacing opening at crests and pinching at troughs.
- [x] Simple notes only. Rendered SVGs contain filled ellipses, stems and optional sharps/second heads only; no rests, hollow heads, flags, beams or dots. One rare three-half-step two-head stack was observed on the hero; none in the sections.
- [x] Beat layout. 12 notes on the 1440 hero, 6 per section, 4 at 360px; 3 barlines at 1440 and 2 at 360, every four beats. The beat spacing is 110px at 1440 (low-density sections place notes every 220px) and 60px at 360.
- [x] No head overlaps and every stem attached. Separate notehead boxes do not overlap at 1440 or 360; the rare hero stack is spaced clear, and stems are drawn first and inset into the heads.
- [x] Sharps clear the heads. The sharp sits 9px left of the head and stays clear even at 280px.
- [x] Quieter notes. Notes compute to `gold-400` in dark mode and `gold-500` in light mode; the clef and staff lines use the Faction accent.
- [x] Timing varies per banner. One below-fold banner seeded a 865ms draw, 456ms notes and delays of 363/469/577ms; the timing comes from a separate `<seed>:timing` stream.
- [x] No banner console errors on a fresh reload; only the pre-existing missing-resource 404 and Snipcart locale warning remain. A 360→1440 live resize in the attached hidden tab did not rebuild, so the resize path was not re-verified (see limitations).
- [ ] 768px not checked.
- [ ] Live resize not re-verified in this revision: the attached browser reported `document.hidden`, so its `ResizeObserver`/timer did not run. The debounced code is unchanged from the first revision and was verified then.
- [ ] `prefers-reduced-motion: reduce` not emulated; the final state is implemented in JS and CSS.
- [ ] JavaScript disabled not checked; the static five-line SVG is in the rendered HTML.
- [ ] Print preview not checked; the CSS hides notes, drops the reserved height and removes the title shadow.
- [ ] Audio not re-listened; the click-only, no-toggle behaviour is unchanged and recorded in ADR 0006.
- [ ] Full Faction sweep and CLS not repeated.

## 13. Acceptance criteria

- [x] Every current banner location uses the staff banner. Every V2 template and the `banner-image` content shortcode route through `views/staff-banner.html`.
- [x] The component is reusable through one partial and one shortcode, with no per-page boilerplate.
- [x] The same page produces the same staff and notes on every load and build (seed-based). The timing stream is separate.
- [x] The sheet music keeps a consistent height, clef size, note size and base line gap at every heading height and viewport. Only the deliberate wave spread changes the local spacing.
- [x] Headings reserve about twice the old vertical space: 160px sections/404 and 259px hero at 1440px.
- [x] The staff moves wildly enough to read as dancing, and its crests/troughs align with the spacing explosion/pinch. The final amplitude was reviewed visually but not re-measured numerically.
- [x] Notes are simple filled quarter notes on a regular beat grid; no rests, hollow notes, beams or flags. Two-note stacks are rare and sharps are offset without overlap.
- [x] Barlines mark every four beats; note spacing and stems prevent collisions.
- [x] Notes use the muted `--staff-note` gold, not the Faction accent; the clef matches the line colour and is 64px tall.
- [x] The centre fades smoothly and the title has a clear shadow; notes can pass behind the title without breaking it.
- [x] The staff draws left to right and notes settle in with seeded per-banner timing. One `IntersectionObserver` per banner; the draw and timing were observed.
- [ ] Reduced motion and no-JS fallbacks work. Implemented; not browser-emulated.
- [x] The staff follows the Faction accent and reads in both modes. Dark and light computed colours were checked on a library article; the 1440 and 360 home layouts were viewed.
- [x] The home hero plays a note on click, is user-initiated, has no toggle and never autoplays. Audio output was not listened to. ADR 0006 records the owner's exception.
- [ ] No CLS, no console errors, JS ≤ 12 KB gzip. No banner console errors on a fresh reload; the module is 5.2 KB gzip (12.1 KB minified) and the whole bundle 10.2 KB gzip. CLS is not measured.
- [ ] Old banners, config and code are removed. The old V2 banner partials are gone; V1 assets and `params.banners` await owner approval and the M14 cutover.
- [ ] Owner visual sign-off. Pending.

## 14. Risks and rollback

- **Risk:** generated staff looks like noise. Mitigation: seeded waves, a regular beat grid, notes snapped to staff steps, simple filled heads and a fixed clef; review the style tile and page matrix before rollout.
- **Risk:** title contrast fails on bright Factions. Mitigation: 14 % centre fade + layered `--surface` shadow; test every Faction.
- **Risk:** too many notes on mobile. Mitigation: 4 notes, every second beat, a 64px clef and fixed 25px heads; the stage is only 160px tall.
- **Risk:** the wild wave pushes a stem past the 160px stage at an extreme. Mitigation: the combined wave is capped at roughly 43px and the staff envelope fits; the rare chord at an extreme may clip a few pixels. Check the page matrix before sign-off.
- **Risk:** the doubled stage adds too much empty space on short section heads. Mitigation: it is the owner's requested two-times height; the staff stays centred and the hero has more air than sections.
- **Risk:** notes clutter a long mobile title. Mitigation: centre fade + shadow; the clef is allowed to sit behind the first letter as background texture. If it still reads badly, skip the clef below 480px.
- **Risk:** audio is annoying or inaccessible. Mitigation: click only, no autoplay, no visible control. The trade-off is that keyboard users cannot trigger a note; nothing is lost without sound.
- **Rollback:** keep the old banner partials and images until sign-off. Revert the wrapper to the old partial in one commit. After deletion, Git history is the backup.

## 15. Handoff notes

```markdown
## Handoff — M04 (second owner revision)
- Files added: `assets/js/staffBanner.ts`; `docs/adr/0006-staff-banner-click-only-audio.md`.
- Files changed: `views/staff-banner.html`, `layouts/_shortcodes/banner-image.html`, `assets/js/index.ts`, `assets/sass/_components.scss`, `_base.scss`, `_motion.scss`, `_print.scss`, every V2 page layout with a banner (`home`, `section`, `single`, `taxonomy`, `term`, `library/list`, `search/single`, `404`, `styleguide`), STYLES.md, docs/placeholders.md, docs/editorial/prose-log.md, docs/adr/README.md, this milestone.
- Old files deleted: `views/banner-image.html` and `views/staff-lines.html` (the M03 wrapper and static shell). The `banner-image` shortcode stays as the content-facing name.
- Owner revision 2: fixed-size staff (10px base gap, 64px clef, 25 × 16px heads, 4 × 20px stems); 160px stage with a 259px desktop hero; wilder seeded waves whose peaks align with spacing pinch/explode; muted gold notes; filled quarter notes on an 8/12-beat grid with barlines every four beats; rare stacks and properly offset sharps; seeded per-banner reveal timing.
- Heights measured: 259px hero at 1440, 160px section and 404, 160px two-line 66px mobile article; `viewBox` matched each measured box.
- Notes measured: 12 on the 1440 hero, 6 per 1440 section, 4 at 360; 3 barlines at 1440, 2 at 360. Separate notes do not overlap at 1440 or 360; the rare hero stack is spaced clear; stems inset into heads. Clef 64px tall.
- Colours: notes `gold-400` dark and `gold-500` light; clef and staff lines the Faction accent. The note token is inherited from `_themes.scss`; no `--accent-contrast` override remains.
- Audio: no visible control; click-only on the home hero, no autoplay. Owner-approved exception in ADR 0006; audio was not re-listened to.
- Checks run: V2 build exit 0 (966 pages, 25s), V1 build exit 0 (966 pages, 17.7s cached), 1440 and 360 home visuals, 360 404 and two-line article DOM measurements, dark/light computed colours, console clean on a fresh reload except the pre-existing missing-resource 404 and Snipcart locale warning, and a below-fold reveal timing sample (865ms draw, 456ms notes, 363–577ms delays).
- JS size: 5.2 KB gzip / 12.1 KB minified for `staffBanner.ts`; whole V2 bundle 10.2 KB gzip.
- Checks not run and why: 768px viewport; live 360↔1440 resize in this revision (the attached browser reported `document.hidden`, so the debounced observer did not run); reduced-motion emulation; a JS-disabled browser; print preview; an audible sound test; a full Faction contrast sweep; CLS.
- Old V1 banner assets and `params.banners` remain intentionally: the live theme still uses them; deletion needs owner sign-off and the M14 cutover.
- Owner sign-off: pending. Next milestone not ready until then; the engine and API are ready for M06.
```
