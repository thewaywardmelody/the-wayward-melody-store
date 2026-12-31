import { beforeEach, describe, expect, test } from "bun:test";
import { existsSync } from "node:fs";
import { mkdir, readFile, rm, writeFile } from "node:fs/promises";
import { dirname, join } from "node:path";
import { pictureMaker } from "../../../images/pictures.ts";
import { wordsOf } from "../../../images/words.ts";
import { fakeStore, tempDir } from "../../../test/helpers.ts";
import { openZip } from "../../ports/files.ts";
import { zipOf } from "../../../test/zip-helpers.ts";
import { parseArgs } from "../../cli.ts";
import { writeLinks } from "../../core/links.ts";
import { refusal } from "../../core/plan.ts";
import { run, type RunOptions } from "../../core/run.ts";
import type { Item } from "../../core/types.ts";
import { hugoPages } from "../../ports/page.ts";
import { peerful } from "./index.ts";

const BANNER = '<svg xmlns="http://www.w3.org/2000/svg" width="66" height="40"><rect width="66" height="40" fill="#c33"/></svg>';

let dir = "";
let repo = "";
let store = fakeStore();

const save = async (path: string, value: unknown) => {
	await mkdir(dirname(path), { recursive: true });
	await writeFile(path, typeof value === "string" ? value : JSON.stringify(value, null, 2));
};

const addGame = async (id: string, key: string, title: string) => {
	const game = join(repo, "collections", "party", "games", id);
	await save(join(game, "locales", "en-us.json"), { [key]: title });
	await save(join(game, "assets", "banner.svg"), BANNER);
};

const manifest = (id: string, mode: string, price: string | null) => ({
	id,
	name: { "en-us": `The ${id} box`, "nl-nl": `De ${id} doos` },
	expansions: { [mode]: ["one", "two"] },
	...(price === null ? {} : { shop: { price, url: "" } }),
});

const locale = { summary: "A short hook.", description: "What the pack adds to the table.", data: { dishes: [1, 2, 3] } };

const addPack = async (folder: string, pack: ReturnType<typeof manifest>, built = pack) => {
	const source = join(repo, "packs", folder, pack.id);
	await save(join(source, "pack.json"), pack);
	await save(join(source, "locales", "en-us.json"), locale);
	const file = join(repo, "packs", "deliverables", folder, `${pack.id}.peerful`);
	await mkdir(dirname(file), { recursive: true });
	await zipOf(file, { "pack.json": JSON.stringify(built), "locales/en-us.json": JSON.stringify(locale) });
};

const addAll = async (names: string[]) => {
	const files: Record<string, Uint8Array> = {};
	for (const name of names) {
		const folder = name === "free" ? "cards" : "soup";
		files[`${name}.peerful`] = await readFile(join(repo, "packs", "deliverables", folder, `${name}.peerful`));
	}
	await zipOf(join(repo, "packs", "deliverables", "peerful-all-packs.zip"), files);
};

beforeEach(async () => {
	dir = await tempDir();
	repo = join(dir, "peerful");
	store = fakeStore();
	await addGame("soup", "SOUP_TITLE", "Soup Night");
	await addGame("cards", "CARDS_TITLE", "Card Table");
	await addPack("soup", manifest("big", "soup", "€12"));
	await addPack("soup", manifest("small", "soup", "€7"));
	await addPack("cards", manifest("free", "cards", null));
	await addAll(["big", "small", "free"]);
});

const list = async () => {
	const items: Item[] = [];
	for await (const item of peerful(repo).list()) items.push(item);
	return items;
};

const byId = async (id: string) => (await list()).find((item) => item.id === id)!;

const pages = () => hugoPages(join(dir, "content"));

const options = () => ({ source: peerful(repo), pages: pages(), ledgerDir: join(dir, "ledger") });

const go = (more: Partial<RunOptions> = {}) =>
	run({
		...options(),
		api: store.api,
		images: {
			make: async (item) => {
				const path = join(dir, `${item.id}.webp`);
				await writeFile(path, "picture");
				return [path];
			},
		},
		now: () => "2026-12-30T00:00:00.000Z",
		dryRun: false,
		...more,
	});

const link = (more: { dryRun?: boolean } = {}) => writeLinks({ ...options(), siteUrl: "https://shop.test/", dryRun: false, ...more });

const packJson = (folder: string, id: string) => readFile(join(repo, "packs", folder, id, "pack.json"), "utf8");

