// Spark transitions.
//
// One seeded spark field for both ends of the page. The footer variant is a
// drift that settles: small, scattered, tilted sparks over the top, growing
// and straightening with depth until the last rows are even rows of big,
// upright sparks that fill the width with the same small gap between each
// pair. The field ends exactly on the footer's hard top edge, so the biggest
// row is cut in half there and the sparks are swallowed by the footer itself.
// There is no background gradient anywhere: the transition is made of sparks.
//
// Only a few sparks keep a real colour; the rest are the footer colour, so the
// drift never competes with the copy that runs over it.
//
// The top variant is a short, quiet fallout behind the transparent header; it
// can optionally end in a short solid dark line at the very top of the page.
//
// Everything is generated in the band's own pixel space, so a spark keeps its
// proportions at every width. The seed is the page path plus the variant: each
// page gets its own field, but the same page looks the same on every reload.
// Without JavaScript the field is simply absent and the footer keeps its edge.

import { hashSeed, lerp, mulberry32, type Rng } from "./seeded";

const SVG_NS = "http://www.w3.org/2000/svg";

type SparkColor = "star" | "accent" | "muted" | "footer";
type Variant = "footer" | "top";

const VARIED: SparkColor[] = ["star", "accent", "muted"];
const DRAW_ORDER: SparkColor[] = ["star", "accent", "muted", "footer"];

// The footer field. Seven rows, evenly spaced, the last one exactly on the
// band's bottom edge (which is the footer's top edge). The top rows are loose
// scatter; the last three are settled rows, so the field ends in a pattern
// instead of noise.
const FOOTER_ROWS = 7;
const SETTLED_ROWS = 3;

// Radius ramp. Small at the top, bold at the foot; the maximum is capped by the
// row spacing so the biggest sparks never reach into the row above.
const GROWTH = 1.7;
const MIN_RADIUS = 6;
const MAX_RADIUS = 44;
const MAX_RADIUS_RATIO = 0.035;

// A settled row keeps this much clear space around each spark: the cell is
// four radii wide, so the gap between two sparks is two radii and every star
// stays a separate shape instead of merging into a band.
const CELL_SLACK = 4;

// Only a few sparks keep a noticeable colour; the rest are the footer colour
// and read as quiet shapes under the page copy. Colour thins with depth, so
// the foot of the page is pure footer.
const COLOUR_CHANCE = 0.16;

interface Sparkle {
  x: number;
  y: number;
  radius: number;
  angle?: number;
  stretch?: number;
}

type Buckets = Record<SparkColor, string[]>;

function sparklePath({
  x,
  y,
  radius,
  angle = 0,
  stretch = 1,
}: Sparkle): string {
  const inner = radius * 0.2;
  const shoulder = radius * 0.32;
  const cos = Math.cos(angle);
  const sin = Math.sin(angle);

  // Every point is stretched along the star's own x axis and then rotated
  // around its centre, so the loose part of the drift can lean and stretch
  // instead of stamping the same upright star everywhere.
  const point = (dx: number, dy: number): string => {
    const px = dx * stretch;
    return `${(x + px * cos - dy * sin).toFixed(1)} ${(y + px * sin + dy * cos).toFixed(1)}`;
  };

  const top = point(0, -radius);
  const right = point(radius, 0);
  const bottom = point(0, radius);
  const left = point(-radius, 0);

  return (
    `M${top}` +
    `C${point(inner, -shoulder)} ${point(shoulder, -inner)} ${right}` +
    `C${point(shoulder, inner)} ${point(inner, shoulder)} ${bottom}` +
    `C${point(-inner, shoulder)} ${point(-shoulder, inner)} ${left}` +
    `C${point(-shoulder, -inner)} ${point(-inner, -shoulder)} ${top}Z`
  );
}

function svgPath(className: string): SVGPathElement {
  const path = document.createElementNS(SVG_NS, "path");
  path.setAttribute("class", className);
  return path;
}

function emptyBuckets(): Buckets {
  return { star: [], accent: [], muted: [], footer: [] };
}

function appendSparks(svg: SVGSVGElement, buckets: Buckets): void {
  DRAW_ORDER.forEach((color) => {
    if (!buckets[color].length) return;
    const path = svgPath(
      `spark-transition-spark spark-transition-spark--${color}`
    );
    path.setAttribute("d", buckets[color].join(""));
    svg.appendChild(path);
  });
}

