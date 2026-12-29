import { rest } from "./islands/index";
import { seeded, star, type Random } from "./stars";

type Point = [number, number];
type Shape = { points: Point[]; reach: number; tips?: number };

const ring = (count: number, turn = 0): Point[] =>
  Array.from({ length: count }, (_, index) => {
    const angle = ((index / count) * 360 + turn - 90) * (Math.PI / 180);
    return [Math.cos(angle), Math.sin(angle)];
  });

const shapes: Record<string, Shape> = {
  diamond: { points: ring(4), reach: 1 },
  hexagon: { points: ring(6, 30), reach: 0.9 },
  star: { points: ring(10).map(([x, y], index): Point => (index % 2 ? [x * 0.56, y * 0.56] : [x, y])), reach: 0.98, tips: 2 },
  triangle: { points: [[0, -1], [1.02, 0.8], [-1.02, 0.8]], reach: 0.98 },
  square: { points: ring(4, 45), reach: 1.06 },
  circle: { points: ring(48), reach: 0.82, tips: 12 },
};

/* Tree rings behind the emblem, from the curled middle of the dial on. */
const rings = (random: Random): string => {
  const waves = [1, 2, 3, 5].map((times) => ({ times, shift: random() * Math.PI * 2, size: (random() * 0.1) / times }));
  const reach = (turn: number) => waves.reduce((sum, wave) => sum + Math.sin(turn * wave.times + wave.shift) * wave.size, 1);
  const lines = Array.from({ length: 6 }, (_, index) => {
    const points = Array.from({ length: 80 }, (_, step) => {
      const turn = (step / 80) * Math.PI * 2;
      const radius = 40 * (index + 1) * reach(turn);
      return `${(Math.cos(turn) * radius).toFixed(1)} ${(Math.sin(turn) * radius).toFixed(1)}`;
    });
    return `M${points.join("L")}Z`;
  });
  return `<path class="ring" d="${lines.join("")}"/>`;
};

const draw = (crest: HTMLElement, random: Random): void => {
  const { points, reach, tips = 1 } = shapes[crest.dataset.crest ?? ""] ?? shapes.circle;
  const outline = (size: number) => `M${points.map(([x, y]) => `${(x * size * reach).toFixed(1)} ${(y * size * reach).toFixed(1)}`).join("L")}Z`;
  const grown = crest.dataset.halo !== undefined && Number(document.documentElement.dataset.wild ?? 2) >= 2;
  const behind = grown ? rings(random) : "";
  const corners = points
    .filter((_, index) => index % tips === 0)
    .map(([x, y], index) => `<path class="tip blink star-1" style="--time:7s;--wait:${index * 1.7}" d="${star(x * 172 * reach, y * 172 * reach, 10)}"/>`)
    .join("");
  crest.insertAdjacentHTML("afterbegin", `<svg viewBox="-200 -200 400 400" aria-hidden="true">${behind}<path class="cloth" d="${outline(166)}"/><path class="rule" stroke-width="2.6" d="${outline(172)}"/><path class="rule" stroke-width="1.2" d="${outline(158)}"/>${corners}</svg>`);
};

export default function initCrests(): () => void {
  const random = seeded(location.pathname);
  const crests = [...document.querySelectorAll<HTMLElement>("[data-crest]")];
  crests.forEach((crest) => draw(crest, random));
  const wake = rest(crests);
  return () => {
    wake();
    crests.forEach((crest) => crest.firstElementChild?.remove());
  };
}
