import type { Box } from "./places";

const SOLID = "img, svg, video, canvas, iframe, input, select, textarea, button, table, pre, pq-trivia, .card, .button, .crest, .sheet-music, .spark-transition, .cloth-band, .coda, .store-cta, .quiz-stage, .quiz-page-header, .framed, .bar";
const EDGE = 10;

const words = (ground: Element): DOMRect[] => {
  const walker = document.createTreeWalker(ground, NodeFilter.SHOW_TEXT);
  const range = document.createRange();
  const found: DOMRect[] = [];
  for (let node = walker.nextNode(); node; node = walker.nextNode()) {
    if (!node.textContent?.trim() || node.parentElement?.closest(".wild-behind, script, style")) continue;
    range.selectNodeContents(node);
    found.push(...range.getClientRects());
  }
  return found;
};

export const busyOn = (ground: Element, things = SOLID): Box[] => {
  const base = ground.getBoundingClientRect();
  const solid = [...ground.querySelectorAll(things)].filter((one) => !one.closest(".wild-behind")).map((one) => one.getBoundingClientRect());
  return [...solid, ...words(ground)]
    .filter((box) => box.width && box.height)
    .map((box) => ({ left: box.left - base.left - EDGE, right: box.right - base.left + EDGE, top: box.top - base.top - EDGE, bottom: box.bottom - base.top + EDGE }));
};
