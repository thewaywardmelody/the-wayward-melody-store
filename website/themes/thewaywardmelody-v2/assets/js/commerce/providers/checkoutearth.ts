import type { CommerceAdapter, CommerceItemInput } from "../types";

interface CheckoutEarthApi {
  cart: {
    add: (item: Record<string, unknown>) => Promise<unknown>;
    remove: (id: string) => Promise<unknown>;
    get: () => Promise<{ lines: { id: string; slug?: string }[] }>;
  };
}

const getApi = (): CheckoutEarthApi | null =>
  (window as unknown as { CheckoutEarth?: CheckoutEarthApi }).CheckoutEarth ?? null;

const toCartItem = (item: CommerceItemInput): Record<string, unknown> => ({
  id: item.id,
  quantity: item.quantity,
  claim: { name: item.name, price: item.price, url: new URL(item.url, window.location.href).href },
});

const withApi = async (action: (api: CheckoutEarthApi) => Promise<unknown>): Promise<boolean> => {
  const api = getApi();
  if (!api) return false;
  try {
    await action(api);
    return true;
  } catch (error) {
    console.warn("The basket could not be changed:", error);
    return false;
  }
};

const adapter: CommerceAdapter = {
  name: "checkoutearth",

  ready: async (): Promise<boolean> => getApi() !== null,

  cartItemIds: async (): Promise<Set<string>> => {
    try {
      const lines = (await getApi()?.cart.get())?.lines ?? [];
      return new Set(lines.flatMap((line) => (line.slug ? [line.id, line.slug] : [line.id])));
    } catch (error) {
      console.warn("The basket could not be read:", error);
      return new Set();
    }
  },

  addItems: (items: CommerceItemInput[]): Promise<boolean> =>
    withApi((api) => Promise.all(items.map((item) => api.cart.add(toCartItem(item))))),

  removeItems: (ids: string[]): Promise<boolean> =>
    withApi((api) => Promise.all(ids.map((id) => api.cart.remove(id)))),
};

export default adapter;
