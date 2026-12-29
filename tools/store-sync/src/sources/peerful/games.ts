import { readFile } from "node:fs/promises";
import { join } from "node:path";

export interface Game {
	title: string;
	banner?: string;
}

const gameOf = async (folder: string): Promise<Game> => {
	const locale: Record<string, string> = JSON.parse(await readFile(join(folder, "locales", "en-us.json"), "utf8"));
	const key = Object.keys(locale)
		.filter((name) => name.endsWith("_TITLE"))
		.sort((a, b) => a.length - b.length)[0];
	if (key === undefined) throw new Error(`${folder} has no title in locales/en-us.json`);
	const banner = [...new Bun.Glob("banner.{gif,svg,png,webp,jpg}").scanSync(join(folder, "assets"))].sort()[0];
	const title = locale[key]!;
	return banner === undefined ? { title } : { title, banner: join(folder, "assets", banner) };
};

export const gameFinder = (repo: string) => {
	const found = new Map<string, Promise<Game>>();
	return (mode: string) => {
		const path = [...new Bun.Glob(`collections/*/games/${mode}/locales/en-us.json`).scanSync(repo)][0];
		if (path === undefined) throw new Error(`there is no game "${mode}" in ${repo}`);
		if (!found.has(mode)) found.set(mode, gameOf(join(repo, path, "..", "..")));
		return found.get(mode)!;
	};
};
