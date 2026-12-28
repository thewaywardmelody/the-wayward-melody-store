import { describe, expect, test } from "bun:test";
import { writeFile } from "node:fs/promises";
import { join } from "node:path";
import { fileFingerprint } from "../src/ports/files.ts";
import { tempDir } from "./helpers.ts";

const zip = (entries: Array<[string, number, number]>, time: number) => {
	const records = entries.map(([name, crc, size]) => {
		const record = Buffer.alloc(46 + name.length);
		record.writeUInt32LE(0x02014b50, 0);
		record.writeUInt16LE(time, 12);
		record.writeUInt32LE(crc, 16);
		record.writeUInt32LE(size, 24);
		record.writeUInt16LE(name.length, 28);
		record.write(name, 46);
		return record;
	});
	const directory = Buffer.concat(records);
	const end = Buffer.alloc(22);
	end.writeUInt32LE(0x06054b50, 0);
	end.writeUInt16LE(entries.length, 10);
	end.writeUInt32LE(directory.length, 12);
	return Buffer.concat([directory, end]);
};

const print = async (name: string, bytes: Uint8Array | string) => {
	const path = join(await tempDir(), name);
	await writeFile(path, bytes);
	return fileFingerprint(path);
};

describe("fingerprint of a file", () => {
	test("a ZIP ignores order and timestamps", async () => {
		const one = await print("a.zip", zip([["a", 1, 5], ["b", 2, 6]], 100));
		const two = await print("a.zip", zip([["b", 2, 6], ["a", 1, 5]], 999));
		expect(two).toBe(one);
	});

	test("a ZIP notices changed content", async () => {
		const one = await print("a.zip", zip([["a", 1, 5]], 100));
		expect(await print("a.zip", zip([["a", 3, 5]], 100))).not.toBe(one);
	});

	test("any other file is hashed whole", async () => {
		expect(await print("a.pdf", "one")).not.toBe(await print("a.pdf", "two"));
	});
});
