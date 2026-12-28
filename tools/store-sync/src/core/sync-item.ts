import type { StoreApi, StoreProduct } from "../ports/api.ts";
import { fileSource } from "../ports/files.ts";
import type { Images } from "../ports/images.ts";
import type { Pages } from "../ports/page.ts";
import { priceText } from "./fingerprint.ts";
import type { PlanInput } from "./plan.ts";
import { transferFile } from "./transfer.ts";
import type { Action, Item, LedgerEntry } from "./types.ts";

export interface Ports {
	api: StoreApi;
	pages: Pages;
	images: Images;
	save: (entry: LedgerEntry) => Promise<void>;
	now: () => string;
}

const findExisting = async (api: StoreApi, item: Item, entry: LedgerEntry) => {
	if (entry.productId !== undefined) return api.getProduct(entry.productId);
	const found = await api.findProduct(item.id);
	if (found !== null && found.status !== "draft")
		throw new Error("a live product with this id is already in the store and not in the ledger, so it is left alone");
	return found;
};

const samePrice = (product: StoreProduct, item: Item) => Number(product.price) === item.price;

const writePage = async (ports: Ports, record: PlanInput, entry: LedgerEntry, product: StoreProduct | null) => {
	const { item, prints } = record;
	const pictures = item.images ?? (await ports.images.make(item));
	const written = await ports.pages.write(item, pictures, entry.page !== undefined);
	const changed = entry.page !== undefined && entry.page !== prints.page;
	if (product !== null && changed && written === "written")
		await ports.api.describeProduct(product.id, { title: item.title, description: item.text, locale: item.languages[0] ?? "en" });
};

const upload = async (api: StoreApi, item: Item, entry: LedgerEntry) =>
	transferFile(api, item.file.split(/[\\/]/).at(-1)!, await fileSource(item.file), {
		folder: `/The Wayward Melody/${item.shelf}`,
		tags: ["store-sync"],
		...(entry.fileId === undefined ? {} : { replaceFileId: entry.fileId }),
	});

const create = (api: StoreApi, item: Item) =>
	api.createProduct({
		slug: item.id,
		title: item.title,
		description: item.text,
		price: priceText(item.price),
		locale: item.languages[0] ?? "en",
	});

const verify = async (api: StoreApi, item: Item, entry: LedgerEntry, uploaded: boolean) => {
	const product = await api.getProduct(entry.productId!);
	if (!samePrice(product, item)) throw new Error(`the store reports price ${product.price}, not ${priceText(item.price)}`);
	if (!uploaded) return;
	const expected = (await fileSource(item.file)).size;
	const bytes = await api.fileBytes(entry.fileId!);
	if (bytes !== expected) throw new Error(`the store reports size ${bytes}, not ${expected}`);
};

export const syncItem = async (ports: Ports, record: PlanInput, actions: Action[], known: LedgerEntry) => {
	const { item, prints } = record;
	const { syncedAt, ...entry } = known;
	const product = await findExisting(ports.api, item, entry);
	if (product !== null && !samePrice(product, item)) await ports.api.setPrice(product.id, priceText(item.price));
	if (actions.some((a) => a.do === "page" || a.do === "image" || a.do === "price")) {
		await writePage(ports, record, entry, product);
		Object.assign(entry, { page: prints.page, image: prints.image });
		await ports.save(entry);
	}
	const uploaded = entry.source !== prints.source;
	if (uploaded) {
		Object.assign(entry, { fileId: await upload(ports.api, item, entry), source: prints.source });
		await ports.save(entry);
	}
	const target = product ?? (await create(ports.api, item));
	entry.productId = target.id;
	await ports.save(entry);
	if (!target.fileIds.includes(entry.fileId!)) await ports.api.attach(target.id, entry.fileId!);
	await verify(ports.api, item, entry, uploaded);
	await ports.save({ ...entry, price: prints.price, syncedAt: ports.now() });
};
