import { say } from "./index";

// One button, three outcomes: the platform share sheet, a copied link, or a
// quiet failure message. Never a silent click.
export default function share(button: HTMLButtonElement): void {
  const url = button.dataset.shareUrl ?? window.location.href;
  const label = button.querySelector<HTMLElement>("[data-share-label]");
  const original = label?.textContent ?? "";
  const copied = button.dataset.labelCopied ?? "Link copied";

  const flash = (message: string): void => {
    if (label) label.textContent = message;
    say(message);
    window.setTimeout(() => {
      if (label) label.textContent = original;
      say("");
    }, 2000);
  };

  const copy = (): void => {
    void navigator.clipboard
      .writeText(url)
      .then(() => flash(copied))
      .catch(() => say(button.dataset.labelShare ?? "Share"));
  };

  button.addEventListener("click", () => {
    if (typeof navigator.share === "function") {
      void navigator
        .share({ title: document.title, url })
        .then(() => say(""))
        .catch((error: unknown) => {
          // Closing the share sheet is not a failure; nothing to copy then.
          if (error instanceof DOMException && error.name === "AbortError") return;
          copy();
        });
      return;
    }
    copy();
  });
}
