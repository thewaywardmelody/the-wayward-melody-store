import { mkdir, mkdtemp, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import type { openZip } from "../../src/ports/files.ts";

type Zip = Awaited<ReturnType<typeof openZip>>;

const TOOL_FILES = ["index.html", "pq-teachers.min.js"];

export const languagesIn = (zip: Zip) => zip.names.flatMap((name) => name.match(/^([^/]+)\/index\.html$/)?.[1] ?? []);

export const withUnpacked = async <T>(zip: Zip, languages: string[], work: (folder: string) => Promise<T>) => {
	const folder = await mkdtemp(join(tmpdir(), "store-sync-inside-"));
	try {
		const wanted = languages.flatMap((language) => TOOL_FILES.map((file) => `${language}/${file}`)).filter((name) => zip.names.includes(name));
		for (const name of wanted) {
			const path = join(folder, ...name.split("/"));
			await mkdir(dirname(path), { recursive: true });
			await writeFile(path, await zip.read(name));
		}
		return await work(folder);
	} finally {
		await rm(folder, { recursive: true, force: true });
	}
};
