// Seasonal themes (ADR 0021). The page carries the calendar as <template>
// data, and this module decides which window is open in the visitor's own
// timezone. Everything it adds is decoration: without JavaScript the page is
// unchanged. Particles are created only while a season is active, so a normal
// day costs the date check and nothing else.
interface Season {
  id: string;
  start: number;
  end: number;
  effect: string;
  emoji: string;
  message: string;
  url: string;
  dismiss: string;
}

const DISMISS_KEY = "seasonal-theme-dismissed";
const REDUCED_MOTION = "(prefers-reduced-motion: reduce)";
const NARROW = "(max-width: 640px)";
// `?season=<id>` previews one window without waiting for its date, so all of
// them can be reviewed; `?season=off` shows the page with no seasonal layer.
const PREVIEW_PARAM = "season";

// Month-day as the integer 204 for 4 February, so windows compare as numbers
// and never depend on the year.
const monthDay = (value: string): number => {
  const [month, day] = value.split("-");
  return Number(month ?? "0") * 100 + Number(day ?? "0");
};

const readSeasons = (): Season[] => {
  const root = document.querySelector<HTMLElement>("[data-seasonal-theme]");
  if (!root) return [];

  const seasons: Season[] = [];
  const nodes = root.querySelectorAll<HTMLTemplateElement>("[data-seasonal-id]");
  for (const node of Array.from(nodes)) {
    const data = node.dataset;
    if (
      !data.seasonalId ||
      !data.seasonalStart ||
      !data.seasonalEnd ||
      !data.seasonalMessage
    ) {
      continue;
    }
    seasons.push({
      id: data.seasonalId,
      start: monthDay(data.seasonalStart),
      end: monthDay(data.seasonalEnd),
      effect: data.seasonalEffect ?? "none",
      emoji: data.seasonalEmoji ?? "",
      message: data.seasonalMessage,
      url: data.seasonalUrl ?? "",
      dismiss: data.seasonalDismiss ?? "Dismiss",
    });
  }
  return seasons;
};

// A window that crosses New Year (26 December to 1 January) has start > end.
const isOpen = (season: Season, today: number): boolean =>
  season.start <= season.end
    ? today >= season.start && today <= season.end
    : today >= season.start || today <= season.end;

const readDismissal = (): string => {
  try {
    return sessionStorage.getItem(DISMISS_KEY) ?? "";
  } catch (error) {
    // Private mode has no storage; the chip simply shows again next page.
    return "";
  }
};

const rememberDismissal = (id: string): void => {
  try {
    sessionStorage.setItem(DISMISS_KEY, id);
  } catch (error) {
    // The chip is already removed for this page; a reload may show it again.
  }
};

const buildEffects = (effect: string): HTMLElement | null => {
  // Reduced motion means no ambient layer at all, not a paused one.
  if (effect === "none" || window.matchMedia(REDUCED_MOTION).matches) {
    return null;
  }

  const layer = document.createElement("div");
  layer.className = `seasonal-effects seasonal-effects--${effect}`;
  layer.setAttribute("aria-hidden", "true");

  // A handful of slow flakes reads as weather; a hundred reads as a screensaver.
  const count = window.matchMedia(NARROW).matches ? 10 : 18;
  for (let index = 0; index < count; index += 1) {
    const particle = document.createElement("span");
    particle.className = "seasonal-particle";
    // Dynamic custom properties are the one inline style the contract allows.
    particle.style.setProperty("--x", `${(Math.random() * 100).toFixed(1)}%`);
    particle.style.setProperty("--size", `${(3 + Math.random() * 5).toFixed(1)}px`);
    particle.style.setProperty("--duration", `${(10 + Math.random() * 10).toFixed(1)}s`);
    // A negative delay starts the sky mid-fall instead of empty.
    particle.style.setProperty("--delay", `${(-Math.random() * 20).toFixed(1)}s`);
    particle.style.setProperty("--drift", `${(Math.random() * 8 - 4).toFixed(1)}rem`);
    particle.style.setProperty("--spin", `${Math.round(Math.random() * 360)}deg`);
    layer.append(particle);
  }
  return layer;
};

const buildBadge = (season: Season): HTMLElement => {
  const badge = document.createElement("div");
  badge.className = "seasonal-badge";

  // The greeting is the only clickable part: it leads to the season's spell
  // shelf, the same tag promos use. The close button stays outside the link.
  const greeting = document.createElement(season.url ? "a" : "span");
  greeting.className = "seasonal-badge-greeting";
  if (greeting instanceof HTMLAnchorElement) {
    greeting.href = season.url;
  }

  if (season.emoji) {
    const emoji = document.createElement("span");
    emoji.className = "seasonal-badge-emoji";
    emoji.setAttribute("aria-hidden", "true");
    emoji.textContent = season.emoji;
    greeting.append(emoji);
  }

  greeting.append(document.createTextNode(season.message));
  badge.append(greeting);

  const close = document.createElement("button");
  close.type = "button";
  close.className = "seasonal-badge-close";
  close.setAttribute("aria-label", season.dismiss);
  close.textContent = "\u00d7";
  close.addEventListener("click", () => {
    rememberDismissal(season.id);
    badge.remove();
  });
  badge.append(close);

  return badge;
};

export const loadSeasonalTheme = (): void => {
  const seasons = readSeasons();
  if (seasons.length === 0) return;

  const preview = new URLSearchParams(window.location.search).get(PREVIEW_PARAM);
  if (preview === "off") return;

  const now = new Date();
  const today = (now.getMonth() + 1) * 100 + now.getDate();
  const requested = preview
    ? seasons.find((candidate) => candidate.id === preview)
    : undefined;
  const season = requested ?? seasons.find((candidate) => isOpen(candidate, today));
  if (!season) return;

  document.documentElement.dataset.season = season.id;

  const effects = buildEffects(season.effect);
  if (effects) document.body.append(effects);

  if (readDismissal() !== season.id) {
    document.body.append(buildBadge(season));
  }
};
