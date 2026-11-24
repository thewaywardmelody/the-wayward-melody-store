// Generated sheet-music banner.
//
// The server renders a static staff so the page reads without JavaScript. This
// module rebuilds it in the banner's own pixel space: 1 SVG unit = 1 CSS pixel.
// The staff has one fixed line gap, clef and note size at every viewport; only
// the horizontal rhythm changes with width. The artwork stays vertically
// centred in the banner, so a taller heading gives it more air without making
// it bigger. Everything is seeded: the same page always looks the same, but
// each banner gets its own reveal timing.
//
// Clefs: Treble Clef and Bass Clef from SVG Repo (open source, no attribution
// required), inlined so the banner makes no network request.

const SVG_NS = "http://www.w3.org/2000/svg";
const SPRING = "cubic-bezier(0.34, 1.56, 0.64, 1)";
const PENTATONIC = [0, 2, 4, 7, 9];

// Fixed staff geometry. These deliberately do not read the banner height: a
// bigger heading must not resize the sheet music.
const STAFF_GAP = 10;
const STAFF_STEPS = 3;
const NOTE_RX = STAFF_GAP * 1.25;
const NOTE_RY = STAFF_GAP * 0.8;
const STEM_WIDTH = 4;
const STEM_LENGTH = STAFF_GAP * 2;
const CLEF_HEIGHT = 64;
const CLEF_LEFT = 18;
const CLEF_GAP = 18;
const NOTE_OFFSET = 18;
const NOTE_RIGHT_MARGIN = 20;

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
}

interface BeatLayout {
  start: number;
  beat: number;
  beats: number;
  noteStep: number;
}

