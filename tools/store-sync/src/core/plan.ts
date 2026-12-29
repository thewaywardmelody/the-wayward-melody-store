import type { Action, Item, Ledger, LedgerEntry, Prints } from "./types.ts";

export interface PlanInput {
	item: Item;
	prints: Prints;
}

const MINIMUM_PRICE = 10;
const NAME = /^[a-z0-9]+(-[a-z0-9]+)*$/;

export const refusal = (item: Item): string | null => {
	if (item.blocked !== undefined) return item.blocked;
	if (!NAME.test(item.id) || item.id.length > 80) return `the id "${item.id}" must be kebab-case, at most 80 long`;
	if (!item.shelf.split("/").every((part) => NAME.test(part))) return `the shelf "${item.shelf}" is not a content folder`;
	if (!Number.isFinite(item.price) || item.price < 0) return `"${item.price}" is not a price`;
	if (item.price > 0 && item.price < MINIMUM_PRICE)
		return `price ${item.price} is refused: a product is free or at least EUR ${MINIMUM_PRICE} (D21)`;
	return null;
};

const changes = (prints: Prints, entry: LedgerEntry): Array<[Action["do"], string]> => {
	const isNew = entry.syncedAt === undefined;
	const why = entry.productId === undefined && entry.page === undefined ? "new" : "unfinished";
	const found: Array<[Action["do"], string]> = [];
	if (prints.image !== "" && entry.image !== prints.image) found.push(["image", isNew ? why : "pictures are out of date"]);
	if (entry.price !== undefined && entry.price !== prints.price) found.push(["price", `${entry.price} to ${prints.price}`]);
	if (entry.page !== prints.page) found.push(["page", isNew ? why : "page changed"]);
	if (isNew) found.push(["upload", why]);
	if (!isNew && entry.source !== prints.source) found.push(["upload", "file changed"]);
	return found;
};

export const planItem = ({ item, prints }: PlanInput, ledger: Ledger): Action[] => {
	const found = changes(prints, ledger[item.id] ?? {});
	if (found.length === 0) return [{ item: item.id, do: "none", why: "unchanged" }];
	return found.map(([step, why]) => ({ item: item.id, do: step, why }));
};

export const goneFrom = (ledger: Ledger, ids: ReadonlySet<string>) => Object.keys(ledger).filter((id) => !ids.has(id));
