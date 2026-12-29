import { random } from "./draw";
import { clear, type Box } from "./places";

export interface Perch {
  x: number;
  y: number;
  out: -1 | 1;
}

const FLIGHT = { across: 270, up: 150, down: 15, wide: 30 };

export const perches = ({ width, line, busy, seed, most }: { width: number; line: (x: number) => number; busy: Box[]; seed: number; most: number }): Perch[] => {
  const next = random(seed);
  const found: Perch[] = [];
  for (let tries = 0; tries < 30 && found.length < most; tries += 1) {
    const x = 90 + next() * (width - 180);
    const y = line(x);
    const out = x < width / 2 ? -1 : 1;
    const air = { left: x + (out < 0 ? -FLIGHT.across : -FLIGHT.wide), right: x + (out < 0 ? FLIGHT.wide : FLIGHT.across), top: y - FLIGHT.up, bottom: y + FLIGHT.down };
    const free = busy.every((box) => air.right < box.left || air.left > box.right || air.bottom < box.top || air.top > box.bottom);
    if (free && clear(x, y, 30, busy) && found.every((other) => Math.abs(other.x - x) > 160)) found.push({ x, y, out });
  }
  return found;
};
