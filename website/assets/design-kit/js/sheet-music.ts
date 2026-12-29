// Sheet music: a seeded, animated staff drawn behind a page header.
//
// The server renders a static five-line staff; this module redraws it in the
// container's pixel space with seeded notes, clef and animation. It is
// decorative: no audio, no controls, no tab stops. Reduced motion renders the
// finished staff without the reveal.

import { beside, lit, tune, wildness } from "./page/wild";

const SVG_NS = "http://www.w3.org/2000/svg";
const SPRING = "cubic-bezier(0.34, 1.56, 0.64, 1)";
const TAU = Math.PI * 2;

// Fixed staff geometry. These deliberately do not read the banner height: a
// bigger heading must not resize the sheet music.
const STAFF_GAP = 13;
const STAFF_STEPS = 3;
// Noteheads and stems stay fixed while the lines spread apart: the staff gets
// taller and airier without the notes growing into each other on phones.
const NOTE_RX = 12.5;
const NOTE_RY = 8;
const STEM_WIDTH = 4;
const STEM_LENGTH = 20;
const TREBLE_HEIGHT = 64;
const BASS_HEIGHT = 32; // A bass clef is properly about half a treble clef.
const CLEF_LEFT = 18;
const CLEF_GAP = 18;
const NOTE_OFFSET = 16;
const NOTE_DOT_R = 2.2;
const EDGE_PAD = 2;

// The staff is meant to dance, but no longer so hard that a wide screen turns
// into a wave pool. This is the hard vertical envelope that keeps the sine, the
// exploding spacing, noteheads and clefs inside the stage: 40 + an outer line at
// 2 x 13px x 1.38 = 75.9px, 40 + a 64px treble clef half = 72px, and 40 + a
// step-three notehead = 74.9px, all inside the 80px half-stage. Stems are
// steered inward to fit.
const MAX_WAVE = 40;
const MIN_NOTE_SPACING = 34;
const MIN_SHARP_SPACING = 50;

const TREBLE = {
  size: 439.909,
  paths: [
    "M289.859,218.165c-12.238-12.083-28.92-18.736-46.975-18.736c-0.739,0-1.469,0.011-2.191,0.034c-4.751-18.989-9.194-34.531-12.219-44.64c-1.258-4.203-2.437-8.269-3.54-12.192c13.877-15.22,26.345-29.841,33.266-44.593c19.623-41.823,10.708-66.709,3.647-77.821C253.684,7.369,240.237,0,224.955,0c-13.893,0-25.356,5.533-33.149,16c-15.284,20.528-15.407,58.521-0.127,118.479c-29.22,31.773-60.724,67.762-60.724,112.562c0,47.333,25.917,70.548,47.66,81.688c22.534,11.546,45.015,12.242,45.961,12.266l0.379,0.005c3.073,0,6.112-0.127,9.109-0.378l0.103,1.491c1.335,19.236,2.489,35.849,0.003,50.352c-2.37,13.822-11.714,18.001-19.006,17.382c-3.07-0.261-10.21-1.744-10.21-9.848h-30c0,21.169,15.841,37.883,37.666,39.74c1.33,0.113,2.656,0.17,3.98,0.17c10.054-0.001,19.84-3.24,27.914-9.306c10.179-7.647,16.827-19.082,19.225-33.069c3.095-18.055,1.826-36.334,0.356-57.5l-0.317-4.583c-0.043-0.64-0.088-1.279-0.135-1.919c6.901-2.901,13.235-6.612,18.807-11.07c17.339-13.872,26.504-33.742,26.504-57.463C308.955,246.956,302.173,230.323,289.859,218.165z M215.868,33.916c1.515-2.034,3.663-3.916,9.086-3.916c3.451,0,8.261,1.094,11.573,6.307c2.361,3.716,8.945,18.232-5.486,48.989c-3.165,6.746-8.459,14.108-14.908,21.894C205.458,56.316,211.865,39.292,215.868,33.916z M225.237,311c-1.764-0.087-18.08-1.109-33.732-9.38c-20.557-10.862-30.55-28.715-30.55-54.579c0-27.928,19.13-54.306,40.316-78.423c2.907,9.939,6.715,23.599,10.722,39.708c-12.94,9.11-19.038,23.895-19.038,38.007c0,11.36,4.616,21.066,12.997,27.331c6.43,4.806,14.077,6.893,21.186,7.503c1.587,9.726,3.009,19.631,4.186,29.57C229.28,310.906,227.245,310.992,225.237,311z M260.389,301.351c-3.197-25.015-7.776-49.574-12.6-71.639c18.327,2.149,31.166,16.328,31.166,35.288C278.955,282.468,271.257,294.136,260.389,301.351z",
  ],
};

