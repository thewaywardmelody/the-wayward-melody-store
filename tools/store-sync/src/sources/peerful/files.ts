import { readFile } from "node:fs/promises";
import { hashText } from "../../core/fingerprint.ts";
import { openZip } from "../../ports/files.ts";

const contentOf = (name: string, bytes: Uint8Array) => {
	if (name !== "pack.json") return new Bun.CryptoHasher("sha256").update(bytes).digest("hex");
	const { shop, ...manifest } = JSON.parse(new TextDecoder().decode(bytes));
	return JSON.stringify(manifest);
};

export const packPrint = async (path: string) => {
	const zip = await openZip(path);
	const parts: string[][] = [];
	for (const name of [...zip.names].sort()) parts.push([name, contentOf(name, await zip.read(name))]);
	return hashText(JSON.stringify(parts));
};

const sameBytes = async (zip: Awaited<ReturnType<typeof openZip>>, name: string, path: string) =>
	Buffer.from(await zip.read(name)).equals(await readFile(path));

export const holdsExactly = async (bundle: string, files: Map<string, string>) => {
	const zip = await openZip(bundle);
	if (zip.names.length !== files.size) return false;
	for (const name of zip.names) {
		const path = files.get(name);
		if (path === undefined || !(await sameBytes(zip, name, path))) return false;
	}
	return true;
};
