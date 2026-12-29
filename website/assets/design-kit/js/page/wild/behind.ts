import { grove, rings } from "./draw";

export interface Spot {
  x: number;
  y: number;
}

export const spot = (element: Element, ground: Element, across = 0.5, down = 0.5): Spot => {
  const [box, base] = [element.getBoundingClientRect(), ground.getBoundingClientRect()];
  return { x: box.left - base.left + box.width * across, y: box.top - base.top + box.height * down };
};

export const farRings = (main: Element): string => {
  const emblem = main.querySelector("[data-crest][data-halo]");
  const section = [...main.querySelectorAll("section")].filter((one) => !one.matches(".cloth-band, .hero") && one.querySelector("h2")).at(-1);
  const spots = [emblem && spot(emblem, main), section && spot(section, main, -0.04, 0.62)];
  return spots.map((at, index) => (at ? `<svg class="rings-far" viewBox="-900 -900 1800 1800" style="left:${at.x - 900}px;top:${at.y - 900}px">${rings(0, 0, 22, 40, 9 + index)}</svg>` : "")).join("");
};

export const growGrove = (main: Element): (() => void) => {
  const made = [...main.querySelectorAll("[data-crest][data-halo]")].map((crest) => {
    crest.insertAdjacentHTML("beforeend", `<svg class="grove" viewBox="-181 -181 362 362" aria-hidden="true">${grove()}</svg>`);
    return crest.lastElementChild;
  });
  return () => made.forEach((one) => one?.remove());
};
