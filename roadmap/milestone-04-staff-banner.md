# Milestone 04 — Music Staff Banner Engine

| | |
| --- | --- |
| Status | Implemented and revised five times to the owner's visual notes — awaiting sign-off; old V1 banner assets and config kept for rollback |
| Depends on | 02, 03 |
| Blocks | 06, 11, 12, 14 |
| Owner decisions | Visual sign-off; approval to delete the old AI banners |
| Primary files | `website/themes/thewaywardmelody-v2/layouts/_partials/views/staff-banner.html`, `layouts/_shortcodes/banner-image.html`, `assets/js/staffBanner.ts`, `assets/sass/_components.scss` |
| Contract | [shared-contract.md](shared-contract.md) · [STYLES.md](../STYLES.md) |

## 1. Outcome

Every page header is a generated, full-bleed sheet-music staff drawn directly on the page, with no panel, border or background. The stage reserves at least 160px (259px for the 1440px home hero), but the sheet music itself is fixed-size: the same 13px line gap, 64px treble clef, 32px bass clef and 25 × 16px noteheads at every viewport and heading height, with the local spacing breathing between 8 and 18px. The five lines dance on a seeded sine whose period count grows slowly by width — one full period on phones, two on medium screens, three at 1024–2199px, four at 2200–3399px and five at 3400px+; 1920 keeps three. One period is exactly two measures, so barlines fall on neutral crossings. The vertical wave owns one crest or trough per measure; the line spacing has a separate seeded phase, so it still pinches and explodes once per period but not necessarily on those peaks. A 40px envelope keeps the thicker staff inside the stage. Filled quarter notes follow the two-measure grid with seeded rhythmic gaps, barlines every four beats, dots, rare two-note stacks and properly offset sharps. The notes are sparser than revision 4, and a rare single flag or a beam joining two adjacent notes adds punctuation; heads lean and the figures sway slightly, with stems buried in the head so down-stem notes stay attached. A thicker text halo replaces the old centre fade. The staff draws from either side depending on its seed, notes settle in with per-banner timing, and the home hero plays a seeded pentatonic note on click. Staff lines, clefs and notes are a brighter ink than the page in dark mode (and a darker ink in light mode), use the 2px border token for their stroke, degrade to a fixed-size static staff without JavaScript, and respect `prefers-reduced-motion`. The surrounding theme uses the deeper B/A surface blend recorded in STYLES.md §3 and ADR 0002's addendum.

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
  <svg class="staff-banner-svg" viewBox="0 0 1600 160"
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

- Five lines with a fixed 10px gap. The gap, clefs and notes do not read the banner height; only the centre of the stage does.
- The whole staff dances on exactly the planned number of sine periods. The phase is locked so every barline lands on a neutral crossing and each measure owns one crest or trough; a slow amplitude breath varies the crest heights without adding direction changes, and a seeded tilt lets the ends sit up to 22px above or below centre while the curve passes through the middle of the stage at its horizontal centre. The line spacing follows the wave between 0.5× and 1.5×, so crests explode the staff, troughs pinch it and the peaks line up with those spacing changes.
- A hard 46px envelope keeps the outer lines at 76px, a 64px treble clef at 78px and every notehead and stem inside the 80px half-stage. Stems steer inward when a crest would otherwise push them through the edge; measured margins after revision 4 were at least 8.5px at 360, 4.1px at 768 and 6.4px at 1920.
- The line stays readable as a staff and may cross the title. There is no fade or mask; a tight surface-coloured text halo cuts each letter clear.
- Stroke: 2.4px, `--staff-line`, opacity 0.62, round caps.
- A real clef at the left: SVG Repo's treble (`43378`) or bass (`480290`) path, inlined, at 0.62 opacity. The seed picks one, with bass about 30 % of the time. It uses the same `--staff-line` colour as the staff. The treble is 64px tall; the bass is 32px, its proper relative size.
- Barlines every four beats, two per sine period (2 at 360, 4 at 768, 6 at 1440, 8 at 1920), spanning that x's staff height at 0.26 opacity. Because the wave is phase-locked, each barline is a neutral crossing.

### 5.3 Notes

Notes follow a regular beat grid instead of random positions.

