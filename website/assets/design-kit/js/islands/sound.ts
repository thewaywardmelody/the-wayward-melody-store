type Voice = { wave: OscillatorType; over: OscillatorType; ring: number; level: number; decay: number };
type Melody = { notes: number[]; voices: Record<string, Voice> };

import { SOUND_KEY as key } from "../page/host";

const wood: Voice = { wave: "triangle", over: "sine", ring: 2.7, level: 0.3, decay: 0.07 };

const recall = (): boolean => {
  try {
    return localStorage.getItem(key) === "on";
  } catch {
    return false;
  }
};

export default function sound(host: HTMLElement): () => void {
  const melody = JSON.parse(host.dataset.melody || "{}") as Melody;
  const place = /theme-(\w+)/.exec(document.documentElement.className)?.[1] ?? "portal";
  const voice = melody.voices[place] ?? melody.voices.portal;
  const leaving = new AbortController();
  const { signal } = leaving;
  let context: AudioContext | undefined;
  const state = document.documentElement;
  // The page's state is the one place; storage only remembers it for next time.
  const enabled = (): boolean => (state.dataset.sound ? state.dataset.sound === "on" : recall());
  let on = enabled();
  let touched = false;
  let busy = 0;

  const tone = (audio: AudioContext, pitch: number, when: number, shape: Voice): void => {
    const gain = audio.createGain();
    gain.gain.setValueAtTime(0.0001, when);
    gain.gain.exponentialRampToValueAtTime(0.07, when + 0.012);
    gain.gain.exponentialRampToValueAtTime(0.0001, when + shape.decay);
    gain.connect(audio.destination);
    const layers: [OscillatorType, number, number][] = [[shape.wave, 1, 1], [shape.over, shape.ring, shape.level]];
    for (const [type, times, level] of layers) {
      const source = audio.createOscillator();
      const volume = audio.createGain();
      source.type = type;
      source.frequency.value = 440 * 2 ** ((pitch - 69) / 12) * times;
      volume.gain.value = level;
      source.connect(volume).connect(gain);
      source.start(when);
      source.stop(when + shape.decay + 0.05);
    }
  };
  const open = (): AudioContext => {
    context ??= new AudioContext();
    void context.resume();
    return context;
  };
  const bar = (): void => {
    const audio = open();
    if (audio.currentTime < busy) return;
    melody.notes.forEach((pitch, step) => tone(audio, pitch, audio.currentTime + step * 0.24, voice));
    busy = audio.currentTime + melody.notes.length * 0.24;
  };
  const show = (): void => host.setAttribute("aria-pressed", String(on));
  const hush = (): void => {
    void context?.close();
    context = undefined;
    busy = 0;
  };

  const follow = new MutationObserver(() => {
    if (on === enabled()) return;
    on = enabled();
    show();
    if (!on) hush();
  });
  follow.observe(state, { attributes: true, attributeFilter: ["data-sound"] });

  host.addEventListener("click", () => {
    on = !enabled();
    state.dataset.sound = on ? "on" : "off";
    show();
    try {
      localStorage.setItem(key, on ? "on" : "off");
    } catch {
      host.dataset.forgetful = "";
    }
    if (on) bar();
    else hush();
  }, { signal });
  document.addEventListener("click", (event) => {
    touched = true;
    const target = (event.target as Element).closest?.("button, .button");
    if (!on || !target || target === host || (target as Element).matches?.(".wayward-note")) return;
    const audio = open();
    tone(audio, 55, audio.currentTime, wood);
  }, { signal, capture: true });
  document.addEventListener("wayward:play", (event) => {
    const { index, bar: whole } = (event as CustomEvent<{ index?: number; bar?: boolean }>).detail;
    if (index !== undefined) {
      const audio = open();
      tone(audio, melody.notes[index % melody.notes.length], audio.currentTime, voice);
    } else if (whole && on && (navigator.userActivation?.hasBeenActive ?? touched)) bar();
  }, { signal });
  host.hidden = false;
  show();

  return () => {
    leaving.abort();
    follow.disconnect();
    hush();
  };
}
