# Visual Review and Style Ownership

A style change is not done when the build passes. The build proves the template
ran; it does not prove the rule won, that the variant exists on a page, or that
two columns line up. This document is the missing gate behind "sweep the site
and fix the style issues".

## 1. When this applies

Any change to:

- a layout or partial that emits visible markup;
- SCSS, tokens, themes or utilities;
- a component with more than one shape (card vertical/horizontal, header wide/
  drawer, footer column/browse row);
- a request that says "sweep", "polish", "fix all style issues" or "make it
  consistent".

A copy edit or a data change does not need it.

## 2. The sequence

### 2.1 Build and audit

```bash
cd website
hugo --gc --minify --destination ../_gen/stylecheck
cd ..
bun scripts/style-audit.ts _gen/stylecheck
bun scripts/visual-audit.ts _gen/stylecheck
```

The static audit fails on three things a build cannot see:

- a component class defined in more than one SCSS file;
- a footer link or control that is not using the one footer recipe;
- a card variant defined in CSS but rendered on zero pages.

Fix every hard failure before looking at the page. Warnings are listed so they
are not lost; decide whether each is a real leftover or a TypeScript state
class.

The browser audit serves the build, opens Chromium at 1440 / 768 / 360 in light
and dark mode, and checks footer icon/heading/text edges, row pitch, the
restored footer sections, card width and split, image fit, failed images and
horizontal scrollability. It writes screenshots to `_gen/visual/`. Its first
run on a machine needs the pinned dependency and its Chromium:

```bash
bun install
bunx playwright install chromium
```

The two audits are complementary. The static audit knows which rule owns a
class; the browser audit knows what the reader actually gets.

### 2.2 Inventory the component

Find every call site before editing:

```bash
rg -n "product-summary|product-list" website/themes/thewaywardmelody-v2/layouts
rg -n "footer-(list|link|meta|taxonomy|grid)" website/themes/thewaywardmelody-v2
```

Write down:

- the partial that owns the markup;
- the one SCSS file that owns the class;
- every modifier (`--vertical`, `--horizontal`, `-small`, `-external`);
- every region that renders it.

If a modifier has no page that renders it, it is not a working variant. Either
make it reachable or delete it. "Defined in CSS" is not "working".

### 2.3 Render every variant

The browser audit opens the five-page minimum (including the Dutch home) in
**360, 768 and 1440**, in light and dark mode. Use it for the known shapes. Open a page by hand as well when
the change introduces a state the script does not model (an open menu, a
hover-only affordance, a new breakpoint). Use the static build
(`_gen/stylecheck`) or the filtered dev server, not a template read.

For the footer and product card, the minimum page set is:

| Page | What it proves |
| --- | --- |
| `/` | Home shelf cards, footer, light/dark |
| one Faction listing (`/teachers/`) | card grid, band, actions, footer |
| one term listing (`/charm/.../` or `/level/.../`) | same card partial on a second container |
| one product page | card at the end of the page, footer |
| one library page | prose page footer |
| `/404.html` | shell without content |

At 1440 a horizontal card must be horizontal; below `$viewport-l` it is allowed
to stack. Check both states. At 360 no card may overflow, and the footer
columns must share a left edge.

### 2.4 Measure, do not eyeball

For alignment claims, read the geometry. `scripts/visual-audit.ts` automates the
known ones:

- each footer heading, its first icon and its link text start at the column's
  left edge (the icon offset may differ from the text offset, but both must be
  the same in every column);
- the row pitch is the same in every column;
- a horizontal card is 50rem wide and split 50/50 at desktop, and one column
  wide and stacked below 960px;
- vertical media fills the card's inner width.

Record the numbers in the handoff. "Looks aligned" is not evidence. A 224 px
image in an 866 px card is a stretched card, not a horizontal one; a 1208 px
horizontal card is a banner, not a card.

### 2.5 Check the neighbours

A card's height is decided by its grid row, not by its own content. If one card
spans columns beside another, the taller card stretches the shorter one. Test
the variant next to the content it will live with, not in isolation. The same
is true for a footer column: its row pitch is set by the tallest column.

### 2.6 Delete in the same change

A style change that adds a rule and leaves the old one is a new bug. Remove:

- the duplicate class block in the other SCSS file;
- the V1 utility that the component no longer needs;
- the modifier with no page;
- the commented-out rule and the `style=""` workaround.

### 2.7 Report

Use the handoff template, plus:

```markdown
## Style evidence
- Static audit: `bun scripts/style-audit.ts _gen/stylecheck` — pass/fail
- Browser audit: `bun scripts/visual-audit.ts _gen/stylecheck` — pass/fail
- Variants rendered: vertical (page/width), horizontal (page/width)
- Footer: heading x / icon x / text x / row pitch in each column
- Widths: 360 / 768 / 1440
- Modes: light / dark
- Screenshots: `_gen/visual/`
- Not checked:
```

## 3. Ownership rules

1. **One class, one owner.** A component class is defined in one SCSS file. A
   contextual rule starts with the context class (`.nav-factions-panel
   .faction-list`), not with the component class, so it does not claim
   ownership.
2. **One region, one link recipe.** A footer, header or card action group uses
   one class for every link and control. Descendant selectors are not a recipe;
   they let a new link opt out silently.
3. **A variant needs a rendered example.** CSS plus a documentation sentence is
   not a variant.
4. **Utilities do not own geometry.** A utility may adjust one concern. If a
   utility overrides a component's core display, padding or width, the
   component is incomplete.
5. **No sweep without a list.** "Fix all style issues" means: list the
   components, then produce evidence for each. If the list is not written, the
   sweep is not done.

## 4. Definition of a style bug

At least one of:

- the class is in the HTML but its rule is not in the compiled CSS, or another
  file's rule wins;
- a documented variant renders on zero pages;
- one region has more than one link recipe (font, inset, hover, row pitch);
- two classes own the same property for the same component;
- the computed geometry differs from the documented shape (stretched card,
  indented column, mismatched row pitch);
- a V1 utility or component survives with no call site.

## 5. Known failure patterns

| Pattern | Symptom | Check |
| --- | --- | --- |
| Duplicate owner | A change in one file does nothing | `style-audit` duplicate list |
| Equal-height stretch | Horizontal card becomes a tall strip with empty body | measure card/media height beside a vertical card |
| Utility override | Component padding/font disappears | inspect computed style, not the SCSS |
| Unreachable variant | Docs say two shapes, page shows one | count rendered modifier classes |
| Orphaned V1 class | One column/button looks like the old site | audit unused/undefined component classes |
| Region drift | Some footer links use heading font and pill hover | audit footer recipe; compare text x |
| Full-width banner | Horizontal card is wider than two columns and reads as a strip | browser audit card width; cap at 50rem |

## 6. Stop conditions

Stop and report, do not "fix" by guessing, when:

- a variant has no page to render it (needs a content or template decision);
- the correct link recipe is a design choice between two owner-approved looks;
- an old component was intentionally dropped and restoring it would add
  content or prose;
- the fix requires a new dependency or a browser tool the owner has not
  approved.

The honest end to a style pass is a list of components with evidence and a
short list of decisions the owner still owns. It is not "swept".
