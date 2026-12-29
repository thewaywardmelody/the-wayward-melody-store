// shared-kit — host
//
// Site and tool are one. Every element or frame with `data-tool` gets the
// visitor's language, display mode, motion and sound, now and on every change.
// The state lives in one place, on <html>: lang, data-theme, data-sound and data-motion. A
// switch writes there and this file passes it on. No site writes code for it.

export interface Settings {
  lang?: string;
  display?: "dark" | "light" | "high-contrast";
  motion?: "full" | "still";
  sound?: "on" | "off";
}

export const SETTINGS = ["lang", "display", "motion", "sound"] as const;
export const MESSAGE = "wayward:settings";
export const HELLO = "wayward:hello";
export const THEME_KEY = "pq-theme";
export const SOUND_KEY = "tww-sound";
const PLACE_KEY = "wayward:place";
const DISPLAYS = ["dark", "light", "high-contrast"];

type Tool = HTMLElement & { place?: () => string | null };

const recall = (win: Window, key: string): string | null => {
  try {
    return win.localStorage.getItem(key);
  } catch {
    return null;
  }
};

export const connect = (win: Window & typeof globalThis = window): (() => void) => {
  const page = win.document;
  const root = page.documentElement;
  const leaving = new win.AbortController();
  const { signal } = leaving;
  const still = win.matchMedia("(prefers-reduced-motion: reduce)");
  const tools = (): Tool[] => [...page.querySelectorAll<Tool>("[data-tool]")];
  const name = (tool: Tool, index: number): string => `${tool.getAttribute("data-tool")}:${index}`;

  // A page without a sound switch says nothing about sound: the tool keeps its own.
  const hasSound = (): boolean => page.querySelector(".sound-switch") !== null;
  const rememberSound = (): void => {
    if (hasSound()) root.setAttribute("data-sound", recall(win, SOUND_KEY) === "on" ? "on" : "off");
  };

  const read = (): Settings => {
    const display = root.getAttribute("data-theme") ?? "";
    const sound = root.getAttribute("data-sound");
    return {
      lang: root.getAttribute("lang") || undefined,
      display: DISPLAYS.includes(display) ? (display as Settings["display"]) : undefined,
      motion: still.matches || root.getAttribute("data-motion") === "still" ? "still" : "full",
      sound: sound === "on" || sound === "off" ? sound : undefined,
    };
  };

  const post = (frame: HTMLIFrameElement): void => {
    let origin = "*";
    try {
      const found = new win.URL(frame.getAttribute("src") ?? "", page.baseURI).origin;
      if (found !== "null") origin = found;
    } catch {
      /* No address to aim at. Four preferences are no secret. */
    }
    frame.contentWindow?.postMessage({ type: MESSAGE, ...read() }, origin);
  };

  const hand = (tool: Tool): void => {
    if (tool.tagName === "IFRAME") return post(tool as unknown as HTMLIFrameElement);
    const settings = read();
    for (const setting of SETTINGS) {
      const value = settings[setting];
      if (value === undefined) tool.removeAttribute(setting);
      else if (tool.getAttribute(setting) !== value) tool.setAttribute(setting, value);
    }
  };
  const handAll = (): void => tools().forEach(hand);

  // A visitor who switches the site language keeps their place: the tool says
  // where it is, and hears it again on the other language's page, once.
  const arrive = (): void => {
    try {
      const found = JSON.parse(win.sessionStorage.getItem(PLACE_KEY) ?? "null") as { path: string; places: Record<string, string> } | null;
      if (!found) return;
      win.sessionStorage.removeItem(PLACE_KEY);
      if (found.path !== win.location.pathname) return;
      tools().forEach((tool, index) => {
        const place = found.places[name(tool, index)];
        if (place) tool.setAttribute("place", place);
      });
    } catch {
      /* Storage refused or unreadable: the tool starts at the start. */
    }
  };
  const leave = (event: Event): void => {
    const link = (event.target as Element).closest?.<HTMLAnchorElement>("a[hreflang]:not([aria-current])");
    if (!link) return;
    const places: Record<string, string> = {};
    tools().forEach((tool, index) => {
      const place = tool.place?.();
      if (place) places[name(tool, index)] = place;
    });
    if (Object.keys(places).length === 0) return;
    try {
      win.sessionStorage.setItem(PLACE_KEY, JSON.stringify({ path: new win.URL(link.getAttribute("href") ?? "", page.baseURI).pathname, places }));
    } catch {
      /* The link still works. */
    }
  };

  /** Another tab, or a page restored by the back button, may be behind. */
  const catchUp = (): void => {
    const theme = recall(win, THEME_KEY) ?? "";
    if (DISPLAYS.includes(theme) && root.getAttribute("data-theme") !== theme) root.setAttribute("data-theme", theme);
    rememberSound();
    handAll();
  };

  rememberSound();
  arrive();
  handAll();

  const state = new win.MutationObserver(handAll);
  state.observe(root, { attributes: true, attributeFilter: ["lang", "data-theme", "data-sound", "data-motion"] });
  const arrivals = new win.MutationObserver((changes) => {
    for (const change of changes) {
      for (const node of change.addedNodes) {
        const element = node as Element;
        if (!element.matches) continue;
        if (element.matches("[data-tool]")) hand(element as Tool);
        element.querySelectorAll<Tool>("[data-tool]").forEach(hand);
      }
    }
  });
  arrivals.observe(root, { childList: true, subtree: true });

  still.addEventListener("change", handAll);
  win.addEventListener("pageshow", catchUp, { signal });
  win.addEventListener("storage", catchUp, { signal });
  page.addEventListener("click", leave, { signal, capture: true });
  page.addEventListener("load", (event) => {
    const frame = event.target as Tool;
    if (frame.matches?.("iframe[data-tool]")) hand(frame);
  }, { signal, capture: true });
  win.addEventListener("message", (event) => {
    if ((event.data as { type?: unknown } | null)?.type !== HELLO) return;
    const asked = tools().find((tool) => tool.tagName === "IFRAME" && (tool as unknown as HTMLIFrameElement).contentWindow === event.source);
    if (asked) hand(asked);
  }, { signal });

  return () => {
    leaving.abort();
    state.disconnect();
    arrivals.disconnect();
    still.removeEventListener("change", handAll);
  };
};
