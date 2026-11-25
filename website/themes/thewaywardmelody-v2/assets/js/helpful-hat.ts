// Helpful Hat (M07).
//
// Reads the server-rendered spell cache, then builds one lesson plan: one
// resource per Faction, in the fixed curriculum order. The shuffle is seeded
// from the topic and the click count, so "Try another combination" gives a
// different plan every click while a reload of the same state looks the same.
//
// The native <input list> + <datalist> is the control; there is no custom
// combobox and no ARIA beyond the live results region.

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

const factionLabels: Record<string, string> = {
  explorers: "Explorers",
  teachers: "Teachers",
  quizmasters: "Quizmasters",
  puzzlepages: "Puzzlepages",
  runaways: "Runaways",
  gamiverses: "Gamiverses",
};

const hashSeed = (value: string): number => {
  let hash = 2166136261;
  for (let index = 0; index < value.length; index += 1) {
    hash ^= value.charCodeAt(index);
    hash = Math.imul(hash, 16777619);
  }
  return hash >>> 0;
};

const mulberry32 = (seed: number): (() => number) => {
  let state = seed;
  return () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let value = state;
    value = Math.imul(value ^ (value >>> 15), value | 1);
    value ^= value + Math.imul(value ^ (value >>> 7), value | 61);
    return ((value ^ (value >>> 14)) >>> 0) / 4294967296;
  };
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

const findSpell = (value: string, labels: string[]): string | null => {
  const wanted = value.trim().toLowerCase();
  if (!wanted) return null;
  return labels.find((label) => label.toLowerCase() === wanted) ?? null;
};

const pickPlan = (pages: SpellPage[], spell: string, round: number): SpellPage[] => {
  const rng = mulberry32(hashSeed(`${spell}:${round}`));
  const grouped: SpellPage[][] = factionOrder.map(() => []);
  for (const page of pages) {
    if (page.index < 0) continue;
    grouped[page.index].push(page);
  }
  const plan: SpellPage[] = [];
  for (const group of grouped) {
    if (!group.length) continue;
    plan.push(group[Math.floor(rng() * group.length)]);
  }
  return plan;
};

const renderPlan = (
  container: HTMLElement,
  plan: SpellPage[],
  spell: string,
  round: number,
  onReshuffle: () => void,
): void => {
  if (!plan.length) {
    const message = document.createElement("p");
    const noResources =
      container.dataset.labelNoResources ??
      `We have no resources for "{spell}" yet. Try another topic.`;
    message.textContent = noResources.replace("{spell}", spell);
    container.replaceChildren(message);
    return;
  }

  const list = document.createElement("ol");
  list.className = "lesson-plan";

  for (const page of plan) {
    const item = document.createElement("li");
    item.className = "lesson-plan-item";

    const faction = document.createElement("span");
    faction.className = "lesson-plan-faction";
    faction.textContent = factionLabels[page.faction] ?? page.faction;

    const link = document.createElement("a");
    link.href = page.url;
    link.textContent = page.title;

    item.append(faction, link);
    list.append(item);
  }

  const note = document.createElement("p");
  note.className = "lesson-plan-note";
  note.textContent =
    container.dataset.labelNote ??
    "One resource from each Faction that has one for this topic, in the recommended teaching order.";

  const again = document.createElement("button");
  again.type = "button";
  again.className = "button button-secondary button-size-m";
  again.textContent = container.dataset.labelAgain ?? "Try another combination";
  again.addEventListener("click", onReshuffle);

  container.replaceChildren(list, note, again);
};

const activateHelpfulHat = (): void => {
  const input = document.getElementById("spell-selector-input") as HTMLInputElement | null;
  const output = document.getElementById("spell-selector-results");
  const suggest = document.querySelector<HTMLButtonElement>("[data-hat-suggest]");
  const datalist = document.getElementById("spell-selector-datalist");
  if (!input || !output || !datalist) return;

  const library = readSpellLibrary();
  const labels = Array.from(datalist.options).map((option) => option.value);
  let round = 0;

  const show = (spell: string): void => {
    const plan = pickPlan(library[spell] ?? [], spell, round);
    renderPlan(output, plan, spell, round, () => {
      round += 1;
      show(spell);
      const again = output.querySelector<HTMLButtonElement>("button");
      again?.focus();
    });
  };

  const submit = (): void => {
    const spell = findSpell(input.value, labels);
    if (!spell) {
      const message = document.createElement("p");
      const noMatch =
        output.dataset.labelNoMatch ??
        `No topic matches "{spell}". Check the spelling or pick a topic from the list.`;
      message.textContent = noMatch.replace("{spell}", input.value.trim());
      output.replaceChildren(message);
      input.focus();
      return;
    }
    input.value = spell;
    round = 0;
    show(spell);
  };

  for (const button of Array.from(
    document.querySelectorAll<HTMLButtonElement>("[data-hat-example]"),
  )) {
    button.addEventListener("click", () => {
      const example = button.dataset.hatExample ?? "";
      input.value = example;
      round = 0;
      show(example);
      input.focus();
    });
  }

  suggest?.addEventListener("click", submit);

  input.addEventListener("input", () => {
    const spell = findSpell(input.value, labels);
    if (!spell) return;
    round = 0;
    show(spell);
  });

  input.addEventListener("keydown", (event) => {
    if (event.key === "Enter") {
      event.preventDefault();
      submit();
      return;
    }
    if (event.key !== "Escape") return;
    input.value = "";
    output.replaceChildren();
    input.focus();
  });

  const params = new URLSearchParams(window.location.search);
  const query = params.get("query") ?? params.get("q");
  if (query) {
    const spell = findSpell(query, labels);
    if (spell) {
      input.value = spell;
      round = 0;
      show(spell);
    }
  }
};

// This file is built as its own page-scoped bundle, so it runs itself.
activateHelpfulHat();

export default activateHelpfulHat;
