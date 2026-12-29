import { mkdir, stat, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { parseArgs as parse } from "node:util";
import { pictureMaker } from "../images/pictures.ts";
import type { Item, Source } from "./core/types.ts";
import { SOURCES } from "./sources/index.ts";

const STORE = join(import.meta.dir, "..", "..", "..");
const OUT = join(STORE, "_gen", "worksheet-pictures");

export const parseImageArgs = (args: string[]) => {
	const { values, positionals } = parse({ args, allowPositionals: true, options: { only: { type: "string" } } });
	if (positionals.length !== 1 || positionals[0] !== "worksheets") throw new Error("use: bun run store:image worksheets [--only id]");
	return { only: values.only };
};

export interface PictureRun {
	source: Source;
	maker: { pack: (item: Item) => Promise<unknown> };
	outDir: string;
	only?: string;
}

const changedAt = (path: string) =>
	stat(path).then(
		(found) => found.mtimeMs,
		() => undefined,
	);

const upToDate = async (picture: string, zip: string) => {
	const made = await changedAt(picture);
	return made !== undefined && made >= ((await changedAt(zip)) ?? 0);
};

const pageOf = (names: string[]) => `<!doctype html><meta charset="utf-8"><title>Worksheet pictures</title>
<style>body{display:flex;flex-wrap:wrap;gap:8px;margin:8px;font:12px sans-serif;background:#ddd}figure{margin:0;width:270px}img{width:100%;display:block}</style>
${names.map((name) => `<figure><a href="${name}"><img src="${name}" loading="lazy" alt=""></a><figcaption>${name}</figcaption></figure>`).join("\n")}
`;

export const makePictures = async ({ source, maker, outDir, only }: PictureRun) => {
	const failed: Array<{ id: string; reason: string }> = [];
	const present: string[] = [];
	let seen = 0;
	let made = 0;
	await mkdir(outDir, { recursive: true });
	for await (const item of source.list()) {
		if (only !== undefined && item.id !== only) continue;
		seen += 1;
		const name = `${item.id}-header.webp`;
		if (only === undefined && (await upToDate(join(outDir, name), item.file))) {
			present.push(name);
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
	return { made, kept: present.length - made, failed };
};

const main = async () => {
	const { only } = parseImageArgs(process.argv.slice(2));
	const maker = pictureMaker(OUT);
	try {
		const { made, kept, failed } = await makePictures({ source: SOURCES.worksheets!(STORE), maker, outDir: OUT, only });
		for (const { id, reason } of failed) console.error(`FAILED ${id}: ${reason}`);
		console.log(`made: ${made}, already there: ${kept}, failed: ${failed.length}`);
		if (only === undefined) console.log(join(OUT, "index.html"));
		else if (failed.length === 0) console.log(join(OUT, `${only}-header.webp`));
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
