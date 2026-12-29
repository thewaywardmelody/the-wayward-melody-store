import { afterAll, describe, expect, test } from "bun:test";
import { readFile } from "node:fs/promises";
import type { Item } from "../src/core/types.ts";
import { tempDir } from "../test/helpers.ts";
import { packZip } from "./pack-fixtures.ts";
import { pictureMaker } from "./pictures.ts";
import { PACK_SIZE, titleCased } from "./pack.ts";

const maker = pictureMaker(await tempDir());
afterAll(() => maker.close());

const item = async (id: string, topic: string, file?: string): Promise<Item> => ({
	id,
	title: `${topic} worksheet maker, Grade 7`,
	searchTitle: topic,
	text: topic,
	contents: [],
	price: 12.95,
	shelf: "teachers/level-4/maths",
	level: 4,
	subject: "mathematics",
	topics: [],
	ai: [],
	languages: ["en"],
	charm: "lesson-material",
	file: file ?? (await packZip()),
});

const inside = ({ left, top, right, bottom }: { left: number; top: number; right: number; bottom: number }) =>
	left >= 0 && top >= 0 && right <= PACK_SIZE.width && bottom <= PACK_SIZE.height;

describe("the picture of a worksheet pack", () => {
	test.each([
		["math-7-complex-numbers-worksheet", "Complex numbers"],
		["arts-1-art-worksheet", "Colour mixing"],
		["bio-7-cells-worksheet", "Cells"],
	])("%s gets a picture the size of the example", async (id, topic) => {
		const { path, box } = await maker.pack(await item(id, topic));
		const bytes = await readFile(path);
		const extended = bytes.toString("ascii", 12, 16) === "VP8X";
		const width = extended ? bytes.readUIntLE(24, 3) + 1 : bytes.readUInt16LE(26) & 16383;
		const height = extended ? bytes.readUIntLE(27, 3) + 1 : bytes.readUInt16LE(28) & 16383;
		expect([width, height]).toEqual([1080, 825]);
		expect(bytes.length).toBeLessThanOrEqual(150_000);
		expect(inside(box)).toBe(true);
	}, 60_000);

	test.each([
		"Sexual health and respectful relationships",
		"National symbols and civic commemorations",
		"Organic chemistry: structure and naming",
	])("the long name %s stays inside the picture", async (topic) => {
		const { box } = await maker.pack(await item("long-worksheet", topic));
		expect(inside(box)).toBe(true);
		expect(box.right - box.left).toBeLessThanOrEqual(600);
	}, 60_000);

	test("the name is written as a title", () => {
		expect(titleCased("ratios and rates of change")).toBe("Ratios and Rates of Change");
		expect(titleCased("DNA")).toBe("DNA");
	});

	test("a pack without an English screenshot gives a clear error", async () => {
		const made = maker.pack(await item("bare-worksheet", "Cells", await packZip(null)));
		const message = await made.then(() => "it did not fail", (error: Error) => error.message);
		for (const part of ["WHAT:", "WHY:", "HOW:", "bare-worksheet", "English", "--preview-pages 1"]) expect(message).toContain(part);
	}, 60_000);
});