// The optional top line is a solid block, not a fade: a hard-edged strip of
// footer colour at the bottom of the header band. Off unless asked for.
function appendLine(
  svg: SVGSVGElement,
  width: number,
  height: number,
  from: number
): void {
  const rect = document.createElementNS(SVG_NS, "rect");
  rect.setAttribute("class", "spark-transition-bed");
  rect.setAttribute("x", "-1");
  rect.setAttribute("y", from.toFixed(1));
  rect.setAttribute("width", (width + 2).toFixed(1));
  rect.setAttribute("height", (height - from + 2).toFixed(1));
  svg.appendChild(rect);
}

function clamp01(value: number): number {
  return Math.min(1, Math.max(0, value));
}

function colourFor(depth: number, rng: Rng): SparkColor {
  const chance = COLOUR_CHANCE * Math.pow(1 - clamp01(depth), 1.4);
  if (rng() < chance) {
    return VARIED[Math.floor(rng() * VARIED.length)] ?? "star";
  }
  return "footer";
}

function drawFooterField(
  width: number,
  height: number,
  rng: Rng
): Buckets {
  const buckets = emptyBuckets();
  const rowHeight = height / FOOTER_ROWS;
  const maxRadius = Math.min(
    MAX_RADIUS,
    width * MAX_RADIUS_RATIO,
    rowHeight * 0.52
  );
  const columns = Math.max(
    4,
    Math.round(width / (maxRadius * CELL_SLACK))
  );
  const sparks: Array<{ d: string; color: SparkColor; depth: number }> = [];

  for (let row = 0; row < FOOTER_ROWS; row += 1) {
    const t = row / (FOOTER_ROWS - 1);
    const radius = lerp(MIN_RADIUS, maxRadius, Math.pow(t, GROWTH));
    // The last row sits just above the band's bottom edge, so the footer cuts
    // its lower arms and each star reads as a separate shape sinking into the
    // surface rather than a scalloped border.
    const y =
      row === FOOTER_ROWS - 1
        ? height - radius * 0.45
        : rowHeight * (row + 1);
    const depth = clamp01(y / height);
    const settled = row >= FOOTER_ROWS - SETTLED_ROWS;

    if (settled) {
      // Even, upright, edge to edge: every second settled row is offset by
      // half a cell, so the big sparks settle into the gaps of the row above.
      const shift = (FOOTER_ROWS - row) % 2 === 0 ? 0.5 : 0;
      const cell = width / (columns + shift);

      for (let index = 0; index < columns; index += 1) {
        const x = (index + 0.5 + shift) * cell;
        sparks.push({
          d: sparklePath({ x, y, radius }),
          color: colourFor(depth, rng),
          depth,
        });
      }
      continue;
    }

    // Loose rows: smaller, scattered inside their slots and allowed to lean.
    // The jitter dies out row by row so the field slides into the pattern.
    const loose = Math.max(0, 1 - t / 0.62);
    const count = Math.max(
      1,
      Math.round(lerp(width / 210, width / 310, t))
    );
    const slot = width / count;

    for (let index = 0; index < count; index += 1) {
      const x = (index + 0.5 + (rng() - 0.5) * 0.8 * loose) * slot;
      const offset = (rng() - 0.5) * rowHeight * 0.7 * loose;
      const size = radius * (1 + (rng() - 0.5) * 0.35 * loose);
      sparks.push({
        d: sparklePath({
          x,
          y: y + offset,
          radius: size,
          angle: (rng() - 0.5) * 0.9 * loose,
          stretch: 1 + (rng() - 0.5) * 0.4 * loose,
        }),
        color: colourFor(depth, rng),
        depth,
      });
    }
  }

  // Chance alone can leave a narrow screen with no coloured spark at all, so
  // promote a few footer-coloured ones in the upper drift.
  const target = Math.max(1, Math.round(sparks.length * 0.1));
  let coloured = sparks.filter((spark) => spark.color !== "footer").length;
  for (
    let attempt = 0;
    coloured < target && attempt < sparks.length * 3;
    attempt += 1
  ) {
    const spark = sparks[Math.floor(rng() * sparks.length)];
    if (!spark || spark.color !== "footer" || spark.depth > 0.6) continue;
    spark.color = VARIED[Math.floor(rng() * VARIED.length)] ?? "star";
    coloured += 1;
  }

  sparks.forEach((spark) => buckets[spark.color].push(spark.d));
  return buckets;
}

