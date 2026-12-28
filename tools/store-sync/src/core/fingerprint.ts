import type { Item, Prints } from "./types.ts";

export const TEMPLATE_VERSION = 1;

export interface IndexEntry {
	name: string;
	bytes: number;
	crc32: number;
}

export interface FilePrints {
	file: string;
	images: string[];
}

export const hashText = (text: string) => new Bun.CryptoHasher("sha256").update(text).digest("hex");

export const zipPrint = (entries: readonly IndexEntry[]) =>
	hashText(JSON.stringify(entries.map((e) => [e.name, e.bytes, e.crc32]).sort((a, b) => (String(a) < String(b) ? -1 : 1))));

export const priceText = (price: number) => price.toFixed(2);

export const printsOf = (item: Item, files: FilePrints): Prints => {
	const { price, file, images, ...words } = item;
	const made = images === undefined;
	return {
		source: files.file,
		image: made ? hashText(JSON.stringify([TEMPLATE_VERSION, item.title, item.text, item.contents])) : "",
		page: hashText(JSON.stringify([TEMPLATE_VERSION, words, files.images])),
		price: priceText(price),
	};
};
