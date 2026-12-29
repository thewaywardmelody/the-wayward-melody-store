import { beforeEach, describe, expect, test } from "bun:test";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { run, type RunOptions } from "../src/core/run.ts";
import type { Item } from "../src/core/types.ts";
import { httpStore } from "../src/ports/api.ts";
import { hugoPages } from "../src/ports/page.ts";
import { fakeStore, itemsIn, sourceOf, tempDir } from "./helpers.ts";

let dir = "";
let items: Item[] = [];
let store = fakeStore();

beforeEach(async () => {
	dir = await tempDir();
	items = await itemsIn(dir, 5);
	store = fakeStore();
});

const go = (more: Partial<RunOptions> = {}) =>
	run({
		source: sourceOf(items),
		api: store.api,
		pages: hugoPages(join(dir, "content")),
		ledgerDir: join(dir, "ledger"),
		now: () => "2026-12-28T00:00:00.000Z",
		dryRun: false,
		...more,
	});

const ledger = async () => JSON.parse(await readFile(join(dir, "ledger", "worksheets.json"), "utf8"));
const page = (id: string) => readFile(join(dir, "content", "teachers", "maths", id, "index.md"), "utf8");
const forget = () => void (store.state.calls.length = 0);

describe("run", () => {
	test("the first run creates every product, page and ledger entry", async () => {
		const result = await go();
		expect(result.failed).toEqual([]);
		expect([...store.state.products.keys()]).toEqual(["p1", "p2", "p3", "p4", "p5"]);
		expect(await page("p1")).toContain("generated: true");
		expect(await page("p1")).toContain("draft: true");
		expect([...store.state.products.values()].every((p) => p.status === "draft")).toBe(true);
		expect((await ledger())["p1"]).toMatchObject({ fileId: "fil_1", productId: "prd_p1", syncedAt: "2026-12-28T00:00:00.000Z" });
	});

	test("the second run does nothing", async () => {
		await go();
		forget();
		const result = await go();
		expect(store.state.calls).toEqual([]);
		expect(result.actions.every((a) => a.do === "none")).toBe(true);
	});

	test("a new price changes only the price", async () => {
		await go();
		forget();
		items[1] = { ...items[1]!, price: 12.5 };
		const result = await go();
		expect(store.writes()).toEqual(["price prd_p2 12.50"]);
		expect(result.actions.filter((a) => a.do !== "none").map((a) => [a.item, a.do])).toEqual([["p2", "price"]]);
		expect(await page("p2")).toContain("price: 12.5");
	});

	test("a new price reaches the store through the real adapter", async () => {
		await go();
		let prices = [{ currency: "EUR", amount: "10.00" }];
		const server = Bun.serve({
			port: 0,
			hostname: "127.0.0.1",
			fetch: async (request) => {
				if (request.method === "PATCH") prices = ((await request.json()) as { prices: typeof prices }).prices;
				return Response.json({ id: "prd_p2", slug: "p2", status: "draft", variants: [{ id: "var_p2", prices }], files: [{ fileId: "fil_2" }] });
			},
		});
		items[1] = { ...items[1]!, price: 12.5 };
		const api = httpStore({ baseUrl: server.url.href, storeId: "st_1", key: "kk_test_local" });
		const result = await go({ api });
		await server.stop(true);
		expect(result.failed).toEqual([]);
		expect(prices).toEqual([{ currency: "EUR", amount: "12.50" }]);
		expect((await ledger())["p2"].price).toBe("12.50");
	});

	test("a new file keeps the same fileId", async () => {
		await go();
		forget();
		await writeFile(items[2]!.file, "a better version of product 3");
		await go();
		expect(store.writes()).toEqual(["intent fil_3 p3.pdf", "put", "complete fil_3"]);
		expect((await ledger())["p3"].fileId).toBe("fil_3");
	});

	test("a crash after product 3 continues at 4", async () => {
		let saved = 0;
		const crash = go({
			onSynced: () => {
				saved += 1;
				if (saved === 3) throw new Error("power cut");
			},
		});
		await expect(crash).rejects.toThrow("power cut");
		expect(Object.keys(await ledger())).toEqual(["p1", "p2", "p3"]);
		forget();
		await go();
		expect(store.state.calls.filter((c) => c.startsWith("create"))).toEqual(["create p4", "create p5"]);
		expect(store.state.calls.filter((c) => c.startsWith("intent"))).toHaveLength(2);
	});

	test("a failure halfway through a product does not upload or create it twice", async () => {
		const attach = store.api.attach;
		store.api.attach = async () => {
			throw new Error("boom");
		};
		items = items.slice(0, 1);
		expect((await go()).failed).toEqual([{ id: "p1", reason: "boom" }]);
		store.api.attach = attach;
		forget();
		expect((await go()).failed).toEqual([]);
		expect(store.state.calls.filter((c) => /^(create|intent)/.test(c))).toEqual([]);
		expect(store.state.products.get("p1")!.fileIds).toEqual(["fil_1"]);
	});

	test("a dry run sends and writes nothing, and is the default", async () => {
		const result = await go({ dryRun: undefined });
		expect(store.state.calls).toEqual([]);
		expect(result.actions.filter((a) => a.item === "p1").map((a) => a.do)).toEqual(["page", "upload"]);
		await expect(ledger()).rejects.toThrow();
		await expect(page("p1")).rejects.toThrow();
	});

	test("a price between 0 and 10 is refused and the rest goes on", async () => {
		items[0] = { ...items[0]!, price: 5 };
		items[1] = { ...items[1]!, price: 0 };
		const result = await go();
		expect(result.failed.map((f) => f.id)).toEqual(["p1"]);
		expect(store.state.products.has("p1")).toBe(false);
		expect(store.state.products.has("p2")).toBe(true);
	});

	test("a live product that is not in the ledger is never touched", async () => {
		store.state.products.set("p1", { id: "old", slug: "p1", title: "Old", status: "published", price: "10.00", fileIds: ["f"] });
		items = items.slice(0, 1);
		const result = await go();
		expect(result.failed.map((f) => f.id)).toEqual(["p1"]);
		expect(store.writes()).toEqual([]);
	});

	test("a price the store does not report back is a failure", async () => {
		store.api.createProduct = async (input) => {
			const product = { id: "x", slug: input.slug, title: input.title, status: "draft", price: "99.00", fileIds: [] as string[] };
			store.state.products.set(input.slug, product);
			return product;
		};
		items = items.slice(0, 1);
		expect((await go()).failed[0]!.reason).toContain("price");
	});

	test("it stops before it starts when the store would pass 9 GB", async () => {
		store.state.stored = 9_000_000_000;
		await expect(go()).rejects.toThrow("9 GB");
		expect(store.writes()).toEqual([]);
	});

	test("--only and --limit narrow the run", async () => {
		await go({ only: "p3" });
		expect([...store.state.products.keys()]).toEqual(["p3"]);
		await go({ limit: 2 });
		expect([...store.state.products.keys()]).toEqual(["p3", "p1", "p2"]);
	});

	test("a product whose source is gone is reported, never deleted", async () => {
		await go();
		items = items.slice(0, 4);
		forget();
		const result = await go();
		expect(result.gone).toEqual(["p5"]);
		expect(store.writes()).toEqual([]);
	});

	test("publish makes pages and products visible", async () => {
		items = items.slice(0, 1);
		await go({ publish: true });
		expect(await page("p1")).toContain("draft: false");
		expect(store.state.products.get("p1")!.status).toBe("published");
	});
});

