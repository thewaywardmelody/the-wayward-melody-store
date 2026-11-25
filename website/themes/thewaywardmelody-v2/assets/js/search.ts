// Pagefind search page (M07). Loaded only on /info/search/ with pagefind-ui.js
// before it. Replaces the old static pagefind-custom.js, keeps ?query= working,
// accepts ?q= as an alias and adds an accessible label plus Escape to clear.

interface PagefindUIOptions {
  element: string;
  showSubResults?: boolean;
  showImages?: boolean;
  translations?: Record<string, string>;
}

declare const PagefindUI: new (options: PagefindUIOptions) => void;

// M15: Pagefind's UI is English by default. The Dutch search page must not
// show an English box, so the visible strings come from the page language.
const englishTranslations = {
  placeholder: "Try a topic, subject or product name",
  zero_results: "Nothing matched that. Try a broader topic, or browse the curriculum below.",
  search_label: "Search the store",
  clear_search: "Clear search",
  load_more: "Load more results",
};

const dutchTranslations = {
  placeholder: "Probeer een onderwerp, vak of productnaam",
  zero_results: "Niets gevonden. Probeer een breder onderwerp of bekijk hieronder het leerplan.",
  search_label: "Doorzoek de winkel",
  clear_search: "Zoekopdracht wissen",
  load_more: "Meer resultaten laden",
};

const isDutch = (): boolean => document.documentElement.lang.toLowerCase().startsWith("nl");

const readQuery = (): string => {
  const params = new URLSearchParams(window.location.search);
  return params.get("query") ?? params.get("q") ?? "";
};

const initialiseSearch = (): void => {
  const container = document.getElementById("search-results-container");
  if (!container) return;
  if (typeof PagefindUI === "undefined") return;

  new PagefindUI({
    element: "#search-results-container",
    showSubResults: true,
    showImages: true,
    translations: isDutch() ? dutchTranslations : englishTranslations,
  });

  const input = container.querySelector<HTMLInputElement>(".pagefind-ui__search-input");
  if (!input) return;

  // Pagefind renders its own input without a visible label; give it a name.
  input.setAttribute("aria-label", isDutch() ? "Doorzoek de winkel" : "Search the store");

  const query = readQuery();
  if (query) {
    // Input events only reach the UI through real keystrokes, so replay one.
    input.value = query;
    input.dispatchEvent(new Event("input", { bubbles: true }));
  }

  input.addEventListener("keydown", (event) => {
    if (event.key !== "Escape") return;
    event.preventDefault();
    input.value = "";
    input.dispatchEvent(new Event("input", { bubbles: true }));
    input.focus();
  });
};

initialiseSearch();
