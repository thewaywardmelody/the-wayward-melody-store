// Navigation (M07).
//
// Progressive enhancement for the header: the mobile panel, its focus trap,
// Escape handling and scroll lock, plus Escape and outside-click for the
// Factions disclosure. The links themselves work without this module.

// Matches the compact header in _layout.scss ($viewport-l): above it the links
// stay written out (on two lines between $viewport-l and $viewport-xl).
const MOBILE_QUERY = "(max-width: 960px)";

const focusableSelector =
  'a[href], button:not([disabled]), summary, input, select, textarea, [tabindex]:not([tabindex="-1"])';

const getFocusable = (root: HTMLElement): HTMLElement[] =>
  Array.from(root.querySelectorAll<HTMLElement>(focusableSelector)).filter(
    (element) => element.getClientRects().length > 0,
  );

const activateNavigation = (): void => {
  const header = document.querySelector<HTMLElement>("[data-site-header]");
  const menu = document.getElementById("site-menu");
  const toggle = document.querySelector<HTMLButtonElement>("[data-menu-toggle]");
  if (!header || !menu || !toggle) return;

  const mobile = window.matchMedia(MOBILE_QUERY);
  const isOpen = (): boolean => header.dataset.menuOpen === "true";

  const openMenu = (): void => {
    header.dataset.menuOpen = "true";
    toggle.setAttribute("aria-expanded", "true");
    document.documentElement.classList.add("menu-open");
    const first = menu.querySelector<HTMLElement>(focusableSelector);
    first?.focus();
  };

  const closeMenu = (returnFocus: boolean): void => {
    if (!isOpen()) return;
    delete header.dataset.menuOpen;
    toggle.setAttribute("aria-expanded", "false");
    document.documentElement.classList.remove("menu-open");
    if (returnFocus) toggle.focus();
  };

  toggle.addEventListener("click", () => {
    if (isOpen()) closeMenu(true);
    else openMenu();
  });

  for (const button of Array.from(
    menu.querySelectorAll<HTMLButtonElement>("[data-menu-close]"),
  )) {
    button.addEventListener("click", () => closeMenu(true));
  }

  // Following a link closes the panel; the browser is leaving the page anyway.
  menu.addEventListener("click", (event) => {
    if (!(event.target instanceof Element)) return;
    if (event.target.closest("a[href]")) closeMenu(false);
  });

  document.addEventListener("keydown", (event) => {
    if (!isOpen()) return;

    if (event.key === "Escape") {
      event.preventDefault();
      closeMenu(true);
      return;
    }

    if (event.key !== "Tab") return;

    const focusable = getFocusable(menu);
    if (!focusable.length) return;
    const first = focusable[0];
    const last = focusable[focusable.length - 1];

    if (event.shiftKey && document.activeElement === first) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault();
      first.focus();
    }
  });

  // Leaving the mobile range must not strand an open panel or a locked page.
  const onBreakpointChange = (): void => {
    if (!mobile.matches) closeMenu(false);
  };
  if (typeof mobile.addEventListener === "function") {
    mobile.addEventListener("change", onBreakpointChange);
  } else {
    mobile.addListener(onBreakpointChange);
  }

  // Factions and the language picker share one disclosure behaviour: one open
  // at a time, closed by an outside click or Escape.
  const disclosures = Array.from(
    header.querySelectorAll<HTMLDetailsElement>("[data-disclosure]"),
  );
  if (!disclosures.length) return;

  disclosures.forEach((disclosure) => {
    disclosure.addEventListener("toggle", () => {
      if (!disclosure.open) return;
      disclosures.forEach((other) => {
        if (other !== disclosure) other.open = false;
      });
    });
  });

  document.addEventListener("click", (event) => {
    disclosures.forEach((disclosure) => {
      if (!disclosure.open) return;
      if (event.target instanceof Node && disclosure.contains(event.target)) return;
      disclosure.open = false;
    });
  });

  document.addEventListener("keydown", (event) => {
    if (event.key !== "Escape" || isOpen()) return;
    const open = disclosures.find((disclosure) => disclosure.open);
    if (!open) return;
    open.open = false;
    open.querySelector<HTMLElement>("summary")?.focus();
  });
};

export default activateNavigation;
