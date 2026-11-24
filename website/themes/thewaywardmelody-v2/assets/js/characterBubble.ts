// Character cast.
//
// Three enhancements, all optional:
//   1. A seeded SVG blob replaces the rounded panel and its CSS tail. It is
//      drawn in the panel's own pixel space so the stroke stays even, the tail
//      stays attached, and a resize can redraw it. The server-rendered CSS
//      panel remains the no-JavaScript fallback.
//   2. The visible art is pulled toward the panel by its transparent margin.
//      The alpha bounds are measured once the image loads, so the whole figure
//      stays in place and nothing is cropped; only the transparent padding is
//      closed. The custom property is a percentage of the image's own width.
//   3. A figure below the fold waits, then leans in when it reaches the
//      viewport. Hover/focus motion lives in CSS.
//
// The seed comes from the character id plus its position on the page, so two
// remarks by the same speaker get different (but repeatable) outlines.

import { clamp, hashSeed, lerp, mulberry32, type Rng } from "./seeded";

const TAU = Math.PI * 2;
// The shape SVG extends 26px past the panel on every side. The path itself
// starts 24px in, which is the panel's border box; the remaining 2px is the
// transparent border. Twenty-odd pixels leave room for the wobble and tail.
const SHAPE_INSET = 26;
const SHAPE_ORIGIN = 26;
const MAX_WOBBLE = 8.5;
const MIN_WOBBLE = -3.5;

interface Point {
  x: number;
  y: number;
}

function pushUnique(points: Point[], point: Point): void {
  const last = points[points.length - 1];
  if (last && Math.hypot(last.x - point.x, last.y - point.y) < 0.2) return;
  points.push(point);
}

// Walk a rounded rectangle clockwise, starting just after the top-left corner.
// Corner radii vary a little so the box never reads as a perfect card.
function roundedRectPoints(width: number, height: number, rng: Rng): Point[] {
  const left = SHAPE_ORIGIN;
  const top = SHAPE_ORIGIN;
  const right = left + width;
  const bottom = top + height;
  const base = clamp(Math.min(width, height) * 0.18, 14, 36);
  const radii = [0, 1, 2, 3].map(() => base * (0.58 + rng() * 0.92));
  const points: Point[] = [];

  const stepsFor = (a: Point, b: Point): number =>
    Math.max(2, Math.round(Math.hypot(b.x - a.x, b.y - a.y) / 34));

  const line = (a: Point, b: Point): void => {
    const steps = stepsFor(a, b);
    for (let index = 0; index < steps; index += 1) {
      const t = index / steps;
      pushUnique(points, {
        x: lerp(a.x, b.x, t),
        y: lerp(a.y, b.y, t),
      });
    }
  };

  const arc = (
    centerX: number,
    centerY: number,
    radius: number,
    from: number,
    to: number
  ): void => {
    const steps = 4;
    for (let index = 0; index < steps; index += 1) {
      const angle = lerp(from, to, index / steps);
      pushUnique(points, {
        x: centerX + Math.cos(angle) * radius,
        y: centerY + Math.sin(angle) * radius,
      });
    }
  };

  pushUnique(points, { x: left + radii[0], y: top });
  line({ x: left + radii[0], y: top }, { x: right - radii[1], y: top });
  arc(right - radii[1], top + radii[1], radii[1], -Math.PI / 2, 0);
  line({ x: right, y: top + radii[1] }, { x: right, y: bottom - radii[2] });
  arc(right - radii[2], bottom - radii[2], radii[2], 0, Math.PI / 2);
  line({ x: right - radii[2], y: bottom }, { x: left + radii[3], y: bottom });
  arc(left + radii[3], bottom - radii[3], radii[3], Math.PI / 2, Math.PI);
  line({ x: left, y: bottom - radii[3] }, { x: left, y: top + radii[0] });
  arc(left + radii[0], top + radii[0], radii[0], Math.PI, Math.PI * 1.5);

  const first = points[0];
  const last = points[points.length - 1];
  if (first && last && Math.hypot(first.x - last.x, first.y - last.y) < 0.2) {
    points.pop();
  }
  return points;
}