const BASS = {
  size: 512,
  paths: [
    "M176.014,0l-2.823,0.01C89.091,1.164,20.78,63.557,15.904,118.564c-3.125,35.072,4.693,63.941,22.568,83.494c16.307,17.803,39.765,26.836,69.727,26.836c31.095,0,61.603-29.77,61.603-60.106c0-30.803-25.076-55.869-55.888-55.869c-16.569,0-27.575,7.323-34.858,12.179c-2.853,1.892-5.796,3.854-7.121,3.854c-0.446,0-1.477-1.184-2.458-5.635c-3.399-15.335,1.902-33.644,14.212-48.98c10.399-12.978,34.858-34.726,81.876-34.726c65.67,0,101.833,52.894,101.833,148.952c0,192.852-165.703,271.845-216.483,291.459c-10.398,4.016-13.778,12.716-12.492,19.553C39.828,507.002,45.947,512,53.686,512c2.448,0,5.037-0.496,7.657-1.477l5.807-2.165C262.916,435.82,362.19,326.247,362.19,182.648C362.19,57.164,265.688,0,176.014,0z",
    "M455.486,126.84c22.771,0,41.282-18.522,41.282-41.292c0-22.76-18.512-41.271-41.282-41.271c-22.759,0-41.281,18.511-41.281,41.271C414.205,108.318,432.726,126.84,455.486,126.84z",
    "M455.486,211.365c-22.759,0-41.281,18.522-41.281,41.282c0,22.77,18.522,41.281,41.281,41.281c22.771,0,41.282-18.511,41.282-41.281C496.768,229.887,478.256,211.365,455.486,211.365z",
  ],
};

type Rng = () => number;
type Wave = (x: number) => number;

interface Geometry {
  width: number;
  gap: number;
  base: Wave;
  spread: Wave;
  stepY: (step: number, x: number) => number;
  limitTop: number;
  limitBottom: number;
}

interface Plan {
  periods: number;
  beats: number;
}

interface BeatLayout {
  beat: number;
  beats: number;
  noteStep: number;
  noteSpacing: number;
}

interface NoteEntry {
  group: SVGGElement;
  shape: SVGGElement;
  x: number;
  step: number;
  up: boolean;
  tipX: number;
  tipY: number;
  chord: boolean;
  flag: SVGPathElement | null;
}

interface BannerHandle {
  element: HTMLElement;
  destroy: () => void;
}

const liveBanners = new Set<BannerHandle>();
let removalWatcher: MutationObserver | null = null;
let uidCounter = 0;

function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value));
}

function el<K extends keyof SVGElementTagNameMap>(name: K): SVGElementTagNameMap[K] {
  return document.createElementNS(SVG_NS, name);
}

function nextUid(): string {
  uidCounter += 1;
  return `sheet-music-${uidCounter}`;
}

function hashSeed(seed: string): number {
  let hash = 2166136261;
  for (let index = 0; index < seed.length; index += 1) {
    hash ^= seed.charCodeAt(index);
    hash = Math.imul(hash, 16777619);
  }
  return hash >>> 0;
}

function mulberry32(seed: number): Rng {
  let state = seed;
  return () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let value = state;
    value = Math.imul(value ^ (value >>> 15), value | 1);
    value ^= value + Math.imul(value ^ (value >>> 7), value | 61);
    return ((value ^ (value >>> 14)) >>> 0) / 4294967296;
  };
}

// One period = two measures = eight beats. The number of periods grows more
// slowly than before: 1024 still gets three periods, but 1920 keeps three as
// well; four starts at 2200 and five at 3400. The measure grid and barlines
// follow the same number, so the cadence stays tied to the two-measure phrase
// instead of adding a new crest every time the viewport grows.
function makePlan(width: number): Plan {
  let periods = 1;
  if (width >= 3400) periods = 5;
  else if (width >= 2200) periods = 4;
  else if (width >= 1024) periods = 3;
  else if (width >= 640) periods = 2;
  return { periods, beats: periods * 8 };
}

function makeGeometry(
  rng: Rng,
  width: number,
  height: number,
  periods: number
): Geometry {
  const centre = height / 2;
  const gap = STAFF_GAP;
  // 38px reserves room for the outer line at full spread, with a little air.
  const maxWave = Math.min(MAX_WAVE, Math.max(8, height / 2 - 38));
  // The ordered end of the dial is nearly straight.
  const calm = tune(wildness()).wave / MAX_WAVE;

  // "Start anywhere" is vertical: the staff may enter and leave the stage well
  // above or below centre, but the tilt term is zero at the horizontal centre,
  // so it still passes vaguely behind the middle of the heading.
  const tiltDir = rng() < 0.5 ? -1 : 1;
  // Fixed 7–22px, independent of the staff gap; the old gap-scaled formula
  // would have grown the end tilt when the staff got thicker.
  const tilt = tiltDir * (7 + rng() * 15) * calm;
  const tiltAbs = Math.abs(tilt);

  // Exactly `periods` complete sine cycles across the full stage. The count is
  // a goal chosen by width, not a "deviate every N pixels" accident. A slow
  // amplitude breath makes the crests uneven without adding extra crests. The
  // vertical wave keeps its half-period phase so bar lines stay on neutral
  // crossings; spacing gets its own seeded phase below.
  const periodLength = width / periods;
  const amplitude = gap * (3.0 + rng() * 0.9);
  const breathe = 0.08 + rng() * 0.1;
  const breatheFreq = TAU / (periodLength * (1.2 + rng() * 1.2));
  const breathePhase = rng() * TAU;
  const phase = rng() < 0.5 ? 0 : Math.PI;
  const spreadPhase = rng() * TAU;

  const raw = (x: number): number => {
    const angle = (TAU * periods * x) / width + phase;
    const breath = 1 + breathe * Math.sin(breatheFreq * x + breathePhase);
    return amplitude * breath * Math.sin(angle);
  };
  const mid = raw(width / 2);

  // Subtract the mid-point so the horizontal centre sits on the vertical
  // centre. Then fit the wave and tilt together under the safe envelope.
  const sample = (x: number): number => raw(x) - mid;
  let peak = 0;
  const samples = 128;
  for (let index = 0; index <= samples; index += 1) {
    peak = Math.max(peak, Math.abs(sample((width * index) / samples)));
  }
  const waveCap = Math.max(4 * calm, (maxWave - tiltAbs / calm) * calm);
  // Always fill the available envelope, so a seeded phase that starts near a
  // zero crossing still gets the full dance rather than a timid ripple.
  const waveScale = peak > 0 ? waveCap / peak : 1;
  const waveAt = (x: number): number => sample(x) * waveScale;
  const offset = (x: number): number =>
    waveAt(x) + tilt * (width > 0 ? (2 * x) / width - 1 : 0);

  // Spacing is its own full-strength wave, independent of the tilt and of the
  // vertical phase. It pinches and explodes once per period, but the phase is
  // free, so the tightest and widest points stop lining up with the crests. The
  // 0.62–1.38 range keeps at least an 8px gap between lines at the tightest
  // pinch of the 13px staff.
  const spread = (x: number): number =>
    1 + Math.sin((TAU * periods * x) / width + spreadPhase) * 0.38 * calm;

  return {
    width,
    gap,
    base: (x) => centre + offset(x),
    spread,
    stepY: (step, x) => centre + offset(x) + (step / 2) * gap * spread(x),
    limitTop: EDGE_PAD,
    limitBottom: height - EDGE_PAD,
  };
}

