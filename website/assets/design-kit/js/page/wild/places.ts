import { n, random } from "./draw";
import { BIG, SMALL } from "./shapes";

export interface Box {
  left: number;
  right: number;
  top: number;
  bottom: number;
}

export interface Mark {
  x: number;
  y: number;
  reach: number;
  big: boolean;
  kind: string;
  turn: number;
}

export interface Ground {
  width: number;
  height: number;
  busy: Box[];
  seed: number;
  moving?: boolean;
}

const REACH = { small: 20, big: 58 };
const TRAVEL = 34;

export const clear = (x: number, y: number, reach: number, busy: Box[]): boolean => busy.every(({ left, right, top, bottom }) => x + reach < left || x - reach > right || y + reach < top || y - reach > bottom);

const bag = (next: () => number, list: string[]): (() => string) => {
  let left: string[] = [];
  return () => {
    if (!left.length) left = [...list];
    return left.splice(Math.floor(next() * left.length), 1)[0]!;
  };
};

export const places = ({ width, height, busy, small, big, seed, moving }: Ground & { small: number; big: number }): Mark[] => {
  const next = random(seed);
  const pull = { big: bag(next, Object.keys(BIG)), small: bag(next, Object.entries(SMALL).flatMap(([kind, { often = 1 }]) => Array<string>(often).fill(kind))) };
  const put: Mark[] = [];
  const drop = (size: "small" | "big", count: number): void => {
    const reach = REACH[size];
    let done = 0;
    for (let tries = 0; tries < count * 40 && done < count; tries += 1) {
      const [x, y] = [reach + next() * (width - reach * 2), reach + next() * (height - reach * 2)];
      const apart = put.every((other) => Math.hypot(other.x - x, other.y - y) > (other.big && size === "big" ? 330 : other.reach + reach + 22));
      if (!apart || !clear(x, y, reach + (moving ? TRAVEL : 0), busy)) continue;
      put.push({ x, y, reach, big: size === "big", kind: pull[size](), turn: done });
      done += 1;
    }
  };
  drop("big", Math.min(big, Object.keys(BIG).length));
  drop("small", small);
  return put;
};

export const paint = (put: Mark[], moving: boolean): string =>
  put
    .map((one) => {
      const { move, draw } = { ...SMALL, ...BIG }[one.kind]!;
      const way = moving && (one.big || one.turn % 2 === 0) ? move : undefined;
      const style = `left:${n(one.x - one.reach)}px;top:${n(one.y - one.reach)}px;--reach:${one.reach}px;--wait:-${n((one.x + one.y) % 40)}s`;
      return `<span class="mark${way ? ` alive ${way}` : ""}" style="${style}"><svg viewBox="${-one.reach} ${-one.reach} ${one.reach * 2} ${one.reach * 2}">${draw(one.turn)}</svg></span>`;
    })
    .join("");

export const flies = ({ width, height, busy, count, seed }: Ground & { count: number }): { x: number; y: number }[] => {
  const next = random(seed);
  const found: { x: number; y: number }[] = [];
  for (let tries = 0; tries < count * 60 && found.length < count; tries += 1) {
    const [x, y] = [10 + next() * (width - 90), 40 + next() * (height - 50)];
    if (clear(x + 35, y - 17, 42, busy) && found.every((other) => Math.hypot(other.x - x, other.y - y) > 200)) found.push({ x, y });
  }
  return found;
};