// Offset each perimeter point along its outward normal with three low-frequency
// waves. Integer wave counts keep the loop continuous; the clamp keeps the
// wobble out of the text padding.
function wobblePoints(points: Point[], rng: Rng): Point[] {
  const a1 = 4.2 + rng() * 3.6;
  const a2 = 1.4 + rng() * 2.2;
  const a3 = 0.45 + rng() * 1.1;
  const f1 = 2 + Math.floor(rng() * 2);
  const f2 = 5 + Math.floor(rng() * 3);
  const f3 = 8 + Math.floor(rng() * 3);
  const phase1 = rng() * TAU;
  const phase2 = rng() * TAU;
  const phase3 = rng() * TAU;
  const count = points.length;

  return points.map((point, index) => {
    const previous = points[(index - 1 + count) % count];
    const next = points[(index + 1) % count];
    const tangentX = next.x - previous.x;
    const tangentY = next.y - previous.y;
    const length = Math.hypot(tangentX, tangentY) || 1;
    // Clockwise winding: (ty, -tx) points away from the panel.
    const normalX = tangentY / length;
    const normalY = -tangentX / length;
    const t = index / count;
    let offset =
      a1 * Math.sin(TAU * f1 * t + phase1) +
      a2 * Math.sin(TAU * f2 * t + phase2) +
      a3 * Math.sin(TAU * f3 * t + phase3);
    offset = clamp(offset, MIN_WOBBLE, MAX_WOBBLE);
    return {
      x: point.x + normalX * offset,
      y: point.y + normalY * offset,
    };
  });
}

// Cut a short gap in the speaker-facing side and bridge it with a curved tail.
function addTail(
  points: Point[],
  width: number,
  height: number,
  side: "left" | "right",
  targetY: number,
  rng: Rng
): Point[] {
  const direction = side === "right" ? 1 : -1;
  const sideX = side === "right" ? SHAPE_ORIGIN + width : SHAPE_ORIGIN;
  const baseHalf = clamp(Math.min(width, height) * 0.1, 16, 28);
  const tailOut = clamp(Math.min(width, height) * 0.12, 20, 32);
  const kept: Point[] = [];
  let insertAt = -1;

  points.forEach((point) => {
    const onSide = Math.abs(point.x - sideX) < MAX_WOBBLE + 2;
    if (onSide && Math.abs(point.y - targetY) < baseHalf) {
      if (insertAt < 0) insertAt = kept.length;
      return;
    }
    kept.push(point);
  });

  if (insertAt < 0) {
    // The target can fall between samples on a very long panel; insert at the
    // nearest point on the correct side instead.
    let best = kept.length;
    let bestDistance = Infinity;
    kept.forEach((point, index) => {
      if (Math.abs(point.x - sideX) > MAX_WOBBLE + 4) return;
      const distance = Math.abs(point.y - targetY);
      if (distance < bestDistance) {
        bestDistance = distance;
        best = index;
      }
    });
    insertAt = best;
  }

  const tail: Point[] = [
    { x: sideX + direction * 2, y: targetY - baseHalf },
    { x: sideX + direction * tailOut * 0.5, y: targetY - baseHalf * 0.45 },
    {
      x: sideX + direction * tailOut,
      y: targetY + (rng() - 0.5) * 4,
    },
    { x: sideX + direction * tailOut * 0.45, y: targetY + baseHalf * 0.55 },
    { x: sideX + direction * 2, y: targetY + baseHalf },
  ];

  kept.splice(Math.min(insertAt, kept.length), 0, ...tail);
  return kept;
}

// Closed Catmull-Rom through every point, converted to cubic Béziers.
function smoothPath(points: Point[]): string {
  const count = points.length;
  if (!count) return "";
  const first = points[0];
  let path = `M ${first.x.toFixed(1)} ${first.y.toFixed(1)}`;
  for (let index = 0; index < count; index += 1) {
    const p0 = points[(index - 1 + count) % count];
    const p1 = points[index];
    const p2 = points[(index + 1) % count];
    const p3 = points[(index + 2) % count];
    const c1x = p1.x + (p2.x - p0.x) / 6;
    const c1y = p1.y + (p2.y - p0.y) / 6;
    const c2x = p2.x - (p3.x - p1.x) / 6;
    const c2y = p2.y - (p3.y - p1.y) / 6;
    path += ` C ${c1x.toFixed(1)} ${c1y.toFixed(1)} ${c2x.toFixed(1)} ${c2y.toFixed(1)} ${p2.x.toFixed(1)} ${p2.y.toFixed(1)}`;
  }
  return `${path} Z`;
}

interface ArtBounds {
  left: number;
  right: number;
}

// A character image is square, but the art rarely fills it. Measure the
// nontransparent columns once so a scene can close the transparent gutter on
// the speaker-facing side without cropping the art or changing its layout box.
function measureArtBounds(image: HTMLImageElement): ArtBounds | null {
  const width = image.naturalWidth;
  const height = image.naturalHeight;
  if (!width || !height) return null;

  try {
    const canvas = document.createElement("canvas");
    canvas.width = width;
    canvas.height = height;
    const context = canvas.getContext("2d", { willReadFrequently: true });
    if (!context) return null;
    context.drawImage(image, 0, 0);
    const data = context.getImageData(0, 0, width, height).data;
    let left = width;
    let right = -1;

    for (let y = 0; y < height; y += 1) {
      const row = y * width * 4;
      for (let x = 0; x < width; x += 1) {
        if (data[row + x * 4 + 3] > 12) {
          if (x < left) left = x;
          if (x > right) right = x;
        }
      }
    }

    return right < 0 ? null : { left, right };
  } catch {
    // Canvas can be unavailable; the untrimmed art is still valid.
    return null;
  }
}

