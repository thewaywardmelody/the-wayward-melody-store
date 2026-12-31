import { existsSync } from "node:fs";
import { mkdir, readFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { basename, dirname, join } from "node:path";
import { hashText } from "../../core/fingerprint.ts";
import type { Item } from "../../core/types.ts";
import { zipOf } from "../../ports/zip-write.ts";

const PRICE_EUR = 100;

const built = async (repo: string, parts: Item[]) => {
	const file = join(tmpdir(), "tww-store-sync", hashText(repo).slice(0, 12), "peerful-all-packs.zip");
	const missing = parts.find((part) => !existsSync(part.file));
	if (missing) return { file, blocked: `${basename(missing.file)} is missing: run bun run packs:build in sites/personal/peerful` };
	const files: Record<string, Uint8Array> = {};
	for (const part of parts) files[basename(part.file)] = await readFile(part.file);
	await mkdir(dirname(file), { recursive: true });
	await zipOf(file, files);
	return { file, blocked: undefined };
};

export const bundleOf = async (repo: string, parts: Item[]): Promise<Item> => {
	const { file, blocked } = await built(repo, parts);
	const languages = [...new Set(parts.flatMap((part) => part.languages))];
	const count = parts.length;
	return {
		id: "peerful-all-packs",
		title: "All Peerful packs",
		searchTitle: "All Peerful party game content packs in one bundle",
		text: `Every Peerful content pack in one download: ${count} packs for the party games on Peerful.\n\n**How to use it:** unzip the download. In a game, choose Content packs and pick the .peerful file for that game.`,
		contents: [`${count} content packs`, "One .peerful file per pack", "Cheaper than buying them one by one"],
		price: PRICE_EUR,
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
