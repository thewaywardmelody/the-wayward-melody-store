import { describe, expect, test } from "bun:test";
import { STORE_TRANSFER, transferFile } from "../src/core/transfer.ts";
import type { StoreApi } from "../src/ports/api.ts";

const MIB = 1024 * 1024;

const zeros = (size: number) => ({
	size,
	slice: async (start: number, end: number) => new Uint8Array(end - start),
});

const recorder = () => {
	const seen = { puts: [] as number[], partHashes: 0, receipts: [] as number[] };
	const api = {
		createIntent: async (input: { bytes: number; partSha256?: string[] }) => {
			seen.partHashes = input.partSha256?.length ?? 0;
			const partSize = STORE_TRANSFER.partBytes;
			const upload =
				input.partSha256 === undefined
					? { kind: "single" as const, request: { url: "u", headers: {} } }
					: {
							kind: "multipart" as const,
							partSize,
							parts: Array.from({ length: Math.ceil(input.bytes / partSize) }, (_, i) => ({ partNumber: i + 1, url: "u", headers: {} })),
						};
			return { fileId: "f", deduplicated: false as const, versionId: "v", upload };
		},
		putPart: async (_: unknown, bytes: Uint8Array) => {
			seen.puts.push(bytes.byteLength);
			return "etag";
		},
		complete: async (_: string, __: string, parts?: ReadonlyArray<{ partNumber: number }>) =>
			void (seen.receipts = (parts ?? []).map((p) => p.partNumber)),
	} as unknown as StoreApi;
	return { api, seen };
};

describe("transfer", () => {
	test("uses CheckoutEarth's own numbers: parts of 64 MiB from 100 MiB", () => {
		expect(STORE_TRANSFER).toEqual({ multipartAt: 100 * MIB, partBytes: 64 * MIB });
	});

	test("a file over 100 MB is sent in parts", async () => {
		const { api, seen } = recorder();
		await transferFile(api, "big.zip", zeros(101 * MIB));
		expect(seen.puts).toEqual([64 * MIB, 37 * MIB]);
		expect(seen.partHashes).toBe(2);
		expect(seen.receipts).toEqual([1, 2]);
	});

	test("a small file is sent in one request", async () => {
		const { api, seen } = recorder();
		await transferFile(api, "small.pdf", zeros(1000));
		expect(seen.puts).toEqual([1000]);
		expect(seen.partHashes).toBe(0);
	});
});
