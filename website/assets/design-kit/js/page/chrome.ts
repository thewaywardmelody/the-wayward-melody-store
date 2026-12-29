// shared-kit — chrome
//
// Colour theme, header disclosures and the full-screen menu. One copy for every
// surface: a site's own script must not reimplement any of this. Every control
// degrades without it (the dark theme stands, the header is a static row, the
// menu button does nothing and the page is still readable).

import { connect, THEME_KEY } from "./host";
import { look } from "./look";

type Theme = "dark" | "light" | "high-contrast";

const root = document.documentElement;
const body = document.body;

const currentTheme = (): Theme => {
  const value = root.dataset.theme;
  return value === "light" || value === "high-contrast" ? value : "dark";
};

const choices = Array.from(
  document.querySelectorAll<HTMLElement>("[data-theme-choice]"),
);

const paintTheme = (): void => {
  const theme = currentTheme();
  if (root.dataset.theme !== theme) root.dataset.theme = theme;
  for (const toggle of document.querySelectorAll<HTMLElement>("[data-theme-current]")) {
    toggle.dataset.themeCurrent = theme;
  }
  for (const choice of choices) {
    choice.setAttribute("aria-pressed", String(choice.dataset.themeChoice === theme));
  }
};

const setTheme = (theme: Theme): void => {
  root.dataset.theme = theme;
  try {
    localStorage.setItem(THEME_KEY, theme);
  } catch {
    /* Private mode can refuse storage; the choice still applies this visit. */
  }
  paintTheme();
};

// Paint once at start: the toggle's icon and label follow the theme on every
// page, picker or not. Then hand the page's settings to every tool on it, and
// repaint when the state on <html> changes elsewhere (another tab, going back).
paintTheme();
connect();
look();
new MutationObserver(paintTheme).observe(root, { attributes: true, attributeFilter: ["data-theme"] });

if (choices.length > 0) {
  // One delegated handler serves the desktop menu and the full-screen menu.
  document.addEventListener("click", (event) => {
    const choice = (event.target as HTMLElement).closest<HTMLElement>(
      "[data-theme-choice]",
    );
    if (!choice) return;
    const value = choice.dataset.themeChoice;
    if (value === "light" || value === "dark" || value === "high-contrast") {
      setTheme(value);
    }
  });
}

/* ------------------------------------------------------ header disclosures */

for (const picker of document.querySelectorAll<HTMLDetailsElement>(
  ".surface-picker, .look-drawer, .site-menu",
)) {
  document.addEventListener("click", (event) => {
    if (!picker.open) return;
    if (picker.contains(event.target as Node)) return;
    picker.open = false;
  });

  picker.addEventListener("keydown", (event) => {
    if (event.key !== "Escape" || !picker.open) return;
    picker.open = false;
    picker.querySelector<HTMLElement>("summary")?.focus();
  });
}

/* ------------------------------------------------------- full-screen menu */

const menuDialog = document.querySelector<HTMLDialogElement>("[data-menu-dialog]");
const menuOpen = document.querySelector<HTMLButtonElement>("[data-menu-open]");

if (menuDialog && menuOpen) {
  menuOpen.addEventListener("click", () => {
    if (menuDialog.open) return;
    menuDialog.showModal();
    menuOpen.setAttribute("aria-expanded", "true");
  });

  for (const close of menuDialog.querySelectorAll<HTMLElement>("[data-menu-close]")) {
    close.addEventListener("click", () => menuDialog.close());
  }

  // The native dialog already traps focus and answers Escape. A click on the
  // padding around its content closes it, like every mobile menu.
  menuDialog.addEventListener("click", (event) => {
    if (event.target === menuDialog) menuDialog.close();
  });

  menuDialog.addEventListener("close", () => {
    menuOpen.setAttribute("aria-expanded", "false");
    menuOpen.focus();
  });
}
