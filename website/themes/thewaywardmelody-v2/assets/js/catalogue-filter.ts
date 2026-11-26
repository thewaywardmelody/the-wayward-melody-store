// Catalogue filtering (docs/store-filtering-plan.md, ADR 0025).
//
// Hugo renders every card. This module never builds one: it reads the facet
// values off each <li>, hides what does not match, counts every option, sorts
// the list and mirrors the state into the URL.
//
// OR inside a group, AND across groups. An option's count ignores its own
// group, so a selected value never shows zero because of itself.

type Group = "age" | "subject" | "charm" | "level" | "price" | "format" | "faction";

const GROUPS: readonly Group[] = [
  "age",
  "subject",
  "charm",
  "level",
  "price",
  "format",
  "faction",
];
const SORT_DEFAULT = "curriculum";
// The grid reveals results in batches. Every card is still in the HTML for
// crawlers and no-JS readers; this only keeps the first screen light.
const PAGE_SIZE = 10;

interface CatalogueItem {
  element: HTMLElement;
  values: Record<Group, string[]>;
  level: number;
  price: number;
  age: number;
  date: string;
  title: string;
}

type CatalogueState = Record<Group, Set<string>>;

const readList = (value: string | undefined): string[] =>
  (value ?? "").split(/\s+/).filter((entry) => entry.length > 0);

/** Missing numbers sort last: Infinity is larger than any real value. */
const readSortable = (value: string | undefined): number => {
  if (!value) return Number.POSITIVE_INFINITY;
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : Number.POSITIVE_INFINITY;
};

const collectItems = (): CatalogueItem[] =>
  Array.from(document.querySelectorAll<HTMLElement>("[data-catalogue-item]")).map((element) => ({
    element,
    values: {
      age: readList(element.dataset.age),
      subject: readList(element.dataset.subjects),
      charm: readList(element.dataset.charms),
      level: readList(element.dataset.levels),
      price: readList(element.dataset.priceBucket),
      format: readList(element.dataset.format),
      faction: readList(element.dataset.faction),
    },
    level: readSortable(element.dataset.levelSort),
    price: readSortable(element.dataset.priceSort),
    age: readSortable(element.dataset.ageSort),
    date: element.dataset.date ?? "",
    title: element.dataset.title ?? "",
  }));

const matches = (item: CatalogueItem, state: CatalogueState, except?: Group): boolean =>
  GROUPS.every((group) => {
    if (group === except) return true;
    const selected = state[group];
    if (selected.size === 0) return true;
    return item.values[group].some((value) => selected.has(value));
  });

const countFor = (
  items: CatalogueItem[],
  state: CatalogueState,
  group: Group,
  value: string,
): number =>
  items.reduce(
    (total, item) =>
      item.values[group].includes(value) && matches(item, state, group) ? total + 1 : total,
    0,
  );

const compareText = (a: string, b: string): number =>
  a.localeCompare(b, undefined, { sensitivity: "base" });

const compareNumber = (a: number, b: number): number => {
  if (a === b) return 0;
  return a < b ? -1 : 1;
};

const compareItems = (a: CatalogueItem, b: CatalogueItem, sort: string): number => {
  switch (sort) {
    case "price-asc":
      return compareNumber(a.price, b.price) || compareText(a.title, b.title);
    case "price-desc":
      return compareNumber(b.price, a.price) || compareText(a.title, b.title);
    case "age-asc":
      return compareNumber(a.age, b.age) || compareText(a.title, b.title);
    case "newest":
      return b.date.localeCompare(a.date) || compareText(a.title, b.title);
    default:
      return compareNumber(a.level, b.level) || compareText(a.title, b.title);
  }
};

