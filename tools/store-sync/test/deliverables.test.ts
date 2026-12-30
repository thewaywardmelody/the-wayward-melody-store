import { expect, test } from "bun:test";
import { readdirSync } from "node:fs";
import { join } from "node:path";
import { refusal } from "../src/core/plan.ts";
import { filePrints } from "../src/ports/files.ts";
import { SOURCES } from "../src/sources/index.ts";
import type { Item } from "../src/core/types.ts";

const STORE = join(import.meta.dir, "..", "..", "..");
const FOLDER = join(STORE, "..", "..", "tools", "play", "pq-teachers", "worksheet-pipeline", "dist", "deliverables");

const all = async () => {
	const items: Item[] = [];
	for await (const item of SOURCES.worksheets!(STORE).list()) items.push(item);
	return items;
};

const uniques = (values: string[]) => new Set(values).size;

test("all 264 real packs become good products with stable fingerprints", async () => {
	const items = await all();
	expect(items).toHaveLength(264);
	expect(readdirSync(FOLDER).filter((name) => name.endsWith(".zip"))).toHaveLength(264);
	expect(items.map(refusal).filter((found) => found !== null)).toEqual([]);
	expect(uniques(items.map((i) => i.id))).toBe(264);
	expect(uniques(items.map((i) => i.title))).toBe(264);
	for (const item of items) {
		expect(item.title).toMatch(/ worksheet maker, (Grade|Kindergarten|University)/);
		expect(item.title).not.toMatch(/_|High School|Contemporarys|ColdWars| Test,/);
		expect(item.shelf).toMatch(/^teachers\/level-[2-6]\/(language|maths|science|skills|world)$/);
		expect(item.subject).not.toBe("");
		expect(item.level).toBeGreaterThanOrEqual(2);
		expect(item.text).toContain("**What students practice**");
	}
	expect((await all()).map((i) => [i.title, i.text])).toEqual(items.map((i) => [i.title, i.text]));
	const prints = await filePrints(items[0]!);
	expect(await filePrints(items[0]!)).toEqual(prints);
}, 240_000);
