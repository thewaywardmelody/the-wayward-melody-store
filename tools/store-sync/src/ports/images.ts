import type { Item } from "../core/types.ts";

export interface Images {
	make(item: Item): Promise<string[]>;
}

export const PICTURES_LATER = "pictures come later, task P2-01";

export const noImages: Images = {
	make: async () => {
		throw new Error(`this product has no pictures yet: ${PICTURES_LATER}`);
	},
};
