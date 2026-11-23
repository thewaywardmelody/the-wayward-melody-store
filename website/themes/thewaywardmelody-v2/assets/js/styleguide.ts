const DIRECTIONS = ["a", "b", "c"];

export const loadStyleguide = (): void => {
  const root = document.querySelector<HTMLElement>("[data-styleguide]");
  if (!root) return;

  const params = new URLSearchParams(window.location.search);
  const requested = (params.get("direction") ?? "b").toLowerCase();
  const direction = DIRECTIONS.includes(requested) ? requested : "b";

  document.documentElement.dataset.direction = direction;

  for (const link of root.querySelectorAll<HTMLAnchorElement>("[data-direction-link]")) {
    if (link.dataset.directionLink === direction) {
      link.setAttribute("aria-current", "page");
    } else {
      link.removeAttribute("aria-current");
    }
  }
};