describe("pages", () => {
	test("an owner's page keeps its words and only gets the new price", async () => {
		items = items.slice(0, 1);
		await go();
		const owned = (await page("p1")).replace("generated: true\n", "").replace("Second paragraph.", "My own words.");
		await writeFile(join(dir, "content", "teachers", "maths", "p1", "index.md"), owned);
		items[0] = { ...items[0]!, price: 20, text: "Changed by the source." };
		expect((await go()).failed).toEqual([]);
		expect(await page("p1")).toBe(owned.replace("price: 10", "price: 20"));
	});

	test("a new page leaves the AI question open and a rewrite keeps the answer", async () => {
		items = items.slice(0, 1);
		await go();
		expect(await page("p1")).toContain("ai: null");
		const answered = (await page("p1")).replace("ai: null", 'ai: [{ part: "cover", amount: "most" }]');
		await writeFile(join(dir, "content", "teachers", "maths", "p1", "index.md"), answered);
		items[0] = { ...items[0]!, text: "Changed by the source." };
		expect((await go()).failed).toEqual([]);
		expect(await page("p1")).toContain("Changed by the source.");
		expect(await page("p1")).toContain('ai: [{ part: "cover", amount: "most" }]');
	});

	test("a page store-sync did not make is never written", async () => {
		items = items.slice(0, 1);
		await mkdir(join(dir, "content", "teachers", "maths", "p1"), { recursive: true });
		await writeFile(join(dir, "content", "teachers", "maths", "p1", "index.md"), "---\ntitle: mine\n---\n");
		const result = await go();
		expect(result.failed.map((f) => f.id)).toEqual(["p1"]);
		expect(await page("p1")).toBe("---\ntitle: mine\n---\n");
		expect(store.writes()).toEqual([]);
	});

	test("an id cannot leave the content folder", async () => {
		items = [{ ...items[0]!, id: "../../x" }];
		expect((await go()).failed).toHaveLength(1);
		expect(store.writes()).toEqual([]);
	});
});