function setArtPull(component: HTMLElement, image: HTMLImageElement): void {
  if (!component.querySelector(".character-bubble-panel")) return;
  if (!image.naturalWidth) return;

  const bounds = measureArtBounds(image);
  if (!bounds) return;

  const side = component.dataset.characterBubble === "right" ? "right" : "left";
  const margin =
    side === "right"
      ? bounds.left / image.naturalWidth
      : (image.naturalWidth - 1 - bounds.right) / image.naturalWidth;
  if (margin < 0.01) return;

  const pull = side === "right" ? -margin * 100 : margin * 100;
  image.style.setProperty("--character-art-pull", `${pull.toFixed(2)}%`);
}

function drawPanel(panel: HTMLElement, seed: string): void {
  const svg = panel.querySelector<SVGSVGElement>(".character-bubble-shape");
  const path = panel.querySelector<SVGPathElement>(".character-bubble-shape-path");
  if (!svg || !path) return;

  const box = panel.getBoundingClientRect();
  if (box.width < 120 || box.height < 48) return;

  const width = Math.round(box.width);
  const height = Math.round(box.height);
  const component = panel.closest<HTMLElement>("[data-character-bubble]");
  const side = component?.dataset.characterBubble === "right" ? "right" : "left";
  const rng = mulberry32(hashSeed(`${seed}:${width}x${height}`));

  let points = roundedRectPoints(width, height, rng);
  points = wobblePoints(points, rng);

  // On a phone the figure stacks above the panel; a side tail would point at
  // empty space, so the stacked composition has no tail.
  const character = component?.querySelector<HTMLElement>(".character-bubble-character");
  const characterBox = character?.getBoundingClientRect();
  const stacked = !!characterBox && characterBox.bottom <= box.top + 8;
  if (!stacked) {
    // Point the tail at the speaker's head, not at a fixed fraction of a panel
    // that may be much taller than the figure. Clamp it inside the edge so a
    // very tall figure or a very short remark still gets a usable pointer.
    const headInPanel = characterBox
      ? characterBox.top - box.top + characterBox.height * 0.32
      : height * 0.45;
    const targetY = clamp(headInPanel, height * 0.18, height * 0.8);
    points = addTail(
      points,
      width,
      height,
      side,
      SHAPE_ORIGIN + targetY,
      rng
    );
  }

  svg.setAttribute(
    "viewBox",
    `0 0 ${width + SHAPE_INSET * 2} ${height + SHAPE_INSET * 2}`
  );
  path.setAttribute("d", smoothPath(points));
  panel.dataset.shaped = "";
}

function watchPanel(panel: HTMLElement, seed: string): void {
  drawPanel(panel, seed);
  if (!("ResizeObserver" in window)) return;

  let timer = 0;
  const observer = new ResizeObserver(() => {
    if (timer) window.clearTimeout(timer);
    timer = window.setTimeout(() => {
      drawPanel(panel, seed);
    }, 140);
  });
  observer.observe(panel);
}

export default function activateCharacterBubbles(): void {
  const components = Array.from(
    document.querySelectorAll<HTMLElement>("[data-character-bubble]")
  );
  if (!components.length) return;

  components.forEach((component, index) => {
    const panel = component.querySelector<HTMLElement>(".character-bubble-panel");
    if (!panel) return;
    const seed = `${component.dataset.characterSeed ?? "cast"}#${index}`;
    watchPanel(panel, seed);

    const image = component.querySelector<HTMLImageElement>(
      ".character-bubble-character img"
    );
    if (image) {
      if (image.complete && image.naturalWidth) {
        setArtPull(component, image);
      } else {
        image.addEventListener("load", () => setArtPull(component, image), {
          once: true,
        });
      }
    }
  });

  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (reduced || !("IntersectionObserver" in window)) return;

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        const component = entry.target as HTMLElement;
        component.removeAttribute("data-character-pending");
        component.classList.add("is-visible");
        observer.unobserve(component);
      });
    },
    { rootMargin: "0px 0px -8% 0px", threshold: 0.15 }
  );

  components.forEach((component) => {
    const box = component.getBoundingClientRect();
    // Anything already on screen appears in its final state; only the rest
    // waits below the fold, so a reload never hides the opening scene.
    if (box.top < window.innerHeight * 0.92) {
      component.classList.add("is-visible");
      return;
    }
    component.setAttribute("data-character-pending", "");
    observer.observe(component);
  });
}

