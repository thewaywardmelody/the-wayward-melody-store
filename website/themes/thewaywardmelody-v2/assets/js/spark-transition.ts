// Spark transitions.
//
// One seeded spark field for both ends of the page. The footer variant is a
// dither made of elongated sparkles. At the footer edge the sparks are packed
// almost shoulder to shoulder in even, offset rows; their middles sit exactly
// on the footer line, so the lower half of the last row is swallowed by the
// footer, which is the same colour. Going up, each row is smaller and the
// gaps widen, until the top rows are a loose, slightly tilted scatter with a
// few coloured sparks standing out. There is no background gradient and no
// border: the transition is entirely the spark pattern.
//
// The top variant is a short, quiet fallout behind the transparent header; it
// can optionally end in a short solid dark line at the very top of the page.
//
// Everything is generated in the band's own pixel space, so a spark keeps its
// proportions at every width. The seed is the page path plus the variant: each
// page gets its own field, but the same page looks the same on every reload.
// Without JavaScript the field is simply absent.

import { hashSeed, lerp, mulberry32, type Rng } from "./seeded";

const SVG_NS = "http://www.w3.org/2000/svg";

type SparkColor = "star" | "accent" | "muted" | "footer";
type Variant = "footer" | "top";

const VARIED: SparkColor[] = ["star", "accent", "muted"];
const DRAW_ORDER: SparkColor[] = ["star", "accent", "muted", "footer"];

// The footer field. Six rows, evenly spaced, the last one exactly on the
// band's bottom edge, which is the footer's top edge.
const FOOTER_ROWS = 6;

// Sparks are stretched to 1.5× their width, which is what makes the packed
// rows read as a dither instead of a row of stamps.
const ELONGATE = 1.5;

// The bottom row is packed with a gap of 0.06 of a star width between
// neighbours, and the row pitch is 2.1 radii, so the rows interlock. Because
// every spark in a row is identical and evenly spaced, that spacing is enough
// to guarantee that no two sparks touch.
const PACK_GAP = 0.04;
const ROW_PITCH = 1.9;

// Each row upward is this much smaller; the gaps therefore grow by the same
// factor, which is what dissolves the dither into a loose drift.
const RADIUS_DECAY = 0.8;

const MAX_RADIUS = 50;
const MAX_RADIUS_RATIO = 0.035;

// Only a few sparks keep a noticeable colour; the rest are the footer colour.
const COLOUR_CHANCE = 0.16;

interface Sparkle {
  x: number;
  y: number;
  radius: number;
  angle?: number;
  elongate?: number;
}

type Buckets = Record<SparkColor, string[]>;

