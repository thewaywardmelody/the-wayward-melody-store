export default function filters(root: HTMLElement): void {
  const body = document.body;
  const grid = root.querySelector<HTMLElement>("[data-quiz-grid]");
  if (grid) {
    const cards = Array.from(
      grid.querySelectorAll<HTMLElement>("[data-quiz-card]"),
    );
    const status = root.querySelector<HTMLElement>("[data-filter-status]");
    const empty = root.querySelector<HTMLElement>("[data-filter-empty]");
    const search = root.querySelector<HTMLInputElement>("[data-quiz-search]");
    const filters = new Map<string, Set<string>>();
    const buttons = Array.from(
      root.querySelectorAll<HTMLElement>("[data-filter]"),
    );

    const countLabel = (visible: number): string => {
      const template =
        visible === 1
          ? (body.dataset.filterCountOne ?? "{n} quiz")
          : (body.dataset.filterCountOther ?? "{n} quizzes");
      return template.replace("{n}", String(visible));
    };

    const apply = (): void => {
      const query = (search?.value ?? "").trim().toLowerCase();
      let visible = 0;
      for (const card of cards) {
        const text = card.dataset.search ?? "";
        const matchesText = query.length === 0 || text.includes(query);
        let matchesGroups = true;
        for (const [group, values] of filters) {
          if (values.size === 0) continue;
          const own = (card.dataset[group] ?? "")
            .split(" ")
            .filter(Boolean)
            .map((value) => value.toLowerCase());
          if (!own.some((value) => values.has(value))) {
            matchesGroups = false;
            break;
          }
        }
        const show = matchesText && matchesGroups;
        card.hidden = !show;
        if (show) visible += 1;
      }
      if (status) status.textContent = countLabel(visible);
      if (empty) empty.hidden = visible !== 0;
    };

    for (const button of buttons) {
      button.addEventListener("click", (event) => {
        event.preventDefault();
        const group = button.dataset.filter ?? "";
        const value = (button.dataset.value ?? "").toLowerCase();
        if (group.length === 0 || value.length === 0) return;
        const values = filters.get(group) ?? new Set<string>();
        if (values.has(value)) {
          values.delete(value);
        } else {
          values.add(value);
        }
        filters.set(group, values);
        button.dataset.active = values.has(value) ? "true" : "false";
        apply();
      });
    }

    search?.addEventListener("input", apply);
    apply();
  }

  /* On a wide screen the filters are a sidebar, not a disclosure: open the block
     when the layout switches over. Narrow screens keep their collapsed default.
     Once the reader has opened or closed it themselves, a resize never undoes
     that choice — the breakpoint only sets the starting state. */
  const filterDisclosure = root.querySelector<HTMLDetailsElement>(
    "[data-library-filters]",
  );
  if (filterDisclosure) {
    const wide = window.matchMedia("(min-width: 64rem)");
    const summary = filterDisclosure.querySelector("summary");
    // The reader's own choice, remembered across resizes. Until they make one,
    // the breakpoint decides: open as a sidebar, collapsed as a disclosure.
    let readerChose = false;
    let readerOpen = false;

    // A click on the summary is the only user toggle there is. The default
    // action flips `open` after this handler, so predict the next state.
    summary?.addEventListener("click", () => {
      readerChose = true;
      readerOpen = !filterDisclosure.open;
    });

    const syncFilters = (): void => {
      // The sidebar has no summary to reopen with, so it is always open there.
      if (wide.matches) {
        filterDisclosure.open = true;
        return;
      }
      filterDisclosure.open = readerChose ? readerOpen : false;
    };

    syncFilters();
    wide.addEventListener("change", syncFilters);
  }
}
