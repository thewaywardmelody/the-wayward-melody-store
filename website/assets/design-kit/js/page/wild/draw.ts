export const TAU = Math.PI * 2;
export const n = (value: number): number => Number(value.toFixed(1));

export const seedOf = (text: string): number => [...text].reduce((sum, letter) => (sum * 31 + letter.charCodeAt(0)) % 100003, 7) + 1;

export const random = (seed: number): (() => number) => {
  let state = (seed % 2147483646) * 7919 + 13;
  return () => (state = (state * 16807) % 2147483647) / 2147483647;
};

export const STAR = "M0 -15C2 -4.8 3.2 -3 10 0C3.2 3 2 4.8 0 15C-2 4.8 -3.2 3 -10 0C-3.2 -3 -2 -4.8 0 -15Z";
export const LEAF = "M0 0C4 -9 13 -11 22 -4C16 5 7 6 0 0Z";

export const star = (x: number, y: number, size: number, attributes = 'class="gold"'): string => `<path ${attributes} transform="translate(${n(x)} ${n(y)})scale(${(size / 10).toFixed(3)})" d="${STAR}"/>`;
export const leaf = (x: number, y: number, size: number, angle: number, attributes = 'class="leaf"'): string => `<path ${attributes} transform="translate(${n(x)} ${n(y)})rotate(${n(angle)})scale(${(size / 22).toFixed(3)})" d="${LEAF}"/>`;

export const curl = (x: number, y: number, size: number, flip = 1, turns = 1.6): string => {
  const points = Array.from({ length: 61 }, (_, step) => {
    const turn = (step / 60) * TAU * turns;
    const radius = size * (1 - step / 68);
    return `${n(x + flip * Math.cos(turn) * radius)} ${n(y - Math.sin(turn) * radius)}`;
  });
  return `M${points.join("L")}`;
};

export const frond = (x: number, y: number, size: number, flip = 1, pairs = 5): string => {
  const top = y - size * 1.5;
  const stem = `${curl(x, top, size * 0.5, flip)}M${n(x + flip * size * 0.5)} ${n(top)}Q${n(x + flip * size * 0.6)} ${n(y - size * 0.6)} ${n(x)} ${n(y + size * 0.3)}`;
  const leaves = Array.from({ length: pairs }, (_, step) => {
    const along = step / pairs;
    const [px, py] = [x + flip * size * (0.12 + along * 0.44), y - size * (0.02 + along * 1.15)];
    const long = size * (0.46 - along * 0.2);
    return leaf(px, py, long, flip > 0 ? -14 : -166) + leaf(px, py, long * 0.86, flip > 0 ? 208 : -28);
  });
  return `<path class="vine" d="${stem}" stroke-width="${n(size / 12)}"/>${leaves.join("")}${star(x, top, size * 0.11)}`;
};

export const bird = (x: number, y: number, size: number, flip = 1): string =>
  `<g class="bird" transform="translate(${n(x)} ${n(y)})scale(${(flip * size) / 30} ${size / 30})"><path class="gold" d="M-22 4C-14 3 -12 -14 4 -17C13 -18 17 -13 17 -8L26 -5L17 -3C16 9 2 14 -8 9L-27 15Z"/><path class="gold-line" d="M-1 11v8M5 10v9" stroke-width="2"/><path class="hole" transform="translate(10 -9)scale(.3)" d="${STAR}"/></g>`;

export const grove = (): string => frond(-112, 150, 74, -1) + frond(112, 150, 74, 1) + bird(62, -122, 40, -1);

export const rings = (x: number, y: number, count: number, gap: number, seed: number): string => {
  const next = random(seed);
  const waves = [1, 2, 3, 5].map((times) => ({ times, shift: next() * TAU, size: (next() * 0.1) / times }));
  const shape = (turn: number) => waves.reduce((sum, wave) => sum + Math.sin(turn * wave.times + wave.shift) * wave.size, 1);
  const lines = Array.from({ length: count }, (_, index) => {
    const points = Array.from({ length: 80 }, (_, step) => {
      const turn = (step / 80) * TAU;
      const radius = gap * (index + 1) * shape(turn);
      return `${n(x + Math.cos(turn) * radius)} ${n(y + Math.sin(turn) * radius)}`;
    });
    return `M${points.join("L")}Z`;
  });
  return `<path class="ring" d="${lines.join("")}"/>`;
};
