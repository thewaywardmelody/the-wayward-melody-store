import { enhanceStaffHeading } from "./heading-staff";

interface PromoData {
  title: string;
  desc: string;
  start: string;
  end: string;
  urls: string[];
  images: string[];
  headings: string[];
  prices: string[];
}

const readPromo = (node: HTMLElement): PromoData | null => {
  const { title, desc, start, end, urls, images, headings, prices } = node.dataset;
  if (!title || !start || !end || !urls || !images || !headings) return null;
  return {
    title,
    desc: desc ?? "",
    start,
    end,
    urls: urls.split(","),
    images: images.split(","),
    headings: headings.split(","),
    prices: (prices ?? "").split("|"),
  };
};

const buildPromo = (promo: PromoData): HTMLElement => {
  const wrapper = document.createElement("div");
  wrapper.className = "promo";

  // One emoji per edge, not two inline glyphs: the spans push to the band's
  // left and right edges so the title stays centred in the space between.
  const heading = document.createElement("h2");
  heading.className = "heading-decorations promo-heading";
  const start = document.createElement("span");
  start.className = "promo-heading-emoji";
  start.setAttribute("aria-hidden", "true");
  start.textContent = "🎁";
  const title = document.createElement("span");
  title.className = "promo-heading-text";
  title.textContent = `Promo: ${promo.title}`;
  const end = document.createElement("span");
  end.className = "promo-heading-emoji";
  end.setAttribute("aria-hidden", "true");
  end.textContent = "🎁";
  heading.append(start, title, end);
  wrapper.append(heading);

  const description = document.createElement("p");
  description.className = "promo-description";
  description.textContent = promo.desc;
  wrapper.append(description);

  const list = document.createElement("ul");
  list.className = "promo-list remove-list-styling";
  promo.urls.forEach((url, index) => {
    const item = document.createElement("li");
    const link = document.createElement("a");
    link.className = "promo-card";
    link.href = url;

    const image = document.createElement("img");
    image.className = "promo-card-image";
    image.src = promo.images[index] ?? "";
    image.loading = "lazy";
    image.decoding = "async";
    image.alt = "";
    image.width = 140;
    image.height = 140;

    const body = document.createElement("span");
    body.className = "promo-card-body";

    const itemTitle = document.createElement("span");
    itemTitle.className = "promo-card-title";
    itemTitle.textContent = promo.headings[index] ?? "";

    const price = document.createElement("span");
    price.className = "promo-card-price";
    price.textContent = promo.prices[index] ?? "";

    body.append(itemTitle, price);
    link.append(image, body);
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

  if (!selected) {
    for (const container of Array.from(
      document.getElementsByClassName("promo-dynamic"),
    ) as HTMLElement[]) {
      container.remove();
    }
    return;
  }
  const promo = buildPromo(selected);
  for (const container of Array.from(
    document.getElementsByClassName("promo-dynamic"),
  ) as HTMLElement[]) {
    const copy = promo.cloneNode(true) as HTMLElement;
    container.append(copy);
    // The promo is built after the page-wide scan, so its heading asks for the
    // staff band itself. A promo in a narrow column keeps the plain heading.
    const heading = copy.querySelector<HTMLHeadingElement>("h2");
    if (heading) enhanceStaffHeading(heading);
  }
};