- The period count is the width goal: one period below 640px, two at 640–1023px, three at 1024–1599px, four at 1600–2199px and five at 2200px+. One period is two measures, so the grid is 8 beats / 2 bars below 640px, 16 / 4 at 640–1023px, 24 / 6 at 1024–1599px, 32 / 8 at 1600–2199px and 40 / 10 at 2200px+. The grid spans the full stage, which puts the clef inside the first measure.
- Every beat when a beat is at least 34px; every second beat otherwise. A seeded rhythm then drops a few beats: about 18 % of a busy line and 35 % of a quiet one, never adjacent, with no drops when fewer than eight candidates remain. The first candidate is the first beat whose notehead clears the clef, so the grid and barlines stay anchored to the stage. The gaps differ per banner, so the notes breathe instead of marching.
- After revision 4: 14–18 notes at 1440px (hero 18, sections 14), 8–11 at 768px, 5–6 at 360px and 19–25 at 1920px; barlines 2/4/6/8. Note x-positions remain exact beat multiples plus the fixed 16px offset.
- All notes are filled quarter notes. No rests, hollow notes, beams or flags.
- The melodic walk is seeded and stays within ±3 staff steps, so the tune moves in small intervals. Dots appear on about 14 % of singles. Two-note stacks appear on about 10 % where the staff is open enough, three staff half-steps apart (a fourth), with clear air between the heads.
- A sharp appears on about 12 % of single notes where the note spacing is at least 50px, drawn to the left of the head with clear space.
- Stems are 4px wide and 16–25px long, drawn before the heads and started at the outer head's centre line (not inset 3px at a corner), so they always attach even when the head leans. Heads rotate between -22° and -9°; the whole figure sways ±4° around the head centre, keeping the pitch position fixed. Stems normally follow the note's staff position, but at a wild crest the generator picks the side with room. Notes never share a beat or overlap.
- Noteheads are 25 × 16px at every viewport. A note's invisible hit area stays within its own beat.
- **No centre fade:** notes may sit behind the title. The title and subtitle carry an eight-direction `--surface` outline plus a 12px surface glow; the title outline is now 0.12em cardinal / 0.09em diagonal (twice the previous stroke) and the subtitle 3px / 2px, so a note behind a letter never breaks it and the staff stays visible right up to the glyphs.

### 5.4 Colour

Use inherited custom properties:

The tokens live in `_themes.scss`, so each Faction's surface hue tints the staff:

```css
--staff-line: oklch(calc(var(--dark-surface-l) - 9%) var(--dark-surface-chroma) var(--surface-hue));
--staff-note: var(--staff-line);
```

Light mode uses `oklch(calc(var(--light-surface-l) - 16%) var(--light-surface-chroma) var(--surface-hue))`. There is no `.staff-banner` accent override.

- Staff lines, clefs and notes are the page surface pushed darker, so they read as a quieter shade of the page rather than a second accent. Notes attract no more attention than the lines.
- Measured: `oklch(0.11 0.04 60)` on the dark surface `oklch(0.20 0.04 60)`; `oklch(0.79 0.03 60)` on the light surface `oklch(0.95 0.03 60)`.
- The title uses the normal heading colour with the thicker eight-direction `--surface` outline plus a 12px glow, not a scrim, box or mask.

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

### 5.7 Owner revision 3 (2026-11-24)

The owner reviewed revision 2 and rejected the flattened third pass: the staff had become too straight, the notes too evenly spaced, and “start anywhere” had been misread as horizontal. This revision supersedes the wave, note spacing, clef sizes, mask and fallback in §5.1–5.6:

1. **Wild swing restored.** The staff is a serious sine again: a dominant long wave plus a small second component, phase-warped and tilted, with a 42px envelope and line spacing from 0.5× to 1.5×. Crests explode, troughs pinch, and every banner traces a different curve. The horizontal shift added in revision 2 is removed; “start anywhere” is vertical.
2. **Vertical entry/exit offset.** A seeded tilt moves the staff up to 22px at the left and right boundaries, independent of the wave, so a banner can begin high and leave low. The tilt is zero at the horizontal centre, so the curve still passes behind the middle of the heading. Measured ends: one 160px section starts at y=41.9 and ends at y=103.8 around a centre of 80.
3. **Bass clef halved.** Treble stays 64px; bass is 32px (measured 32.3px). Both use the line colour and 0.62 opacity.
4. **Centre fade removed.** There is no mask and no opacity dip. The title uses a tight surface halo (eight outline directions plus a 12px glow); the subtitle uses the same idea at a smaller radius.
5. **Rhythm and flare.** Two, three or four bars (8/12/16 beats), notes on every beat when there is room, and a seeded rhythm that drops a few non-adjacent beats to break the metronome. Quiet banners drop more; phones keep all four. Dots, sharps, occasional stacks and 16–25px stems add visual variation.
6. **No clipping.** The wave envelope plus inward-steered stems keep lines, clefs and notes inside the 160px stage at every tested width. The no-JS fallback is a fixed 160px band with the same 10px gap, not a stretched 1600 × 360 drawing.
7. **Reveal direction.** A seeded flag draws about half the staffs right to left and the rest left to right; note delays follow the same direction.

### 5.8 Owner revision 4 (2026-11-24)

The owner asked for consistent variation, quieter colour, more playful notes, further extremes and a faster development loop. This supersedes the wave, note colour, stem attachment and dev workflow above:

