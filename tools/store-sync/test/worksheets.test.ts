import { beforeEach, describe, expect, test } from "bun:test";
import { readFile, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { run, type RunOptions } from "../src/core/run.ts";
import type { Item } from "../src/core/types.ts";
import { filePrints } from "../src/ports/files.ts";
import { hugoPages } from "../src/ports/page.ts";
import { worksheets } from "../src/sources/worksheets/index.ts";
import { describePrefix, levelOf } from "../src/sources/worksheets/names.ts";
import { fakeStore, tempDir } from "./helpers.ts";
import { deliverables, type PackShape } from "./pack-fixtures.ts";

const LEVELS = join(import.meta.dir, "..", "..", "..", "website", "data", "levels.json");
let dir = "";

beforeEach(async () => {
	dir = await tempDir();
});

const itemsOf = async (folder: string) => {
	const items: Item[] = [];
	for await (const item of worksheets(folder, LEVELS).list()) items.push(item);
	return items;
};

const one = async (shape: PackShape = {}, alias = "MATH_7_PERCENTAGES", name = "pack") =>
	(await itemsOf(await deliverables(join(dir, name), [alias], shape)))[0]!;

const firstLines = (item: Item) => item.text.split("\n\n")[0]!;

describe("names", () => {
	test("all ten prefixes have a subject and a shelf", () => {
		for (const prefix of ["ARTS", "BIO", "CHEM", "EARTH", "LANGUAGE", "MATH", "PHYS", "SCIENCE", "SS", "TECH"]) {
			const known = describePrefix(`${prefix}_1_THING`);
			expect(known.subject).toMatch(/^(language|mathematics|science|skills|world)$/);
			expect(known.folder).toMatch(/^[a-z]+$/);
		}
	});

	test("an unknown prefix fails", async () => {
		expect(() => describePrefix("COOKING_1_SOUP")).toThrow("COOKING");
		await expect(one({}, "COOKING_1_SOUP")).rejects.toThrow("COOKING");
	});

	test("a grade becomes the store level of its lowest grade", async () => {
		const levels = JSON.parse(await readFile(LEVELS, "utf8"));
		const found = ["Kindergarten", "Grades K–12", "Grades 1–2", "Grade 3", "Grades 5–6", "Grade 7", "University"].map((band) => levelOf(band, levels));
		expect(found).toEqual([2, 2, 3, 4, 5, 6, 6]);
	});
});

describe("worksheet source", () => {
	test("makes a product with a searchable title, level, subject and shelf", async () => {
		const item = await one();
		expect(item).toMatchObject({
			id: "math-7-percentages-worksheet",
			title: "Percentages worksheet maker, Grade 7",
			searchTitle: "Percentages worksheet, Grade 7, with answer key",
			price: 12.95,
			level: 6,
			subject: "mathematics",
			shelf: "teachers/level-6/maths",
			topics: ["percentages"],
			languages: ["en", "de", "es", "fr", "nl"],
			charm: "lesson-material",
		});
		expect(item.images).toBeUndefined();
		expect(item.text).toContain("Find the tax and the tip.");
		expect(item.text).not.toContain("MATH_7");
		expect(item.text).not.toContain("A ready-to-use practice worksheet");
	});

	test("says what the pack can do", async () => {
		const item = await one();
		for (const claim of ["print", "new versions", "classroom screen", "answer on screen", "grade", "Offline", "Dutch", "without an account"])
			expect(firstLines(item)).toContain(claim);
		expect(item.text).toContain("US Letter");
		expect(item.text).toContain("A4");
	});

	test("claims nothing the pack cannot do", async () => {
		const item = await one({ answerKey: false, seeds: false, codes: ["en"], library: "@page { size: A4; }" });
		for (const claim of ["answer key", "new versions", "classroom screen", "answer on screen", "grade what", "Dutch", "US Letter, print from"])
			expect(item.text).not.toContain(claim);
		expect(item.searchTitle).toBe("Percentages worksheet, Grade 7");
		expect(item.text).not.toContain("Regenerate");
		expect(item.text).not.toContain("Present it");
		expect(item.text).not.toContain("Taking mode");
	});

	test("a pack without a description in marketing.md fails", async () => {
		const folder = await deliverables(join(dir, "pack"), ["MATH_7_PERCENTAGES"]);
		await writeFile(join(folder, "marketing.md"), "# nothing");
		await expect(itemsOf(folder)).rejects.toThrow("MATH_7_PERCENTAGES");
	});

	test("a new PDF date keeps the fingerprint, a new question does not", async () => {
		const first = await filePrints(await one({}, "MATH_7_PERCENTAGES", "a"));
		const again = await filePrints(await one({ pdfDate: "20270101121212" }, "MATH_7_PERCENTAGES", "b"));
		const other = await filePrints(await one({ title: "Changed" }, "MATH_7_PERCENTAGES", "c"));
		expect(again.file).toBe(first.file);
		expect(other.file).not.toBe(first.file);
	});

	test("writes the fields the theme reads", async () => {
		const item = await one();
		const pages = hugoPages(join(dir, "content"), () => "2026-12-28");
		await pages.write(item, [], false);
		const page = await readFile(join(dir, "content", item.shelf, item.id, "index.md"), "utf8");
		for (const line of [
			'metaTitle: "Percentages worksheet, Grade 7, with answer key"',
			'file: "math-7-percentages-worksheet.zip"',
			'categories: ["percentages"]',
			'charm: "lesson-material"',
			'language: ["en","de","es","fr","nl"]',
			"date: 2026-12-28",
			"draft: true",
		])
			expect(page).toContain(`\n${line}\n`);
		expect(page).not.toContain("\nspell:");
	});

	test("after a sync with pictures, a dry run shows no changes", async () => {
		const folder = await deliverables(join(dir, "pack"), ["MATH_7_PERCENTAGES", "ARTS_K_ART"]);
		const picture = join(dir, "p.webp");
		await writeFile(picture, "picture");
		const options: RunOptions = {
			source: worksheets(folder, LEVELS),
			api: fakeStore().api,
			pages: hugoPages(join(dir, "content")),
			images: { make: async () => [picture] },
			ledgerDir: join(dir, "ledger"),
			now: () => "2026-12-28",
		};
		expect((await run({ ...options, dryRun: false })).failed).toEqual([]);
		const after = await run(options);
		expect(after.actions.map((a) => a.do)).toEqual(["none", "none"]);
	});
});