function sparklePath({
  x,
  y,
  radius,
  angle = 0,
  elongate = 1,
}: Sparkle): string {
  const inner = radius * 0.2;
  const shoulder = radius * 0.32;
  const cos = Math.cos(angle);
  const sin = Math.sin(angle);

  // Points are stretched vertically, then rotated around the centre, so a
  // spark can lean in the loose upper rows without changing its silhouette.
  const point = (dx: number, dy: number): string => {
    const py = dy * elongate;
    return `${(x + dx * cos - py * sin).toFixed(1)} ${(y + dx * sin + py * cos).toFixed(1)}`;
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

// Footer-coloured sparks are merged into one path. The coloured ones are kept
// separate so the few accents can breathe on their own.
function appendSparks(
  svg: SVGSVGElement,
  buckets: Buckets,
  animate: boolean
): void {
  DRAW_ORDER.forEach((color) => {
    const sparks = buckets[color];
    if (!sparks.length) return;

    if (color === "footer") {
      const path = svgPath(
        "spark-transition-spark spark-transition-spark--footer"
      );
      path.setAttribute("d", sparks.join(""));
      svg.appendChild(path);
      return;
    }

    sparks.forEach((d, index) => {
      const path = svgPath(
        `spark-transition-spark spark-transition-spark--${color}` +
          (animate ? " spark-transition-spark--float" : "")
      );
      path.setAttribute("d", d);
      if (animate) {
        path.style.setProperty(
          "--spark-delay",
          ((index * 2.7) % 8).toFixed(2)
        );
      }
      svg.appendChild(path);
    });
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
  const pitch = height / FOOTER_ROWS * 0.66;
  const baseRadius = Math.min(
    MAX_RADIUS,
    width * MAX_RADIUS_RATIO,
    pitch / ROW_PITCH
  );
  const step = 2 * baseRadius * (1 + PACK_GAP);
  const columns = Math.max(2, Math.floor(width / step));
  const sparks: Array<{ d: string; color: SparkColor; depth: number }> = [];

  for (let row = 0; row < FOOTER_ROWS; row += 1) {
    const radius = baseRadius * Math.pow(RADIUS_DECAY, row);
    // Row 0 sits exactly on the footer line: its middle is swallowed, and
    // because the footer is the same colour the cut is invisible.
    const y = height - row * pitch;
    const depth = clamp01(y / height);
    const loose = 0.2 * row / (FOOTER_ROWS - 1);
    const shift = row % 2 === 1 ? 0.5 : 0;
    const cell = width / columns;

    for (let index = 0; index < columns; index += 1) {
      const x = (index + 0.5 + shift) * cell;
      const size = radius * (1 + (rng() - 0.5) * 0.25 * loose);
      sparks.push({
        d: sparklePath({
          x: x + (rng() - 0.5) * cell * 0.45 * loose,
          y: y + (rng() - 0.5) * pitch * 0.3 * loose,
          radius: size,
          angle: (rng() - 0.5) * 0.6 * loose,
          elongate: ELONGATE,
        }),
        color: colourFor(depth, rng),
        depth,
      });
    }
  }

  // Chance alone can leave a narrow screen with no coloured spark at all, so
  // promote a few footer-coloured ones in the upper rows.
  const target = Math.max(1, Math.round(sparks.length * 0.1));
  let coloured = sparks.filter((spark) => spark.color !== "footer").length;
  for (
    let attempt = 0;
    coloured < target && attempt < sparks.length * 3;
    attempt += 1
  ) {
    const spark = sparks[Math.floor(rng() * sparks.length)];
    if (!spark || spark.color !== "footer" || spark.depth > 0.5) continue;
    spark.color = VARIED[Math.floor(rng() * VARIED.length)] ?? "star";
    coloured += 1;
  }

  sparks.forEach((spark) => buckets[spark.color].push(spark.d));
  return buckets;
}

function drawTop(width: number, height: number, rng: Rng): Buckets {
  const buckets = emptyBuckets();
  const rows = 5;
  // A phone is narrow, but the fallout still has to read as a field rather than
  // three stray dots, so the density floor sits well above the footer's.
  const density = Math.max(0.9, Math.min(1.9, width / 820));
  const pitch = height / (rows + 1);

  for (let row = 0; row < rows; row += 1) {
    const t = row / (rows - 1);
    // The first row starts above the band, so the page top cuts through it and
    // the fallout reads as continuing off-screen. Each spark is then jittered
    // off its row line: an even start would draw a ruled edge at the top.
    const y = lerp(-height * 0.12, height * 0.94, Math.pow(t, 0.9));
    const count = Math.max(2, Math.round(lerp(12, 3, t) * density));

    for (let index = 0; index < count; index += 1) {
      const x = rng() * width;
      const radius =
        lerp(6, 2.1, Math.pow(t, 0.8)) * (0.75 + rng() * 0.6);
      buckets[VARIED[Math.floor(rng() * VARIED.length)] ?? "star"].push(
        sparklePath({ x, y: y + (rng() - 0.5) * pitch * 1.4, radius })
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
  appendSparks(svg, buckets, variant === "footer");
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
  const bands = Array.from(
    document.querySelectorAll<HTMLElement>("[data-spark-transition]")
  );
  const draws: Array<() => void> = [];

  bands.forEach((band) => {
    const draw = watchBand(band);
    if (draw) draws.push(draw);
  });

  // The field is drawn in the band's pixel space, so a resized window has to
  // redraw it; otherwise the stretched viewBox would squeeze the dither.
  let timer = 0;
  window.addEventListener("resize", () => {
    if (timer) window.clearTimeout(timer);
    timer = window.setTimeout(() => draws.forEach((draw) => draw()), 160);
  });

  // The accent animation only runs while the field is on screen.
  if (!("IntersectionObserver" in window)) return;
  const visibility = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        const band = entry.target as HTMLElement;
        if (entry.isIntersecting) band.dataset.inview = "";
        else delete band.dataset.inview;
      });
    },
    { rootMargin: "15% 0px" }
  );
  bands.forEach((band) => visibility.observe(band));
}
