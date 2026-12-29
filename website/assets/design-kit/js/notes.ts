import { hasPointer, isStill, tones } from "./stars";

let voice: AudioContext | undefined;

const waiting = new Set<number>();

const float = (x: number, y: number): void => {
  [0, 1, 2].forEach((index) => waiting.add(window.setTimeout(() => {
    document.body.insertAdjacentHTML("beforeend", `<svg class="floating-note ${tones[index]}" viewBox="0 0 24 32" style="left:${x + index * 14 - 14}px;top:${y}px;--drift:${(index - 1) * 26}px" aria-hidden="true"><ellipse cx="8" cy="25" rx="7" ry="5" transform="rotate(-18 8 25)"/><path d="M13 24V4h2.4c1 5 8 5 6 13-1-4-4-5-6-5.500V24Z"/></svg>`);
    const note = document.body.lastElementChild;
    note?.addEventListener("animationend", () => note.remove());
  }, index * 140)));
};

const sing = (step: number): void => {
  voice ??= new AudioContext();
  void voice.resume();
  const degree = Math.min(14, Math.max(0, step + 7));
  const pitch = 48 + 12 * Math.floor(degree / 5) + [0, 2, 4, 7, 9][degree % 5];
  const now = voice.currentTime;
  const gain = voice.createGain();
  gain.gain.setValueAtTime(0.0001, now);
  gain.gain.exponentialRampToValueAtTime(0.08, now + 0.012);
  gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.55);
  gain.connect(voice.destination);
  const layers: [OscillatorType, number][] = [["sine", 1], ["triangle", 0.35]];
  for (const [type, level] of layers) {
    const tone = voice.createOscillator();
    const volume = voice.createGain();
    tone.type = type;
    tone.frequency.value = 440 * 2 ** ((pitch - 69) / 12);
    volume.gain.value = level;
    tone.connect(volume).connect(gain);
    tone.start(now);
    tone.stop(now + 0.6);
  }
};

export default function initNotes(): () => void {
  const leaving = new AbortController();
  const { signal } = leaving;
  if (!isStill() && hasPointer()) {
    document.querySelectorAll(".button-primary, .card").forEach((thing) => thing.addEventListener("pointerenter", (event) => {
      const { clientX, clientY } = event as PointerEvent;
      float(clientX, clientY);
    }, { signal }));
  }
  document.addEventListener("click", ({ target, clientX, clientY }) => {
    if ((target as Element).closest("a, button, summary, input, pq-trivia")) return;
    const note = document.elementsFromPoint(clientX, clientY).map((part) => part.closest<SVGElement>(".sheet-music-note")).find(Boolean);
    if (note) sing(Number(note.dataset.step));
  }, { signal });
  return () => {
    leaving.abort();
    waiting.forEach((id) => window.clearTimeout(id));
    waiting.clear();
    document.querySelectorAll(".floating-note").forEach((note) => note.remove());
  };
}
