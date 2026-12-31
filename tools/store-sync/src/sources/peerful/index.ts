import { existsSync } from "node:fs";
import { readFile, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { titleCased } from "../../../images/pack.ts";
import type { Item, Source } from "../../core/types.ts";
import { bundleOf } from "./bundle.ts";
import { packPrint } from "./files.ts";
import { type Game, gameFinder } from "./games.ts";
import { contentsOf, joined, languagesOf, type Locale, type Manifest, priceOf, textOf } from "./words.ts";

const SHELF = "gamiverses/themed/peerful";
const LEVEL = 4;
const SHOP_URL = /("shop"\s*:\s*\{[^}]*?"url"\s*:\s*)"[^"]*"/;

const readJson = async (path: string) => JSON.parse(await readFile(path, "utf8"));

const dataOf = async (source: string, locale: Locale) => {
	const shared = [...new Bun.Glob("data/*.json").scanSync(source)].sort();
	const read = await Promise.all(shared.map((path) => readJson(join(source, path))));
	return Object.assign({}, ...read, locale, locale.data);
};

const blockedBy = (manifest: Manifest, locale: Locale, file: string) => {
	if (!existsSync(file)) return "its .peerful file is missing: run bun run packs:build in sites/personal/peerful";
	if (!locale.summary || !locale.description) return "locales/en-us.json needs a summary and a description";
	if (Number.isNaN(priceOf(manifest))) return 'pack.json has no shop.price like "€12", so it is not sold ("€0" gives it away)';
	return undefined;
};

const itemOf = async (repo: string, path: string, findGame: (mode: string) => Promise<Game>): Promise<Item> => {
	const source = join(repo, path, "..");
	const folder = path.split(/[\\/]/)[1]!;
	const manifest: Manifest = await readJson(join(repo, path));
	const locale: Locale = await readJson(join(source, "locales", "en-us.json")).catch(() => ({}));
	const games = await Promise.all((manifest.modes ?? Object.keys(manifest.expansions ?? {})).map(findGame));
	const titles = games.map((game) => game.title);
	const label = titles.length > 2 ? titleCased(folder.replaceAll("-", " ")) : joined(titles);
	const name = manifest.name["en-us"]!;
	const file = join(repo, "packs", "deliverables", folder, `${manifest.id}.peerful`);
	const blocked = blockedBy(manifest, locale, file);
	const art = games.find((game) => game.banner !== undefined)?.banner;
	const accent = manifest.shop?.accent;
	return {
		id: `peerful-${folder}-${manifest.id}`,
		title: `${name}: ${label} pack`,
		searchTitle: `${name}: content pack for ${label} on Peerful`,
		text: textOf(manifest, locale, titles),
		contents: contentsOf(manifest, await dataOf(source, locale)),
		price: priceOf(manifest),
		shelf: SHELF,
		level: LEVEL,
		subject: "social",
		topics: [],
		ai: [],
		languages: languagesOf(manifest),
		charm: "peerful-game",
		tag: "Peerful",
		file,
		print: () => packPrint(file),
		...(art === undefined ? {} : { art }),
		...(accent === undefined ? {} : { accent }),
		...(blocked === undefined ? {} : { blocked }),
	};
};

export const peerful = (repo: string): Source => {
	const manifests = new Map<string, string>();
	return {
		id: "peerful",
		async *list() {
			const findGame = gameFinder(repo);
			const items: Item[] = [];
			const paths = [...new Bun.Glob("packs/*/*/pack.json").scanSync(repo)].map((path) => path.replaceAll("\\", "/")).sort();
			for (const path of paths) {
				const item = await itemOf(repo, path, findGame);
				manifests.set(item.id, join(repo, path));
				items.push(item);
				yield item;
			}
			if (items.length > 0) yield await bundleOf(repo, items);
		},
		async link(item, url, write) {
			const path = manifests.get(item.id);
			if (path === undefined) return null;
			const old = await readFile(path, "utf8");
			if (!SHOP_URL.test(old)) throw new Error(`${path} has no shop.url to fill in`);
			const next = old.replace(SHOP_URL, (_, start) => `${start}${JSON.stringify(url)}`);
			if (next === old) return "same";
			if (write) await writeFile(path, next);
			return "written";
		},
	};
};
