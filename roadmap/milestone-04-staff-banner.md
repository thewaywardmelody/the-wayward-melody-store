# Milestone 04 — Music Staff Banner Engine

| | |
| --- | --- |
| Status | Not started |
| Depends on | 02, 03 |
| Blocks | 06, 11, 12, 14 |
| Owner decisions | Visual sign-off; approval to delete the old AI banners |
| Primary files | `website/themes/thewaywardmelody-v2/layouts/_partials/views/staff-banner.html`, `layouts/_shortcodes/banner-image.html`, `assets/js/staffBanner.ts`, `assets/sass/_components.scss` |
| Contract | [shared-contract.md](shared-contract.md) · [STYLES.md](../STYLES.md) |

## 1. Outcome

Every page header is a generated, full-bleed sheet-music staff: a flowy five-line staff that draws itself from left to right the first time it enters the viewport, with varied notes that pop in just after the line beneath them, settle with a light bounce, and leave the centre quiet for the page title. It uses the current Faction accent, works in light and dark mode, degrades to a static staff without JavaScript, and respects `prefers-reduced-motion`.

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
- `interactive` is only true on the home hero. It enables hover jiggle and click-to-play sound.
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
  {{ if $interactive }}
  <button type="button" class="staff-banner-sound" aria-pressed="true">
    Sound on
  </button>
  {{ end }}
