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
  descriptions: string[];
  subjects: string[];
  levels: string[];
}

const splitAttribute = (value: string | undefined): string[] =>
  value ? value.split("|") : [];

const readDescriptions = (value: string | undefined): string[] => {
  if (!value) return [];
  try {
    const parsed: unknown = JSON.parse(value);
    return Array.isArray(parsed) ? parsed.map((entry) => String(entry)) : [];
  } catch {
    // A malformed build attribute should leave the copy empty, not stop the
    // promo from rendering.
    return [];
  }
};

const readPromo = (node: HTMLElement): PromoData | null => {
  const {
    title,
    desc,
    start,
    end,
    urls,
    images,
    headings,
    prices,
    descriptions,
    subjects,
    levels,
  } = node.dataset;
  if (!title || !start || !end || !urls || !images || !headings) return null;
  return {
    title,
    desc: desc ?? "",
    start,
    end,
    urls: urls.split(","),
    images: images.split(","),
    headings: headings.split(","),
    prices: splitAttribute(prices),
    descriptions: readDescriptions(descriptions),
    subjects: splitAttribute(subjects),
    levels: splitAttribute(levels),
  };
};

// The promo pick is date-driven in the browser, so these cards cannot be
// rendered by Hugo. They mirror products/product-summary-small.html exactly:
// keep the element order and classes in step with that partial.
const buildCard = (promo: PromoData, index: number): HTMLElement => {
  const url = promo.urls[index] ?? "";
  const item = document.createElement("li");
  const card = document.createElement("article");
  card.className = "product-summary-small";

  const media = document.createElement("div");
  media.className = "product-summary-small-media";

  const image = document.createElement("img");
  image.src = promo.images[index] ?? "";
  image.alt = "";
  image.width = 500;
  image.height = 386;
  image.loading = "lazy";
  image.decoding = "async";
  media.append(image);

  const body = document.createElement("div");
  body.className = "product-summary-small-body";

  const meta = document.createElement("p");
  meta.className = "product-summary-small-meta";
  const subject = promo.subjects[index] ?? "miscellaneous";
  const icon = document.createElement("span");
  icon.className = `icon subject-icon-${subject}`;
  icon.setAttribute("aria-hidden", "true");
  const separator = document.createElement("span");
  separator.setAttribute("aria-hidden", "true");
  separator.textContent = "·";
  const level = document.createElement("span");
  level.textContent = promo.levels[index] ?? "";
  meta.append(icon, document.createTextNode(subject.toUpperCase()), separator, level);

  const title = document.createElement("h3");
  title.className = "product-summary-small-title";
  const titleLink = document.createElement("a");
  titleLink.href = url;
  titleLink.textContent = promo.headings[index] ?? "";
  title.append(titleLink);

  const description = document.createElement("p");
  description.className = "product-summary-small-description";
  description.textContent = promo.descriptions[index] ?? "";

  const price = document.createElement("p");
  price.className = "product-summary-small-price";
  price.textContent = promo.prices[index] ?? "";

  body.append(meta, title, description, price);
  card.append(media, body);
  item.append(card);
  return item;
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
  list.className = "product-list-small remove-list-styling";
  promo.urls.forEach((_url, index) => {
    list.append(buildCard(promo, index));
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
