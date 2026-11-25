import { addItemsToCart, getCartItemIds, removeItemsFromCart } from "./commerce";
import { itemFromButton } from "./commerce/item";
import type { CommerceItemInput } from "./commerce/types";

// Bundle buttons add or remove every product on the page through the active
// commerce provider (M13, ADR 0020). No provider name appears here.
const buyButtons = (): HTMLButtonElement[] =>
  Array.from(document.querySelectorAll<HTMLButtonElement>("[data-commerce-buy]"));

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
  buyButtons()
    .map(itemFromButton)
    .filter((item): item is CommerceItemInput => item !== null);

// Adding a bundle twice must not duplicate what is already in the cart.
const missingBundleItems = (): CommerceItemInput[] => {
  const inCart = getCartItemIds();
  return bundleItems().filter((item) => !inCart.has(item.id));
};

const bundleIds = (): string[] =>
  buyButtons()
    .map((button) => button.dataset.commerceId ?? "")
    .filter((id) => id.length > 0);

export default (): void => {
  for (const button of Array.from(
    document.querySelectorAll<HTMLButtonElement>("[data-commerce-bundle-add]"),
  )) {
    button.addEventListener("click", () => {
      void withDisabledButton(button, async () => {
        await addItemsToCart(missingBundleItems());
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
