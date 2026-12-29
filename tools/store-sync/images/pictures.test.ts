import { afterAll, describe, expect, test } from "bun:test";
import { readFile } from "node:fs/promises";
import { basename, join } from "node:path";
import { run } from "../src/core/run.ts";
import type { Item } from "../src/core/types.ts";
import { hugoPages } from "../src/ports/page.ts";
import { fakeStore, sourceOf, tempDir } from "../test/helpers.ts";
import { fullZip } from "./inside/tool-fixtures.ts";
import { pictureMaker } from "./pictures.ts";
import { wordsOf } from "./words.ts";

const LIMIT = 40_000;
const PACK_LIMIT = 150_000;
const WORKSHEET = ["header", "worksheet", "tool", "play", "language"].map((part) => `math-7-percent-worksheet-${part}.webp`);
const PAGE = join(import.meta.dir, "..", "..", "..", "website/content/puzzlepages/level-1/language/crossyllabi-pre-reader/crossyllabi-pre-reader-screenshot-1.webp");

const item = async (more: Partial<Item> = {}): Promise<Item> => ({
	id: "math-7-percent-worksheet",
	title: "Percent applications worksheet maker, Grade 7",
	searchTitle: "Percent applications worksheet",
	text: "Practice.",
	contents: ["Ready-made A4 worksheet (PDF)", "Answer key (PDF)", "Browser version of the worksheet", "Editable worksheet file"],
	price: 12.95,
	shelf: "teachers/level-4/maths",
	level: 4,
	subject: "mathematics",
	topics: ["percent"],
	ai: [],
	languages: ["en"],
	charm: "lesson-material",
	file: await fullZip(),
	...more,
});

const maker = pictureMaker(await tempDir());
const other = pictureMaker(await tempDir());
afterAll(async () => {
	await maker.close();
	await other.close();
});

const sizeOf = async (path: string) => {
	const bytes = await readFile(path);
	expect(bytes.toString("ascii", 8, 15)).toBe("WEBPVP8");
	const extended = bytes.toString("ascii", 12, 16) === "VP8X";
	const width = extended ? bytes.readUIntLE(24, 3) + 1 : bytes.readUInt16LE(26) & 16383;
	const height = extended ? bytes.readUIntLE(27, 3) + 1 : bytes.readUInt16LE(28) & 16383;
	return [width, height, bytes.length] as const;
};

const fits = async (path: string) => {
	const pack = !path.endsWith("-contents.webp") && !path.endsWith("-page.webp");
	const [width, height, length] = await sizeOf(path);
	expect([width, height]).toEqual(pack ? [1080, 825] : [720, 550]);
	expect(length).toBeLessThanOrEqual(pack ? PACK_LIMIT : LIMIT);
};

const failureOf = (work: Promise<unknown>) =>
	work.then(
		() => "it did not fail",
		(error: Error) => error.message,
	);

describe("words on a picture", () => {
	test("a worksheet shows its topic, its kind and its grade", async () => {
		expect(wordsOf(await item())).toMatchObject({ heading: "Percent applications", kind: "Worksheet", tag: "Grade 7", theme: "teaching" });
	});

	test("another product shows its title and level", async () => {
		const words = wordsOf(await item({ title: "Cows & Effox", charm: "educational-puzzle", level: 1 }));
		expect(words).toMatchObject({ heading: "Cows & Effox", kind: "Puzzle", tag: "Level 1", theme: "puzzles" });
	});
});

describe("pictures", () => {
	test("a worksheet gets its banner and four pictures of what is inside", async () => {
		const made = await maker.make(await item());
		expect(made.map((path) => basename(path))).toEqual(WORKSHEET);
		for (const path of made) await fits(path);
	}, 60_000);

	test("another product keeps its cover and what-you-get picture", async () => {
		const made = await maker.make(await item({ charm: "educational-puzzle" }));
		expect(made.map((path) => basename(path))).toEqual(["math-7-percent-worksheet-header.webp", "math-7-percent-worksheet-contents.webp"]);
		const [width, height, length] = await sizeOf(made[0]!);
		expect([width, height]).toEqual([720, 550]);
		expect(length).toBeLessThanOrEqual(LIMIT);
	}, 60_000);

	test("a real page becomes a picture", async () => {
		const made = await maker.page(await item(), PAGE);
		expect(basename(made)).toBe("math-7-percent-worksheet-page.webp");
		await fits(made);
	}, 60_000);

	test("the same input gives the same picture", async () => {
		const [one, two] = [await maker.make(await item()), await other.make(await item())];
		for (const [at, path] of one.entries()) expect(await readFile(two[at]!)).toEqual(await readFile(path));
		expect(await readFile(await other.page(await item(), PAGE))).toEqual(await readFile(await maker.page(await item(), PAGE)));
	}, 60_000);

	test.each([
		["a title", { title: "Extraordinarily comprehensive interdisciplinary investigations into the circumstances surrounding photosynthesis and respiration" }],
		["a single word", { title: "Pneumonoultramicroscopicsilicovolcanoconiosis" }],
		["a contents list", { contents: Array.from({ length: 9 }, (_, n) => `Another thing in the box, number ${n}`) }],
	])("%s that is too long fails instead of being cut off", async (_, more) => {
		const message = await failureOf(maker.make(await item(more), ["worksheet", "contents"]));
		expect(message).toContain("math-7-percent-worksheet");
		for (const part of ["WHAT:", "WHY:", "HOW:"]) expect(message).toContain(part);
	}, 60_000);

	test("a sync puts the pictures on the page", async () => {
		const dir = await tempDir();
		const result = await run({
			source: sourceOf([await item()]),
			api: fakeStore().api,
			pages: hugoPages(join(dir, "content")),
			images: maker,
			ledgerDir: join(dir, "ledger"),
			now: () => "2026-12-28T00:00:00.000Z",
			dryRun: false,
		});
		expect(result.failed).toEqual([]);
		const page = await readFile(join(dir, "content", "teachers", "level-4", "maths", "math-7-percent-worksheet", "index.md"), "utf8");
		expect(page).toContain(`image: ${JSON.stringify(WORKSHEET)}`);
	}, 60_000);
});
