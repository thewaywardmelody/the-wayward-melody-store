import type { Item } from "../core/types.ts";

export interface Images {
	make(item: Item): Promise<string[]>;
}

export const noImages: Images = {
	make: async () => {
		throw new Error("this product has no pictures and nothing was given to make them");
	},
};