1. **Period count is a width goal.** Exactly one full sine period on phones, two on medium screens, three at 1024–1599px, four at 1600–2199px and five at 2200px+. One period is two measures, so the beat grid is 8/16/24/32/40 beats and barlines fall at 2/4/6/8/10 per banner. There is no "deviate every N px" timer.
2. **One pinch and one explosion per period.** The wave is phase-locked to the measure grid: barlines are neutral crossings, each measure owns one crest or trough, and the un-tilted wave drives the 0.5×–1.5× line spacing. A slow amplitude breath varies the crest heights without adding extra waves. The beat grid spans the full stage, so the clef sits inside the first measure.
3. **Surface-derived colour.** Staff lines, clefs and notes use the page surface pushed darker, not the Faction accent or gold. Dark: 0.11 L on a 0.20 L surface; light: 0.79 L on a 0.95 L surface. The `.staff-banner` accent override is gone.
4. **Playful notes.** Heads lean between -22° and -9° and the whole figure sways ±4° around the head centre, while the pitch position stays fixed. Stems start at the outer head's centre line, which fixes the visible gap on down-stem notes.
5. **Further extremes.** The envelope is now 46px (up from 42); outer lines reach 76px, the treble clef 78px, and measured margins stay inside the 160px stage (8.5px at 360, 4.1px at 768, 6.4px at 1920). The ends still enter/leave up to 22px off-centre.
6. **Thicker title stroke.** The eight-direction surface outline is doubled to 0.12em cardinal / 0.09em diagonal; the subtitle uses 3px / 2px.
7. **Filtered dev builds.** `scripts/dev.sh` generates a temporary Hugo segment and renders only the named page(s), with `--renderToMemory` and fast render on. A single product built in 793 ms (2 pages, 48 images); an asset edit rebuilt in 2.3 s. The full 966-page gate remains for final checks only.

### 5.9 Owner revision 5 (2026-11-24)

The owner asked for calmer wide-screen waves, a thicker and more open staff, a randomized pinch/explode phase, fewer notes with rare flags/beams, token-matched line thickness, a brighter staff and a darker B/A page. This supersedes the period thresholds, staff geometry, phase, note density, stroke and colour in §5.1–5.8:

1. **Slower period growth.** 1920 keeps three periods now; four starts at 2200 and five at 3400. The beat grid is 8/16/24/32/40 and barlines are 2/4/6/8/10. The 40px envelope (down from 46) also calms the wave.
2. **Thicker fixed staff.** The base gap is 13px (was 10); local spacing is 0.62×–1.38×, so the tightest pinch is still 8px (was 5px) and the widest is 18px. The full block is 32.2–71.8px instead of 10–60px. Noteheads stay 25 × 16px and stems 16–25px, so nothing grows with the heading or crowds on phones.
3. **Independent spread phase.** The vertical wave keeps its half-period phase for neutral barlines, but spacing now uses `spreadPhase = rng() * TAU`. It still pinches and explodes once per period, but the extremes can fall on a crest, trough, crossing or anywhere between.
4. **Fewer notes.** Wide stages (≥1024px) drop 42 % of candidate beats, medium stages 22 %, with 10 % more for quiet banners and 5 % fewer for busy ones. Never adjacent, and no drops below eight candidates. Measured: 12–14 at 1440 and 1920, 12–13 at 1024, 9–10 at 768, 5–6 at 360, 17–18 at 2560.
5. **Rare flags and beams.** About 9 % of eligible single notes get a small flag. At most one beam per banner joins two adjacent one-beat notes with the same stem direction (18 % per eligible pair); a beamed flag is removed. Across six 1440 banners: 6 flags and 2 beams.
6. **Token stroke.** `--staff-stroke: var(--border-width)` is 2px in both modes. The generated staff, barlines, static fallback and flags use it; the old 2.4px staff stroke is gone.
7. **Brighter staff, darker page.** Dark staff is `+18 %` L (35.5 % on a 17.5 % page) with 1.2× surface chroma; light mode stays darker (`-24 %`, 70.5 % on 94.5 %) because a lighter line would disappear. The B/A palette blend is recorded in STYLES.md §3. Measured contrasts: text 15.31–15.97:1, muted 8.33–10.19:1, accent 5.48–13.62:1, action 5.01–7.95:1; the staff is decorative at 1.69:1 dark / 2.23:1 light.

## 6. Generator algorithm

Create `assets/js/staffBanner.ts`.

### 6.1 Seeded randomness

- Hash the seed string to a 32-bit integer (FNV-1a or a small xmur3).
- Use a mulberry32 PRNG. Never use `Math.random()`; the same page must look the same each time.
- All random choices (period plan, vertical phase, independent spread phase, tilt, amplitude, breath, beat layout, melodic steps, rare stacks, sharps, flags and animation timing) come from the seeded PRNG. Timing uses a separate `<seed>:timing` stream and beams use `<seed>:beams`, so changing a banner's duration or beam choice does not reshuffle its tune.

### 6.2 Build the staff path

