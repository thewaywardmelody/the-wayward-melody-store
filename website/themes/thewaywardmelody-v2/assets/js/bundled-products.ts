interface SnipcartCartItem {
  id: string;
  uniqueId: string;
}

interface SnipcartApi {
  store: { getState: () => { cart: { items: { items: SnipcartCartItem[] } } } };
  api: {
    cart: {
      items: {
        add: (...items: Record<string, unknown>[]) => Promise<void>;
        remove: (item: { uniqueId: string }) => Promise<void>;
      };
    };
  };
}

const getSnipcart = (): SnipcartApi | null =>
  (window as unknown as { Snipcart?: SnipcartApi }).Snipcart ?? null;

// Snipcart loads on the first user interaction. A bundle click is one, so wait
// for the ready event instead of silently doing nothing when the API is late.
const waitForSnipcart = (): Promise<SnipcartApi | null> => {
  const existing = getSnipcart();
  if (existing) return Promise.resolve(existing);

  return new Promise((resolve) => {
    let settled = false;
    const finish = (): void => {
      if (settled) return;
      settled = true;
      window.clearTimeout(timeout);
      resolve(getSnipcart());
    };
    const timeout = window.setTimeout(finish, 6000);
    document.addEventListener("snipcart.ready", finish, { once: true });
  });
};

const convertNodeToSnipcartObject = (element: HTMLButtonElement): Record<string, unknown> => {
  const data = element.dataset;
  const item: Record<string, unknown> = {
    id: data.itemId,
    name: data.itemName,
    price: data.itemPrice,
    url: data.itemUrl,
    quantity: 1,
    maxQuantity: data.itemMaxQuantity,
    description: data.itemDescription,
    image: data.itemImage,
    categories: data.itemCategories?.split("|"),
    shippable: data.itemShippable,
  };

  if (data.itemFileGuid) item.fileGuid = data.itemFileGuid;

  const customFields: Record<string, string | undefined>[] = [];
  let counter = 0;
  for (;;) {
    counter += 1;
    const name = data[`itemCustom${counter}Name`];
    if (name === undefined) break;
    customFields.push({
      name,
      type: data[`itemCustom${counter}Type`],
      value: data[`itemCustom${counter}Value`],
    });
  }
  if (customFields.length > 0) item.customFields = customFields;

  return item;
};

const getCartIds = (snipcart: SnipcartApi): Set<string> => {
  try {
    return new Set(snipcart.store.getState().cart.items.items.map((item) => item.id));
  } catch {
    return new Set();
  }
};

const addItemsToCart = async (buyButtons: HTMLButtonElement[]): Promise<void> => {
  const snipcart = await waitForSnipcart();
  if (!snipcart) return;
  try {
    const inCart = getCartIds(snipcart);
    const missing = buyButtons.filter((button) => !inCart.has(button.dataset.itemId ?? ""));
    if (missing.length > 0) {
      await snipcart.api.cart.items.add(...missing.map(convertNodeToSnipcartObject));
    }
  } catch {
    // Snipcart reports its own error UI; keep the page responsive.
  }
};

const removeItemsFromCart = async (buyButtons: HTMLButtonElement[]): Promise<void> => {
  const snipcart = await waitForSnipcart();
  if (!snipcart) return;

  const bundleIds = buyButtons.map((button) => button.dataset.itemId);
  try {
    const items = snipcart.store.getState().cart.items.items;
    for (const item of items) {
      if (!bundleIds.includes(item.id)) continue;
      await snipcart.api.cart.items.remove({ uniqueId: item.uniqueId });
    }
  } catch {
    // Snipcart reports its own error UI; keep the page responsive.
  }
};

export default (): void => {
  const buyButtons = Array.from(
    document.getElementsByClassName("snipcart-add-item"),
  ) as HTMLButtonElement[];

  for (const button of Array.from(
    document.getElementsByClassName("product-bundle-add"),
  ) as HTMLButtonElement[]) {
    button.addEventListener("click", async () => {
      button.disabled = true;
      await addItemsToCart(buyButtons);
      button.disabled = false;
    });
  }

  for (const button of Array.from(
    document.getElementsByClassName("product-bundle-remove"),
  ) as HTMLButtonElement[]) {
    button.addEventListener("click", async () => {
      button.disabled = true;
      await removeItemsFromCart(buyButtons);
      button.disabled = false;
    });
  }
};
