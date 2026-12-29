export interface Wants {
  marks: [small: number, big: number];
  grove: boolean;
  rings: boolean;
  moving: boolean;
  fireflies: number;
}

const marks: Wants["marks"][] = [[0, 0], [0, 0], [16, 1], [40, 4], [64, 7]];

export const wants = (step: number): Wants => {
  const grown = step >= 3;
  return { marks: marks[step] ?? [0, 0], grove: grown, rings: grown, moving: grown, fireflies: grown ? step * 2 - 3 : 0 };
};
