import { isStill } from "../stars";
import { inTurn, rest } from "./index";

export default function ending(host: HTMLElement): () => void {
  const player = host.dataset.watch === "quiz" ? document.querySelector("pq-trivia") : null;
  const wake = rest([host]);
  let stop: (() => void) | undefined;
  let watcher: IntersectionObserver | MutationObserver | undefined;
  let finished = false;

  const finish = (): void => {
    if (finished) return;
    finished = true;
    watcher?.disconnect();
    host.hidden = false;
    if (host.dataset.watch === "quiz") host.scrollIntoView?.({ block: "nearest", behavior: isStill() ? "auto" : "smooth" });
    document.dispatchEvent(new CustomEvent("wayward:play", { detail: { bar: true } }));
    if (isStill()) host.dataset.state = "done";
    else stop = inTurn(host, "ending", 2400, () => (host.dataset.state = "arriving"));
  };

  host.dataset.state = isStill() ? "done" : "waiting";
  if (player) {
    watcher = new MutationObserver(() => {
      if (player.querySelector(".pq-screen-end, .pq-screen-results")) finish();
    });
    watcher.observe(player, { childList: true, subtree: true });
  } else if (host.dataset.watch !== "quiz") {
    watcher = new IntersectionObserver((entries) => {
      if (!entries.some((entry) => entry.isIntersecting)) return;
      finish();
    }, { threshold: 0.4 });
    watcher.observe(host);
  }

  return () => {
    watcher?.disconnect();
    wake();
    stop?.();
    host.dataset.state = "done";
  };
}
