import { mkdir, readFile, rename, writeFile } from "node:fs/promises";
import { join } from "node:path";
import type { Ledger, LedgerEntry } from "./types.ts";

const pathOf = (dir: string, source: string) => join(dir, `${source}.json`);

export const loadLedger = async (dir: string, source: string): Promise<Ledger> => {
	const text = await readFile(pathOf(dir, source), "utf8").catch((error) => {
		if (error.code === "ENOENT") return "{}";
		throw error;
	});
	return JSON.parse(text);
};

export const saveEntry = async (dir: string, source: string, ledger: Ledger, id: string, entry: LedgerEntry) => {
	ledger[id] = { ...entry };
	const sorted = Object.fromEntries(Object.entries(ledger).sort(([a], [b]) => a.localeCompare(b)));
	await mkdir(dir, { recursive: true });
	const temporary = `${pathOf(dir, source)}.tmp`;
	await writeFile(temporary, `${JSON.stringify(sorted, null, "\t")}\n`);
	await rename(temporary, pathOf(dir, source));
};
