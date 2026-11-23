interface SpellPage {
  url: string;
  title: string;
  faction: string;
  index: number;
}

type SpellLibrary = Record<string, SpellPage[]>;

const factionOrder = [
  "explorers",
  "teachers",
  "quizmasters",
  "puzzlepages",
  "runaways",
  "gamiverses",
];

const isValidDatalistValue = (datalistId: string, inputValue: string): boolean => {
  const option = document.querySelector<HTMLOptionElement>(
    `#${datalistId} option[value="${CSS.escape(inputValue)}"]`,
  );
  return option !== null && option.value.length > 0;
};

const refreshSuggestedProducts = (spell: string, library: SpellLibrary): void => {
  const pages = library[spell] ?? [];
  const outputNode = document.getElementById("spell-selector-results");
  if (!outputNode) return;

  const list = document.createElement("ol");
  const selected: (SpellPage | null)[] = factionOrder.map(() => null);

  for (const page of pages) {
    if (page.index < 0 || selected[page.index] !== null) continue;
    selected[page.index] = page;
  }

  for (const page of selected) {
    if (page === null) continue;
    const item = document.createElement("li");
    const link = document.createElement("a");
    link.href = page.url;
    link.textContent = page.title;
    item.append(`${page.faction} | `, link);
    list.append(item);
  }

  outputNode.replaceChildren(list);
};

const readSpellLibrary = (): SpellLibrary => {
  const library: SpellLibrary = {};
  for (const spellData of Array.from(
    document.getElementsByClassName("spell-data-cached"),
  ) as HTMLElement[]) {
    const spellName = spellData.dataset.title;
    if (!spellName) continue;

    const pages: SpellPage[] = [];
    for (const spellPage of Array.from(
      spellData.getElementsByClassName("spell-data-page-cached"),
    ) as HTMLElement[]) {
      const faction = spellPage.dataset.faction ?? "";
      pages.push({
        url: spellPage.dataset.url ?? "",
        title: spellPage.textContent ?? "",
        faction,
        index: factionOrder.indexOf(faction),
      });
    }
    library[spellName] = pages;
  }
  return library;
};

const activateHelpfulHat = (): void => {
  const input = document.getElementById("spell-selector-input") as HTMLInputElement | null;
  if (!input) return;

  const library = readSpellLibrary();

  input.addEventListener("input", () => {
    if (!isValidDatalistValue("spell-selector-datalist", input.value)) return;
    refreshSuggestedProducts(input.value, library);
  });

  const query = new URLSearchParams(window.location.search).get("query");
  if (query) {
    input.value = query;
    input.dispatchEvent(new Event("input", { bubbles: true }));
  }
};

// This file is built as its own page-scoped bundle, so it runs itself.
activateHelpfulHat();

export default activateHelpfulHat;
