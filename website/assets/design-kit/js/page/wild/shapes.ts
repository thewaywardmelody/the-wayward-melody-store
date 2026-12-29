import { curl, n, STAR } from "./draw";
import { line } from "./signs";

export interface Kind {
  often?: number;
  move?: "drift" | "glide" | "glimmer" | "rock" | "dive";
  draw: (turn?: number) => string;
}

const stroke = (d: string) => (): string => `<path d="${d}"/>`;
const dot = (x: number, y: number, r: number): string => `M${x - r} ${y}a${r} ${r} 0 1 0 ${r * 2} 0a${r} ${r} 0 1 0 ${-r * 2} 0`;
const pine = (x: number, y: number): string => `M${x} ${y - 24}l8 13h-4l8 13h-24l8 -13h-4ZM${x} ${y + 2}v6`;

const boat = (x: number, y: number, s: number): string =>
  `<path class="hull" d="M${n(x - s)} ${n(y - s * 0.3)}h${n(s * 2)}q${n(-s * 0.3)} ${n(s * 0.55)} ${n(-s * 0.7)} ${n(s * 0.55)}h${n(-s * 0.7)}q${n(-s * 0.4)} 0 ${n(-s * 0.6)} ${n(-s * 0.55)}Z"/><path class="sail" d="M${n(x + s * 0.08)} ${n(y - s * 2)}Q${n(x + s * 1)} ${n(y - s * 1.1)} ${n(x + s * 0.86)} ${n(y - s * 0.5)}H${n(x + s * 0.08)}ZM${n(x - s * 0.08)} ${n(y - s * 1.6)}Q${n(x - s * 0.7)} ${n(y - s * 0.9)} ${n(x - s * 0.66)} ${n(y - s * 0.5)}H${n(x - s * 0.08)}Z"/><path class="wave" d="M${n(x - s * 1.5)} ${n(y + s * 0.34)}q${n(s * 0.25)} ${n(-s * 0.2)} ${n(s * 0.5)} 0t${n(s * 0.5)} 0t${n(s * 0.5)} 0t${n(s * 0.5)} 0t${n(s * 0.5)} 0t${n(s * 0.5)} 0"/>`;

export const SMALL: Record<string, Kind> = {
  wave: { often: 6, move: "drift", draw: stroke("M-15 0q5 -5 10 0t10 0t10 0") },
  waves: { often: 4, move: "drift", draw: stroke("M-13 -4q4 -4 8 0t8 0t8 0M-7 4q4 -4 8 0t8 0") },
  gulls: { often: 3, move: "glide", draw: stroke("M-13 1q5 -5 8 1q3 -6 8 -1M4 -7q4 -4 6 1q3 -5 6 -1") },
  dots: { often: 3, draw: stroke("M-14 6l5 -1M-5 3l5 -1M4 -1l5 -3M12 -7l3 -4") },
  grass: { often: 2, draw: stroke("M-6 6q0 -7 -4 -10M0 6v-13M6 6q0 -7 4 -10") },
  hill: { often: 2, draw: stroke("M-15 6q15 -22 30 0M-3 0l2 5M4 0l2 5") },
  fish: { often: 2, move: "drift", draw: stroke("M-11 0q9 -9 17 0q-8 9 -17 0M6 0l7 -5v10Z") },
  star: { often: 2, move: "glimmer", draw: () => `<path transform="scale(.6)" d="${STAR}"/>` },
  constellation: { often: 2, move: "glimmer", draw: stroke(`M-14 4l9 -9l10 5l9 -8${dot(-14, 4, 1.6)}${dot(-5, -5, 1.6)}${dot(5, 0, 1.6)}${dot(14, -8, 1.6)}`) },
  pebbles: { often: 2, draw: stroke("M-11 5q0 -7 5 -7q5 0 5 7ZM2 5q0 -10 6 -10q6 0 6 10Z") },
  moon: { often: 1, move: "glimmer", draw: stroke("M3 -10a10 10 0 1 0 7 14a9 9 0 0 1 -7 -14Z") },
  shell: { often: 1, draw: stroke(curl(0, 0, 10, 1, 2)) },
  mushroom: { often: 1, draw: stroke("M-9 1q9 -17 18 0ZM-3 1v8h6v-8") },
  feather: { often: 1, move: "glide", draw: stroke("M-9 9Q-7 -7 9 -9Q8 7 -5 6M-9 9L4 -4") },
  anchor: { often: 1, draw: stroke(`M0 -7v18M-9 3q1 8 9 8q8 0 9 -8M-5 -3h10${dot(0, -10, 3)}`) },
  flag: { often: 1, draw: stroke("M-5 11v-22l13 5l-13 5") },
  fire: { often: 1, draw: stroke("M0 7q-8 -4 -4 -11q1 3 4 3q-1 -6 3 -10q0 6 3 8q3 6 -6 10M-8 11l16 -3M-8 8l16 3") },
  sprig: { often: 1, draw: stroke("M-8 9Q1 4 5 -10M-3 6q-7 0 -7 -7q7 0 7 7M2 0q8 0 9 -7q-8 0 -9 7") },
  steps: { often: 1, draw: stroke("M-9 9q-4 -1 -3 -5q1 -4 4 -3q3 1 2 5q-1 3 -3 3M4 2q-4 -1 -3 -5q1 -4 4 -3q3 1 2 5q-1 3 -3 3M13 -7l2 -3") },
  cross: { often: 1, draw: stroke("M-6 -6l12 12M6 -6l-12 12") },
  word: { often: 2, draw: (turn = 0) => line(["hum", "sea", "far", "home"][turn % 4]!, -14, -5, 11) },
};

