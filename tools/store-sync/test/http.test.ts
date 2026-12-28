import { afterAll, describe, expect, test } from "bun:test";
import { httpStore } from "../src/ports/api.ts";

const KEY = "kk_test_DO_NOT_PRINT_123";
const seen: Array<{ method: string; path: string; auth: string | null; body: any }> = [];

const server = Bun.serve({
	port: 0,
	hostname: "127.0.0.1",
	fetch: async (request) => {
		const { pathname, search } = new URL(request.url);
		const body = request.method === "GET" || pathname === "/put" ? null : await request.json();
		seen.push({ method: request.method, path: pathname + search, auth: request.headers.get("authorization"), body });
		if (pathname === "/put") return new Response(null, { headers: { etag: '"e1"' } });
		if (pathname === "/v1/files/overview") return Response.json({ stats: { bytes: 42 } });
		if (pathname === "/v1/files/upload-intents")
			return Response.json({ fileId: "f1", deduplicated: false, versionId: "v1", upload: { kind: "single", request: { url: `${server.url}put`, headers: {} } } });
		if (pathname === "/v1/files/f1")
			return Response.json({ file: { currentVersionId: "v2" }, versions: [{ id: "v1", byteSize: 1 }, { id: "v2", byteSize: 7 }] });
		if (pathname === "/v1/stores/st_1/products" && request.method === "GET")
			return search === ""
				? Response.json({ products: [], cursor: "next" })
				: Response.json({ products: [{ id: "prd_1", slug: "one", status: "draft", variants: [{ prices: [{ currency: "EUR", amount: "10.00" }] }], files: [{ fileId: "f1" }] }], cursor: null });
		if (pathname === "/v1/stores/st_1/products/priced" && request.method === "GET")
			return Response.json({ id: "priced", slug: "priced", status: "draft", variants: [{ id: "var_1", prices: [{ currency: "EUR", amount: "10.00" }, { currency: "USD", amount: "14.00" }] }], files: [] });
		if (pathname.endsWith("/denied")) return Response.json({ error: `bad key ${KEY}` }, { status: 401 });
		return Response.json({ id: "prd_1", slug: "one", status: "draft", variants: [], files: [] });
	},
});

afterAll(() => void server.stop(true));

const api = () => httpStore({ baseUrl: server.url.href, storeId: "st_1", key: KEY });

describe("httpStore against a fake store on localhost", () => {
	test("finds a product by slug across pages", async () => {
		expect(await api().findProduct("one")).toEqual({ id: "prd_1", status: "draft", price: "10.00", fileIds: ["f1"] });
		expect(seen.at(-1)!.auth).toBe(`Bearer ${KEY}`);
	});

	test("creates a draft product in euros", async () => {
		await api().createProduct({ slug: "one", title: "One", description: "d", price: "10.00", locale: "en" });
		expect(seen.at(-1)!.body).toEqual({ slug: "one", kind: "digital", status: "draft", title: "One", description: "d", locale: "en", variants: [{ sku: "one", prices: [{ currency: "EUR", amount: "10.00" }] }] });
	});

	test("reads the size of the current version and the stored total", async () => {
		expect(await api().fileBytes("f1")).toBe(7);
		expect(await api().storedBytes()).toBe(42);
	});

	test("never sends the key to the storage address", async () => {
		await api().putPart({ url: `${server.url}put`, headers: {} }, new Uint8Array(3));
		expect(seen.at(-1)!.auth).toBeNull();
	});

	test("an error never carries the key", async () => {
		const error = await api().getProduct("denied").catch((e: Error) => e);
		expect((error as Error).message).toContain("401");
		expect((error as Error).message).not.toContain(KEY);
	});

	test("changes only the euro price of the variant", async () => {
		await api().setPrice("priced", "12.00");
		expect(seen.at(-1)).toMatchObject({
			method: "PATCH",
			path: "/v1/stores/st_1/products/priced/variants/var_1",
			body: { prices: [{ currency: "EUR", amount: "12.00" }, { currency: "USD", amount: "14.00" }] },
		});
	});

	test("a product without a variant has no price to change", async () => {
		const before = seen.filter((call) => call.method === "PATCH").length;
		await expect(api().setPrice("prd_1", "12.00")).rejects.toThrow("no variant");
		expect(seen.filter((call) => call.method === "PATCH").length).toBe(before);
	});

	test("refuses to send the key over plain http to another host", () => {
		expect(() => httpStore({ baseUrl: "http://example.com", storeId: "s", key: KEY })).toThrow("https");
	});
});
