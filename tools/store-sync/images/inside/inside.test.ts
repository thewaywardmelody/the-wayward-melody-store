import { afterAll, describe, expect, test } from "bun:test";
import { existsSync } from "node:fs";
import { readdir, readFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { basename, join } from "node:path";
import type { Item } from "../../src/core/types.ts";
import { parseImageArgs } from "../../src/image-cli.ts";
import { tempDir } from "../../test/helpers.ts";
import { pdfPainter } from "../pack.ts";
import { pictureMaker } from "../pictures.ts";
import { DEFAULT_PICTURES, otherLanguage, picturesFrom } from "./list.ts";
import { FOUR_PAGES, fullZip, KEY_PAGE, pagesPdf } from "./tool-fixtures.ts";

const out = await tempDir();
const maker = pictureMaker(out);
const painter = pdfPainter();
afterAll(async () => {
	await maker.close();
	await painter.close();
});

const item = async (id: string, file: string): Promise<Item> => ({
	id,
	title: "Percent applications worksheet maker, Grade 7",
	searchTitle: "Percent applications",
	text: "Practice.",
	contents: ["Answer key (PDF)"],
	price: 12.95,
	shelf: "teachers/level-4/maths",
	level: 4,
	subject: "mathematics",
	topics: [],
	ai: [],
	languages: ["en", "nl", "fr", "de", "es"],
	charm: "lesson-material",
	file,
});

const named = (paths: string[]) => paths.map((path) => basename(path, ".webp").replace(/^.*-worksheet-/, ""));

const sizeOf = (bytes: Buffer) => {
	const extended = bytes.toString("ascii", 12, 16) === "VP8X";
	const width = extended ? bytes.readUIntLE(24, 3) + 1 : bytes.readUInt16LE(26) & 16383;
	const height = extended ? bytes.readUIntLE(27, 3) + 1 : bytes.readUInt16LE(28) & 16383;
	return [width, height];
};

const leftovers = async () => (await readdir(tmpdir())).filter((name) => name.startsWith("store-sync-inside-")).length;

describe("which pictures", () => {
	test("the default is exactly four, in order", () => {
		expect(DEFAULT_PICTURES).toEqual(["worksheet", "tool", "play", "language"]);
		expect(picturesFrom(undefined)).toEqual(DEFAULT_PICTURES);
	});

	test("a list overrides the default, in the fixed order", () => {
		expect(picturesFrom("tool,worksheet,answers")).toEqual(["worksheet", "answers", "tool"]);
		expect(picturesFrom("contents")).toEqual(["contents"]);
		expect(parseImageArgs(["worksheets", "--only", "p1", "--pictures", "tool,answers"])).toEqual({ only: "p1", pictures: ["answers", "tool"] });
	});

	test("an unknown name gives the known names", () => {
		expect(() => picturesFrom("tool,answer")).toThrow(/WHAT:.*"answer".*WHY:.*HOW:.*worksheet, answers, tool, play, language, contents/);
	});

	test("the other language is stable and rotates per pack", () => {
		const all = ["English", "Dutch", "French", "German", "Spanish"];
		const ids = Array.from({ length: 24 }, (_, at) => `pack-${at}-worksheet`);
		const chosen = ids.map((id) => otherLanguage(id, all));
		expect(chosen).toEqual(ids.map((id) => otherLanguage(id, [...all].reverse())));
		expect(new Set(chosen)).toEqual(new Set(["Dutch", "German", "French", "Spanish"]));
		expect(otherLanguage("pack-1-worksheet", ["English", "French"])).toBe("French");
		expect(otherLanguage("pack-1-worksheet", ["English"])).toBeUndefined();
	});
});

describe("pages of the worksheet", () => {
	test("the later pages with most on them are chosen, never a nearly empty one or the banner's page", async () => {
		const found = await painter.later(Buffer.from(pagesPdf(FOUR_PAGES)));
		expect(found.map((page) => page.number)).toEqual([3, 2]);
	}, 30_000);

	test("the answer key is cut to what is on it, with a margin", async () => {
		const { width, height } = await painter.key(Buffer.from(pagesPdf(KEY_PAGE)));
		expect(width).toBeGreaterThan(515);
		expect(width).toBeLessThanOrEqual(595);
		expect(height).toBeLessThan(320);
	}, 30_000);
});

describe("what is in a pack", () => {
	test("banner and four pictures, small, from the ZIP, without leftovers", async () => {
		const before = await leftovers();
		const made = await maker.make(await item("full-worksheet", await fullZip()));
		expect(named(made)).toEqual(["header", "worksheet", "tool", "play", "language"]);
		for (const path of made.slice(1)) {
			const bytes = await readFile(path);
			expect(sizeOf(bytes)).toEqual([1080, 825]);
			expect(bytes.length).toBeLessThanOrEqual(150_000);
		}
		expect(await leftovers()).toBe(before);
	}, 60_000);

	test("another tool in the ZIP gives another picture", async () => {
		const [one, two] = [
			await maker.make(await item("blue-worksheet", await fullZip({ colour: "#1e6fd9" })), ["tool"]),
			await maker.make(await item("pink-worksheet", await fullZip({ colour: "#d91e8c" })), ["tool"]),
		];
		expect(await readFile(one[1]!)).not.toEqual(await readFile(two[1]!));
	}, 60_000);

	test("the optional pictures are made when asked", async () => {
		const made = await maker.make(await item("asked-worksheet", await fullZip()), picturesFrom("answers,contents"));
		expect(named(made)).toEqual(["header", "answers", "contents"]);
	}, 60_000);

	test("without answer key and Play part the others are still made", async () => {
		const made = await maker.make(await item("less-worksheet", await fullZip({ key: false, play: false })), picturesFrom("worksheet,answers,tool,play,language"));
		expect(named(made)).toEqual(["header", "worksheet", "tool", "language"]);
	}, 60_000);

	test("without Play a readable presentation slide stands in, a squeezed one does not", async () => {
		const [wide, squeezed] = [
			await maker.make(await item("wide-worksheet", await fullZip({ play: false, slides: "wide" })), ["play"]),
			await maker.make(await item("thin-worksheet", await fullZip({ play: false, slides: "squeezed" })), ["play"]),
		];
		expect(named(wide)).toEqual(["header", "play"]);
		expect(named(squeezed)).toEqual(["header"]);
	}, 60_000);

	test("an error in the tool stops the pack and writes nothing", async () => {
		const made = maker.make(await item("broken-worksheet", await fullZip({ broken: true })));
		const message = await made.then(() => "it did not fail", (error: Error) => error.message);
		for (const part of ["WHAT:", "WHY:", "HOW:", "broken-worksheet", "the drawing failed"]) expect(message).toContain(part);
		expect((await readdir(out)).filter((name) => name.startsWith("broken-"))).toEqual([]);
	}, 60_000);
});

const REAL = join(import.meta.dir, "..", "..", "..", "..", "..", "teachers", "pq-teachers", "worksheet-pipeline", "dist", "deliverables", "MATH_10_12_COMPLEX_NUMBERS.zip");

test.skipIf(!existsSync(REAL))("a real pack gives the banner and all four pictures", async () => {
	const made = await maker.make(await item("real-worksheet", REAL));
	expect(named(made)).toEqual(["header", "worksheet", "tool", "play", "language"]);
}, 120_000);