function staffPath(geometry: Geometry, line: number): string {
  const sample = 16;
  const { width } = geometry;
  const yAt = (x: number): number =>
    geometry.base(x) + line * geometry.gap * geometry.spread(x);
  let path = `M0 ${yAt(0).toFixed(1)}`;
  let x = 0;
  while (x < width) {
    const next = Math.min(width, x + sample);
    const controlX = (x + next) / 2;
    path += ` Q ${controlX.toFixed(1)} ${yAt(controlX).toFixed(1)} ${next.toFixed(1)} ${yAt(next).toFixed(1)}`;
    x = next;
  }
  return path;
}

function pathLength(path: SVGPathElement): number {
  try {
    return path.getTotalLength();
  } catch {
    return 0;
  }
}

function addNotehead(
  parent: SVGElement,
  x: number,
  cy: number,
  rotation: number
): void {
  const head = el("ellipse");
  head.setAttribute("cx", x.toFixed(1));
  head.setAttribute("cy", cy.toFixed(1));
  head.setAttribute("rx", NOTE_RX.toFixed(1));
  head.setAttribute("ry", NOTE_RY.toFixed(1));
  head.setAttribute(
    "transform",
    `rotate(${rotation.toFixed(1)} ${x.toFixed(1)} ${cy.toFixed(1)})`
  );
  head.setAttribute("fill", "currentColor");
  parent.appendChild(head);
}

function addStem(
  parent: SVGElement,
  x: number,
  from: number,
  to: number,
  width: number
): void {
  const stem = el("rect");
  stem.setAttribute("x", x.toFixed(1));
  stem.setAttribute("y", Math.min(from, to).toFixed(1));
  stem.setAttribute("width", width.toFixed(1));
  stem.setAttribute("height", Math.abs(to - from).toFixed(1));
  stem.setAttribute("rx", (width / 2).toFixed(1));
  stem.setAttribute("fill", "currentColor");
  parent.appendChild(stem);
}

// A proper sharp sits to the left of the notehead with clear air between them.
function addSharp(parent: SVGElement): void {
  const x = -NOTE_RX - 9;
  const sharp = el("g");
  sharp.setAttribute("stroke", "currentColor");
  sharp.setAttribute("stroke-width", "2.2");
  sharp.setAttribute("stroke-linecap", "round");
  const lines: Array<[number, number, number, number]> = [
    [x - 2, -9, x - 2, 9],
    [x + 2, -9, x + 2, 9],
    [x - 4.5, -3.5, x + 4.5, -3.5],
    [x - 4.5, 3.5, x + 4.5, 3.5],
  ];
  lines.forEach(([x1, y1, x2, y2]) => {
    const line = el("line");
    line.setAttribute("x1", x1.toFixed(1));
    line.setAttribute("y1", y1.toFixed(1));
    line.setAttribute("x2", x2.toFixed(1));
    line.setAttribute("y2", y2.toFixed(1));
    sharp.appendChild(line);
  });
  parent.appendChild(sharp);
}

function addDot(parent: SVGElement): void {
  const dot = el("circle");
  dot.setAttribute("cx", (NOTE_RX + 7).toFixed(1));
  dot.setAttribute("cy", "0");
  dot.setAttribute("r", NOTE_DOT_R.toFixed(1));
  dot.setAttribute("fill", "currentColor");
  parent.appendChild(dot);
}

