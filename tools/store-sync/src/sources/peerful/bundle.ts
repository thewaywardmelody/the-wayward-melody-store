import { existsSync } from "node:fs";
import { basename, join } from "node:path";
import { hashText } from "../../core/fingerprint.ts";
import type { Item } from "../../core/types.ts";
import { holdsExactly } from "./files.ts";

const SHARE_OF_PARTS = 0.5;
const MOST_EUR = 399.95;

const priceFor = (parts: Item[]) => {
	const sum = parts.reduce((total, part) => total + (part.price || 0), 0);
	return Math.min(Math.floor(sum * SHARE_OF_PARTS) + 0.95, MOST_EUR);
};

const staleReason = async (file: string, parts: Item[]) => {
	const files = new Map(parts.map((part) => [basename(part.file), part.file]));
	const complete = existsSync(file) && parts.every((part) => existsSync(part.file));
	if (complete && (await holdsExactly(file, files))) return undefined;
	return `${basename(file)} is missing or older than the packs: run bun run packs:build in Peerful Project`;
};

export const bundleOf = async (repo: string, parts: Item[]): Promise<Item> => {
	const file = join(repo, "packs", "deliverables", "peerful-all-packs.zip");
	const blocked = await staleReason(file, parts);
	const languages = [...new Set(parts.flatMap((part) => part.languages))];
	const count = parts.length;
	return {
		id: "peerful-all-packs",
		title: "All Peerful packs",
		searchTitle: "All Peerful party game content packs in one bundle",
		text: `Every Peerful content pack in one download: ${count} packs for the party games on Peerful.\n\n**How to use it:** unzip the download. In a game, choose Content packs and pick the .peerful file for that game.`,
		contents: [`${count} content packs`, "One .peerful file per pack", "Cheaper than buying them one by one"],
		price: priceFor(parts),
		shelf: parts[0]!.shelf,
		level: parts[0]!.level,
		subject: parts[0]!.subject,
		topics: [],
		ai: [],
		languages,
		charm: "peerful-game",
		tag: "Peerful",
		file,
		contains: parts.map((part) => part.id),
		print: async () => hashText(JSON.stringify(await Promise.all(parts.map((part) => part.print!())))),
		...(blocked === undefined ? {} : { blocked }),
	};
};
