export type Random = () => number;

export const tones = ["star-1", "star-2", "star-3", "star-4"];

export const seeded = (seed: string): Random => {
  let state = [...seed].reduce((sum, letter) => sum * 31 + letter.charCodeAt(0), 7) >>> 0;
  return () => (state = (state * 1664525 + 1013904223) >>> 0) / 4294967296;
};

export const pick = <Item>(list: Item[], random: Random): Item => list[Math.floor(random() * list.length)];

export const star = (x: number, y: number, r: number): string => {
  const point = (across: number, down: number) => `${(x + r * across).toFixed(1)} ${(y + r * down).toFixed(1)}`;
  return `M${point(0, -1.5)}C${point(0.2, -0.48)} ${point(0.32, -0.3)} ${point(1, 0)}C${point(0.32, 0.3)} ${point(0.2, 0.48)} ${point(0, 1.5)}C${point(-0.2, 0.48)} ${point(-0.32, 0.3)} ${point(-1, 0)}C${point(-0.32, -0.3)} ${point(-0.2, -0.48)} ${point(0, -1.5)}Z`;
};

/** The system asks for stillness, or the visitor did in the look drawer. */
export const isStill = (): boolean =>
  globalThis.document?.documentElement?.dataset.motion === "still" || matchMedia("(prefers-reduced-motion: reduce)").matches;

export const hasPointer = (): boolean => matchMedia("(hover: hover)").matches;