- Sample x from 0 to the measured width in 16px steps; do not assume 1600px.
- `periods` is 1/2/3/4/5 by width: 640/1024/2200/3400 thresholds, so 1920 gets three; `beats = periods*8`, so one period is two four-beat measures.
- `wave(x) = amplitude * (1 + breathe*sin(breatheFreq*x + breathePhase)) * sin(TAU*periods*x/width + phase)`, with `amplitude` 3.0–3.9 gaps, `breathe` 8–18 % at 1.2–2.4 periods, and `phase` 0 or π. The phase lock puts every barline on a zero crossing. There is no second component and no phase warp, so there are exactly `periods` crests and troughs.
- `tilt` is seeded ±7–22px. Normalise the un-tilted wave to fill `waveCap = maxWave - |tilt|`, where `maxWave` is at most 40px, then `offset(x) = waveAt(x) + tilt*(2x/width - 1)` and `base(x) = height/2 + offset(x)`. The tilt is zero at the horizontal centre.
- `spread(x) = 1 + sin(TAU*periods*x/width + spreadPhase) * 0.38`, with a separately seeded `spreadPhase`. It still pinches and explodes once per period, but its extremes are free of the vertical crest/trough. Gap and note placement use the same spread function.
- Build a smooth path (`M`/`Q`) per line from x=0 to the measured width: `y = base(x) + line*gap*spread(x)`. Use the same curve for all five lines.
- For each note x, compute `stepY(step, x) = base(x) + step/2*gap*spread(x)` so the note sits on the staff, not at a random height.

### 6.3 Build the notes

For each banner:

1. Build the beat layout across the full stage: `beat = width / (periods*8)`. Barlines fall every fourth beat; the clef sits inside the first measure.
2. Choose `noteStep` 1 when a beat is at least 34px; otherwise 2.
3. Start candidates at the first beat whose notehead clears the clef (`ceil((clefEnd + 2.5) / beat)`) and take every `noteStep`th beat after that. Drop a seeded target number of candidates (42 % wide / 22 % medium, plus 10 % quiet or minus 5 % busy), never adjacent, keeping the first and last; lines with fewer than 8 candidates keep all. Remaining notes land at `beatIndex*beat + 16`, so the grid and barlines stay anchored to the stage.
4. Generate the melodic walk in one pass: start within ±2 steps, then move 0–3 steps with a 15 % chance of staying put, clamped to ±3.
5. Build each `<g class="staff-banner-note" data-step="…">` with a filled head, optional dot, sharp or rare second head, and a stem drawn before the heads. The stem starts at the outer head's centre line, is 16–25px long, and picks the side that stays inside the stage. Lean the head by -22° to -9° and sway the whole figure ±4° around the head centre, then set the final `translate(x, stepY(step, x)) rotate(wiggle)`. About 9 % of eligible singles get a small flag; beamed notes drop the flag.
6. Join at most one pair of adjacent one-beat notes per banner with a beam: same stem direction, no chord, 18 % chance per eligible pair. Use the rotated stem-tip coordinates, not the head centres, and draw the beam behind the notes.

No rests, hollow notes or non-quarter note types are generated; dots, sharps, rare stacks, flags and the single beam are the only additions.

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
- Staff: draw using `stroke-dasharray`/`stroke-dashoffset`, with the path length measured with `getTotalLength()`. A seeded direction chooses left-to-right (offset `+length → 0`) or right-to-left (offset `-length → 0`); the timing stream picks it independently of the tune. Each banner seeds a 700–1150ms draw duration and adds up to 50ms of jitter per line.
- Notes: each note starts at `opacity: 0`, `scale: 0.65`, a 4px vertical nudge and a 6px horizontal nudge from the reveal direction, then animates to `opacity: 1`, `scale: 1`, `translate(0, 0)` over 420–580ms.
- Delay each note by `90–200ms + progress * 480–900ms + 0–50ms` jitter, where `progress` is `x / width` for a left-to-right banner and `1 - x / width` for right-to-left, so notes follow the line. The ranges are seeded per banner, so two staffs on one page finish at different times and from different sides.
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

- The server-rendered static staff is visible without JS: five lines with the same fixed 13px gap in a 160px-tall band, with barlines and the 2px token stroke, centred inside a taller banner rather than stretched to its height. It has no clef or notes; those are the enhancement.
- The title and subtitle are real HTML.
- With JS disabled, no notes animate, but the page is complete and readable.
- The module sets `data-enhanced` on the banner only after the generated artwork is swapped in; before that, and if the build throws, the SVG keeps its fixed 160px band. If the SVG fails to build, log nothing to the console in production.
- If the browser does not support `IntersectionObserver` or `matchMedia`, show the notes immediately.

## 9. Accessibility

- The SVG is decorative: `aria-hidden="true"` and `focusable="false"`.
- The title is the page's only `<h1>` and remains selectable, searchable and screen-reader accessible.
- Do **not** put note buttons in the tab order. Notes are pointer/touch decorations. The home hero is clickable for pointer users, but there is deliberately no visible sound control and no keyboard equivalent: the owner removed the toggle as UI junk. Nothing is lost without audio, because it is an optional flourish and conveys no information. Do not add autoplay.
- The title must pass 4.5:1 over the staff in both modes. The eight-direction `--surface` outline plus the 12px glow carry the legibility without fading the artwork; test the busiest Factions (Puzzlepages magenta and Teachers yellow are the risky ones).
- The lack of a visible sound control is the owner-approved exception in [ADR 0006](../docs/adr/0006-staff-banner-click-only-audio.md); it is not a pattern for other audio.
- No flashing, no rapid motion, no autoplay audio.
- Print: static staff, no animation, title in black on white.

