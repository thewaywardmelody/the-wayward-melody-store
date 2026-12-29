import { leaf, n, random, seedOf, STAR } from "./draw";
import { busyOn } from "./busy";
import { perches, type Perch } from "./perch-spots";
import { clear, type Box } from "./places";

const THINGS = "img, video, canvas, input, button, .card, .button, .crest, pq-trivia";

const topLine = (svg: Element): SVGPathElement | undefined => [...svg.querySelectorAll<SVGPathElement>('g[fill="none"] > path')].sort((a, b) => a.getBBox().y - b.getBBox().y)[0];

const bird = ({ x, y, out }: Perch, wait: number): string =>
  `<svg class="perched" viewBox="-34 -44 68 68" style="left:${n(x)}px;top:${n(y)}px;--out:${out};--in:${-out};--wait:${n(wait)}s"><g class="turner"><path d="M-22 4C-14 3 -12 -14 4 -17C13 -18 17 -13 17 -8L26 -5L17 -3C16 9 2 14 -8 9L-27 15Z"/><path class="wing" d="M2 -8C4 -26 -8 -38 -22 -40C-20 -28 -20 -14 -10 -3Z"/><path class="legs" d="M-1 11v8M5 10v9"/><path class="hole" transform="translate(10 -9)scale(.3)" d="${STAR}"/></g></svg>`;

const grow = (layer: HTMLElement, index: number, words: Box[]): void => {
  const svg = layer.querySelector(".sheet-music-svg");
  const top = svg && topLine(svg);
  if (!top?.parentNode) return;
  const [box, base] = [layer.getBoundingClientRect(), (layer.closest("main") ?? document.body).getBoundingClientRect()];
  const busy = words.map((one) => ({ left: one.left - (box.left - base.left), right: one.right - (box.left - base.left), top: one.top - (box.top - base.top), bottom: one.bottom - (box.top - base.top) }));
  const long = top.getTotalLength();
  const next = random(seedOf(location.pathname) + index);
  const at = (x: number) => top.getPointAtLength((x / box.width) * long);
  let leaves = "";
  for (let along = 50; along < long; along += 130 + next() * 170) {
    const { x, y } = top.getPointAtLength(along);
    if (clear(x, y, 14, busy)) leaves += leaf(x, y, 15 + next() * 8, -30 - next() * 50);
  }
  const group = document.createElementNS("http://www.w3.org/2000/svg", "g");
  group.setAttribute("class", "sprouts");
  group.innerHTML = leaves;
  top.parentNode.append(group);
  const found = perches({ width: box.width, line: (x) => at(x).y, busy, seed: seedOf(location.pathname) + index * 7, most: index % 2 ? 1 : 2 });
  if (!found.length) return;
  layer.classList.add("perchable");
  layer.insertAdjacentHTML("beforeend", found.map((one) => bird(one, next() * 5)).join(""));
};

export const bare = (main: Element): void => {
  main.querySelectorAll(".sprouts, .perched").forEach((one) => one.remove());
  main.querySelectorAll(".perchable").forEach((one) => one.classList.remove("perchable"));
};

export const sprout = (main: Element): void => {
  bare(main);
  const words = busyOn(main, THINGS);
  main.querySelectorAll<HTMLElement>(".sheet-music[data-enhanced]").forEach((layer, index) => grow(layer, index, words));
};
