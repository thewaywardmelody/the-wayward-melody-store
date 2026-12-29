export const wildness = (): number => {
  const value = Number.parseFloat(document.documentElement.style?.getPropertyValue?.("--wild") ?? "");
  return Number.isFinite(value) ? value : 0.5;
};

const AIR = 46;

export const tune = (wild: number): { wave: number; bright: number; least: number } => ({
  wave: Math.round(4 + Math.min(1, wild * 2) ** 2 * 36),
  bright: wild < 0.5 ? 0 : 0.04 + (wild - 0.5) * 0.2,
  least: wild < 0.75 ? 0 : wild < 0.95 ? 1 : 2,
});

type Box = { left: number; right: number; top: number; bottom: number };

export const beside = (words: Box[], staff: { left: number; top: number; bottom: number }): { left: number; right: number }[] =>
  words.filter(({ top, bottom }) => bottom > staff.top && top < staff.bottom).map(({ left, right }) => ({ left: left - staff.left, right: right - staff.left }));

export const lit = (notes: number[], words: { left: number; right: number }[], bright: number, seed: number, least = 0): number[] => {
  let state = (seed % 2147483646) * 7919 + 13;
  const free = notes
    .map((x, index) => {
      state = (state * 16807) % 2147483647;
      return { x, index, chance: state / 2147483647 };
    })
    .filter(({ x }) => words.every(({ left, right }) => x < left - AIR || x > right + AIR));
  const lucky = [...free].sort((a, b) => a.chance - b.chance).slice(0, least);
  return free.filter((note) => note.chance < bright || lucky.includes(note)).map(({ index }) => index);
};
