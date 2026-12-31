import { writeFile } from "node:fs/promises";
import { crc32 } from "node:zlib";

export const zipOf = async (path: string, files: Record<string, string | Uint8Array>) => {
	const local: Buffer[] = [];
	const central: Buffer[] = [];
	let offset = 0;
	for (const [name, text] of Object.entries(files)) {
		const nameBytes = Buffer.from(name);
		const data = Buffer.from(text as Uint8Array);
		const head = Buffer.alloc(30);
		head.writeUInt32LE(0x04034b50, 0);
		head.writeUInt32LE(crc32(data), 14);
		head.writeUInt32LE(data.length, 18);
		head.writeUInt32LE(data.length, 22);
		head.writeUInt16LE(nameBytes.length, 26);
		const entry = Buffer.alloc(46);
		entry.writeUInt32LE(0x02014b50, 0);
		head.copy(entry, 6, 4, 30);
		entry.writeUInt32LE(offset, 42);
		local.push(head, nameBytes, data);
		central.push(entry, nameBytes);
		offset += head.length + nameBytes.length + data.length;
	}
	const index = Buffer.concat(central);
	const end = Buffer.alloc(22);
	end.writeUInt32LE(0x06054b50, 0);
	end.writeUInt16LE(Object.keys(files).length, 10);
	end.writeUInt32LE(index.length, 12);
	end.writeUInt32LE(offset, 16);
	await writeFile(path, Buffer.concat([...local, index, end]));
};
