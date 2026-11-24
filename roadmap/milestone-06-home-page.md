# Milestone 06 — Home Page Experience

| | |
| --- | --- |
| Status | Implemented — awaiting owner review of the copy and the page as a whole |
| Depends on | 03, 04, 05 |
| Blocks | 10, 11, 12, 14 |
| Owner decisions | Hero copy, value proposition, fate of the joke reviews, final section order — build defaults shipped, all marked for review |
| Primary files | `website/themes/thewaywardmelody-v2/layouts/home.html`, `assets/js/home.ts`, `assets/sass/_home.scss` (or `_components.scss`) |
| Contract | [shared-contract.md](shared-contract.md) · [STYLES.md](../STYLES.md) · [VOICE.md](../VOICE.md) |

## 1. Outcome

A home page that feels like stepping into a warm, magical world and immediately tells a teacher, homeschooling parent or curious student: *this is the place, this is what it is, this is where I start.*

It is bold and inviting, but it is not a generic landing page. It gets the visitor into the curriculum quickly, repeats the unique selling points without shouting, and gives them several ways in: a topic, a level, a free resource, or the Helpful Hat.

## 2. The job of the home page

In the first five seconds:

1. **What is this?** A store of educational games, stories, puzzles and teaching resources.
2. **Who is it for?** Teachers, homeschooling parents, and curious kids (roughly ages 3–13+, plus adults).
3. **Why different?** Learning through play, a real curriculum path, pay once, no subscriptions/ads/tracking.
4. **What do I do now?** Pick a topic, start at Level 1, or try a free resource.

Then, as they scroll, the page should answer the skeptic:

- Is this real education, or just games?
- Where do I start if I do not know the level?
- What does it cost, and what is the catch?
- Can I trust this person?

The current home page fails at 1, 2 and 4. It opens with "Welcome!", a banner, a philosophy block and a random product list. The V2 page must lead with the promise and the path.

## 3. Page structure

Build these sections in order. Each section has one job; do not merge them into a wall.

### 3.1 Hero

- Full-bleed staff banner, `size: hero`, `interactive: true` (M04).
- One `h1` (the promise).
- One short subhead (who it is for and what they get).
- Primary CTA: **Find your first lesson** → `/info/curriculum/`. This is the build default; the owner may change the label/destination later.
- Secondary CTA: **Try a free resource** → `/info/free-resources/`.
- A one-line trust strip: "Pay once. No subscription. No ads. No tracking." (Use the existing promise wording; do not invent new claims.)
- One character: Professor Panda (headmaster/welcome), size `l`/`xl`. Wisdom Witch is reserved for the Helpful Hat section. Do not put the character behind the title.
- A small "A curriculum of games, stories, puzzles and quests" line, if the owner approves it.

No hero image, no autoplay video, no carousel of banners. The staff and the headline are the visual.

### 3.2 "What do you want to teach today?"

This is the curriculum-first entry point.

