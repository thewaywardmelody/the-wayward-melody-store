// In-page staff headers (owner request, 2026-11-25).
//
// The banner partial owns the page header. This module gives the same sheet
// music to every h1/h2 that is a band across the page: home section headings,
// library and article headings, product sections and the dynamic promo.
//
// The heading is wrapped in a band instead of being turned into one. That way
// the title keeps its own tag, id, font size and component rules, while the
// band owns the stage, the full-bleed widths and the z-order (the title sits in
// .staff-banner-content above the staff). The band is measured against the
// viewport: a heading inside a 65ch prose column still gets a staff that runs
// the full width of the page, because the margins are computed from the
// container's real position rather than assumed from a centred wrapper.
//
// A heading in a card, a two-column body, a sidebar or the product hero keeps
// the plain heading. The staff was drawn to run behind a line as wide as the
// page; in a narrow box it reads as clutter.

import { activateStaffBanner } from "./staff-banner";

const SVG_NS = "http://www.w3.org/2000/svg";
const STAFF_CURVE =
  "M0 80 C 220 58, 420 104, 620 80 S 980 54, 1180 80 S 1440 108, 1600 80";
const STAFF_TRANSLATIONS = [-26, -13, 0, 13, 26];

// The heading must fill this share of the page's content width. The container
// list below is the real rule; this ratio catches a narrow layout nobody has
// named yet.
const MIN_BAND_RATIO = 0.35;
const MIN_BAND_WIDTH = 288;

const SKIP_CONTAINER = [
  ".staff-banner",
  ".product-header",
  ".product-details-column",
  ".product-buybox",
  ".double-view",
  ".card",
  ".character-bubble",
  ".metadata-navigation",
  ".product-summary",
  ".library-card",
  "[hidden]",
].join(", ");

const liveBands = new Set<HTMLElement>();
let bleedFrame = 0;

function svgElement<K extends keyof SVGElementTagNameMap>(
  name: K
): SVGElementTagNameMap[K] {
  return document.createElementNS(SVG_NS, name);
}

// The same fixed 160px band the banner partial renders without JavaScript.
// staff-banner.ts replaces it with the seeded staff as soon as it activates.
function staticStaff(): SVGSVGElement {
  const svg = svgElement("svg");
  svg.setAttribute("class", "staff-banner-svg");
  svg.setAttribute("viewBox", "0 0 1600 160");
  svg.setAttribute("preserveAspectRatio", "none");
  svg.setAttribute("aria-hidden", "true");
  svg.setAttribute("focusable", "false");

  const lines = svgElement("g");
  lines.setAttribute("fill", "none");
  lines.setAttribute("stroke", "var(--staff-line)");
  lines.style.strokeWidth = "var(--staff-stroke)";
  lines.setAttribute("stroke-linecap", "round");
  lines.setAttribute("opacity", "0.62");
  STAFF_TRANSLATIONS.forEach((offset) => {
    const path = svgElement("path");
    path.setAttribute("transform", `translate(0 ${offset})`);
    path.setAttribute("d", STAFF_CURVE);
    lines.appendChild(path);
  });
  svg.appendChild(lines);

  const barlines = svgElement("g");
  barlines.setAttribute("stroke", "var(--staff-line)");
  barlines.style.strokeWidth = "var(--staff-stroke)";
  barlines.setAttribute("opacity", "0.26");
  [400, 800, 1200].forEach((x) => {
    const line = svgElement("line");
    line.setAttribute("x1", String(x));
    line.setAttribute("y1", "54");
    line.setAttribute("x2", String(x));
    line.setAttribute("y2", "106");
    barlines.appendChild(line);
  });
  svg.appendChild(barlines);
  return svg;
}

function pageContentWidth(main: HTMLElement): number {
  const style = window.getComputedStyle(main);
  const padding =
    (parseFloat(style.paddingLeft) || 0) + (parseFloat(style.paddingRight) || 0);
  return Math.max(0, main.clientWidth - padding);
}