function addClef(parent: SVGElement, geometry: Geometry, rng: Rng): number {
  const bass = rng() < 0.3;
  const clef = bass ? BASS : TREBLE;
  const clefHeight = bass ? BASS_HEIGHT : TREBLE_HEIGHT;
  const scale = clefHeight / clef.size;
  const x = CLEF_LEFT + clefHeight / 2;
  const group = el("g");
  group.setAttribute(
    "transform",
    `translate(${x.toFixed(1)} ${geometry.base(x).toFixed(1)}) scale(${scale.toFixed(3)}) translate(${(-clef.size / 2).toFixed(1)} ${(-clef.size / 2).toFixed(1)})`
  );
  group.setAttribute("fill", "var(--staff-line)");
  group.setAttribute("opacity", "0.62");
  clef.paths.forEach((d) => {
    const path = el("path");
    path.setAttribute("d", d);
    group.appendChild(path);
  });
  parent.appendChild(group);
  return x + clefHeight / 2 + CLEF_GAP;
}

function makeMelody(rng: Rng, count: number): number[] {
  const steps: number[] = [];
  let step = Math.round((rng() * 2 - 1) * 2);
  for (let index = 0; index < count; index += 1) {
    steps.push(step);
    if (index === count - 1) break;
    if (rng() < 0.15) continue;
    const direction =
      step >= STAFF_STEPS ? -1 : step <= -STAFF_STEPS ? 1 : rng() < 0.5 ? -1 : 1;
    const distance = rng() < 0.55 ? 1 : rng() < 0.8 ? 2 : 3;
    step = clamp(step + direction * distance, -STAFF_STEPS, STAFF_STEPS);
  }
  return steps;
}

// A plain every-beat grid is the visual equivalent of a metronome. Drop a
// seeded note or two, never adjacent, so the phrase breathes while every
// remaining note still sits exactly on its beat. Wide stages drop more than
// medium ones, and quiet banners leave more air than busy ones; short phone
// lines keep all their notes, and the gap positions differ from banner to
// banner.
function makeRhythm(rng: Rng, count: number, skipRate: number): number[] {
  const all = Array.from({ length: count }, (_, index) => index);
  if (count < 8) return all;
  const target = Math.max(
    1,
    Math.round(count * clamp(skipRate, 0.1, 0.7))
  );
  const skipped = new Set<number>();
  let guard = 0;
  while (skipped.size < target && guard < 200) {
    guard += 1;
    const index = 1 + Math.floor(rng() * (count - 2));
    if (skipped.has(index) || skipped.has(index - 1) || skipped.has(index + 1)) {
      continue;
    }
    skipped.add(index);
  }
  return all.filter((index) => !skipped.has(index));
}

// The measure grid is the whole stage: one period is two measures of four
// beats, so the clef sits inside the first measure instead of pushing the grid
// to the right. Notes land on the beat; the rhythm then drops some beats instead
// of marching every second one, which keeps quiet banners varied rather than
// metronomic. The wave is phase-locked to this same grid, so bar lines fall on
// neutral crossings and each measure owns one crest or one trough.
function makeBeatLayout(width: number, plan: Plan): BeatLayout {
  const beat = width / plan.beats;
  const noteStep = beat >= MIN_NOTE_SPACING ? 1 : 2;
  return {
    beat,
    beats: plan.beats,
    noteStep,
    noteSpacing: beat * noteStep,
  };
}

function addFlag(
  parent: SVGElement,
  up: boolean,
  tip: number,
  stemX: number
): SVGPathElement {
  const x = stemX + (up ? STEM_WIDTH : 0);
  const flag = el("path");
  const d = up
    ? `M ${x.toFixed(1)} ${tip.toFixed(1)} C ${(x + 9).toFixed(1)} ${(tip + 2).toFixed(1)}, ${(x + 12).toFixed(1)} ${(tip + 8).toFixed(1)}, ${(x + 5).toFixed(1)} ${(tip + 14).toFixed(1)}`
    : `M ${x.toFixed(1)} ${tip.toFixed(1)} C ${(x - 9).toFixed(1)} ${(tip - 2).toFixed(1)}, ${(x - 12).toFixed(1)} ${(tip - 8).toFixed(1)}, ${(x - 5).toFixed(1)} ${(tip - 14).toFixed(1)}`;
  flag.setAttribute("d", d);
  flag.setAttribute("fill", "none");
  flag.setAttribute("stroke", "currentColor");
  flag.style.strokeWidth = "var(--staff-stroke)";
  flag.setAttribute("stroke-linecap", "round");
  flag.setAttribute("class", "sheet-music-flag");
  parent.appendChild(flag);
  return flag;
}

