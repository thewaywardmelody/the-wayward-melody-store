import { isStill, seeded } from "../stars";
import { rest, takeTurn } from "./index";

type Box = { left: number; top: number; right: number; bottom: number };

const words = "h1, h2, h3, h4, h5, h6, p, li, a, button:not(.wayward-note), label, summary, input, select, textarea, figcaption, td, th, dt, dd, blockquote, pre, img, span, pq-trivia, .speech-bubble";
const size = 28;
const air = 12;

const spots = (host: HTMLElement): [number, number][] => {
  const area = host.parentElement!.getBoundingClientRect();
  const taken: Box[] = [...document.querySelectorAll(words)]
    .map((part) => part.getBoundingClientRect())
    .filter((box) => box.right > box.left && box.bottom > box.top);
  const cards: [number, number][] = [...document.querySelectorAll(".card")].map((card) => {
    const box = card.getBoundingClientRect();
    return [box.right - size - air, box.top - size - air - 2];
  });
  const rows = Array.from({ length: Math.min(40, Math.floor((area.bottom - area.top) / 60)) }, (_, row) => area.top + 40 + row * 60);
  const beside = rows.flatMap((top) => [0.02, 0.09, 0.88, 0.95].map((across): [number, number] => [area.left + across * (area.right - area.left), top]));
  return [...cards, ...beside].filter(([left, top]) =>
    left >= area.left && left + size <= area.right && top >= area.top && top + size <= area.bottom &&
    taken.every((box) => left + size < box.left - air || left > box.right + air || top + size < box.top - air || top > box.bottom + air));
};

export default function note(host: HTMLElement): () => void {
  const random = seeded(`${location.pathname}:note`);
  const leaving = new AbortController();
  const timers = new Set<number>();
  let over: (() => void) | undefined;
  let wake: (() => void) | undefined;
  let played = 0;

  const later = (time: number, work: () => void): void => {
    const timer = window.setTimeout(() => {
      timers.delete(timer);
      work();
    }, time);
    timers.add(timer);
  };
  const place = (): boolean => {
    const free = spots(host);
    const near = free.filter(([, top]) => top >= 0 && top < window.innerHeight - size);
    const list = near.length ? near : free;
    if (!list.length) {
      delete host.dataset.state;
      return false;
    }
    const [left, top] = list[Math.floor(random() * list.length)];
    const area = host.parentElement!.getBoundingClientRect();
    host.style.left = `${Math.round(left - area.left)}px`;
    host.style.top = `${Math.round(top - area.top)}px`;
    host.dataset.state = "placed";
    return true;
  };
  const hop = (): void => {
    later(9000, hop);
    if (document.hidden || host.hasAttribute("data-resting")) return;
    over = takeTurn("note", 1500);
    if (!over) return;
    host.dataset.hop = "out";
    later(500, () => {
      if (place()) host.dataset.hop = "in";
    });
    later(1400, () => delete host.dataset.hop);
  };

  host.addEventListener("click", () => document.dispatchEvent(new CustomEvent("wayward:play", { detail: { index: played++ } })), { signal: leaving.signal });
  void document.fonts.ready.then(() => {
    if (leaving.signal.aborted) return;
    place();
    wake = rest([host]);
    if (!isStill()) later(4000, hop);
    let settle = 0;
    window.addEventListener("resize", () => {
      window.clearTimeout(settle);
      timers.delete(settle);
      settle = window.setTimeout(place, 200);
      timers.add(settle);
    }, { signal: leaving.signal });
  });

  return () => {
    leaving.abort();
    timers.forEach((timer) => window.clearTimeout(timer));
    timers.clear();
    wake?.();
    over?.();
    delete host.dataset.hop;
  };
}
