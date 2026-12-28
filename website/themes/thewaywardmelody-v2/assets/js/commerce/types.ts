// Provider-neutral commerce types (M13, ADR 0020). Page code and the provider
// adapters share these; nothing here names a provider.

export interface CommerceCustomField {
  name: string;
  type: string;
  value: string;
}

export interface CommerceItemInput {
  id: string;
  name: string;
  price: string;
  url: string;
  quantity: number;
  maxQuantity?: string;
  description?: string;
  image?: string;
  images?: string[];
  categories?: string[];
  shippable?: boolean;
  fileGuid?: string;
  sku?: string;
  platform?: string;
  shippingZones?: string[];
  weight?: string;
  width?: string;
  height?: string;
  length?: string;
}

export interface CommerceAdapter {
  readonly name: string;
  /** Resolves true once the provider's client API can be called. */
  ready(): Promise<boolean>;
  /** Item ids currently in the cart; empty when it cannot be read. */
  cartItemIds(): Promise<Set<string>>;
  /** Adds the items; resolves false when the provider refuses or is absent. */
  addItems(items: CommerceItemInput[]): Promise<boolean>;
  /** Removes every cart entry whose item id is listed. */
  removeItems(ids: string[]): Promise<boolean>;
}