function createNote(
  rng: Rng,
  x: number,
  geometry: Geometry,
  step: number,
  allowSharp: boolean
): NoteEntry {
  const { gap } = geometry;
  const spread = geometry.spread(x);
  // A stack is rarer than a single note but common enough to notice, and only
  // appears where the staff is open enough for both heads to sit clear.
  let chordStep: number | null = null;
  if (rng() < 0.1 && spread > 1.2) {
    const candidate = step + 3;
    if (Math.abs(candidate) <= STAFF_STEPS) chordStep = candidate;
  }
  // Accidentals, dots, stem lengths and occasional stacks vary the look while
  // every note stays a simple filled quarter note. A sharp needs more room.
  const sharp = chordStep === null && allowSharp && rng() < 0.12;
  const dotted = chordStep === null && !sharp && rng() < 0.14;
  const stemLength = STEM_LENGTH * (0.8 + rng() * 0.45);
  // Every head keeps its centre exactly on the staff, but it can lean a little
  // and the whole figure can sway like a character perched on the line. The
  // transform rotates around the notehead centre, so the pitch never moves.
  const headRotation = -16 + (rng() * 2 - 1) * 6.5;
  const wiggle = (rng() * 2 - 1) * 4;
  const averageStep = chordStep === null ? step : (step + chordStep) / 2;
  const preferredUp = averageStep > 0;
  const chordCy =
    chordStep === null ? 0 : ((chordStep - step) / 2) * gap * spread;
  const top = Math.min(0, chordCy) - NOTE_RY;
  const bottom = Math.max(0, chordCy) + NOTE_RY;
  // Stems normally follow the note's position on the staff, but at a wild
  // crest that can push a long stem through the stage edge. Pick the side with
  // room; when both fit, use the musical direction.
  const baseY = geometry.base(x);
  const upOverflow = Math.max(0, geometry.limitTop - (baseY + top - stemLength));
  const downOverflow = Math.max(
    0,
    baseY + bottom + stemLength - geometry.limitBottom
  );
  const up =
    upOverflow < downOverflow
      ? true
      : upOverflow > downOverflow
        ? false
        : preferredUp;
  // Bury the stem start at the outer head's centre line, not at a corner. With
  // a rotated head and a swaying figure, a corner attachment opens a visible
  // gap on down-stem notes (the head appears to point backwards).
    const stemX = up ? NOTE_RX * 0.62 : -NOTE_RX * 0.62;
  const stemStart = up ? top + NOTE_RY : bottom - NOTE_RY;
  const tip = up ? top - stemLength : bottom + stemLength;
  const y = geometry.stepY(step, x);
  // The stem tip in stage space, including the group's sway rotation. Beams
  // need the real endpoint so a slanted pair still joins cleanly.
  const wiggleRad = (wiggle * Math.PI) / 180;
  const localTipX = stemX + STEM_WIDTH / 2;
  const tipX = x + localTipX * Math.cos(wiggleRad) - tip * Math.sin(wiggleRad);
  const tipY = y + localTipX * Math.sin(wiggleRad) + tip * Math.cos(wiggleRad);

  const group = el("g");
  group.setAttribute("class", "sheet-music-note");
  group.setAttribute(
    "transform",
    `translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${wiggle.toFixed(1)})`
  );
  group.dataset.step = String(step);

  const shape = el("g");
  shape.setAttribute("class", "sheet-music-note-shape");

  // One note per beat keeps the hit area inside its own beat; notes never
  // overlap their neighbours.
  const hit = el("rect");
  hit.setAttribute("x", (-NOTE_RX * 1.5).toFixed(1));
  hit.setAttribute("y", (-gap * 4).toFixed(1));
  hit.setAttribute("width", (NOTE_RX * 3).toFixed(1));
  hit.setAttribute("height", (gap * 8).toFixed(1));
  hit.setAttribute("fill", "transparent");
  hit.setAttribute("pointer-events", "all");
  shape.appendChild(hit);

  if (sharp) addSharp(shape);
  // Draw the stem first so both heads sit cleanly on top of the joint.
  addStem(shape, stemX, stemStart, tip, STEM_WIDTH);
  // A rare single flag, before the heads cover the stem's base. Chords and
  // beamed pairs stay plain; the beam pass below removes a flag if its note
  // ends up joined to a neighbour.
  const flag =
    chordStep === null && rng() < 0.09 ? addFlag(shape, up, tip, stemX) : null;
  addNotehead(shape, 0, 0, headRotation);
  if (chordStep !== null) addNotehead(shape, 0, chordCy, headRotation);
  if (dotted) addDot(shape);

  group.appendChild(shape);
  return {
    group,
    shape,
    x,
    step,
    up,
    tipX,
    tipY,
    chord: chordStep !== null,
    flag,
  };
}

const around = (word: Element): DOMRect => {
  const letters = document.createRange();
  letters.selectNodeContents(word);
  return word.matches(".button") ? word.getBoundingClientRect() : letters.getBoundingClientRect();
};

/* A few notes wear a colour on the wild half of the dial, never behind words. */
function brighten(banner: HTMLElement, notes: NoteEntry[], seed: string): void {
  const { bright, least } = tune(wildness());
  if (!bright) return;
  const box = banner.getBoundingClientRect();
  const heads = notes.map(({ group }) => group.getBoundingClientRect());
  const found = banner.parentElement?.querySelectorAll?.(".outlined, .phrase, p, .button") ?? [];
  const words = beside([...found].map(around), { left: box.left, top: Math.min(...heads.map(({ top }) => top)), bottom: Math.max(...heads.map(({ bottom }) => bottom)) });
  lit(heads.map(({ left, right }) => (left + right) / 2 - box.left), words, bright, hashSeed(seed), least).forEach((index, turn) => notes[index]?.group.setAttribute("class", `sheet-music-note tone-note-${(turn % 3) + 1}`));
}

function watchBanner(handle: BannerHandle): void {
  liveBanners.add(handle);
  if (removalWatcher) return;
  removalWatcher = new MutationObserver(() => {
    liveBanners.forEach((item) => {
      if (item.element.isConnected) return;
      item.destroy();
      liveBanners.delete(item);
    });
    if (liveBanners.size === 0 && removalWatcher) {
      removalWatcher.disconnect();
      removalWatcher = null;
    }
  });
  removalWatcher.observe(document.body, { childList: true, subtree: true });
}