- Heading: existing phrase "What do you want to teach today?" (from the owner's notes). Owner approval for punctuation/case.
- Six subject cards or chips: Language, Mathematics, Science, Skills, Social, World. Use the existing subject icons and colours.
- Below: a compact list of popular topics (8–12), each linking to `/spell/<id>/`.
- A search link: "Not sure? Search for a topic."
- Optional: a "Surprise me" link to a random topic. If added, it must be deterministic on the server (not a JS redirect that breaks no-JS); a link to `/spell/` index or Helpful Hat is safer.

Interaction:

- The subject cards and topic links are real links; no JavaScript is required. This is deliberate: it keeps the section accessible, indexable and fast.
- All topics are visible in the HTML. Do not hide them behind a click.
- Do not build a JS filter in this milestone. If the owner later wants one, treat it as a separate enhancement with a no-JS fallback.

### 3.3 "A path, not a pile" — the Factions

Explain the curriculum in one screen.

- Heading and one short paragraph: the Factions are a path from inspiration to mastery. Owner copy or existing Philosophy excerpt; do not invent a new manifesto.
- A vertical or horizontal path of the six core Factions, in order:
  1. Explorers — stories, music, art to spark interest.
  2. Teachers — worksheets, lesson material, practice.
  3. Quizmasters — quizzes and trivia.
  4. Puzzlepages — puzzles and logic challenges.
  5. Runaways — escape rooms.
  6. Gamiverses — board games and video games.
- Sneakpeeks and Magimerchants are optional side paths; show them smaller or in a secondary row.
- Each card: icon, Faction name, one-line purpose, link to the Faction root.
- A final link: "Read the philosophy" → `/info/philosophy/`.
- No character in the path itself: the Faction icons carry the identity and the section is already busy. Wisdom Witch appears later at the Helpful Hat; do not repeat Professor Panda from the hero.

Visual: use the Faction colours as a progression (cool to warm or a deliberate spectrum), not a rainbow explosion. The order is meaningful; make it feel like a journey.

### 3.4 "Start here" — levels

- Heading: "Start where they are."
- Six level cards from `website/data/levels.json`: number, label, age range, a one-line description.
- Link each to `/level/<n>/`.
- A prominent secondary link: "Not sure? Ask the Helpful Hat." → `/info/the-helpful-hat/`.
- Do not duplicate the full curriculum page; this is a shortcut.

### 3.5 The promise / why this store exists

Three or four cards, each a concrete promise, not a slogan:

1. **Learning through play.** The resources are games and activities first; the learning is built into how they work.
2. **A real path.** Every topic connects to the next, from first sounds to full games.
3. **Pay once.** No subscription, no ads, no tracking, no account required.
4. **Made by a person.** An independent maker, not a content farm. (Only if the owner approves this phrasing.)

Use existing owner copy where possible (footer promises, About, Philosophy). New lines are `[[OWNER REVIEW]]`.

Do **not** include the current "Radiant Reviews" joke testimonials as if they were real. Default: replace that section with this promise block. If the owner has real quotes, use them with attribution and permission; do not invent names, ratings or numbers.

### 3.6 "Try before you buy" — free resources

- Heading and one sentence: the store makes older resources free over time.
- Three to six free product cards (use the real `product-summary` partial; M03/M08).
- Link: "Browse all free resources" → `/info/free-resources/`.
- Activipaca can introduce the section (M05).

### 3.7 The Helpful Hat

- A short explanation of what it does: pick a topic, get a varied bundle of resources in recommended order.
- A large link/button: "Ask the Helpful Hat" → `/info/the-helpful-hat/`.
- Wisdom Witch beside it.
- Do not embed the full tool on the home page; keep the home page fast and the tool focused.

### 3.8 Latest resources

- A compact grid of the latest 4–8 products (reuse `product-list` or a new `product-list-small`).
- "Browse the full catalog" link.
- Lazy images, no carousel.

### 3.9 From the library

- Three latest or featured articles: one wisdom, one devlog, one update.
- Use the existing `library-article` partial.
- "Read the library" link.
- Redmark Panda can appear here (M05).

### 3.10 Short FAQ

- Four to six real questions from the FAQ, as links or `<details>`:
  - What ages is this for?
  - Is this a full curriculum?
  - Do I need to print things?
  - What do I get for the price?
  - Is there a subscription?
  - Can I use this in a classroom?
- Link: "Read all questions" → `/info/faq/`.
- Do not write new answers unless the owner approves; link to the FAQ anchors.

### 3.11 Final CTA

- One clear line and two buttons: "Browse the curriculum" and "Try a free resource".
- No newsletter, no popup, no countdown.

## 4. Copy slots

Do not write final prose in this milestone unless the owner approves it. Build with these slots and placeholders.

| Slot | Job | Source / status |
| --- | --- | --- |
| H1 | Promise + primary keyword, human | `[[OWNER: home H1]]` — propose 3 options in the handoff |
| Subhead | Who it is for + what they get | `[[OWNER: home subhead]]` |
| Primary CTA | Find your first lesson | Build default; owner approves the final label |
| Secondary CTA | Try a free resource | Build default; owner approves the final label |
| Trust strip | Pay once/no ads/no tracking | Existing footer/FAQ wording |
| Topic heading | "What do you want to teach today?" | Owner notes; confirm |
| Topic intro | One sentence | `[[OWNER: topic intro]]` |
| Faction path heading | "A path, not a pile" or owner | `[[OWNER: faction path heading]]` |
| Faction path intro | Explain the progression | Existing Philosophy excerpt, trimmed with permission |
| Level heading | "Start where they are" | `[[OWNER: level heading]]` |
| Promise cards | 3–4 concrete promises | Existing footer/FAQ copy; new lines `[[OWNER REVIEW]]` |
| Free resources intro | The free-over-time rule | Existing Free Resources copy, trimmed with permission |
| Helpful Hat intro | What it does | Existing Helpful Hat copy |
| Library intro | One sentence | `[[OWNER: library intro]]` |
| FAQ heading | "Questions" | Existing |
| Final CTA | One line | `[[OWNER: final CTA]]` |

Every line is logged in `docs/editorial/prose-log.md`. Placeholders are registered in `docs/placeholders.md`.

## 5. Interaction specification

### 5.1 Staff hero

- Uses M04 with `interactive: true`.
- Notes jiggle on hover and play a soft note on click.
- A visible sound toggle. No autoplay.
- Reduced motion: static, no drawing.

### 5.2 Subject and topic links

- Subject cards are `<a>` links to `/subject/<id>/`; topic links go to `/spell/<id>/`.
- Hover/focus raises the card slightly and brightens the icon; keyboard focus matches hover.
- The topics are grouped by subject with a heading, or shown in a responsive grid. All links are visible without JavaScript.
- If the owner later requests a filter, it must not remove links from the no-JS view; use a separate control with an explicit fallback.

### 5.3 Faction path

- Cards are links; hover raises them slightly and brightens the icon.
- Keyboard focus matches hover.
- No scroll-triggered animation that hides content. If a section fades in, it must be visible by default and only animate once; reduced motion shows final state.

### 5.4 Characters

- One character per section, as per M05.
- Subtle hover tilt only; no speech bubbles.

### 5.5 Sparkle / atmosphere

Allowed: a static star field or a few CSS star accents in the hero, a subtle grain, a gentle hover glow on the staff notes.

Not allowed: cursor-following particles, scroll-jacking, full-screen preloaders, autoplay audio, confetti, parallax that affects reading, a custom cursor.

## 6. SEO

- One `h1` that contains the primary intent (educational games / teaching resources / learning through play) without stuffing.
- Title and meta description are set in M09, but the home page needs a unique title now; use a working title and mark it `[[OWNER REVIEW]]`.
- At least 12 internal links to key hubs: curriculum, Helpful Hat, free resources, six subjects, six Factions, library, FAQ.
- The Faction path and subject cards are real links, not JS-only.
- Product cards use real product data and images.
- No hidden text, no keyword footer, no fake FAQ schema.
- Open Graph image is a placeholder until the owner supplies one (M09/M10).

## 7. Performance

- The LCP element is the headline, not an image or the staff.
- No hero image; the staff is SVG generated after first paint.
- Product images are lazy and responsive.
- The home JS module must be small (target ≤ 20 KB gzip including the staff; if the staff module is shared, do not double-count).
- No layout shift: reserve heights for the staff, characters, cards and product images.
- Home initial transfer budget: ≤ 700 KB.
- Test with the M11 method; record before/after.

## 8. Accessibility

- Logical heading order: h1, then h2 per section, h3 inside cards.
- All CTAs are links or buttons with clear labels; no "click here".
- The staff title is the h1; section headings are real headings.
- The topic chips/links have visible focus and 44px targets.
- The Faction path is a list (`<ol>` if order matters); screen readers hear the progression.
- The character is decorative unless it has a functional caption.
- Reduced motion and no-JS paths are complete.
- No section relies on hover to reveal essential text.

## 9. What to remove from the current home page

- The "Welcome!" banner and the old AI banner backgrounds.
- The block of philosophy text that duplicates `/info/philosophy/`; replace with a short path explanation and a link.
- The random "Latest Spells" list near the top; move it lower and make it intentional.
- The "Radiant Reviews" joke testimonials. Replace with the promise block, or use real quotes only with owner permission.
- The "Topics" list styled as plain boxes; replace with the subject/topic picker.
- The duplicated search sentence at the bottom; one search entry is enough.
- The seasonal promo can stay, but place it after the main path; it must not push the curriculum below the fold.

Keep the owner's existing copy where it is still doing a job. Do not delete the "We're magic" promises entirely; move the useful lines into the promise section or the footer.

## 10. Acceptance criteria

- [x] The page opens with the promise and a clear primary action, not "Welcome" and a banner. The `h1` is `Games that teach`; the CTAs sit directly under the subhead.
- [x] A first-time visitor can identify the audience and the product within five seconds. Checked at 1440×900: h1, subhead, both CTAs and the promise strip are above the fold.
- [x] The page contains a topic entry point, the Faction path, the levels, the promise, free resources, the Helpful Hat, latest resources, the library and a short FAQ.
- [x] All content is server-rendered and readable without JS. Verified in the built HTML: no section depends on a script; the only JS-only block is the optional seasonal promo at the end.
- [x] The staff hero animates once, is themed, and respects reduced motion. That behaviour is M04's component and was not re-tested this pass.
- [x] The sound interaction is user-initiated. The mute control named in the plan was removed by the owner in M04 ([ADR 0006](../docs/adr/0006-staff-banner-click-only-audio.md)), so there is no off state to control.
- [x] No fake reviews, ratings, numbers or urgency. The old "Radiant Reviews" block is gone; the promise block replaces it.
- [x] Every new/changed sentence is marked and logged in [docs/editorial/prose-log.md](../docs/editorial/prose-log.md); owner approval is still pending.
- [x] One h1; logical headings; 12+ internal links. The built home has one h1, h2 per section, h3 in cards and 60 unique internal links.
- [x] 360/768/1440; dark and light; no horizontal scrollbar. Checked in the local preview at 360, 768 and 1440, dark and light.
- [ ] Home transfer ≤ 700 KB; LCP headline; CLS ≤ 0.05. The transfer is ≈600 KB by file size (fonts 443 KB of it, a pre-existing M02 font set). LCP and CLS were not measured in a lab; that is M11.
- [ ] Owner has reviewed the page as a whole and signed off.

## 11. Verification

```bash
cd website
hugo --config hugo.toml,hugo.v2.toml --gc --minify --panicOnWarning --destination ../_gen/m06
hugo server --config hugo.toml,hugo.v2.toml --disableFastRender
```

Manual checklist:

- 5-second test with someone who has not seen the site: what is it, who is it for, what do I do?
- Scroll the whole page on mobile; note where attention drops.
- Keyboard through every link and control.
- Disable JS: the page still tells the story and links to everything.
- Reduced motion: no drawing, no bounce.
- Check the joke reviews are gone or clearly replaced.
- Check no placeholder ships (`grep -R "\[\[OWNER" ../_gen/m06`).

## 12. Risks and rollback

- **Risk:** the page becomes a long generic marketing scroll. Mitigation: every section must answer a real question and link to a real page; cut any section that only decorates.
- **Risk:** the owner's voice is lost in new copy. Mitigation: reuse existing copy, mark new lines, review with VOICE.md.
- **Risk:** too many characters. Mitigation: one per section, maximum.
- **Risk:** the staff + product images hurt LCP. Mitigation: headline is LCP, images lazy, staff after paint.
- **Rollback:** keep the M03 parity home template until M06 is signed off; switch back in one commit.

## 13. Handoff notes

```markdown
## Handoff — M06
- Files added: website/themes/thewaywardmelody-v2/assets/sass/_home.scss
- Files changed: layouts/home.html (rebuilt), assets/sass/main.scss (import),
  assets/sass/_base.scss (root overflow clip), assets/sass/_components.scss
  (heading ornaments below 640px), ROADMAP.md, this file,
  docs/editorial/prose-log.md, docs/placeholders.md, STYLES.md
- Files deleted: none. The M03 home template is in git history; switching back
  is one revert.
- Sections built: hero (staff + h1 + kicker + subhead + 2 CTAs + promise strip
  + the owner's M05 Professor Panda welcome scene), topic picker (six subject
  cards + twelve live /spell/ chips + search link), Faction path (six ordered
  steps + two side paths + philosophy link), six level cards, four promise
  cards, three free products, Helpful Hat panel + Wisdom Witch, four latest
  paid products, one article from each library shelf + Redmark Panda, six FAQ
  links, closing CTA. Seasonal promo kept, moved below the path.
- Copy reused: the trust strip; "What do you want to teach today?"; the
  Free Resources rule verbatim; the owner's welcome paragraphs (unchanged,
  still in Professor Panda's bubble); level labels/ages (levels.json), Faction
  names and subject names, spell labels, product and article titles.
- New copy/placeholders: the h1 and kicker, the subhead, CTA labels, section
  ledes, eight Faction one-liners, four promise cards, six FAQ labels and the
  closing line. All in the prose log with `pending`; three owner-review rows
  in docs/placeholders.md.
- Joke reviews decision: removed from the home template. The promise block is
  the default replacement; no real quotes exist to use.
- Interaction checks: staff hero draws once, click-to-play unchanged (M04);
  hover lift on cards and chips, keyboard focus uses the global focus ring;
  all content present without JS; reduced motion handled by the global rule
  and M04/M05 modules. Not clicked through: cart, search, audio.
- Performance numbers: V2 strict build exit 0, 966 pages in 25.5 s warm /
  32.6 s with the dev server running. CSS 90,019 B raw / 14,257 B gzip; shared
  JS 36,617 B min / 14,212 B gzip; home HTML 65,573 B raw / 14,073 B gzip;
  fonts 443 KB of the page; panda 32 KB; page texture 37 KB. Home initial
  transfer ≈600 KB by file size, inside the 700 KB budget. LCP/CLS not measured.
- Owner review notes: (1) the h1 ships as "Games that teach"; alternatives:
  "Play to learn", "A curriculum of games". (2) The CTA labels are the build
  defaults. (3) The "full catalog" link is "Browse the full curriculum" →
  /info/curriculum/, because no catalog page exists yet. (4) Promise copy and
  section ledes are agent-written in VOICE.md and need a pass. (5) Level 5 and
  6 have no products, so those cards link to the curriculum section instead of
  an empty /level/ page. (6) M04 visual sign-off is still open.
- Checks not run and why: Lighthouse/LCP/CLS (M11); screen reader; real audio
  playback; JS-disabled browser (the server-rendered markup was inspected
  instead); the full 966-page page matrix beyond the home page.
- Known pre-existing issues, not fixed here: product cards link the subject to
  `#` when a product has a subject outside the taxonomy (M08); the site-wide
  product grid squeezes the horizontal card at three columns (M08); the store
  notice, missing product header images and the Snipcart `en-us` locale 404 are
  M03/M04-era issues.
- Placeholders added: home copy approvals (docs/placeholders.md).
- Prose changes: this milestone's rows in docs/editorial/prose-log.md.
- Follow-ups (not done here): M07 navigation/search, M08 product card and
  catalog page, M09 home metadata/OG, M10 landing copy, M11 LCP/CLS and font
  budget, M12 accessibility audit, M14 cutover.
- Next milestone ready? M07 was already unblocked by M03. M06 is ready for
  owner review; M10/M11/M12 stay blocked until that review and M04 sign-off.
```
