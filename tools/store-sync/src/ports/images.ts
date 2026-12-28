import type { Item } from "../core/types.ts";

export interface Images {
	make(item: Item): Promise<string[]>;
}

export const noImages: Images = {
	make: async () => {
		throw new Error("this product has no pictures and the picture maker is not built yet (task P2-01)");
	},
};
