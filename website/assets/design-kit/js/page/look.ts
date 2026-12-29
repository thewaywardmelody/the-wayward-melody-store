// shared-kit — look
//
// What the look drawer does besides colour: it gets out of the way once a choice
// is made, and it holds "Stand still". The colour itself is chrome's job, the
// tools hear about stillness through host.ts.

export const STILL_KEY = "tww-still";

export const look = (win: Window & typeof globalThis = window): (() => void) => {
  const page = win.document;
  const root = page.documentElement;
  const leaving = new win.AbortController();
  const { signal } = leaving;

  const paint = (): void => {
    const still = root.getAttribute("data-motion") === "still";
    for (const toggle of page.querySelectorAll("[data-still-toggle]")) toggle.setAttribute("aria-pressed", String(still));
  };

  const close = (from: Element): void => {
    const drawer = from.closest<HTMLDetailsElement>(".look-drawer");
    if (drawer?.open) {
      drawer.open = false;
      drawer.querySelector<HTMLElement>("summary")?.focus();
    }
    const menu = from.closest<HTMLDialogElement>("[data-menu-dialog]");
    if (!menu?.open) return;
    if (menu.close) menu.close();
    else menu.open = false;
  };

  const click = (event: Event): void => {
    const target = event.target as Element;
    if (target.closest?.("[data-still-toggle]")) {
      const still = root.getAttribute("data-motion") !== "still";
      if (still) root.setAttribute("data-motion", "still");
      else root.removeAttribute("data-motion");
      try {
        win.localStorage.setItem(STILL_KEY, still ? "on" : "off");
      } catch {
        /* The choice still holds for this visit. */
      }
      paint();
      return;
    }
    const choice = target.closest?.("[data-theme-choice]");
    if (choice) close(choice);
  };

  paint();
  page.addEventListener("click", click, { signal });
  return () => leaving.abort();
};
