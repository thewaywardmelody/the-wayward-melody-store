import type { CommerceItemInput } from "./types";

// Reads the neutral item description from a rendered buy button. Every
// provider's buy-button partial writes these data-commerce-* attributes, so
// bundle and variant code never touches provider markup.
const splitList = (value: string | undefined): string[] =>
  (value ?? "")
    .split("|")
    .map((entry) => entry.trim())
    .filter(Boolean);

export const itemFromButton = (button: HTMLButtonElement): CommerceItemInput | null => {
  const data = button.dataset;
  const id = data.commerceId;
  const name = data.commerceName;
  const price = data.commercePrice;
  if (!id || !name || !price) return null;

  const item: CommerceItemInput = {
    id,
    name,
    price,
    url: data.commerceUrl ?? window.location.href,
    quantity: 1,
  };

  if (data.commerceDescription) item.description = data.commerceDescription;
  if (data.commerceImage) item.image = data.commerceImage;
  if (data.commerceMaxQuantity) item.maxQuantity = data.commerceMaxQuantity;
  if (data.commerceFileGuid) item.fileGuid = data.commerceFileGuid;
  if (data.commerceSku) item.sku = data.commerceSku;
  if (data.commercePlatform) item.platform = data.commercePlatform;
  if (data.commerceWeight) item.weight = data.commerceWeight;
  if (data.commerceShippable === "true" || data.commerceShippable === "false") {
    item.shippable = data.commerceShippable === "true";
  }

  const images = splitList(data.commerceImages);
  if (images.length > 0) item.images = images;
  const categories = splitList(data.commerceCategories);
  if (categories.length > 0) item.categories = categories;
  const zones = splitList(data.commerceShippingZones);
  if (zones.length > 0) item.shippingZones = zones;

  const size = splitList(data.commerceSize);
  if (size.length === 3) {
    item.width = size[0];
    item.height = size[1];
    item.length = size[2];
  }

  return item;
};