function buildBanner(banner: HTMLElement): void {
  const svg = banner.querySelector<SVGSVGElement>(".sheet-music-svg");
  if (!svg) return;

  const reduced = document.documentElement.dataset.motion === "still" || window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const seed = banner.dataset.seed ?? "wayward-melody";
  const density = clamp(Number(banner.dataset.density ?? "1") || 1, 0.6, 1.4);

  // Seeded per banner so a page full of staffs does not reveal in lockstep.
  // The same stream picks the direction: some staffs draw right to left.
  const timingRng = mulberry32(hashSeed(`${seed}:timing`));
  const drawDuration = 700 + timingRng() * 450;
  const noteWindow = 480 + timingRng() * 420;
  const noteBaseDelay = 90 + timingRng() * 110;
  const noteDuration = 420 + timingRng() * 160;
  const rightToLeft = timingRng() < 0.5;

  let paths: SVGPathElement[] = [];
  let notes: NoteEntry[] = [];
  let started = false;
  let observer: IntersectionObserver | null = null;
  let resizeObserver: ResizeObserver | null = null;
  let resizeTimer = 0;
  let lastWidth = 0;
  let lastHeight = 0;

  const reveal = (): void => {
    if (started) return;
    started = true;
    if (observer) {
      observer.disconnect();
      observer = null;
    }

    paths.forEach((path, index) => {
      const length = pathLength(path);
      if (!length) return;
      // A negative offset grows the dash from the far end, so the same line
      // can draw from either side without mirroring the artwork.
      const from = rightToLeft ? -length : length;
      try {
        const animation = path.animate(
          [{ strokeDashoffset: `${from}` }, { strokeDashoffset: "0" }],
          {
            duration: drawDuration,
            delay: index * 30 + timingRng() * 50,
            easing: "cubic-bezier(0.4, 0, 0.2, 1)",
            fill: "both",
          }
        );
        animation.finished
          .then(() => {
            path.style.strokeDasharray = "";
            path.style.strokeDashoffset = "0";
            animation.cancel();
          })
          .catch(() => {});
      } catch {
        path.style.strokeDasharray = "";
        path.style.strokeDashoffset = "0";
      }
    });

    notes.forEach((note) => {
      const progress =
        lastWidth > 0
          ? rightToLeft
            ? 1 - note.x / lastWidth
            : note.x / lastWidth
          : 0;
      const nudgeX = rightToLeft ? 6 : -6;
      try {
        const animation = note.shape.animate(
          [
            {
              opacity: 0,
              transform: `translate(${nudgeX}px, -4px) scale(0.65)`,
            },
            { opacity: 1, transform: "translate(0, 0) scale(1)" },
          ],
          {
            duration: noteDuration,
            delay:
              noteBaseDelay + progress * noteWindow + timingRng() * 50,
            easing: SPRING,
            fill: "both",
          }
        );
        animation.finished
          .then(() => {
            note.shape.style.opacity = "1";
            note.shape.style.transform = "";
            animation.cancel();
          })
          .catch(() => {});
      } catch {
        note.shape.style.opacity = "1";
      }
    });
  };

  const render = (prehide: boolean): void => {
    const box = banner.getBoundingClientRect();
    const width = Math.max(280, Math.round(box.width));
    const height = Math.max(56, Math.round(box.height));
    lastWidth = width;
    lastHeight = height;

    const rng = mulberry32(hashSeed(seed));
    const plan = makePlan(width);
    const geometry = makeGeometry(rng, width, height, plan.periods);

    svg.setAttribute("viewBox", `0 0 ${width} ${height}`);
    svg.setAttribute("preserveAspectRatio", "none");

    // Build off-document and swap once: if anything throws, the static staff
    // stays exactly as the server rendered it.
    const fragment = document.createDocumentFragment();

    const artwork = el("g");

    const staff = el("g");
    staff.setAttribute("fill", "none");
    staff.setAttribute("stroke", "var(--staff-line)");
    staff.style.strokeWidth = "var(--staff-stroke)";
    staff.setAttribute("stroke-linecap", "round");
    staff.setAttribute("opacity", "0.62");
    paths = [];
    for (let line = -2; line <= 2; line += 1) {
      const path = el("path");
      path.setAttribute("d", staffPath(geometry, line));
      staff.appendChild(path);
      paths.push(path);
    }
    artwork.appendChild(staff);

    const clefEnd = addClef(artwork, geometry, rng);
    const layout = makeBeatLayout(width, plan);

    const barlines = el("g");
    barlines.setAttribute("stroke", "var(--staff-line)");
    barlines.style.strokeWidth = "var(--staff-stroke)";
    barlines.setAttribute("opacity", "0.26");
    for (let beat = 4; beat <= layout.beats; beat += 4) {
      const x = Math.min(width - 1, beat * layout.beat);
      const top = geometry.base(x) - 2 * geometry.gap * geometry.spread(x);
      const bottom = geometry.base(x) + 2 * geometry.gap * geometry.spread(x);
      const line = el("line");
      line.setAttribute("x1", x.toFixed(1));
      line.setAttribute("x2", x.toFixed(1));
      line.setAttribute("y1", top.toFixed(1));
      line.setAttribute("y2", bottom.toFixed(1));
      barlines.appendChild(line);
    }
    artwork.appendChild(barlines);

    // Beams sit behind the noteheads and stems. One at most per banner: a
    // single bar is a rare punctuation mark, not a second staff.
    const beamsGroup = el("g");
    beamsGroup.setAttribute("stroke", "var(--staff-note)");
    beamsGroup.setAttribute("stroke-width", (STEM_WIDTH + 0.6).toFixed(1));
    beamsGroup.setAttribute("stroke-linecap", "butt");
    artwork.appendChild(beamsGroup);

    // The clef occupies the first measure. Start on the first beat whose
    // notehead clears it, but keep the grid itself anchored to the full stage
    // so the bar lines and wave extremes retain their two-measure cadence.
    const firstBeat = Math.ceil((clefEnd + 2.5) / layout.beat);
    const beats: number[] = [];
    for (let beat = firstBeat; beat < layout.beats; beat += layout.noteStep) {
      beats.push(beat);
    }
    const baseSkip = width >= 1024 ? 0.42 : 0.22;
    const skipRate = clamp(
      baseSkip + (density >= 1.2 ? -0.05 : density < 0.9 ? 0.1 : 0),
      0.08,
      0.7
    );
    const rhythm = makeRhythm(rng, beats.length, skipRate);
    const positions = rhythm.map(
      (index) => beats[index] * layout.beat + NOTE_OFFSET
    );
    const steps = makeMelody(rng, positions.length);
    const allowSharp = layout.noteSpacing >= MIN_SHARP_SPACING;
    notes = positions.map((x, index) =>
      createNote(rng, x, geometry, steps[index] ?? 0, allowSharp)
    );

    const beamRng = mulberry32(hashSeed(`${seed}:beams`));
    for (let index = 0; index < notes.length - 1; index += 1) {
      const left = notes[index];
      const right = notes[index + 1];
      if (left.chord || right.chord) continue;
      if (left.up !== right.up) continue;
      if (right.x - left.x > layout.beat * 1.6) continue;
      if (beamRng() >= 0.18) continue;
      const beam = el("line");
      beam.setAttribute("class", "sheet-music-beam");
      beam.setAttribute("x1", left.tipX.toFixed(1));
      beam.setAttribute("y1", left.tipY.toFixed(1));
      beam.setAttribute("x2", right.tipX.toFixed(1));
      beam.setAttribute("y2", right.tipY.toFixed(1));
      beamsGroup.appendChild(beam);
      left.flag?.remove();
      right.flag?.remove();
      left.flag = null;
      right.flag = null;
      break;
    }

    void Promise.resolve(document.fonts?.ready).then(() => brighten(banner, notes, seed));
    const notesGroup = el("g");
    notes.forEach((note) => notesGroup.appendChild(note.group));
    artwork.appendChild(notesGroup);

    fragment.appendChild(artwork);
    svg.replaceChildren(fragment);
    // Only switch the SVG from its fixed no-JS band to the full stage after a
    // successful build, so a failure leaves the fallback at its true size.
    banner.dataset.enhanced = "true";

    if (prehide) {
      paths.forEach((path) => {
        const length = pathLength(path);
        if (!length) return;
        path.style.strokeDasharray = `${length}`;
        path.style.strokeDashoffset = `${length}`;
      });
      notes.forEach((note) => {
        note.shape.style.opacity = "0";
      });
    } else {
      notes.forEach((note) => {
        note.shape.style.opacity = "1";
      });
    }
  };

  render(!reduced);

  if (!reduced) {
    if ("IntersectionObserver" in window) {
      observer = new IntersectionObserver(
        (entries) => {
          if (!entries.some((entry) => entry.isIntersecting)) return;
          if (document.hidden) {
            document.addEventListener(
              "visibilitychange",
              () => {
                if (!document.hidden) reveal();
              },
              { once: true }
            );
            return;
          }
          reveal();
        },
        { threshold: 0.25 }
      );
      observer.observe(banner);
    } else {
      reveal();
    }
  }

  if ("ResizeObserver" in window) {
    resizeObserver = new ResizeObserver(() => {
      const box = banner.getBoundingClientRect();
      if (
        Math.abs(box.width - lastWidth) < 8 &&
        Math.abs(box.height - lastHeight) < 8
      ) {
        return;
      }
      if (resizeTimer) window.clearTimeout(resizeTimer);
      resizeTimer = window.setTimeout(() => {
        if (!started) {
          started = true;
          if (observer) {
            observer.disconnect();
            observer = null;
          }
        }
        render(false);
      }, 140);
    });
    resizeObserver.observe(banner);
  }

  watchBanner({
    element: banner,
    destroy: () => {
      if (observer) {
        observer.disconnect();
        observer = null;
      }
      if (resizeObserver) {
        resizeObserver.disconnect();
        resizeObserver = null;
      }
      if (resizeTimer) {
        window.clearTimeout(resizeTimer);
        resizeTimer = 0;
      }
    },
  });
}

