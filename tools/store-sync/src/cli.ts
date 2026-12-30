import { mkdtemp, readFile, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { parseArgs as parse } from "node:util";
import { pictureMaker } from "../images/pictures.ts";
import { type Link, writeLinks } from "./core/links.ts";
import { run, type RunResult } from "./core/run.ts";
import type { Action } from "./core/types.ts";
import { httpStore, redact, type StoreApi } from "./ports/api.ts";
import type { Images } from "./ports/images.ts";
import { hugoPages } from "./ports/page.ts";
import { SOURCES } from "./sources/index.ts";

const TOOL = join(import.meta.dir, "..");
const STORE = join(TOOL, "..", "..");

export const parseArgs = (args: string[]) => {
	const { values, positionals } = parse({
		args,
		allowPositionals: true,
		options: {
			send: { type: "boolean" },
			"dry-run": { type: "boolean" },
			publish: { type: "boolean" },
			only: { type: "string" },
			limit: { type: "string" },
			"write-links": { type: "boolean" },
		},
	});
	const limit = values.limit === undefined ? undefined : Number(values.limit);
	if (limit !== undefined && !(Number.isInteger(limit) && limit > 0)) throw new Error("--limit needs a whole number above 0");
	if (positionals.length !== 1) throw new Error("use: bun run store:sync <source|all> [--send] [--publish] [--only id] [--limit n] [--write-links]");
	return {
		source: positionals[0]!,
		dryRun: values["dry-run"] === true || values.send !== true,
		publish: values.publish === true,
		only: values.only,
		limit,
		writeLinks: values["write-links"] === true,
	};
};

const setting = (name: string) => {
	const value = process.env[name];
	if (!value) throw new Error(`${name} is missing: fill it in in store/.env`);
	return value;
};

const offline = () => httpStore({ baseUrl: "http://localhost", storeId: "", key: "" });

const connect = () => httpStore({ baseUrl: setting("KK_API_URL"), storeId: setting("KK_STORE_ID"), key: setting("KK_API_KEY") });

const lineOf = (a: Action) => `${a.item}: ${a.do} (${a.why})`;

const productsIn = (actions: Action[]) => new Set(actions.map((a) => a.item)).size;

const report = ({ actions, failed, gone }: RunResult, dryRun: boolean) => [
	...actions.filter((a) => a.do !== "none").map(lineOf),
	`products: ${productsIn(actions)}, failed: ${failed.length}, pictures to make: ${productsIn(actions.filter((a) => a.do === "image"))}`,
	`unchanged: ${actions.filter((a) => a.do === "none").length}`,
	...gone.map((id) => `${id}: its source is gone, nothing was deleted`),
	...failed.map((f) => `FAILED ${f.id}: ${f.reason}`),
	...(dryRun ? ["dry run: nothing was changed; add --send to do it"] : []),
];

const linkLines = (links: Link[], dryRun: boolean) => [
	...links.map((l) => `${l.id}: ${l.url} (${l.state})`),
	`published packs with a link: ${links.length}`,
	...(dryRun ? ["dry run: nothing was changed; add --send to do it"] : []),
];

const siteUrl = async () => {
	const found = (await readFile(join(STORE, "website", "hugo.toml"), "utf8")).match(/^baseURL = "([^"]+)"/m)?.[1];
	if (!found) throw new Error("sites/store/website/hugo.toml has no baseURL");
	return found;
};

const linkAll = async (names: string[], { dryRun, only }: ReturnType<typeof parseArgs>) => {
	const linkable = names.map((name) => SOURCES[name]!(STORE)).filter((source) => source.link !== undefined);
	if (linkable.length === 0) throw new Error("--write-links is for: peerful");
	for (const source of linkable) {
		const pages = hugoPages(join(STORE, "website", "content"));
		const links = await writeLinks({ source, pages, ledgerDir: join(TOOL, "ledger"), siteUrl: await siteUrl(), dryRun, only });
		for (const line of linkLines(links, dryRun)) console.log(line);
	}
};

const main = async () => {
	const args = parseArgs(process.argv.slice(2));
	const { source, writeLinks: linking, ...options } = args;
	const names = source === "all" ? Object.keys(SOURCES) : [source];
	if (names.length === 0 || names.some((name) => SOURCES[name] === undefined))
		throw new Error(`there is no source "${source}"; sources: ${Object.keys(SOURCES).join(", ") || "none yet"}`);
	if (linking) return linkAll(names, args);
	const api = options.dryRun ? offline() : connect();
	const pictureDir = await mkdtemp(join(tmpdir(), "store-sync-pictures-"));
	const images = pictureMaker(pictureDir);
	try {
		await syncAll(names, options, api, images);
	} finally {
		await images.close();
		await rm(pictureDir, { recursive: true, force: true });
	}
};

const syncAll = async (names: string[], options: Omit<ReturnType<typeof parseArgs>, "source" | "writeLinks">, api: StoreApi, images: Images) => {
	for (const name of names) {
		const result = await run({
			...options,
			images,
			source: SOURCES[name]!(STORE),
			api,
			pages: hugoPages(join(STORE, "website", "content")),
			ledgerDir: join(TOOL, "ledger"),
			now: () => new Date().toISOString(),
		});
		for (const line of report(result, options.dryRun)) console.log(redact(line, process.env.KK_API_KEY ?? ""));
		if (result.failed.length > 0) process.exitCode = 1;
	}
};

if (import.meta.main)
	await main().catch((error) => {
		console.error(redact(error instanceof Error ? error.message : String(error), process.env.KK_API_KEY ?? ""));
		process.exitCode = 1;
	});
