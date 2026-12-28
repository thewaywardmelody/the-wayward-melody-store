import { addItemsToCart, getCartItemIds, removeItemsFromCart } from "./commerce";
import { itemFromButton } from "./commerce/item";
import type { CommerceItemInput } from "./commerce/types";
import activateVariantPickers from "./variant-picker";

// Bundle buttons add or remove every product on the page through the active
// commerce provider (M13, ADR 0020). No provider name appears here.
//
// A bundle card owns one buy button: the only button for a single-variant
// product, or the button matching its variant dropdown. Adding every
// data-commerce-buy would add every variant, so resolve one button per card.
const productCards = (): HTMLElement[] =>
  Array.from(document.querySelectorAll<HTMLElement>("[data-bundle-product]"));

const selectedBuyButton = (card: ParentNode): HTMLButtonElement | null => {
  const buttons = Array.from(
    card.querySelectorAll<HTMLButtonElement>("[data-commerce-buy]"),
  );
  if (buttons.length === 0) return null;
  const dropdown = card.querySelector<HTMLSelectElement>(".product-variant-dropdown");
  if (dropdown) {
    return buttons.find((button) => button.dataset.commerceId === dropdown.value) ?? null;
  }
  return buttons[0];
};

const withDisabledButton = async (
  button: HTMLButtonElement,
  action: () => Promise<unknown>,
): Promise<void> => {
  button.disabled = true;
  try {
    await action();
  } finally {
    button.disabled = false;
  }
};

const bundleItems = (): CommerceItemInput[] =>
  productCards()
    .map((card) => selectedBuyButton(card))
    .map((button) => (button ? itemFromButton(button) : null))
    .filter((item): item is CommerceItemInput => item !== null);

// Adding a bundle twice must not duplicate what is already in the cart.
const missingBundleItems = async (): Promise<CommerceItemInput[]> => {
  const inCart = await getCartItemIds();
  return bundleItems().filter((item) => !inCart.has(item.id));
};

const bundleIds = (): string[] =>
  productCards()
    .map((card) => selectedBuyButton(card)?.dataset.commerceId ?? "")
    .filter((id) => id.length > 0);

const init = (): void => {
  // Bundle cards carry their own variant dropdowns, so the picker has to run
  // here too; otherwise every variant button stays visible and the card does
  // not follow the dropdown.
  activateVariantPickers();

  for (const button of Array.from(
    document.querySelectorAll<HTMLButtonElement>("[data-commerce-bundle-add]"),
  )) {
    button.addEventListener("click", () => {
      void withDisabledButton(button, async () => {
        await addItemsToCart(await missingBundleItems());
      });
    });
  }

  for (const button of Array.from(
    document.querySelectorAll<HTMLButtonElement>("[data-commerce-bundle-remove]"),
  )) {
    button.addEventListener("click", () => {
      void withDisabledButton(button, async () => {
        await removeItemsFromCart(bundleIds());
      });
    });
  }
};

// This is a js.Build entry, so it has to run itself; nothing imports the module.
init();
