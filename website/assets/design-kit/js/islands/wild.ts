import { farRings, growGrove } from "../page/wild/behind";
import { busyOn } from "../page/wild/busy";
import { seedOf } from "../page/wild/draw";
import { bare, sprout } from "../page/wild/perch";
import { flies, paint, places } from "../page/wild/places";
import { wants } from "../page/wild/wants";

export default function wild(): () => void {
  const main = document.querySelector("main");
  if (!main) return () => {};
  const asked = wants(Number(document.documentElement.dataset.wild ?? 2));
  const behind = document.createElement("div");
  behind.className = "wild-behind";
  behind.setAttribute("aria-hidden", "true");
  main.append(behind);
  const undo: (() => void)[] = [() => behind.remove()];
  if (asked.grove) undo.push(growGrove(main));

  const seen = new IntersectionObserver((entries) => entries.forEach(({ target, isIntersecting }) => target.classList.toggle("seen", isIntersecting)));
  const watch = (): void => main.querySelectorAll(".alive, .firefly, .perched").forEach((one) => seen.observe(one));

  const arrange = (): void => {
    seen.disconnect();
    const { width, height } = main.getBoundingClientRect();
    const [small, big] = asked.marks;
    const [busy, seed] = [busyOn(main), seedOf(location.pathname)];
    const marks = places({ width, height, busy, small, big, seed, moving: asked.moving });
    const glow = flies({ width, height, busy, count: asked.fireflies, seed: seed + 1 }).map(({ x, y }, index) => `<i class="firefly" style="left:${x}px;top:${y}px;--wait:-${index * 5}s"></i>`);
    behind.innerHTML = (asked.rings ? farRings(main) : "") + paint(marks, asked.moving) + glow.join("");
    if (asked.moving) sprout(main);
    watch();
  };

  let timer = 0;
  const later = (): void => {
    window.clearTimeout(timer);
    timer = window.setTimeout(arrange, 300);
  };
  const loaded = new Promise((done) => (document.readyState === "complete" ? done(null) : addEventListener("load", done, { once: true })));
  const watcher = new ResizeObserver(later);
  const redrawn = new MutationObserver((records) => {
    const fresh = records.some(({ target, addedNodes }) => (target as Element).matches(".sheet-music-svg") && [...addedNodes].some((node) => !(node as Element).classList?.contains("sprouts")));
    if (fresh) later();
  });
  let left = false;
  void Promise.all([document.fonts.ready, loaded]).then(() => {
    if (left) return;
    watcher.observe(main);
    if (asked.moving) redrawn.observe(main, { childList: true, subtree: true });
  });

  return () => {
    left = true;
    watcher.disconnect();
    redrawn.disconnect();
    seen.disconnect();
    bare(main);
    window.clearTimeout(timer);
    undo.forEach((step) => step());
  };
}
