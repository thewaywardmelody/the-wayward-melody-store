const STORAGE_KEY = "light-mode";

const readLightMode = (): boolean => {
  try {
    return localStorage.getItem(STORAGE_KEY) === "true";
  } catch (error) {
    // Storage can be unavailable in private mode; the dark default still works.
    return false;
  }
};

const writeLightMode = (value: boolean): void => {
  try {
    localStorage.setItem(STORAGE_KEY, String(value));
  } catch (error) {
    // Keep the toggle working for this page even when the preference cannot persist.
  }
};

const applyMode = (lightMode: boolean): void => {
  const root = document.documentElement;
  root.classList.toggle("light-mode", lightMode);
  root.classList.toggle("dark-mode", !lightMode);

  for (const button of document.querySelectorAll<HTMLElement>("[data-theme-toggle]")) {
    button.setAttribute("aria-pressed", String(lightMode));
    const label = button.querySelector<HTMLElement>("[data-theme-toggle-label]");
    if (label) {
      // The labels come from i18n through data attributes; the English strings
      // are only the fallback for a template that forgot them.
      const toLight = button.dataset.labelLight ?? "Switch to light mode";
      const toDark = button.dataset.labelDark ?? "Switch to dark mode";
      label.textContent = lightMode ? toDark : toLight;
    }
  }
};

export const loadLightDarkMode = (): void => {
  let lightMode = readLightMode();
  applyMode(lightMode);

  for (const button of document.querySelectorAll<HTMLButtonElement>("[data-theme-toggle]")) {
    button.addEventListener("click", () => {
      lightMode = !lightMode;
      writeLightMode(lightMode);
      applyMode(lightMode);
    });
  }
};
