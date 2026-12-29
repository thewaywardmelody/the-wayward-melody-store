import { afterAll, describe, expect, test } from "bun:test";
import { existsSync } from "node:fs";
import { readdir, readFile } from "node:fs/promises";
import { join } from "node:path";
import { chromium } from "playwright";
import type { Item } from "../src/core/types.ts";
import { openZip } from "../src/ports/files.ts";
import topics from "../src/sources/worksheets/topics.json";
import { tempDir } from "../test/helpers.ts";
import { headerOnlyZip, packZip, pdfZip } from "./inside/pack-fixtures.ts";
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

type Box = { left: number; top: number; right: number; bottom: number };

const area = (left: number, top: number, right: number, bottom: number): Box => ({ left, top, right, bottom });

const TAKEN = [
	area(0, 0, 320, 278),
	area(740, 0, 1080, 278),
	area(62, 292, 272, 400),
	area(832, 292, 980, 412),
	area(150, 585, 236, 730),
	area(320, 672, 840, 825),
];

const overlaps = (one: Box, other: Box) => one.left < other.right && other.left < one.right && one.top < other.bottom && other.top < one.bottom;

const DELIVERABLES = join(import.meta.dir, "..", "..", "..", "..", "teachers", "pq-teachers", "worksheet-pipeline", "dist", "deliverables");

const realNames = async () => {
	const names = new Set<string>();
	for (const file of (await readdir(DELIVERABLES)).filter((name) => name.endsWith(".zip"))) {
		const report = new TextDecoder().decode(await (await openZip(join(DELIVERABLES, file))).read("curriculum.txt"));
		const heading = report.split(/\r?\n/)[0]!;
		names.add(titleCased((topics as Record<string, string>)[heading] ?? heading));
	}
	return [...names];
};

const brightness = async (path: string, points: number[][]) => {
	const browser = await chromium.launch({ channel: "msedge", args: ["--disable-gpu"] });
	try {
		const page = await browser.newPage();
		return await page.evaluate(
			async ({ data, points }) => {
				const image = new Image();
				image.src = `data:image/webp;base64,${data}`;
				await image.decode();
				const context = Object.assign(document.createElement("canvas"), { width: image.width, height: image.height }).getContext("2d")!;
				context.drawImage(image, 0, 0);
				return points.map(([x, y]) => context.getImageData(x!, y!, 1, 1).data.slice(0, 3).reduce((sum, part) => sum + part, 0) / 3);
			},
			{ data: (await readFile(path)).toString("base64"), points },
		);
	} finally {
		await browser.close();
	}
};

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

	test.each(["Cells", "National symbols and civic commemorations"])("the colours of %s span its own box", async (topic) => {
		const [found] = await maker.layout([topic]);
		expect(found!.gradient).toEqual(found!.ink);
	}, 60_000);

	test("the example's own name is two lines, as big as in the example", async () => {
		const [found] = await maker.layout(["Complex Numbers"]);
		expect(found!.rows.length).toBe(2);
		expect(found!.size).toBeGreaterThanOrEqual(136);
	}, 60_000);

	test("a longer name stays on two large lines", async () => {
		const [found] = await maker.layout(["Complex Number Plane"]);
		expect(found!.rows.length).toBe(2);
		expect(found!.size).toBeGreaterThanOrEqual(110);
	}, 60_000);

	test.each(["Complex Number Plane", "Organic Chemistry: Structure and Naming"])("the lines of %s have air between them", async (topic) => {
		const [found] = await maker.layout([topic]);
		const steps = found!.rows.slice(1).map((row, at) => (row.baseline - found!.rows[at]!.baseline) / found!.size);
		expect(steps.length).toBeGreaterThan(0);
		for (const step of steps) expect(step).toBeGreaterThanOrEqual(1.04);
	}, 60_000);

	test.each(["Complex Number Plane", "Organic Chemistry: Structure and Naming"])("%s stands low, over the flags and not over the sheet", async (topic) => {
		const [found] = await maker.layout([topic]);
		expect(found!.rows.at(-1)!.baseline).toBeGreaterThanOrEqual(565);
	}, 60_000);

	test("a colon always ends its line", async () => {
		const [found] = await maker.layout(["Organic Chemistry: Structure and Naming"]);
		expect(found!.lines.filter((line) => line.includes(": "))).toEqual([]);
		expect(found!.lines.some((line) => line.endsWith("Chemistry:"))).toBe(true);
	}, 60_000);

	test.each([
		["A4", [595, 842] as [number, number]],
		["Letter", [612, 792] as [number, number]],
	])("the whole %s page shows, with its white margins", async (_, paper) => {
		const { path } = await maker.pack(await item("margin-worksheet", "Cells", await pdfZip("worksheet.pdf", paper, 40)));
		const [left, right, top, ink] = await brightness(path, [[377, 200], [703, 200], [520, 63], [400, 200]]);
		for (const margin of [left, right, top]) expect(margin).toBeGreaterThan(240);
		expect(ink).toBeLessThan(20);
	}, 60_000);

	test("a first page that holds only its header gives way to the next page", async () => {
		const { path } = await maker.pack(await item("header-worksheet", "Cells", await headerOnlyZip()));
		const [middle] = await brightness(path, [[400, 200]]);
		expect(middle).toBeLessThan(20);
	}, 60_000);

	test.skipIf(!existsSync(DELIVERABLES))("every real name stays in the picture and off the texts and icons", async () => {
		const names = await realNames();
		expect(names.length).toBeGreaterThan(150);
		const found = await maker.layout(names);
		const wrong = names.filter((_, at) => {
			const one = found[at];
			return !one || one.rows.some((row) => !inside(row) || TAKEN.some((taken) => overlaps(taken.right < 540 ? { ...row, bottom: row.foot } : row, taken)));
		});
		expect(wrong).toEqual([]);
	}, 120_000);

	test("the name is written as a title", () => {
		expect(titleCased("ratios and rates of change")).toBe("Ratios and Rates of Change");
		expect(titleCased("DNA")).toBe("DNA");
	});

	test.each(["worksheet.pdf", "worksheet-grade-3.pdf"])("a pack with only %s gets a picture", async (name) => {
		const { path, box } = await maker.pack(await item("pdf-worksheet", "Cells", await pdfZip(name)));
		expect((await readFile(path)).length).toBeLessThanOrEqual(150_000);
		expect(inside(box)).toBe(true);
	}, 60_000);

	test("a pack without an English screenshot gives a clear error", async () => {
		const made = maker.pack(await item("bare-worksheet", "Cells", await packZip(null)));
		const message = await made.then(() => "it did not fail", (error: Error) => error.message);
		for (const part of ["WHAT:", "WHY:", "HOW:", "bare-worksheet", "English", "worksheet.pdf"]) expect(message).toContain(part);
	}, 60_000);
});
