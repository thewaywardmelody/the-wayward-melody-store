interface PromoData {
  title: string;
  desc: string;
  start: string;
  end: string;
  urls: string[];
  images: string[];
  headings: string[];
}

const readPromo = (node: HTMLElement): PromoData | null => {
  const { title, desc, start, end, urls, images, headings } = node.dataset;
  if (!title || !start || !end || !urls || !images || !headings) return null;
  return {
    title,
    desc: desc ?? "",
    start,
    end,
    urls: urls.split(","),
    images: images.split(","),
    headings: headings.split(","),
  };
};

const buildPromo = (promo: PromoData): HTMLElement => {
  const wrapper = document.createElement("div");
  wrapper.className = "promo";

  const heading = document.createElement("h2");
  heading.className = "heading-decorations";
  heading.textContent = `🎁 Promo: ${promo.title} 🎁`;
  wrapper.append(heading);

  const description = document.createElement("p");
  description.className = "promo-description";
  description.textContent = promo.desc;
  wrapper.append(description);

  const list = document.createElement("ul");
  list.className = "product-list remove-list-styling";
  promo.urls.forEach((url, index) => {
    const item = document.createElement("li");
    const link = document.createElement("a");
    link.className = "promo-card";
    link.href = url;

    const itemTitle = document.createElement("h3");
    itemTitle.className = "promo-card-title";
    itemTitle.textContent = promo.headings[index] ?? "";

    const image = document.createElement("img");
    image.src = promo.images[index] ?? "";
    image.loading = "lazy";
    image.decoding = "async";
    image.alt = `Main image for product ${promo.headings[index] ?? ""}`;
    image.width = 140;
    image.height = 80;

    link.append(itemTitle, image);
    item.append(link);
    list.append(item);
  });
  wrapper.append(list);

  return wrapper;
};

export const loadDynamicPromotions = (): void => {
  const nodes = Array.from(
    document.getElementsByClassName("promo-data-cached"),
  ) as HTMLElement[];
  const currentYear = new Date().getFullYear();
  const currentDate = new Date().getTime();

  let selected: PromoData | null = null;
  for (const node of nodes) {
    const promo = readPromo(node);
    if (!promo) continue;
    const start = Date.parse(`${currentYear}-${promo.start}T00:00:00Z`);
    const end = Date.parse(`${currentYear}-${promo.end}T23:59:59Z`);
    if (start > currentDate || end < currentDate) continue;
    selected = promo;
    break;
  }

  if (!selected) return;
  const promo = buildPromo(selected);
  for (const container of Array.from(
    document.getElementsByClassName("promo-dynamic"),
  ) as HTMLElement[]) {
    container.append(promo.cloneNode(true));
  }
};
