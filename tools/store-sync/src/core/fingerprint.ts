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
	art?: string;
}

export const hashText = (text: string) => new Bun.CryptoHasher("sha256").update(text).digest("hex");

const checksum = (entry: IndexEntry, unstable?: string) => (unstable !== undefined && new RegExp(unstable).test(entry.name) ? 0 : entry.crc32);

export const zipPrint = (entries: readonly IndexEntry[], unstable?: string) =>
	hashText(JSON.stringify(entries.map((e) => [e.name, e.bytes, checksum(e, unstable)]).sort((a, b) => (String(a) < String(b) ? -1 : 1))));

export const priceText = (price: number) => price.toFixed(2);

export const printsOf = (item: Item, files: FilePrints): Prints => {
	const { price, file, images, unstable, art, print, blocked, ...words } = item;
	const made = images === undefined;
	return {
		source: files.file,
		image: made ? hashText(JSON.stringify([TEMPLATE_VERSION, item.title, item.text, item.contents, item.charm, item.level, ...(files.art === undefined ? [] : [files.art, item.accent, item.tag])])) : "",
		page: hashText(JSON.stringify([TEMPLATE_VERSION, words, files.images])),
		price: priceText(price),
	};
};
