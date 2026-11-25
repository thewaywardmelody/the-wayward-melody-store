import { setGalleryMedia } from "./product-media";
import { SHIPPING_ZONES, convertTimezoneToShippingZone } from "./shipping-zones";

// Visitors never see the raw zone codes from the frontmatter.
const zoneName = (code: string): string => {
  const zone = (SHIPPING_ZONES as Record<string, { name?: string }>)[code];
  return zone?.name ?? code;
};

// Variant switching reads the neutral data-commerce-* hooks that every
// provider's buy-button partial writes, so this file never names a provider.
const appendDynamicText = (container: HTMLElement, texts: string[]): void => {
  const line = document.createElement("div");
  line.className = "product-variant-facts";
  line.textContent = texts.join(" · ");
  container.append(line);
};

const updateVariant = (dropdown: HTMLSelectElement, scope: HTMLElement, isInitial = false): void => {
  const buttonContainer = scope.querySelector<HTMLElement>(".product-variant-buttons");
  if (!buttonContainer) return;

  const buttons = Array.from(
    buttonContainer.querySelectorAll<HTMLButtonElement>("[data-commerce-buy]"),
  );
  const selectedButton = buttons.find((button) => button.dataset.commerceId === dropdown.value);
  if (!selectedButton) return;

  for (const button of buttons) button.hidden = button !== selectedButton;

  const priceNode = scope.querySelector<HTMLElement>("[data-product-price]");
  if (priceNode && selectedButton.dataset.commercePrice) {
    const suffix = priceNode.dataset.taxSuffix ?? "";
    priceNode.textContent = `€${selectedButton.dataset.commercePrice}${suffix}`;
  }

  const images = (selectedButton.dataset.commerceImages ?? "").split("|").filter(Boolean);
  const gallery = scope.querySelector<HTMLElement>("[data-product-gallery]");
  // Keep the server's resized gallery on first paint; only rebuild it when the
  // visitor actually picks a variant with a different image set (or when the
  // page had no gallery images to begin with, as with variant-only art).
  const galleryHasItems = gallery?.querySelector("[data-gallery-thumb]") != null;
  if (gallery && images.length > 0 && (!isInitial || !galleryHasItems)) {
    setGalleryMedia(gallery, images);
  }

  const textContainer = scope.querySelector<HTMLElement>(".product-variant-dynamic-text");
  if (!textContainer) return;
  textContainer.replaceChildren();

  const timezone = Intl.DateTimeFormat().resolvedOptions().timeZone;
  const shippingZonesRaw = selectedButton.dataset.commerceShippingZones ?? "";
  const facts: string[] = [];

  if (shippingZonesRaw.length > 0) {
    const shippingZones = shippingZonesRaw.split("|");
    const canShip = shippingZones.includes(convertTimezoneToShippingZone(timezone));
    const zoneNames = shippingZones.map(zoneName).join(", ");
    const response = canShip
      ? "That means this product/variant ships to you!"
      : `Unfortunately, this specific product/variant only ships to ${zoneNames}.`;

    const shipping = document.createElement("p");
    shipping.className = "product-shipping-note";
    shipping.textContent = `Our wizards guess that you're near ${timezone}. ${response}`;
    const reminder = document.createElement("span");
    reminder.className = "product-shipping-reminder";
    reminder.textContent = " (Wrong? Don't worry! At checkout you can input your shipping address.)";
    shipping.append(reminder);
    textContainer.append(shipping);

    if (selectedButton.dataset.commerceWeight) {
      facts.push(`Weight (g): ${selectedButton.dataset.commerceWeight}`);
    }
    const size = (selectedButton.dataset.commerceSize ?? "").split("|");
    if (size.length === 3) {
      facts.push(`Size (cm): ${size[0]} x ${size[1]} x ${size[2]} (WxHxL)`);
    }
    if (selectedButton.dataset.commercePlatform) {
      facts.push(`Platform: ${selectedButton.dataset.commercePlatform}`);
    }
  }

  if (selectedButton.dataset.commerceSku) {
    facts.push(`SKU: ${selectedButton.dataset.commerceSku}`);
  }
  if (facts.length > 0) appendDynamicText(textContainer, facts);
};

export default (): void => {
  for (const dropdown of Array.from(
    document.querySelectorAll<HTMLSelectElement>(".product-variant-dropdown"),
  )) {
    // Product pages scope to the hero; bundle cards scope to their own card, so
    // one dropdown never controls a neighbouring product's buttons.
    const scope =
      dropdown.closest<HTMLElement>(".product-hero") ??
      dropdown.closest<HTMLElement>(".product-summary") ??
      document.body;
    updateVariant(dropdown, scope, true);
    dropdown.addEventListener("change", () => updateVariant(dropdown, scope));
  }
};