interface NoteEntry {
  group: SVGGElement;
  shape: SVGGElement;
  x: number;
  step: number;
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
  return `staff-banner-${uidCounter}`;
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

function makeGeometry(rng: Rng, width: number, height: number): Geometry {
  const centre = height / 2;
  const waveA = STAFF_GAP * (2.6 + rng() * 0.8);
  const waveB = STAFF_GAP * (0.5 + rng() * 0.4);
  const f1 = (Math.PI * 2) / (width * (0.45 + rng() * 0.3));
  const f2 = (Math.PI * 2) / (width * (0.18 + rng() * 0.14));
  const p1 = rng() * Math.PI * 2;
  const p2 = rng() * Math.PI * 2;
  const wave = (x: number): number =>
    waveA * Math.sin(f1 * x + p1) + waveB * Math.sin(f2 * x + p2);
  const base = (x: number): number => centre + wave(x);
  // The line spacing follows the same wave as the vertical movement, so every
  // crest opens the staff and every trough pinches it.
  const spread = (x: number): number =>
    clamp(1 + (wave(x) / (waveA + waveB)) * 0.55, 0.45, 1.55);
  return {
    width,
    gap: STAFF_GAP,
    base,
    spread,
    stepY: (step, x) => base(x) + (step / 2) * STAFF_GAP * spread(x),
  };
}

function staffPath(geometry: Geometry, line: number): string {
  const sample = 16;
  let path = "";
  for (let x = 0; x <= geometry.width; x += sample) {
    const y =
      geometry.base(x) + line * geometry.gap * geometry.spread(x);
    if (x === 0) {
      path = `M0 ${y.toFixed(1)}`;
      continue;
    }
    const controlX = x - sample / 2;
    const controlY =
      geometry.base(controlX) + line * geometry.gap * geometry.spread(controlX);
    path += ` Q ${controlX.toFixed(1)} ${controlY.toFixed(1)} ${x} ${y.toFixed(1)}`;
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

function addNotehead(parent: SVGElement, x: number, cy: number): void {
  const head = el("ellipse");
  head.setAttribute("cx", x.toFixed(1));
  head.setAttribute("cy", cy.toFixed(1));
  head.setAttribute("rx", NOTE_RX.toFixed(1));
  head.setAttribute("ry", NOTE_RY.toFixed(1));
  head.setAttribute("transform", `rotate(-16 ${x.toFixed(1)} ${cy.toFixed(1)})`);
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

// A proper sharp sits to the left of the notehead with clear air between them,
// and the beat grid leaves room for it even on a phone.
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

function addClef(parent: SVGElement, geometry: Geometry, rng: Rng): number {
  const bass = rng() < 0.3;
  const clef = bass ? BASS : TREBLE;
  const scale = CLEF_HEIGHT / clef.size;
  const x = CLEF_LEFT + CLEF_HEIGHT / 2;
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
  return CLEF_LEFT + CLEF_HEIGHT + CLEF_GAP;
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
    const distance = rng() < 0.6 ? 1 : rng() < 0.8 ? 2 : 3;
    step = clamp(step + direction * distance, -STAFF_STEPS, STAFF_STEPS);
  }
  return steps;
}

function makeBeatLayout(width: number, density: number, start: number): BeatLayout {
  const end = width - NOTE_RIGHT_MARGIN;
  const beats = width >= 1200 ? 12 : 8;
  const noteStep = width < 640 || density < 0.9 ? 2 : 1;
  return {
    start,
    beat: (end - start) / beats,
    beats,
    noteStep,
  };
}

function createNote(rng: Rng, x: number, geometry: Geometry, step: number): NoteEntry {
  const { gap } = geometry;
  const spread = geometry.spread(x);
  // A stack is rare and only appears where the staff is open, so the two
  // noteheads have clear air between them instead of merging into one blob.
  let chordStep: number | null = null;
  if (rng() < 0.06 && spread > 1.2) {
    const candidate = step + 3;
    if (Math.abs(candidate) <= STAFF_STEPS) chordStep = candidate;
  }
  const sharp = chordStep === null && rng() < 0.1;
  const averageStep = chordStep === null ? step : (step + chordStep) / 2;
  const up = averageStep < 0;
  const chordCy = chordStep === null ? 0 : ((chordStep - step) / 2) * gap * spread;
  const top = Math.min(0, chordCy) - NOTE_RY;
  const bottom = Math.max(0, chordCy) + NOTE_RY;
  const stemX = up ? NOTE_RX * 0.92 : -NOTE_RX * 0.92;
  const stemStart = up ? top + 3 : bottom - 3;
  const tip = up ? top - STEM_LENGTH : bottom + STEM_LENGTH;

  const group = el("g");
  group.setAttribute("class", "staff-banner-note");
  group.setAttribute(
    "transform",
    `translate(${x.toFixed(1)} ${geometry.stepY(step, x).toFixed(1)})`
  );
  group.dataset.step = String(step);

  const shape = el("g");
  shape.setAttribute("class", "staff-banner-note-shape");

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
  addNotehead(shape, 0, 0);
  if (chordStep !== null) addNotehead(shape, 0, chordCy);

  group.appendChild(shape);
  return { group, shape, x, step };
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
  const svg = banner.querySelector<SVGSVGElement>(".staff-banner-svg");
  if (!svg) return;

  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const seed = banner.dataset.seed ?? "wayward-melody";
  const density = clamp(Number(banner.dataset.density ?? "1") || 1, 0.6, 1.4);
  const interactive = banner.dataset.interactive === "true";

  // Seeded per banner so a page full of staffs does not reveal in lockstep.
  const timingRng = mulberry32(hashSeed(`${seed}:timing`));
  const drawDuration = 700 + timingRng() * 450;
  const noteWindow = 480 + timingRng() * 420;
  const noteBaseDelay = 90 + timingRng() * 110;
  const noteDuration = 420 + timingRng() * 160;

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
      try {
        const animation = path.animate(
          [{ strokeDashoffset: `${length}` }, { strokeDashoffset: "0" }],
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
      try {
        const animation = note.shape.animate(
          [
            { opacity: 0, transform: "translateY(-6px) scale(0.65)" },
            { opacity: 1, transform: "translateY(0) scale(1)" },
          ],
          {
            duration: noteDuration,
            delay:
              noteBaseDelay +
              (note.x / Math.max(1, lastWidth)) * noteWindow +
              timingRng() * 50,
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
    const geometry = makeGeometry(rng, width, height);
    const uid = nextUid();

    svg.setAttribute("viewBox", `0 0 ${width} ${height}`);
    svg.setAttribute("preserveAspectRatio", "none");

    // Build off-document and swap once: if anything throws, the static staff
    // stays exactly as the server rendered it.
    const fragment = document.createDocumentFragment();
    const defs = el("defs");

    const fade = el("linearGradient");
    fade.setAttribute("id", `${uid}-fade`);
    fade.setAttribute("x1", "0");
    fade.setAttribute("y1", "0");
    fade.setAttribute("x2", "1");
    fade.setAttribute("y2", "0");
    const stops: Array<[number, number]> = [
      [0, 1],
      [0.22, 1],
      [0.38, 0.14],
      [0.62, 0.14],
      [0.78, 1],
      [1, 1],
    ];
    stops.forEach(([offset, opacity]) => {
      const stop = el("stop");
      stop.setAttribute("offset", String(offset));
      stop.setAttribute("stop-color", "white");
      stop.setAttribute("stop-opacity", String(opacity));
      fade.appendChild(stop);
    });
    defs.appendChild(fade);

    const mask = el("mask");
    mask.setAttribute("id", `${uid}-mask`);
    mask.setAttribute("maskUnits", "userSpaceOnUse");
    mask.setAttribute("x", "0");
    mask.setAttribute("y", "0");
    mask.setAttribute("width", String(width));
    mask.setAttribute("height", String(height));
    const maskRect = el("rect");
    maskRect.setAttribute("x", "0");
    maskRect.setAttribute("y", "0");
    maskRect.setAttribute("width", String(width));
    maskRect.setAttribute("height", String(height));
    maskRect.setAttribute("fill", `url(#${uid}-fade)`);
    mask.appendChild(maskRect);
    defs.appendChild(mask);
    fragment.appendChild(defs);

    const artwork = el("g");
    artwork.setAttribute("mask", `url(#${uid}-mask)`);

    const staff = el("g");
    staff.setAttribute("fill", "none");
    staff.setAttribute("stroke", "var(--staff-line)");
    staff.setAttribute("stroke-width", "2.4");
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
    const layout = makeBeatLayout(width, density, clefEnd);

    const barlines = el("g");
    barlines.setAttribute("stroke", "var(--staff-line)");
    barlines.setAttribute("stroke-width", "2");
    barlines.setAttribute("opacity", "0.26");
    for (let beat = 4; beat <= layout.beats; beat += 4) {
      const x = layout.start + beat * layout.beat;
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

    const positions: number[] = [];
    for (let beat = 0; beat < layout.beats; beat += layout.noteStep) {
      positions.push(layout.start + beat * layout.beat + NOTE_OFFSET);
    }
    const steps = makeMelody(rng, positions.length);
    notes = positions.map((x, index) =>
      createNote(rng, x, geometry, steps[index] ?? 0)
    );
    const notesGroup = el("g");
    notes.forEach((note) => notesGroup.appendChild(note.group));
    artwork.appendChild(notesGroup);

    fragment.appendChild(artwork);
    svg.replaceChildren(fragment);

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

  let audioContext: AudioContext | null = null;

  const audio = (): AudioContext | null => {
    if (audioContext) {
      if (audioContext.state === "suspended") void audioContext.resume();
      return audioContext;
    }
    const AudioCtor =
      window.AudioContext ??
      (window as Window & { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtor) return null;
    try {
      audioContext = new AudioCtor();
    } catch {
      return null;
    }
    return audioContext;
  };

  const play = (step: number): void => {
    const context = audio();
    if (!context) return;
    const degree = clamp(step + 7, 0, 14);
    const midi = 48 + 12 * Math.floor(degree / 5) + PENTATONIC[degree % 5];
    const frequency = 440 * Math.pow(2, (midi - 69) / 12);
    const now = context.currentTime;
    const gain = context.createGain();
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(0.08, now + 0.012);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.55);
    gain.connect(context.destination);
    [0, 1].forEach((voiceIndex) => {
      const oscillator = context.createOscillator();
      oscillator.type = voiceIndex === 0 ? "sine" : "triangle";
      oscillator.frequency.setValueAtTime(frequency, now);
      const voice = context.createGain();
      voice.gain.setValueAtTime(voiceIndex === 0 ? 1 : 0.35, now);
      oscillator.connect(voice);
      voice.connect(gain);
      oscillator.start(now);
      oscillator.stop(now + 0.6);
    });
  };

  if (interactive) {
    svg.addEventListener("click", (event) => {
      if (!(event.target instanceof Element)) return;
      const note = event.target.closest<SVGGElement>(".staff-banner-note");
      if (!note) return;
      play(Number(note.dataset.step ?? "0"));
    });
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
      const context = audioContext;
      audioContext = null;
      if (context) {
        try {
          void context.close();
        } catch {
          // Already closed.
        }
      }
    },
  });
}

export default function activateStaffBanners(): void {
  const banners = document.querySelectorAll<HTMLElement>("[data-staff-banner]");
  if (!banners.length) return;
  banners.forEach((banner) => {
    try {
      buildBanner(banner);
    } catch {
      // Keep the server-rendered static staff.
    }
  });
}
