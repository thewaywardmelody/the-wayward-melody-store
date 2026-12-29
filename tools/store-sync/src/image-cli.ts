import { mkdir, stat, writeFile } from "node:fs/promises";
import { constants, setPriority } from "node:os";
import { join } from "node:path";
import { parseArgs as parse } from "node:util";
import { picturesFrom } from "../images/inside/list.ts";
import { PACK_SOURCES } from "../images/pack.ts";
import { pictureMaker } from "../images/pictures.ts";
import type { Item, Source } from "./core/types.ts";
import { SOURCES } from "./sources/index.ts";

const STORE = join(import.meta.dir, "..", "..", "..");
const OUT = join(STORE, "_gen", "worksheet-pictures");

export const parseImageArgs = (args: string[]) => {
	const { values, positionals } = parse({ args, allowPositionals: true, options: { only: { type: "string" }, limit: { type: "string" }, pictures: { type: "string" } } });
	if (positionals.length !== 1 || positionals[0] !== "worksheets") throw new Error("use: bun run store:image worksheets [--only id] [--limit n] [--pictures a,b]");
	const limit = values.limit === undefined ? undefined : Number(values.limit);
	if (limit !== undefined && !(Number.isInteger(limit) && limit > 0)) throw new Error("--limit needs a whole number above 0");
	return {
		...(values.only === undefined ? {} : { only: values.only }),
		...(limit === undefined ? {} : { limit }),
		...(values.pictures === undefined ? {} : { pictures: picturesFrom(values.pictures) }),
	};
};

export interface PictureRun {
	source: Source;
	maker: { pack: (item: Item) => Promise<unknown> };
	outDir: string;
	only?: string;
	limit?: number;
	template?: string[];
}

const changedAt = (path: string) =>
	stat(path).then(
		(found) => found.mtimeMs,
		() => undefined,
	);

const upToDate = async (picture: string, inputs: string[]) => {
	const made = await changedAt(picture);
	if (made === undefined) return false;
	const changes = await Promise.all(inputs.map(changedAt));
	return changes.every((changed) => made >= (changed ?? 0));
};

const pageOf = (names: string[]) => `<!doctype html><meta charset="utf-8"><title>Worksheet pictures</title>
<style>body{display:flex;flex-wrap:wrap;gap:8px;margin:8px;font:12px sans-serif;background:#ddd}figure{margin:0;width:270px}img{width:100%;display:block}</style>
${names.map((name) => `<figure><a href="${name}"><img src="${name}" loading="lazy" alt=""></a><figcaption>${name}</figcaption></figure>`).join("\n")}
`;

export const makePictures = async ({ source, maker, outDir, only, limit = Infinity, template = [] }: PictureRun) => {
	const failed: Array<{ id: string; reason: string }> = [];
	const present: string[] = [];
	let seen = 0;
	let made = 0;
	let waiting = 0;
	await mkdir(outDir, { recursive: true });
	for await (const item of source.list()) {
		if (only !== undefined && item.id !== only) continue;
		seen += 1;
		const name = `${item.id}-header.webp`;
		if (only === undefined && (await upToDate(join(outDir, name), [item.file, ...template]))) {
			present.push(name);
			continue;
		}
		if (made + failed.length >= limit) {
			waiting += 1;
			continue;
		}
		try {
			await maker.pack(item);
			present.push(name);
			made += 1;
		} catch (error) {
			failed.push({ id: item.id, reason: error instanceof Error ? error.message : String(error) });
		}
	}
	if (only !== undefined && seen === 0) throw new Error(`no product has the id "${only}"`);
	if (only === undefined) await writeFile(join(outDir, "index.html"), pageOf(present));
	return { made, kept: present.length - made, waiting, failed };
};

const main = async () => {
	const { only, limit, pictures } = parseImageArgs(process.argv.slice(2));
	setPriority(constants.priority.PRIORITY_BELOW_NORMAL);
	const maker = pictureMaker(OUT);
	const written: string[] = [];
	const all = { pack: async (item: Item) => written.push(...(await maker.make(item, pictures))) };
	try {
		const { made, kept, waiting, failed } = await makePictures({ source: SOURCES.worksheets!(STORE), maker: all, outDir: OUT, only, limit, template: PACK_SOURCES });
		for (const { id, reason } of failed) console.error(`FAILED ${id}: ${reason}`);
		console.log(`made: ${made}, already there: ${kept}, still to make: ${waiting}, failed: ${failed.length}`);
		if (only === undefined) console.log(join(OUT, "index.html"));
		else for (const path of written) console.log(path);
		if (failed.length > 0) process.exitCode = 1;
	} finally {
		await maker.close();
	}
};

if (import.meta.main)
	await main().catch((error) => {
		console.error(error instanceof Error ? error.message : String(error));
		process.exitCode = 1;
	});
