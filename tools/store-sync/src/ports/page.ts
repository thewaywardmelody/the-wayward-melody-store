import { copyFile, mkdir, readFile, writeFile } from "node:fs/promises";
import { basename, join } from "node:path";
import type { Item } from "../core/types.ts";

export interface Pages {
	write(item: Item, images: string[], madeBefore: boolean): Promise<"written" | "owner">;
	publish(item: Item): Promise<void>;
}

const FRONTMATTER = /^---\r?\n[\s\S]*?\r?\n---/;
const GENERATED = /^generated: true\r?$/m;

const headOf = (page: string) => page.match(FRONTMATTER)?.[0] ?? "";

const lineOf = (head: string, key: string) => head.match(new RegExp(`^${key}: ([^\\r\\n]*)`, "m"))?.[1];

const setLine = (page: string, key: string, value: string) => {
	const head = headOf(page);
	return page.replace(head, () => head.replace(new RegExp(`^${key}: [^\\r\\n]*`, "m"), () => `${key}: ${value}`));
};

export const renderPage = (item: Item, images: string[], old: string | null) => {
	const head = headOf(old ?? "");
	const date = lineOf(head, "date");
	const fields: Array<[string, string]> = [
		["type", JSON.stringify("product")],
		["title", JSON.stringify(item.title)],
		["id", JSON.stringify(item.id)],
		...(date === undefined ? [] : [["date", date] as [string, string]]),
		["price", String(item.price)],
		["image", JSON.stringify(images.map((path) => basename(path)))],
		["description", JSON.stringify(item.text.split("\n\n")[0])],
		["contents", JSON.stringify(item.contents)],
		["level", String(item.level)],
		["language", JSON.stringify(item.languages[0] ?? "en")],
		["subject", JSON.stringify(item.subject)],
		["spell", JSON.stringify(item.topics[0] ?? "")],
		["draft", lineOf(head, "draft") ?? "true"],
		["generated", "true"],
	];
	return `---\n${fields.map(([key, value]) => `${key}: ${value}`).join("\n")}\n---\n\n${item.text}\n`;
};

export const hugoPages = (contentDir: string): Pages => {
	const folderOf = (item: Item) => join(contentDir, ...item.shelf.split("/"), item.id);
	const read = (item: Item) =>
		readFile(join(folderOf(item), "index.md"), "utf8").catch((error) => {
			if (error.code === "ENOENT") return null;
			throw error;
		});
	const save = (item: Item, text: string) => writeFile(join(folderOf(item), "index.md"), text);

	return {
		write: async (item, images, madeBefore) => {
			const old = await read(item);
			const owned = old !== null && !GENERATED.test(headOf(old));
			if (owned && !madeBefore) throw new Error("a page with this name exists and store-sync did not make it");
			if (owned) {
				await save(item, setLine(old, "price", String(item.price)));
				return "owner";
			}
			await mkdir(folderOf(item), { recursive: true });
			for (const path of images) await copyFile(path, join(folderOf(item), basename(path)));
			await save(item, renderPage(item, images, old));
			return "written";
		},
		publish: async (item) => {
			const old = await read(item);
			if (old === null || !GENERATED.test(headOf(old))) return;
			await save(item, setLine(old, "draft", "false"));
		},
	};
};