const initCatalogue = (): void => {
  const form = document.querySelector<HTMLElement>("[data-catalogue-form]");
  const grid = document.querySelector<HTMLElement>("[data-catalogue-grid]");
  if (!form || !grid) return;

  const items = collectItems();
  if (items.length === 0) return;

  const countElement = document.querySelector<HTMLElement>("[data-catalogue-count]");
  const countLabel = document.querySelector<HTMLElement>("[data-catalogue-count-label]");
  const activeElement = document.querySelector<HTMLElement>("[data-catalogue-active]");
  const chipsElement = document.querySelector<HTMLElement>("[data-catalogue-chips]");
  const emptyElement = document.querySelector<HTMLElement>("[data-catalogue-empty]");
  const sortSelect = document.querySelector<HTMLSelectElement>("[data-catalogue-sort]");
  const filtersToggle = document.querySelector<HTMLButtonElement>("[data-catalogue-toggle]");
  const moreWrapper = document.querySelector<HTMLElement>("[data-catalogue-more]");
  const moreButton = document.querySelector<HTMLButtonElement>("[data-catalogue-more-button]");
  const options = Array.from(
    document.querySelectorAll<HTMLInputElement>("[data-catalogue-option]"),
  );
  const clearButtons = Array.from(
    document.querySelectorAll<HTMLButtonElement>("[data-catalogue-clear]"),
  );

  const state: CatalogueState = {
    age: new Set(),
    subject: new Set(),
    charm: new Set(),
    level: new Set(),
    price: new Set(),
    format: new Set(),
    faction: new Set(),
  };

  const params = new URLSearchParams(window.location.search);

  for (const group of GROUPS) {
    const available = new Set(items.flatMap((item) => item.values[group]));
    for (const value of params.getAll(group)) {
      if (available.has(value)) state[group].add(value);
    }
  }

  const optionFor = (group: Group, value: string): HTMLInputElement | undefined =>
    options.find((option) => option.dataset.group === group && option.dataset.value === value);

  for (const group of GROUPS) {
    for (const value of state[group]) {
      const option = optionFor(group, value);
      if (option) option.checked = true;
    }
  }

  const allowedSorts = sortSelect
    ? Array.from(sortSelect.options).map((option) => option.value)
    : [SORT_DEFAULT];
  let sort = params.get("sort") ?? SORT_DEFAULT;
  if (!allowedSorts.includes(sort)) sort = SORT_DEFAULT;
  if (sortSelect) sortSelect.value = sort;

  let lastSort = "";
  let limit = PAGE_SIZE;

  const resetLimit = (): void => {
    limit = PAGE_SIZE;
  };

  // Reordering moves the existing nodes; it never re-renders a card.
  const orderItems = (): void => {
    const ordered = [...items].sort((a, b) => compareItems(a, b, sort));
    const fragment = document.createDocumentFragment();
    for (const item of ordered) fragment.append(item.element);
    grid.append(fragment);
    lastSort = sort;
  };

  const render = (): void => {
    // The grid backfills the one-column gap beside a two-track card only in
    // the default browse order; an explicit sort keeps its reading order and
    // therefore its row flow (see _catalogue.scss).
    grid.dataset.sort = sort;
    const visible = items.filter((item) => matches(item, state));
    const shownSet = new Set(visible.slice(0, limit));

    for (const item of items) item.element.hidden = !shownSet.has(item);
    if (moreWrapper) moreWrapper.hidden = visible.length <= limit;

    let selectedCount = 0;
    for (const group of GROUPS) selectedCount += state[group].size;

    if (countElement) countElement.textContent = String(visible.length);
    if (countLabel) {
      countLabel.textContent =
        visible.length === 1 ? countLabel.dataset.one ?? "" : countLabel.dataset.many ?? "";
    }
    if (activeElement) activeElement.textContent = selectedCount > 0 ? ` (${selectedCount})` : "";
    if (emptyElement) emptyElement.hidden = visible.length > 0;
    for (const button of clearButtons) button.hidden = selectedCount === 0;

    for (const option of options) {
      const group = option.dataset.group;
      const value = option.dataset.value ?? "";
      if (!group) continue;
      const target = document.querySelector<HTMLElement>(
        `[data-catalogue-count-for="${group}:${value}"]`,
      );
      if (!target) continue;
      const total = countFor(items, state, group as Group, value);
      target.textContent = String(total);
      option.disabled = total === 0 && !option.checked;
    }

    if (chipsElement) {
      chipsElement.replaceChildren();
      for (const group of GROUPS) {
        for (const value of state[group]) {
          const chip = document.createElement("button");
          chip.type = "button";
          chip.className = "catalogue-chip";
          chip.dataset.group = group;
          chip.dataset.value = value;
          chip.textContent = `${optionFor(group, value)?.dataset.label ?? value} ×`;
          chipsElement.append(chip);
        }
      }
    }

    if (sort !== lastSort) orderItems();

    // Other query keys (a campaign tag, for example) are left alone; only this
    // module's own keys are rewritten.
    const url = new URL(window.location.href);
    for (const group of GROUPS) url.searchParams.delete(group);
    url.searchParams.delete("sort");
    for (const group of GROUPS) {
      for (const value of state[group]) url.searchParams.append(group, value);
    }
    if (sort !== SORT_DEFAULT) url.searchParams.set("sort", sort);
    window.history.replaceState(null, "", url);
  };

  form.addEventListener("change", (event) => {
    const target = event.target as HTMLInputElement;
    if (!target.matches("[data-catalogue-option]")) return;
    const group = target.dataset.group as Group | undefined;
    const value = target.dataset.value ?? "";
    if (!group) return;
    if (target.checked) state[group].add(value);
    else state[group].delete(value);
    resetLimit();
    render();
  });

  sortSelect?.addEventListener("change", () => {
    sort = sortSelect.value;
    render();
  });

  for (const button of clearButtons) {
    button.addEventListener("click", () => {
      for (const group of GROUPS) state[group].clear();
      for (const option of options) option.checked = false;
      resetLimit();
      render();
    });
  }

  moreButton?.addEventListener("click", () => {
    limit += PAGE_SIZE;
    render();
  });

  chipsElement?.addEventListener("click", (event) => {
    const chip = (event.target as HTMLElement).closest<HTMLButtonElement>(
      "button[data-group][data-value]",
    );
    if (!chip) return;
    const group = chip.dataset.group as Group | undefined;
    const value = chip.dataset.value ?? "";
    if (!group) return;
    state[group].delete(value);
    const option = optionFor(group, value);
    if (option) option.checked = false;
    resetLimit();
    render();
  });

  // The rail is a sticky sidebar on a wide screen and a disclosure above the
  // grid on a narrow one. The module owns the open state instead of <details>,
  // so resizing cannot leave a closed disclosure hiding the whole rail.
  if (filtersToggle) {
    const wide = window.matchMedia("(min-width: 960px)");
    let expanded = wide.matches;
    const setExpanded = (next: boolean): void => {
      expanded = next;
      filtersToggle.setAttribute("aria-expanded", String(next));
      form.hidden = !next;
    };
    setExpanded(expanded);
    filtersToggle.addEventListener("click", () => setExpanded(!expanded));
    wide.addEventListener("change", () => setExpanded(wide.matches));
  }

  render();
};

initCatalogue();
