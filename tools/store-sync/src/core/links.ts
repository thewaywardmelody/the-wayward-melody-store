import type { Pages } from "../ports/page.ts";
import { loadLedger } from "./ledger.ts";
import type { Source } from "./types.ts";

export interface LinkOptions {
	source: Source;
	pages: Pages;
	ledgerDir: string;
	siteUrl: string;
	dryRun?: boolean;
	only?: string;
}

export interface Link {
	id: string;
	url: string;
	state: "written" | "same";
}

export const writeLinks = async ({ source, pages, ledgerDir, siteUrl, dryRun, only }: LinkOptions) => {
	const ledger = await loadLedger(ledgerDir, source.id);
	const links: Link[] = [];
	for await (const item of source.list()) {
		const wanted = only === undefined || item.id === only;
		if (!wanted || ledger[item.id]?.syncedAt === undefined || !(await pages.isPublished(item))) continue;
		const url = new URL(`${item.shelf}/${item.id}/`, siteUrl).href;
		const state = await source.link?.(item, url, dryRun === false);
		if (state) links.push({ id: item.id, url, state });
	}
	return links;
};
