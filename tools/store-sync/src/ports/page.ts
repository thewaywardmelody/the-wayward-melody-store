import { copyFile, mkdir, readFile, writeFile } from "node:fs/promises";
import { basename, extname, join } from "node:path";
import type { Item } from "../core/types.ts";

export interface Pages {
	write(item: Item, images: string[], madeBefore: boolean): Promise<"written" | "owner">;
	publish(item: Item): Promise<void>;
	isPublished(item: Item): Promise<boolean>;
}

const FRONTMATTER = /^---\r?\n[\s\S]*?\r?\n---/;
const GENERATED = /^generated: true\r?$/m;

const headOf = (page: string) => page.match(FRONTMATTER)?.[0] ?? "";

const lineOf = (head: string, key: string) => head.match(new RegExp(`^${key}: ([^\\r\\n]*)`, "m"))?.[1];

const setLine = (page: string, key: string, value: string) => {
	const head = headOf(page);
	return page.replace(head, () => head.replace(new RegExp(`^${key}: [^\\r\\n]*`, "m"), () => `${key}: ${value}`));
};

const languageOf = ([first = "en", ...more]: string[]) => (more.length === 0 ? first : [first, ...more]);

export const renderPage = (item: Item, images: string[], old: string | null, today: string) => {
	const head = headOf(old ?? "");
	const date = lineOf(head, "date") ?? today;
	const fields: Array<[string, string]> = [
		["type", JSON.stringify("product")],
		["title", JSON.stringify(item.title)],
		["id", JSON.stringify(item.id)],
		["date", date],
		["price", String(item.price)],
		["image", JSON.stringify(images.map((path) => basename(path)))],
		["description", JSON.stringify(item.text.split("\n\n")[0])],
		["contents", JSON.stringify(item.contents)],
		["level", String(item.level)],
		["language", JSON.stringify(languageOf(item.languages))],
		["subject", JSON.stringify(item.subject)],
		["categories", JSON.stringify(item.topics)],
		["charm", JSON.stringify(item.charm ?? "")],
		["file", JSON.stringify(`${item.id}${extname(item.file)}`)],
		["metaTitle", JSON.stringify(item.searchTitle)],
		["ai", lineOf(head, "ai") ?? "null"],
		["draft", lineOf(head, "draft") ?? "true"],
		["generated", "true"],
	];
	return `---\n${fields.map(([key, value]) => `${key}: ${value}`).join("\n")}\n---\n\n${item.text}\n`;
};

const isoToday = () => new Date().toISOString().slice(0, 10);

export const hugoPages = (contentDir: string, today: () => string = isoToday): Pages => {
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
			await save(item, renderPage(item, images, old, today()));
			return "written";
		},
		publish: async (item) => {
			const old = await read(item);
			if (old === null || !GENERATED.test(headOf(old))) return;
			await save(item, setLine(old, "draft", "false"));
		},
		isPublished: async (item) => lineOf(headOf((await read(item)) ?? ""), "draft") === "false",
	};
};