## 10. Performance

- Target: ≤ 12 KB gzip for the staff module, including the PRNG and audio. Result after revision 4: 5.6 KB gzip (5,561 bytes) for the module, 12.4 KB minified (12,415 bytes); the whole V2 bundle is 10.5 KB gzip (10,512 bytes).
- One SVG per banner; the current revision keeps the 1440px home page at 18 notes on the hero and 14 on each section banner, and 5–6 at 360px, well below the old note-count caps. At 1920px it is 25 and 19.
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

Final revision-4 build: V2 exit 0, 966 pages in 44.6s (warm cache; 60.4s cold after a server restart). V2 only; this pass changed no V1 file, so V1 was not rebuilt.

Final revision-5 build: V2 strict exit 0, 966 pages in 25.5s warm (56.8s first run after the asset change). Whole JS bundle 27,517 bytes minified / 11,001 bytes gzip; CSS 74,435 bytes minified / 11,677 bytes gzip. V2 only; this pass changed no V1 file, so V1 was not rebuilt.

Filtered dev gate: `scripts/dev.sh --home` built 2 pages / 652 images in 19.5s cold; `scripts/dev.sh /explorers/music/dawn/` built 2 pages / 48 images in 793ms. An asset edit rebuilt the home in 2.3s. The full 966-page build remains the final gate.

### Manual matrix (fourth owner revision, 2026-11-24)

Checked in the visible local preview on the home page at 1440, 768, 360 and 1920px (hero and five section banners), with live resizing through all four widths. Dark and light computed tokens were checked in place.

- [x] Fixed-size artwork. The code keeps the 10px gap, 64px treble clef, 32px bass clef and 25 × 16px heads at every width; the hero stage stayed 259px and section stages 160px. The bass clef is unchanged from its measured 32.3px and was not re-measured this pass.
- [x] Period plan. 360px: 1 period, 2 barlines; 768px: 2 periods, 4 barlines; 1440px: 3 periods, 6 barlines; 1920px: 4 periods, 8 barlines. Extrema were counted from the rendered middle-line path, so this is the drawing, not just the plan.
- [x] One pinch/explosion per period. The wave is phase-locked to the full-stage beat grid: barlines sit at neutral crossings and each measure owns one crest or trough. On 1440 the extrema sat at ≈120/360/600/840/1080/1320px, the midpoints of the six measures; measured drift was ≤13.5px from those centres.
- [x] Wild swing and further extremes. The 46px envelope produced base-line ranges up to 66px in a 160px stage; the ends still enter/leave up to 22px off-centre. The first/last staff values stay inside the stage while the internal crests use the extra room.
- [x] No clipping. Artwork margins were at least 8.5px top/bottom at 360, 4.1px at 768, 6.4px at 1920; the 1440 layout used 18/14 notes with no visual clipping. Stems still steer to the side with room.
- [x] Notes and rhythm. 1440: hero 18, sections 14; 768: 11 and 8–9; 360: 5–6; 1920: 25 and 19. Barlines 2/4/6/8. Notes remain on exact beat multiples plus the fixed 16px offset, and the first candidate clears the clef.
- [x] Stem attachment. Across all 6 home banners at 360 and 1440 (including down-stem and chord notes), 0 stems failed the inside-head test; the worst normalized head equation was 0.694 (≤1 is inside). Heads sampled between -9.7° and -21.9°, and the group sway is ±4°.
- [x] Colours. Dark: surface `oklch(0.20 0.04 60)`, line/note `oklch(0.11 0.04 60)`. Light: surface `oklch(0.95 0.03 60)`, line/note `oklch(0.79 0.03 60)`. Staff and notes resolve to the same colour; there is no accent override.
- [x] Thicker text halo. No `<mask>` remains. The title's first outline offset is 10.56px at the hero (6.72px on a section), exactly twice the previous 5.28/3.36px; the subtitle uses 3px/2px.
- [x] Live resize works in a visible tab. The preview rebuilt at 1440→768→360→1920→1440 and produced 14–18 / 8–11 / 5–6 / 19–25 notes with 6/4/2/8 barlines; no banner console error appeared during the run.
- [x] Filtered builds. A single product page returned 200 and built in 793ms; a home render took 19.5s cold; an asset edit took 2.3s. The script writes and removes its temporary segment config.
- [ ] No-JS, reduced-motion, print, audio, full Faction sweep and CLS were not re-run this pass; the no-JS band, reduced-motion final state and print rules are unchanged from revision 3.
- [ ] Reveal direction was not recaptured live; the seeded ltr/rtl code path is unchanged from revision 3.

### Manual matrix (fifth owner revision, 2026-11-24)

