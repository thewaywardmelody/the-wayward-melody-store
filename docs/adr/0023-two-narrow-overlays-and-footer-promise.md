# ADR 0023 — Two narrow-screen overlays and the footer promise in flow

- **Status:** Accepted
- **Date:** 2026-11-26
- **Decision owner:** Tiamo Pastoor
- **Milestone:** Owner request (outside the numbered milestones)
- **Related:** `layouts/_partials/navigation/header.html`, `navigation/search-field.html`, `navigation/footer.html`, `assets/js/navigation.ts`, `assets/sass/_layout.scss`, STYLES.md §6

## Context

On narrow screens the Factions pill and the Menu button opened the same
`#site-menu` sheet: `navigation.ts` intercepted the Factions summary, closed
its own panel and opened the menu, whose first group was a second copy of the
Faction list. The two pills therefore offered the same menu, the cart total was
buried inside it, and the language and mode controls sat below the Factions
list. The owner asked for two separate overlays, a menu button that shows the
cart total, and a fixed order inside the menu overlay.

Separately, the owner's "We're magic!" promises were rendered inside a footer
`<details>`, so the whole section was invisible until a reader found and opened
a small "What we promise" summary. The owner asked for the section to stand in
the footer flow after the brand intro.

## Decision

**Factions has its own overlay.** The pill remains a native `<details>`. Below
`$viewport-l` with JavaScript, `.nav-factions-panel` is promoted to a fixed,
full-viewport sheet with the same head and close control as the menu, the
Faction list and the current-Faction line. It contains no navigation links. The
native disclosure opens it without JavaScript; the close button, Escape,
outside click, focus trap and scroll lock are enhancements. Without JavaScript
the panel remains the small absolute dropdown.

**The menu has only the rest.** The menu button opens `#site-menu`; the Factions
summary no longer touches it. The sheet is ordered head, cart, search, language
picker, mode picker, primary links. The Factions copy is removed from the
sheet. The header's own cart and search field are hidden inside the open panel
and replaced by copies at the top; above `$viewport-l` the copies are hidden
and the written-out controls return. The second search field gets its own id,
so both labels point at the right input. Snipcart updates every
`.snipcart-items-count` and `.snipcart-total-price`, so the panel cart and the
button total stay live.

**The menu button shows the cart total.** Its label stacks "Menu" over a small
cart icon and `.snipcart-total-price`, with a visually hidden "Cart:" prefix.
The two-line shape keeps the button clear of the centred mark at 360 px; the
written-out header and the wide-screen button are unchanged.

**The footer promise is a section.** `footer.html` renders
`section.footer-promise` after `.footer-intro`: a localized "What we promise"
kicker, the big "We're magic!" heading and the owner's six promises. The
`<details>`, summary and collapsed body are removed. The list keeps a 42rem
measure inside a 46rem centred block, so the prose stays readable while the
section follows the footer's flow.

## Consequences

- The two header pills now do different jobs, and the Factions list exists once
  in the header overlay instead of twice in the menu.
- The cart total is visible before opening the menu.
- The menu's first rows are the controls a narrow-screen reader needs most;
  the primary links follow after the language and mode pickers.
- Two `snipcart-checkout` triggers and two search forms exist in the DOM. One
  of each is `display: none` at every breakpoint, so they are out of the
  accessibility tree and cannot be focused; ids are suffixed.
- The footer grows by the height of the promise list on every page. That is the
  owner's requested trade: the content is no longer hidden by default.
- Both overlays lock the page while open; Escape, the close control, an outside
  click and crossing the breakpoint all release it. The menu button's
  `aria-expanded` tracks the menu sheet only; the Factions summary keeps native
  `<details>` state.

## Alternatives considered

- Keep one sheet and give its Factions group an anchor at the top. That still
  puts the Factions list in the Menu menu and leaves the cart buried.
- Make both pills JS-only panels. The native `<details>` keeps the Factions
  list usable without the module and gives correct disclosure semantics.
- Keep the footer promise as a disclosure and open it by default. A `<details
  open>` still reads as a fold-out, and closing it hides the owner's copy
  again; the section is the honest markup.
- Reorder the menu sheet with CSS on flattened `display: contents` wrappers.
  Pulling the cart and search out of their desktop groups would break the
  header's grid at the intermediate breakpoint and lose the nav list's gap.

## Undo

Revert the files listed above. No data, dependency, content string or migration
is added; the existing `footer_promise`, `nav_menu`, `nav_close` and
`cart_label` strings are reused.
