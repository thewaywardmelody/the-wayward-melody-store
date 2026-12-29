// shared-kit — the other end, for a tool inside a frame (a Godot game).
//
// It hears the four settings from its own parent and from nobody else, takes
// only known values, and asks once, because a game may boot long after the
// frame has loaded. Copy it into the tool; it needs nothing else.

import type { Settings } from "./host";

const KNOWN: Record<keyof Settings, (value: string) => boolean> = {
  lang: (value) => /^[a-z]{2,3}(-[a-z0-9]{2,8})*$/i.test(value),
  display: (value) => ["dark", "light", "high-contrast"].includes(value),
  motion: (value) => value === "full" || value === "still",
  sound: (value) => value === "on" || value === "off",
};

export const follow = (apply: (settings: Settings) => void, win: Window = window): (() => void) => {
  if (win.parent === win) return () => {};
  const hear = (event: MessageEvent): void => {
    const data = event.data as Record<string, unknown> | null;
    if (event.source !== win.parent || data?.type !== "wayward:settings") return;
    const settings = Object.fromEntries(Object.entries(KNOWN)
      .filter(([name, fits]) => typeof data[name] === "string" && fits(data[name] as string))
      .map(([name]) => [name, data[name]]));
    apply(settings as Settings);
  };
  win.addEventListener("message", hear);
  win.parent.postMessage({ type: "wayward:hello" }, "*");
  return () => win.removeEventListener("message", hear);
};