function activateStaffBanner(banner: HTMLElement): void {
  try {
    buildBanner(banner);
  } catch {
    // Keep the server-rendered static staff.
  }
}

const STATIC_STAFF = `
  <svg class="sheet-music-svg" viewBox="0 0 1600 160" preserveAspectRatio="none" aria-hidden="true" focusable="false">
    <g fill="none" stroke="var(--staff-line)" style="stroke-width: var(--staff-stroke)" stroke-linecap="round" opacity="0.62">
      <path transform="translate(0 -26)" d="M0 80 C 220 58, 420 104, 620 80 S 980 54, 1180 80 S 1440 108, 1600 80"></path>
      <path transform="translate(0 -13)" d="M0 80 C 220 58, 420 104, 620 80 S 980 54, 1180 80 S 1440 108, 1600 80"></path>
      <path d="M0 80 C 220 58, 420 104, 620 80 S 980 54, 1180 80 S 1440 108, 1600 80"></path>
      <path transform="translate(0 13)" d="M0 80 C 220 58, 420 104, 620 80 S 980 54, 1180 80 S 1440 108, 1600 80"></path>
      <path transform="translate(0 26)" d="M0 80 C 220 58, 420 104, 620 80 S 980 54, 1180 80 S 1440 108, 1600 80"></path>
    </g>
    <g stroke="var(--staff-line)" style="stroke-width: var(--staff-stroke)" opacity="0.26">
      <line x1="400" y1="54" x2="400" y2="106"></line>
      <line x1="800" y1="54" x2="800" y2="106"></line>
      <line x1="1200" y1="54" x2="1200" y2="106"></line>
    </g>
  </svg>`;