function drawTop(width: number, height: number, rng: Rng): Buckets {
  const buckets = emptyBuckets();
  const rows = 5;
  const density = Math.max(0.5, Math.min(1.6, width / 900));

  for (let row = 0; row < rows; row += 1) {
    const t = row / (rows - 1);
    const y = lerp(-height * 0.04, height * 0.92, Math.pow(t, 0.9));
    const count = Math.max(1, Math.round(lerp(9, 2, t) * density));

    for (let index = 0; index < count; index += 1) {
      const x = rng() * width;
      const radius =
        lerp(5.5, 1.6, Math.pow(t, 0.8)) * (0.7 + rng() * 0.7);
      buckets[VARIED[Math.floor(rng() * VARIED.length)] ?? "star"].push(
        sparklePath({ x, y, radius })
      );
    }
  }

  return buckets;
}

// Optional top fade: three footer-coloured rows sliding down a short solid
// line, so the header area can end in a dark edge. Off unless asked for.
function drawTopFade(
  width: number,
  height: number,
  rng: Rng,
  buckets: Buckets
): number {
  const lineFrom = height * 0.72;

  for (let row = 0; row < 3; row += 1) {
    const radius = height * (0.055 + row * 0.05);
    const cell = Math.max(16, radius * 3.2);
    const columns = Math.max(2, Math.floor(width / cell));
    const step = width / columns;
    const shift = row % 2 === 1 ? step / 2 : 0;
    const left = (width - (columns - 1) * step) / 2;
    const y = height * (0.52 + row * 0.08);

    for (let column = 0; column < columns; column += 1) {
      if (rng() < 0.18) continue;
      const x = left + column * step + shift;
      buckets.footer.push(sparklePath({ x, y, radius }));
    }
  }

  return lineFrom;
}

function drawBand(band: HTMLElement, svg: SVGSVGElement, rng: Rng): void {
  const box = band.getBoundingClientRect();
  const width = Math.round(box.width);
  const height = Math.round(box.height);
  if (width < 240 || height < 96) return;

  svg.setAttribute("viewBox", `0 0 ${width} ${height}`);
  svg.replaceChildren();

  const variant: Variant =
    band.dataset.variant === "top" ? "top" : "footer";
  let buckets: Buckets;
  let lineFrom = 0;

  if (variant === "top") {
    buckets = drawTop(width, height, rng);
    if (band.dataset.fade === "true") {
      lineFrom = drawTopFade(width, height, rng, buckets);
    }
  } else {
    buckets = drawFooterField(width, height, rng);
  }

  if (lineFrom) appendLine(svg, width, height, lineFrom);
  appendSparks(svg, buckets);
  band.dataset.enhanced = "";
}

function watchBand(band: HTMLElement): (() => void) | null {
  const svg = band.querySelector<SVGSVGElement>(".spark-transition-svg");
  if (!svg) return null;

  const seed = band.dataset.seed ?? "spark";
  const draw = (): void => {
    drawBand(band, svg, mulberry32(hashSeed(seed)));
  };

  draw();
  if (!("ResizeObserver" in window)) return draw;

  let timer = 0;
  const observer = new ResizeObserver(() => {
    if (timer) window.clearTimeout(timer);
    timer = window.setTimeout(draw, 160);
  });
  observer.observe(band);
  return draw;
}

export default function activateSparkTransitions(): void {
  const draws: Array<() => void> = [];

  document
    .querySelectorAll<HTMLElement>("[data-spark-transition]")
    .forEach((band) => {
      const draw = watchBand(band);
      if (draw) draws.push(draw);
    });

  // The field is drawn in the band's pixel space, so a resized window has to
  // redraw it; otherwise the stretched viewBox would squeeze the drift.
  let timer = 0;
  window.addEventListener("resize", () => {
    if (timer) window.clearTimeout(timer);
    timer = window.setTimeout(() => draws.forEach((draw) => draw()), 160);
  });
}
