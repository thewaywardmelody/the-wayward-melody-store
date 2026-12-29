import { curl, leaf, n, star } from "./draw";

const HEADS = ["leaf", "star", "ring", "moon", "seed"] as const;
type Sign = { head: (typeof HEADS)[number] | "rest"; step: number } | null;

export const write = (text: string): Sign[] =>
  [...text.toLowerCase()].flatMap((letter): Sign[] => {
    if (letter === " ") return [null];
    if (letter === "z") return [{ head: "rest", step: 2 }];
    const place = letter.charCodeAt(0) - 97;
    return place >= 0 && place < 25 ? [{ head: HEADS[Math.floor(place / 5)]!, step: place % 5 }] : [];
  });

const heads = {
  leaf: (x: number, y: number, r: number) => leaf(x, y, r * 2.4, -20, 'class="sign-fill"'),
  star: (x: number, y: number, r: number) => star(x, y, r, 'class="sign-fill"'),
  ring: (x: number, y: number, r: number) => `<circle class="sign-line" cx="${n(x)}" cy="${n(y)}" r="${n(r * 0.72)}"/>`,
  moon: (x: number, y: number, r: number) => `<path class="sign-fill" d="M${n(x)} ${n(y - r)}A${n(r)} ${n(r)} 0 0 1 ${n(x)} ${n(y + r)}A${n(r * 1.5)} ${n(r * 1.5)} 0 0 0 ${n(x)} ${n(y - r)}Z"/>`,
  seed: (x: number, y: number, r: number) => `<circle class="sign-fill" cx="${n(x)}" cy="${n(y)}" r="${n(r * 0.6)}"/>`,
};

const draw = (sign: Sign, x: number, y: number, size: number): string => {
  if (!sign) return "";
  if (sign.head === "rest") return `<path class="sign-line" d="${curl(x, y + size / 2, size * 0.32, 1, 1.3)}"/>`;
  const foot = sign.step > 2 ? `M${n(x)} ${n(y + size)}h${n(-size * 0.2)}` : `M${n(x)} ${n(y)}h${n(-size * 0.2)}`;
  return `<path class="sign-line" d="M${n(x)} ${n(y)}V${n(y + size)}${foot}"/>${heads[sign.head](x, y + size * (1 - sign.step / 4), size * 0.22)}`;
};

export const line = (text: string, x: number, y: number, size: number, gap = 0.95): string => write(text).map((sign, index) => draw(sign, x + index * size * gap, y, size)).join("");