export const BIG: Record<string, Kind> = {
  whale: { move: "dive", draw: () => `<g>${stroke("M0 24C-3 4 -3 2 -5 -8C-16 -4 -28 -12 -33 -26C-20 -28 -6 -26 2 -15C10 -26 24 -28 37 -24C32 -11 20 -5 8 -8C6 2 7 10 9 24")()}</g>` },
  boat: { move: "rock", draw: () => `<g class="boat">${boat(0, 18, 22)}</g>` },
  mountains: { draw: stroke("M-54 24Q-38 0 -26 -22Q-16 -2 -5 8Q8 -20 18 -34Q32 -6 54 24M-26 -22l-4 18M-26 -22l7 24M18 -34l-4 18M18 -34l9 30M18 -34l1 40") },
  serpent: { move: "dive", draw: stroke("M-44 24Q-34 -6 -22 22L-28 24Q-34 8 -37 24M-14 24Q0 -16 14 22L6 24Q0 2 -6 24M20 24Q18 -14 32 -22Q44 -28 52 -16L42 -14L50 -8Q40 -4 34 -10Q26 0 29 24") },
  pines: { draw: stroke(pine(-26, 14) + pine(0, 0) + pine(26, 12) + pine(-8, 26)) },
  lighthouse: { move: "glimmer", draw: stroke("M-9 26l4 -44h10l4 44ZM-7 -18h14v-9h-14ZM-9 -27L0 -36L9 -27M-20 26h40M12 -25l18 -6M12 -21l20 2M-12 -25l-18 -6M-12 -21l-20 2M-7 6h14") },
  palms: { draw: stroke("M-32 18q32 -16 64 0M0 10q5 -18 -2 -34M-2 -24q-13 -9 -22 2M-2 -24q13 -10 24 1M-2 -24q-13 0 -15 13M-2 -24q13 2 15 15M-40 25q6 -5 12 0t12 0t12 0t12 0t12 0t12 0") },
  ruin: { draw: stroke("M-42 24v-12h84v12ZM-31 12v-12h62v12M-20 0v-12h40v12M-6 -12v-10h12v10M-6 24l3 -36M6 24l-3 -36") },
  gate: { draw: stroke("M-28 24v-32q0 -24 28 -24q28 0 28 24v32h-12v-29q0 -14 -16 -14q-16 0 -16 14v29ZM-38 24h76M-28 2h12M16 2h12M0 -32v13") },
  volcano: { draw: stroke("M-46 24Q-21 6 -13 -16q13 6 26 0Q21 6 46 24M-3 -20q-7 -8 2 -14q8 -6 1 -12M-6 -12l-4 14M6 -12l6 18") },
  camp: { draw: stroke("M-28 18L0 -20L28 18ZM0 -20v38M-9 18L0 -3L9 18M-40 18h80M34 18v-14M31 6l3 -5l3 5") },
  stones: { draw: stroke("M-36 22l2 -32q5 -4 10 0l2 32ZM-13 22l1 -42q6 -5 12 0l1 42ZM11 22l2 -36q5 -4 10 0l2 36ZM-14 -20l40 -6l1 -7l-42 6Z") },
  rose: { draw: stroke(`M0 -34L5 -5L34 0L5 5L0 34L-5 5L-34 0L-5 -5ZM5 -5L16 -16M5 5L16 16M-5 5L-16 16M-5 -5L-16 -16${dot(0, 0, 22)}`) },
  arm: { move: "dive", draw: stroke("M-12 26Q-20 0 -4 -14Q10 -26 4 -34Q-4 -40 -10 -30Q-6 -28 -4 -30M14 26Q4 8 14 -8Q26 -26 12 -38Q2 -44 -8 -40M2 14h5M2 4h6M6 -5h6") },
};