</header>
```

- The header is full-bleed; the content is centred inside a readable container.
- The static SVG contains five gently curved lines in `currentColor` at low opacity, no notes. It is enough to look intentional without JS.
- The title is the page's only `<h1>`.

## 5. Visual design

### 5.1 Sizes

| Size | Height | Use |
| --- | --- | --- |
| `s` | 180px | Narrow taxonomy/utility pages |
| `m` | 260px | Default page header |
| `l` | 340px | Faction roots, library, curriculum |
| `hero` | `clamp(340px, 42vw, 560px)` | Home hero only |

Reserve the height in CSS so the banner causes **zero CLS**. On mobile, reduce the height by ~30% and use fewer notes.

### 5.2 Staff

- Five lines, spaced 18–24 units apart in a 1600×360 viewBox.
- The whole staff undulates: two or three low-frequency sine components with random phase/amplitude (12–24 units). This is the "flowy line".
- The line should remain readable as a staff: never cross itself, never leave the viewBox, no sharp corners.
- Stroke: 2px (scaled), `currentColor` or `--staff-line`, opacity 0.45–0.7.
- Add a subtle treble clef at the left, drawn as a path, at 60% opacity. It is decorative and outside the title band. Optional if the hand-drawn path looks bad; a simple stylised spiral is better than a clip-art clef.
- Add a barline every ~320 units at low opacity to suggest sheet music.

### 5.3 Notes

Generate 14–24 notes on desktop, 8–14 on mobile, scaled by `density`.

Required variety:

- whole note (hollow ellipse, no stem);
- half note (hollow, stem);
- quarter note (filled, stem);
- eighth note (filled, stem + one flag);
- beamed pair (two eighth notes connected by a beam);
- rest (a small stylised rest glyph, used sparingly);
- occasional accidental (sharp/flat) and a dot;
- occasional chord (two notes stacked a third/fifth apart).

Placement rules:

- Snap the vertical position to a staff line or space at that x. Do not float notes randomly between lines.
- Stem direction: up for notes below the middle line, down for notes above.
- Ledger lines only when a note sits outside the staff; keep them short.
- **Centre clearing:** no notes between 38% and 62% of the width when the title is short, and between 30% and 70% when it is long. The staff lines fade to 35% opacity in that band. The title must never fight a note.
- Do not place a note under the exact centre of the title or the subtitle.
- Notes should feel musical, not confetti: clusters, pairs, a small run. Avoid even spacing; vary gaps.

### 5.4 Colour

Use inherited custom properties:

```css
.staff-banner {
  --staff-line: var(--accent);
  --staff-note: var(--accent-contrast);
  --staff-glow: var(--gold-300);
}
```

- Dark mode: accent lines, brighter notes, a faint gold glow on interactive hover.
- Light mode: darker accent lines, ink notes.
- Every Faction must be legible; do not hard-code gold for all Factions.
- The title uses the normal heading colour with a subtle scrim behind it (radial gradient from `--surface` at 80% to transparent, or a text shadow). Do not put a solid box behind the title.

## 6. Generator algorithm

Create `assets/js/staffBanner.ts`.

### 6.1 Seeded randomness

- Hash the seed string to a 32-bit integer (FNV-1a or a small xmur3).
- Use a mulberry32 PRNG. Never use `Math.random()`; the same page must look the same each time.
- All random choices (wave phase, note positions, note types, accidentals) come from the seeded PRNG.

### 6.2 Build the staff path

- Sample x from 0 to 1600 in steps of 20.
- `y = base + a1*sin(f1*x + p1) + a2*sin(f2*x + p2) + a3*sin(f3*x + p3)`.
- Keep amplitudes small enough that the five lines stay parallel and inside the viewBox.
- Build a smooth path (`M`/`C` or `Q`) per line. Use the same wave for all five lines, offset vertically.
- For each note x, compute the exact staff-line y at that x so the note sits on the line.

### 6.3 Build the notes

For each note:

1. Choose an x in a non-central band.
2. Compute the staff position (line/space index) at that x.
3. Choose a note type and optional accidental/dot/chord from the seeded PRNG.
4. Build a `<g class="staff-banner-note" data-x="…">` with the note path/ellipse, stem, flag/beam, accidental, dot, ledger lines.
5. Set `transform` for the final resting position; store the animation start state in CSS/WAAPI.

Use `document.createElementNS("http://www.w3.org/2000/svg", …)`, not `innerHTML`.

### 6.4 Sound mapping (interactive only)

- Use a pentatonic scale (e.g. C major pentatonic) so any note sounds pleasant.
- Map the staff position to a MIDI note; frequency = `440 * 2^((midi - 69)/12)`.
- Create one `AudioContext` lazily on the first click/keypress.
- Play a short sine/triangle pair with a gain envelope (attack 0.01s, decay 0.4–0.6s, peak ~0.08). No reverb, no files.
- Clicking a note plays it. Hovering only jiggles it.
- A visible "Sound on/off" button toggles sound. Persist the preference in `localStorage` with `try/catch`; default on for explicit clicks.
- Never autoplay. Never play on page load or scroll.

## 7. Animation

### 7.1 Entrance

- Use one `IntersectionObserver` per banner with `threshold: 0.25`.
- When it first enters, animate once and disconnect.
- Staff: draw from left to right using `stroke-dasharray`/`stroke-dashoffset` over 700–1000ms, with the path length measured with `getTotalLength()`.
- Notes: each note starts at `opacity: 0`, `scale: 0.65`, `translateY: -6px` and animates to `opacity: 1`, `scale: 1`, `translateY: 0`.
- Delay each note by `(x / 1600) * 900ms + 150ms`, so notes follow the line.
- Use a spring-like easing (`cubic-bezier(0.34, 1.56, 0.64, 1)`) and a small overshoot. Total entrance ≤ 1.8s.
- Do not animate continuously. No looping shimmer.

### 7.2 Hover

- On a note hover, apply a 1.06 scale and a 2px lift with a 150ms transition. On interactive banners, add a subtle glow.
- On touch, hover does nothing; click still plays.

### 7.3 Reduced motion

If `window.matchMedia("(prefers-reduced-motion: reduce)").matches`:

- build the final SVG immediately;
- no draw, no stagger, no bounce, no hover transform;
- still allow click-to-play sound (explicit gesture) unless the user turned sound off.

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
- Do **not** put 20 note buttons in the tab order. Notes are pointer/touch decorations. For keyboard users, the `interactive` banner exposes one visible "Play a note" / "Sound on/off" control that plays a random note and can be operated with Enter/Space.
- The sound control has a clear label and `aria-pressed` state.
- The title contrast must pass 4.5:1 over the staff in both modes. Test the busiest Faction (Puzzlepages magenta and Teachers yellow are the risky ones).
- No flashing, no rapid motion, no autoplay audio.
- Print: static staff, no animation, title in black on white.

## 10. Performance

- Target: ≤ 12 KB gzip for the staff module, including the PRNG and audio.
- One SVG per banner; on the home page, cap the total number of notes across all banners (e.g. hero 24, section banners 12 each).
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

### Manual matrix

For home, a Faction root, a product, a spell term, a level term, a library article and the 404:

- [ ] Banner renders with the correct Faction accent.
- [ ] Title is the only h1 and is readable.
- [ ] Staff draws once on first view.
- [ ] Notes follow the drawing and settle.
- [ ] Centre is clear behind the title.
- [ ] No layout shift on load.
- [ ] Dark and light mode.
- [ ] 360px, 768px, 1440px.
- [ ] `prefers-reduced-motion: reduce`: final state immediately.
- [ ] JavaScript disabled: static staff, readable title.
- [ ] Home hero: hover jiggle, click sound, sound toggle, no autoplay.
- [ ] Tab order: only the sound control, not every note.
- [ ] Print preview: static, legible.
- [ ] No console errors; JS bundle within budget.
- [ ] Old banner images are gone and no 404s.

## 13. Acceptance criteria

- [ ] Every current banner location uses the new staff banner.
- [ ] The component is reusable through one partial and one shortcode, with no per-page boilerplate.
- [ ] The same page produces the same staff and notes on every load and build (seed-based).
- [ ] Notes are varied (types, pairs, chords, accidentals) and sit on the staff correctly.
- [ ] The centre is deliberately quiet; the title is never obscured.
- [ ] Animation is left-to-right, notes are delayed, bounce to rest, and run once.
- [ ] Reduced motion and no-JS fallbacks work.
- [ ] The staff follows the Faction accent and reads in both modes.
- [ ] The home hero sound interaction works, is user-initiated, and has a mute control.
- [ ] No CLS, no console errors, JS ≤ 12 KB gzip.
- [ ] Old banners, config and code are removed.
- [ ] Owner visual sign-off.

## 14. Risks and rollback

- **Risk:** generated staff looks like noise. Mitigation: constrain the wave, snap notes to lines, vary spacing, review the style tile before rollout.
- **Risk:** title contrast fails on bright Factions. Mitigation: scrim + opacity dip + test every Faction.
- **Risk:** too many notes on mobile. Mitigation: width-based count and a lower density.
- **Risk:** audio is annoying or inaccessible. Mitigation: explicit click only, visible mute, keyboard alternative, no autoplay.
- **Rollback:** keep the old banner partials and images until sign-off. Revert the wrapper to the old partial in one commit. After deletion, Git history is the backup.

## 15. Handoff notes

```markdown
## Handoff — M04
- Files added:
- Old files deleted:
- Faction themes checked:
- Reduced-motion / no-JS / sound checks:
- JS size:
- CLS measurement:
- Owner sign-off:
- Checks not run and why:
- Next milestone ready? yes/no
```
