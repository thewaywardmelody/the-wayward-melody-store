import type { CommerceAdapter, CommerceItemInput } from "./types";
import snipcart from "./providers/snipcart";

// Provider registry (M13, ADR 0020). Adding a provider is one import and one
// entry, plus its template folder; no page script or product template changes.
const ADAPTERS: Record<string, CommerceAdapter> = { snipcart };

const activeAdapter = (): CommerceAdapter | null => {
  const name = document.documentElement.dataset.commerceProvider ?? "";
  return Object.prototype.hasOwnProperty.call(ADAPTERS, name) ? ADAPTERS[name] : null;
};

export const getCommerceAdapter = activeAdapter;

export const getCartItemIds = (): Set<string> => activeAdapter()?.cartItemIds() ?? new Set();

export const addItemsToCart = async (items: CommerceItemInput[]): Promise<boolean> => {
  const adapter = activeAdapter();
  if (!adapter || items.length === 0) return false;
  return adapter.addItems(items);
};

export const removeItemsFromCart = async (ids: string[]): Promise<boolean> => {
  const adapter = activeAdapter();
  if (!adapter || ids.length === 0) return false;
  return adapter.removeItems(ids);
};