describe("the Peerful source", () => {
	test("gives every pack a name, text, price and game, plus one bundle", async () => {
		const items = await list();
		expect(items.map((i) => i.id)).toEqual(["peerful-cards-free", "peerful-soup-big", "peerful-soup-small", "peerful-all-packs"]);
		const big = await byId("peerful-soup-big");
		expect(big).toMatchObject({ title: "The big box: Soup Night pack", price: 12, languages: ["en", "nl"], charm: "peerful-game" });
		expect(big.text).toStartWith("What the pack adds to the table.");
		expect(big.text).toContain("De big doos");
		expect(big.text).toContain("Soup Night");
		expect(big.contents).toContain("3 dishes");
		expect(big.contents).toContain("2 expansions");
		expect(big.art).toEndWith("banner.svg");
		expect(refusal(big)).toBeNull();
	});

	test("stops a pack below EUR 10 or without a price, with a message", async () => {
		expect(refusal(await byId("peerful-soup-small"))).toContain("D21");
		expect(refusal(await byId("peerful-cards-free"))).toContain("no shop.price");
	});

	test("sells all packs together for EUR 100, whatever the parts cost", async () => {
		expect((await byId("peerful-all-packs")).price).toBe(100);
		await addPack("cards", manifest("free", "cards", "€30"));
		expect((await byId("peerful-all-packs")).price).toBe(100);
		expect((await byId("peerful-all-packs")).contains).toEqual(["peerful-cards-free", "peerful-soup-big", "peerful-soup-small"]);
	});

	test("builds the bundle itself, so it follows the packs", async () => {
		await rm(join(repo, "packs", "deliverables", "peerful-all-packs.zip"));
		const names = async () => (await openZip((await byId("peerful-all-packs")).file)).names.sort();
		expect(await names()).toEqual(["big.peerful", "free.peerful", "small.peerful"]);
		await addPack("soup", manifest("huge", "soup", "€15"));
		expect(await names()).toEqual(["big.peerful", "free.peerful", "huge.peerful", "small.peerful"]);
		expect(refusal(await byId("peerful-all-packs"))).toBeNull();
	});

	test("asks to build again when a pack file is missing", async () => {
		await rm(join(repo, "packs", "deliverables", "soup", "big.peerful"));
		expect(refusal(await byId("peerful-soup-big"))).toContain("packs:build");
	});

	test("a changed shop link or price is not a new file, changed content is", async () => {
		const print = async () => (await byId("peerful-soup-big")).print!();
		const first = await print();
		const pack = manifest("big", "soup", "€15");
		await addPack("soup", pack, { ...pack, shop: { price: "€15", url: "https://shop.test/x/" } });
		expect(await print()).toBe(first);
		await addPack("soup", pack, { ...pack, expansions: { soup: ["three"] } });
		expect(await print()).not.toBe(first);
	});

	test("syncs what it may, and a second run changes nothing", async () => {
		await addPack("cards", manifest("free", "cards", "€30"));
		await addAll(["big", "small", "free"]);
		const first = await go();
		expect(first.failed.map((f) => f.id)).toEqual(["peerful-soup-small"]);
		expect([...store.state.products.keys()]).toEqual(["peerful-cards-free", "peerful-soup-big", "peerful-all-packs"]);
		const page = await readFile(join(dir, "content", "gamiverses", "themed", "peerful", "peerful-soup-big", "index.md"), "utf8");
		expect(page).toContain('file: "peerful-soup-big.peerful"');
		expect(page).toContain("draft: true");
		store.state.calls.length = 0;
		const second = await go();
		expect(store.state.calls).toEqual([]);
		expect(second.actions.every((a) => a.do === "none")).toBe(true);
	});
});

describe("shop links", () => {
	test("are written only for published packs, and only into shop.url", async () => {
		await go();
		expect(await link()).toEqual([]);
		await go({ publish: true });
		const before = await packJson("soup", "big");
		const url = "https://shop.test/gamiverses/themed/peerful/peerful-soup-big/";
		expect(await link({ dryRun: true })).toEqual([{ id: "peerful-soup-big", url, state: "written" }]);
		expect(await packJson("soup", "big")).toBe(before);
		expect(await link()).toEqual([{ id: "peerful-soup-big", url, state: "written" }]);
		expect(await packJson("soup", "big")).toBe(before.replace('"url": ""', `"url": "${url}"`));
		expect(await packJson("soup", "small")).toContain('"url": ""');
		expect(await link()).toEqual([{ id: "peerful-soup-big", url, state: "same" }]);
	});

	test("need --send like everything else", () => {
		expect(parseArgs(["peerful", "--write-links"])).toMatchObject({ writeLinks: true, dryRun: true });
		expect(parseArgs(["peerful", "--write-links", "--send"])).toMatchObject({ writeLinks: true, dryRun: false });
	});
});

describe("pictures", () => {
	test("show the game's banner and what the pack adds", async () => {
		const item = await byId("peerful-soup-big");
		expect(wordsOf(item)).toMatchObject({ kind: "Pack", tag: "Peerful", heading: "The big box for Soup Night" });
		const maker = pictureMaker(join(dir, "pictures"));
		const made = await maker.make(item);
		await maker.close();
		expect(made.map((path) => path.slice(path.lastIndexOf("peerful-")))).toEqual(["peerful-soup-big-header.webp", "peerful-soup-big-contents.webp"]);
		expect(made.every((path) => existsSync(path))).toBe(true);
	}, 60_000);
});

const REAL = join(import.meta.dir, "..", "..", "..", "..", "..", "..", "personal", "peerful");

test("every real pack has a name, text and game, and is ready or says why not", async () => {
	const items: Item[] = [];
	for await (const item of peerful(REAL).list()) items.push(item);
	const manifests = [...new Bun.Glob("packs/*/*/pack.json").scanSync(REAL)];
	expect(manifests.length).toBeGreaterThanOrEqual(43);
	expect(items).toHaveLength(manifests.length + 1);
	expect(new Set(items.map((i) => i.id)).size).toBe(items.length);
	expect(new Set(items.map((i) => i.title)).size).toBe(items.length);
	for (const item of items) {
		expect(item.title).toContain("pack");
		expect(item.text.length).toBeGreaterThan(80);
		expect(item.contents.length).toBeGreaterThan(0);
		expect(item.contents.length).toBeLessThanOrEqual(6);
		expect(refusal(item) ?? "ready").toMatch(/^ready$|D21|no shop\.price/);
	}
});
