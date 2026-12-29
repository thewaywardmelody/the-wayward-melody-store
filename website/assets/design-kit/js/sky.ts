import { rest } from "./islands/index";
import { pick, seeded, tones, type Random } from "./stars";

const fill = (host: HTMLElement, random: Random): (() => void) => {
  const sky = document.createElement("div");
  sky.className = "sky";
  sky.setAttribute("aria-hidden", "true");
  const frame = host.getBoundingClientRect();
  const words = [...host.querySelectorAll(".kicker, h1 .phrase, .flourish, .hero-title, .hero-lede, .hero-actions, .crest")].map((word) => word.getBoundingClientRect());
  const isFree = (x: number, y: number) => words.every((word) => x < word.left - frame.left - 24 || x > word.right - frame.left + 24 || y < word.top - frame.top - 24 || y > word.bottom - frame.top + 24);
  const spots: [number, number][] = [];
  for (let attempt = 0; attempt < 120 && spots.length < 16; attempt += 1) {
    const [x, y] = [random() * 0.97 * frame.width, (0.05 + random() * 0.9) * frame.height];
    if (isFree(x, y)) spots.push([(x / frame.width) * 100, (y / frame.height) * 100]);
  }
  sky.innerHTML = spots
    .map(([x, y]) => `<span class="spark ${pick(tones, random)}" style="left:${x.toFixed(1)}%;top:${y.toFixed(1)}%;--size:${(12 + random() * 20).toFixed(0)}px;--time:${(5 + random() * 7).toFixed(1)}s;--wait:${(random() * 9).toFixed(1)}"></span>`)
    .join("");
  host.prepend(sky);
  const wake = rest([sky]);
  return () => {
    wake();
    sky.remove();
  };
};

export default function initSky(): () => void {
  const random = seeded(`${location.pathname}:sky`);
  const leaving = new AbortController();
  const made: (() => void)[] = [];
  const loaded = new Promise((done) => (document.readyState === "complete" ? done(null) : addEventListener("load", done, { signal: leaving.signal })));
  void Promise.all([document.fonts.ready, loaded]).then(() => {
    if (leaving.signal.aborted) return;
    document.querySelectorAll<HTMLElement>("[data-sky]").forEach((host) => made.push(fill(host, random)));
  });
  return () => {
    leaving.abort();
    made.splice(0).forEach((undo) => undo());
  };
}
