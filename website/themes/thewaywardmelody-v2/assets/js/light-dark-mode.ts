const STORAGE_KEY = "theme-mode";
const LEGACY_KEY = "light-mode";

type Mode = "light" | "dark" | "contrast";

const isMode = (value: string | null): value is Mode =>
  value === "light" || value === "dark" || value === "contrast";

const readMode = (): Mode => {
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (isMode(stored)) return stored;
    // Visitors from the two-mode header stored a boolean; keep their choice.
    if (localStorage.getItem(LEGACY_KEY) === "true") return "light";
  } catch (error) {
    // Storage can be unavailable in private mode; the dark default still works.
  }
  return "dark";
};

const writeMode = (mode: Mode): void => {
  try {
    localStorage.setItem(STORAGE_KEY, mode);
  } catch (error) {
    // Keep the picker working for this page even when the preference cannot persist.
  }
};

const applyMode = (mode: Mode): void => {
  const root = document.documentElement;
  root.classList.toggle("light-mode", mode === "light");
  root.classList.toggle("dark-mode", mode === "dark");
  root.classList.toggle("high-contrast", mode === "contrast");

  // Each option carries the localised name of its mode, so the summary reads
  // in the page language without a second set of data attributes.
  let name = "";
  for (const option of document.querySelectorAll<HTMLElement>("[data-theme-mode]")) {
    const chosen = option.dataset.themeMode === mode;
    option.setAttribute("aria-pressed", String(chosen));
    if (chosen) name = option.textContent?.trim() ?? "";
  }
  for (const label of document.querySelectorAll<HTMLElement>("[data-theme-mode-name]")) {
    if (name) label.textContent = name;
  }

  // The footer keeps a single button: it flips the two plain modes, so a reader
  // in high contrast always has a one-press way back to a normal palette.
  for (const button of document.querySelectorAll<HTMLElement>("[data-theme-toggle]")) {
    const light = mode === "light";
    button.setAttribute("aria-pressed", String(light));
    const label = button.querySelector<HTMLElement>("[data-theme-toggle-label]");
    if (label) {
      const toLight = button.dataset.labelLight ?? "Switch to light mode";
      const toDark = button.dataset.labelDark ?? "Switch to dark mode";
      label.textContent = light ? toDark : toLight;
    }
  }
};

export const loadLightDarkMode = (): void => {
  let mode = readMode();
  applyMode(mode);

  for (const option of document.querySelectorAll<HTMLButtonElement>("[data-theme-mode]")) {
    option.addEventListener("click", () => {
      const next = option.dataset.themeMode ?? null;
      if (!isMode(next)) return;
      mode = next;
      writeMode(mode);
      applyMode(mode);
      // Choosing ends the interaction: close the sheet and return focus to the
      // summary that opened it, so keyboard readers are not left in a closed panel.
      const details = option.closest("details");
      if (details?.open) {
        details.open = false;
        details.querySelector("summary")?.focus();
      }
    });
  }

  for (const button of document.querySelectorAll<HTMLButtonElement>("[data-theme-toggle]")) {
    button.addEventListener("click", () => {
      mode = mode === "light" ? "dark" : "light";
      writeMode(mode);
      applyMode(mode);
    });
  }
};
