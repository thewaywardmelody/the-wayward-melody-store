const wave = (x: number): number => Math.sin(x * Math.PI * 4) * 7;

const line = (offset: number): string => `M${Array.from({ length: 61 }, (_, step) => `${step * 10} ${(21 + offset * 5 + wave(step / 60)).toFixed(1)}`).join("L")}`;

export default function initJourney(): (() => void) | undefined {
  const stage = document.querySelector<HTMLElement>("[data-quiz-stage]");
  const player = stage?.querySelector("pq-trivia");
  if (!stage || !player) return;
  const journey = document.createElement("div");
  journey.className = "quiz-journey";
  journey.hidden = true;
  journey.setAttribute("aria-hidden", "true");
  journey.innerHTML = `<svg viewBox="0 0 600 42" preserveAspectRatio="none">${[-2, -1, 0, 1, 2].map((offset) => `<path d="${line(offset)}"/>`).join("")}</svg><i></i>`;
  stage.append(journey);
  let resizer: ResizeObserver | undefined;
  const follow = (): void => {
    const [, now, total] = stage.querySelector(".pq-screen-question .pq-count")?.textContent?.match(/(\d+)\D+(\d+)/) ?? [];
    const strip = stage.querySelector(".pq-meta-strip");
    if (strip) resizer?.observe(strip);
    journey.hidden = !now || !strip;
    if (!now || !strip) return;
    journey.style.top = `${strip.getBoundingClientRect().bottom - stage.getBoundingClientRect().top + 2}px`;
    const at = (Number(now) - 1) / Math.max(1, Number(total) - 1);
    journey.style.setProperty("--x", `${((0.01 + at * 0.96) * journey.clientWidth).toFixed(1)}px`);
    journey.style.setProperty("--lift", `${wave(0.02 + at * 0.96).toFixed(1)}px`);
  };
  const watcher = new MutationObserver(follow);
  watcher.observe(player, { childList: true, subtree: true });
  if ("ResizeObserver" in window) resizer = new ResizeObserver(follow);
  resizer?.observe(stage);
  follow();
  return () => {
    resizer?.disconnect();
    watcher.disconnect();
    journey.remove();
  };
}
