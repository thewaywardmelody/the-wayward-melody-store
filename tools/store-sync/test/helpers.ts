import { mkdtemp, mkdir, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import type { StoreApi, StoreProduct } from "../src/ports/api.ts";
import type { Item, Source } from "../src/core/types.ts";

export const tempDir = () => mkdtemp(join(tmpdir(), "store-sync-"));

export const itemsIn = async (dir: string, count: number): Promise<Item[]> => {
	await mkdir(join(dir, "files"), { recursive: true });
	const items: Item[] = [];
	for (let n = 1; n <= count; n += 1) {
		const file = join(dir, "files", `p${n}.pdf`);
		const image = join(dir, "files", `p${n}.webp`);
		await writeFile(file, `content of product ${n}`);
		await writeFile(image, "picture");
		items.push({
			id: `p${n}`,
			title: `Product ${n}`,
			searchTitle: `Product ${n} worksheet`,
			text: `First line of ${n}.\n\nSecond paragraph.`,
			contents: ["A PDF"],
			price: 10,
			shelf: "teachers/maths",
			level: 1,
			subject: "maths",
			topics: ["percentages"],
			ai: [],
			languages: ["en"],
			file,
			images: [image],
		});
	}
	return items;
};

export const sourceOf = (items: Item[]): Source => ({
	id: "worksheets",
	async *list() {
		yield* items;
	},
});

export const fakeStore = () => {
	const state = {
		calls: [] as string[],
		products: new Map<string, StoreProduct & { slug: string; title: string }>(),
		files: new Map<string, number>(),
		stored: 0,
		pending: new Map<string, number>(),
	};
	const byId = (id: string) => [...state.products.values()].find((p) => p.id === id)!;
	const note = (call: string) => void state.calls.push(call);
	const api: StoreApi = {
		storedBytes: async () => (note("storedBytes"), state.stored),
		findProduct: async (slug) => (note(`find ${slug}`), state.products.get(slug) ?? null),
		getProduct: async (id) => (note(`get ${id}`), byId(id)),
		createProduct: async (input) => {
			note(`create ${input.slug}`);
			const product = { id: `prd_${input.slug}`, slug: input.slug, title: input.title, status: "draft", price: input.price, fileIds: [] as string[] };
			state.products.set(input.slug, product);
			return product;
		},
		describeProduct: async (id, words) => {
			note(`describe ${id}`);
			byId(id).title = words.title;
		},
		setPrice: async (id, price) => {
			note(`price ${id} ${price}`);
			byId(id).price = price;
		},
		publish: async (id) => {
			note(`publish ${id}`);
			byId(id).status = "published";
		},
		attach: async (productId, fileId) => {
			note(`attach ${productId} ${fileId}`);
			byId(productId).fileIds.push(fileId);
		},
		createIntent: async (input) => {
			const fileId = input.replaceFileId ?? `fil_${state.files.size + 1}`;
			note(`intent ${fileId} ${input.name}`);
			state.files.set(fileId, input.bytes);
			return { fileId, deduplicated: false, versionId: "v", upload: { kind: "single", request: { url: "x", headers: {} } } };
		},
		putPart: async () => (note("put"), "etag"),
		complete: async (fileId) => note(`complete ${fileId}`),
		fileBytes: async (fileId) => state.files.get(fileId)!,
	};
	const writes = () => state.calls.filter((c) => !/^(get|find|storedBytes)/.test(c));
	return { api, state, writes };
};