/* Held for the lifetime of the page: an observer that nothing references can be
   collected, and then the bleed silently stops following the layout. */
let bleedObserver: ResizeObserver | null = null;

const HEADING_SKIP =
  ".prose, .card, .quiz-stage, pq-trivia, dialog, .has-sheet-music, [data-sheet-music], .filter-group, .empty, .visually-hidden, [hidden]";

/* Put a layer's left and width at the viewport edges from wherever its host
   happens to sit in the grid. The host is the positioning context, so its own
   x offset is exactly the distance the layer has to reach back. */
function bleedSheet(layer: HTMLElement): void {
  const host = layer.closest<HTMLElement>(".has-sheet-music, .sheet-heading");
  if (!host) return;
  const rect = host.getBoundingClientRect();
  layer.style.left = `${-rect.left}px`;
  layer.style.right = "auto";
  // Not clientWidth: it rounds to whole pixels, and a layer a fraction wider
  // than the viewport is a horizontal scrollbar on every page, at every width,
  // for as long as the page is open. The rect keeps the fraction.
  layer.style.width = `${document.documentElement.getBoundingClientRect().width}px`;
}

/* The brief is every block-level H1/H2, not only page headers. A site names the
   places where a heading stays plain in data-plain-headings on <body>. */
function decorateHeading(heading: HTMLElement, index: number): HTMLElement | null {
  const plain = [HEADING_SKIP, document.body.dataset.plainHeadings].filter(Boolean).join(", ");
  if (heading.closest(plain)) return null;
  if (heading.querySelector(":scope > .sheet-music")) return null;
  const style = getComputedStyle(heading);
  if (style.display === "inline" || style.display === "inline-block") return null;
  if (heading.tagName === "H2" && parseFloat(style.fontSize) < 24) return null;
  const text = heading.textContent?.trim() ?? "";
  if (!text) return null;

  heading.classList.add("sheet-heading");
  const layer = document.createElement("div");
  layer.className = "sheet-music sheet-heading-music";
  layer.dataset.sheetMusic = "";
  layer.dataset.seed = `${window.location.pathname}#${index}-${text.slice(0, 48)}`;
  layer.dataset.density = "1";
  layer.setAttribute("aria-hidden", "true");
  layer.innerHTML = STATIC_STAFF;
  heading.prepend(layer);
  return layer;
}

function decorateHeadings(): void {
  let index = 0;
  for (const heading of document.querySelectorAll<HTMLElement>("main h1, main h2")) {
    if (decorateHeading(heading, index)) index += 1;
  }
}

/* A heading that arrives after the page, such as a loaded promotion. */
export function staffHeading(heading: HTMLElement): void {
  const layer = decorateHeading(heading, document.querySelectorAll(".sheet-heading").length);
  if (!layer) return;
  bleedSheet(layer);
  activateStaffBanner(layer);
}

export default function initSheetMusic(): void {
  decorateHeadings();

  const layers = document.querySelectorAll<HTMLElement>("[data-sheet-music]");
  if (!layers.length) return;
  const bleedAll = (): void => {
    document.querySelectorAll<HTMLElement>("[data-sheet-music]").forEach(bleedSheet);
  };
  bleedAll();
  layers.forEach(activateStaffBanner);

  let resizeTimer = 0;
  window.addEventListener("resize", () => {
    if (resizeTimer) window.clearTimeout(resizeTimer);
    resizeTimer = window.setTimeout(bleedAll, 120);
  });

  // A scrollbar appearing after the search page or a filter panel opens changes the
  // document width without a window resize, and a host can be re-laid-out by a
  // rail or a sidebar with no window resize either. Watch the document and
  // every host, so the bleed always sits at the real edge and never hangs over
  // it as a stale, wider layer.
  if ("ResizeObserver" in window) {
    bleedObserver = new ResizeObserver(bleedAll);
    bleedObserver.observe(document.documentElement);
    document
      .querySelectorAll<HTMLElement>(".has-sheet-music, .sheet-heading")
      .forEach((host) => bleedObserver?.observe(host));
  }
}