Checked in the visible local preview on the home page at 1440, 1920, 1024, 768, 360 and 2560px (hero and five section banners), with live resizing; dark mode at every width and light mode at 1440. Token contrast was measured across all nine Factions × two modes with a canvas conversion harness.

- [x] Period plan. 360: 1 period / 2 barlines; 768: 2 / 4; 1024, 1440 and 1920: 3 / 6; 2560: 4 / 8. The 2200 → 4 and 3400 → 5 thresholds are code-only; those two widths were not visually previewed.
- [x] Thick, fixed staff. Sampled gaps were 8.0–18.0px at every width, from the 13px base; the exposed five-line block was 32.2–71.8px. Noteheads stayed 25 × 16px and stems 4 × 16–25px. The hero stayed 259px and sections 160px.
- [x] Independent spread phase. The vertical wave still has its half-period phase, while spacing uses a separately seeded phase; gap extremes were 8.0/18.0 and the inspected 1440 crop shows pinch/explode away from the crests. This is code inspection plus the measured gap trace, not a statistical phase-correlation test.
- [x] Notes and rhythm. 360: 5–6; 768: 9–10; 1024: 12–13; 1440: 12–14; 1920: 12–14; 2560: 17–18. Barlines 2/4/6/6/6/8. Notes stay on exact beat multiples plus the fixed 16px offset.
- [x] Flags and beams. Across the six 1440 banners: 6 flags and 2 beams; across 1024: 9 flags and 2 beams. A beamed pair never also kept its flag; each beam used two stem tips with the same direction. Flags are 9px wide and 14px tall in the rendered crop.
- [x] Token stroke. Generated staff, barlines, flags and the static fallback resolve to 2px from `--staff-stroke: var(--border-width)`; the old 2.4px staff stroke is gone.
- [x] Colour and contrast. Dark staff measured `oklch(35.5% 0.0408 SH)` on the 17.5% page; light staff `oklch(70.5% 0.03 SH)` on 94.5%. Text 15.31–15.97:1, muted 8.33–10.19:1, accent 5.48–13.62:1, action 5.01–7.95:1. Staff decorative contrast 1.69:1 dark / 2.23:1 light. The darker page and warmer/quieter B/A blend are visible in the 1440 dark and light screenshots.
- [x] No clipping. Visual artwork margins (hit rectangles excluded) were at least 8.6px top/bottom at every tested width; stems remained inside the stage. The hidden hit areas still extend beyond the note as before and can be clipped by the SVG.
- [x] Build and width checks. V2 strict exit 0, 966 pages in 25.5s warm (56.8s first run). Reloaded at 1920, 2560, 1024, 768 and 360 so each count came from a real build at that width; no staff console error appeared. The remaining console errors are the pre-existing missing product/faction images and the Snipcart locale fallback.
- [ ] No-JS, reduced-motion, print, audible audio, stem attachment, full Faction page sweep and CLS were not re-run. The no-JS fallback was updated to the 13px gap and token stroke but was inspected in source, not browser-emulated. The stem geometry is unchanged from revision 4's passing test.

## 13. Acceptance criteria

- [x] Every current banner location uses the staff banner. Every V2 template and the `banner-image` content shortcode route through `views/staff-banner.html`.
- [x] The component is reusable through one partial and one shortcode, with no per-page boilerplate.
- [x] The same page produces the same staff and notes on every load and build (seed-based). The timing stream is separate.
- [x] The sheet music keeps a consistent height, clef size, note size and base line gap at every heading height and viewport: treble 64px, bass 32px, heads 25 × 16px, gap 13px. Only the seeded local spread changes the spacing, from 8 to 18px; even the tightest pinch keeps 8px.
- [x] Headings reserve about twice the old vertical space: 160px sections/404 and 259px hero at 1440px.
- [x] The wave count is consistent with width: 1/2/3/3 periods at 360/768/1440/1920, and 4 at 2560, with 2/4/6/6/6/8 barlines and one period = two measures. Four starts at 2200 and five at 3400. Barlines sit on neutral crossings and the vertical wave owns one crest or trough per measure; the spacing phase is separate.
- [x] The staff still dances, but more calmly on wide screens: a 40px envelope, an exposed five-line block of 32.2–71.8px in a 160px stage, ends up to 22px off-centre, and spacing from 0.62× to 1.38×. Spacing no longer has to peak with the crest; measured visual margins stay at least 8.6px inside the stage.
- [x] Notes are simple filled quarter notes on a 2/4/6/6/6/8-measure grid at the tested widths (8 at 2200, 10 at 3400); no rests or hollow notes. Seeded rhythm gaps break the metronome (revision 5: 12–14 at 1440 and 1920, 12–13 at 1024, 9–10 at 768, 5–6 at 360, 17–18 at 2560). Rare flags (about 9 % of eligible singles) and at most one beam per banner add punctuation; dots and rare stacks add variety, and sharps are offset without overlap.
- [x] Barlines mark every four beats; note spacing and stems prevent collisions.
- [x] Staff lines, clefs and notes use `--staff-line`/`--staff-note`, not the Faction accent or gold. In dark mode they are a raised, brighter ink on the 17.5 % page; in light mode a darker ink on 94.5 % parchment. Both modes use the 2px `--staff-stroke` = `--border-width`; treble is 64px and bass is 32px.
- [x] There is no centre fade or mask. The title has a doubled surface halo (0.12em/0.09em, 3px/2px on the subtitle), and notes can pass behind it without breaking it.
- [x] Note heads lean and figures sway within the beat: heads -22° to -9°, group ±4°, stem start at the outer head's centre line; 0 detached stems across the home banners at 360 and 1440.
- [x] The staff draws from either side depending on its seed, and notes settle in with seeded per-banner timing. One `IntersectionObserver` per banner; six home seeds alternated rtl/ltr.
- [ ] The no-JS fallback is a fixed 160px band with the same 13px gap and token stroke, not a stretched drawing. The source was updated; it was not browser-emulated after the change in this pass.
- [ ] Reduced-motion behaviour is implemented but was not browser-emulated.
- [x] The staff is a raised, brighter ink on the dark page and a darker ink on the light page, using `--staff-line`/`--staff-note` and the 2px token stroke. Dark and light tokens were checked in place; the 1440, 1920, 1024, 768 and 360 home layouts were measured, and the 1440 dark/light views were inspected.
- [x] The home hero plays a note on click, is user-initiated, has no toggle and never autoplays. Audio output was not listened to. ADR 0006 records the owner's exception.
- [ ] No CLS, no console errors, JS ≤ 12 KB gzip. No banner console errors appeared during the revision-5 resize run; the whole bundle is 11.0 KB gzip (27.5 KB minified). CLS is not measured.
- [ ] Old banners, config and code are removed. The old V2 banner partials are gone; V1 assets and `params.banners` await owner approval and the M14 cutover.
- [ ] Owner visual sign-off. Pending.

