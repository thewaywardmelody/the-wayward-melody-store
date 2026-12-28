import type { StoreApi } from "../ports/api.ts";
import { filePrints, fileSource } from "../ports/files.ts";
import { type Images, noImages } from "../ports/images.ts";
import type { Pages } from "../ports/page.ts";
import { printsOf } from "./fingerprint.ts";
import { loadLedger, saveEntry } from "./ledger.ts";
import { goneFrom, planItem, type PlanInput, refusal } from "./plan.ts";
import { syncItem } from "./sync-item.ts";
import type { Action, Item, Ledger, Source } from "./types.ts";

const STORE_LIMIT_BYTES = 9_000_000_000;

export interface RunOptions {
	source: Source;
	api: StoreApi;
	pages: Pages;
	images?: Images;
	ledgerDir: string;
	now: () => string;
	dryRun?: boolean;
	publish?: boolean;
	only?: string;
	limit?: number;
	onSynced?: (id: string) => void;
}

export interface RunResult {
	actions: Action[];
	failed: Array<{ id: string; reason: string }>;
	gone: string[];
}

interface Planned {
	record: PlanInput;
	actions: Action[];
}

const reasonOf = (error: unknown) => (error instanceof Error ? error.message : String(error));

const listItems = async (source: Source) => {
	const items: Item[] = [];
	for await (const item of source.list()) items.push(item);
	const twice = items.find((item, at) => items.findIndex((other) => other.id === item.id) !== at);
	if (twice !== undefined) throw new Error(`two products have the id "${twice.id}"`);
	return items;
};

const hasWork = ({ actions }: Planned) => actions.some((a) => a.do !== "none");

const planAll = async (items: Item[], ledger: Ledger, result: RunResult) => {
	const planned: Planned[] = [];
	for (const item of items) {
		try {
			const refused = refusal(item);
			if (refused !== null) throw new Error(refused);
			const record = { item, prints: printsOf(item, await filePrints(item)) };
			planned.push({ record, actions: planItem(record, ledger) });
		} catch (error) {
			result.failed.push({ id: item.id, reason: reasonOf(error) });
		}
	}
	return planned;
};

const checkRoom = async (api: StoreApi, work: Planned[]) => {
	const uploads = work.filter((p) => p.actions.some((a) => a.do === "upload"));
	if (uploads.length === 0) return;
	let total = await api.storedBytes();
	for (const { record } of uploads) total += (await fileSource(record.item.file)).size;
	if (total > STORE_LIMIT_BYTES)
		throw new Error(`nothing was sent: the store would hold ${(total / 1e9).toFixed(2)} GB, the limit is 9 GB`);
};

const syncOne = async (options: RunOptions, ledger: Ledger, { record, actions }: Planned) => {
	const { id } = record.item;
	await syncItem(
		{
			api: options.api,
			pages: options.pages,
			images: options.images ?? noImages,
			now: options.now,
			save: (entry) => saveEntry(options.ledgerDir, options.source.id, ledger, id, entry),
		},
		record,
		actions,
		ledger[id] ?? {},
	);
};

const publishOne = async (options: RunOptions, ledger: Ledger, item: Item) => {
	await options.pages.publish(item);
	await options.api.publish(ledger[item.id]!.productId!);
};

export const run = async (options: RunOptions): Promise<RunResult> => {
	const all = await listItems(options.source);
	const ledger = await loadLedger(options.ledgerDir, options.source.id);
	const result: RunResult = { actions: [], failed: [], gone: goneFrom(ledger, new Set(all.map((i) => i.id))) };
	const chosen = all.filter((item) => options.only === undefined || item.id === options.only);
	if (options.only !== undefined && chosen.length === 0) throw new Error(`no product has the id "${options.only}"`);
	const planned = await planAll(chosen, ledger, result);
	const work = planned.filter(hasWork).slice(0, options.limit);
	const quiet = planned.filter((p) => !hasWork(p));
	result.actions = [...work, ...quiet].flatMap((p) => p.actions);
	if (options.dryRun !== false) return result;
	await checkRoom(options.api, work);
	for (const next of [...work, ...quiet]) {
		const { item } = next.record;
		const changed = hasWork(next);
		try {
			if (changed) await syncOne(options, ledger, next);
			if (options.publish) await publishOne(options, ledger, item);
		} catch (error) {
			result.failed.push({ id: item.id, reason: reasonOf(error) });
			continue;
		}
		if (changed) options.onSynced?.(item.id);
	}
	return result;
};
