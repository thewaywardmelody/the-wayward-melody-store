import { say } from "./index";

export default function fullscreen(button: HTMLButtonElement): void {
  const stage = document.querySelector<HTMLElement>("[data-quiz-stage]");
  if (!stage) return;
  const body = document.body;
  const fullscreenButtons = [button];

  const refused = body.dataset.fullscreenRefused ?? "This browser would not open fullscreen.";
  const unsupported = body.dataset.fullscreenUnsupported ?? "Fullscreen is not available in this browser.";

  const paint = (): void => {
    const active = document.fullscreenElement === stage;
    for (const button of fullscreenButtons) {
      button.setAttribute("aria-pressed", String(active));
      const label = button.querySelector<HTMLElement>("[data-fullscreen-label]");
      if (label) {
        label.textContent = active
          ? (button.dataset.labelExit ?? "Exit fullscreen")
          : (button.dataset.labelEnter ?? "Fullscreen");
      }
    }
  };

  if (typeof stage.requestFullscreen !== "function") {
    /* Keep the controls visible: a disabled-looking dead button is worse than
       one that explains why the browser cannot do this. */
    for (const button of fullscreenButtons) {
      button.addEventListener("click", () => say(unsupported));
    }
  } else {
    for (const button of fullscreenButtons) {
      button.addEventListener("click", () => {
        if (document.fullscreenElement) {
          void document.exitFullscreen().catch(() => say(refused));
          return;
        }
        say("");
        let request: Promise<void> | undefined;
        try {
          request = stage.requestFullscreen();
        } catch {
          say(refused);
          return;
        }
        if (request && typeof request.catch === "function") {
          /* A browser that refuses can reject; one that has been told not to
             may leave the promise pending. Neither is allowed to look like a
             silent success. */
          const timeout = window.setTimeout(() => {
            if (document.fullscreenElement !== stage) say(refused);
          }, 1200);
          const clear = (): void => window.clearTimeout(timeout);
          void request
            .then(() => {
              clear();
              if (document.fullscreenElement === stage) say("");
            })
            .catch(() => {
              clear();
              say(refused);
            });
        }
      });
    }

    document.addEventListener("fullscreenchange", () => {
      if (document.fullscreenElement === stage) say("");
      paint();
    });
    document.addEventListener("fullscreenerror", () => say(refused));
  }

  paint();
}
