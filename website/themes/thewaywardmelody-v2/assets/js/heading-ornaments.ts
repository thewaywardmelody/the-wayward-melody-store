// Curly heading ornaments (owner request, 2026-11-25).
//
// The pair is CSS-first: every h1/h2 in main draws it while
// params.headingDecorations is on. This module fixes the cases CSS cannot see,
// by measuring the real text in the real font:
//
//   - a heading that is too narrow, or whose font is not the display face, gets
//     no ornaments, so the text keeps its room;
//   - a heading that is long enough to wrap on its own has its text centred,
//     so the two-line block sits neatly between the two ornaments instead of
//     leaving a gap after the last word.
//
// The measure uses a canvas with the heading's computed font, because the
// layout can only report the line width it was given, not the width the text
// would like. Astral Flourish changes that measure, so everything is redone
// once the fonts settle, and again after a resize.

const DISPLAY_FONT = "Astral Flourish";
// Two 1.25em ornaments plus their 0.3em gaps.
const ORNAMENT_EM = 3.1;
// Room the text needs between the pair before the pair is considered a crowd.
const MIN_TEXT_EM = 6;

type Mode = "" | "off" | "center";

const canvas = document.createElement("canvas");
const context = canvas.getContext("2d");

function measure(text: string, style: CSSStyleDeclaration): number {
  if (!context) return 0;
  context.font =
    style.font ||
    `${style.fontStyle} ${style.fontWeight} ${style.fontSize} ${style.fontFamily}`;
  return context.measureText(text).width;
}

function setMode(heading: HTMLHeadingElement, mode: Mode): void {
  if (mode) heading.dataset.headingOrnaments = mode;
  else delete heading.dataset.headingOrnaments;
}

function apply(heading: HTMLHeadingElement): void {
  // A staff band owns its heading; the staff is the ornament there.
  if (heading.closest(".staff-banner, .sheet-heading")) {
    setMode(heading, "");
    return;
  }

  const style = window.getComputedStyle(heading);
  if (!style.fontFamily.includes(DISPLAY_FONT)) {
    setMode(heading, "off");
    return;
  }

  const text = (heading.textContent ?? "").replace(/\s+/g, " ").trim();
  if (!text) return;

  const width = heading.getBoundingClientRect().width;
  const fontSize = parseFloat(style.fontSize) || 16;
  const pair = ORNAMENT_EM * fontSize;
  const textWidth = measure(text, style);
  if (!width || !textWidth) return;

  if (textWidth + pair <= width + 1) {
    // Fits on one line between the pair; the heading keeps its own alignment.
    setMode(heading, "");
  } else if (textWidth <= width) {
    // The text fits alone; only the pair forces the wrap. Make room.
    setMode(heading, "off");
  } else if (width < pair + MIN_TEXT_EM * fontSize) {
    // A long heading in a narrow column: there is no balanced two-line block to
    // centre, so the pair gives way instead.
    setMode(heading, "off");
  } else {
    // A long heading with room: it wraps anyway, so centre the block between
    // the pair rather than leaving a gap after the last word.
    setMode(heading, "center");
  }
}

function applyAll(): void {
  document.querySelectorAll<HTMLHeadingElement>("main h1, main h2").forEach((heading) => {
    try {
      apply(heading);
    } catch {
      // Leave the CSS default in place.
    }
  });
}

export default function activateHeadingOrnaments(): void {
  applyAll();

  let timer = 0;
  window.addEventListener("resize", () => {
    window.clearTimeout(timer);
    timer = window.setTimeout(applyAll, 150);
  });

  if (document.fonts) document.fonts.ready.then(applyAll).catch(() => {});
}