function isBandHeading(
  heading: HTMLHeadingElement,
  contentWidth: number
): boolean {
  if (heading.closest(SKIP_CONTAINER)) return false;
  if (heading.hasAttribute("data-no-staff")) return false;
  if (!(heading.textContent ?? "").trim()) return false;
  if (heading.classList.contains("staff-banner-title")) return false;
  const width = heading.getBoundingClientRect().width;
  return width >= MIN_BAND_WIDTH && width >= contentWidth * MIN_BAND_RATIO;
}

function seedFor(heading: HTMLHeadingElement): string {
  const text = (heading.textContent ?? "").trim().replace(/\s+/g, " ").slice(0, 64);
  return `${window.location.pathname}#${text}`;
}

// Negative margins computed from the container's real position take the band
// from its own column out to both viewport edges. CSS alone cannot do this: a
// calc(50% - 50vw) bleed assumes the wrapper is centred in the viewport, which
// a grid column, a card's inner block or a product column is not.
function bleedBand(band: HTMLElement): void {
  const parent = band.parentElement;
  if (!parent) return;
  const style = window.getComputedStyle(parent);
  const rect = parent.getBoundingClientRect();
  const viewport = document.documentElement.clientWidth;
  const left = rect.left + (parseFloat(style.paddingLeft) || 0);
  const right = rect.right - (parseFloat(style.paddingRight) || 0);
  band.style.setProperty(
    "--staff-bleed-start",
    `${-Math.max(0, Math.round(left))}px`
  );
  band.style.setProperty(
    "--staff-bleed-end",
    `${-Math.max(0, Math.round(viewport - right))}px`
  );
}

function scheduleBleed(): void {
  if (bleedFrame) return;
  bleedFrame = window.requestAnimationFrame(() => {
    bleedFrame = 0;
    liveBands.forEach(bleedBand);
  });
}

// The direction of the page's own padding changes with the font (the prose
// column is measured in ch), so the bleed is recomputed once the fonts settle.
function watchBand(band: HTMLElement): void {
  if (liveBands.size === 0) {
    window.addEventListener("resize", scheduleBleed);
    if (document.fonts) document.fonts.ready.then(scheduleBleed).catch(() => {});
  }
  liveBands.add(band);
}

function upgradeHeading(
  heading: HTMLHeadingElement,
  contentWidth: number
): boolean {
  if (!isBandHeading(heading, contentWidth)) return false;
  const parent = heading.parentElement;
  if (!parent) return false;

  const band = document.createElement("div");
  band.className = "staff-banner staff-heading";
  band.classList.add(
    heading.tagName === "H2" ? "staff-banner-size-s" : "staff-banner-size-m"
  );
  band.dataset.staffBanner = "";
  band.dataset.seed = seedFor(heading);
  // Quiet: an in-page heading shares its page with body copy, so its staff
  // leaves more air than a page banner does.
  band.dataset.density = heading.tagName === "H2" ? "0.8" : "0.95";
  band.dataset.interactive = "false";

  const content = document.createElement("div");
  content.className = "staff-banner-content";

  heading.classList.remove("heading-decorations");
  heading.classList.add("staff-banner-title");

  parent.insertBefore(band, heading);
  content.append(heading);
  band.append(staticStaff(), content);

  bleedBand(band);
  watchBand(band);
  activateStaffBanner(band);
  return true;
}

// The promo heading is built after load, so its module asks for the upgrade
// directly instead of waiting for another page-wide scan.
export function enhanceStaffHeading(heading: HTMLHeadingElement): boolean {
  const main = document.querySelector("main");
  if (!main) return false;
  return upgradeHeading(heading, pageContentWidth(main));
}

export default function activateHeadingStaff(): void {
  const main = document.querySelector("main");
  if (!main) return;
  const contentWidth = pageContentWidth(main);
  main.querySelectorAll<HTMLHeadingElement>("h1, h2").forEach((heading) => {
    try {
      upgradeHeading(heading, contentWidth);
    } catch {
      // Keep the plain heading and its ornaments.
    }
  });
}
