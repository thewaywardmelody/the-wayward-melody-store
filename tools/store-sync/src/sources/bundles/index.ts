import { existsSync } from "node:fs";
import { readFile } from "node:fs/promises";
import { join } from "node:path";
import type { Ai, Item, Source } from "../../core/types.ts";

const aiOf = (use: string): Ai[number] => {
	const [part = "", amount = "some"] = use.split(/\s+/);
	return { part, amount: amount === "most" ? "most" : "some" };
};

const imagesOf = (folder: string, id: string) => {
	const header = `${id}-header.webp`;
	const rest = [...new Bun.Glob(`${id}-[0-9]*.webp`).scanSync(folder)].sort((a, b) => a.localeCompare(b, "en", { numeric: true }));
	return [header, ...rest].map((name) => join(folder, name)).filter((path) => existsSync(path));
};

const itemOf = async (folder: string): Promise<Item | null> => {
	const bundle = JSON.parse(await readFile(join(folder, "bundle.json"), "utf8"));
	if (bundle.store === undefined) return null;
	const { id, title, summary, topics, languages } = bundle;
	const { price, contents, shelf, level, subject } = bundle.store;
	return {
		id,
		title,
		searchTitle: `${title}: printable quiz`,
		text: summary,
		contents,
		price,
		shelf,
		level,
		subject,
		topics,
		ai: bundle.ai.map(aiOf),
		languages,
		charm: "trivia-kit",
		file: join(folder, `${id}.zip`),
		images: imagesOf(folder, id),
	};
};

export const bundles = (outbox: string): Source => ({
	id: "bundles",
	async *list() {
		if (!existsSync(outbox)) return;
		for (const path of [...new Bun.Glob("*/bundle.json").scanSync(outbox)].sort()) {
			const item = await itemOf(join(outbox, path, ".."));
			if (item !== null) yield item;
		}
	},
});
