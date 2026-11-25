import type { CommerceAdapter, CommerceCustomField, CommerceItemInput } from "../types";

// The only file that talks to Snipcart's client API (M13, ADR 0020). Swapping
// provider means writing the equivalent adapter, not changing page scripts.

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

const getApi = (): SnipcartApi | null =>
  (window as unknown as { Snipcart?: SnipcartApi }).Snipcart ?? null;

// Snipcart loads on the first user interaction. A cart click is one, so wait for
// the ready event instead of silently doing nothing when the API is late.
const waitForApi = (): Promise<SnipcartApi | null> => {
  const existing = getApi();
  if (existing) return Promise.resolve(existing);

  return new Promise((resolve) => {
    let settled = false;
    const finish = (): void => {
      if (settled) return;
      settled = true;
      window.clearTimeout(timeout);
      resolve(getApi());
    };
    const timeout = window.setTimeout(finish, 6000);
    document.addEventListener("snipcart.ready", finish, { once: true });
  });
};

// The owner's backend reads these hidden fields to decide what to deliver.
const customFieldsFor = (item: CommerceItemInput): CommerceCustomField[] => {
  const fields: CommerceCustomField[] = [];
  if (item.sku) fields.push({ name: "sku", type: "hidden", value: item.sku });
  if (item.platform) fields.push({ name: "platform", type: "hidden", value: item.platform });
  if (item.shippingZones && item.shippingZones.length > 0) {
    fields.push({ name: "zones", type: "hidden", value: item.shippingZones.join("|") });
  }
  return fields;
};

const toSnipcartItem = (item: CommerceItemInput): Record<string, unknown> => {
  const payload: Record<string, unknown> = {
    id: item.id,
    name: item.name,
    price: item.price,
    url: item.url,
    quantity: item.quantity,
    image: item.image,
    description: item.description,
    categories: item.categories,
    shippable: item.shippable,
  };

  if (item.maxQuantity) payload.maxQuantity = item.maxQuantity;
  if (item.fileGuid) payload.fileGuid = item.fileGuid;
  if (item.weight) payload.weight = item.weight;
  if (item.width) payload.width = item.width;
  if (item.height) payload.height = item.height;
  if (item.length) payload.length = item.length;

  const customFields = customFieldsFor(item);
  if (customFields.length > 0) payload.customFields = customFields;

  return payload;
};

const adapter: CommerceAdapter = {
  name: "snipcart",

  ready: async (): Promise<boolean> => (await waitForApi()) !== null,

  cartItemIds: (): Set<string> => {
    const api = getApi();
    if (!api) return new Set();
    try {
      return new Set(api.store.getState().cart.items.items.map((item) => item.id));
    } catch (error) {
      console.warn("Snipcart's cart could not be read:", error);
      return new Set();
    }
  },

  addItems: async (items: CommerceItemInput[]): Promise<boolean> => {
    const api = await waitForApi();
    if (!api) return false;
    try {
      await api.api.cart.items.add(...items.map(toSnipcartItem));
      return true;
    } catch (error) {
      console.warn("Snipcart could not add the items:", error);
      return false;
    }
  },

  removeItems: async (ids: string[]): Promise<boolean> => {
    const api = await waitForApi();
    if (!api) return false;
    try {
      const items = api.store.getState().cart.items.items;
      for (const item of items) {
        if (!ids.includes(item.id)) continue;
        await api.api.cart.items.remove({ uniqueId: item.uniqueId });
      }
      return true;
    } catch (error) {
      console.warn("Snipcart could not remove the items:", error);
      return false;
    }
  },
};

export default adapter;