## 14. Risks and rollback

- **Risk:** generated staff looks like noise. Mitigation: seeded waves, a regular beat grid, notes snapped to staff steps, simple filled heads and a fixed clef; review the style tile and page matrix before rollout.
- **Risk:** title contrast fails on bright Factions. Mitigation: doubled eight-direction `--surface` outline (0.12em/0.09em) plus a 12px glow, no artwork fade; test every Faction.
- **Risk:** too many notes on mobile. Mitigation: 5–6 notes, every second beat when needed, the fixed 64px/32px clefs and 25px heads; the stage is only 160px tall.
- **Risk:** the wave pushes a stem past the 160px stage at an extreme. Mitigation: the curve is normalised into a 40px envelope, the outer lines stop at 75.9px, the treble clef at 72px and a step-three head at 74.9px inside the 80px half-stage, and stems pick the side with room. Measured visual margins were at least 8.6px at every tested width.
- **Risk:** the period count jumps at breakpoints (640/1024/2200/3400px), which can substantially change the note layout on resize. Mitigation: the debounced `ResizeObserver` rebuilds the whole banner, and the owner asked for this width-based cadence rather than per-pixel drift. 1920 now shares 1440's three-period layout; four and five periods are reserved for 2200/3400.
- **Risk:** a brighter staff competes with the title. Mitigation: dark mode adds only 18 % L (35.5 % on 17.5 %) and the title keeps its full `--surface` halo; measured decorative staff contrast is 1.69:1, far below body-text contrast. The 1440/1920 crops were inspected.
- **Risk:** flags or beams make the sparse line look cluttered. Mitigation: one beam at most, flags on about 9 % of eligible singles, chords are skipped, and a beamed note loses its flag.
- **Risk:** the doubled stage adds too much empty space on short section heads. Mitigation: it is the owner's requested two-times height; the artwork stays centred and the hero has more air than sections.
- **Risk:** notes clutter a long mobile title. Mitigation: the surface text halo cuts the letters clear; the clef is allowed to sit behind the first letter as background texture. If it still reads badly, skip the clef below 480px.
- **Risk:** audio is annoying or inaccessible. Mitigation: click only, no autoplay, no visible control. The trade-off is that keyboard users cannot trigger a note; nothing is lost without sound.
- **Rollback:** keep the old banner partials and images until sign-off. Revert the wrapper to the old partial in one commit. After deletion, Git history is the backup.

## 15. Handoff notes

