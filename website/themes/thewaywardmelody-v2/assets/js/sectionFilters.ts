const applySectionFilter = (): void => {
  const params = new URLSearchParams(window.location.search);
  const section = params.get("section");
  if (!section) return;

  for (const element of Array.from(
    document.querySelectorAll<HTMLElement>(".product-summary"),
  )) {
    if (element.dataset.section === section) continue;
    element.hidden = true;
  }
};

export default applySectionFilter;
