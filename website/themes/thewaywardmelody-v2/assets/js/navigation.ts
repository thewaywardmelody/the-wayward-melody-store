// Navigation (M07).
//
// Progressive enhancement for the header: the two narrow-screen overlays (the
// Menu panel and the Factions panel), their focus traps, Escape handling and
// scroll lock, plus Escape and outside-click for the header's disclosures. The
// links themselves work without this module.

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

  // The Factions pill keeps its native <details>: on narrow screens the panel
  // is promoted to a viewport overlay in CSS, so opening it needs no script.
  const factions = header.querySelector<HTMLDetailsElement>(".nav-factions");
  const factionsSummary = factions?.querySelector<HTMLElement>(".nav-factions-summary");
  const factionsClose = factions?.querySelector<HTMLButtonElement>("[data-factions-close]");
  let opener: HTMLElement = toggle;

  // Either overlay locks the page. The Factions overlay's state lives in the
  // native details element, so it is read here rather than mirrored.
  const syncScrollLock = (): void => {
    const factionsOpen = Boolean(factions?.open && mobile.matches);
    document.documentElement.classList.toggle("menu-open", isOpen() || factionsOpen);
  };

  const openMenu = (from: HTMLElement, focusTarget?: Element | null): void => {
    if (factions?.open) factions.open = false;
    opener = from;
    header.dataset.menuOpen = "true";
    toggle.setAttribute("aria-expanded", "true");
    syncScrollLock();
    const first = focusTarget ?? menu.querySelector<HTMLElement>(focusableSelector);
    if (first instanceof HTMLElement) first.focus();
  };

  const closeMenu = (returnFocus: boolean): void => {
    if (!isOpen()) return;
    delete header.dataset.menuOpen;
    toggle.setAttribute("aria-expanded", "false");
    syncScrollLock();
    if (returnFocus) opener.focus();
  };

  toggle.addEventListener("click", () => {
    if (isOpen()) closeMenu(true);
    else openMenu(toggle);
  });

  if (factions) {
    factions.addEventListener("toggle", () => {
      if (factions.open && mobile.matches) {
        if (isOpen()) closeMenu(false);
        const first = factionsClose ?? factions.querySelector<HTMLElement>(focusableSelector);
        first?.focus();
      }
      syncScrollLock();
    });

    factionsClose?.addEventListener("click", () => {
      factions.open = false;
      factionsSummary?.focus();
    });
  }

  for (const button of Array.from(
    menu.querySelectorAll<HTMLButtonElement>("[data-menu-close]"),
  )) {
    button.addEventListener("click", () => closeMenu(true));
  }

  // Following a link or opening the cart closes the panel; the page is leaving
  // or a modal is taking over, and a locked background would strand the reader.
  menu.addEventListener("click", (event) => {
    if (!(event.target instanceof Element)) return;
    if (event.target.closest("a[href], .checkoutearth-checkout")) closeMenu(false);
  });

  document.addEventListener("keydown", (event) => {
    let activeOverlay: HTMLElement | null = null;
    if (isOpen()) activeOverlay = menu;
    else if (factions?.open && mobile.matches) {
      activeOverlay = factions.querySelector<HTMLElement>(".nav-factions-panel");
    }
    if (!activeOverlay) return;

    if (event.key === "Escape") {
      event.preventDefault();
      if (isOpen()) {
        closeMenu(true);
      } else if (factions) {
        factions.open = false;
        factionsSummary?.focus();
      }
      return;
    }

    if (event.key !== "Tab") return;

    const focusable = getFocusable(activeOverlay);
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

  // Leaving the mobile range must not strand an open overlay, a locked page or
  // a disclosure that is never meant to open there.
  const onBreakpointChange = (): void => {
    closeMenu(false);
    if (factions) factions.open = false;
    syncScrollLock();
  };
  if (typeof mobile.addEventListener === "function") {
    mobile.addEventListener("change", onBreakpointChange);
  } else {
    mobile.addListener(onBreakpointChange);
  }
  syncScrollLock();

  // The language picker, theme picker and Factions share one disclosure
  // behaviour: one open at a time, closed by an outside click or Escape.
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
      syncScrollLock();
    });
  });

  document.addEventListener("click", (event) => {
    disclosures.forEach((disclosure) => {
      if (!disclosure.open) return;
      if (event.target instanceof Node && disclosure.contains(event.target)) return;
      disclosure.open = false;
    });
    syncScrollLock();
  });

  document.addEventListener("keydown", (event) => {
    // The overlay handler above already dealt with this Escape.
    if (event.defaultPrevented) return;
    if (event.key !== "Escape" || isOpen()) return;
    const open = disclosures.find((disclosure) => disclosure.open);
    if (!open) return;
    open.open = false;
    open.querySelector<HTMLElement>("summary")?.focus();
    syncScrollLock();
  });
};

export default activateNavigation;
