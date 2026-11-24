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
    translations: {
      placeholder: "Try a topic, subject or product name",
      zero_results: "Nothing matched that. Try a broader topic, or browse the curriculum below.",
    },
  });

  const input = container.querySelector<HTMLInputElement>(".pagefind-ui__search-input");
  if (!input) return;

  // Pagefind renders its own input without a visible label; give it a name.
  input.setAttribute("aria-label", "Search the store");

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
