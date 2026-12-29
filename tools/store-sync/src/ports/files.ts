import { stat } from "node:fs/promises";
import { extname } from "node:path";
import { inflateRawSync } from "node:zlib";
import { type FilePrints, type IndexEntry, zipPrint } from "../core/fingerprint.ts";
import type { ByteSource } from "../core/transfer.ts";
import type { Item } from "../core/types.ts";

const END = 0x06054b50;
const CENTRAL = 0x02014b50;
const END_SIZE = 22;
const CENTRAL_SIZE = 46;
const LOCAL_SIZE = 30;
const STORED = 0;
const MAX_COMMENT = 0xffff;
const MARK64 = 0xffffffff;
const HASH_CHUNK = 8 * 1024 * 1024;
const ZIPS = new Set([".zip", ".peerful"]);

export const fileSource = async (path: string): Promise<ByteSource> => {
	const { size } = await stat(path);
	return { size, slice: async (start, end) => new Uint8Array(await Bun.file(path).slice(start, end).arrayBuffer()) };
};

const viewOf = (bytes: Uint8Array) => new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);

const directoryOf = async (path: string, source: ByteSource) => {
	const tail = await source.slice(Math.max(0, source.size - END_SIZE - MAX_COMMENT), source.size);
	let at = tail.length - END_SIZE;
	while (at >= 0 && viewOf(tail).getUint32(at, true) !== END) at -= 1;
	if (at < 0) throw new Error(`${path} is not a ZIP file`);
	const count = viewOf(tail).getUint16(at + 10, true);
	const length = viewOf(tail).getUint32(at + 12, true);
	const offset = viewOf(tail).getUint32(at + 16, true);
	if (count === 0xffff || length === MARK64 || offset === MARK64) throw new Error(`${path} needs ZIP64, which is not read`);
	return { count, bytes: await source.slice(offset, offset + length) };
};

const zipIndex = async (path: string, source: ByteSource) => {
	const { count, bytes } = await directoryOf(path, source);
	const entries: Array<IndexEntry & { method: number; packed: number; offset: number }> = [];
	let cursor = 0;
	for (let index = 0; index < count; index += 1) {
		const view = viewOf(bytes.subarray(cursor));
		if (view.getUint32(0, true) !== CENTRAL) throw new Error(`${path} has a damaged index`);
		const nameEnd = cursor + CENTRAL_SIZE + view.getUint16(28, true);
		entries.push({
			name: new TextDecoder().decode(bytes.subarray(cursor + CENTRAL_SIZE, nameEnd)),
			method: view.getUint16(10, true),
			crc32: view.getUint32(16, true),
			packed: view.getUint32(20, true),
			bytes: view.getUint32(24, true),
			offset: view.getUint32(42, true),
		});
		cursor = nameEnd + view.getUint16(30, true) + view.getUint16(32, true);
	}
	return entries;
};

export const openZip = async (path: string) => {
	const source = await fileSource(path);
	const entries = await zipIndex(path, source);
	const read = async (name: string) => {
		const entry = entries.find((one) => one.name === name);
		if (entry === undefined) throw new Error(`${path} has no "${name}"`);
		const head = viewOf(await source.slice(entry.offset, entry.offset + LOCAL_SIZE));
		const start = entry.offset + LOCAL_SIZE + head.getUint16(26, true) + head.getUint16(28, true);
		const packed = await source.slice(start, start + entry.packed);
		return new Uint8Array(entry.method === STORED ? packed : inflateRawSync(packed));
	};
	return { names: entries.map((entry) => entry.name), read };
};

export const fileFingerprint = async (path: string, unstable?: string) => {
	const source = await fileSource(path);
	if (ZIPS.has(extname(path).toLowerCase())) return zipPrint(await zipIndex(path, source), unstable);
	const hash = new Bun.CryptoHasher("sha256");
	for (let start = 0; start < source.size; start += HASH_CHUNK)
		hash.update(await source.slice(start, Math.min(start + HASH_CHUNK, source.size)));
	return hash.digest("hex");
};

export const filePrints = async (item: Item): Promise<FilePrints> => ({
	file: await (item.print?.() ?? fileFingerprint(item.file, item.unstable)),
	...(item.art === undefined ? {} : { art: await fileFingerprint(item.art) }),
	images: await Promise.all((item.images ?? []).map((path) => fileFingerprint(path))),
});