```markdown
## Handoff — M04 (fourth owner revision)
- Files added: `assets/js/staffBanner.ts`; `docs/adr/0006-staff-banner-click-only-audio.md`; `scripts/dev.sh`.
- Files changed: `views/staff-banner.html`, `layouts/_shortcodes/banner-image.html`, `assets/js/index.ts`, `assets/sass/_themes.scss`, `assets/sass/_components.scss`, `_base.scss`, `_motion.scss`, `_print.scss`, every V2 page layout with a banner (`home`, `section`, `single`, `taxonomy`, `term`, `library/list`, `search/single`, `404`, `styleguide`), `STYLES.md`, `ROADMAP.md`, `README.md`, `docs/agents/10-repository-map.md`, `docs/agents/50-verification.md`, `.gitignore`, this milestone.
- Old files deleted: `views/banner-image.html` and `views/staff-lines.html` (the M03 wrapper and static shell). The `banner-image` shortcode stays as the content-facing name.
- Owner revision 4: width-goal period plan (1/2/3/4/5 periods, one period = two measures), phase-locked full-stage beat grid, 46px envelope, surface-derived staff/note colour, head lean + figure sway, stems started at the outer head's centre, doubled text stroke, and a filtered dev workflow.
- Build: V2 strict exit 0, 966 pages in 44.6s warm (60.4s cold after a server restart). V1 was not rebuilt because this pass changed no V1 file.
- Filtered builds: home 2 pages / 652 images in 19.5s cold; product 2 pages / 48 images in 793ms; an asset edit rebuilt in 2.3s. `scripts/dev.sh` writes and removes its temporary segment config.
- Periods/bars measured: 1/2 at 360, 2/4 at 768, 3/6 at 1440, 4/8 at 1920. Extrema sat at the centres of the measures and barlines on neutral crossings (±13.5px measurement tolerance).
- Notes measured: 5–6 at 360, 8–11 at 768, 14–18 at 1440, 19–25 at 1920; barlines 2/4/6/8. Across the home banners at 360 and 1440 there were 0 stem failures; worst inside-head equation 0.694 (≤1 is inside).
- Margins: at least 8.5px at 360, 4.1px at 768 and 6.4px at 1920; 46px envelope, 22px end tilt. No clipping.
- Colours: dark surface 0.20 L → line/note 0.11 L; light surface 0.95 L → line/note 0.79 L; same hue/chroma as the surface. No accent override.
- Text: title outline 0.12em cardinal / 0.09em diagonal (10.56px at the hero, 6.72px on a section — double the previous), subtitle 3px/2px; 12px surface glow; no mask.
- JS size: 5.6 KB gzip (5,561 bytes) / 12.4 KB minified (12,415 bytes) for `staffBanner.ts`; whole V2 bundle 10.5 KB gzip (10,512 bytes).
- Checks not re-run this pass: no-JS band, reduced-motion emulation, print preview, audible audio, full Faction contrast sweep, CLS, live RTL keyframes; bass clef not re-measured but its 32px code is unchanged.
- Old V1 banner assets and `params.banners` remain intentionally: the live theme still uses them; deletion needs owner sign-off and the M14 cutover.
- Owner sign-off: pending. Next milestone not ready until then; the engine and API are ready for M06.
```

```markdown
## Handoff — M04 (fifth owner revision)
- Owner revision 5: slower period growth, 13px fixed staff, independent pinch/explode phase, fewer notes with rare flags/beams, `--border-width` stroke, brighter dark-mode staff and the deeper B/A surface palette.
- Files changed this pass: `assets/js/staffBanner.ts`, `assets/sass/_tokens.scss`, `assets/sass/_themes.scss`, `assets/sass/_components.scss`, `layouts/_partials/views/staff-banner.html`, `STYLES.md`, `ROADMAP.md`, `docs/adr/0002-design-direction.md`, this milestone. `_print.scss` was already modified in the working tree before this pass.
- Theme: dark surface 17.5% / .034 (was 20% / .04), raised 23% / .045, sunken 13% / .026; light 94.5% / .025, raised 89.5%, sunken 84.5%; accent chroma .16, dark L 87%, light L 44%; texture .48.
- Build: V2 strict exit 0, 966 pages in 25.5s warm (56.8s first run). JS 27,517 bytes minified / 11,001 bytes gzip; CSS 74,435 bytes / 11,677 bytes gzip. V1 not rebuilt; no V1 file changed.
- Periods/bars measured: 1/2 at 360, 2/4 at 768, 3/6 at 1024/1440/1920, 4/8 at 2560. Four starts at 2200 and five at 3400 (code-only, not previewed).
- Notes measured: 5–6 at 360, 9–10 at 768, 12–13 at 1024, 12–14 at 1440, 12–14 at 1920, 17–18 at 2560. Flags/beams: 6/2 at 1440, 9/2 at 1024, at most one beam per banner.
- Staff: 13px base gap, 8–18px local, 32.2–71.8px block, 40px wave envelope, 22px tilt; visual margins ≥8.6px. Stroke 2px from `--staff-stroke: var(--border-width)`.
- Colours: dark line/note `oklch(35.5% .0408 SH)` on 17.5% surface; light `oklch(70.5% .03 SH)` on 94.5%. Decorative contrast 1.69:1 / 2.23:1. Text 15.31–15.97:1, muted 8.33–10.19:1, accent 5.48–13.62:1, action 5.01–7.95:1.
- Checks not re-run this pass: no-JS browser emulation, reduced motion, print preview, audible audio, stem attachment (geometry unchanged), full Faction page sweep, CLS. 2200/3400 breakpoints were not visually previewed.
- Owner sign-off: pending.
```
