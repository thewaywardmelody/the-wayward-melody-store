const setExpanded = (section: HTMLElement, expanded: boolean): void => {
  const toggle = section.querySelector<HTMLButtonElement>("[data-foldable-toggle]");
  const content = section.querySelector<HTMLElement>("[data-foldable-content]");
  if (!toggle || !content) return;

  toggle.setAttribute("aria-expanded", String(expanded));
  content.hidden = !expanded;
  section.dataset.folded = String(!expanded);
};

export default (): void => {
  for (const section of Array.from(
    document.querySelectorAll<HTMLElement>("[data-foldable]"),
  )) {
    const toggle = section.querySelector<HTMLButtonElement>("[data-foldable-toggle]");
    if (!toggle) continue;

    toggle.addEventListener("click", () => {
      const expanded = toggle.getAttribute("aria-expanded") === "true";
      setExpanded(section, !expanded);
    });

    // Collapsed by default, as in V1. Without JavaScript everything stays open.
    if (section.dataset.folded !== "false") setExpanded(section, false);
  }
};
